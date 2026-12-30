// Shared-scene BEV: one junction, one signal phase and one surrounding traffic
// flow, with both ego vehicles overlaid so only their behavior differs.
(() => {
  const panel = document.querySelector(".signal-bev .bev-view");
  if (!panel) return;
  const canvas = panel.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const out = panel.querySelector("output");
  const statusEls = [0, 1].map(j => panel.querySelector(`[data-bev-status="${j}"]`));
  const lineEls = [0, 1].map(j => panel.querySelector(`[data-bev-line="${j}"]`) || panel.querySelector(`[data-bev-status="${j}"]`));
  const timeEl = panel.querySelector("[data-bev-time]");
  const zh = document.documentElement.lang !== "en";
  const tr = (a, b) => zh ? a : b;

  // Portrait junction schematic (width:height = 1:2): only the junction and the
  // ego approach are drawn, so the figure can match the height of the two videos.
  const W = 400, H = 800, TOP = 52;
  const ROAD = { left: 104, right: 296, lanes: [205, 241, 277], sep: [223, 259], oppSep: 144, dbl: [184, 187] };
  const XROAD = { top: 260, bottom: 380, west: 281, east: 350 };
  const STOP = { x0: 188, x1: 294, y: 404, h: 5 };
  const START_Y = 768, HOLD_Y = 432, END_Y = 112;
  const EGO_X = 241, TURN_X = 205, TURN_Y = 341, TURN_OUT_Y = 296, TURN_EXIT_X = 92;
  const ORIG = "#f7b77e", LOOP = "#9fe8c8";
  const LIGHT = { red: "#ff7772", amber: "#f2bd67", green: "#74dfa2" };
  const SANS = '"Instrument Sans", "Inter", system-ui, sans-serif';
  const MONO = '"JetBrains Mono", ui-monospace, monospace';
  // Draw at 2× so the schematic stays sharp on high-density displays.
  canvas.width = W * 2;
  canvas.height = H * 2;

  const sheets = new Map();
  let visibleCase, shown = -1, progress, stopAt = [1, 1];
  let safeL = 0, safeR = W;

  // The canvas is cover-fitted into its box (object-fit:cover); remember the
  // visible horizontal range so header items and tags stay inside it.
  function updateSafeArea() {
    safeL = 0;
    safeR = W;
    const box = canvas.parentElement;
    if (!box) return;
    const bw = box.clientWidth, bh = box.clientHeight;
    if (bw > 0 && bh > 0) {
      const scale = Math.max(bw / W, bh / H);
      const vis = Math.min(W, bw / scale);
      safeL = (W - vis) / 2;
      safeR = W - safeL;
    }
  }

  // Frame indices refer to the 10 Hz paired clips. Countdown digits are shared.
  const digits = {
    "early-start": [[32,42,53,63,73,83,93,103,113],[43,53,64,74,84,94,104,114,124]],
    "turning-zone": [[28,38,48,58,68,78,88],[28,38,48,58,68,78,88]]
  };
  function timerAt(frame) {
    const starts = digits[signalCase]?.[0];
    if (!starts || frame < starts[0]) return "—";
    return String(10 - starts.filter(start => start <= frame).length);
  }
  function lightSprite() {
    const src = "assets/signals/" + signalCase + "/origin-lights.jpg";
    if (!sheets.has(src)) {
      const img = new Image();
      img.onload = () => { shown = -1; draw(signalFilm.currentTime); };
      sheets.set(src, img);
      img.src = src;
    }
    return sheets.get(src);
  }

  // Progress value at which the original version settles into its stop plateau:
  // first 10-frame window whose mean rate drops below 20% of the peak rolling rate.
  function originStopAt(rates, cum) {
    const n = rates.length;
    const means = [];
    let peak = 0;
    for (let i = 0; i + 10 <= n; i++) {
      let sum = 0;
      for (let k = i; k < i + 10; k++) sum += rates[k];
      const m = sum / 10;
      means.push(m);
      if (m > peak) peak = m;
    }
    const threshold = Math.max(.5, .2 * peak);
    for (let i = 0; i < means.length; i++) {
      if (means[i] < threshold) return cum[Math.min(n - 1, i + 9)];
    }
    return cum[n - 1];
  }
  function prepare() {
    visibleCase = signalCase;
    shown = -1;
    const rates = signalMotion[signalCase];
    progress = rates.map(series => {
      let sum = 0;
      return series.map(rate => sum += rate > .3 ? rate : rate < -.3 ? rate : 0);
    });
    const loop = progress[1];
    // Each side is normalized by its own approach so the ego stays in step with its video.
    stopAt = [Math.max(1, originStopAt(rates[0], progress[0])), Math.max(1, loop[loop.length - 1])];
  }

  /* ---------- small drawing helpers ---------- */
  function rr(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function fillRR(c, x, y, w, h, r, col) {
    rr(c, x, y, w, h, r);
    c.fillStyle = col;
    c.fill();
  }
  function strokeRR(c, x, y, w, h, r, col, lw = 1, dash) {
    c.save();
    if (dash) c.setLineDash(dash);
    rr(c, x, y, w, h, r);
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.stroke();
    c.restore();
  }
  function line(c, x1, y1, x2, y2, col, lw = 1, dash) {
    c.save();
    if (dash) c.setLineDash(dash);
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.stroke();
    c.restore();
  }
  function tree(c, x, y, r) {
    c.fillStyle = "rgba(0,0,0,.28)";
    c.beginPath();
    c.ellipse(x + 3, y + 4, r * .9, r * .55, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#214034";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#2d5745";
    c.beginPath();
    c.arc(x - r * .24, y - r * .26, r * .58, 0, Math.PI * 2);
    c.fill();
  }
  function windowGrid(c, x, y, w, h, cols, rows) {
    const gap = 7;
    const cw = (w - gap * (cols + 1)) / cols;
    const ch = (h - gap * (rows + 1)) / rows;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        fillRR(c, x + gap + k * (cw + gap), y + gap + r * (ch + gap), cw, ch, 1,
          (r + k) % 4 === 0 ? "rgba(196,243,107,.16)" : "rgba(230,244,232,.08)");
      }
    }
  }
  function building(c, x, y, w, h, cols, rows) {
    fillRR(c, x, y, w, h, 7, "#162a23");
    strokeRR(c, x + .5, y + .5, w - 1, h - 1, 7, "rgba(255,255,255,.08)");
    if (cols && rows) windowGrid(c, x, y, w, h, cols, rows);
  }

  /* ---------- backdrop ---------- */
  function drawBackdrop(c, i, t) {
    c.fillStyle = "#0c1a15";
    c.fillRect(0, TOP, W, H - TOP);
    // soft corner gradient blocks
    c.fillStyle = "rgba(196,243,107,.025)";
    c.fillRect(0, TOP, 110, 120);
    c.fillRect(W - 110, H - 120, 110, 120);

    if (signalCase === "turning-zone") {
      // elevated viaduct ramps either side of the approach and concrete piers
      fillRR(c, -6, 58, 108, 14, 3, "#223930");
      fillRR(c, 298, 58, 108, 14, 3, "#223930");
      line(c, 0, 59, 100, 59, "rgba(255,255,255,.13)");
      line(c, 298, 59, 400, 59, "rgba(255,255,255,.13)");
      c.fillStyle = "rgba(0,0,0,.20)";
      c.fillRect(ROAD.left, 74, ROAD.right - ROAD.left, 8);
      for (const px of [22, 62, 326, 366]) {
        fillRR(c, px, 74, 12, 32, 4, "#1d332b");
        fillRR(c, px + 2, 74, 4, 32, 2, "rgba(255,255,255,.07)");
      }
      fillRR(c, 8, 112, 60, 8, 3, "rgba(0,0,0,.25)");
      fillRR(c, 332, 112, 60, 8, 3, "rgba(0,0,0,.25)");
      tree(c, 28, 210, 14);
      tree(c, 74, 190, 11);
      tree(c, 372, 212, 14);
      tree(c, 326, 192, 11);
      tree(c, 30, 466, 15);
      tree(c, 70, 556, 12);
      tree(c, 34, 678, 16);
      tree(c, 74, 752, 13);
      tree(c, 370, 468, 15);
      tree(c, 330, 558, 12);
      tree(c, 366, 680, 16);
      tree(c, 326, 754, 13);
    } else if (signalCase === "vehicle-roll") {
      building(c, 8, 96, 88, 118, 3, 3);
      building(c, 304, 90, 88, 124, 3, 3);
      building(c, 8, 420, 88, 150, 3, 4);
      building(c, 304, 430, 88, 160, 3, 4);
      building(c, 8, 612, 88, 170, 3, 4);
      building(c, 304, 632, 88, 150, 3, 4);
      tree(c, 96, 240, 8);
      tree(c, 304, 240, 8);
    } else if (signalCase === "red-crossing") {
      c.fillStyle = "#10241b";
      c.fillRect(0, TOP, W, XROAD.top - TOP);
      fillRR(c, 12, 78, 78, 138, 8, "#162e24");
      fillRR(c, 310, 76, 78, 142, 8, "#162e24");
      for (const [x, y, r] of [[24,214,11],[62,226,9],[352,216,12],[386,228,8],[52,140,8],[344,138,9]]) tree(c, x, y, r);
      tree(c, 26, 470, 14);
      tree(c, 64, 566, 16);
      tree(c, 34, 704, 18);
      tree(c, 374, 480, 14);
      tree(c, 336, 576, 15);
      tree(c, 366, 708, 17);
    } else {
      fillRR(c, 14, 86, 78, 58, 8, "#13281f");
      fillRR(c, 308, 86, 78, 58, 8, "#13281f");
      fillRR(c, 12, 470, 80, 104, 10, "#13281f");
      fillRR(c, 308, 500, 80, 120, 10, "#13281f");
      tree(c, 30, 220, 14);
      tree(c, 74, 196, 11);
      tree(c, 370, 220, 14);
      tree(c, 328, 198, 11);
      tree(c, 28, 630, 15);
      tree(c, 70, 700, 13);
      tree(c, 40, 764, 17);
      tree(c, 372, 640, 15);
      tree(c, 330, 706, 13);
      tree(c, 360, 766, 17);
    }
  }

  function drawRoads(c) {
    c.fillStyle = "#171e1c";
    c.fillRect(ROAD.left, TOP, ROAD.right - ROAD.left, H - TOP);
    c.fillRect(0, XROAD.top, W, XROAD.bottom - XROAD.top);
    // subtle asphalt tone in the junction
    c.fillStyle = "rgba(255,255,255,.015)";
    c.fillRect(ROAD.left, XROAD.top, ROAD.right - ROAD.left, XROAD.bottom - XROAD.top);
    // curbs
    const edge = "rgba(230,242,235,.14)";
    line(c, ROAD.left, TOP, ROAD.left, XROAD.top, edge, 1.2);
    line(c, ROAD.right, TOP, ROAD.right, XROAD.top, edge, 1.2);
    line(c, ROAD.left, XROAD.bottom, ROAD.left, H, edge, 1.2);
    line(c, ROAD.right, XROAD.bottom, ROAD.right, H, edge, 1.2);
    line(c, 0, XROAD.top, ROAD.left, XROAD.top, edge, 1.2);
    line(c, 0, XROAD.bottom, ROAD.left, XROAD.bottom, edge, 1.2);
    line(c, ROAD.right, XROAD.top, W, XROAD.top, edge, 1.2);
    line(c, ROAD.right, XROAD.bottom, W, XROAD.bottom, edge, 1.2);
    // lane separators
    const dash = [7, 7];
    const laneCol = "rgba(230,242,235,.22)";
    for (const x of ROAD.sep) {
      line(c, x, TOP, x, XROAD.top, laneCol, 1, dash);
      line(c, x, STOP.y + STOP.h + 8, x, H, laneCol, 1, dash);
    }
    line(c, ROAD.oppSep, TOP, ROAD.oppSep, XROAD.top, laneCol, 1, dash);
    line(c, ROAD.oppSep, XROAD.bottom, ROAD.oppSep, H, laneCol, 1, dash);
    const yMid = (XROAD.top + XROAD.bottom) / 2;
    line(c, 0, yMid, ROAD.left - 14, yMid, laneCol, 1, dash);
    line(c, ROAD.right + 14, yMid, W, yMid, laneCol, 1, dash);
    // double yellow centre divider
    const yellow1 = "rgba(240,200,107,.72)";
    for (const a of ROAD.dbl) {
      line(c, a + .5, TOP, a + .5, XROAD.top, yellow1, 1.4);
      line(c, a + .5, XROAD.bottom, a + .5, H, yellow1, 1.4);
    }
  }

  function drawRoadOverlay(c, i, t) {
    if (signalCase === "turning-zone") {
      // marked left-turn waiting area inside the junction
      fillRR(c, 187.5, 302, 35.5, 78, 5, "rgba(255,255,255,.028)");
      strokeRR(c, 187.5, 302, 35.5, 78, 5, "rgba(230,242,235,.34)", 1.1, [5, 4]);
    }
    if (signalCase === "red-crossing") {
      const median = (x, y, w, h) => {
        fillRR(c, x, y, w, h, 6, "#13261e");
        strokeRR(c, x + .5, y + .5, w - 1, h - 1, 6, "rgba(255,255,255,.10)");
        for (let by = y + 12; by < y + h - 8; by += 22) {
          c.fillStyle = "#234536";
          c.beginPath();
          c.arc(x + w / 2, by, 4, 0, Math.PI * 2);
          c.fill();
        }
      };
      median(177, TOP, 14, 184);
      median(177, STOP.y + STOP.h + 14, 14, H - (STOP.y + STOP.h + 14));
    }
  }

  function drawArrow(c, x, y, turn) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = "rgba(230,242,235,.28)";
    c.fillStyle = "rgba(230,242,235,.28)";
    c.lineWidth = 2;
    c.lineCap = "round";
    if (turn) {
      c.beginPath();
      c.moveTo(3, 13);
      c.lineTo(3, -3);
      c.quadraticCurveTo(3, -11, -5, -11);
      c.lineTo(-10, -11);
      c.stroke();
      c.beginPath();
      c.moveTo(-15, -11);
      c.lineTo(-8, -15.5);
      c.lineTo(-8, -6.5);
      c.closePath();
      c.fill();
    } else {
      c.beginPath();
      c.moveTo(0, 13);
      c.lineTo(0, -9);
      c.stroke();
      c.beginPath();
      c.moveTo(0, -15);
      c.lineTo(-5, -6);
      c.lineTo(5, -6);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function drawMarkings(c, i, t, s0, s1) {
    // approach arrows
    for (const x of ROAD.lanes) {
      const turn = signalCase === "turning-zone" && x === ROAD.lanes[0];
      drawArrow(c, x, 618, turn);
    }
    // cross-road arrows
    drawArrow(c, 52, XROAD.west - 8, false);
    drawArrow(c, W - 52, XROAD.east + 8, false);
    // crosswalks
    for (let x = ROAD.left + 6; x < ROAD.right - 6; x += 12) {
      fillRR(c, x, 386, 6, 10, 1.5, "rgba(230,242,235,.32)");
      fillRR(c, x, 246, 6, 9, 1.5, "rgba(230,242,235,.18)");
    }
    // stop line
    c.fillStyle = "rgba(230,242,235,.84)";
    c.fillRect(STOP.x0, STOP.y, STOP.x1 - STOP.x0, STOP.h);
    const bad = s0.kind === "bad" || s1.kind === "bad";
    if (bad) {
      const pulse = (Math.sin(t * 5.2) + 1) / 2;
      c.save();
      c.shadowColor = LIGHT.red;
      c.shadowBlur = 8 + pulse * 7;
      c.fillStyle = `rgba(255,119,114,${.7 + pulse * .25})`;
      c.fillRect(STOP.x0, STOP.y, STOP.x1 - STOP.x0, STOP.h);
      c.restore();
    }
  }

  /* ---------- vehicles ---------- */
  function car(c, x, y, ang, color, opts = {}) {
    const len = opts.len || 38, wid = opts.wid || 16;
    c.save();
    c.translate(x, y);
    c.rotate(ang);
    if (opts.glow) {
      c.shadowColor = opts.glow;
      c.shadowBlur = 8;
    }
    // shadow under body
    fillRR(c, -wid / 2 - .5, -len / 2 + 1, wid + 1, len, 5, "rgba(0,0,0,.30)");
    c.shadowBlur = 0;
    // body
    fillRR(c, -wid / 2, -len / 2, wid, len, 5, color);
    // roof shade
    fillRR(c, -wid / 2 + 2.5, -len / 2 + 9, wid - 5, len - 20, 3, "rgba(10,25,20,.22)");
    // glass
    fillRR(c, -wid / 2 + 2.5, -len / 2 + 6.5, wid - 5, 6.5, 2, "rgba(9,24,19,.62)");
    fillRR(c, -wid / 2 + 3, len / 2 - 12.5, wid - 6, 5, 2, "rgba(9,24,19,.50)");
    // headlights / tail lights
    c.fillStyle = "rgba(255,250,224,.65)";
    c.fillRect(-wid / 2 + 2, -len / 2 + 1, 3, 2);
    c.fillRect(wid / 2 - 5, -len / 2 + 1, 3, 2);
    c.fillStyle = opts.brake ? "#ff8b83" : "rgba(255,140,130,.32)";
    c.fillRect(-wid / 2 + 2, len / 2 - 3, 3, 2);
    c.fillRect(wid / 2 - 5, len / 2 - 3, 3, 2);
    c.restore();
  }
  function bus(c, x, y, color) {
    const len = 96, wid = 24;
    c.save();
    c.translate(x, y);
    c.rotate(Math.PI / 2);
    fillRR(c, -wid / 2 - .5, -len / 2 + 1, wid + 1, len, 5, "rgba(0,0,0,.30)");
    fillRR(c, -wid / 2, -len / 2, wid, len, 5, color);
    // windows along the side
    for (let k = 0; k < 5; k++) {
      fillRR(c, -wid / 2 + 3, -len / 2 + 10 + k * 15, wid - 6, 10, 2, "rgba(9,24,19,.55)");
    }
    fillRR(c, -wid / 2 + 3, -len / 2 + 2, wid - 6, 5, 2, "rgba(230,244,232,.22)");
    c.fillStyle = "rgba(255,250,224,.65)";
    c.fillRect(-wid / 2 + 2, -len / 2 + 1, 4, 2.5);
    c.fillRect(wid / 2 - 6, -len / 2 + 1, 4, 2.5);
    c.restore();
  }
  function scooter(c, x, y, color) {
    c.save();
    c.translate(x, y);
    fillRR(c, -3.5, -8, 7, 16, 3.5, color);
    fillRR(c, -2.2, -4, 4.4, 6, 1.5, "rgba(9,24,19,.45)");
    c.fillStyle = "#d7e4dc";
    c.beginPath();
    c.arc(0, -5, 2.6, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  function movingCar(c, t, speed, offset, dir, y, color) {
    const span = W + 160;
    const x = -80 + ((t * speed + offset) % span);
    car(c, dir < 0 ? W + 80 - x : x, y, dir < 0 ? -Math.PI / 2 : Math.PI / 2,
      color, { len: 36, wid: 15 });
  }

  function drawTraffic(c, t) {
    if (signalCase === "turning-zone") {
      movingCar(c, t, 80, 150, -1, XROAD.west, "#b9c9c3");
      movingCar(c, t, 72, 420, -1, XROAD.west, "#8ea39d");
      car(c, EGO_X, HOLD_Y, 0, "#6d847b", { brake: true, len: 36, wid: 15 });
    } else if (signalCase === "red-crossing") {
      movingCar(c, t, 82, 120, 1, XROAD.east, "#d9e4df");
      movingCar(c, t, 70, 260, -1, XROAD.west, "#91a6a0");
    } else if (signalCase === "vehicle-roll") {
      movingCar(c, t, 90, 150, 1, XROAD.east, "#b8c8c2");
      movingCar(c, t, 82, 0, 1, XROAD.east, "#8ea39d");
      movingCar(c, t, 76, 260, -1, XROAD.west, "#9fb1ab");
      const bx = -140 + (t - 4.2) * 100;
      if (bx > -70 && bx < W + 70) bus(c, bx, XROAD.east, "#5d7d74");
      const sy = START_Y - 14 * t;
      scooter(c, ROAD.lanes[2], sy, "#b7c9c0");
      car(c, ROAD.lanes[0], HOLD_Y, 0, "#6d847b", { brake: true, len: 36, wid: 15 });
      car(c, ROAD.lanes[0], HOLD_Y + 62, 0, "#5f766d", { brake: true, len: 36, wid: 15 });
    } else {
      movingCar(c, t, 74, 220, -1, XROAD.west, "#9fb1ab");
    }
  }

  function turnPoint(p, maxP, stop) {
    if (p <= stop) {
      const y = START_Y + (TURN_Y - START_Y) * (p / stop);
      return { x: TURN_X, y, ang: 0 };
    }
    // Post-stop motion is damped so the original version's red-light exit reads calm, not lunging.
    const q = Math.min(1, (p - stop) / Math.max(1, maxP - stop)) * .6;
    if (q <= .72) {
      const u = q / .72, m = 1 - u;
      const x = m * m * TURN_X + 2 * m * u * TURN_X + u * u * TURN_EXIT_X;
      const y = m * m * TURN_Y + 2 * m * u * TURN_OUT_Y + u * u * TURN_OUT_Y;
      const dx = 2 * u * (TURN_EXIT_X - TURN_X);
      const dy = 2 * m * (TURN_OUT_Y - TURN_Y);
      return { x, y, ang: Math.atan2(dx, -dy) };
    }
    const w = (q - .72) / .28;
    return { x: TURN_EXIT_X + (6 - TURN_EXIT_X) * w, y: TURN_OUT_Y, ang: -Math.PI / 2 };
  }
  function egoBase(j, frame) {
    const series = progress[j];
    const k = Math.max(0, Math.min(series.length - 1, frame));
    const p = series[k], maxP = series[series.length - 1];
    const stop = stopAt[j];
    if (signalCase === "turning-zone") return turnPoint(p, maxP, stop);
    if (p <= stop) {
      return { x: EGO_X, y: START_Y - (START_Y - HOLD_Y) * (p / stop), ang: 0 };
    }
    const q = Math.min(1, (p - stop) / Math.max(1, maxP - stop));
    if (signalCase === "vehicle-roll") {
      // Only a short creep past the hold point while the light stays red.
      return { x: EGO_X, y: HOLD_Y - 14 * q, ang: 0 };
    }
    const unit = (START_Y - HOLD_Y) / stop;
    const beyond = Math.min(HOLD_Y - END_Y, (p - stop) * unit * .85);
    return { x: EGO_X, y: HOLD_Y - beyond, ang: 0 };
  }
  function egoPoint(j, frame) {
    const b = egoBase(j, frame);
    const off = j ? 10 : -10;
    return {
      x: b.x + Math.cos(b.ang) * off,
      y: b.y + Math.sin(b.ang) * off,
      ang: b.ang,
      base: b
    };
  }

  function drawTag(c, x, y, label, color) {
    c.font = `600 9px ${MONO}`;
    const w = c.measureText(label).width + 10, h = 15;
    x = Math.max(safeL + w / 2 + 5, Math.min(safeR - w / 2 - 5, x));
    y = Math.max(TOP + h / 2 + 3, Math.min(H - h / 2 - 3, y));
    fillRR(c, x - w / 2, y - h / 2, w, h, 5, "rgba(7,18,14,.86)");
    strokeRR(c, x - w / 2 + .5, y - h / 2 + .5, w - 1, h - 1, 5, color + "99", .8);
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(label, x, y + .5);
  }

  function drawEgo(c, i, t, s0, s1) {
    // trajectory traces
    for (let j = 0; j < 2; j++) {
      const col = j ? LOOP : ORIG;
      const from = Math.max(0, i - 30);
      c.save();
      c.beginPath();
      let started = false;
      for (let k = from; k <= i; k += 2) {
        const p = egoPoint(j, k);
        if (!started) { c.moveTo(p.x, p.y); started = true; }
        else c.lineTo(p.x, p.y);
      }
      const cur = egoPoint(j, i);
      c.lineTo(cur.x, cur.y);
      c.strokeStyle = col + "7a";
      c.lineWidth = 1.8;
      c.setLineDash([4, 4]);
      c.lineCap = "round";
      c.stroke();
      c.restore();
    }
    // ego vehicles
    for (let j = 1; j >= 0; j--) {
      const p = egoPoint(j, i);
      const stopped = signalMotion[signalCase][j][i] <= .35;
      car(c, p.x, p.y, p.ang, j ? LOOP : ORIG, {
        len: 42, wid: 18, glow: j ? "rgba(159,232,200,.35)" : "rgba(247,183,126,.35)",
        brake: stopped
      });
    }
    // compact tags beside each vehicle
    for (let j = 0; j < 2; j++) {
      const p = egoPoint(j, i);
      const b = p.base;
      const nx = Math.cos(b.ang), ny = Math.sin(b.ang);
      const off = j ? 10 : -10;
      const dist = off + (j ? 17 : -17);
      drawTag(c, b.x + nx * dist, b.y + ny * dist,
        j ? tr("闭环", "LOOP") : tr("原版", "ORIG"), j ? LOOP : ORIG);
    }
  }

  function drawHeader(c, i, phase, digit) {
    c.fillStyle = "#0b1813";
    c.fillRect(0, 0, W, TOP);
    c.fillStyle = "rgba(255,255,255,.07)";
    c.fillRect(0, TOP - 1, W, 1);

    const lampColor = LIGHT[phase] || LIGHT.red;
    const phaseLabel = phase === "amber" ? tr("黄灯", "Amber")
      : phase === "green" ? tr("绿灯", "Green") : tr("红灯", "Red");
    const pillText = digit !== "—" ? `${phaseLabel} · ${digit}` : phaseLabel;
    c.font = `600 11.5px ${SANS}`;
    const pillW = c.measureText(pillText).width + 30;
    const px = Math.max(12, safeL + 8);
    fillRR(c, px, 12, pillW, 24, 12, "rgba(255,255,255,.05)");
    strokeRR(c, px + .5, 12.5, pillW - 1, 23, 11.5, "rgba(255,255,255,.12)");
    c.save();
    c.shadowColor = lampColor;
    c.shadowBlur = 6;
    c.fillStyle = lampColor;
    c.beginPath();
    c.arc(px + 13, 24, 4, 0, Math.PI * 2);
    c.fill();
    c.restore();
    c.fillStyle = "#e8f4e8";
    c.textAlign = "left";
    c.textBaseline = "middle";
    c.fillText(pillText, px + 23, 24.5);

    const img = lightSprite();
    const dx = Math.min(W - 12, safeR - 8) - 160, dy = 8, dw = 160, dh = 36;
    // Context line only when there is room between the pill and the light sprite.
    const caption = tr("同一信号相位 · 同一交通流", "Same signal phase · same traffic flow");
    c.fillStyle = "#8fa49a";
    c.font = `500 10.5px ${SANS}`;
    if (px + pillW + 10 + c.measureText(caption).width < dx - 10) {
      c.fillText(caption, px + pillW + 10, 24.5);
    }
    fillRR(c, dx - 2, dy - 2, dw + 4, dh + 4, 4, "#13251e");
    if (img && img.complete && img.naturalWidth) {
      c.drawImage(img, (i % 10) * 320, Math.floor(i / 10) * 72, 320, 72, dx, dy, dw, dh);
    }
    strokeRR(c, dx - 2, dy - 2, dw + 4, dh + 4, 4, "rgba(255,255,255,.12)");
  }

  /* ---------- semantics and readout ---------- */
  function phaseAt(i) {
    let phase = "red";
    if (signalCase === "red-crossing" && i < 27) phase = "amber";
    else if (signalCase === "early-start" && i >= 122) phase = "green";
    return { phase, color: LIGHT[phase], digit: timerAt(i) };
  }
  function statusFor(j, p, rate) {
    const stop = stopAt[j];
    if (signalCase === "turning-zone") {
      if (j === 0) {
        if (p > stop + .5) return { kind: "bad", text: tr("红灯驶出待转区", "Leaves the turn bay on red") };
      } else if (p > stop - 10 && rate <= .3) {
        return { kind: "ok", text: tr("在待转区等待", "Waits in the turn bay") };
      }
    } else if (signalCase === "red-crossing") {
      if (j === 0) {
        if (p > stop + .5) return { kind: "bad", text: tr("红灯通过路口", "Crosses the junction on red") };
      } else if (p > stop - 10 && rate <= .3) {
        return { kind: "ok", text: tr("停止线前停车", "Stops at the stop line") };
      }
    } else if (signalCase === "vehicle-roll") {
      if (j === 0) {
        if (p > stop + .5) return { kind: "bad", text: tr("等灯时向前溜车", "Rolls forward while waiting") };
      } else if (p > stop - 10 && rate <= .3) {
        return { kind: "ok", text: tr("稳定停车等待", "Holds position at the line") };
      }
    } else if (signalCase === "early-start") {
      if (j === 0) {
        if (p > stop + .5) return { kind: "bad", text: tr("红灯提前起步", "Starts on red") };
      } else if (p > stop - 8 && rate <= .3) {
        return { kind: "ok", text: tr("红灯前停车等待", "Waits at the stop line") };
      }
    }
    return { kind: "neutral", text: tr("接近路口", "Approaching junction") };
  }
  function updateReadout(s0, s1, i, t, phase, digit) {
    const states = [s0, s1];
    states.forEach((s, j) => {
      if (statusEls[j]) statusEls[j].textContent = s.text;
      if (lineEls[j]) lineEls[j].dataset.kind = s.kind;
    });
    if (timeEl) timeEl.textContent = "t = " + t.toFixed(1) + " s";
    if (out) {
      const label = phase === "amber" ? tr("黄灯", "Amber")
        : phase === "green" ? tr("绿灯", "Green") : tr("红灯", "Red");
      out.textContent = tr("同场景俯视", "Shared BEV") + " · " + label
        + (digit !== "—" ? " " + digit : "")
        + " · " + tr("原版本", "Original") + "：" + s0.text
        + " · " + tr("闭环版本", "Closed-loop") + "：" + s1.text
        + " · " + (i / 10).toFixed(1) + " s";
    }
  }

  function draw(time) {
    if (visibleCase !== signalCase || !progress) prepare();
    const traces = signalMotion[signalCase];
    const i = Math.min(traces[0].length - 1, Math.max(0, Math.floor(time * 10 + .0001)));
    if (shown === i) return;
    shown = i;
    updateSafeArea();
    const t = i / 10;
    const { phase, digit } = phaseAt(i);
    const s0 = statusFor(0, progress[0][i], traces[0][i]);
    const s1 = statusFor(1, progress[1][i], traces[1][i]);

    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.textBaseline = "middle";
    drawBackdrop(ctx, i, t);
    drawRoads(ctx);
    drawRoadOverlay(ctx, i, t);
    drawMarkings(ctx, i, t, s0, s1);
    drawTraffic(ctx, t);
    drawEgo(ctx, i, t, s0, s1);
    drawHeader(ctx, i, phase, digit);
    updateReadout(s0, s1, i, t, phase, digit);
  }

  draw(0);
  addEventListener("resize", () => { shown = -1; draw(signalFilm.currentTime); });
  for (const event of ["loadeddata", "seeked", "timeupdate", "emptied"]) {
    signalFilm.addEventListener(event, () => draw(signalFilm.currentTime));
  }
  if (signalFilm.requestVideoFrameCallback) {
    function next(now, metadata) {
      draw(metadata.mediaTime);
      // Keep the closed-loop video locked to the original (the timeline master).
      if (signalFilmLoop && !signalFilmLoop.seeking && signalFilmLoop.readyState >= 2
          && Math.abs(signalFilmLoop.currentTime - metadata.mediaTime) > .12) {
        signalFilmLoop.currentTime = Math.min(metadata.mediaTime, signalFilmLoop.duration || metadata.mediaTime);
      }
      signalFilm.requestVideoFrameCallback(next);
    }
    signalFilm.requestVideoFrameCallback(next);
  }
})();
