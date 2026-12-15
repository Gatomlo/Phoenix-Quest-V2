import {
  apiFetch, jsonBody, toast, confirmAction, promptAction, escapeHtml, formatDateTime, formatDate, formatRemaining
} from './common.js';

try { await apiFetch('/me'); } catch { /* redirigé vers la connexion */ }

const $ = (id) => document.getElementById(id);

const STATUS_LABEL = { unused: 'Inutilisé', active: 'En cours', ended: 'Terminé', expired: 'Expiré', revoked: 'Révoqué' };
const VALIDITY_PRESETS = [[24, '24 heures'], [48, '48 heures'], [72, '72 heures'], [168, '7 jours'], [336, '14 jours'], [720, '30 jours']];

let scenarioNames = {}; // code -> nom
let batches = [];
let allCodes = [];
let currentBatch = null; // { batch, counts, codes }

const filters = { all: {}, batch: {} };
const sorts = { all: null, batch: null };

// --- Utilitaires ----------------------------------------------------------------
const scenarioLabel = (code) => scenarioNames[code] || code;
const validityText = (h) => (h >= 48 && h % 24 === 0 ? `${h / 24} jours` : `${h} h`);

function badge(code) {
  if (code.status === 'active' && code.expiresAt && new Date(code.expiresAt).getTime() - Date.now() < 3600 * 1000) {
    return '<span class="badge timeout">Expire dans 1 h</span>';
  }
  const cls = { active: 'active', expired: 'closed', unused: 'unused', revoked: 'revoked', ended: 'ended' }[code.status] || '';
  return `<span class="badge ${cls}">${STATUS_LABEL[code.status] || code.status}</span>`;
}

function remainingText(code) {
  if (code.status === 'active') return formatRemaining(code.expiresAt);
  if (code.status === 'unused') return `${validityText(code.validityHours)} (au 1er usage)`;
  return '—';
}

// --- Chargement ---------------------------------------------------------------------
async function loadScenarios() {
  const { scenarios } = await apiFetch('/scenarios');
  scenarioNames = Object.fromEntries(scenarios.map((s) => [s.code, s.nameStory || s.name || s.code]));
  $('fScenario').innerHTML = scenarios
    .map((s) => `<option value="${escapeHtml(s.code)}">${escapeHtml(s.nameStory || s.name || s.code)}</option>`).join('');
}

async function loadList() {
  const [{ batches: b }, { codes }] = await Promise.all([apiFetch('/code-batches'), apiFetch('/play-codes')]);
  batches = b;
  allCodes = codes;
  renderKpis();
  renderBatches();
  renderCodesTable('all');
  if ($('searchInput')?.value) renderSearch();
}

async function loadBatch(id) {
  currentBatch = await apiFetch(`/code-batches/${id}`);
  renderBatch();
}

// --- Vue liste --------------------------------------------------------------------------
function renderKpis() {
  const total = batches.reduce((n, b) => n + b.quantity, 0);
  const sum = (key) => batches.reduce((n, b) => n + (b.counts[key] || 0), 0);
  $('kpis').innerHTML = [
    ['Codes générés', total, ''],
    ['Inutilisés', sum('unused'), ''],
    ['En cours', sum('active'), 'color:var(--success-text)'],
    ['Terminés / expirés', sum('ended') + sum('expired'), '']
  ].map(([label, value, style]) => `<div class="kpi"><span class="muted">${label}</span><b style="${style}">${value}</b></div>`).join('');
}

