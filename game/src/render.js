// Canvas painting for The Clockwork Conservatory: layered procedural
// backdrops plus a small illustrated object set drawn with paths.

const INK = "#22312a";

function path(ctx, pts) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function stroke(ctx, width = 4) {
  ctx.strokeStyle = INK; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke();
}
function starPath(ctx, x, y, r, points = 5, inner = 0.48) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? r * inner : r;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}

export function drawBackdrop(ctx, scene, time) {
  const { theme } = scene;
  const grad = ctx.createLinearGradient(0, 0, 0, 700);
  grad.addColorStop(0, theme.sky[0]); grad.addColorStop(0.55, theme.sky[1]); grad.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1000, 700);

  // Sun / moon disc with a halo, top right in every scene.
  const halo = ctx.createRadialGradient(862, 112, 10, 862, 112, 150);
  halo.addColorStop(0, "rgba(255,240,190,.85)"); halo.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = halo; ctx.fillRect(700, 0, 300, 280);
  circle(ctx, 862, 112, 38, "#fff3cf"); stroke(ctx, 4);
  circle(ctx, 846, 100, 7, "rgba(217,164,65,.55)");
  circle(ctx, 878, 126, 5, "rgba(217,164,65,.55)");

  // Far skyline: domes, towers and a clock spire.
  ctx.fillStyle = theme.far;
  const towers = [[0, 300, 120], [110, 240, 86], [205, 320, 130], [345, 215, 78], [432, 300, 118],
    [560, 250, 92], [660, 325, 126], [795, 235, 84], [888, 305, 112]];
  for (const [x, top, w] of towers) {
    ctx.fillStyle = theme.far;
    ctx.fillRect(x, top, w, 700 - top);
    ctx.beginPath(); ctx.arc(x + w / 2, top, w / 2, Math.PI, 0); ctx.fill();
    ctx.fillRect(x + w / 2 - 3, top - w / 2 - 26, 6, 30);
    circle(ctx, x + w / 2, top - w / 2 - 32, 7, theme.accent);
  }
  // Windows in the skyline.
  ctx.fillStyle = "rgba(255,243,207,.8)";
  for (let i = 0; i < 46; i++) {
    const x = 24 + ((i * 197) % 950), y = 285 + ((i * 89) % 210);
    ctx.fillRect(x, y, 11, 16);
  }
  // Clock face on the tallest spire.
  circle(ctx, 384, 268, 30, "#fff8e8"); stroke(ctx, 4);
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(384, 268); ctx.lineTo(384, 248);
  ctx.moveTo(384, 268); ctx.lineTo(400, 276); ctx.stroke();

  drawDeco(ctx, scene, time);

  // Rolling mid-ground and ground with a scalloped edge.
  ctx.fillStyle = theme.mid;
  ctx.beginPath(); ctx.moveTo(0, 520);
  for (let x = 0; x <= 1000; x += 100) ctx.quadraticCurveTo(x + 50, 478 + ((x / 100) % 2) * 34, x + 100, 520);
  ctx.lineTo(1000, 700); ctx.lineTo(0, 700); ctx.closePath(); ctx.fill();
  const ground = ctx.createLinearGradient(0, 560, 0, 700);
  ground.addColorStop(0, theme.ground2); ground.addColorStop(1, theme.ground);
  ctx.fillStyle = ground;
  ctx.beginPath(); ctx.moveTo(0, 612);
  for (let x = 0; x <= 1000; x += 80) ctx.quadraticCurveTo(x + 40, 584 + ((x / 80) % 2) * 22, x + 80, 612);
  ctx.lineTo(1000, 700); ctx.lineTo(0, 700); ctx.closePath(); ctx.fill();
  // Path stones.
  ctx.fillStyle = "rgba(255,248,232,.35)";
  for (let i = 0; i < 9; i++) ellipse(ctx, 70 + i * 112, 662 - (i % 2) * 16, 34, 10, 0, "rgba(255,248,232,.32)");
}

