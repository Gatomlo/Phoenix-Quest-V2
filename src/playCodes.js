// Codes de jeu : un lot (code_batches) = un scénario + des réglages ; chaque
// code (play_codes) crée à sa première utilisation une session classique
// (table sessions, origin = 'code') qui reprend ces réglages. Tout le reste
// (équipes, progression, chat, indices, classement de session) passe par les
// tables et routes existantes.
const db = require('./db');
const { randomCode } = require('./codes');
const sessionOps = require('./sessionOps');
const scenarios = require('./scenarios');
const guideText = require('./guideText');

const DEFAULT_SETTINGS = {
  hints: true,
  progressBar: true,
  map: true,
  chat: false,
  timer: true,
  timerType: 'stopWatch', // 'stopWatch' (chronomètre libre) | 'countdown'
  timerMinutes: 60,
  guideUnlockMinutes: 30
};

const nowIso = () => new Date().toISOString();
const addHours = (iso, hours) => new Date(new Date(iso).getTime() + hours * 3600 * 1000).toISOString();

function parseJson(raw, fallback) {
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { return fallback; }
}

// Accepte n'importe quelle entrée et ne garde que les clés connues, typées.
function sanitizeSettings(input) {
  const src = input && typeof input === 'object' ? input : {};
  const bool = (v, d) => (typeof v === 'boolean' ? v : d);
  const num = (v, d, min) => (Number.isFinite(Number(v)) && Number(v) >= min ? Number(v) : d);
  return {
    hints: bool(src.hints, DEFAULT_SETTINGS.hints),
    progressBar: bool(src.progressBar, DEFAULT_SETTINGS.progressBar),
    map: bool(src.map, DEFAULT_SETTINGS.map),
    chat: bool(src.chat, DEFAULT_SETTINGS.chat),
    timer: bool(src.timer, DEFAULT_SETTINGS.timer),
    timerType: src.timerType === 'countdown' ? 'countdown' : 'stopWatch',
    timerMinutes: num(src.timerMinutes, DEFAULT_SETTINGS.timerMinutes, 1),
    guideUnlockMinutes: num(src.guideUnlockMinutes, DEFAULT_SETTINGS.guideUnlockMinutes, 0)
  };
}

// Réglages de lot -> "settings_override" de la session (voir
// OVERRIDABLE_SETTINGS dans adminRoutes.js : les mêmes clés que le scénario).
function settingsToOverride(settings) {
  const s = sanitizeSettings(settings);
  const override = { hints: s.hints, progressBar: s.progressBar, map: s.map, chat: s.chat, timer: s.timer };
  if (s.timer) {
    override.timerType = s.timerType;
    override.timerParam = s.timerType === 'countdown' ? Math.round(s.timerMinutes * 60000) : null;
  }
  return override;
}

function normalizeCode(code) {
  return String(code || '').trim().toUpperCase().replace(/\s+/g, '');
}

function sanitizePrefix(prefix) {
  const p = String(prefix || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  return p || 'PHX';
}

function batchRow(id) {
  return db.prepare('SELECT * FROM code_batches WHERE id = ?').get(id);
}

function formatBatch(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    scenarioCode: row.scenario_code,
    prefix: row.prefix,
    quantity: row.quantity,
    validityHours: row.validity_hours,
    maxTeams: row.max_teams,
    activateBefore: row.activate_before,
    settings: sanitizeSettings(parseJson(row.settings, {})),
    archiveAfterDays: row.archive_after_days,
    guideDaysAfterEnd: row.guide_days_after_end,
    odooRef: row.odoo_ref,
    modifiedNote: row.modified_note,
    createdAt: row.created_at
  };
}