function renderBatches() {
  if (!batches.length) {
    $('batchesTable').innerHTML = '<tbody><tr><td class="muted">Aucun lot pour le moment. Créez-en un avec « + Nouveau lot ».</td></tr></tbody>';
    return;
  }
  $('batchesTable').innerHTML = `<thead><tr><th>Lot</th><th>Scénario</th><th>Validité</th><th>Équipes / code</th><th>Utilisation</th><th>Activer avant</th><th></th></tr></thead><tbody>${
    batches.map((b) => {
      const used = b.quantity - (b.counts.unused || 0);
      const pct = b.quantity ? Math.round((used / b.quantity) * 100) : 0;
      return `<tr>
        <td><b>${escapeHtml(b.name)}</b><br><span class="muted">créé le ${formatDate(b.createdAt)}</span></td>
        <td>${escapeHtml(scenarioLabel(b.scenarioCode))}</td>
        <td>${validityText(b.validityHours)}</td>
        <td>${b.maxTeams}</td>
        <td><div class="bar"><i style="width:${pct}%"></i></div><span class="muted">${used} / ${b.quantity}</span></td>
        <td>${b.activateBefore ? formatDate(b.activateBefore) : '—'}</td>
        <td><button type="button" class="btn btn-sm btn-secondary" data-open-batch="${b.id}">Ouvrir</button></td>
      </tr>`;
    }).join('')}</tbody>`;
}

// --- Tableau de codes : colonnes filtrables et triables -------------------------------------
const COLUMNS = [
  { key: 'code', label: 'Code', filter: 'text', get: (c) => c.code },
  { key: 'lot', label: 'Lot', filter: 'text', scope: 'all', get: (c) => c.batchName },
  { key: 'scn', label: 'Scénario', filter: 'select', get: (c) => scenarioLabel(c.scenarioCode) },
  { key: 'status', label: 'Statut', filter: 'select', get: (c) => c.status },
  { key: 'team', label: 'Équipe', filter: 'text', get: (c) => c.teams },
  { key: 'act', label: 'Activé le', filter: 'text', get: (c) => c.activatedAt || '' },
  { key: 'rem', label: 'Temps restant', filter: 'select', get: (c) => (c.status === 'active' ? new Date(c.expiresAt).getTime() : -1) },
  { key: 'prog', label: 'Progression', filter: 'select', get: (c) => (c.progress == null ? -1 : c.progress) }
];

function remBucket(c) {
  if (c.status !== 'active' || !c.expiresAt) return 'none';
  const h = (new Date(c.expiresAt).getTime() - Date.now()) / 3600000;
  return h < 1 ? 'lt1' : h < 6 ? 'lt6' : 'gt6';
}
function progBucket(c) {
  if (c.progress == null) return 'none';
  return c.progress === 0 ? 'zero' : c.progress >= 100 ? 'full' : 'mid';
}

function matches(c, f) {
  const has = (value, needle) => String(value).toLowerCase().includes(String(needle).toLowerCase());
  return (!f.code || has(c.code, f.code)) &&
    (!f.lot || has(c.batchName, f.lot)) &&
    (!f.scn || c.scenarioCode === f.scn) &&
    (!f.status || c.status === f.status) &&
    (!f.team || has(c.teams, f.team)) &&
    (!f.act || has(formatDateTime(c.activatedAt), f.act)) &&
    (!f.rem || remBucket(c) === f.rem) &&
    (!f.prog || progBucket(c) === f.prog);
}

function filterControl(scope, col) {
  const value = filters[scope][col.key] || '';
  if (col.filter === 'text') {
    return `<input type="text" data-filter="${col.key}" data-scope="${scope}" placeholder="Filtrer…" value="${escapeHtml(value)}">`;
  }
  const options = {
    scn: Object.entries(scenarioNames).map(([code, name]) => [code, name]),
    status: Object.entries(STATUS_LABEL),
    rem: [['lt1', '< 1 h'], ['lt6', '< 6 h'], ['gt6', '≥ 6 h']],
    prog: [['zero', '0 %'], ['mid', 'En cours'], ['full', '100 %']]
  }[col.key];
  return `<select data-filter="${col.key}" data-scope="${scope}"><option value="">Tous</option>${
    options.map(([v, l]) => `<option value="${escapeHtml(v)}"${value === v ? ' selected' : ''}>${escapeHtml(l)}</option>`).join('')}</select>`;
}

