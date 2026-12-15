// Opérations partagées sur les sessions : utilisées par les routes admin
// (clôture / réactivation manuelles) et par les codes de jeu (expiration
// automatique, prolongation, rouverture).
const db = require('./db');
const sse = require('./sse');
const { computeScore } = require('./scoring');

function publicTeam(team) {
  return {
    id: team.id,
    name: team.name,
    currentStepId: team.current_step_id,
    progressPercent: team.progress_percent,
    hintsUsed: team.hints_used,
    elapsedMs: team.elapsed_ms,
    score: team.score,
    startedAt: team.started_at,
    finishedAt: team.finished_at,
    outcome: team.outcome,
    lastSeenAt: team.last_seen_at
  };
}

// Diffuse l'état courant de la session (statut + infos de pause) à toutes
// les équipes qui en font partie, pour que leur app se (dé)verrouille et
// ajuste son chrono en conséquence.
function broadcastSessionStatus(sessionId) {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);
  if (!session) return;
  const payload = {
    status: session.status,
    pauseMessage: session.pause_message,
    pausedAt: session.paused_at,
    totalPausedMs: session.total_paused_ms,
    origin: session.origin,
    expiresAt: session.expires_at
  };
  const teams = db.prepare('SELECT id FROM teams WHERE session_id = ?').all(sessionId);
  teams.forEach((t) => sse.publish(`team-${t.id}`, 'session-status', payload));
}

// Clôturer : bloque les nouvelles inscriptions ET la progression des
// équipes déjà présentes (verrouille leur app), sans supprimer leurs
// données. Les équipes encore en cours sont figées à leur score actuel
// (comme un temps écoulé) pour apparaître elles aussi dans le classement —
// sinon seules celles ayant fini normalement y figureraient.
function closeSession(sessionId) {
  const unfinished = db.prepare('SELECT * FROM teams WHERE session_id = ? AND finished_at IS NULL').all(sessionId);
  unfinished.forEach((team) => {
    const score = computeScore(team.elapsed_ms, team.hints_used, team.progress_percent);
    db.prepare(`
      UPDATE teams SET score = ?, outcome = 'closed', finished_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
      WHERE id = ?
    `).run(score, team.id);
  });

  // paused_at démarre aussi le figement du chrono, comme pour une pause : si
  // la session est réactivée plus tard, reactivateSession compense la durée
  // passée fermée de la même façon qu'une pause.
  db.prepare(`
    UPDATE sessions SET status = 'closed', pause_message = NULL, paused_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
    WHERE id = ?
  `).run(sessionId);

  // La copie détaillée de progression (transfert entre téléphones) ne sert
  // plus une fois la session close : autant ne pas la garder en base.
  db.prepare('UPDATE teams SET local_state = NULL WHERE session_id = ?').run(sessionId);

  broadcastSessionStatus(sessionId);
}

// Ajoute au cumul de la session le temps écoulé depuis le début de la pause
// ou de la clôture en cours (s'il y en a une), puis repasse la session
// active : partagé par /reopen et /resume, pour que dans les deux cas le
// temps d'arrêt ne soit jamais compté contre les équipes.
function reactivateSession(sessionId) {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(sessionId);
  if (!session) return false;
  const pausedSince = session.paused_at ? new Date(session.paused_at.endsWith('Z') ? session.paused_at : session.paused_at + 'Z').getTime() : null;
  const additionalPausedMs = pausedSince ? Math.max(0, Date.now() - pausedSince) : 0;

  // Une équipe finalisée uniquement parce que la session avait été clôturée
  // (outcome "closed") redevient "en cours" à la réactivation : contrairement
  // à "completed"/"timeout" (une vraie fin de partie), ce n'était pas un
  // vrai résultat, juste un gel temporaire.
  const revertedTeams = db.prepare("SELECT id FROM teams WHERE session_id = ? AND outcome = 'closed'").all(sessionId);
  if (revertedTeams.length) {
    db.prepare("UPDATE teams SET finished_at = NULL, outcome = NULL, score = NULL WHERE session_id = ? AND outcome = 'closed'").run(sessionId);
  }

  db.prepare(`
    UPDATE sessions SET status = 'active', pause_message = NULL, paused_at = NULL,
      total_paused_ms = total_paused_ms + ?
    WHERE id = ?
  `).run(additionalPausedMs, sessionId);

  revertedTeams.forEach(({ id }) => {
    const team = db.prepare('SELECT * FROM teams WHERE id = ?').get(id);
    sse.publish(`admin-session-${sessionId}`, 'team-update', publicTeam(team));
  });
  return true;
}

module.exports = { publicTeam, broadcastSessionStatus, closeSession, reactivateSession };
