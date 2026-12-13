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
    court: {
      name: 'Court', swatch: '#2f7a43',
      bg: '#2f7a43', courtLines: true,
      fg: '#ffffff', muted: '#cfe8d4', us: '#cfe8ff', them: '#ffd2cd', gold: '#ffe35c',
      track: '#25633a', heart: '#ffd2cd', warm: '#ffffff', play: '#ffe35c', rest: '#1d5530',
      logo: ['#c6e22e', '#ffffff']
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
    { id: 'sets', name: 'Sets' },
    { id: 'time', name: 'Time' },
    { id: 'fitness', name: 'Fitness', needsHealth: true },
    { id: 'full', name: 'Full' }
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
    return total;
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

    if (st.courtLines) {
      var strong = 'rgba(255,255,255,0.55)', soft = 'rgba(255,255,255,0.35)';
      ctx.strokeStyle = strong;
      ctx.lineWidth = 2;
      ctx.strokeRect(11, 11, W - 22, H - 22);
      ctx.fillStyle = strong;
      ctx.fillRect(10, H / 2 - 1, W - 20, 2);
      ctx.fillStyle = soft;
      ctx.fillRect(W / 2 - 1, H * 0.22, 2, H * 0.56);
      ctx.fillRect(10, H * 0.22, W - 20, 2);
      ctx.fillRect(10, H * 0.78 - 2, W - 20, 2);
    }
  }

  function header(ctx, m, st) {
    text(ctx, M.sportLine(m), PAD, PAD, 10, 800, st.muted, 'left', 1);
    text(ctx, M.dateText(m.date), W - PAD, PAD, 10, 800, st.muted, 'right', 1);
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

  // "WON 2–1", US sets first.
  function headline(m) {
    return M.resultWord(m) + ' ' + m.setsWon.us + '–' + m.setsWon.them;
  }

  // Score table: THEM on top, US below (as on the watch), MATCH column then each set.
  function scoreTable(ctx, m, st, y, size) {
    var cols = [{ label: 'MATCH', us: m.setsWon.us, them: m.setsWon.them, match: true }];
    m.sets.forEach(function (s, i) {
      cols.push({ label: M.setLabel(s, i), us: s.us, them: s.them });
    });
    font(ctx, size, 800);
    var widths = cols.map(function (c) {
      font(ctx, 9, 700);
      var lw = ctx.measureText(c.label).width;
      font(ctx, size, 800);
      return Math.max(lw, ctx.measureText(String(c.us)).width, ctx.measureText(String(c.them)).width) + 16;
    });
    font(ctx, 9, 700);
    var nameW = Math.max(ctx.measureText(T('THEM')).width, ctx.measureText(T('US')).width) + 6;
    var total = nameW + widths.reduce(function (a, b) { return a + b; }, 0);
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
    if (m.points) h += versusBar(ctx, st, 'POINTS', m.points.us, m.points.them, y + h);
    if (m.games) h += versusBar(ctx, st, 'GAMES', m.games.us, m.games.them, y + h);
    if (m.decidingPoints && m.deuce !== 'A') h += decidingBar(ctx, m, st, y + h);
    return h;
  }

  // Row of big numbers with small labels under them, spread across the card.
  function figures(ctx, st, y, list, size) {
    var n = list.length;
    list.forEach(function (f, i) {
      var cx = PAD + (W - 2 * PAD) * (i + 0.5) / n;
      if (f.heart) {
        runs(ctx, [{ icon: 'heart', c: st.heart, gap: 1 }, { t: String(f.value), c: st.fg }], cx, y, size, 900, 'center');
      } else {
        text(ctx, f.value, cx, y, size, 900, st.fg, 'center');
      }
      text(ctx, f.label, cx, y + size * 1.2 + 1, size >= 18 ? 9 : 8, 800, st.muted, 'center', 1);
    });
    return size * 1.2 + 1 + 12 + 10;
  }

  function big(st) { return st.bigScore || 1; }

  // ---- templates ---------------------------------------------------------

  var draw = {};

  draw.result = function (ctx, m, st) {
    var y = 74;
    var k = big(st);
    text(ctx, M.resultWord(m), W / 2, y, 50 * k, 900, winnerColor(m, st), 'center', 1);
    y += 50 * k + 6;
    var line;
    if (m.result === 'W') line = [{ t: 'US', c: st.us }, { t: ' beat ', c: st.fg }, { t: 'THEM', c: st.them }];
    else if (m.result === 'L') line = [{ t: 'THEM', c: st.them }, { t: ' beat ', c: st.fg }, { t: 'US', c: st.us }];
    else line = [{ t: 'US', c: st.us }, { t: ' and ', c: st.fg }, { t: 'THEM', c: st.them }, { t: ' drew', c: st.fg }];
    runs(ctx, line, W / 2, y, 15, 700, 'center');
    y += 22 + 34;
    y += scoreTable(ctx, m, st, y, 17);
    y += 26;
    text(ctx, M.formatLine(m), W / 2, y, 12, 700, st.muted, 'center');
  };

  draw.minimal = function (ctx, m, st) {
    var y = 102;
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
    y += 96 * k + 12;
    text(ctx, M.setsLine(m), W / 2, y, 14, 700, st.fg, 'center');
  };

  draw.stats = function (ctx, m, st) {
    var y = 54;
    var k = big(st);
    text(ctx, headline(m), W / 2, y, 34 * k, 900, winnerColor(m, st), 'center');
    y += 34 * k + 8;
    text(ctx, M.setsLine(m), W / 2, y, 12, 700, st.fg, 'center');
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
    text(ctx, headline(m), W / 2, y, 34 * k, 900, winnerColor(m, st), 'center');
    y += 34 * k + 22;
    var rowH = 52;
    m.sets.forEach(function (s, i) {
      hline(ctx, PAD, W - PAD, y, st.track);
      text(ctx, M.setLabel(s, i), PAD, y + 20, 12, 800, st.muted, 'left');
      runs(ctx, [
        { t: String(s.us), c: setColor(s.us, s.them, 'us', st) },
        { t: '–', c: st.fg },
        { t: String(s.them), c: setColor(s.us, s.them, 'them', st) }
      ], W / 2, y + 13, 24, 900, 'center');
      var hasHr = s.avgHr !== null;
      var ty = hasHr ? y + 12 : y + 20;
      if (s.seconds !== null) text(ctx, M.minutes(s.seconds), W - PAD, ty, 11, 700, st.fg, 'right');
      if (hasHr) {
        runs(ctx, [{ icon: 'heart', c: st.heart, gap: 4 }, { t: String(s.avgHr), c: st.fg }], W - PAD, ty + 15, 11, 700, 'right');
      }
      y += rowH;
    });
    hline(ctx, PAD, W - PAD, y, st.track);
    y += 12;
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
    y += 14 + 26;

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
      text(ctx, c.label, cx, cy + 24 * 1.2 + 1, 9, 800, st.muted, 'center', 1);
    });
  };

  draw.full = function (ctx, m, st) {
    var y = 42;
    var k = big(st);
    text(ctx, headline(m), W / 2, y, 30 * k, 900, winnerColor(m, st), 'center');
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

  /*
   * Draws the chosen template and style on the canvas. The canvas keeps its
   * own pixel size; the card is scaled to fill it.
   */
  function render(canvas, match, templateId, styleId) {
    var ctx = canvas.getContext('2d');
    var st = STYLES[styleId] || STYLES.dark;
    var fn = draw[templateId] || draw.result;
    ctx.save();
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.textBaseline = 'top';
    background(ctx, st);
    header(ctx, match, st);
    fn(ctx, match, st);
    footer(ctx, match, st);
    ctx.restore();
  }

  function templatesFor(match) {
    var health = M.hasHealth(match);
    return TEMPLATES.filter(function (t) { return health || !t.needsHealth; });
  }

  root.PadennisCards = {
    WIDTH: W,
    HEIGHT: H,
    STYLES: STYLES,
    TEMPLATES: TEMPLATES,
    templatesFor: templatesFor,
    render: render
  };
})(this);