// Génère `count` codes uniques PREFIXE-XXXX-XXXX (alphabet sans caractères
// ambigus, voir codes.js) et les insère pour le lot donné.
function generateCodes(batchId, prefix, count) {
  const exists = db.prepare('SELECT 1 FROM play_codes WHERE code = ?');
  const insert = db.prepare('INSERT INTO play_codes (batch_id, code) VALUES (?, ?)');
  db.exec('BEGIN');
  try {
    for (let i = 0; i < count; i++) {
      let code;
      let attempts = 0;
      do {
        code = `${prefix}-${randomCode(4)}-${randomCode(4)}`;
        if (++attempts > 50) throw new Error('Impossible de générer un code unique');
      } while (exists.get(code));
      insert.run(batchId, code);
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function playCodeByCode(code) {
  return db.prepare('SELECT * FROM play_codes WHERE code = ?').get(normalizeCode(code));
}

function sessionExpired(session) {
  return !!(session && session.expires_at && new Date(session.expires_at).getTime() <= Date.now());
}

// --- Cycle de vie ---------------------------------------------------------

// Première utilisation : crée la session (réglages du lot figés à cet
// instant, donc une modification ultérieure du lot ne touche que les codes
// encore inutilisés) et passe le code à "active".
function activate(playCode) {
  const batch = batchRow(playCode.batch_id);
  const settings = sanitizeSettings(parseJson(batch.settings, {}));
  const startedAt = nowIso();
  const expiresAt = addHours(startedAt, batch.validity_hours);
  const sessionCode = require('./codes').generateSessionCode(
    (c) => !!db.prepare('SELECT 1 FROM sessions WHERE code = ?').get(c)
  );
  const override = settingsToOverride(settings);
  const info = db.prepare(`
    INSERT INTO sessions (code, scenario_code, name, settings_override, origin, expires_at, max_teams)
    VALUES (?, ?, ?, ?, 'code', ?, ?)
  `).run(sessionCode, batch.scenario_code, `${batch.name} · ${playCode.code}`, JSON.stringify(override), expiresAt, batch.max_teams);
  const snapshot = {
    validityHours: batch.validity_hours,
    maxTeams: batch.max_teams,
    settings,
    archiveAfterDays: batch.archive_after_days,
    guideDaysAfterEnd: batch.guide_days_after_end
  };
  db.prepare(`
    UPDATE play_codes SET status = 'active', session_id = ?, activated_at = ?, expires_at = ?, snapshot = ?
    WHERE id = ?
  `).run(info.lastInsertRowid, startedAt, expiresAt, JSON.stringify(snapshot), playCode.id);
  return db.prepare('SELECT * FROM sessions WHERE id = ?').get(info.lastInsertRowid);
}

// Clôture les sessions dont le délai est écoulé. Appelé par le balayage
// périodique ET avant toute lecture/jonction : une équipe n'a donc jamais à
// attendre le prochain tick pour voir un code expiré refusé.
function expireDue() {
  const due = db.prepare(`
    SELECT * FROM play_codes WHERE status = 'active' AND expires_at IS NOT NULL AND expires_at <= ?
  `).all(nowIso());
  due.forEach((pc) => {
    if (pc.session_id) sessionOps.closeSession(pc.session_id);
    db.prepare("UPDATE play_codes SET status = 'expired', ended_at = ? WHERE id = ?").run(nowIso(), pc.id);
  });
  return due.length;
}

// Appelé quand une équipe termine : le code passe à "ended" quand toutes les
// équipes autorisées ont fini (une seule en usage unique).
function onTeamFinished(teamId) {
  const team = db.prepare('SELECT session_id FROM teams WHERE id = ?').get(teamId);
  if (!team) return;
  const pc = db.prepare("SELECT * FROM play_codes WHERE session_id = ? AND status = 'active'").get(team.session_id);
  if (!pc) return;
  const snap = parseJson(pc.snapshot, {});
  const teams = db.prepare('SELECT finished_at, outcome FROM teams WHERE session_id = ?').all(team.session_id);
  const allDone = teams.every((t) => t.finished_at && t.outcome !== 'closed');
  if (allDone && teams.length >= (snap.maxTeams || 1)) {
    db.prepare("UPDATE play_codes SET status = 'ended', ended_at = ? WHERE id = ?").run(nowIso(), pc.id);
  }
}

// Prolonge (ou rouvre) un code : ajoute des heures à l'échéance, repart de
// maintenant si elle est déjà passée, et réactive la session si besoin.
function extend(playCode, hours) {
  if (!['active', 'expired'].includes(playCode.status) || !playCode.session_id) return false;
  const base = playCode.expires_at && new Date(playCode.expires_at).getTime() > Date.now() ? playCode.expires_at : nowIso();
  const expiresAt = addHours(base, hours);
  db.prepare("UPDATE play_codes SET status = 'active', expires_at = ?, ended_at = NULL WHERE id = ?").run(expiresAt, playCode.id);
  db.prepare('UPDATE sessions SET expires_at = ? WHERE id = ?').run(expiresAt, playCode.session_id);
  sessionOps.reactivateSession(playCode.session_id);
  sessionOps.broadcastSessionStatus(playCode.session_id);
  return true;
}

function revoke(playCode) {
  if (playCode.session_id) sessionOps.closeSession(playCode.session_id);
  db.prepare("UPDATE play_codes SET status = 'revoked', ended_at = COALESCE(ended_at, ?) WHERE id = ?").run(nowIso(), playCode.id);
}

function restore(playCode) {
  if (!playCode.session_id) {
    db.prepare("UPDATE play_codes SET status = 'unused', ended_at = NULL WHERE id = ?").run(playCode.id);
    return;
  }
  if (playCode.expires_at && new Date(playCode.expires_at).getTime() > Date.now()) {
    sessionOps.reactivateSession(playCode.session_id);
    sessionOps.broadcastSessionStatus(playCode.session_id);
    db.prepare("UPDATE play_codes SET status = 'active', ended_at = NULL WHERE id = ?").run(playCode.id);
  } else {
    db.prepare("UPDATE play_codes SET status = 'expired' WHERE id = ?").run(playCode.id);
  }
}

// --- Archivage --------------------------------------------------------------

// Supprime l'historique détaillé (événements, chat) et l'état de reprise ;
// session, équipes et scores sont conservés. La session sort de l'admin
// (archived_at) mais reste liée à son code.
function archivePlayCode(playCode) {
  if (playCode.session_id) {
    db.prepare('DELETE FROM events WHERE team_id IN (SELECT id FROM teams WHERE session_id = ?)').run(playCode.session_id);
    db.prepare('DELETE FROM messages WHERE team_id IN (SELECT id FROM teams WHERE session_id = ?)').run(playCode.session_id);
    db.prepare('UPDATE teams SET local_state = NULL WHERE session_id = ?').run(playCode.session_id);
    db.prepare('UPDATE sessions SET archived_at = ? WHERE id = ?').run(nowIso(), playCode.session_id);
  }
  db.prepare('UPDATE play_codes SET archived_at = ? WHERE id = ?').run(nowIso(), playCode.id);
}

// Archive les codes terminés/expirés dont le délai du lot est dépassé
// (ou tous, si `force` : bouton « Archiver maintenant »).
function archiveDue({ batchId = null, force = false } = {}) {
  const rows = db.prepare(`
    SELECT p.*, b.archive_after_days FROM play_codes p JOIN code_batches b ON b.id = p.batch_id
    WHERE p.status IN ('expired','ended','revoked') AND p.archived_at IS NULL AND p.activated_at IS NOT NULL
      AND (? IS NULL OR p.batch_id = ?)
  `).all(batchId, batchId);
  let count = 0;
  rows.forEach((pc) => {
    const endedAt = new Date(pc.ended_at || pc.expires_at || pc.activated_at).getTime();
    const dueAt = endedAt + pc.archive_after_days * 86400000;
    if (force || dueAt <= Date.now()) {
      archivePlayCode(pc);
      count++;
    }
  });
  return count;
}

// --- Guide de solution public --------------------------------------------

// Contenu du guide pour un code : indices toujours visibles ; solutions
// seulement après `guideUnlockMinutes` de jeu ou à la fin de la partie. Accès
// fermé `guideDaysAfterEnd` jours après la fin du code. La logique de
// verrouillage est côté serveur : une solution verrouillée n'est jamais
// envoyée au navigateur.
function guideFor(playCode) {
  const batch = batchRow(playCode.batch_id);
  const snap = parseJson(playCode.snapshot, {});
  const now = Date.now();
  const finished = ['expired', 'ended', 'revoked'].includes(playCode.status);
  if (playCode.status === 'unused') return { error: 'Ce code n\'a pas encore été activé.', status: 404 };
  if (playCode.status === 'revoked') return { error: 'Ce code a été désactivé.', status: 403 };
  if (finished) {
    const days = snap.guideDaysAfterEnd ?? batch.guide_days_after_end;
    const endedAt = new Date(playCode.ended_at || playCode.expires_at).getTime();
    if (now > endedAt + days * 86400000) return { error: 'L\'accès au guide de ce code est terminé.', status: 410 };
  }
  const minutes = snap.settings?.guideUnlockMinutes ?? DEFAULT_SETTINGS.guideUnlockMinutes;
  const playedMs = now - new Date(playCode.activated_at).getTime();
  const manual = !!playCode.solutions_unlocked_at;
  const unlocked = finished || manual || playedMs >= minutes * 60000;
  const scenario = scenarios.getScenario(batch.scenario_code);
  if (!scenario) return { error: 'Scénario introuvable.', status: 404 };
  const stepsById = new Map((scenario.steps || []).map((s) => [s.id, s]));
  const entries = scenarios.getGuide(batch.scenario_code).entries || [];
  const steps = entries.map((e, i) => {
    const step = stepsById.get(e.stepId);
    return {
      index: i + 1,
      name: step ? step.name : `Étape ${e.stepId}`,
      hint: step?.hint || '',
      // Image et description : seulement une fois les solutions débloquées
      // (sinon elles dévoileraient des étapes pas encore atteintes).
      // Étape à cadenas virtuel : une icône plutôt que l'image du décor, qui ne montre pas le cadenas.
      locked: !!(unlocked && step && step.lockType),
      image: unlocked && step && !step.lockType ? guideText.firstImage(step) : null,
      description: unlocked && step ? guideText.plainDescription(step) : '',
      // Solution lisible par un joueur (jamais la note brute de l'animateur) ;
      // null tant que les solutions sont verrouillées.
      solution: unlocked
        ? {
            // Jamais la note de l'animateur ni la localisation : seulement le texte
            // joueur facultatif (playerNote) saisi dans l'éditeur du guide.
            text: String(e.playerNote || '').trim(),
            lock: step ? guideText.lockLines(step, stepsById) : [],
            links: step ? guideText.linkLines(step, stepsById) : []
          }
        : null
    };
  });
  return {
    scenarioName: scenario.nameStory || batch.scenario_code,
    scenarioCode: batch.scenario_code,
    code: playCode.code,
    status: playCode.status,
    solutionsUnlocked: unlocked,
    unlockedByAdmin: manual,
    unlockAt: unlocked ? null : new Date(new Date(playCode.activated_at).getTime() + minutes * 60000).toISOString(),
    accessUntil: finished
      ? new Date(new Date(playCode.ended_at || playCode.expires_at).getTime() + (snap.guideDaysAfterEnd ?? batch.guide_days_after_end) * 86400000).toISOString()
      : null,
    steps
  };
}

// --- Kit imprimable public ---------------------------------------------------

// Fiche de mise en place + QR d'étapes pour l'acheteur d'un code : jamais les
// solutions du guide (seulement le nom de l'étape et l'emplacement du QR).
// Disponible dès l'achat (code inutilisé) : on pose les QR AVANT de jouer.
// Fermé selon la même fenêtre que le guide, une fois la partie terminée.
function kitFor(playCode) {
  const batch = batchRow(playCode.batch_id);
  const snap = parseJson(playCode.snapshot, {});
  if (playCode.status === 'revoked') return { error: 'Ce code a été désactivé.', status: 403 };
  if (['expired', 'ended'].includes(playCode.status)) {
    const days = snap.guideDaysAfterEnd ?? batch.guide_days_after_end;
    const endedAt = new Date(playCode.ended_at || playCode.expires_at).getTime();
    if (Date.now() > endedAt + days * 86400000) return { error: 'L\'accès au kit de ce code est terminé.', status: 410 };
  }
  const scenario = scenarios.getScenario(batch.scenario_code);
  if (!scenario) return { error: 'Scénario introuvable.', status: 404 };
  const settings = snap.settings || sanitizeSettings(parseJson(batch.settings, {}));
  const steps = guideText.qrSteps(scenario, scenarios.getGuide(batch.scenario_code))
    .map((q) => ({ index: q.index, ref: q.code, name: q.name, location: q.location, room: q.room, advice: q.advice, qr: q.code }));
  return {
    scenarioName: scenario.nameStory || batch.scenario_code,
    validityHours: snap.validityHours ?? batch.validity_hours,
    maxTeams: snap.maxTeams ?? batch.max_teams,
    timer: settings.timer !== false,
    timerType: settings.timerType || 'stopWatch',
    timerMinutes: settings.timerMinutes || 60,
    steps
  };
}

module.exports = {
  DEFAULT_SETTINGS,
  sanitizeSettings,
  settingsToOverride,
  normalizeCode,
  sanitizePrefix,
  batchRow,
  formatBatch,
  generateCodes,
  playCodeByCode,
  sessionExpired,
  activate,
  expireDue,
  onTeamFinished,
  extend,
  revoke,
  restore,
  archivePlayCode,
  archiveDue,
  guideFor,
  kitFor,
  parseJson
};