// Boutons d'action d'un code (même contenu dans le menu ⋯ et dans la fiche de recherche).
function actionButtons(c) {
  const d = `data-id="${c.id}"`;
  if (c.status === 'expired') return `<button type="button" data-act="reopen" ${d}>Rouvrir +24 h</button>`;
  if (c.status === 'revoked') return `<button type="button" data-act="restore" ${d}>Rétablir le code</button>`;
  const live = c.sessionId
    ? `<button type="button" data-act="live" ${d} data-session="${c.sessionId}">Voir la partie en direct<small>Vue d'équipe : étapes, indices, chat, déblocage</small></button>`
    : '';
  const running = c.status === 'active'
    ? `${live}
       <div class="inl"><button type="button" class="btn btn-sm btn-ghost" data-act="extend" data-hours="1" ${d}>+1 h</button><button type="button" class="btn btn-sm btn-ghost" data-act="extend" data-hours="6" ${d}>+6 h</button><button type="button" class="btn btn-sm btn-ghost" data-act="extend" data-hours="24" ${d}>+24 h</button></div>
       <button type="button" data-act="solutions" ${d}>${c.solutionsUnlocked ? 'Reverrouiller les solutions' : 'Débloquer les solutions'}<small>${c.solutionsUnlocked ? 'Débloquées pour ce code : le délai du lot ne compte plus' : 'Accès au guide sans attendre le délai du lot'}</small></button>
       <button type="button" data-act="live" ${d} data-session="${c.sessionId}">Débloquer une étape<small>Dans la vue en direct (scan ou cadenas)</small></button>
       <button type="button" data-act="message" ${d}>Envoyer un message<small>Visible dans le chat du joueur (si activé)</small></button>
       <button type="button" data-act="qr" ${d}>Lien de reprise / QR<small>Pour changer de téléphone</small></button>
       <button type="button" class="d" data-act="reset" ${d}>Réinitialiser la progression</button>`
    : c.status === 'ended' ? live : '';
  return `${running}<button type="button" class="d" data-act="revoke" ${d}>Révoquer le code</button>`;
}

function rowActions(c) {
  if (c.status === 'expired' || c.status === 'revoked') {
    return actionButtons(c).replace('<button type="button"', '<button type="button" class="btn btn-sm btn-secondary"');
  }
  return `<div class="menu"><button type="button" class="btn btn-sm btn-secondary" data-menu aria-label="Actions">⋯</button><div class="pop">${actionButtons(c)}</div></div>`;
}

function rowHtml(c, scope) {
  return `<tr>
    <td><code class="c">${escapeHtml(c.code)}</code></td>
    ${scope === 'all' ? `<td>${escapeHtml(c.batchName)}</td>` : ''}
    <td><b>${escapeHtml(scenarioLabel(c.scenarioCode))}</b></td>
    <td>${badge(c)}</td>
    <td>${escapeHtml(c.teams) || '—'}</td>
    <td>${c.activatedAt ? formatDateTime(c.activatedAt) : '—'}</td>
    <td>${remainingText(c)}</td>
    <td>${c.progress != null ? `<div class="bar"><i style="width:${c.progress}%"></i></div>` : '—'}</td>
    <td>${rowActions(c)}</td>
  </tr>`;
}

const tableOf = (scope) => $(scope === 'all' ? 'allCodesTable' : 'batchCodesTable');
const codesOf = (scope) => (scope === 'all' ? allCodes : (currentBatch?.codes || []));

function renderCodesTable(scope) {
  const table = tableOf(scope);
  if (!table) return;
  const cols = COLUMNS.filter((c) => !c.scope || c.scope === scope);
  const sort = sorts[scope];
  table.innerHTML = `<thead>
    <tr>${cols.map((c) => `<th class="sortable" data-sort="${c.key}" data-scope="${scope}">${c.label}${sort?.key === c.key ? (sort.dir > 0 ? ' ▲' : ' ▼') : ' <span style="opacity:.3">↕</span>'}</th>`).join('')}<th></th></tr>
    <tr class="filter-row">${cols.map((c) => `<th>${filterControl(scope, c)}</th>`).join('')}<th><button type="button" class="btn btn-sm btn-ghost" data-clear="${scope}">Effacer</button></th></tr>
  </thead><tbody></tbody>`;
  fillBody(scope);
}

