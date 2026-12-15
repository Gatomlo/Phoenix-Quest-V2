// Administration des codes de jeu : lots (code_batches), codes (play_codes),
// dépannage d'un code (prolonger, rouvrir, révoquer, réinitialiser) et export
// CSV. Les actions fines sur une équipe (message, indices, déblocage d'étape,
// QR de reprise) passent par les routes existantes de adminRoutes.js, via
// l'identifiant d'équipe renvoyé dans le détail d'un code.
const express = require('express');
const db = require('../db');
const auth = require('../auth');
const scenarios = require('../scenarios');
const sse = require('../sse');
const playCodes = require('../playCodes');

const router = express.Router();
router.use(auth.requireAdmin);

const MAX_QUANTITY = 2000;

const CODE_SELECT = `
  SELECT p.id, p.code, p.status, p.batch_id, p.session_id, p.activated_at, p.expires_at, p.ended_at, p.archived_at, p.solutions_unlocked_at,
         b.name AS batch_name, b.scenario_code, b.validity_hours,
         (SELECT GROUP_CONCAT(t.name, ' / ') FROM teams t WHERE t.session_id = p.session_id) AS teams,
         (SELECT MAX(t.progress_percent) FROM teams t WHERE t.session_id = p.session_id) AS progress,
         (SELECT COUNT(*) FROM teams t WHERE t.session_id = p.session_id) AS team_count
  FROM play_codes p JOIN code_batches b ON b.id = p.batch_id
`;

function formatCode(r) {
  return {
    id: r.id,
    code: r.code,
    status: r.status,
    batchId: r.batch_id,
    batchName: r.batch_name,
    scenarioCode: r.scenario_code,
    validityHours: r.validity_hours,
    sessionId: r.session_id,
    activatedAt: r.activated_at,
    expiresAt: r.expires_at,
    endedAt: r.ended_at,
    archivedAt: r.archived_at,
    solutionsUnlocked: !!r.solutions_unlocked_at,
    teams: r.teams || '',
    teamCount: r.team_count,
    progress: r.progress == null ? null : Math.round(r.progress)
  };
}

function statusCounts(batchId) {
  const counts = { unused: 0, active: 0, ended: 0, expired: 0, revoked: 0 };
  db.prepare('SELECT status, COUNT(*) AS n FROM play_codes WHERE batch_id = ? GROUP BY status').all(batchId)
    .forEach((r) => { counts[r.status] = r.n; });
  return counts;
}

// Validation commune création / modification d'un lot.
function readBatchFields(body, { partial = false } = {}) {
  const out = {};
  const errors = [];
  const num = (v) => (v === '' || v == null ? NaN : Number(v));

  if (!partial || body.name !== undefined) {
    const name = String(body.name || '').trim();
    if (!name) errors.push('Nom du lot requis');
    out.name = name;
  }
  if (!partial || body.validityHours !== undefined) {
    const v = num(body.validityHours);
    if (!(v > 0 && v <= 24 * 365)) errors.push('Validité invalide');
    out.validity_hours = v;
  }
  if (!partial || body.maxTeams !== undefined) {
    const v = num(body.maxTeams ?? 1);
    if (!(Number.isInteger(v) && v >= 1 && v <= 50)) errors.push('Nombre d\'équipes invalide (1 à 50)');
    out.max_teams = v;
  }
  if (!partial || body.activateBefore !== undefined) {
    const d = body.activateBefore ? String(body.activateBefore) : null;
    if (d && !/^\d{4}-\d{2}-\d{2}$/.test(d)) errors.push('Date limite d\'activation invalide (AAAA-MM-JJ)');
    out.activate_before = d;
  }
  if (!partial || body.archiveAfterDays !== undefined) {
    const v = num(body.archiveAfterDays ?? 90);
    if (!(Number.isInteger(v) && v >= 1)) errors.push('Délai d\'archivage invalide');
    out.archive_after_days = v;
  }
  if (!partial || body.guideDaysAfterEnd !== undefined) {
    const v = num(body.guideDaysAfterEnd ?? 30);
    if (!(Number.isInteger(v) && v >= 0)) errors.push('Durée d\'accès au guide invalide');
    out.guide_days_after_end = v;
  }
  if (!partial || body.settings !== undefined) {
    out.settings = JSON.stringify(playCodes.sanitizeSettings(body.settings));
  }
  if (!partial || body.odooRef !== undefined) {
    out.odoo_ref = body.odooRef ? String(body.odooRef).trim() : null;
  }
  return { fields: out, errors };
}

// --- Lots ------------------------------------------------------------------

router.get('/code-batches', (req, res) => {
  playCodes.expireDue();
  const rows = db.prepare('SELECT * FROM code_batches ORDER BY created_at DESC, id DESC').all();
  res.json({
    batches: rows.map((row) => {
      const scenario = scenarios.getScenario(row.scenario_code);
      return {
        ...playCodes.formatBatch(row),
        scenarioName: scenario?.nameStory || row.scenario_code,
        counts: statusCounts(row.id)
      };
    })
  });
});

