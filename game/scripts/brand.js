// Marque de l'instance (nom, logo, couleurs, polices) : script classique,
// chargé dans le <head> du jeu ET des pages admin (../scripts/brand.js).
// Applique d'abord la dernière marque connue (localStorage) pour éviter tout
// flash, puis rafraîchit depuis /api/brand. N'utilise aucun chemin absolu : la
// base de l'API est déduite de l'adresse de ce script (montage sous préfixe).
(function () {
  var KEY = 'phoenixBrand';
  var script = document.currentScript;
  var apiBase = script ? new URL('../api/', script.src).href : '/api/';
  var root = document.documentElement;
  var styleEl = null;
  var fontLinkEl = null;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; }
  }
  function write(b) {
    try { localStorage.setItem(KEY, JSON.stringify(b)); } catch (e) { /* stockage indisponible */ }
  }

  function fileUrl(brand, kind) {
    return brand.files && brand.files[kind] ? apiBase + 'brand/file/' + kind + '?v=' + brand.version : null;
  }

  function googleFontUrl(families) {
    return 'https://fonts.googleapis.com/css2?' + families.map(function (f) {
      return 'family=' + encodeURIComponent(f).replace(/%20/g, '+') + ':wght@400;700';
    }).join('&') + '&display=swap';
  }

  function applyFonts(brand) {
    var css = '';
    var displayFamily = brand.fontDisplay;
    var textFamily = brand.fontText;
    var displayFile = fileUrl(brand, 'font-display');
    var textFile = fileUrl(brand, 'font-text');
    if (displayFile) {
      css += '@font-face{font-family:"BrandDisplay";src:url("' + displayFile + '");font-display:swap}';
      displayFamily = 'BrandDisplay';
    }
    if (textFile) {
      css += '@font-face{font-family:"BrandText";src:url("' + textFile + '");font-display:swap}';
      textFamily = 'BrandText';
    }
    // Polices Google : seulement celles qui ne sont pas déjà fournies par un
    // fichier téléversé, et jamais pour les polices d'origine déjà servies par
    // la feuille de style de la page (Amatic SC / Figtree, déjà chargées).
    var needed = [];
    if (!displayFile && brand.fontDisplay !== 'Amatic SC') needed.push(brand.fontDisplay);
    if (!textFile && brand.fontText !== 'Figtree') needed.push(brand.fontText);
    if (needed.length && document.head) {
      if (!fontLinkEl) {
        fontLinkEl = document.createElement('link');
        fontLinkEl.rel = 'stylesheet';
        document.head.appendChild(fontLinkEl);
      }
      var href = googleFontUrl(needed);
      if (fontLinkEl.href !== href) fontLinkEl.href = href;
    }
    return { css: css, display: displayFamily, text: textFamily };
  }

  function apply(brand) {
    if (!brand) return;
    var fonts = applyFonts(brand);
    var cuir = brand.cuir;
    var rules =
      fonts.css +
      ':root{' +
        '--brand-primary:' + brand.primary + ';' +
        '--brand-secondary:' + brand.secondary + ';' +
        '--brand-cuir:' + cuir + ';' +
        '--brand-font-display:"' + fonts.display + '";' +
        '--brand-font-text:"' + fonts.text + '";' +
      '}';
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'brandStyle';
      (document.head || root).appendChild(styleEl);
    }
    styleEl.textContent = rules;
    window.PhoenixBrand = brand;
    decorate(brand);
    document.dispatchEvent(new CustomEvent('phoenix-brand', { detail: brand }));
  }

  // Textes et logos portés par des attributs : data-brand-name (nom complet),
  // data-brand-short (nom court), data-brand-logo (<img> du logo, avec repli
  // sur le logo d'origine déjà présent dans src).
  function decorate(brand) {
    if (!document.body) return;
    var i;
    var names = document.querySelectorAll('[data-brand-name]');
    for (i = 0; i < names.length; i++) names[i].textContent = brand.name;
    var shorts = document.querySelectorAll('[data-brand-short]');
    for (i = 0; i < shorts.length; i++) shorts[i].textContent = brand.shortName;
    var logo = fileUrl(brand, 'logo');
    var logoDark = fileUrl(brand, 'logo-dark') || logo;
    var imgs = document.querySelectorAll('[data-brand-logo]');
    for (i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute('data-brand-locked')) continue;
      var onDark = imgs[i].getAttribute('data-brand-logo') === 'dark';
      var url = onDark ? logoDark : logo;
      if (!imgs[i].getAttribute('data-brand-default')) imgs[i].setAttribute('data-brand-default', imgs[i].getAttribute('src') || '');
      var fallback = imgs[i].getAttribute('data-brand-default');
      // Aucun fichier téléversé : on revient toujours à l'image d'origine.
      if (url) imgs[i].src = url;
      else if (fallback) imgs[i].src = fallback;
      imgs[i].hidden = !url && !fallback;
    }
    // Le pictogramme d'origine reste affiché tant qu'aucun logo n'est téléversé.
    var marks = document.querySelectorAll('[data-brand-mark]');
    for (i = 0; i < marks.length; i++) marks[i].hidden = !!logo;
    var icon = fileUrl(brand, 'icon');
    var touch = document.querySelector('link[rel="apple-touch-icon"]');
    if (touch) {
      if (!touch.getAttribute('data-brand-default')) touch.setAttribute('data-brand-default', touch.getAttribute('href') || '');
      touch.href = icon || touch.getAttribute('data-brand-default');
    }
    var fav = fileUrl(brand, 'favicon');
    var favLink = document.getElementById('favicon');
    if (favLink) {
      if (!favLink.getAttribute('data-brand-default')) favLink.setAttribute('data-brand-default', favLink.getAttribute('href') || '');
      favLink.href = fav || favLink.getAttribute('data-brand-default');
    }
    var title = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (title) title.content = brand.shortName;
    var pageTitle = document.documentElement.getAttribute('data-brand-title');
    if (pageTitle !== null) document.title = (pageTitle ? pageTitle + ' — ' : '') + brand.name;
  }

  apply(read());
  document.addEventListener('DOMContentLoaded', function () { if (window.PhoenixBrand) decorate(window.PhoenixBrand); });

  fetch(apiBase + 'brand', { cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (brand) {
      if (!brand) return;
      write(brand);
      apply(brand);
    })
    .catch(function () { /* hors ligne : on garde la dernière marque connue */ });

  window.PhoenixBrandReload = function () {
    return fetch(apiBase + 'brand', { cache: 'no-cache' })
      .then(function (r) { return r.json(); })
      .then(function (brand) { write(brand); apply(brand); return brand; });
  };
})();
