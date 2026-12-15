// Textes du guide de solution destinés aux joueurs et règle « quels QR faut-il
// imprimer ». Tout est calculé côté serveur à partir de scenario.json et de
// guide.json ; le contenu technique (couleurs hexadécimales, identifiants
// d'étapes) n'est jamais renvoyé tel quel aux joueurs.

const COLOR_LABEL_BY_HEX = {
  f06292: 'rose', '0b30d9': 'bleu', '0c9411': 'vert', fafa1e: 'jaune', ff8d0d: 'orange',
  ff0000: 'rouge', '7b1fa2': 'violet', '582900': 'marron', '878787': 'gris', '000000': 'noir'
};
const DIRECTION_LABELS = {
  no: '↖ haut-gauche', n: '↑ haut', ne: '↗ haut-droite', o: '← gauche',
  e: '→ droite', so: '↙ bas-gauche', s: '↓ bas', se: '↘ bas-droite'
};

const stepName = (stepsById, id) => stepsById.get(id)?.name || null;

// Solution du cadenas en lignes {label, value} lisibles (texte brut).
function lockLines(step, stepsById) {
  const type = step?.lockType;
  if (!type) return [];
  const code = step.lockCode;
  if (type === 'sonoMeter') return [{ label: 'Cadenas sonomètre', value: 'Pas de code fixe : il faut faire du bruit pour remplir la jauge.' }];
  if (type === 'withObject') return [{ label: 'Cadenas', value: 'S\'ouvre en associant le bon objet (voir ci-dessous).' }];
  if (type === 'color' && Array.isArray(code)) {
    return [{ label: 'Code couleurs', value: code.map((h) => COLOR_LABEL_BY_HEX[String(h).replace('#', '').toLowerCase()] || 'couleur').join(', ') }];
  }
  if (type === 'digit' && Array.isArray(code)) return [{ label: 'Code', value: code.join(' ') }];
  if (type === 'directionnal' && Array.isArray(code)) return [{ label: 'Directions', value: code.map((d) => DIRECTION_LABELS[d] || d).join(', ') }];
  if (type === 'fuse' && Array.isArray(code)) {
    const on = code.map((v, i) => (v ? i + 1 : null)).filter(Boolean);
    return [{ label: 'Interrupteurs à activer (grille 4×4, de gauche à droite et de haut en bas)', value: on.join(', ') || 'aucun' }];
  }
  const diagram = typeof code === 'number' ? code : (Array.isArray(code) && typeof code[0] === 'number' ? code[0] : null);
  if (type === 'diagram' && diagram !== null) {
    return [{ label: 'Schéma : relier les points dans cet ordre (grille 3×3, numérotée de gauche à droite et de haut en bas)', value: String(diagram).split('').join(' → ') }];
  }
  if (type === 'date' && typeof code === 'string') return [{ label: 'Date attendue', value: code }];
  if (type === 'password' && typeof code === 'string') return [{ label: 'Mot de passe', value: code }];
  if (type === 'login' && Array.isArray(code)) return [{ label: 'Identifiants', value: `identifiant « ${code[0]} », mot de passe « ${code[1]} »` }];
  if (type === 'sliders' && Array.isArray(code)) return [{ label: 'Curseurs', value: code.map(([l, v]) => `${l} : ${v}`).join(' · ') }];
  if (type === 'selector' && Array.isArray(code)) {
    return [{ label: 'Zones à toucher', value: code.map(([, id], i) => `zone ${i + 1} → ${stepName(stepsById, id) || 'suivante'}`).join(' · ') }];
  }
  return [];
}

// Première image d'une étape (fichier du dossier img du scénario), ou null.
function firstImage(step) {
  const file = String(step?.media || '').split('|')[0].trim();
  return file && !/[\\/]/.test(file) ? file : null;
}

// Description sans balises, tronquée (comme dans le guide de l'animateur).
function plainDescription(step, max = 220) {
  const text = String(step?.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? text.slice(0, max).trimEnd() + '…' : text;
}

// Liens automatiques (comme dans le guide de l'animateur), sans identifiants.
function linkLines(step, stepsById) {
  const out = [];
  const add = (field, label) => {
    const id = step?.[field];
    if (id === null || id === undefined || id === '') return;
    const name = stepName(stepsById, id);
    if (name) out.push({ label, value: name, image: firstImage(stepsById.get(id)) });
  };
  add('needBefore', 'Requiert d\'abord');
  add('toAssociate', 'Objet à associer');
  return out;
}

// Note de l'animateur nettoyée pour un joueur : plus de listes de couleurs
// hexadécimales ni de numéros d'étapes entre parenthèses.
function cleanNote(note) {
  return String(note || '')
    .replace(/\s*\(\s*#?[0-9a-fA-F]{6}(?:\s*,\s*#?[0-9a-fA-F]{6})*\s*\)/g, '')
    .replace(/\s*\(\s*\d+(?:\s*[,/]\s*\d+)*\s*\)/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

// Étapes pour lesquelles un QR doit être imprimé : celles qui doivent être
// scannées pour apparaître. Pas de QR pour :
//  - une étape de départ (`default`) ou ajoutée automatiquement à la liste par
//    une autre étape (`toAdd`), sauf un lieu encore fermé (`closed`), qui doit
//    être scanné pour s'ouvrir ;
//  - une étape qui en remplace une autre (`replaceBy`, ex. les étapes du
//    labyrinthe : on rescanne le même QR).
// Surcharge manuelle possible dans le guide : entry.qr = true | false.
function flat(v) {
  if (v === null || v === undefined) return [];
  return Array.isArray(v) ? v.flatMap(flat) : [v];
}

function needsQr(step, ctx) {
  if (!step || !step.code) return false;
  if (ctx.replaced.has(String(step.code))) return false;
  const added = step.default === true || ctx.added.has(step.id);
  if (!added) return true;
  return step.type === 'location' && step.closed === true;
}

function qrSteps(scenario, guide) {
  const steps = scenario.steps || [];
  const ctx = { added: new Set(), replaced: new Set() };
  steps.forEach((s) => {
    flat(s.toAdd).forEach((id) => ctx.added.add(id));
    flat(s.replaceBy).forEach((c) => ctx.replaced.add(String(c)));
  });
  const stepsById = new Map(steps.map((s) => [s.id, s]));
  const out = [];
  (guide.entries || []).forEach((entry) => {
    const step = stepsById.get(entry.stepId);
    if (!step || !step.code) return;
    const wanted = typeof entry.qr === 'boolean' ? entry.qr : needsQr(step, ctx);
    if (!wanted) return;
    out.push({ index: out.length + 1, stepId: step.id, name: step.name, code: String(step.code), location: entry.location || '', auto: typeof entry.qr !== 'boolean' });
  });
  return out;
}

module.exports = { firstImage, plainDescription, lockLines, linkLines, cleanNote, qrSteps, needsQr };
