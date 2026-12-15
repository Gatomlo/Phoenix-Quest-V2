// Marque de l'instance : nom, logo, icône, couleurs, polices. Réglages stockés
// dans la table settings (clé « brand »), fichiers dans DATA_DIR/brand/. Même
// code pour toutes les marques : chaque déploiement a sa propre base et donc
// sa propre apparence.
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const db = require('../db');
const auth = require('../auth');

const BRAND_DIR = path.join(db.dataDir, 'brand');
const SETTING_KEY = 'brand';

const DEFAULTS = {
  name: 'Les Enquêtes du Phoenix',
  shortName: 'Phoenix',
  primary: '#ff934f',
  secondary: '#4b967d',
  cuir: '#2a1d15',
  fontDisplay: 'Amatic SC',
  fontText: 'Figtree',
  site: '',
  supportEmail: ''
};

// Polices proposées dans l'admin (chargées depuis Google Fonts) ; une police
// téléversée prend le dessus et est servie par l'app elle-même.
const FONT_CHOICES = {
  display: ['Amatic SC', 'Playfair Display', 'Bebas Neue', 'Cinzel', 'Caveat', 'Oswald', 'Pacifico', 'Lora'],
  text: ['Figtree', 'Inter', 'Lato', 'Montserrat', 'Poppins', 'Nunito', 'Raleway', 'Merriweather']
};

const FILE_KINDS = {
  logo: { exts: ['.png', '.jpg', '.jpeg', '.svg', '.webp'], max: 2 * 1024 * 1024 },
  'logo-dark': { exts: ['.png', '.jpg', '.jpeg', '.svg', '.webp'], max: 2 * 1024 * 1024 },
  icon: { exts: ['.png'], max: 2 * 1024 * 1024 },
  favicon: { exts: ['.png', '.ico', '.svg'], max: 512 * 1024 },
  'font-display': { exts: ['.woff2', '.woff', '.ttf', '.otf'], max: 3 * 1024 * 1024 },
  'font-text': { exts: ['.woff2', '.woff', '.ttf', '.otf'], max: 3 * 1024 * 1024 }
};

const MIME = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.otf': 'font/otf'
};

function readStored() {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(SETTING_KEY);
  if (!row) return {};
  try { return JSON.parse(row.value); } catch { return {}; }
}

function writeStored(data) {
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .run(SETTING_KEY, JSON.stringify(data));
}

// Fichier téléversé pour un type donné (l'extension varie), ou null.
function findFile(kind) {
  if (!fs.existsSync(BRAND_DIR)) return null;
  const match = fs.readdirSync(BRAND_DIR).find((f) => path.basename(f, path.extname(f)) === kind);
  return match ? path.join(BRAND_DIR, match) : null;
}

function currentBrand() {
  const stored = readStored();
  const brand = { ...DEFAULTS, ...stored };
  const files = {};
  Object.keys(FILE_KINDS).forEach((kind) => { files[kind] = !!findFile(kind); });
  return {
    name: brand.name,
    shortName: brand.shortName,
    primary: brand.primary,
    secondary: brand.secondary,
    cuir: brand.cuir,
    fontDisplay: brand.fontDisplay,
    fontText: brand.fontText,
    site: brand.site,
    supportEmail: brand.supportEmail,
    files,
    // true dès que la marque diffère de celle d'origine (nom ou logo) : les
    // visuels « Phoenix » par défaut (flamme, logo) sont alors masqués.
    custom: !!(files.logo || (stored.name && stored.name !== DEFAULTS.name)),
    version: stored.version || 0,
    fontChoices: FONT_CHOICES
  };
}

const isColor = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const clean = (v, max) => String(v ?? '').trim().slice(0, max);

const publicRouter = express.Router();
const adminRouter = express.Router();
adminRouter.use(auth.requireAdmin);

publicRouter.get('/brand', (req, res) => {
  res.set('Cache-Control', 'no-cache');
  const { fontChoices, ...brand } = currentBrand();
  res.json(brand);
});

publicRouter.get('/brand/file/:kind', (req, res) => {
  const file = FILE_KINDS[req.params.kind] ? findFile(req.params.kind) : null;
  if (!file) return res.status(404).end();
  res.set('Content-Type', MIME[path.extname(file)] || 'application/octet-stream');
  res.set('X-Content-Type-Options', 'nosniff');
  // Un SVG ouvert directement ne doit pas pouvoir exécuter de script.
  res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
  res.set('Cache-Control', 'no-cache');
  res.sendFile(file);
});

