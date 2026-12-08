// Anti-devinette pour la saisie de codes : compte les réponses d'échec (4xx)
// par adresse IP sur une fenêtre glissante et bloque (429) au-delà du seuil.
// En mémoire, volontairement simple : un redémarrage remet les compteurs à
// zéro, sans conséquence pour cet usage.
function failLimiter({ max = 20, windowMs = 10 * 60 * 1000 } = {}) {
  const hits = new Map(); // ip -> [timestamps]

  function recent(ip) {
    const cutoff = Date.now() - windowMs;
    const list = (hits.get(ip) || []).filter((t) => t > cutoff);
    if (list.length) hits.set(ip, list);
    else hits.delete(ip);
    return list;
  }

  return function limiter(req, res, next) {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (recent(ip).length >= max) {
      return res.status(429).json({ error: 'Trop de tentatives. Réessayez dans quelques minutes.' });
    }
    res.on('finish', () => {
      // 404/403/409/410 = code faux ou inutilisable ; 400 (champ manquant)
      // ne compte pas.
      if ([403, 404, 409, 410].includes(res.statusCode)) {
        const list = recent(ip);
        list.push(Date.now());
        hits.set(ip, list);
      }
    });
    next();
  };
}

module.exports = { failLimiter };
