import { apiFetch, escapeHtml, formatDate } from './common.js';

try { await apiFetch('/me'); } catch { /* redirigé vers la connexion */ }

const $ = (id) => document.getElementById(id);
const batchId = new URLSearchParams(location.search).get('batch');
if (!batchId) location.href = 'codes.html';
$('backLink').href = `codes.html#lot-${batchId}`;

const qrUrl = (text) => `../api/admin/scenario-editor/qrcode?text=${encodeURIComponent(text)}`;
// Racine du jeu (là où l'app joueur est servie), déduite de l'adresse de cette
// page : fonctionne aussi quand l'app est montée sous un préfixe.
const gameRoot = new URL('../', location.href).href;

const validityText = (h) => (h >= 48 && h % 24 === 0 ? `${h / 24} jours` : `${h} heures`);

const { batch, codes } = await apiFetch(`/code-batches/${batchId}`);
const [{ scenario }, guide, brand] = await Promise.all([
  apiFetch(`/scenarios/${encodeURIComponent(batch.scenarioCode)}`),
  apiFetch(`/scenario-editor/scenarios/${encodeURIComponent(batch.scenarioCode)}/guide`),
  fetch('../api/brand').then((r) => r.json())
]);

// Étapes à imprimer : celles du guide de résolution (dans l'ordre du parcours)
// qui possèdent un QR code. Les notes du guide (solutions) ne sont JAMAIS
// imprimées : seule la localisation du QR l'est.
const stepsById = new Map((scenario.steps || []).map((s) => [s.id, s]));
const qrSteps = (guide.entries || [])
  .map((entry) => ({ entry, step: stepsById.get(entry.stepId) }))
  .filter((x) => x.step && x.step.code)
  .map((x, i) => ({ index: i + 1, name: x.step.name, code: String(x.step.code), location: x.entry.location || '' }));

const brandHeader = `<div class="kit-brand">${brand.files.logo ? `<img src="../api/brand/file/logo?v=${brand.version}" alt="">` : ''}<b>${escapeHtml(brand.name)}</b></div>`;
const contact = [brand.site, brand.supportEmail].filter(Boolean).map(escapeHtml).join(' · ');
const s = batch.settings;
const timerText = !s.timer ? 'sans chrono' : s.timerType === 'countdown' ? `compte à rebours de ${s.timerMinutes} min` : 'chronomètre libre';

$('sheetSetup').innerHTML = `
  ${brandHeader}
  <h1>${escapeHtml(batch.scenarioName)} — Guide de mise en place</h1>
  <p class="lead">Temps de jeu : ${escapeHtml(timerText)} · code valable <b>${validityText(batch.validityHours)}</b> à partir de la première connexion · ${batch.maxTeams} équipe${batch.maxTeams > 1 ? 's' : ''} par code · ${qrSteps.length} QR à poser</p>
  <h2>Avant de commencer</h2>
  <ol>
    <li>Imprimez la page « QR d'étapes » et découpez les QR.</li>
    <li>Prévoyez un smartphone avec connexion internet par équipe.</li>
    <li>Posez tous les QR avant de lancer le jeu : le temps démarre dès que le code de la carte est saisi.</li>
  </ol>
  <h2>Où poser les QR</h2>
  ${qrSteps.length
    ? `<ol>${qrSteps.map((q) => `<li><b>Étape ${q.index} — ${escapeHtml(q.name)}</b> : ${q.location ? escapeHtml(q.location) : '<i>emplacement libre (à votre convenance)</i>'}</li>`).join('')}</ol>`
    : '<p class="lead"><i>Aucune étape avec QR dans le guide de résolution de ce scénario : complétez-le dans « Scénarios ».</i></p>'}
  <h2>Pour jouer</h2>
  <ol>
    <li>Scannez le QR de la carte-code avec l'appareil photo du téléphone, ou ouvrez <b>${escapeHtml(brand.site || gameRoot)}</b> et saisissez le code.</li>
    <li>Choisissez un nom d'équipe et suivez les instructions à l'écran.</li>
  </ol>
  <p class="foot">${contact ? `Un problème ? ${contact}` : ''}</p>`;

$('sheetSteps').innerHTML = `
  ${brandHeader}
  <h1>QR d'étapes</h1>
  <p class="lead">À découper et à poser aux emplacements indiqués dans la fiche de mise en place.</p>
  <div class="qr-grid">${qrSteps.map((q) => `
    <div class="qr-cell"><img src="${qrUrl(q.code)}" alt="QR étape ${q.index}"><b>Étape ${q.index}</b><small>${escapeHtml(q.name)}</small>${q.location ? `<small>${escapeHtml(q.location)}</small>` : ''}</div>`).join('')}</div>`;

function renderCards() {
  const includeUsed = $('optUsed').checked;
  const list = codes.filter((c) => includeUsed ? c.status !== 'revoked' : c.status === 'unused');
  $('sheetCards').innerHTML = `
    ${brandHeader}
    <h1>Cartes-code</h1>
    <p class="lead">${list.length} carte${list.length > 1 ? 's' : ''} — lot « ${escapeHtml(batch.name)} ». À découper.</p>
    <div class="cards">${list.map((c) => `
      <div class="gcard">
        <img class="qr" src="${qrUrl(`${gameRoot}?code=${encodeURIComponent(c.code)}`)}" alt="QR ${escapeHtml(c.code)}" loading="lazy">
        <div>
          <h4>${escapeHtml(brand.name)}</h4>
          <b>${escapeHtml(batch.scenarioName)}</b><br>
          <span class="code">${escapeHtml(c.code)}</span>
          <small>Scannez ou saisissez le code sur ${escapeHtml(brand.site || gameRoot)}</small>
          <small>Valable ${validityText(batch.validityHours)} dès la 1ère connexion${batch.activateBefore ? ` · à activer avant le ${formatDate(batch.activateBefore)}` : ''}</small>
        </div>
      </div>`).join('')}</div>`;
  $('kitStatus').textContent = `${qrSteps.length} QR d'étapes · ${list.length} cartes-code`;
}

function applyOptions() {
  $('sheetSetup').hidden = !$('optSetup').checked;
  $('sheetSteps').hidden = !$('optSteps').checked;
  $('sheetCards').hidden = !$('optCards').checked;
}

['optSetup', 'optSteps', 'optCards'].forEach((id) => $(id).addEventListener('change', applyOptions));
$('optUsed').addEventListener('change', renderCards);
$('printButton').addEventListener('click', () => window.print());
renderCards();
applyOptions();