adminRouter.get('/brand', (req, res) => res.json(currentBrand()));

adminRouter.put('/brand', (req, res) => {
  const body = req.body || {};
  const next = { ...readStored() };
  const errors = [];

  if (body.name !== undefined) {
    next.name = clean(body.name, 80);
    if (!next.name) errors.push('Nom de l\'application requis');
  }
  if (body.shortName !== undefined) next.shortName = clean(body.shortName, 24) || DEFAULTS.shortName;
  ['primary', 'secondary', 'cuir'].forEach((key) => {
    if (body[key] === undefined) return;
    if (!isColor(body[key])) errors.push(`Couleur invalide : ${key}`);
    else next[key] = body[key].toLowerCase();
  });
  if (body.fontDisplay !== undefined) {
    if (!FONT_CHOICES.display.includes(body.fontDisplay)) errors.push('Police de titres inconnue');
    else next.fontDisplay = body.fontDisplay;
  }
  if (body.fontText !== undefined) {
    if (!FONT_CHOICES.text.includes(body.fontText)) errors.push('Police de texte inconnue');
    else next.fontText = body.fontText;
  }
  if (body.site !== undefined) next.site = clean(body.site, 200);
  if (body.supportEmail !== undefined) next.supportEmail = clean(body.supportEmail, 120);
  if (errors.length) return res.status(400).json({ error: errors.join(' ; ') });

  next.version = Date.now();
  writeStored(next);
  res.json(currentBrand());
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024 } });

adminRouter.post('/brand/file/:kind', upload.single('file'), (req, res) => {
  const spec = FILE_KINDS[req.params.kind];
  if (!spec) return res.status(404).json({ error: 'Type de fichier inconnu' });
  if (!req.file) return res.status(400).json({ error: 'Fichier requis' });
  const ext = path.extname(req.file.originalname).toLowerCase();
  if (!spec.exts.includes(ext)) return res.status(400).json({ error: `Format accepté : ${spec.exts.join(', ')}` });
  if (req.file.size > spec.max) return res.status(400).json({ error: 'Fichier trop volumineux' });
  fs.mkdirSync(BRAND_DIR, { recursive: true });
  const previous = findFile(req.params.kind);
  if (previous) fs.unlinkSync(previous);
  fs.writeFileSync(path.join(BRAND_DIR, req.params.kind + ext), req.file.buffer);
  writeStored({ ...readStored(), version: Date.now() });
  res.status(201).json(currentBrand());
});

adminRouter.delete('/brand/file/:kind', (req, res) => {
  if (!FILE_KINDS[req.params.kind]) return res.status(404).json({ error: 'Type de fichier inconnu' });
  const file = findFile(req.params.kind);
  if (file) fs.unlinkSync(file);
  writeStored({ ...readStored(), version: Date.now() });
  res.json(currentBrand());
});

// Remet toute la marque aux valeurs d'origine (réglages + fichiers).
adminRouter.post('/brand/reset', (req, res) => {
  if (fs.existsSync(BRAND_DIR)) fs.readdirSync(BRAND_DIR).forEach((f) => fs.unlinkSync(path.join(BRAND_DIR, f)));
  writeStored({ version: Date.now() });
  res.json(currentBrand());
});

// manifest.json dynamique : nom, couleurs et icône de la marque. Les valeurs
// par défaut du fichier statique game/manifest.json restent la base.
function manifestHandler(gameDir) {
  return (req, res) => {
    let manifest;
    try {
      manifest = JSON.parse(fs.readFileSync(path.join(gameDir, 'manifest.json'), 'utf-8'));
    } catch {
      return res.status(404).end();
    }
    const brand = currentBrand();
    manifest.name = brand.name;
    manifest.short_name = brand.shortName;
    manifest.background_color = brand.cuir;
    manifest.theme_color = brand.cuir;
    if (brand.files.icon) {
      const src = `api/brand/file/icon?v=${brand.version}`;
      manifest.icons = [
        { src, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src, sizes: '192x192', type: 'image/png', purpose: 'any' }
      ];
    }
    res.set('Content-Type', 'application/manifest+json');
    res.set('Cache-Control', 'no-cache');
    res.json(manifest);
  };
}

module.exports = { publicRouter, adminRouter, manifestHandler, currentBrand };
