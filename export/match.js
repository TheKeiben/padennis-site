/*
 * Padennis export page: reads match data from the link.
 * The link format is defined in docs/export-link.md (version 1 for padel and tennis,
 * version 2 for beach volleyball and table tennis, version 3 for all the matches of one
 * activity).
 * Pure logic, no DOM access, so it runs in the browser and in Node tests.
 */
(function (root) {
  'use strict';

  var I = typeof module !== 'undefined' && module.exports ? require('./i18n.js') : root.PadennisI18n;
  var T = I.t;

  var VERSION = 3;
  // The watch keeps the last 5 matches.
  var MAX_MATCHES = 5;
  // Table tennis has up to 7 games; the other sports up to 5 sets.
  var MAX_SETS = 7;

  var SPORTS = { P: 'Padel', T: 'Tennis', B: 'Beach volleyball', TT: 'Table tennis' };
  // Sports whose set scores are points (no games, no 40-40 rule): link version 2.
  var RALLY = { B: 1, TT: 1 };
  var PLAYERS = { D: 'Doubles', S: 'Singles' };
  var LENGTHS = { '1': 'Single set', '3': 'Best of 3', '5': 'Best of 5', '7': 'Best of 7' };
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

  // Version 3: "W.5040.6.4.3.6,L.4080.3.6" = result, seconds, then US and THEM of each set.
  function parseSession(text, maxSets) {
    if (!text) throw new ParseError('Missing "ma"');
    var raw = text.split(',');
    if (raw.length > MAX_MATCHES) throw new ParseError('Too many matches in "ma"');
    return raw.map(function (one) {
      var p = parts(one, 'ma', 2, 2 + 2 * maxSets);
      if (!/^[WLD]$/.test(p[0]) || p.length % 2) throw new ParseError('Bad match in "ma"');
      var sets = [];
      for (var i = 2; i < p.length; i += 2) {
        var us = int(p[i], 'ma', 99), them = int(p[i + 1], 'ma', 99);
        if (us === null || them === null) throw new ParseError('Missing set score in "ma"');
        sets.push({ us: us, them: them });
      }
      return { result: p[0], seconds: int(p[1], 'ma', 86400), sets: sets, setsWon: countSets(sets) };
    });
  }

  // Sets won are counted from the set scores; the match tie-break counts as a set.
  function countSets(sets) {
    var won = { us: 0, them: 0 };
    sets.forEach(function (s) {
      if (s.us > s.them) won.us++;
      else if (s.them > s.us) won.them++;
    });
    return won;
  }

  /*
   * Turns the query string or fragment ("v=1&sp=P&...") into a match object.
   * Accepts a string (with or without a leading "?" or "#") or a URLSearchParams.
   */
  function parse(input) {
    var params = typeof input === 'string' ? new URLSearchParams(input.replace(/^[#?]/, '')) : input;
    if (!params || !params.has('v')) throw new ParseError('No match data in the link');
    var version = params.get('v');
    if (version !== '1' && version !== '2' && version !== '3') throw new ParseError('This link was made by a newer version of Padennis');

    var several = version === '3';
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
      result: choice(params, 'r', { W: 1, L: 1, D: 1 }, !several),
      sets: several ? [] : parseSets(params.get('s')),
      // Version 3: the matches of the activity, and the number of the first one.
      session: null,
      firstNumber: 1,
      // Points card: three pairs, see docs/export-link.md (ps).
      pointStats: null,
      points: pair(params, 'pt', 9999),
      games: pair(params, 'gm', 999),
      decidingPoints: null,
      time: null,
      avgRest: null,
      heart: null,
      kcal: null,
      metres: null
    };
    if (several) {
      match.session = parseSession(params.get('ma'), match.sport === 'TT' ? 7 : 5);
      match.firstNumber = int(params.get('no'), 'no', 9999) || 1;
      match.time = { total: match.session.reduce(function (a, one) { return a + (one.seconds || 0); }, 0) };
      match.setsWon = { us: 0, them: 0 };
      return match;
    }
    // Version 1 is padel and tennis only, with up to 5 sets.
    if (version === '1' && (RALLY[match.sport] || match.sets.length > 5)) throw new ParseError('The link is damaged');
    if (match.sport !== 'TT' && match.sets.length > 5) throw new ParseError('Too many sets in "s"');
    if (RALLY[match.sport]) {
      // No games, no 40-40 rule and no deciding-set rule in these sports.
      match.games = null;
      match.deuce = null;
      match.deciding = null;
    }

    if (params.has('gp')) {
      var gp = pair(params, 'gp', 999);
      if (gp.us > gp.them) throw new ParseError('"gp" won is more than played');
      match.decidingPoints = { won: gp.us, played: gp.them };
    }
    if (params.has('ps')) {
      var ps = parts(params.get('ps'), 'ps', 6, 6).map(function (x) { return int(x, 'ps', 9999); });
      if (ps.indexOf(null) >= 0) throw new ParseError('Missing value in "ps"');
      match.pointStats = [0, 2, 4].map(function (i) { return { us: ps[i], them: ps[i + 1] }; });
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

    match.setsWon = countSets(match.sets);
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

  // Beach volleyball or table tennis: set scores are points.
  function isRally(m) {
    return !!RALLY[m.sport];
  }

  function sportLine(m) {
    var s = T(SPORTS[m.sport]).toUpperCase();
    return m.players ? s + ' · ' + T(PLAYERS[m.players]).toUpperCase() : s;
  }

  function formatLine(m) {
    var bits = [];
    if (m.length) bits.push(T(m.sport === 'TT' && m.length === '1' ? 'Single game' : LENGTHS[m.length]));
    if (m.deuce) bits.push(T(DEUCE[m.deuce]));
    return bits.join(' · ');
  }

  // Column labels: S1, S2, ... and TB for a match tie-break that replaced a set; table
  // tennis games are G1, G2, ... (J1 in Spanish, as on the watch).
  function setLabel(set, index, m) {
    if (m && m.sport === 'TT') return own('G (table tennis)', 'G') + (index + 1);
    return set.tieBreak ? 'TB' : 'S' + (index + 1);
  }

  // Header of the match column: games won in table tennis, sets otherwise.
  function matchLabel(m) {
    return m.sport === 'TT' ? own('GAMES (table tennis)', 'GAMES') : 'MATCH';
  }

  // A translation kept apart from a word that reads the same in English.
  function own(key, english) {
    var v = T(key);
    return v === key ? english : v;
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
    matchLabel: matchLabel,
    isRally: isRally,
    own: own,
    resultWord: resultWord,
    setsLine: setsLine,
    decidingPointLabel: decidingPointLabel
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PadennisMatch = api;
})(this);
