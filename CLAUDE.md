# Les Enquêtes du Phoenix — jeu + backend d'administration

## Objectif
Escape game numérique (PWA joueur) + tableau de bord animateur : sessions, suivi des équipes en direct, chat, classement, éditeur de scénarios, guide de solution. Un seul process Node sert le tout.

## Stack
Node >= 22.5 (`node:sqlite` intégré, pas de dépendance native), Express 4, SQLite (`data/game.db`, WAL), JS vanilla en modules ES côté navigateur, Bootstrap côté jeu. Pas de build.

## Architecture
- `src/server.js` : jeu à `/`, admin sous `/admin`, API sous `/api` (publique) et `/api/admin` (cookie de session admin). Exporte l'app si importé (passerelle), écoute si lancé seul.
- `src/routes/publicRoutes.js` (joueurs : join/reprise, events/heartbeat, chat, classements), `adminRoutes.js` (sessions, équipes, QR de transfert, sauvegardes), `scenarioAdminRoutes.js` (édition scénarios, guide, images, QR d'étape).
- `src/scenarios.js` lit/écrit `game/scenarios/<code>/` (surchargeable via `SCENARIOS_DIR`).
- `game/` : app joueur (PWA, `service-worker.js`, `scripts/core|ui|locks|qr`). `public/` : pages admin (servies sous `/admin`).
- Interface v2 (charte « ranch », thème clair/sombre) : back-office = `public/shell.js` (barre latérale, thème Auto/Clair/Sombre dans localStorage `phoenixAdminTheme`, son des alertes `phoenixAdminSound`, script classique chargé dans le <head>) + `admin.css` (tokens) ; tableau de bord = grille de cartes d'équipe + panneau de détail (`teamPanelTemplate`, entrée `{summary, detail}` dans `teamCardById`) ; jeu = en-tête (anneau `#myProgress`, `#timer`), barre du bas `#nav` (Lieux/Sac/Scan/Indices/Carte, retirés par `applyScenarioChrome` si désactivés), `<dialog>` en feuilles du bas, `ui/chrome.js` (mode nuit `phoenixGameTheme`, texte d'étape repliable). Les identifiants DOM utilisés par le JS sont inchangés.
- Variante passerelle : branche `gateway` du dépôt (copie locale : `phoenix-admin-backend-gateway/`). Les correctifs communs doivent être reportés dans les deux branches.

