/*
 * Padennis export page: wires the template chips, style dots and the
 * Save image / Share buttons. Stores nothing and makes no network requests.
 */
(function () {
  'use strict';

  var M = window.PadennisMatch;
  var C = window.PadennisCards;
  var I = window.PadennisI18n;
  var T = I.t;

  // Page text in the current language: elements marked data-i18n, the title and lang.
  function translatePage() {
    document.documentElement.lang = I.get();
    document.title = T('Padennis match card');
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (node) {
      node.textContent = T(node.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-label]'), function (node) {
      node.setAttribute('aria-label', T(node.getAttribute('data-i18n-label')));
    });
  }

  // Example match used by the "see an example card" link (#demo).
  var DEMO = 'v=1&sp=P&pl=D&fm=3&dc=T&dd=G&dt=20261207&r=W' +
    '&s=6.4.2040.140,3.6.1860.145,10.7.660.151.T&pt=61.68&gm=10.9&gp=4.19' +
    '&ps=7.6.2.3.8.7&t=5040.480.3480.1080&ar=45&hr=142.171.18&kc=610&m=2800';

  // The page starts in the phone's language; the language button changes it for
  // this visit only (the page stores nothing).
  var state = { match: null, template: 'result', style: 'dark', lang: 'en' };
  var el = {};

  function $(id) { return document.getElementById(id); }

  // Match data may arrive in the fragment (#v=1&...) or the query (?v=1&...).
  function linkData() {
    var hash = location.hash.replace(/^#/, '');
    if (hash === 'demo') return DEMO;
    if (/(^|&)v=/.test(hash)) return hash;
    return location.search;
  }

  function showError(message) {
    el.cardView.hidden = true;
    el.errorView.hidden = false;
    el.errorText.textContent = message;
  }

  function radio(container, items, current, onPick, decorate) {
    container.textContent = '';
    items.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(item.id === current));
      b.dataset.id = item.id;
      decorate(b, item);
      b.addEventListener('click', function () { onPick(item.id); });
      container.appendChild(b);
    });
  }

  function draw() {
    C.render(el.canvas, state.match, state.template, state.style);
    var t = C.TEMPLATES.filter(function (x) { return x.id === state.template; })[0];
    el.canvas.setAttribute('aria-label', T('Match card, $1 template, $2 style')
      .replace('$1', T(t.name)).replace('$2', T(C.stylesFor(state.match).filter(function (x) { return x.id === state.style; })[0].name)));
  }

  function buildControls() {
    // The buttons are rebuilt on every pick; keep keyboard focus on the picked one.
    var focused = document.activeElement;
    var refocus = focused && focused.parentNode && focused.dataset
      ? { group: focused.parentNode, id: focused.dataset.id } : null;
    var templates = C.templatesFor(state.match);
    radio(el.templates, templates, state.template, function (id) {
      state.template = id;
      buildControls();
      draw();
    }, function (b, t) { b.textContent = T(t.name); });
    var picked = el.templates.querySelector('[aria-checked="true"]');
    if (picked && picked.scrollIntoView) picked.scrollIntoView({ block: 'nearest', inline: 'nearest' });

    radio(el.styles, C.stylesFor(state.match), state.style, function (id) {
      state.style = id;
      buildControls();
      draw();
    }, function (b, s) {
      b.style.background = s.swatch;
      b.setAttribute('aria-label', T('$1 style').replace('$1', T(s.name)));
      b.title = T(s.name);
    });

    if (refocus && (refocus.group === el.templates || refocus.group === el.styles)) {
      var again = refocus.group.querySelector('[data-id="' + refocus.id + '"]');
      if (again) again.focus();
    }
  }

  function fileName() {
    var d = state.match.date;
    var stamp = d ? d.year + '-' + ('0' + d.month).slice(-2) + '-' + ('0' + d.day).slice(-2) : 'match';
    return 'padennis-' + stamp + '-' + state.template + '.png';
  }

  function toBlob() {
    return new Promise(function (resolve, reject) {
      el.canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('Could not make the image'));
      }, 'image/png');
    });
  }

  function say(message) { el.status.textContent = message; }

  function save() {
    toBlob().then(function (blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
      say(T('Image saved. If nothing downloaded, press and hold the card to save it.'));
    }).catch(function (e) { say(e.message); });
  }

  function canShareFiles() {
    if (!navigator.share || !navigator.canShare || typeof File === 'undefined') return false;
    try {
      return navigator.canShare({ files: [new File([new Blob(['x'])], 'x.png', { type: 'image/png' })] });
    } catch (e) {
      return false;
    }
  }

  function share() {
    toBlob().then(function (blob) {
      var file = new File([blob], fileName(), { type: 'image/png' });
      return navigator.share({ files: [file] });
    }).then(function () {
      say('');
    }).catch(function (e) {
      if (e && e.name === 'AbortError') return;
      say(T('Sharing did not work here. Use Save image instead.'));
    });
  }

  function load() {
    var data = linkData();
    I.set(state.lang);
    translatePage();
    try {
      state.match = M.parse(data);
    } catch (e) {
      if (e instanceof M.ParseError) {
        state.match = null;
        // Known messages are translated; the technical ones become one translated line.
        var table = I.TABLES[I.get()];
        var known = !table || Object.prototype.hasOwnProperty.call(table, e.message);
        return showError((known ? T(e.message) : T('The link is damaged')) + '.');
      }
      throw e;
    }
    // Fall back to the first template (Result) if the current one is not available here.
    var available = C.templatesFor(state.match);
    if (!available.some(function (t) { return t.id === state.template; })) {
      state.template = available[0].id;
    }
    el.errorView.hidden = true;
    el.cardView.hidden = false;
    say('');
    buildControls();
    draw();
  }

  function init() {
    el.canvas = $('card');
    el.templates = $('templates');
    el.styles = $('styles');
    el.cardView = $('card-view');
    el.errorView = $('error-view');
    el.errorText = $('error-text');
    el.status = $('status');

    var picker = $('lang');
    state.lang = I.fromBrowser(navigator.languages || [navigator.language]);
    I.LANGUAGES.forEach(function (l) {
      var o = document.createElement('option');
      o.value = l.code;
      o.lang = l.code;
      o.textContent = l.name;
      picker.appendChild(o);
    });
    picker.value = state.lang;
    picker.addEventListener('change', function () {
      state.lang = picker.value;
      load();
    });

    $('save').addEventListener('click', save);
    var shareButton = $('share');
    if (canShareFiles()) {
      shareButton.hidden = false;
      shareButton.addEventListener('click', share);
    }
    window.addEventListener('hashchange', load);
    load();
    // System fonts can finish loading after the first draw.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (state.match) draw(); });
  }

  init();
})();
