/*
 * Padennis export page: draws a match card on a canvas.
 * Layout is written in the wireframe's units (a 252 x 448 card) and scaled
 * to the canvas, so the saved image is story sized (9:16, 1080 x 1920).
 */
(function (root) {
  'use strict';

  var M = root.PadennisMatch;
  var T = root.PadennisI18n.t;
  var W = 252, H = 448, PAD = 18;
  var CREATOR = 'TheKeiben';
  var FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

  var STYLES = {
    dark: {
      name: 'Dark', swatch: '#06200f',
      bg: ['#0f3a1c', '#06200f', '#000000'],
      fg: '#ffffff', muted: '#9fb3a4', us: '#7cc4ff', them: '#ff8f8a', gold: '#ffc83d',
      track: '#1c3b27', heart: '#ff4d4d', warm: '#ffffff', play: '#c6e22e', rest: '#5d6b61',
      logo: ['#c6e22e', '#ffffff']
    },
    light: {
      name: 'Light', swatch: '#f7f4ec',
      bg: '#f7f4ec',
      fg: '#14231a', muted: '#6b766e', us: '#1f6fc0', them: '#d2453f', gold: '#e0a100',
      track: '#e1dccd', heart: '#d2453f', warm: '#14231a', play: '#6f8f00', rest: '#b9b3a2',
      logo: ['#14231a', '#c6e22e']
    },
    bold: {
      name: 'Bold', swatch: '#ffd400', bigScore: 1.3,
      bg: '#ffd400',
      fg: '#111111', muted: '#5b4d00', us: '#0a49c9', them: '#d6191a', gold: '#111111',
      track: '#f0bf00', heart: '#d6191a', warm: '#ffffff', play: '#111111', rest: '#b89a00',
      logo: ['#111111', '#111111']
    }
  };

  var TEMPLATES = [
    { id: 'result', name: 'Result' },
    { id: 'minimal', name: 'Minimal' },
    { id: 'stats', name: 'Match stats' },
    { id: 'points', name: 'Points' },
    { id: 'sets', name: 'Sets' },
    { id: 'time', name: 'Time' },
    { id: 'fitness', name: 'Fitness', needsHealth: true },
    { id: 'full', name: 'Full' },
    { id: 'session', name: 'Session' }
  ];

  // ---- drawing helpers (all sizes in card units) -------------------------

  function font(ctx, size, weight) {
    ctx.font = (weight || 700) + ' ' + size + 'px ' + FONT;
  }

  function spacing(ctx, px) {
    if ('letterSpacing' in ctx) ctx.letterSpacing = (px || 0) + 'px';
  }

  // Draws runs of text [{t, c}] on one line. align: left | center | right.
  // Every text run passes through the page language (English text is the key).
  function runs(ctx, list, x, y, size, weight, align, letter) {
    list = list.map(function (r) {
      return r.icon ? r : { t: T(r.t), c: r.c, size: r.size };
    });
    font(ctx, size, weight);
    spacing(ctx, letter);
    var widths = list.map(function (r) {
      if (r.icon) return (r.size || size) * 0.8 + (r.gap || 0);
      if (r.size && r.size !== size) {
        font(ctx, r.size, weight);
        var w = ctx.measureText(r.t).width;
        font(ctx, size, weight);
        return w;
      }
      return ctx.measureText(r.t).width;
    });
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    var start = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
    ctx.textAlign = 'left';
    list.forEach(function (r, i) {
      if (r.icon) {
        var is = (r.size || size) * 0.8;
        // Bottom of the icon sits on the text baseline.
        heart(ctx, start, y + size * 0.86 - is * 0.95, is, r.c);
      } else if (r.size && r.size !== size) {
        font(ctx, r.size, weight);
        ctx.fillStyle = r.c;
        // Smaller run sits on the same baseline as the main text.
        ctx.textBaseline = 'alphabetic';
        ctx.fillText(r.t, start, y + size * 0.86);
        ctx.textBaseline = 'top';
        font(ctx, size, weight);
      } else {
        ctx.fillStyle = r.c;
        ctx.fillText(r.t, start, y);
      }
      start += widths[i];
    });
    spacing(ctx, 0);
    lowest = Math.max(lowest, y + size);
    return total;
  }

  // The largest size, from size down to min in half steps, at which the text (in the
  // page language) fits in maxW. Long lines come from table tennis's seven games and
  // the longer sport names (owner, 0.3.0).
  function fitSize(ctx, s, size, weight, maxW, letter, min) {
    var t = T(s);
    spacing(ctx, letter);
    for (; size > min; size -= 0.5) {
      font(ctx, size, weight);
      if (ctx.measureText(t).width <= maxW) break;
    }
    spacing(ctx, 0);
    return size;
  }

  // Heart drawn as a shape, so phones never swap in a colour emoji.
  function heart(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 24, s / 24);
    ctx.beginPath();
    ctx.moveTo(12, 21.5);
    ctx.bezierCurveTo(5, 16, 1, 12, 1, 7.5);
    ctx.bezierCurveTo(1, 4.2, 3.6, 2, 6.6, 2);
    ctx.bezierCurveTo(8.8, 2, 10.8, 3.3, 12, 5.2);
    ctx.bezierCurveTo(13.2, 3.3, 15.2, 2, 17.4, 2);
    ctx.bezierCurveTo(20.4, 2, 23, 4.2, 23, 7.5);
    ctx.bezierCurveTo(23, 12, 19, 16, 12, 21.5);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  // Lowest text drawn (card units), and where the gear art starts.
  var lowest = 0, GEAR_TOP = 300;

  function text(ctx, t, x, y, size, weight, color, align, letter) {
    return runs(ctx, [{ t: String(t), c: color }], x, y, size, weight, align || 'left', letter);
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function hline(ctx, x1, x2, y, color, width) {
    ctx.fillStyle = color;
    ctx.fillRect(x1, y, x2 - x1, width || 1);
  }

  function background(ctx, st) {
    if (Array.isArray(st.bg)) {
      // CSS linear-gradient(160deg, ...) across the card.
      var a = (160 - 90) * Math.PI / 180;
      var dx = Math.cos(a), dy = Math.sin(a);
      var half = (Math.abs(W * dx) + Math.abs(H * dy)) / 2;
      var g = ctx.createLinearGradient(W / 2 - dx * half, H / 2 - dy * half, W / 2 + dx * half, H / 2 + dy * half);
      g.addColorStop(0, st.bg[0]);
      g.addColorStop(0.6, st.bg[1]);
      g.addColorStop(1, st.bg[2]);
      ctx.fillStyle = g;
    } else {
      ctx.fillStyle = st.bg;
    }
    ctx.fillRect(0, 0, W, H);
    if (st.art) {
      ctx.save();
      // The racket or ball fades behind a card whose text reaches down to it.
      if (st.gear && lowest > GEAR_TOP) ctx.globalAlpha = 0.16;
      st.art(ctx);
      ctx.restore();
    }
  }

  function header(ctx, m, st) {
    var dateW = text(ctx, M.dateText(m.date), W - PAD, PAD, 10, 800, st.muted, 'right', 1);
    var size = fitSize(ctx, M.sportLine(m), 10, 800, W - 2 * PAD - dateW - 8, 1, 7);
    text(ctx, M.sportLine(m), PAD, PAD + (10 - size) / 2, size, 800, st.muted, 'left', 1);
  }

  // Creator logo (assets/logo/creator-logo.svg) drawn as a shape, h card units tall, top left at x, y.
  function creatorLogo(ctx, x, y, h, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(h / 127, h / 127);
    ctx.translate(-166, -204);
    ctx.beginPath();
    ctx.moveTo(166, 232); ctx.lineTo(255, 232); ctx.lineTo(255, 204); ctx.lineTo(382, 204);
    ctx.lineTo(382, 331); ctx.lineTo(166, 331); ctx.closePath();
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(171.5, 331); ctx.lineTo(171.5, 237.5); ctx.lineTo(260.5, 237.5);
    ctx.moveTo(260.5, 331); ctx.lineTo(260.5, 209.5); ctx.lineTo(376.5, 209.5);
    ctx.lineTo(376.5, 325.5); ctx.lineTo(166, 325.5);
    ctx.stroke();
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(171.5, 237.5); ctx.lineTo(260.5, 325.5); ctx.lineTo(376.5, 209.5);
    ctx.stroke();
    ctx.restore();
  }

  // Padennis app logo (assets/logo/padennis-logo.svg), size card units square, top left at x, y.
  // A one-line ball whose seam closes into a D, drawn as shapes so it needs no image file.
  // colors: [line, D]. Geometry is in the SVG's units (viewBox 8 8 84 84).
  function appLogo(ctx, x, y, size, colors) {
    var PI = Math.PI;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 84, size / 84);
    ctx.translate(-8, -8);
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.arc(50, 32, 18, -PI / 2, PI / 2, false);
    ctx.arc(50, 68, 18, -PI / 2, PI / 2, true);
    ctx.arc(50, 50, 36, PI / 2, 2 * PI, false);
    ctx.stroke();
    // The D: inside a circle parallel to the outer line, outside the lower seam circle,
    // on the near side of a radial cut at 200 degrees.
    var a = 200 * PI / 180, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
    var ox = 50 - nx * 4.75, oy = 50 - ny * 4.75;
    ctx.beginPath();
    ctx.arc(50, 50, 26.5, 0, 2 * PI);
    ctx.clip();
    ctx.beginPath();
    ctx.rect(-100, -100, 300, 300);
    ctx.arc(50, 68, 27.5, 0, 2 * PI);
    ctx.clip('evenodd');
    ctx.beginPath();
    ctx.moveTo(ox - dx * 200, oy - dy * 200);
    ctx.lineTo(ox + dx * 200, oy + dy * 200);
    ctx.lineTo(ox + dx * 200 + nx * 400, oy + dy * 200 + ny * 400);
    ctx.lineTo(ox - dx * 200 + nx * 400, oy - dy * 200 + ny * 400);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = colors[1];
    ctx.fillRect(0, 0, 50, 100);
    ctx.beginPath();
    ctx.arc(50, 32, 8.5, 0, 2 * PI);
    ctx.fill();
    ctx.restore();
  }

  function footer(ctx, m, st) {
    var y = H - 16 - 12;
    // App logo, centred on the PADENNIS capitals, then the app name.
    var logo = 11;
    appLogo(ctx, PAD, y + 5 - logo / 2, logo, st.logo);
    var nameX = PAD + logo + 4;
    var x = nameX + text(ctx, 'PADENNIS', nameX, y, 10, 800, st.muted, 'left', 1) + 6;
    // Creator credit after the app name, a little faded: "by <name>" then the creator logo,
    // both on the PADENNIS baseline.
    var logoH = 7.4, baseline = y + 10 * 0.86;
    ctx.save();
    ctx.globalAlpha = 0.75;
    x += text(ctx, T('by') + ' ' + CREATOR, x, baseline - 9 * 0.86, 9, 600, st.muted, 'left') + 3.5;
    creatorLogo(ctx, x, baseline - logoH, logoH, st.muted);
    ctx.restore();
    if (m.time) text(ctx, M.hoursMinutes(m.time.total), W - PAD, y, 10, 800, st.muted, 'right', 1);
  }

  // Colour of the side that won the match; plain text colour for a draw.
  function winnerColor(m, st) {
    return m.result === 'W' ? st.us : m.result === 'L' ? st.them : st.fg;
  }

  // 'us' or 'them' for the side that won the match, null for a draw.
  function winnerSide(m) {
    return m.result === 'W' ? 'us' : m.result === 'L' ? 'them' : null;
  }

  function setColor(us, them, side, st) {
    if (side === 'us') return us > them ? st.us : st.fg;
    return them > us ? st.them : st.fg;
  }

  // A centred headline, made smaller when it is wider than the card (the Bold style's
  // larger text with the longer words of other languages: GANADO, GAGNÉ...).
  function bigText(ctx, s, y, size, color, letter) {
    var fitted = fitSize(ctx, s, size, 900, W - 2 * PAD, letter, 12);
    text(ctx, s, W / 2, y + (size - fitted) / 2, fitted, 900, color, 'center', letter);
  }

  // "WON 2–1", US sets first.
  function headline(m) {
    return M.resultWord(m) + ' ' + m.setsWon.us + '–' + m.setsWon.them;
  }

  // Score table: THEM on top, US below (as on the watch), MATCH column then each set.
  function scoreTable(ctx, m, st, y, size) {
    var cols = [{ label: M.matchLabel(m), us: m.setsWon.us, them: m.setsWon.them, match: true }];
    m.sets.forEach(function (s, i) {
      cols.push({ label: M.setLabel(s, i, m), us: s.us, them: s.them });
    });
    font(ctx, 9, 700);
    var nameW = Math.max(ctx.measureText(T('THEM')).width, ctx.measureText(T('US')).width) + 6;
    // Many columns (table tennis has up to seven games): smaller numbers, closer columns.
    var gap = 16, widths, total;
    for (;;) {
      widths = cols.map(function (c) {
        font(ctx, 9, 700);
        var lw = ctx.measureText(T(c.label)).width;
        font(ctx, size, 800);
        return Math.max(lw, ctx.measureText(String(c.us)).width, ctx.measureText(String(c.them)).width) + gap;
      });
      total = nameW + widths.reduce(function (a, b) { return a + b; }, 0);
      if (total <= W - 2 * (st.net ? 15 : 8) || size <= 9) break;
      if (gap > (st.net ? 6 : 8)) gap -= 2;
      else size -= 1;
    }
    var x0 = (W - total) / 2;
    var headH = 13, rowH = Math.round(size * 1.45) + 4;

    var x = x0 + nameW;
    cols.forEach(function (c, i) {
      text(ctx, c.label, x + widths[i] / 2, y + 2, 9, 700, st.muted, 'center');
      x += widths[i];
    });
    var rows = [
      { name: 'THEM', side: 'them', y: y + headH },
      { name: 'US', side: 'us', y: y + headH + rowH }
    ];
    rows.forEach(function (r) {
      var nameColor = r.side === 'us' ? st.us : st.them;
      text(ctx, r.name, x0, r.y + 2 + (size - 9) / 2 + 1, 9, 700, nameColor, 'left');
      var cx = x0 + nameW;
      cols.forEach(function (c, i) {
        // MATCH column: only the winner's number takes its team colour.
        var color = c.match ? (r.side === winnerSide(m) ? winnerColor(m, st) : st.fg)
          : setColor(c.us, c.them, r.side, st);
        text(ctx, c[r.side], cx + widths[i] / 2, r.y + 2, size, 800, color, 'center');
        cx += widths[i];
      });
    });
    return headH + rowH * 2;
  }

  // Two-sided bar: US share on the left in US colour, THEM on the right.
  function versusBar(ctx, st, label, us, them, y) {
    text(ctx, label, PAD, y, 9, 800, st.muted, 'left', 1);
    var rowY = y + 13;
    text(ctx, us, PAD + 30, rowY + 1, 12, 800, st.fg, 'right');
    var bx = PAD + 36, bw = W - PAD - 24 - 6 - bx;
    var share = us + them > 0 ? us / (us + them) : 0.5;
    ctx.save();
    roundRect(ctx, bx, rowY, bw, 14, 7);
    ctx.clip();
    ctx.fillStyle = st.them;
    ctx.fillRect(bx, rowY, bw, 14);
    ctx.fillStyle = st.us;
    ctx.fillRect(bx, rowY, bw * share, 14);
    ctx.restore();
    text(ctx, them, bx + bw + 6, rowY + 1, 12, 800, st.fg, 'left');
    return 13 + 14 + 12;
  }

  // One-sided bar: deciding points won by US out of those played.
  function decidingBar(ctx, m, st, y) {
    var dp = m.decidingPoints;
    text(ctx, M.decidingPointLabel(m), PAD, y, 9, 800, st.muted, 'left', 1);
    var rowY = y + 13;
    text(ctx, dp.won + '/' + dp.played, PAD + 30, rowY + 1, 12, 800, st.fg, 'right');
    var bx = PAD + 36, bw = W - PAD - 24 - 6 - bx;
    ctx.save();
    roundRect(ctx, bx, rowY, bw, 14, 7);
    ctx.clip();
    ctx.fillStyle = st.track;
    ctx.fillRect(bx, rowY, bw, 14);
    ctx.fillStyle = st.gold;
    ctx.fillRect(bx, rowY, dp.played > 0 ? bw * dp.won / dp.played : 0, 14);
    ctx.restore();
    return 13 + 14 + 12;
  }

  function statBars(ctx, m, st, y) {
    var h = 0;
    function bar(fn) {
      var at = clear(st, y + h, 27);
      h = at - y + fn(at);
    }
    if (m.points) bar(function (at) { return versusBar(ctx, st, 'POINTS', m.points.us, m.points.them, at); });
    if (m.games) bar(function (at) { return versusBar(ctx, st, 'GAMES', m.games.us, m.games.them, at); });
    if (m.decidingPoints && m.deuce !== 'A') bar(function (at) { return decidingBar(ctx, m, st, at); });
    return h;
  }

  // Row of big numbers with small labels under them, spread across the card.
  function figures(ctx, st, y, list, size) {
    var n = list.length, from = y;
    y = clear(st, y, size * 1.2 + 13);
    list.forEach(function (f, i) {
      var cx = PAD + (W - 2 * PAD) * (i + 0.5) / n;
      if (f.heart) {
        runs(ctx, [{ icon: 'heart', c: st.heart, gap: 1 }, { t: String(f.value), c: st.fg }], cx, y, size, 900, 'center');
      } else {
        text(ctx, f.value, cx, y, size, 900, st.fg, 'center');
      }
      text(ctx, f.label, cx, y + size * 1.2 + 1, size >= 18 ? 9 : 8, 800, st.muted, 'center', 1);
    });
    return y - from + size * 1.2 + 1 + 12 + 10;
  }

  function big(st) { return st.bigScore || 1; }

  // Court looks have a net across the middle: a block that would touch it starts below it.
  var NET_TOP = 214, NET_BOTTOM = 242;
  function clear(st, y, h) {
    return !st.net || y + h <= NET_TOP || y >= NET_BOTTOM ? y : NET_BOTTOM;
  }

  // ---- templates ---------------------------------------------------------

  var draw = {};

  draw.result = function (ctx, m, st) {
    var y = 74;
    var k = big(st);
    bigText(ctx, M.resultWord(m), y, 50 * k, winnerColor(m, st), 1);
    y += 50 * k + 6;
    var line;
    if (m.result === 'W') line = [{ t: 'US', c: st.us }, { t: ' beat ', c: st.fg }, { t: 'THEM', c: st.them }];
    else if (m.result === 'L') line = [{ t: 'THEM', c: st.them }, { t: ' beat ', c: st.fg }, { t: 'US', c: st.us }];
    else line = [{ t: 'US', c: st.us }, { t: ' and ', c: st.fg }, { t: 'THEM', c: st.them }, { t: ' drew', c: st.fg }];
    runs(ctx, line, W / 2, y, 15, 700, 'center');
    y = st.net ? 264 : y + 22 + 34;
    y += scoreTable(ctx, m, st, y, 17);
    y += 26;
    text(ctx, M.formatLine(m), W / 2, y, 12, 700, st.muted, 'center');
  };

  draw.minimal = function (ctx, m, st) {
    var y = st.net ? 82 : 102;
    var k = big(st);
    text(ctx, M.resultWord(m), W / 2, y, 10, 800, st.muted, 'center', 2);
    y += 16;
    var usC = m.result === 'W' ? st.us : st.fg;
    var themC = m.result === 'L' ? st.them : st.fg;
    runs(ctx, [
      { t: String(m.setsWon.us), c: usC },
      { t: '–', c: st.fg },
      { t: String(m.setsWon.them), c: themC }
    ], W / 2, y, 96 * k, 900, 'center');
    y = st.net ? 254 : y + 96 * k + 12;
    text(ctx, M.setsLine(m), W / 2, y, fitSize(ctx, M.setsLine(m), 14, 700, W - 2 * PAD, 0, 8), 700, st.fg, 'center');
  };

  draw.stats = function (ctx, m, st) {
    var y = 54;
    var k = big(st);
    bigText(ctx, headline(m), y, 34 * k, winnerColor(m, st), 0);
    y += 34 * k + 8;
    text(ctx, M.setsLine(m), W / 2, y, fitSize(ctx, M.setsLine(m), 12, 700, W - 2 * PAD, 0, 8), 700, st.fg, 'center');
    y += 17 + 24;
    y += statBars(ctx, m, st, y);
    y += 10;
    if (m.time) {
      figures(ctx, st, y, [
        { value: M.hoursMinutes(m.time.play), label: 'PLAY' },
        { value: M.hoursMinutes(m.time.rest), label: 'REST' }
      ], 18);
    }
  };

  draw.sets = function (ctx, m, st) {
    var y = 54;
    var k = big(st);
    bigText(ctx, headline(m), y, 34 * k, winnerColor(m, st), 0);
    y += 34 * k + 22;
    // Up to five rows as before; six or seven table tennis games get closer rows.
    var many = m.sets.length > 5;
    var rowH = st.net ? (many ? 33 : 44) : many ? 37 : 52;
    var scoreSize = many ? 19 : 24;
    m.sets.forEach(function (s, i) {
      hline(ctx, PAD, W - PAD, y, st.track);
      var below = clear(st, y, rowH);
      if (below !== y) { y = below; hline(ctx, PAD, W - PAD, y, st.track); }
      text(ctx, M.setLabel(s, i, m), PAD, y + (rowH - 13) / 2, 12, 800, st.muted, 'left');
      runs(ctx, [
        { t: String(s.us), c: setColor(s.us, s.them, 'us', st) },
        { t: '–', c: st.fg },
        { t: String(s.them), c: setColor(s.us, s.them, 'them', st) }
      ], W / 2, y + (rowH - scoreSize * 1.2) / 2, scoreSize, 900, 'center');
      var hasHr = s.avgHr !== null;
      var ty = hasHr ? y + (many ? (st.net ? 2 : 4) : st.net ? 8 : 12) : y + (rowH - 13) / 2;
      if (s.seconds !== null) text(ctx, M.minutes(s.seconds), W - PAD, ty, 11, 700, st.fg, 'right');
      if (hasHr) {
        runs(ctx, [{ icon: 'heart', c: st.heart, gap: 4 }, { t: String(s.avgHr), c: st.fg }], W - PAD, ty + 15, 11, 700, 'right');
      }
      y += rowH;
    });
    hline(ctx, PAD, W - PAD, y, st.track);
    y = clear(st, y + 12, 14);
    var bits = [];
    if (m.games) bits.push(T('Games') + ' ' + m.games.us + ' – ' + m.games.them);
    if (m.points) bits.push(T('Points') + ' ' + m.points.us + ' – ' + m.points.them);
    if (bits.length) text(ctx, bits.join(' · '), W / 2, y, 11, 700, st.muted, 'center');
  };

  function smallHeadline(ctx, m, st, y, extra) {
    var list = [
      { t: M.resultWord(m), c: winnerColor(m, st) },
      { t: ' ' + m.setsWon.us + '–' + m.setsWon.them + (extra || ''), c: st.fg }
    ];
    runs(ctx, list, W / 2, y, 13, 800, 'center');
  }

  draw.time = function (ctx, m, st) {
    var t = m.time;
    smallHeadline(ctx, m, st, 46);
    if (!t) return;
    var y = 46 + 19 + 30;
    var k = big(st);
    text(ctx, M.hoursMinutes(t.total), W / 2, y, 64 * k, 900, st.fg, 'center');
    y += 64 * k + 4;
    text(ctx, 'TOTAL TIME', W / 2, y, 10, 800, st.muted, 'center', 2);
    y = clear(st, y + 14 + 26, 14);

    var sum = t.warmup + t.play + t.rest;
    var bx = PAD, bw = W - 2 * PAD;
    ctx.save();
    roundRect(ctx, bx, y, bw, 14, 7);
    ctx.clip();
    ctx.fillStyle = st.track;
    ctx.fillRect(bx, y, bw, 14);
    var x = bx;
    [[t.warmup, st.warm], [t.play, st.play], [t.rest, st.rest]].forEach(function (seg) {
      var w = sum > 0 ? bw * seg[0] / sum : 0;
      ctx.fillStyle = seg[1];
      ctx.fillRect(x, y, w, 14);
      x += w;
    });
    ctx.restore();
    ctx.strokeStyle = st.track;
    ctx.lineWidth = 1;
    roundRect(ctx, bx + 0.5, y + 0.5, bw - 1, 13, 7);
    ctx.stroke();
    y += 14 + 14;

    [['Warm-up', t.warmup, st.warm], ['Play', t.play, st.play], ['Rest', t.rest, st.rest]].forEach(function (row) {
      ctx.fillStyle = row[2];
      ctx.beginPath();
      ctx.arc(PAD + 4.5, y + 6 + 7.5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      if (row[2].toLowerCase() === st.bg.toString().toLowerCase()) {
        ctx.strokeStyle = st.muted;
        ctx.stroke();
      }
      text(ctx, row[0], PAD + 17, y + 6, 13, 700, st.fg, 'left');
      text(ctx, M.hoursMinutes(row[1]), W - PAD, y + 6, 13, 900, st.fg, 'right');
      y += 31;
    });
    if (m.avgRest !== null) {
      y += 6;
      text(ctx, T('Average rest') + ' ' + M.minutesSeconds(m.avgRest), W / 2, y, 12, 700, st.muted, 'center');
    }
  };

  draw.fitness = function (ctx, m, st) {
    var extra = m.time ? ' · ' + M.hoursMinutes(m.time.total) : '';
    smallHeadline(ctx, m, st, 46, extra);
    var h = m.heart || { avg: null, max: null, drop: null };
    var y = 46 + 19 + 30;
    var k = big(st);
    if (h.avg !== null) {
      runs(ctx, [
        { icon: 'heart', c: st.heart, size: 40 * k, gap: 10 },
        { t: String(h.avg), c: st.fg }
      ], W / 2, y, 64 * k, 900, 'center');
      y += 64 * k + 4;
      text(ctx, 'AVG HEART RATE', W / 2, y, 10, 800, st.muted, 'center', 2);
      y += 14 + 34;
    }
    y = clear(st, y, 42);
    var cells = [];
    if (h.max !== null) cells.push({ value: h.max, label: 'MAX HR' });
    if (h.drop !== null) cells.push({ value: h.drop, label: 'HR DROP IN REST' });
    if (m.kcal !== null) cells.push({ value: m.kcal, label: 'KCAL' });
    if (m.metres !== null) cells.push({ value: M.distance(m.metres), label: 'DISTANCE' });
    cells.forEach(function (c, i) {
      var col = i % 2, row = Math.floor(i / 2);
      var cx = PAD + (W - 2 * PAD) * (col + 0.5) / 2;
      var cy = y + row * (24 * 1.2 + 13 + 22);
      text(ctx, c.value, cx, cy, 24, 900, st.fg, 'center');
      text(ctx, c.label, cx, cy + 24 * 1.2 + 1, fitSize(ctx, c.label, 9, 800, (W - 2 * PAD) / 2 - 4, 1, 6), 800, st.muted, 'center', 1);
    });
  };

  draw.full = function (ctx, m, st) {
    var y = 42;
    var k = big(st);
    bigText(ctx, headline(m), y, 30 * k, winnerColor(m, st), 0);
    y += 30 * k + 10;
    y += scoreTable(ctx, m, st, y, 12);
    y += 8;
    y += statBars(ctx, m, st, y);
    y += 4;
    if (m.time) {
      y += figures(ctx, st, y, [
        { value: M.hoursMinutes(m.time.total), label: 'TOTAL' },
        { value: M.hoursMinutes(m.time.play), label: 'PLAY' },
        { value: M.hoursMinutes(m.time.rest), label: 'REST' }
      ], 15);
    }
    var health = [];
    if (m.heart && m.heart.avg !== null) health.push({ value: m.heart.avg, label: 'AVG', heart: true });
    if (m.heart && m.heart.max !== null) health.push({ value: m.heart.max, label: 'MAX HR' });
    if (m.kcal !== null) health.push({ value: m.kcal, label: 'KCAL' });
    if (health.length) figures(ctx, st, y, health, 15);
  };

  // ---- looks of each sport (owner, 2026-12-18) ----------------------------
  // Court: the sport's own court or table from above. Gear: a flat colour with its
  // racket, bat or ball. They use the same text layout; on Court it keeps clear of the net.

  function lines(ctx, color, w, list) {
    ctx.strokeStyle = color; ctx.lineWidth = w;
    list.forEach(function (l) { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
  }
  function box(ctx, x, y, w, h, fill, stroke, lw) {
    if (fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.strokeRect(x, y, w, h); }
  }
  // Net across the card at the half: a band of mesh with a white tape.
  function net(ctx, tape, mesh, x1, x2) {
    for (var x = x1; x < x2; x += 5) lines(ctx, mesh, 0.6, [[x, H / 2 - 3, x, H / 2 + 5]]);
    lines(ctx, mesh, 0.6, [[x1, H / 2 + 1, x2, H / 2 + 1], [x1, H / 2 + 5, x2, H / 2 + 5]]);
    lines(ctx, tape, 2, [[x1, H / 2 - 4, x2, H / 2 - 4]]);
  }
  var white = { fg: '#ffffff', warm: '#ffffff', logo: ['#c6e22e', '#ffffff'] };
  function style(base, more) {
    var o = {}; [base, more].forEach(function (p) { Object.keys(p).forEach(function (k) { o[k] = p[k]; }); }); return o;
  }
  var COURTS = {
    // Padel: blue turf inside the glass, service lines 6.95 m of 10 from the net.
    P: style(white, { net: true, name: 'Court', bg: '#1b5fa8', muted: '#d3e6fa', us: '#bfe3ff', them: '#ffc9c2', gold: '#ffe35c',
      track: '#134a86', heart: '#ffc9c2', play: '#d8f03c', rest: '#0f3c6e',
      art: function (ctx) {
        box(ctx, 0, 0, W, H, '#134a86'); box(ctx, 8, 8, W - 16, H - 16, '#1b5fa8', 'rgba(210,240,255,.75)', 3);
        for (var i = 1; i < 5; i++) { var gx = 8 + (W - 16) * i / 5; lines(ctx, '#0c345f', 2, [[gx, 3, gx, 8], [gx, H - 8, gx, H - 3]]); }
        var t = H / 2 - (H / 2 - 8) * 0.695, b = H - t;
        lines(ctx, 'rgba(255,255,255,.17)', 2, [[8, t, W - 8, t], [8, b, W - 8, b], [W / 2, t - 6, W / 2, b + 6]]);
        net(ctx, 'rgba(255,255,255,.18)', 'rgba(255,255,255,.09)', 8, W - 8);
      } }),
    // Tennis: clay with both tramlines and the service boxes.
    T: style(white, { net: true, name: 'Court', bg: '#b4522d', muted: '#ffe1d2', us: '#cfe8ff', them: '#ffd9a8', gold: '#ffe35c',
      track: '#8f3d1f', heart: '#ffd9a8', play: '#e4f25a', rest: '#7a3119',
      art: function (ctx) {
        box(ctx, 0, 0, W, H, '#8f3d1f'); box(ctx, 9, 9, W - 18, H - 18, '#b4522d', 'rgba(255,255,255,.75)', 2);
        var c = 'rgba(255,255,255,.17)', sx = 9 + (W - 18) * 0.125, t = H / 2 - (H / 2 - 9) * 0.5385, b = H - t;
        lines(ctx, c, 2, [[sx, 9, sx, H - 9], [W - sx, 9, W - sx, H - 9], [sx, t, W - sx, t], [sx, b, W - sx, b], [W / 2, t, W / 2, b], [W / 2, 9, W / 2, 15], [W / 2, H - 15, W / 2, H - 9]]);
        net(ctx, 'rgba(255,255,255,.18)', 'rgba(255,255,255,.09)', 9, W - 9);
      } }),
    // Beach volleyball: sand, blue tape lines and nothing inside (there is no attack line).
    B: { net: true, name: 'Court', bg: '#ecd29b', fg: '#2b2112', muted: '#6b5327', us: '#0b5cad', them: '#c0341f', gold: '#e08a00',
      track: '#d9ba79', heart: '#c0341f', warm: '#ffffff', play: '#0b5cad', rest: '#b08f4e', logo: ['#2b2112', '#0b5cad'],
      art: function (ctx) {
        // Raked sand: soft waves and grains.
        ctx.strokeStyle = 'rgba(150,108,40,.13)'; ctx.lineWidth = 1.2;
        for (var y = 4; y < H; y += 9) { ctx.beginPath(); for (var x = 0; x <= W; x += 6) ctx.lineTo(x, y + Math.sin(x / 19 + y / 23) * 2.6); ctx.stroke(); }
        var s = 7; ctx.fillStyle = 'rgba(120,80,20,.22)';
        for (var i = 0; i < 420; i++) { s = (s * 16807) % 2147483647; var gx = s % W; s = (s * 16807) % 2147483647; ctx.fillRect(gx, s % H, 0.9, 0.9); }
        box(ctx, 10, 10, W - 20, H - 20, null, '#0b5cad', 4);
        net(ctx, 'rgba(11,92,173,.18)', 'rgba(43,33,18,.13)', 4, W - 4);
      } },
    // Table tennis: the table from above on a red floor, with the centre line.
    TT: style(white, { net: true, name: 'Table', bg: '#12467a', muted: '#cfe0f2', us: '#a9dcff', them: '#ffb9b0', gold: '#ffe35c',
      track: '#0c335b', heart: '#ffb9b0', play: '#ffffff', rest: '#0a2a4b', logo: ['#ffffff', '#ffb9b0'],
      art: function (ctx) {
        box(ctx, 0, 0, W, H, '#a32a2a'); box(ctx, 9, 10, W - 18, H - 17, 'rgba(0,0,0,.28)');
        box(ctx, 9, 8, W - 18, H - 18, '#12467a', '#ffffff', 2.5);
        lines(ctx, 'rgba(255,255,255,.17)', 1.4, [[W / 2, 9, W / 2, H - 11]]);
        net(ctx, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.09)', 2, W - 2);
      } })
  };
  // Gear: a flat colour with the sport's own equipment, cut off by the footer.
  function gear(ctx, fn) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 408); ctx.clip(); fn(ctx); ctx.restore(); }
  function disc(ctx, x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
  function tennisBall(ctx, x, y, r, c, seam) {
    disc(ctx, x, y, r, c); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    ctx.strokeStyle = seam; ctx.lineWidth = r * 0.11;
    [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.arc(x + d * r * 1.15, y - d * r * 0.35, r * 0.85, 0, 7); ctx.stroke(); }); ctx.restore();
  }
  function handle(ctx, w, y1, y2, c) { box(ctx, -w / 2, y1, w, y2 - y1, c); }
  var GEAR = {
    P: style(white, { gear: true, name: 'Gear', bg: '#0c2f5c', muted: '#b9cfe8', us: '#8fd0ff', them: '#ffa79d', gold: '#ffc83d', track: '#0a2549', heart: '#ffa79d', play: '#d8f03c', rest: '#5a7596',
      art: function (c) { gear(c, function () {
        c.save(); c.translate(178, 372); c.rotate(-0.55);
        handle(c, 15, 40, 150, '#0a2549'); c.fillStyle = '#17508f';
        c.beginPath(); c.moveTo(-9, 62); c.bezierCurveTo(-70, 30, -66, -66, 0, -66); c.bezierCurveTo(66, -66, 70, 30, 9, 62); c.fill();
        for (var i = -2; i <= 2; i++) for (var j = -3; j <= 1; j++) if (Math.abs(i) + Math.abs(j + 1) < 4) disc(c, i * 17, j * 17 + 8, 4, '#0c2f5c');
        c.restore(); tennisBall(c, 60, 386, 19, '#d8f03c', '#ffffff');
      }); } }),
    T: style(white, { gear: true, name: 'Gear', bg: '#123f2d', muted: '#b9d3c4', us: '#8fd0ff', them: '#ffa79d', gold: '#ffc83d', track: '#0d3022', heart: '#ffa79d', play: '#d8f03c', rest: '#5c7d6d',
      art: function (c) { gear(c, function () {
        c.save(); c.translate(184, 366); c.rotate(-0.6);
        c.strokeStyle = '#1f5f45'; c.lineWidth = 8; c.beginPath(); c.moveTo(-34, 44); c.lineTo(0, 86); c.lineTo(34, 44); c.stroke(); handle(c, 12, 82, 190, '#1f5f45');
        c.save(); c.beginPath(); c.ellipse(0, -6, 50, 62, 0, 0, 7); c.clip();
        for (var i = -60; i < 70; i += 9) lines(c, '#1b533c', 1.2, [[i, -80, i, 70], [-60, i, 60, i]]);
        c.restore(); c.strokeStyle = '#2a7355'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, -6, 50, 62, 0, 0, 7); c.stroke();
        c.restore(); tennisBall(c, 58, 382, 24, '#d8f03c', '#ffffff');
      }); } }),
    B: { gear: true, name: 'Gear', bg: '#12a5b5', fg: '#06262b', muted: '#06434b', us: '#063a8c', them: '#8c1408', gold: '#ffd84a', track: '#0e8f9e', heart: '#8c1408', warm: '#ffffff', play: '#ffe069', rest: '#0a6a76', logo: ['#06262b', '#ffffff'],
      art: function (c) { gear(c, function () {
        c.fillStyle = '#f0d79f'; c.beginPath(); c.moveTo(0, 384); c.bezierCurveTo(70, 358, 150, 404, 252, 372); c.lineTo(252, 448); c.lineTo(0, 448); c.fill();
        disc(c, 186, 360, 46, '#ffe069'); c.save(); c.beginPath(); c.arc(186, 360, 46, 0, 7); c.clip(); c.translate(186, 360); c.rotate(0.4);
        for (var k = 0; k < 3; k++) { c.rotate(Math.PI * 2 / 3); c.strokeStyle = k ? '#ffffff' : '#1668b8'; c.lineWidth = 15; c.beginPath(); c.arc(44, 18, 40, 2, 5); c.stroke(); c.strokeStyle = 'rgba(6,38,43,.45)'; c.lineWidth = 1.4; [32.5, 40, 47.5].forEach(function (q) { c.beginPath(); c.arc(44, 18, q, 2, 5); c.stroke(); }); }
        c.restore();
      }); } },
    TT: style(white, { gear: true, name: 'Gear', bg: '#1c1c22', muted: '#b9b9c4', us: '#8fd0ff', them: '#ff9a90', gold: '#ffc83d', track: '#33333d', heart: '#ff9a90', play: '#e2403a', rest: '#6a6a78', logo: ['#e2403a', '#ffffff'],
      art: function (c) { gear(c, function () {
        c.save(); c.translate(180, 356); c.rotate(-0.6); handle(c, 18, 40, 110, '#c99a5b'); lines(c, '#a87a3f', 1.5, [[-3, 52, -3, 110], [3, 52, 3, 110]]);
        c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fillStyle = '#c8322d'; c.fill(); c.save(); c.clip(); box(c, -60, 34, 120, 30, '#c99a5b'); c.restore(); c.restore();
        disc(c, 66, 378, 15, '#ffffff');
      }); } })
  };

  // ---- Points and Session ---------------------------------------------------

  var STAT_LABELS = ['GAMES HELD ON SERVE', 'BREAKS OF SERVE', 'MOST POINTS IN A ROW'];
  var RALLY_STAT_LABELS = ['WON ON OWN SERVE', 'MOST POINTS IN A ROW', 'BIGGEST LEAD'];

  draw.points = function (ctx, m, st) {
    var y = 54, k = big(st);
    var labels = M.isRally(m) ? RALLY_STAT_LABELS : STAT_LABELS;
    bigText(ctx, headline(m), y, 34 * k, winnerColor(m, st), 0);
    y += 34 * k + 22;
    var rows = m.pointStats.map(function (p, i) { return [labels[i], p.us, p.them]; });
    if (m.points) rows.unshift(['POINTS', m.points.us, m.points.them]);
    rows.forEach(function (row) {
      y = clear(st, y, 27);
      y += versusBar(ctx, st, row[0], row[1], row[2], y) + 8;
    });
    runs(ctx, [{ t: 'US', c: st.us }, { t: '   ', c: st.fg }, { t: 'THEM', c: st.them }],
      W / 2, clear(st, y - 2, 14), 11, 800, 'center');
  };

  // All the matches of one activity, one row each, in the order they were played.
  draw.session = function (ctx, m, st) {
    var y = 54, k = big(st), rows = m.session;
    bigText(ctx, rows.length + ' ' + T('MATCHES'), y, 30 * k, st.fg, 0);
    y += 30 * k + 8;
    var line = [];
    [['W', ' won', st.us], ['L', ' lost', st.them], ['D', ' drawn', st.fg]].forEach(function (kind) {
      var n = rows.filter(function (row) { return row.result === kind[0]; }).length;
      if (!n) return;
      if (line.length) line.push({ t: ' · ', c: st.muted });
      line.push({ t: String(n), c: kind[2] }, { t: M.own(kind[1] + (n === 1 ? ' (one)' : ''), T(kind[1])), c: st.fg });
    });
    var whole = line.map(function (one) { return T(one.t); }).join('');
    runs(ctx, line, W / 2, y, fitSize(ctx, whole, 15, 800, W - 2 * PAD, 0, 9), 800, 'center');
    y += st.net ? 30 : 36;
    var rowH = st.net ? 43 : 54, d = st.net ? 5 : 0;
    rows.forEach(function (row, i) {
      hline(ctx, PAD, W - PAD, y, st.track);
      var below = clear(st, y, rowH);
      if (below !== y) { y = below; hline(ctx, PAD, W - PAD, y, st.track); }
      var sets = M.setsLine(row), x = PAD + 20;
      text(ctx, m.firstNumber + i, PAD, y + 17 - d, 12, 800, st.muted);
      runs(ctx, [
        { t: M.resultWord(row) + ' ', c: winnerColor(row, st) },
        { t: row.setsWon.us + '–' + row.setsWon.them, c: st.fg }
      ], x, y + 9 - d, 18, 900);
      text(ctx, sets, x, y + 32 - d - (st.net ? 2 : 0), fitSize(ctx, sets, 11, 700, W - PAD - x, 0, 8), 700, st.muted);
      text(ctx, M.hoursMinutes(row.seconds), W - PAD, y + 13 - d, 12, 800, st.fg, 'right');
      y += rowH;
    });
    hline(ctx, PAD, W - PAD, y, st.track);
  };

  /*
   * Draws the chosen template and style on the canvas. The canvas keeps its
   * own pixel size; the card is scaled to fill it.
   */
  function render(canvas, match, templateId, styleId) {
    var ctx = canvas.getContext('2d');
    var st = styleFor(match, styleId);
    var fn = draw[templateId] || draw.result;
    ctx.save();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.textBaseline = 'top';
    if (st.gear) {
      // A first pass only to see how far down the text goes; background() covers it.
      lowest = 0;
      fn(ctx, match, st);
    }
    background(ctx, st);
    header(ctx, match, st);
    fn(ctx, match, st);
    footer(ctx, match, st);
    ctx.restore();
  }

  function templatesFor(match) {
    var health = M.hasHealth(match);
    return TEMPLATES.filter(function (t) {
      // A link with all the matches of an activity has one card; the others need one match.
      if (match.session || t.id === 'session') return !!match.session && t.id === 'session';
      if (t.id === 'points') return !!match.pointStats;
      return health || !t.needsHealth;
    });
  }

  // Style ids in the order of the page's style dots. Court and Gear follow the sport.
  var STYLE_IDS = ['dark', 'light', 'court', 'gear', 'bold'];

  function styleFor(match, id) {
    if (id === 'court') return COURTS[match.sport];
    if (id === 'gear') return GEAR[match.sport];
    return STYLES[id] || STYLES.dark;
  }

  function stylesFor(match) {
    return STYLE_IDS.map(function (id) {
      var st = styleFor(match, id);
      return { id: id, name: st.name, swatch: st.swatch || st.bg };
    });
  }

  root.PadennisCards = {
    WIDTH: W,
    HEIGHT: H,
    stylesFor: stylesFor,
    TEMPLATES: TEMPLATES,
    templatesFor: templatesFor,
    render: render
  };
})(this);
