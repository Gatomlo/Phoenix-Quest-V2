import { apiFetch, jsonBody, toast, confirmAction, escapeHtml, API } from './common.js';

try { await apiFetch('/me'); } catch { /* redirigé vers la connexion */ }

const $ = (id) => document.getElementById(id);
const FILES = [
  { kind: 'logo', label: 'Logo (fond clair)', accept: '.png,.jpg,.jpeg,.svg,.webp', image: true },
  { kind: 'logo-dark', label: 'Logo (fond sombre, optionnel)', accept: '.png,.jpg,.jpeg,.svg,.webp', image: true },
  { kind: 'icon', label: 'Icône de l\'app installable (PNG 512×512)', accept: '.png', image: true },
  { kind: 'favicon', label: 'Favicon de l\'onglet (PNG, ICO ou SVG, optionnel)', accept: '.png,.ico,.svg', image: true },
  { kind: 'font-display', label: 'Police des titres (fichier, optionnel)', accept: '.woff2,.woff,.ttf,.otf', image: false },
  { kind: 'font-text', label: 'Police du texte (fichier, optionnel)', accept: '.woff2,.woff,.ttf,.otf', image: false }
];

let brand = null;
let dirty = false;

function fileUrl(kind) {
  return `../api/brand/file/${kind}?v=${brand.version}`;
}

function fillSelect(select, choices, value) {
  select.innerHTML = choices.map((c) => `<option${c === value ? ' selected' : ''}>${escapeHtml(c)}</option>`).join('');
}

function renderFiles() {
  $('fileRows').innerHTML = FILES.map((f) => {
    const has = brand.files[f.kind];
    return `<div class="file-row" data-kind="${f.kind}" style="margin-bottom:.6rem">
      <label style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:.3rem;font-size:.85rem;color:var(--muted)">${f.label}
        <input type="file" accept="${f.accept}" data-upload="${f.kind}"></label>
      ${has ? (f.image ? `<img src="${fileUrl(f.kind)}" alt="">` : '<span class="badge active">fichier chargé</span>') : ''}
      ${has ? `<button type="button" class="btn btn-sm btn-ghost" data-remove="${f.kind}">Retirer</button>` : ''}
    </div>`;
  }).join('');
}

function fillForm() {
  $('bName').value = brand.name;
  $('bShort').value = brand.shortName;
  $('bSite').value = brand.site;
  $('bEmail').value = brand.supportEmail;
  $('bPrimary').value = brand.primary;
  $('bSecondary').value = brand.secondary;
  $('bCuir').value = brand.cuir;
  fillSelect($('bFontDisplay'), brand.fontChoices.display, brand.fontDisplay);
  fillSelect($('bFontText'), brand.fontChoices.text, brand.fontText);
  renderFiles();
  renderPreview();
}

function formValues() {
  return {
    name: $('bName').value.trim(),
    shortName: $('bShort').value.trim(),
    site: $('bSite').value.trim(),
    supportEmail: $('bEmail').value.trim(),
    primary: $('bPrimary').value,
    secondary: $('bSecondary').value,
    cuir: $('bCuir').value,
    fontDisplay: $('bFontDisplay').value,
    fontText: $('bFontText').value
  };
}

let fontLink = null;
function loadGoogleFont(family) {
  if (!family) return;
  if (!fontLink) {
    fontLink = document.createElement('link');
    fontLink.rel = 'stylesheet';
    document.head.appendChild(fontLink);
  }
  fontLink.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(family).replace(/%20/g, '+') + ':wght@400;700&display=swap';
}

// Aperçu en direct : variables posées en ligne sur <html> (gagnent sur la
// marque enregistrée), retirées après enregistrement.
function renderPreview() {
  const v = formValues();
  const root = document.documentElement.style;
  root.setProperty('--brand-primary', v.primary);
  root.setProperty('--brand-secondary', v.secondary);
  root.setProperty('--brand-cuir', v.cuir);
  if (!brand.files['font-display']) { loadGoogleFont(v.fontDisplay); root.setProperty('--brand-font-display', `"${v.fontDisplay}"`); }
  if (!brand.files['font-text']) { loadGoogleFont(v.fontText); root.setProperty('--brand-font-text', `"${v.fontText}"`); }
  document.querySelectorAll('[data-brand-name]').forEach((el) => { el.textContent = v.name || '—'; });
  document.querySelectorAll('[data-brand-short]').forEach((el) => { el.textContent = v.shortName || v.name || '—'; });
  $('previewCardName').textContent = v.name;
  $('previewCardSite').textContent = [v.site, v.supportEmail].filter(Boolean).join(' · ');
  const logo = $('previewLogo');
  logo.hidden = !brand.files.logo;
  if (brand.files.logo) logo.src = fileUrl('logo');
}

function clearInlinePreview() {
  const root = document.documentElement.style;
  ['--brand-primary', '--brand-secondary', '--brand-cuir', '--brand-font-display', '--brand-font-text'].forEach((p) => root.removeProperty(p));
}

function setError(message) {
  $('brandError').textContent = message || '';
  $('brandError').hidden = !message;
}

document.addEventListener('input', (e) => {
  if (e.target.closest('.split') && !e.target.matches('[data-upload]')) {
    dirty = true;
    renderPreview();
  }
});

$('brandSaveButton').addEventListener('click', async () => {
  setError('');
  try {
    brand = await apiFetch('/brand', jsonBody('PUT', formValues()));
    dirty = false;
    clearInlinePreview();
    await window.PhoenixBrandReload?.();
    fillForm();
    toast('Marque enregistrée');
  } catch (err) {
    setError(err.message);
  }
});

$('brandResetButton').addEventListener('click', async () => {
  const ok = await confirmAction('Revenir aux couleurs, polices et textes d\'origine et supprimer logos, icône et polices téléversés ?', { confirmLabel: 'Rétablir' });
  if (!ok) return;
  try {
    brand = await apiFetch('/brand/reset', { method: 'POST' });
    clearInlinePreview();
    await window.PhoenixBrandReload?.();
    fillForm();
    toast('Marque d\'origine rétablie');
  } catch (err) {
    setError(err.message);
  }
});

document.addEventListener('change', async (e) => {
  const input = e.target.closest('[data-upload]');
  if (!input || !input.files[0]) return;
  setError('');
  const body = new FormData();
  body.append('file', input.files[0]);
  try {
    // Les valeurs du formulaire non enregistrées sont conservées.
    const keep = formValues();
    brand = await apiFetch(`/brand/file/${input.dataset.upload}`, { method: 'POST', body });
    await window.PhoenixBrandReload?.();
    fillForm();
    Object.entries({ bName: keep.name, bShort: keep.shortName, bSite: keep.site, bEmail: keep.supportEmail, bPrimary: keep.primary, bSecondary: keep.secondary, bCuir: keep.cuir, bFontDisplay: keep.fontDisplay, bFontText: keep.fontText })
      .forEach(([id, value]) => { $(id).value = value; });
    renderPreview();
    toast('Fichier enregistré');
  } catch (err) {
    setError(err.message);
    input.value = '';
  }
});

document.addEventListener('click', async (e) => {
  const remove = e.target.closest('[data-remove]');
  if (!remove) return;
  try {
    brand = await apiFetch(`/brand/file/${remove.dataset.remove}`, { method: 'DELETE' });
    await window.PhoenixBrandReload?.();
    fillForm();
  } catch (err) {
    setError(err.message);
  }
});

window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

brand = await apiFetch('/brand');
fillForm();