function fillBody(scope) {
  const table = tableOf(scope);
  const all = codesOf(scope);
  const cols = COLUMNS.filter((c) => !c.scope || c.scope === scope);
  let rows = all.filter((c) => matches(c, filters[scope]));
  const sort = sorts[scope];
  if (sort) {
    const col = COLUMNS.find((c) => c.key === sort.key);
    rows = [...rows].sort((a, b) => {
      const x = col.get(a); const y = col.get(b);
      return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
    });
  }
  table.querySelector('tbody').innerHTML = rows.slice(0, 500).map((c) => rowHtml(c, scope)).join('') ||
    `<tr><td colspan="${cols.length + 1}" class="muted">Aucun code ne correspond aux filtres.</td></tr>`;
  const note = `${rows.length} code${rows.length > 1 ? 's' : ''} affiché${rows.length > 1 ? 's' : ''} sur ${all.length}${rows.length > 500 ? ' (500 premiers montrés : affinez les filtres)' : ''}`;
  $(scope === 'all' ? 'allCodesNote' : 'batchCodesNote').textContent = note;
}

// --- Détail d'un lot -------------------------------------------------------------------------
function settingsChips(batch) {
  const s = batch.settings;
  const chip = (label, value, on = true) => `<span class="badge ${on ? 'active' : 'unused'} chip">${label} : ${value}</span>`;
  const timer = !s.timer ? 'aucun' : s.timerType === 'countdown' ? `compte à rebours ${s.timerMinutes} min` : 'chronomètre libre';
  return `<div class="muted" style="font-size:.75rem;margin-bottom:.4rem"><b>PARAMÈTRES DE LA PARTIE</b> — copiés dans chaque session au moment de l'activation</div>
    ${chip('Indices', s.hints ? 'activés' : 'désactivés', s.hints)}${chip('Progression', s.progressBar ? 'affichée' : 'masquée', s.progressBar)}${chip('Carte', s.map ? 'activée' : 'désactivée', s.map)}${chip('Chat', s.chat ? 'activé' : 'désactivé', s.chat)}${chip('Chrono', timer, s.timer)}<br>
    ${chip('Validité', validityText(batch.validityHours))}${chip('Archivage auto', `${batch.archiveAfterDays} j après la fin`)}${chip('Guide de solution', `${batch.guideDaysAfterEnd} j après la fin`)}
    ${batch.modifiedNote ? `<div class="muted" style="font-size:.75rem;margin-top:.3rem">Dernière modification : ${escapeHtml(batch.modifiedNote)}</div>` : ''}`;
}

function renderBatch() {
  const { batch } = currentBatch;
  $('batchTitle').textContent = batch.name;
  $('batchMeta').innerHTML = `<span>Scénario : <b>${escapeHtml(batch.scenarioName)}</b></span><span>·</span><span>Validité : <b>${validityText(batch.validityHours)}</b></span><span>·</span><span>${batch.maxTeams} équipe${batch.maxTeams > 1 ? 's' : ''} / code</span><span>·</span><span>Activer avant : ${batch.activateBefore ? formatDate(batch.activateBefore) : 'sans limite'}</span>${batch.odooRef ? `<span>·</span><span>Odoo : ${escapeHtml(batch.odooRef)}</span>` : ''}`;
  $('batchSettings').innerHTML = settingsChips(batch);
  $('csvLink').href = `../api/admin/code-batches/${batch.id}/export.csv`;
  $('kitLink').href = `kit.html?batch=${batch.id}`;
  renderCodesTable('batch');
}

