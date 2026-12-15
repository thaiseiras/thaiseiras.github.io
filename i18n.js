// Troca de idioma (PT / EN)
// O HTML permanece em português (idioma-fonte). Este motor traduz textos e atributos
// acessíveis (alt, aria-label, title, meta description) usando o dicionário em
// window.I18N_EN, carregado ANTES deste arquivo por i18n/<página>.en.js.
// Chave = texto exato em português (sem espaços nas pontas); valor = tradução em inglês.
// Se a página não tiver o seletor PT | EN no HTML (páginas dos cases), ele é criado aqui.
(function () {
  var EN = window.I18N_EN || {};

  var DICTS = { en: EN };
  var HTML_LANG = { pt: 'pt-BR', en: 'en' };
  var ATTRS = ['alt', 'aria-label', 'title'];
  var STORAGE_KEY = 'lang';

  var textOriginals = new WeakMap(); // nó de texto -> texto original (PT)
  var current = 'pt';

  function lookup(lang, text) {
    var dict = DICTS[lang];
    return dict && Object.prototype.hasOwnProperty.call(dict, text) ? dict[text] : null;
  }

  // Traduz uma string solta (usada pelo main.js para textos dinâmicos).
  function t(text) {
    var out = current === 'pt' ? null : lookup(current, text);
    return out === null ? text : out;
  }

  function translateTextNodes(lang) {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode && node.parentNode.nodeName;
        return p === 'SCRIPT' || p === 'STYLE' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var node;
    while ((node = walker.nextNode())) {
      var original = textOriginals.has(node) ? textOriginals.get(node) : node.nodeValue;
      var m = original.match(/^(\s*)([\s\S]*?)(\s*)$/); // \s inclui &nbsp;
      if (!m[2]) continue;
      var translated = lang === 'pt' ? null : lookup(lang, m[2]);
      if (translated !== null) {
        if (!textOriginals.has(node)) textOriginals.set(node, original);
        node.nodeValue = m[1] + translated + m[3];
      } else if (textOriginals.has(node)) {
        node.nodeValue = original;
        textOriginals.delete(node);
      }
    }
  }

  function translateAttributes(lang) {
    ATTRS.forEach(function (attr) {
      document.querySelectorAll('[' + attr + ']').forEach(function (el) {
        var store = 'i18nOrig' + attr.replace(/(^|-)(\w)/g, function (_, __, c) { return c.toUpperCase(); });
        var original = el.dataset[store] !== undefined ? el.dataset[store] : el.getAttribute(attr);
        var translated = lang === 'pt' ? null : lookup(lang, original);
        if (translated !== null) {
          el.dataset[store] = original;
          el.setAttribute(attr, translated);
        } else if (el.dataset[store] !== undefined) {
          el.setAttribute(attr, original);
          delete el.dataset[store];
        }
      });
    });

    if (document.documentElement.dataset.i18nTitle === undefined) document.documentElement.dataset.i18nTitle = document.title;
    var ttr = lang === 'pt' ? null : lookup(lang, document.documentElement.dataset.i18nTitle.trim());
    document.title = ttr === null ? document.documentElement.dataset.i18nTitle : ttr;

    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      if (meta.dataset.i18nOrig === undefined) meta.dataset.i18nOrig = meta.getAttribute('content');
      var tr = lang === 'pt' ? null : lookup(lang, meta.dataset.i18nOrig);
      meta.setAttribute('content', tr === null ? meta.dataset.i18nOrig : tr);
    }
  }

  function setLang(lang, persist) {
    if (lang !== 'pt' && !DICTS[lang]) lang = 'pt';
    current = lang;
    document.documentElement.lang = HTML_LANG[lang];
    translateTextNodes(lang);
    translateAttributes(lang);

    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });

    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  window.i18n = { t: t, setLang: setLang, get lang() { return current; } };

  function initialLang() {
    var fromUrl = new URLSearchParams(location.search).get('lang');
    if (fromUrl === 'pt' || fromUrl === 'en') return fromUrl;
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'pt' || saved === 'en') return saved;
    } catch (e) {}
    return 'pt';
  }

  // Páginas dos cases não têm o seletor no HTML: cria um discreto, fixo no canto inferior direito.
  if (!document.querySelector('[data-lang]')) {
    var css = document.createElement('style');
    css.textContent =
      '.i18n-float{position:fixed;right:16px;bottom:16px;z-index:10000;display:inline-flex;gap:2px;padding:3px;' +
      'border-radius:999px;background:rgba(13,26,51,.92);box-shadow:0 4px 18px rgba(0,0,0,.25);backdrop-filter:blur(8px)}' +
      '.i18n-float button{min-width:40px;min-height:34px;padding:0 10px;border:0;border-radius:999px;background:transparent;' +
      'color:#c9d3e6;font:600 12px/1 system-ui,-apple-system,sans-serif;letter-spacing:.06em;cursor:pointer}' +
      '.i18n-float button[aria-pressed="true"]{background:#fff;color:#0d1a33}' +
      '.i18n-float button:focus-visible{outline:2px solid #fff;outline-offset:2px}';
    document.head.appendChild(css);
    var box = document.createElement('div');
    box.className = 'i18n-float';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Idioma');
    box.innerHTML = '<button type="button" data-lang="pt" lang="pt">PT</button><button type="button" data-lang="en" lang="en">EN</button>';
    document.body.appendChild(box);
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang, true); });
  });

  var start = initialLang();
  if (start !== 'pt') setLang(start, false);
  else document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === 'pt'));
  });
})();