## Modèle de données non évident
- `teams.local_state` : copie JSON du localStorage de jeu (envoyée par le heartbeat toutes les 20 s) pour reprendre sur un autre téléphone ; vidée à la clôture de session.
- `scenario_saves` : sauvegardes nommées d'une progression, par scénario, jamais effacées automatiquement.
- Heartbeat = événement `type: 'heartbeat'` (met à jour `last_seen_at`, filtré de l'historique admin).
- Reprise d'équipe : `GET /api/teams/resume?token=` (QR admin) ou `/join` avec le même nom d'équipe.

## Codes de jeu (vente aux particuliers) et marque
- Tables `code_batches` (lots : scénario, validité, nb d'équipes, réglages JSON, archivage) et `play_codes` (code unique, `solutions_unlocked_at` = déblocage manuel des solutions du guide pour ce code (`POST /api/admin/play-codes/:id/solutions`), statut `unused|active|ended|expired|revoked`, snapshot des réglages figé à l'activation). Sessions issues d'un code : `sessions.origin='code'`, `expires_at`, `max_teams` ; masquées de la liste « Parties » (`/api/admin/sessions?origin=all` pour tout voir).
- `src/playCodes.js` (logique : activation à la 1re connexion, expiration paresseuse + balayage 30 s, archivage horaire à 90 j, `guideFor`), `src/sessionOps.js` (close/reactivate), `src/rateLimit.js` (429 après 25 échecs/10 min/IP), `codeAdminRoutes.js` (lots, codes, extend/revoke/restore/reset, export CSV Odoo), `brandRoutes.js` (marque).
- Public : `POST /api/codes/check`, `GET /api/guide?code=` (solutions verrouillées côté serveur jusqu'à 30 min de jeu ; accès 30 j après la fin) → page `game/guide.html`. Kit acheteur public : `game/kit.html` (code de jeu) → `GET /api/kit?code=` (fiche de mise en place + étapes sans solutions, dès l'achat) et `GET /api/kit/qr?code=&n=` (QR d'une étape du scénario du code uniquement), lien depuis `guide.html`. Admin : `codes.html`, `kit.html` (fiche de mise en place + QR d'étapes + cartes-code, jamais les solutions), `brand.html`.
- Guide joueur et QR : `src/guideText.js` (`lockLines`/`linkLines`/`cleanNote` = solution lisible sans couleurs hexadécimales ni numéros d'étapes ; `qrSteps` = QR à imprimer, seulement les étapes à scanner : ni `default`/`toAdd` (sauf lieu `closed`), ni étapes qui en remplacent une autre via `replaceBy` (labyrinthe), ni cibles d'une zone cliquable `selector` ; aucun QR si `qrCodeReader` est false ; scénario sans guide = toutes ses étapes). Surcharges par entrée de guide.json : `qr: true|false`, `playerNote` (texte facultatif pour le joueur ; la note de l'animateur et la localisation ne sont JAMAIS envoyées au joueur). Admin : `GET /api/admin/scenario-editor/scenarios/:code/qr-steps`.
- Kit imprimable (admin et acheteur) : QR d'étapes à 4 par page A5 (2×2, page nommée `qr` en CSS, `@page` A4 pour la fiche et les cartes), logo + marque + scénario sur chaque QR, modules en couleur sombre de la marque (`src/qrStyle.js` : `cuir` si contraste ≥ 7 sur blanc, sinon noir ; correction d'erreur H). Tester l'impression via `page.pdf({preferCSSPageSize:true})` ; ne pas laisser de `min-height` d'écran en impression (page blanche intercalée).
- Marque par déploiement : réglage `brand` + fichiers `DATA_DIR/brand/` ; `game/scripts/brand.js` pose les variables CSS `--brand-*`, `[data-brand-*]`, cache `phoenixBrand` ; `/manifest.json` dynamique.
- Joueur : `?code=` pré-remplit la saisie, confirmation avant démarrage du chrono, compte à rebours de validité, écran « temps écoulé » + lien guide, SSE `reset` efface la progression.

## Documents multi-pages
`media` (étape) et `mediaRules` (scénario) acceptent plusieurs images séparées par `|` : `render.showMediaImage` affiche des flèches ‹ › (barre au-dessus pour les images en portrait), le compteur et le balayage tactile. `pageAdd` (étape) = `{ "3": [id] }` ajoute ces éléments à l'inventaire à la première affichage de la page 3. Les pages d'aide du scénario `maison` (`rules1..5.png`) sont des captures de l'interface annotées (générées hors dépôt).

## Commandes
- Lancer : `npm start` (port 4000, `PORT` surchargeable ; `DATA_DIR` pour une base de test séparée). Mot de passe admin : `npm run set-password -- "mdp"`.
- Test : par API (fetch/curl) puis navigateur ; pas de suite de tests automatisés.
- Déploiement Infomaniak : zip sans `node_modules` ni `data/*.db` (build `npm install`, start `npm start`, Node >= 22.5). Ne jamais écraser `data/`. Redémarrer Node si `src/` change (modules chargés une fois). Générer le zip avec adm-zip (PowerShell `Compress-Archive` écrit des `\` dans les chemins).

## Dépôt
https://github.com/Gatomlo/Phoenix-Quest-V2 (public). Branche `main` = site autonome ; branche `gateway` = variante pour node-gateway (`apps/mystere`). Sur le serveur : `git pull` puis redémarrer Node ; `data/`, `node_modules/` et `.env` sont ignorés (jamais écrasés).

## Pièges connus
- Service worker : incrémenter `APP_VERSION` à chaque changement de `game/` ; `/api` et `/admin` ne doivent jamais passer par le cache. Vider SW + caches avant de tester un correctif en local.
- `window.prompt()/alert()` sont bloqués sur certains mobiles : utiliser les modales maison (`confirmAction`, `promptAction`).
- Éviter les chemins absolus `/…` dans HTML/JS (montage sous préfixe).

## Méthode
Réponses en français et concises ; diagnostiquer par mesure (taille réelle, requêtes réseau) avant de corriger ; tester à 360 px de large.

- Connexion centralisée (node-gateway) : `src/gateway-bridge.js` (copie de `node-gateway/docs/gateway-bridge.js`) + `requireAdmin` dans `src/auth.js`. **Branche `gateway` uniquement** (la branche `main` est le site autonome). Si la passerelle fournit `req.gateway` avec le droit **admin** sur cet outil, la requête est authentifiée comme administrateur, sans session : la passerelle est interrogée à chaque requête, donc un accès retiré ou une déconnexion là-bas coupe l'accès aussitôt. Un simple « membre » n'obtient rien. Le mot de passe local reste valable. Hors passerelle : sans effet. Test : `test/gateway-bridge.test.js` (`npm test`). Droit à donner dans la passerelle : le nom de route de l'outil (ici le nom du dossier `Phoenix-Quest-V2`).

- Sécurité (branche `claude/security-fixes`) : tout ce qui vient d'un joueur (nom d'équipe, `payload.code`) ou d'un scénario importé passe par `escapeHtml` avant `innerHTML` dans `public/admin.js` et `public/scenario-editor.js` (XSS stocké joueur → animateur corrigé, reproduit puis vérifié dans un navigateur) ; descriptions d'étapes via `sanitizeHtml` (liste blanche). Connexion admin : 8 échecs / 15 min par IP puis 429, cookie `Secure` en HTTPS et limité au chemin de montage. Test : `test/security.test.js`.
