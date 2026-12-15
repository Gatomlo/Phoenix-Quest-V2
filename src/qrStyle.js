// Couleurs des QR imprimés : modules dans la couleur sombre de la marque (cuir)
// sur fond blanc. Un QR doit rester très contrasté pour être lu partout : si la
// couleur de marque est trop claire, on retombe sur du noir.
const { currentBrand } = require('./routes/brandRoutes');

function channel(v) {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}
function luminance(hex) {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
}
function contrastWithWhite(hex) {
  return 1.05 / (luminance(hex) + 0.05);
}

function qrColors() {
  const { cuir } = currentBrand();
  const dark = /^#[0-9a-fA-F]{6}$/.test(cuir) && contrastWithWhite(cuir) >= 7 ? cuir : '#000000';
  return { dark, light: '#ffffff' };
}

// Options pour la lib `qrcode`. Correction d'erreur élevée : le QR reste lisible
// même un peu abîmé ou imprimé en petit.
function qrOptions({ branded = true, width = 600 } = {}) {
  const w = Math.max(200, Math.min(900, Number(width) || 600));
  return branded
    ? { type: 'png', width: w, margin: 2, errorCorrectionLevel: 'H', color: qrColors() }
    : { type: 'png', width: w, margin: 2 };
}

module.exports = { qrColors, qrOptions };