function drawDeco(ctx, scene, time) {
  const { theme } = scene;
  ctx.save();
  if (theme.deco === "arches") {
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 7;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(110 + i * 200, 470, 118, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(110 + i * 200, 352); ctx.lineTo(110 + i * 200, 470); ctx.stroke();
    }
  } else if (theme.deco === "waves" || theme.deco === "bubbles") {
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 5;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let x = 0; x <= 1000; x += 20) {
        const y = 500 + r * 44 + Math.sin(x / 55 + r * 1.7 + time / 900) * 7;
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    if (theme.deco === "bubbles") {
      for (let i = 0; i < 26; i++) {
        const x = (i * 173) % 980 + 10, y = 90 + ((i * 211) % 480);
        circle(ctx, x, y, 5 + (i % 4) * 3, "rgba(255,255,255,.28)");
        ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 2; ctx.stroke();
      }
    }
  } else if (theme.deco === "stars" || theme.deco === "fireflies") {
    for (let i = 0; i < 80; i++) {
      const x = (i * 149) % 990 + 5, y = 24 + ((i * 97) % 430);
      const tw = 0.55 + 0.45 * Math.sin(time / 500 + i * 1.3);
      ctx.globalAlpha = tw;
      starPath(ctx, x, y, 4 + (i % 3) * 2.4, 4, 0.35);
      ctx.fillStyle = "#fff3cf"; ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (theme.deco === "awnings" || theme.deco === "bunting") {
    for (let row = 0; row < 2; row++) {
      const y0 = 66 + row * 92;
      ctx.strokeStyle = "rgba(34,49,42,.75)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-10, y0);
      ctx.quadraticCurveTo(500, y0 + 86, 1010, y0); ctx.stroke();
      const cols = ["#e4572e", "#ffd166", "#2ec4b6", "#ef476f", "#4d96ff"];
      for (let i = 0; i < 14; i++) {
        const t = (i + 0.5) / 14;
        const x = -10 + t * 1020;
        const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 86) + t * t * y0;
        path(ctx, [[x - 24, y], [x + 24, y], [x, y + 44]]);
        ctx.fillStyle = cols[(i + row * 2) % cols.length]; ctx.fill(); stroke(ctx, 3);
      }
    }
  } else if (theme.deco === "trees") {
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 148, y = 470;
      ctx.fillStyle = "#4a2c1c"; ctx.fillRect(x - 8, y - 90, 16, 110);
      circle(ctx, x, y - 128, 52, i % 2 ? "#c96f2e" : "#a84e32");
      circle(ctx, x - 38, y - 96, 36, "#e08a3c");
      circle(ctx, x + 38, y - 96, 36, "#8c4a2e");
    }
  }
  ctx.restore();
}

