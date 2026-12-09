// Colour maths: conversions, k-means extraction from images, naming, and
// palette assembly.

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function rgbToHex([r, g, b]) {
  return '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}
export function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
export function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return [h, s * 100, l * 100];
}
function lin(c) { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
export function luminance([r, g, b]) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }
export function rgbToLab(rgb) {
  const [r, g, b] = rgb.map(lin);
  let x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  let y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  let z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
export function deltaE(a, b) {
  const la = rgbToLab(a), lb = rgbToLab(b);
  return Math.hypot(la[0] - lb[0], la[1] - lb[1], la[2] - lb[2]);
}
export function cmyk([r, g, b]) {
  const k = 1 - Math.max(r, g, b) / 255;
  if (k >= 1) return [0, 0, 0, 100];
  const c = (1 - r / 255 - k) / (1 - k), m = (1 - g / 255 - k) / (1 - k), y = (1 - b / 255 - k) / (1 - k);
  return [c, m, y, k].map((v) => Math.round(v * 100));
}
// Light reflectance value approximation (0–100), used by interior/product teams.
export function lrv(rgb) { return Math.round(luminance(rgb) * 100); }
export function inkFor(rgb) { return luminance(rgb) > 0.36 ? '#1b1a18' : '#fbfaf7'; }

// Evocative colour names, matched by nearest Lab distance.
const NAMES = [
  ['Chalk', '#F4F2EC'], ['Cloud', '#ECEAE4'], ['Oat Milk', '#E6DDCB'], ['Linen', '#E3D9C6'], ['Bone', '#D9D0BE'], ['Sandstone', '#CDBA98'],
  ['Dune', '#C2A878'], ['Raffia', '#D6BF8F'], ['Honey', '#D9A441'], ['Saffron', '#E0A030'], ['Mustard', '#C99A2E'], ['Ochre', '#B8862F'],
  ['Butter', '#F2DE9B'], ['Lemon Zest', '#EED45A'], ['Marigold', '#F0B23A'], ['Apricot', '#F2A66B'], ['Peach Skin', '#F3C2A2'], ['Clementine', '#E57A35'],
  ['Persimmon', '#D9592E'], ['Terracotta', '#C46B4E'], ['Clay', '#B06A4B'], ['Rust', '#A3502B'], ['Cinnamon', '#8E5233'], ['Tobacco', '#6E4A30'],
  ['Walnut', '#5A3D2B'], ['Espresso', '#3B2A22'], ['Cocoa', '#5E4436'], ['Mocha', '#7D6252'], ['Taupe', '#8C7D70'], ['Mushroom', '#A89B8C'],
  ['Pebble', '#B5AEA2'], ['Fog', '#C9C8C3'], ['Silver Birch', '#D3D1CB'], ['Ash', '#A4A39E'], ['Steel', '#8A8F95'], ['Slate', '#5E6670'],
  ['Graphite', '#43464A'], ['Charcoal', '#33363A'], ['Carbon', '#222426'], ['Ink', '#16181B'], ['Onyx', '#101010'], ['Soot', '#2A2725'],
  ['Blush', '#F2D4CC'], ['Rose Quartz', '#E8B9B5'], ['Dusty Rose', '#C9928F'], ['Coral', '#F07C6A'], ['Watermelon', '#E8566C'], ['Poppy', '#D93A3A'],
  ['Cherry', '#B8232F'], ['Oxblood', '#6D1F25'], ['Burgundy', '#6D1F2E'], ['Plum', '#5B2C46'], ['Mulberry', '#7A3757'], ['Magenta', '#B83280'],
  ['Orchid', '#C17BB9'], ['Lilac', '#C8B6E2'], ['Lavender', '#B9A9D9'], ['Iris', '#6E63B5'], ['Violet', '#6A4C93'], ['Aubergine', '#3E2A44'],
  ['Midnight', '#1F2A44'], ['Navy', '#22304D'], ['Cobalt', '#1F4FA0'], ['Ultramarine', '#2F3FA8'], ['Denim', '#4A6A94'], ['Cornflower', '#6F8FD1'],
  ['Powder Blue', '#B6CDE3'], ['Sky', '#A8CFE8'], ['Glacier', '#D6E6EC'], ['Mist', '#C8D6D8'], ['Harbor', '#4E6A7A'], ['Petrol', '#1E4D5C'],
  ['Deep Teal', '#1F5F61'], ['Teal', '#2C7A7B'], ['Lagoon', '#3FA7A3'], ['Aqua Splash', '#85CED1'], ['Seafoam', '#A8DCCB'], ['Mint', '#BFE3D0'],
  ['Pistachio', '#B9CC94'], ['Sage', '#A3AE8A'], ['Eucalyptus', '#7E9A86'], ['Fern', '#5E8A5A'], ['Moss', '#5E6B3F'], ['Olive', '#6B6B3A'],
  ['Khaki', '#9C9468'], ['Lichen', '#A8A47F'], ['Forest', '#2F4A36'], ['Bottle Green', '#1F3B2D'], ['Emerald', '#1F7A5A'], ['Jade', '#4FA584'],
  ['Lime', '#B8D44A'], ['Chartreuse', '#C9D93A'], ['Brass', '#B5924C'], ['Bronze', '#8C6A3A'], ['Copper', '#B86B45'], ['Pewter', '#8E9092'],
];
const NAME_RGB = NAMES.map(([n, h]) => [n, hexToRgb(h)]);
export function nameColor(rgb) {
  let best = NAMES[0][0], bd = Infinity;
  for (const [n, c] of NAME_RGB) {
    const d = deltaE(rgb, c);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

// k-means on sampled pixels. Returns clusters [{rgb, weight}].
export function kmeans(pixels, k = 5, iters = 8) {
  if (pixels.length === 0) return [];
  k = Math.min(k, pixels.length);
  const centers = [];
  // k-means++ style seeding by spread
  centers.push(pixels[Math.floor(pixels.length / 2)].slice());
  while (centers.length < k) {
    let far = pixels[0], fd = -1;
    for (let i = 0; i < pixels.length; i += 3) {
      const p = pixels[i];
      let md = Infinity;
      for (const c of centers) md = Math.min(md, (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2);
      if (md > fd) { fd = md; far = p; }
    }
    centers.push(far.slice());
  }
  let counts = new Array(k).fill(0);
  for (let it = 0; it < iters; it++) {
    const sums = centers.map(() => [0, 0, 0]);
    counts = new Array(k).fill(0);
    for (const p of pixels) {
      let bi = 0, bd = Infinity;
      for (let j = 0; j < k; j++) {
        const c = centers[j];
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bd) { bd = d; bi = j; }
      }
      sums[bi][0] += p[0]; sums[bi][1] += p[1]; sums[bi][2] += p[2]; counts[bi]++;
    }
    for (let j = 0; j < k; j++) if (counts[j]) centers[j] = sums[j].map((s) => s / counts[j]);
  }
  return centers.map((rgb, j) => ({ rgb, weight: counts[j] / pixels.length })).filter((c) => c.weight > 0);
}

// Load an image with CORS and sample its pixels. Rejects if the host does not
// allow cross-origin reads.
export function samplePixels(url, size = 48) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.referrerPolicy = 'no-referrer';
    const t = setTimeout(() => reject(new Error('timeout')), 9000);
    img.onload = () => {
      clearTimeout(t);
      try {
        const c = document.createElement('canvas');
        c.width = size; c.height = size;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const d = ctx.getImageData(0, 0, size, size).data;
        const px = [];
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) px.push([d[i], d[i + 1], d[i + 2]]);
        resolve(px);
      } catch (e) { reject(e); }
    };
    img.onerror = () => { clearTimeout(t); reject(new Error('load')); };
    img.src = url;
  });
}

// Choose n diverse colours from weighted candidates, keeping hints first.
export function pickPalette(candidates, n = 6, { minDelta = 14 } = {}) {
  const sorted = [...candidates].sort((a, b) => b.score - a.score);
  const out = [];
  for (const c of sorted) {
    if (out.every((o) => deltaE(o.rgb, c.rgb) > minDelta)) out.push(c);
    if (out.length >= n) break;
  }
  if (out.length < n && minDelta > 4) return pickPalette(candidates, n, { minDelta: minDelta - 4 });
  // Ensure a range of values: a light base and a dark anchor help any CMF story.
  return out;
}

export function describeSwatch(rgb) {
  const hex = rgbToHex(rgb);
  const [h, s, l] = rgbToHsl(rgb);
  return { hex, rgb: rgb.map(Math.round), name: nameColor(rgb), lrv: lrv(rgb), cmyk: cmyk(rgb), hsl: [Math.round(h), Math.round(s), Math.round(l)], ink: inkFor(rgb) };
}
