/*
 * Padennis export page: reads match data from the link.
 * The link format is defined in docs/export-link.md (version 1).
 * Pure logic, no DOM access, so it runs in the browser and in Node tests.
 */
(function (root) {
  'use strict';

  var I = typeof module !== 'undefined' && module.exports ? require('./i18n.js') : root.PadennisI18n;
  var T = I.t;

  var VERSION = 1;
  var MAX_SETS = 5;

  var SPORTS = { P: 'Padel', T: 'Tennis' };
  var PLAYERS = { D: 'Doubles', S: 'Singles' };
  var LENGTHS = { '1': 'Single set', '3': 'Best of 3', '5': 'Best of 5' };
  var DEUCE = { A: 'Advantage', G: 'Golden point', S: 'Star point', N: 'No-ad' };
  var DECIDING_POINT_LABEL = { G: 'GOLDEN POINTS', S: 'STAR POINTS', N: 'DECIDING POINTS' };
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  function ParseError(message) {
    this.name = 'ParseError';
    this.message = message;
  }
  ParseError.prototype = Object.create(Error.prototype);

  // Non-negative whole number, or null when empty. Throws on anything else.
  function int(text, field, max) {
    if (text === undefined || text === null || text === '') return null;
    if (!/^\d{1,7}$/.test(text)) throw new ParseError('Bad number in "' + field + '"');
    var n = parseInt(text, 10);
    if (max !== undefined && n > max) throw new ParseError('Number too large in "' + field + '"');
    return n;
  }

  function parts(text, field, min, max) {
    var list = text.split('.');
    if (list.length < min || list.length > max) throw new ParseError('Wrong number of parts in "' + field + '"');
    return list;
  }

  function pair(params, key, max) {
    if (!params.has(key)) return null;
    var p = parts(params.get(key), key, 2, 2);
    var us = int(p[0], key, max);
    var them = int(p[1], key, max);
    if (us === null || them === null) throw new ParseError('Missing value in "' + key + '"');
    return { us: us, them: them };
  }

  function choice(params, key, table, required) {
    if (!params.has(key)) {
      if (required) throw new ParseError('Missing "' + key + '"');
      return null;
    }
    var v = params.get(key);
    if (!Object.prototype.hasOwnProperty.call(table, v)) throw new ParseError('Unknown value in "' + key + '"');
    return v;
  }

  function parseDate(text) {
    var m = /^(\d{4})(\d{2})(\d{2})$/.exec(text || '');
    if (!m) throw new ParseError('Bad date in "dt"');
    var y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) throw new ParseError('Bad date in "dt"');
    return { year: y, month: mo, day: d };
  }

  function parseSets(text) {
    if (!text) throw new ParseError('Missing "s"');
    var raw = text.split(',');
    if (raw.length > MAX_SETS) throw new ParseError('Too many sets in "s"');
    return raw.map(function (one) {
      var p = parts(one, 's', 2, 5);
      var kind = p[4] || '';
      if (kind !== '' && kind !== 'T') throw new ParseError('Unknown set kind in "s"');
      var us = int(p[0], 's', 99);
      var them = int(p[1], 's', 99);
      if (us === null || them === null) throw new ParseError('Missing set score in "s"');
      return {
        us: us,
        them: them,
        seconds: int(p[2], 's', 86400),
        avgHr: int(p[3], 's', 250),
        tieBreak: kind === 'T'
      };
    });
  }

  /*
   * Turns the query string or fragment ("v=1&sp=P&...") into a match object.
   * Accepts a string (with or without a leading "?" or "#") or a URLSearchParams.
   */
  function parse(input) {
    var params = typeof input === 'string' ? new URLSearchParams(input.replace(/^[#?]/, '')) : input;
    if (!params || !params.has('v')) throw new ParseError('No match data in the link');
    if (params.get('v') !== String(VERSION)) throw new ParseError('This link was made by a newer version of Padennis');

    var match = {
      // Language of the watch app (lg=es, fr, it or pt); anything else is English.
      // The page itself starts in the phone's language (app.js).
      lang: I.supported(params.get('lg') || '') ? params.get('lg') : 'en',
      sport: choice(params, 'sp', SPORTS, true),
      players: choice(params, 'pl', PLAYERS, false),
      length: choice(params, 'fm', LENGTHS, false),
      deciding: choice(params, 'dc', { F: 1, T: 1 }, false),
      deuce: choice(params, 'dd', DEUCE, false),
      date: params.has('dt') ? parseDate(params.get('dt')) : null,
      result: choice(params, 'r', { W: 1, L: 1, D: 1 }, true),
      sets: parseSets(params.get('s')),
      points: pair(params, 'pt', 9999),
      games: pair(params, 'gm', 999),
      decidingPoints: null,
      time: null,
      avgRest: null,
      heart: null,
      kcal: null,
      metres: null
    };

    if (params.has('gp')) {
      var gp = pair(params, 'gp', 999);
      if (gp.us > gp.them) throw new ParseError('"gp" won is more than played');
      match.decidingPoints = { won: gp.us, played: gp.them };
    }
    if (params.has('t')) {
      var t = parts(params.get('t'), 't', 4, 4).map(function (x) { return int(x, 't', 86400); });
      match.time = { total: t[0], warmup: t[1], play: t[2], rest: t[3] };
    }
    if (params.has('ar')) match.avgRest = int(params.get('ar'), 'ar', 86400);
    if (params.has('hr')) {
      var h = parts(params.get('hr'), 'hr', 3, 3).map(function (x) { return int(x, 'hr', 250); });
      match.heart = { avg: h[0], max: h[1], drop: h[2] };
    }
    if (params.has('kc')) match.kcal = int(params.get('kc'), 'kc', 99999);
    if (params.has('m')) match.metres = int(params.get('m'), 'm', 999999);

    // Sets won are counted from the set scores; the match tie-break counts as a set.
    var won = { us: 0, them: 0 };
    match.sets.forEach(function (s) {
      if (s.us > s.them) won.us++;
      else if (s.them > s.us) won.them++;
    });
    match.setsWon = won;
    return match;
  }

  // True when the link carries any health data (Record activity was on).
  function hasHealth(m) {
    if (m.heart && (m.heart.avg !== null || m.heart.max !== null)) return true;
    if (m.kcal !== null || m.metres !== null) return true;
    return m.sets.some(function (s) { return s.avgHr !== null; });
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // 5040 -> "1:24" (hours and minutes)
  function hoursMinutes(sec) {
    if (sec === null || sec === undefined) return '';
    var min = Math.round(sec / 60);
    return Math.floor(min / 60) + ':' + pad2(min % 60);
  }

  // 45 -> "0:45" (minutes and seconds)
  function minutesSeconds(sec) {
    if (sec === null || sec === undefined) return '';
    return Math.floor(sec / 60) + ':' + pad2(sec % 60);
  }

  // 2040 -> "34 min"
  function minutes(sec) {
    if (sec === null || sec === undefined) return '';
    return Math.round(sec / 60) + ' min';
  }

  function distance(metres) {
    if (metres === null || metres === undefined) return '';
    return (metres / 1000).toFixed(1) + ' km';
  }

  function dateText(d) {
    if (!d) return '';
    return d.day + ' ' + T(MONTHS[d.month - 1]) + ' ' + d.year;
  }

  function sportLine(m) {
    var s = T(SPORTS[m.sport]).toUpperCase();
    return m.players ? s + ' · ' + T(PLAYERS[m.players]).toUpperCase() : s;
  }

  function formatLine(m) {
    var bits = [];
    if (m.length) bits.push(T(LENGTHS[m.length]));
    if (m.deuce) bits.push(T(DEUCE[m.deuce]));
    return bits.join(' · ');
  }

  // Column labels: S1, S2, ... and TB for a match tie-break that replaced a set.
  function setLabel(set, index) {
    return set.tieBreak ? 'TB' : 'S' + (index + 1);
  }

  function resultWord(m) {
    return T(m.result === 'W' ? 'WON' : m.result === 'L' ? 'LOST' : 'DRAW');
  }

  // Set scores, US first: "6-4 · 3-6 · 10-7"
  function setsLine(m) {
    return m.sets.map(function (s) { return s.us + '-' + s.them; }).join(' · ');
  }

  function decidingPointLabel(m) {
    return T(DECIDING_POINT_LABEL[m.deuce] || 'DECIDING POINTS');
  }

  var api = {
    VERSION: VERSION,
    ParseError: ParseError,
    parse: parse,
    hasHealth: hasHealth,
    hoursMinutes: hoursMinutes,
    minutesSeconds: minutesSeconds,
    minutes: minutes,
    distance: distance,
    dateText: dateText,
    sportLine: sportLine,
    formatLine: formatLine,
    setLabel: setLabel,
    resultWord: resultWord,
    setsLine: setsLine,
    decidingPointLabel: decidingPointLabel
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PadennisMatch = api;
})(this);