function drawDressing(ctx, dressing) {
  for (const d of dressing) {
    ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(d.rot); ctx.globalAlpha = 0.5;
    if (d.kind === "dot") circle(ctx, 0, 0, d.s * 0.42, d.color);
    else if (d.kind === "spark") { starPath(ctx, 0, 0, d.s, 4, 0.32); ctx.fillStyle = d.color; ctx.fill(); }
    else if (d.kind === "ring") {
      ctx.beginPath(); ctx.arc(0, 0, d.s * 0.6, 0, Math.PI * 2);
      ctx.strokeStyle = d.color; ctx.lineWidth = 3; ctx.stroke();
    } else {
      ellipse(ctx, 0, 0, d.s, d.s * 0.42, 0.6, d.color);
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

const DRAWERS = {
  flower(ctx, o) {
    ctx.strokeStyle = "#2f7d4f"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, o.s * 0.72); ctx.quadraticCurveTo(o.s * 0.16, o.s * 0.2, 0, -o.s * 0.12); ctx.stroke();
    ellipse(ctx, -o.s * 0.3, o.s * 0.34, o.s * 0.3, o.s * 0.13, -0.6, "#3fae6a"); stroke(ctx, 3);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ellipse(ctx, Math.cos(a) * o.s * 0.34, -o.s * 0.34 + Math.sin(a) * o.s * 0.34,
        o.s * 0.3, o.s * 0.19, a, o.color); stroke(ctx, 3.5);
    }
    circle(ctx, 0, -o.s * 0.34, o.s * 0.24, o.color2); stroke(ctx, 3.5);
    circle(ctx, -o.s * 0.07, -o.s * 0.4, 3.4, INK); circle(ctx, o.s * 0.07, -o.s * 0.4, 3.4, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -o.s * 0.32, o.s * 0.1, 0.25, Math.PI - 0.25); ctx.stroke();
  },
  leaf(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(0, -o.s * 0.72);
    ctx.quadraticCurveTo(o.s * 0.78, -o.s * 0.2, o.s * 0.34, o.s * 0.55);
    ctx.quadraticCurveTo(0, o.s * 0.78, -o.s * 0.34, o.s * 0.55);
    ctx.quadraticCurveTo(-o.s * 0.78, -o.s * 0.2, 0, -o.s * 0.72);
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    ctx.strokeStyle = "rgba(34,49,42,.65)"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.6); ctx.lineTo(0, o.s * 0.86); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const y = -o.s * 0.3 + i * o.s * 0.3;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(o.s * 0.34, y - o.s * 0.16);
      ctx.moveTo(0, y); ctx.lineTo(-o.s * 0.34, y - o.s * 0.16); ctx.stroke();
    }
    circle(ctx, o.s * 0.3, -o.s * 0.42, o.s * 0.13, o.color2); stroke(ctx, 3);
  },
  pot(ctx, o) {
    ellipse(ctx, 0, -o.s * 0.52, o.s * 0.34, o.s * 0.3, 0, o.color2); stroke(ctx, 3.5);
    for (let i = -1; i <= 1; i++) {
      ellipse(ctx, i * o.s * 0.34, -o.s * 0.38, o.s * 0.2, o.s * 0.34, i * 0.5, "#3fae6a"); stroke(ctx, 3);
    }
    path(ctx, [[-o.s * 0.58, -o.s * 0.12], [o.s * 0.58, -o.s * 0.12], [o.s * 0.4, o.s * 0.68], [-o.s * 0.4, o.s * 0.68]]);
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    ctx.fillStyle = o.color2; ctx.fillRect(-o.s * 0.62, -o.s * 0.28, o.s * 1.24, o.s * 0.2); stroke(ctx, 3.5);
    starPath(ctx, 0, o.s * 0.28, o.s * 0.2); ctx.fillStyle = "#fff3cf"; ctx.fill(); stroke(ctx, 3);
  },
  butterfly(ctx, o) {
    for (const side of [-1, 1]) {
      ellipse(ctx, side * o.s * 0.42, -o.s * 0.28, o.s * 0.44, o.s * 0.3, side * -0.55, o.color); stroke(ctx, 3.5);
      ellipse(ctx, side * o.s * 0.36, o.s * 0.3, o.s * 0.36, o.s * 0.26, side * 0.55, o.color2); stroke(ctx, 3.5);
      circle(ctx, side * o.s * 0.48, -o.s * 0.34, o.s * 0.11, "#fff3cf");
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -o.s * 0.55);
      ctx.quadraticCurveTo(side * o.s * 0.3, -o.s * 0.95, side * o.s * 0.52, -o.s * 0.88); ctx.stroke();
      circle(ctx, side * o.s * 0.54, -o.s * 0.88, 5, o.color);
    }
    ellipse(ctx, 0, 0, o.s * 0.14, o.s * 0.62, 0, INK);
    circle(ctx, 0, -o.s * 0.62, o.s * 0.17, INK);
  },
  lamp(ctx, o) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, o.s * 1.25);
    glow.addColorStop(0, "rgba(255,224,150,.75)"); glow.addColorStop(1, "rgba(255,224,150,0)");
    ctx.fillStyle = glow; ctx.fillRect(-o.s * 1.3, -o.s * 1.3, o.s * 2.6, o.s * 2.6);
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.95); ctx.lineTo(0, -o.s * 0.62); ctx.stroke();
    path(ctx, [[-o.s * 0.42, -o.s * 0.62], [o.s * 0.42, -o.s * 0.62], [o.s * 0.24, -o.s * 0.92], [-o.s * 0.24, -o.s * 0.92]]);
    ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3.5);
    ctx.beginPath();
    ctx.moveTo(-o.s * 0.4, -o.s * 0.6); ctx.lineTo(o.s * 0.4, -o.s * 0.6);
    ctx.lineTo(o.s * 0.52, o.s * 0.42); ctx.quadraticCurveTo(0, o.s * 0.78, -o.s * 0.52, o.s * 0.42);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    ellipse(ctx, 0, -o.s * 0.02, o.s * 0.2, o.s * 0.34, 0, "#fff3cf");
    ctx.fillStyle = INK; ctx.fillRect(-o.s * 0.3, o.s * 0.56, o.s * 0.6, o.s * 0.13);
  },
  gear(ctx, o) {
    ctx.beginPath();
    const teeth = 9;
    for (let i = 0; i < teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const r = i % 2 ? o.s * 0.58 : o.s * 0.78;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    circle(ctx, 0, 0, o.s * 0.4, o.color2); stroke(ctx, 3.5);
    circle(ctx, 0, 0, o.s * 0.17, "#fff8e8"); stroke(ctx, 3.5);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      circle(ctx, Math.cos(a) * o.s * 0.29, Math.sin(a) * o.s * 0.29, 4.5, INK);
    }
  },
  bird(ctx, o) {
    ellipse(ctx, -o.s * 0.08, o.s * 0.08, o.s * 0.62, o.s * 0.44, -0.25, o.color); stroke(ctx, 4);
    path(ctx, [[-o.s * 0.58, 0], [-o.s * 1.0, -o.s * 0.42], [-o.s * 0.86, o.s * 0.22], [-o.s * 0.5, o.s * 0.34]]);
    ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3.5);
    ellipse(ctx, -o.s * 0.14, o.s * 0.02, o.s * 0.38, o.s * 0.24, -0.5, o.color2); stroke(ctx, 3.5);
    circle(ctx, o.s * 0.42, -o.s * 0.34, o.s * 0.34, o.color); stroke(ctx, 4);
    path(ctx, [[o.s * 0.7, -o.s * 0.4], [o.s * 1.02, -o.s * 0.26], [o.s * 0.68, -o.s * 0.16]]);
    ctx.fillStyle = "#f2a65a"; ctx.fill(); stroke(ctx, 3.5);
    circle(ctx, o.s * 0.5, -o.s * 0.42, 5, INK);
    circle(ctx, o.s * 0.34, -o.s * 0.2, o.s * 0.11, "rgba(239,71,111,.65)");
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(o.s * 0.34, -o.s * 0.66);
    ctx.quadraticCurveTo(o.s * 0.2, -o.s * 0.95, -o.s * 0.05, -o.s * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-o.s * 0.05, o.s * 0.48); ctx.lineTo(-o.s * 0.05, o.s * 0.78);
    ctx.moveTo(o.s * 0.22, o.s * 0.44); ctx.lineTo(o.s * 0.22, o.s * 0.78); ctx.stroke();
  },
  mushroom(ctx, o) {
    path(ctx, [[-o.s * 0.28, o.s * 0.7], [-o.s * 0.2, -o.s * 0.05], [o.s * 0.2, -o.s * 0.05], [o.s * 0.28, o.s * 0.7]]);
    ctx.fillStyle = "#fff3d9"; ctx.fill(); stroke(ctx, 4);
    ctx.beginPath(); ctx.arc(0, -o.s * 0.02, o.s * 0.72, Math.PI, 0);
    ctx.quadraticCurveTo(0, o.s * 0.24, -o.s * 0.72, -o.s * 0.02);
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    for (const [x, y, r] of [[-0.38, -0.34, 0.13], [0.05, -0.52, 0.16], [0.42, -0.28, 0.11], [-0.08, -0.18, 0.09]]) {
      circle(ctx, x * o.s, y * o.s, r * o.s, o.color2);
    }
    circle(ctx, -o.s * 0.1, o.s * 0.34, 3.6, INK); circle(ctx, o.s * 0.1, o.s * 0.34, 3.6, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, o.s * 0.4, o.s * 0.1, 0.3, Math.PI - 0.3); ctx.stroke();
  },
  boat(ctx, o) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -o.s * 0.85); ctx.lineTo(0, o.s * 0.3); ctx.stroke();
    path(ctx, [[o.s * 0.06, -o.s * 0.82], [o.s * 0.06, o.s * 0.16], [o.s * 0.68, o.s * 0.16]]);
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 3.5);
    path(ctx, [[-o.s * 0.06, -o.s * 0.62], [-o.s * 0.06, o.s * 0.16], [-o.s * 0.52, o.s * 0.16]]);
    ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3.5);
    path(ctx, [[0, -o.s * 0.86], [o.s * 0.4, -o.s * 0.74], [0, -o.s * 0.6]]);
    ctx.fillStyle = "#e4572e"; ctx.fill(); stroke(ctx, 3);
    path(ctx, [[-o.s * 0.82, o.s * 0.3], [o.s * 0.82, o.s * 0.3], [o.s * 0.52, o.s * 0.72], [-o.s * 0.52, o.s * 0.72]]);
    ctx.fillStyle = "#8a5a34"; ctx.fill(); stroke(ctx, 4);
    circle(ctx, -o.s * 0.3, o.s * 0.5, o.s * 0.1, "#ffd166"); stroke(ctx, 3);
    circle(ctx, o.s * 0.28, o.s * 0.5, o.s * 0.1, "#ffd166"); stroke(ctx, 3);
  },
  shell(ctx, o) {
    ctx.beginPath(); ctx.arc(0, o.s * 0.3, o.s * 0.68, Math.PI, 0);
    ctx.lineTo(o.s * 0.34, o.s * 0.66); ctx.lineTo(-o.s * 0.34, o.s * 0.66); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    ctx.strokeStyle = "rgba(34,49,42,.6)"; ctx.lineWidth = 3.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * o.s * 0.14, o.s * 0.62);
      ctx.lineTo(i * o.s * 0.3, -o.s * 0.3 + Math.abs(i) * o.s * 0.1); ctx.stroke();
    }
    ellipse(ctx, 0, o.s * 0.66, o.s * 0.38, o.s * 0.13, 0, o.color2); stroke(ctx, 3.5);
    circle(ctx, 0, -o.s * 0.08, o.s * 0.16, "#fff3cf"); stroke(ctx, 3);
  },
  fish(ctx, o) {
    path(ctx, [[-o.s * 0.5, 0], [-o.s * 0.95, -o.s * 0.48], [-o.s * 0.88, o.s * 0.48]]);
    ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3.5);
    ellipse(ctx, o.s * 0.08, 0, o.s * 0.68, o.s * 0.42, 0, o.color); stroke(ctx, 4);
    ellipse(ctx, -o.s * 0.02, o.s * 0.18, o.s * 0.3, o.s * 0.18, 0.5, o.color2); stroke(ctx, 3);
    ctx.strokeStyle = "rgba(34,49,42,.55)"; ctx.lineWidth = 4;
    for (const x of [-0.28, 0.02]) {
      ctx.beginPath(); ctx.arc(x * o.s, 0, o.s * 0.34, -1.1, 1.1); ctx.stroke();
    }
    circle(ctx, o.s * 0.44, -o.s * 0.12, o.s * 0.11, "#fff"); stroke(ctx, 3);
    circle(ctx, o.s * 0.47, -o.s * 0.12, 4.5, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(o.s * 0.62, o.s * 0.1, o.s * 0.1, 0.4, 2.2); ctx.stroke();
    circle(ctx, o.s * 0.78, -o.s * 0.52, o.s * 0.1, "rgba(255,255,255,.75)"); stroke(ctx, 2.5);
  },
  balloon(ctx, o) {
    ellipse(ctx, 0, -o.s * 0.28, o.s * 0.56, o.s * 0.66, 0, o.color); stroke(ctx, 4);
    ellipse(ctx, -o.s * 0.2, -o.s * 0.52, o.s * 0.16, o.s * 0.3, -0.4, "rgba(255,255,255,.55)");
    starPath(ctx, o.s * 0.12, -o.s * 0.2, o.s * 0.2); ctx.fillStyle = o.color2; ctx.fill();
    path(ctx, [[-o.s * 0.1, o.s * 0.36], [o.s * 0.1, o.s * 0.36], [0, o.s * 0.52]]);
    ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, o.s * 0.52);
    ctx.bezierCurveTo(o.s * 0.3, o.s * 0.68, -o.s * 0.3, o.s * 0.8, 0, o.s * 0.98); ctx.stroke();
  },
  star(ctx, o) {
    starPath(ctx, 0, 0, o.s * 0.78); ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    starPath(ctx, 0, 0, o.s * 0.42); ctx.fillStyle = o.color2; ctx.fill();
    circle(ctx, -o.s * 0.13, -o.s * 0.06, 4, INK); circle(ctx, o.s * 0.13, -o.s * 0.06, 4, INK);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, o.s * 0.08, o.s * 0.16, 0.3, Math.PI - 0.3); ctx.stroke();
    circle(ctx, -o.s * 0.3, o.s * 0.1, o.s * 0.09, "rgba(239,71,111,.6)");
    circle(ctx, o.s * 0.3, o.s * 0.1, o.s * 0.09, "rgba(239,71,111,.6)");
  },
  moon(ctx, o) {
    const r = o.s * 0.72;
    ctx.beginPath();
    ctx.arc(0, 0, r, -1.05, 1.05, true);
    ctx.quadraticCurveTo(-o.s * 0.08, 0, Math.cos(-1.05) * r, Math.sin(-1.05) * r);
    ctx.closePath(); ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    circle(ctx, -o.s * 0.38, -o.s * 0.3, o.s * 0.11, o.color2);
    circle(ctx, -o.s * 0.48, o.s * 0.2, o.s * 0.08, o.color2);
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(-o.s * 0.34, -o.s * 0.02, o.s * 0.12, 0.2, Math.PI - 0.6); ctx.stroke();
    starPath(ctx, o.s * 0.52, -o.s * 0.5, o.s * 0.24, 4, 0.35);
    ctx.fillStyle = "#fff3cf"; ctx.fill(); stroke(ctx, 3);
  },
  book(ctx, o) {
    path(ctx, [[-o.s * 0.58, -o.s * 0.62], [0, -o.s * 0.44], [0, o.s * 0.66], [-o.s * 0.58, o.s * 0.48]]);
    ctx.fillStyle = "#fff8e8"; ctx.fill(); stroke(ctx, 4);
    path(ctx, [[o.s * 0.58, -o.s * 0.62], [0, -o.s * 0.44], [0, o.s * 0.66], [o.s * 0.58, o.s * 0.48]]);
    ctx.fillStyle = "#fff1d6"; ctx.fill(); stroke(ctx, 4);
    path(ctx, [[-o.s * 0.66, -o.s * 0.72], [0, -o.s * 0.54], [0, o.s * 0.74], [-o.s * 0.66, o.s * 0.56]]);
    ctx.globalAlpha = 0.0; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = o.color; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-o.s * 0.62, -o.s * 0.68); ctx.lineTo(0, -o.s * 0.5); ctx.lineTo(o.s * 0.62, -o.s * 0.68); ctx.stroke();
    ctx.strokeStyle = "rgba(34,49,42,.55)"; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const y = -o.s * 0.24 + i * o.s * 0.24;
      ctx.beginPath(); ctx.moveTo(-o.s * 0.44, y); ctx.lineTo(-o.s * 0.12, y + o.s * 0.08);
      ctx.moveTo(o.s * 0.12, y + o.s * 0.08); ctx.lineTo(o.s * 0.44, y); ctx.stroke();
    }
    starPath(ctx, 0, -o.s * 0.72, o.s * 0.2); ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3);
  },
  key(ctx, o) {
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-o.s * 0.18, 0); ctx.lineTo(o.s * 0.72, 0); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    circle(ctx, -o.s * 0.48, 0, o.s * 0.34, o.color2); stroke(ctx, 4);
    circle(ctx, -o.s * 0.48, 0, o.s * 0.16, "#fff8e8"); stroke(ctx, 3.5);
    ctx.fillStyle = o.color;
    ctx.fillRect(o.s * 0.42, 0, o.s * 0.16, o.s * 0.4);
    ctx.fillRect(o.s * 0.66, 0, o.s * 0.16, o.s * 0.56);
    ctx.strokeRect(o.s * 0.42, 0, o.s * 0.16, o.s * 0.4);
    ctx.strokeRect(o.s * 0.66, 0, o.s * 0.16, o.s * 0.56);
    starPath(ctx, -o.s * 0.48, 0, o.s * 0.1, 4, 0.4); ctx.fillStyle = "#fff3cf"; ctx.fill();
  },
  cup(ctx, o) {
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4;
    for (const x of [-0.22, 0.14]) {
      ctx.beginPath(); ctx.moveTo(x * o.s, -o.s * 0.52);
      ctx.bezierCurveTo((x - 0.16) * o.s, -o.s * 0.72, (x + 0.16) * o.s, -o.s * 0.82, x * o.s, -o.s * 1.0);
      ctx.stroke();
    }
    path(ctx, [[-o.s * 0.56, -o.s * 0.34], [o.s * 0.56, -o.s * 0.34], [o.s * 0.42, o.s * 0.52], [-o.s * 0.42, o.s * 0.52]]);
    ctx.fillStyle = o.color; ctx.fill(); stroke(ctx, 4);
    ctx.beginPath(); ctx.arc(o.s * 0.66, o.s * 0.06, o.s * 0.28, -1.25, 1.25);
    ctx.strokeStyle = o.color; ctx.lineWidth = o.s * 0.15; ctx.stroke();
    ellipse(ctx, 0, -o.s * 0.34, o.s * 0.56, o.s * 0.13, 0, "#6d3b2a"); stroke(ctx, 3.5);
    starPath(ctx, 0, o.s * 0.1, o.s * 0.22); ctx.fillStyle = o.color2; ctx.fill(); stroke(ctx, 3);
    ellipse(ctx, 0, o.s * 0.66, o.s * 0.66, o.s * 0.13, 0, "#fff8e8"); stroke(ctx, 3.5);
  },
};

