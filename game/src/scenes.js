// Scene definitions and procedural generation for The Clockwork Conservatory.
// Every level is built from a seed, so a scene is identical on every load
// and a restart replays the same puzzle. Differences are mutations of
// prominent objects in the twin picture only.

export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LEVELS = [
  { name: "Glasshouse Dawn", theme: "glasshouse", diffs: 5, seconds: 150, hints: 3,
    blurb: "Morning light, brass gears and very confident orchids." },
  { name: "Harbour of Paper Boats", theme: "harbour", diffs: 6, seconds: 150, hints: 3,
    blurb: "Paper sails, brass lamps and one suspicious gull." },
  { name: "The Observatory Roof", theme: "observatory", diffs: 7, seconds: 165, hints: 3,
    blurb: "Telescopes, comet charts and a clock that ticks backwards." },
  { name: "Mushroom Market", theme: "market", diffs: 7, seconds: 165, hints: 2,
    blurb: "Striped awnings, bottled moonlight and excellent soup." },
  { name: "Reef in a Teapot", theme: "reef", diffs: 8, seconds: 180, hints: 2,
    blurb: "Coral clocks, bubble gears and fish with somewhere to be." },
  { name: "Autumn Clock Tower", theme: "autumn", diffs: 8, seconds: 180, hints: 2,
    blurb: "Copper leaves, winding keys and owls on the hour." },
  { name: "The Night Conservatory", theme: "night", diffs: 9, seconds: 195, hints: 2,
    blurb: "Firefly lamps and flowers that only open for astronomers." },
  { name: "Festival of Twin Moons", theme: "festival", diffs: 10, seconds: 210, hints: 2,
    blurb: "Two moons, nine hundred lanterns, and one grand finale." },
];

const THEMES = {
  glasshouse: {
    sky: ["#8fd8cf", "#dff3d9", "#fff0bd"], far: "#5fae94", mid: "#2f7d63", ground: "#7a4a2b",
    ground2: "#96603a", accent: "#e4572e", kinds: ["flower", "leaf", "pot", "butterfly", "lamp", "gear", "bird", "mushroom"],
    deco: "arches",
  },
  harbour: {
    sky: ["#7ec8e8", "#cdeffd", "#ffe9bd"], far: "#4d94b8", mid: "#1f6f8b", ground: "#14617e",
    ground2: "#1d7f9e", accent: "#e4572e", kinds: ["boat", "lamp", "bird", "shell", "fish", "balloon", "star", "gear"],
    deco: "waves",
  },
  observatory: {
    sky: ["#1d2a6b", "#3d3f8f", "#8a5aa8"], far: "#2b2f63", mid: "#1b1e45", ground: "#3a2c58",
    ground2: "#4c3a70", accent: "#ffd166", kinds: ["star", "moon", "lamp", "gear", "book", "key", "bird", "balloon"],
    deco: "stars",
  },
  market: {
    sky: ["#ffb37a", "#ffd9a0", "#fff0c2"], far: "#c96f4a", mid: "#8c4a63", ground: "#6d3b2a",
    ground2: "#85503a", accent: "#0f766e", kinds: ["mushroom", "cup", "lamp", "flower", "book", "key", "pot", "butterfly"],
    deco: "awnings",
  },
  reef: {
    sky: ["#0b5e7a", "#12809b", "#5fc4b5"], far: "#0d6e86", mid: "#084a63", ground: "#c9a86a",
    ground2: "#b8934f", accent: "#ff7b6b", kinds: ["fish", "shell", "star", "leaf", "gear", "mushroom", "balloon", "flower"],
    deco: "bubbles",
  },
  autumn: {
    sky: ["#f2a65a", "#f7c873", "#fde8b8"], far: "#b85c38", mid: "#7a3b2e", ground: "#5c3324",
    ground2: "#73432e", accent: "#ffd166", kinds: ["leaf", "bird", "lamp", "gear", "key", "mushroom", "book", "balloon"],
    deco: "trees",
  },
  night: {
    sky: ["#0e2a3a", "#17475c", "#2a7a72"], far: "#123c3a", mid: "#0a2a2c", ground: "#173f35",
    ground2: "#1f5245", accent: "#ffd166", kinds: ["flower", "lamp", "moon", "butterfly", "leaf", "star", "mushroom", "gear"],
    deco: "fireflies",
  },
  festival: {
    sky: ["#3a2a7a", "#7a3a8c", "#e86a92"], far: "#4a2f6e", mid: "#2e1e52", ground: "#40265e",
    ground2: "#523278", accent: "#ffd166", kinds: ["lamp", "balloon", "star", "flower", "bird", "gear", "moon", "butterfly"],
    deco: "bunting",
  },
};

const PALETTE = ["#e4572e", "#f2a65a", "#ffd166", "#2ec4b6", "#0f766e", "#4d96ff",
  "#9b5de5", "#ef476f", "#f15bb5", "#8ac926", "#ffca3a", "#ffffff"];
const NEAR = {
  "#e4572e": "#d94f70", "#f2a65a": "#e88ca0", "#ffd166": "#f4e285", "#2ec4b6": "#4d96ff",
  "#0f766e": "#2a9d8f", "#4d96ff": "#9b5de5", "#9b5de5": "#ef476f", "#ef476f": "#f15bb5",
  "#f15bb5": "#ef476f", "#8ac926": "#2ec4b6", "#ffca3a": "#f2a65a", "#ffffff": "#ffd166",
};