// --- Navigation ---------------------------------------------------------------------------------
async function route() {
  const match = /^#lot-(\d+)$/.exec(location.hash);
  if (match) {
    $('listView').hidden = true;
    $('batchView').hidden = false;
    filters.batch = {};
    sorts.batch = null;
    try { await loadBatch(match[1]); } catch (err) { toast(err.message, { error: true }); location.hash = ''; }
  } else {
    $('batchView').hidden = true;
    $('listView').hidden = false;
    await loadList();
  }
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// --- Formulaire de lot -----------------------------------------------------------------------
let editingBatchId = null;

function fillValidity(hours) {
  const presets = [...VALIDITY_PRESETS];
  if (!presets.some(([h]) => h === hours)) presets.push([hours, validityText(hours)]);
  $('fValidity').innerHTML = presets.sort((a, b) => a[0] - b[0]).map(([h, l]) => `<option value="${h}"${h === hours ? ' selected' : ''}>${l}</option>`).join('');
}

function openBatchForm(batch = null) {
  editingBatchId = batch ? batch.id : null;
  $('batchFormError').hidden = true;
  $('batchDialogTitle').textContent = batch ? 'Modifier le lot' : 'Nouveau lot de codes';
  $('batchFormSubmit').textContent = batch ? 'Enregistrer' : 'Générer';
  ['fScenario', 'fQuantity', 'fPrefix'].forEach((id) => { $(id).disabled = !!batch; });
  const s = batch ? batch.settings : { hints: true, progressBar: true, map: true, chat: false, timer: true, timerType: 'stopWatch', timerMinutes: 60, guideUnlockMinutes: 30 };
  $('fName').value = batch ? batch.name : '';
  if (batch) $('fScenario').value = batch.scenarioCode;
  $('fQuantity').value = batch ? batch.quantity : 50;
  $('fPrefix').value = batch ? batch.prefix : 'PHX';
  fillValidity(batch ? batch.validityHours : 24);
  $('fMaxTeams').value = batch ? batch.maxTeams : 1;
  $('fActivateBefore').value = batch?.activateBefore || '';
  $('fOdooRef').value = batch?.odooRef || '';
  $('fHints').value = s.hints ? '1' : '0';
  $('fProgress').value = s.progressBar ? '1' : '0';
  $('fMap').value = s.map ? '1' : '0';
  $('fChat').value = s.chat ? '1' : '0';
  $('fTimerType').value = !s.timer ? 'none' : s.timerType;
  $('fTimerMinutes').value = s.timerMinutes;
  $('fArchiveDays').value = batch ? batch.archiveAfterDays : 90;
  $('fGuideDays').value = batch ? batch.guideDaysAfterEnd : 30;
  $('fGuideUnlock').value = s.guideUnlockMinutes;
  syncTimerField();
  const impact = $('batchImpact');
  impact.hidden = !batch;
  if (batch) {
    const c = currentBatch.counts;
    const unused = c.unused || 0;
    const activated = batch.quantity - unused;
    impact.innerHTML = `<b>Ce que cela change</b> : les nouveaux réglages s'appliquent aux <b>${unused} codes non activés</b>. Les <b>${activated} codes déjà activés</b> gardent les réglages figés à leur activation (ajustables un par un via « ⋯ »). Scénario, quantité et préfixe ne sont pas modifiables : les cartes sont peut-être déjà imprimées.`;
  }
  $('batchDialog').showModal();
}

function syncTimerField() {
  $('fTimerMinutes').disabled = $('fTimerType').value !== 'countdown';
}
$('fTimerType').addEventListener('change', syncTimerField);
$('fScenario').addEventListener('change', () => {
  if (!editingBatchId) $('fPrefix').value = $('fScenario').value.slice(0, 3).toUpperCase();
});

function readBatchForm() {
  const timerType = $('fTimerType').value;
  return {
    name: $('fName').value.trim(),
    scenarioCode: $('fScenario').value,
    quantity: Number($('fQuantity').value),
    prefix: $('fPrefix').value.trim(),
    validityHours: Number($('fValidity').value),
    maxTeams: Number($('fMaxTeams').value),
    activateBefore: $('fActivateBefore').value || null,
    odooRef: $('fOdooRef').value.trim(),
    archiveAfterDays: Number($('fArchiveDays').value),
    guideDaysAfterEnd: Number($('fGuideDays').value),
    settings: {
      hints: $('fHints').value === '1',
      progressBar: $('fProgress').value === '1',
      map: $('fMap').value === '1',
      chat: $('fChat').value === '1',
      timer: timerType !== 'none',
      timerType: timerType === 'countdown' ? 'countdown' : 'stopWatch',
      timerMinutes: Number($('fTimerMinutes').value),
      guideUnlockMinutes: Number($('fGuideUnlock').value)
    }
  };
}

$('batchForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('batchFormError').hidden = true;
  const body = readBatchForm();
  try {
    if (editingBatchId) {
      const { scenarioCode, quantity, prefix, ...editable } = body;
      const result = await apiFetch(`/code-batches/${editingBatchId}`, jsonBody('PUT', editable));
      $('batchDialog').close();
      toast(`Lot modifié : ${result.unusedCount} codes non activés mis à jour`);
      await loadBatch(editingBatchId);
    } else {
      const { batch } = await apiFetch('/code-batches', jsonBody('POST', body));
      $('batchDialog').close();
      toast(`${batch.quantity} codes générés — téléchargez le CSV ou le kit imprimable`);
      location.hash = `#lot-${batch.id}`;
    }
  } catch (err) {
    $('batchFormError').textContent = err.message;
    $('batchFormError').hidden = false;
  }
});