export function drawObject(ctx, obj, time) {
  const bob = Math.sin(time / 700 + obj.seed % 17) * 3;
  ctx.save();
  ctx.translate(obj.x, obj.y + bob);
  ctx.rotate(obj.rot);
  ctx.scale(obj.flip, 1);
  // Soft ground shadow keeps objects seated in the scene.
  ellipse(ctx, 0, obj.s * 0.82, obj.s * 0.58, obj.s * 0.13, 0, "rgba(20,35,28,.22)");
  const draw = DRAWERS[obj.kind] || DRAWERS.star;
  draw(ctx, obj);
  if (obj.stripes) {
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, obj.s * 0.58, 0, Math.PI * 2); ctx.clip();
    ctx.strokeStyle = "rgba(255,248,232,.55)"; ctx.lineWidth = obj.s * 0.09;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(-obj.s, i * obj.s * 0.34);
      ctx.lineTo(obj.s, i * obj.s * 0.34 - obj.s * 0.3); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawScene(ctx, scene, objects, state, time) {
  ctx.clearRect(0, 0, 1000, 700);
  drawBackdrop(ctx, scene, time);
  drawDressing(ctx, scene.dressing);
  ctx.save();
  for (const ry of [168, 316, 464, 612]) {
    ctx.strokeStyle = "rgba(90,58,28,.55)"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(28, ry); ctx.lineTo(972, ry); ctx.stroke();
    ctx.strokeStyle = "rgba(255,220,150,.75)"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(28, ry - 3); ctx.lineTo(972, ry - 3); ctx.stroke();
    for (const px of [40, 500, 960]) circle(ctx, px, ry, 7, "#d9a441");
  }
  ctx.restore();
  const sorted = [...objects].sort((a, b) => a.y - b.y);
  for (const obj of sorted) drawObject(ctx, obj, time);

  // Found markers: a coral ring and tick on both pictures.
  for (const diff of scene.differences) {
    if (!diff.found) continue;
    const pop = Math.min(1, (time - (diff.foundAt || 0)) / 260);
    const r = diff.radius * (0.72 + 0.28 * pop) + Math.sin(time / 420) * 2;
    ctx.save();
    ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#fff3cf"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(diff.x, diff.y, r + 6, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, diff.x + r * 0.72, diff.y - r * 0.72, 17, "#14b8a6"); stroke(ctx, 3.5);
    ctx.strokeStyle = "white"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(diff.x + r * 0.72 - 8, diff.y - r * 0.72);
    ctx.lineTo(diff.x + r * 0.72 - 2, diff.y - r * 0.72 + 7);
    ctx.lineTo(diff.x + r * 0.72 + 9, diff.y - r * 0.72 - 8);
    ctx.stroke();
    ctx.restore();
  }

  // Hint: a pulsing dashed ring around one unfound difference.
  if (state.hint && time < state.hint.until) {
    const d = state.hint.diff;
    const r = d.radius + 26 + Math.sin(time / 160) * 9;
    ctx.save();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 8; ctx.setLineDash([18, 12]);
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Wrong-click ripple.
  if (state.ripple && time - state.ripple.at < 520 && state.ripple.side === state.side) {
    const t = (time - state.ripple.at) / 520;
    ctx.save(); ctx.globalAlpha = 1 - t;
    ctx.strokeStyle = "#c81e1e"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(state.ripple.x, state.ripple.y, 14 + t * 52, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineCap = "round";
    const m = 15;
    ctx.beginPath();
    ctx.moveTo(state.ripple.x - m, state.ripple.y - m); ctx.lineTo(state.ripple.x + m, state.ripple.y + m);
    ctx.moveTo(state.ripple.x + m, state.ripple.y - m); ctx.lineTo(state.ripple.x - m, state.ripple.y + m);
    ctx.stroke(); ctx.restore();
  }

  // Keyboard crosshair.
  if (state.crosshair && state.side === "A") {
    const { x, y } = state.crosshair;
    ctx.save(); ctx.strokeStyle = "#17251f"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 35, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#17251f"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 44, y); ctx.lineTo(x - 18, y); ctx.moveTo(x + 18, y); ctx.lineTo(x + 44, y);
    ctx.moveTo(x, y - 44); ctx.lineTo(x, y - 18); ctx.moveTo(x, y + 18); ctx.lineTo(x, y + 44);
    ctx.stroke(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}