// Slots are a jittered grid: objects stay spread out, readable, and clear
// of the top tag and the bottom edge, so every difference is findable.
function slotPositions(rng) {
  const slots = [];
  const cols = 6, rows = 4;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slots.push({
        x: 95 + c * 162 + (rng() - 0.5) * 56,
        y: 118 + r * 148 + (rng() - 0.5) * 44,
      });
    }
  }
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  return slots;
}

export function buildScene(levelIndex) {
  const level = LEVELS[levelIndex];
  const theme = THEMES[level.theme];
  const rng = makeRng(20261216 + levelIndex * 7919);
  const slots = slotPositions(rng);
  const objects = slots.map((slot, i) => {
    const kind = theme.kinds[Math.floor(rng() * theme.kinds.length)];
    const color = PALETTE[Math.floor(rng() * PALETTE.length)];
    let other = PALETTE[Math.floor(rng() * PALETTE.length)];
    if (other === color) other = PALETTE[(PALETTE.indexOf(color) + 5) % PALETTE.length];
    return {
      id: i, kind, x: slot.x, y: slot.y,
      s: 44 + rng() * 30, color, color2: other,
      flip: rng() < 0.5 ? -1 : 1, rot: (rng() - 0.5) * 0.22,
      seed: Math.floor(rng() * 100000), stripes: rng() < 0.35,
    };
  });

  // Small background dressing, identical in both pictures.
  const dressing = [];
  for (let i = 0; i < 70; i++) {
    dressing.push({
      x: rng() * 1000, y: 40 + rng() * 560, s: 5 + rng() * 13,
      color: PALETTE[Math.floor(rng() * PALETTE.length)],
      kind: ["dot", "spark", "leafbit", "ring"][Math.floor(rng() * 4)],
      rot: rng() * Math.PI * 2,
    });
  }

  // Pick difference targets far apart so hints and markers never overlap.
  // Try several spreads and keep the one whose markers overlap least.
  let targets = [], bestGap = -1;
  for (let attempt = 0; attempt < 60; attempt++) {
    const order = [...objects].sort(() => rng() - 0.5);
    const picked = [];
    for (const obj of order) {
      if (picked.length >= level.diffs) break;
      if (picked.every((t) => Math.hypot(t.x - obj.x, t.y - obj.y) > 185)) picked.push(obj);
    }
    for (const obj of order) {
      if (picked.length >= level.diffs) break;
      if (!picked.includes(obj)) picked.push(obj);
    }
    const gap = Math.min(...picked.flatMap((a, ai) =>
      picked.slice(ai + 1).map((b) => Math.hypot(a.x - b.x, a.y - b.y))));
    if (gap > bestGap) { bestGap = gap; targets = picked; }
    if (bestGap > 190) break;
  }

  const mutationKinds = ["recolor", "vanish", "shrink", "grow", "flip", "stripes", "swap", "extra"];
  const differences = targets.map((obj, i) => {
    let kind = mutationKinds[(i + levelIndex) % mutationKinds.length];
    if (kind === "flip" && !["bird", "fish", "boat", "leaf", "butterfly", "key"].includes(obj.kind)) kind = "recolor";
    if (kind === "stripes" && obj.stripes) kind = "swap";
    return {
      id: i, objectId: obj.id, kind, x: obj.x, y: obj.y,
      radius: Math.max(52, obj.s * 0.95), found: false,
      label: describeDifference(kind, obj.kind),
    };
  });

  return { level, theme, objects, dressing, differences, seed: 20261216 + levelIndex * 7919 };
}

function describeDifference(kind, objectKind) {
  const names = {
    recolor: "changed colour", vanish: "vanished", shrink: "shrank", grow: "grew",
    flip: "turned around", stripes: "gained stripes", swap: "swapped its colours",
    extra: "gained a twin",
  };
  return `The ${objectKind} ${names[kind] || "changed"}`;
}

// The twin picture: same objects, with each difference applied.
export function twinObjects(scene) {
  const byId = new Map(scene.differences.map((d) => [d.objectId, d]));
  const out = [];
  for (const obj of scene.objects) {
    const diff = byId.get(obj.id);
    if (!diff) { out.push(obj); continue; }
    const copy = { ...obj };
    if (diff.kind === "vanish") continue;
    if (diff.kind === "recolor") copy.color = NEAR[obj.color] || "#ef476f";
    if (diff.kind === "shrink") copy.s = obj.s * 0.58;
    if (diff.kind === "grow") copy.s = obj.s * 1.42;
    if (diff.kind === "flip") copy.flip = -obj.flip;
    if (diff.kind === "stripes") copy.stripes = true;
    if (diff.kind === "swap") { copy.color = obj.color2; copy.color2 = obj.color; }
    out.push(copy);
    if (diff.kind === "extra") {
      out.push({ ...obj, id: obj.id + 1000, x: obj.x + obj.s * 0.92, y: obj.y + obj.s * 0.34, s: obj.s * 0.62 });
    }
  }
  return out;
}