// --- Actions sur un code -------------------------------------------------------------------------
async function teamsOf(codeId) {
  const { teams } = await apiFetch(`/play-codes/${codeId}`);
  return teams;
}

async function refreshAfterAction() {
  if (currentBatch && !$('batchView').hidden) await loadBatch(currentBatch.batch.id);
  else await loadList();
}

async function handleAction(button) {
  const id = button.dataset.id;
  const act = button.dataset.act;
  const code = codesOf(currentBatch && !$('batchView').hidden ? 'batch' : 'all').find((c) => String(c.id) === id)
    || allCodes.find((c) => String(c.id) === id);
  try {
    if (act === 'live') {
      window.location.href = `index.html?session=${button.dataset.session}`;
    } else if (act === 'extend') {
      await apiFetch(`/play-codes/${id}/extend`, jsonBody('POST', { hours: Number(button.dataset.hours) }));
      toast(`+${button.dataset.hours} h ajoutées`);
      await refreshAfterAction();
    } else if (act === 'reopen') {
      await apiFetch(`/play-codes/${id}/extend`, jsonBody('POST', { hours: 24 }));
      toast('Code rouvert pour 24 h');
      await refreshAfterAction();
    } else if (act === 'restore') {
      await apiFetch(`/play-codes/${id}/restore`, { method: 'POST' });
      toast('Code rétabli');
      await refreshAfterAction();
    } else if (act === 'revoke') {
      const ok = await confirmAction(`Le code ne sera plus utilisable${code?.teams ? ` et la partie de ${code.teams} sera fermée` : ''}.`, { title: `Révoquer ${code?.code || 'ce code'} ?`, confirmLabel: 'Révoquer' });
      if (!ok) return;
      await apiFetch(`/play-codes/${id}/revoke`, { method: 'POST' });
      toast('Code révoqué');
      await refreshAfterAction();
    } else if (act === 'solutions') {
      const unlock = !(code && code.solutionsUnlocked);
      await apiFetch(`/play-codes/${id}/solutions`, jsonBody('POST', { unlock }));
      toast(unlock ? 'Solutions débloquées pour ce code' : 'Solutions reverrouillées');
      await refreshAfterAction();
    } else if (act === 'reset') {
      const ok = await confirmAction(`L'équipe ${code?.teams || ''} repartira de la première étape ; le temps restant ne change pas.`, { title: 'Réinitialiser la progression ?', confirmLabel: 'Réinitialiser' });
      if (!ok) return;
      await apiFetch(`/play-codes/${id}/reset`, { method: 'POST' });
      toast('Progression réinitialisée');
      await refreshAfterAction();
    } else if (act === 'message') {
      const text = await promptAction('Message à envoyer à l\'équipe :', { title: 'Envoyer un message', confirmLabel: 'Envoyer' });
      if (!text) return;
      const teams = await teamsOf(id);
      await Promise.all(teams.map((t) => apiFetch(`/teams/${t.id}/messages`, jsonBody('POST', { text }))));
      toast('Message envoyé');
    } else if (act === 'qr') {
      const teams = await teamsOf(id);
      if (!teams.length) { toast('Aucune équipe sur ce code', { error: true }); return; }
      $('qrDialogBody').innerHTML = teams.map((t) => `<p><b>${escapeHtml(t.name)}</b><br><img alt="QR de reprise" style="width:220px;max-width:100%" src="../api/admin/teams/${t.id}/resume-qrcode"></p>`).join('')
        + '<p class="muted">À scanner avec le nouveau téléphone : la partie reprend à l\'identique.</p>';
      $('qrDialog').showModal();
    }
  } catch (err) {
    toast(err.message, { error: true });
  }
}

