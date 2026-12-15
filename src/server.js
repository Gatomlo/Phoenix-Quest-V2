const path = require('path');
// Charge un éventuel fichier .env (absent en dev local où les valeurs par
// défaut suffisent ; présent en prod si besoin de surcharger PORT).
require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');

const auth = require('./auth');
const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const scenarioAdminRoutes = require('./routes/scenarioAdminRoutes');
const codeAdminRoutes = require('./routes/codeAdminRoutes');
const playCodes = require('./playCodes');
const brandRoutes = require('./routes/brandRoutes');

auth.ensureAdminPassword();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cookieParser());
app.use(express.json());

app.use('/api', brandRoutes.publicRouter);
app.use('/api', publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', brandRoutes.adminRouter);
app.use('/api/admin', scenarioAdminRoutes);
app.use('/api/admin', codeAdminRoutes);

// Jeu (app joueur) à la racine et tableau de bord admin sous /admin : un
// seul process Node sert les deux, plus de second site ni de CORS entre eux
// (même origine). L'ordre compte : /admin doit être vérifié avant la racine.
// Manifest de l'app joueur généré avec la marque (avant le service statique).
app.get('/manifest.json', brandRoutes.manifestHandler(path.join(__dirname, '..', 'game')));
// no-cache = le navigateur revalide à chaque chargement (ETag) : un déploiement
// est visible tout de suite sur toutes les pages admin, sans vider le cache.
app.use('/admin', express.static(path.join(__dirname, '..', 'public'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache')
}));
// Jeu : code (html/js/css/json) revalidé à chaque chargement, pour qu'un
// déploiement ne laisse pas d'anciens scripts en cache ; images et médias
// gardent le cache normal du navigateur.
app.use(express.static(path.join(__dirname, '..', 'game'), {
  setHeaders: (res, filePath) => {
    if (/\.(html|js|css|json)$/i.test(filePath)) res.setHeader('Cache-Control', 'no-cache');
  }
}));

// Codes de jeu : expiration des sessions échues (30 s) et archivage des codes
// terminés depuis plus longtemps que le délai de leur lot (1 h). Les routes
// joueur appellent aussi expireDue() : le balayage sert surtout à fermer les
// parties dont plus personne n'interroge le serveur.
setInterval(() => { try { playCodes.expireDue(); } catch (err) { console.error('expireDue', err); } }, 30 * 1000).unref();
setInterval(() => { try { playCodes.archiveDue(); } catch (err) { console.error('archiveDue', err); } }, 60 * 60 * 1000).unref();
playCodes.expireDue();
playCodes.archiveDue();

// Compatible passerelle node-gateway (voir node-gateway/README.md) : monté
// via app.use('/mystere', app) par la passerelle, ce fichier doit exporter
// l'app Express plutôt que d'écouter lui-même sur un port. app.listen()
// reste appelé quand ce fichier est lancé directement (dev local, ou
// déploiement Infomaniak autonome sans passerelle).
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Backend admin Phoenix en écoute sur http://localhost:${PORT}`);
  });
}
module.exports = app;