router.post('/code-batches', (req, res) => {
  const body = req.body || {};
  const scenarioCode = String(body.scenarioCode || '').trim();
  if (!scenarioCode || !scenarios.scenarioExists(scenarioCode)) {
    return res.status(400).json({ error: 'Scénario introuvable' });
  }
  const quantity = Number(body.quantity);
  if (!(Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY)) {
    return res.status(400).json({ error: `Quantité invalide (1 à ${MAX_QUANTITY})` });
  }
  const { fields, errors } = readBatchFields(body);
  if (errors.length) return res.status(400).json({ error: errors.join(' ; ') });
  const prefix = playCodes.sanitizePrefix(body.prefix);

  const info = db.prepare(`
    INSERT INTO code_batches (name, scenario_code, prefix, quantity, validity_hours, max_teams, activate_before,
                              settings, archive_after_days, guide_days_after_end, odoo_ref)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(fields.name, scenarioCode, prefix, quantity, fields.validity_hours, fields.max_teams, fields.activate_before,
    fields.settings, fields.archive_after_days, fields.guide_days_after_end, fields.odoo_ref);
  try {
    playCodes.generateCodes(info.lastInsertRowid, prefix, quantity);
  } catch (err) {
    db.prepare('DELETE FROM code_batches WHERE id = ?').run(info.lastInsertRowid);
    return res.status(500).json({ error: err.message });
  }
  res.status(201).json({ batch: playCodes.formatBatch(playCodes.batchRow(info.lastInsertRowid)) });
});

router.get('/code-batches/:id', (req, res) => {
  playCodes.expireDue();
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  const scenario = scenarios.getScenario(row.scenario_code);
  const codes = db.prepare(`${CODE_SELECT} WHERE p.batch_id = ? ORDER BY p.id ASC`).all(row.id).map(formatCode);
  res.json({
    batch: { ...playCodes.formatBatch(row), scenarioName: scenario?.nameStory || row.scenario_code },
    counts: statusCounts(row.id),
    codes
  });
});

// Modifier un lot : les réglages sont copiés dans la session à l'activation
// d'un code (voir playCodes.activate) ; changer le lot n'affecte donc que les
// codes pas encore activés. Scénario, préfixe et quantité restent figés : les
// cartes sont peut-être déjà imprimées.
router.put('/code-batches/:id', (req, res) => {
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  const { fields, errors } = readBatchFields(req.body || {}, { partial: true });
  if (errors.length) return res.status(400).json({ error: errors.join(' ; ') });
  const keys = Object.keys(fields);
  if (!keys.length) return res.status(400).json({ error: 'Rien à modifier' });

  const unused = db.prepare("SELECT COUNT(*) AS n FROM play_codes WHERE batch_id = ? AND status = 'unused'").get(row.id).n;
  fields.modified_note = `${new Date().toISOString().slice(0, 10)} — appliqué aux ${unused} codes non activés`;
  const cols = Object.keys(fields);
  db.prepare(`UPDATE code_batches SET ${cols.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`)
    .run(...cols.map((k) => fields[k]), row.id);
  res.json({ batch: playCodes.formatBatch(playCodes.batchRow(row.id)), unusedCount: unused });
});

// Ajoute des codes à un lot existant (mêmes réglages, même préfixe).
router.post('/code-batches/:id/codes', (req, res) => {
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  const quantity = Number(req.body?.quantity);
  if (!(Number.isInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY)) {
    return res.status(400).json({ error: `Quantité invalide (1 à ${MAX_QUANTITY})` });
  }
  playCodes.generateCodes(row.id, row.prefix, quantity);
  db.prepare('UPDATE code_batches SET quantity = quantity + ? WHERE id = ?').run(quantity, row.id);
  res.status(201).json({ ok: true, added: quantity });
});

router.delete('/code-batches/:id', (req, res) => {
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  const used = db.prepare("SELECT COUNT(*) AS n FROM play_codes WHERE batch_id = ? AND status != 'unused'").get(row.id).n;
  if (used > 0) return res.status(409).json({ error: 'Ce lot contient des codes déjà utilisés : archivez-le plutôt que de le supprimer.' });
  db.prepare('DELETE FROM code_batches WHERE id = ?').run(row.id);
  res.json({ ok: true });
});

router.post('/code-batches/:id/archive', (req, res) => {
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  res.json({ ok: true, archived: playCodes.archiveDue({ batchId: row.id, force: true }) });
});

// Export CSV (import dans Odoo, mise en page des cartes...). BOM UTF-8 pour
// qu'Excel affiche correctement les accents.
router.get('/code-batches/:id/export.csv', (req, res) => {
  const row = playCodes.batchRow(req.params.id);
  if (!row) return res.status(404).json({ error: 'Lot introuvable' });
  const scenario = scenarios.getScenario(row.scenario_code);
  const origin = `${req.protocol}://${req.get('host')}`;
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [['Code', 'Lien', 'Lot', 'Scénario', 'Validité (h)', 'Référence Odoo'].map(q).join(',')];
  db.prepare('SELECT code FROM play_codes WHERE batch_id = ? ORDER BY id').all(row.id).forEach((c) => {
    lines.push([c.code, `${origin}/?code=${encodeURIComponent(c.code)}`, row.name, scenario?.nameStory || row.scenario_code,
      row.validity_hours, row.odoo_ref || ''].map(q).join(','));
  });
  const filename = `codes-${row.prefix}-${row.id}.csv`;
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="${filename}"`);
  res.send('﻿' + lines.join('\r\n') + '\r\n');
});

// --- Codes -----------------------------------------------------------------

router.get('/play-codes', (req, res) => {
  playCodes.expireDue();
  const rows = db.prepare(`${CODE_SELECT} ORDER BY p.id DESC LIMIT 5000`).all();
  res.json({ codes: rows.map(formatCode) });
});

router.get('/play-codes/:id', (req, res) => {
  playCodes.expireDue();
  const row = db.prepare(`${CODE_SELECT} WHERE p.id = ?`).get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Code introuvable' });
  const teams = row.session_id
    ? db.prepare('SELECT id, name, progress_percent, finished_at, outcome FROM teams WHERE session_id = ? ORDER BY started_at').all(row.session_id)
    : [];
  res.json({ code: formatCode(row), teams });
});

function loadCode(req, res) {
  const pc = db.prepare('SELECT * FROM play_codes WHERE id = ?').get(req.params.id);
  if (!pc) res.status(404).json({ error: 'Code introuvable' });
  return pc;
}

function respondWithCode(res, id) {
  res.json({ ok: true, code: formatCode(db.prepare(`${CODE_SELECT} WHERE p.id = ?`).get(id)) });
}

router.post('/play-codes/:id/extend', (req, res) => {
  const pc = loadCode(req, res);
  if (!pc) return;
  const hours = Number(req.body?.hours);
  if (!(hours > 0 && hours <= 24 * 30)) return res.status(400).json({ error: 'Durée invalide' });
  if (!playCodes.extend(pc, hours)) return res.status(409).json({ error: 'Seul un code en cours ou expiré peut être prolongé' });
  respondWithCode(res, pc.id);
});

router.post('/play-codes/:id/revoke', (req, res) => {
  const pc = loadCode(req, res);
  if (!pc) return;
  playCodes.revoke(pc);
  respondWithCode(res, pc.id);
});

router.post('/play-codes/:id/restore', (req, res) => {
  const pc = loadCode(req, res);
  if (!pc) return;
  if (pc.status !== 'revoked') return res.status(409).json({ error: 'Ce code n\'est pas révoqué' });
  playCodes.restore(pc);
  respondWithCode(res, pc.id);
});

// Repart de la première étape : remet à zéro la progression côté serveur et
// demande aux téléphones connectés d'effacer leur copie locale (événement
// "reset", voir backendSync.js). Le temps restant du code ne change pas.
router.post('/play-codes/:id/reset', (req, res) => {
  const pc = loadCode(req, res);
  if (!pc) return;
  if (!pc.session_id) return res.status(409).json({ error: 'Ce code n\'a pas encore été activé' });
  const teams = db.prepare('SELECT id FROM teams WHERE session_id = ?').all(pc.session_id);
  teams.forEach((t) => {
    db.prepare(`
      UPDATE teams SET progress_percent = 0, hints_used = 0, elapsed_ms = 0, score = NULL, current_step_id = NULL,
        finished_at = NULL, outcome = NULL, local_state = NULL WHERE id = ?
    `).run(t.id);
    db.prepare('INSERT INTO events (team_id, type, payload) VALUES (?, ?, ?)').run(t.id, 'admin_reset', null);
    sse.publish(`team-${t.id}`, 'reset', {});
  });
  if (pc.status === 'ended') {
    db.prepare("UPDATE play_codes SET status = 'active', ended_at = NULL WHERE id = ?").run(pc.id);
  }
  respondWithCode(res, pc.id);
});

// Débloque (ou reverrouille) les solutions du guide pour ce code, sans attendre
// le délai du lot. Le guide public tient compte de ce réglage côté serveur.
router.post('/play-codes/:id/solutions', (req, res) => {
  const pc = loadCode(req, res);
  if (!pc) return;
  if (pc.status === 'revoked') return res.status(409).json({ error: 'Ce code est révoqué' });
  const unlock = req.body?.unlock !== false;
  db.prepare('UPDATE play_codes SET solutions_unlocked_at = ? WHERE id = ?')
    .run(unlock ? new Date().toISOString() : null, pc.id);
  respondWithCode(res, pc.id);
});

module.exports = router;