// --- Événements -------------------------------------------------------------------------------------------
document.addEventListener('click', async (event) => {
  const t = event.target;
  const open = t.closest('[data-open-batch]');
  if (open) { location.hash = `#lot-${open.dataset.openBatch}`; return; }
  const tab = t.closest('[data-view-tab]');
  if (tab) {
    document.querySelectorAll('[data-view-tab]').forEach((b) => {
      b.classList.toggle('btn-primary', b === tab);
      b.classList.toggle('btn-ghost', b !== tab);
    });
    $('tabLots').hidden = tab.dataset.viewTab !== 'lots';
    $('tabAll').hidden = tab.dataset.viewTab !== 'all';
    return;
  }
  const sort = t.closest('[data-sort]');
  if (sort) {
    const { sort: key, scope } = sort.dataset;
    const cur = sorts[scope];
    sorts[scope] = cur?.key === key ? (cur.dir > 0 ? { key, dir: -1 } : null) : { key, dir: 1 };
    renderCodesTable(scope);
    return;
  }
  const clear = t.closest('[data-clear]');
  if (clear) { filters[clear.dataset.clear] = {}; renderCodesTable(clear.dataset.clear); return; }
  const menu = t.closest('[data-menu]');
  document.querySelectorAll('.menu.open').forEach((m) => { if (!menu || m !== menu.closest('.menu')) m.classList.remove('open'); });
  if (menu) { menu.closest('.menu').classList.toggle('open'); return; }
  const action = t.closest('[data-act]');
  if (action) { document.querySelectorAll('.menu.open').forEach((m) => m.classList.remove('open')); await handleAction(action); }
});

document.addEventListener('input', (event) => {
  const f = event.target.closest('[data-filter]');
  if (f) { filters[f.dataset.scope][f.dataset.filter] = f.value; fillBody(f.dataset.scope); }
});
document.addEventListener('change', (event) => {
  const f = event.target.closest('select[data-filter]');
  if (f) { filters[f.dataset.scope][f.dataset.filter] = f.value; fillBody(f.dataset.scope); }
});

$('newBatchButton').addEventListener('click', () => { currentBatch = currentBatch; openBatchForm(null); });
$('editBatchButton').addEventListener('click', () => openBatchForm(currentBatch.batch));
$('backToList').addEventListener('click', (e) => { e.preventDefault(); location.hash = ''; });

$('addCodesButton').addEventListener('click', async () => {
  const value = await promptAction('Combien de codes ajouter à ce lot ? (mêmes réglages et même préfixe)', { title: 'Ajouter des codes', confirmLabel: 'Ajouter', placeholder: '50', value: '50' });
  if (!value) return;
  try {
    await apiFetch(`/code-batches/${currentBatch.batch.id}/codes`, jsonBody('POST', { quantity: Number(value) }));
    toast(`${value} codes ajoutés`);
    await loadBatch(currentBatch.batch.id);
  } catch (err) { toast(err.message, { error: true }); }
});

