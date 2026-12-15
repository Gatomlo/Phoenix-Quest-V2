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

// Solution du cadenas : {label, value (texte de repli), kind, data}. `kind` permet
// au navigateur de l'illustrer comme dans le guide de l'animateur (pastilles de
// couleur, flèches, grille d'interrupteurs, schéma à relier).
const DIAGRAM_POSITIONS = [[20, 20], [50, 20], [80, 20], [20, 50], [50, 50], [80, 50], [20, 80], [50, 80], [80, 80]];

function lockLines(step, stepsById) {
  const type = step?.lockType;
  if (!type) return [];
  const code = step.lockCode;
  const text = (label, value) => [{ label, value, kind: 'text' }];
  if (type === 'sonoMeter') return text('Cadenas sonomètre', 'Pas de code fixe : il faut faire du bruit pour remplir la jauge.');
  if (type === 'withObject') return text('Cadenas', 'S\'ouvre en associant le bon objet (voir ci-dessus).');
  if (type === 'color' && Array.isArray(code)) {
    const colors = code.map((h) => {
      const hex = String(h).replace('#', '').toLowerCase();
      return { hex, name: COLOR_LABEL_BY_HEX[hex] || 'couleur' };
    });
    return [{ label: 'Code couleurs', value: colors.map((c) => c.name).join(', '), kind: 'colors', data: colors }];
  }
  if (type === 'digit' && Array.isArray(code)) {
    return [{ label: 'Code', value: code.join(' '), kind: 'digits', data: code.map(String) }];
  }
  if (type === 'directionnal' && Array.isArray(code)) {
    return [{ label: 'Directions à suivre', value: code.map((d) => DIRECTION_LABELS[d] || d).join(', '), kind: 'directions', data: code.map((d) => DIRECTION_LABELS[d] || String(d)) }];
  }
  if (type === 'fuse' && Array.isArray(code)) {
    const on = code.map((v, i) => (v ? i + 1 : null)).filter(Boolean);
    return [{ label: 'Interrupteurs à activer (grille 4×4)', value: on.join(', ') || 'aucun', kind: 'fuse', data: code.map(Boolean) }];
  }
  const diagram = typeof code === 'number' ? code : (Array.isArray(code) && typeof code[0] === 'number' ? code[0] : null);
  if (type === 'diagram' && diagram !== null) {
    const sequence = String(diagram).split('').map(Number);
    return [{ label: 'Schéma à reproduire', value: sequence.join(' → '), kind: 'diagram', data: { sequence, positions: DIAGRAM_POSITIONS } }];
  }
  if (type === 'date' && typeof code === 'string') return text('Date attendue', code);
  if (type === 'password' && typeof code === 'string') return text('Mot de passe', code);
  if (type === 'login' && Array.isArray(code)) return text('Identifiants', `identifiant « ${code[0]} », mot de passe « ${code[1]} »`);
  if (type === 'sliders' && Array.isArray(code)) return text('Curseurs', code.map(([l, v]) => `${l} : ${v}`).join(' · '));
  if (type === 'selector' && Array.isArray(code)) {
    return text('Zones à toucher', code.map(([, id], i) => `zone ${i + 1} → ${stepName(stepsById, id) || 'suivante'}`).join(' · '));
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
    if (!name) return;
    const target = stepsById.get(id);
    out.push({ label, value: name, locked: !!target?.lockType, image: target?.lockType ? null : firstImage(target) });
  };
  add('needBefore', 'Requiert d\'abord');
  add('toAssociate', 'Objet à associer');
  return out;
}

// Étapes pour lesquelles un QR doit être imprimé : celles qui doivent être
// scannées pour apparaître. Pas de QR pour :
//  - une étape de départ (`default`) ou ajoutée automatiquement à la liste par
//    une autre étape (`toAdd`), sauf un lieu encore fermé (`closed`), qui doit
//    être scanné pour s'ouvrir ;
//  - une étape qui en remplace une autre (`replaceBy`, ex. les étapes du
//    labyrinthe : on rescanne le même QR) ;
//  - une étape ciblée par une zone cliquable d'un verrou `selector` (ex. les
//    « Accuser … » du neveu policier).
// Surcharge manuelle possible dans le guide : entry.qr = true | false.
function flat(v) {
  if (v === null || v === undefined) return [];
  return Array.isArray(v) ? v.flatMap(flat) : [v];
}

function needsQr(step, ctx) {
  if (!step || !step.code) return false;
  if (ctx.replaced.has(String(step.code))) return false;
  // Cible d'une zone cliquable (verrou « selector ») : s'ouvre en touchant l'image.
  if (ctx.targeted.has(step.id)) return false;
  const added = step.default === true || ctx.added.has(step.id);
  if (!added) return true;
  return step.type === 'location' && step.closed === true;
}

// « Salon : sur le canapé… » → { room: 'Salon', advice: 'Sur le canapé…' }.
// Sans « lieu : », tout le texte est le conseil et la pièce reste vide.
function splitLocation(text) {
  const t = String(text || '').trim();
  const m = t.match(/^([^:]{2,40}?)\s*:\s*([\s\S]+)$/);
  if (!m) return { room: '', advice: t };
  const advice = m[2].trim();
  return { room: m[1].trim(), advice: advice.charAt(0).toUpperCase() + advice.slice(1) };
}

function qrSteps(scenario, guide) {
  // Scénario sans lecteur de QR code dans l'app : rien à scanner, donc rien à imprimer.
  if (scenario.qrCodeReader === false) return [];
  const steps = scenario.steps || [];
  const ctx = { added: new Set(), replaced: new Set(), targeted: new Set() };
  steps.forEach((s) => {
    flat(s.toAdd).forEach((id) => ctx.added.add(id));
    flat(s.replaceBy).forEach((c) => ctx.replaced.add(String(c)));
    if (s.lockType === 'selector' && Array.isArray(s.lockCode)) {
      s.lockCode.forEach((zone) => { if (Array.isArray(zone) && zone[1] !== undefined) ctx.targeted.add(zone[1]); });
    }
  });
  const stepsById = new Map(steps.map((s) => [s.id, s]));
  const out = [];
  // Scénario sans guide de résolution : on part de toutes ses étapes.
  const entries = (guide.entries || []).length ? guide.entries : steps.map((st) => ({ stepId: st.id }));
  entries.forEach((entry) => {
    const step = stepsById.get(entry.stepId);
    if (!step || !step.code) return;
    const wanted = typeof entry.qr === 'boolean' ? entry.qr : needsQr(step, ctx);
    if (!wanted) return;
    out.push({ index: out.length + 1, stepId: step.id, name: step.name, code: String(step.code), location: entry.location || '', ...splitLocation(entry.location), auto: typeof entry.qr !== 'boolean' });
  });
  // Tri par référence : un ordre « de parcours » ou alphabétique par nom laisserait
  // croire à une séquence de scan ou dévoilerait les étapes. `index` reste
  // l'identifiant technique.
  // Regroupés par pièce (ordre alphabétique : ne suggère aucun parcours) pour
  // faciliter l'installation, puis par référence ; sans pièce, à la fin.
  return out.sort((a, b) => (a.room ? 0 : 1) - (b.room ? 0 : 1) || a.room.localeCompare(b.room, 'fr') || a.code.localeCompare(b.code));
}

module.exports = { firstImage, plainDescription, lockLines, linkLines, qrSteps, needsQr };
