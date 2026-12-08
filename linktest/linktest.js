// Prototype only: shows what reached the phone from the watch's test links
// (source/prototype/ExportPrototype.mc). The data is "id=..&n=..&pad=..&end=1",
// n being the length the watch sent. Removed once the export link is settled.
'use strict';
(function () {
  function parse(text) {
    var out = {};
    text.split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i > 0) out[pair.slice(0, i)] = pair.slice(i + 1);
    });
    return out;
  }

  var hash = location.hash.replace(/^#/, '');
  var search = location.search.replace(/^\?/, '');
  var where = hash ? 'fragment (#)' : (search ? 'query string (?)' : 'nowhere');
  var raw = hash || search;
  try { raw = decodeURIComponent(raw); } catch (e) { /* keep as it is */ }
  var data = parse(raw);
  var sent = parseInt(data.n, 10);
  // For a query string the key order may differ, so compare the length of the parts.
  var got = !raw ? 0 : hash ? raw.length
    : ('id=' + (data.id || '') + '&n=' + (data.n || '') + '&pad=' + (data.pad || '') + '&end=' + (data.end || '')).length;

  var whole = !!raw && data.end === '1' && got === sent;
  var verdict = document.getElementById('verdict');
  if (!raw) {
    verdict.textContent = 'No data arrived';
  } else if (whole) {
    verdict.textContent = 'All ' + sent + ' characters arrived in the ' + where +
      (hash ? '' : ', which the web host logs');
  } else {
    verdict.textContent = 'Data cut: ' + got + ' of ' + (isNaN(sent) ? '?' : sent) + ' characters, in the ' + where;
  }
  verdict.className = 'verdict ' + (whole && hash ? 'ok' : 'bad');

  var rows = [
    ['Test', data.id || '(none)'],
    ['Data arrived in', where],
    ['Characters sent / arrived', (isNaN(sent) ? '?' : sent) + ' / ' + got],
    ['End marker', data.end === '1' ? 'present' : 'missing'],
    ['Whole address length', String(location.href.length)],
    ['Both # and ?', hash && search ? 'yes: ' + search : 'no'],
    ['Browser', navigator.userAgent],
    ['Address', location.href]
  ];
  var dl = document.getElementById('details');
  rows.forEach(function (row) {
    var dt = document.createElement('dt');
    dt.textContent = row[0];
    var dd = document.createElement('dd');
    dd.textContent = row[1];
    dl.appendChild(dt);
    dl.appendChild(dd);
  });
})();