$('archiveBatchButton').addEventListener('click', async () => {
  const ok = await confirmAction('Les historiques détaillés et le chat des parties terminées ou expirées sont supprimés ; équipes et scores sont conservés. Les codes en cours ne sont pas touchés.', { title: 'Archiver ce lot ?', confirmLabel: 'Archiver' });
  if (!ok) return;
  try {
    const { archived } = await apiFetch(`/code-batches/${currentBatch.batch.id}/archive`, { method: 'POST' });
    toast(`${archived} partie${archived > 1 ? 's' : ''} archivée${archived > 1 ? 's' : ''}`);
    await loadBatch(currentBatch.batch.id);
  } catch (err) { toast(err.message, { error: true }); }
});

// Recherche rapide (liste) : code ou équipe, tous lots confondus. Un code
// saisi en entier (avec ou sans tirets) ouvre directement sa fiche, avec toutes
// les actions possibles.
const squash = (t) => String(t || '').toLowerCase().replace(/[\s-]/g, '');

function codeCard(c) {
  return `<div class="code-card">
    <div class="row" style="margin-bottom:.4rem"><code class="c" style="font-size:1.05rem">${escapeHtml(c.code)}</code>${badge(c)}<span class="muted">${escapeHtml(scenarioLabel(c.scenarioCode))} · lot « ${escapeHtml(c.batchName)} »</span><button type="button" class="btn btn-sm btn-ghost" style="margin-left:auto" data-open-batch="${c.batchId}">Ouvrir le lot</button></div>
    <div class="row muted" style="margin-bottom:.5rem">
      <span>Équipe : <b>${escapeHtml(c.teams) || '—'}</b></span>
      <span>Activé : <b>${c.activatedAt ? formatDateTime(c.activatedAt) : '—'}</b></span>
      <span>Temps restant : <b>${remainingText(c)}</b></span>
      <span>Progression : <b>${c.progress != null ? c.progress + ' %' : '—'}</b></span>
      <span>Solutions : <b>${c.solutionsUnlocked ? 'débloquées (manuel)' : 'selon le délai du lot'}</b></span>
    </div>
    <div class="pop code-pop">${actionButtons(c)}</div>
  </div>`;
}

function renderSearch() {
  const q = $('searchInput').value.trim().toLowerCase();
  const box = $('searchResults');
  if (q.length < 3) { box.hidden = true; return; }
  const exact = allCodes.find((c) => squash(c.code) === squash(q));
  box.hidden = false;
  if (exact) { box.innerHTML = codeCard(exact); return; }
  const found = allCodes.filter((c) => c.code.toLowerCase().includes(q) || squash(c.code).includes(squash(q)) || c.teams.toLowerCase().includes(q)).slice(0, 8);
  box.innerHTML = found.length
    ? found.map((c) => `<div class="row" style="padding:.3rem 0"><code class="c">${escapeHtml(c.code)}</code>${badge(c)}<span class="muted">${escapeHtml(c.teams)} · ${escapeHtml(c.batchName)}</span><button type="button" class="btn btn-sm btn-ghost" style="margin-left:auto" data-show-code="${escapeHtml(c.code)}">Afficher ce code</button><button type="button" class="btn btn-sm btn-ghost" data-open-batch="${c.batchId}">Ouvrir le lot</button></div>`).join('')
    : '<span class="muted">Aucun résultat</span>';
}
$('searchInput').addEventListener('input', renderSearch);
document.addEventListener('click', (event) => {
  const show = event.target.closest('[data-show-code]');
  if (show) { $('searchInput').value = show.dataset.showCode; renderSearch(); }
});

// Temps restant à jour sans recharger la page.
setInterval(() => {
  if (document.hidden) return;
  if (!$('batchView').hidden && currentBatch) fillBody('batch');
  else if (!$('listView').hidden) fillBody('all');
}, 60000);

await loadScenarios();
await route();
