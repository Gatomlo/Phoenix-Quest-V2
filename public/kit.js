import { apiFetch, escapeHtml, formatDate } from './common.js';

try { await apiFetch('/me'); } catch { /* redirigé vers la connexion */ }

const $ = (id) => document.getElementById(id);
const batchId = new URLSearchParams(location.search).get('batch');
if (!batchId) location.href = 'codes.html';
$('backLink').href = `codes.html#lot-${batchId}`;

const qrUrl = (text) => `../api/admin/scenario-editor/qrcode?style=brand&text=${encodeURIComponent(text)}`;
// Racine du jeu (là où l'app joueur est servie), déduite de l'adresse de cette
// page : fonctionne aussi quand l'app est montée sous un préfixe.
const gameRoot = new URL('../', location.href).href;

const validityText = (h) => (h >= 48 && h % 24 === 0 ? `${h / 24} jours` : `${h} heures`);

const { batch, codes } = await apiFetch(`/code-batches/${batchId}`);
const [{ steps: qrList }, brand] = await Promise.all([
  apiFetch(`/scenario-editor/scenarios/${encodeURIComponent(batch.scenarioCode)}/qr-steps`),
  fetch('../api/brand').then((r) => r.json())
]);

// QR à imprimer : seulement ceux qui doivent être scannés (règle automatique
// côté serveur, surchargeable dans le guide de solution). Les notes du guide
// (solutions) ne sont JAMAIS imprimées : seule la localisation du QR l'est.
const qrSteps = qrList.map((q) => ({ index: q.index, name: q.name, code: q.code, location: q.location, room: q.room, advice: q.advice }));

// Conseils de pose regroupés par pièce (les QR arrivent déjà triés par pièce).
function whereHtml(list) {
  const groups = [];
  list.forEach((q) => {
    const room = q.room || 'Emplacement libre';
    let g = groups[groups.length - 1];
    if (!g || g.room !== room) { g = { room, items: [] }; groups.push(g); }
    g.items.push(q);
  });
  return groups.map((g) => `<div class="room-group"><h3>${escapeHtml(g.room)}</h3><ul class="where">${g.items.map((q) => `<li><b>${escapeHtml(q.code)}</b> — ${escapeHtml(q.advice || 'à votre convenance')}</li>`).join('')}</ul></div>`).join('');
}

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
    ? `<p class="lead">Ce sont des <b>conseils</b> : adaptez-les librement selon la réalité de votre logement (une pièce qui n'existe pas, un autre meuble…). Les objets suggérés (cadre photo, peluche, livre…) ne servent qu'à améliorer l'immersion : <b>chaque QR se suffit à lui-même</b> et peut simplement être déposé au bon endroit. Les QR sont regroupés par pièce ; la pièce est aussi indiquée sur chaque QR pour faciliter la pose. <b>Ne fermez rien physiquement à clé</b> : tout se débloque dans l'application. L'ordre de pose n'a pas d'importance : les équipes les scannent dans l'ordre de leur enquête.</p>${whereHtml(qrSteps)}`
    : '<p class="lead"><i>Aucun QR à poser pour ce scénario.</i></p>'}
  <h2>Pour jouer</h2>
  <ol>
    <li>Scannez le QR de la carte-code avec l'appareil photo du téléphone, ou ouvrez <b>${escapeHtml(brand.site || gameRoot)}</b> et saisissez le code.</li>
    <li>Choisissez un nom d'équipe et suivez les instructions à l'écran.</li>
  </ol>
  <p class="foot">${contact ? `Un problème ? ${contact}` : ''}</p>`;

// QR d'étapes : 4 par page A5 (2 × 2), aux couleurs de la marque, à découper.
const PER_PAGE = 4;
const qrPages = [];
for (let i = 0; i < qrSteps.length; i += PER_PAGE) qrPages.push(qrSteps.slice(i, i + PER_PAGE));
// Chaque QR garde son identité une fois découpé : logo, nom de marque et scénario.
const cellBrand = `<div class="cell-brand">${brand.files.logo ? `<img src="../api/brand/file/logo?v=${brand.version}" alt="">` : ''}<span>${escapeHtml(brand.name)}</span></div><div class="cell-scn">${escapeHtml(batch.scenarioName)}</div>`;
const qrCell = (q) => `
  <div class="qr-cell">${cellBrand}<img src="${qrUrl(q.code)}" alt="QR ${escapeHtml(q.code)}" loading="lazy"><b class="ref">${escapeHtml(q.code)}</b>${q.room ? `<span class="room">${escapeHtml(q.room)}</span>` : ''}</div>`;
$('sheetSteps').innerHTML = qrPages.map((page, n) => `
  <section class="sheet a5">
    <div class="a5-head">${brandHeader}<span>${escapeHtml(batch.scenarioName)} · QR d'étapes · page ${n + 1}/${qrPages.length}</span></div>
    <div class="qr4">${page.map(qrCell).join('')}</div>
  </section>`).join('') || '<section class="sheet a5"><p class="lead"><i>Aucun QR à imprimer pour ce scénario.</i></p></section>';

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
