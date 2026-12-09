// The hard-coded research pipeline. It turns a prompt into search queries,
// calls free, key-less open APIs from the browser, extracts colour, and
// assembles a CMF board model the layouts can render.

import { MATERIALS, MOODS, COLOR_WORDS, STOPWORDS, TREND_COLORS, FINISHES } from './lexicon.js';
import { hexToRgb, hslToRgb, kmeans, samplePixels, pickPalette, describeSwatch, rgbToHsl, deltaE } from './color.js';

// ---------------------------------------------------------------- analysis

export function analyzePrompt(prompt) {
  const text = prompt.toLowerCase().replace(/[^a-z0-9\s\-]/g, ' ');
  const tokens = text.split(/\s+/).filter(Boolean);
  const has = (w) => (w.includes(' ') ? text.includes(w) : tokens.includes(w));

  const moods = MOODS.filter((m) => m.words.some(has));
  const colors = Object.keys(COLOR_WORDS).filter(has);
  const content = tokens.filter((t) => !STOPWORDS.has(t) && t.length > 2 && !/^\d+$/.test(t) || /^(\d0s|y2k)$/.test(t));

  const moodWords = new Set(moods.flatMap((m) => m.words));
  const nouns = content.filter((t) => !moodWords.has(t) && !COLOR_WORDS[t]);
  // Score materials by keyword hits (subject nouns count most); moods add a smaller vote.
  const scored = MATERIALS.map((m) => {
    let s = 0;
    for (const k of m.keywords) if (has(k)) s += nouns.includes(k) ? 3 : 2;
    if (has(m.name.toLowerCase().split(' ')[0])) s += 3;
    for (const mood of moods) for (const w of mood.words) if (m.keywords.includes(w)) s += 1;
    return { m, s };
  });
  scored.sort((a, b) => b.s - a.s);
  let mats = scored.filter((x) => x.s > 0).map((x) => x.m);
  // Balance families so the board shows contrast (e.g. not four metals).
  const picked = [];
  const famCount = {};
  for (const m of mats) {
    if ((famCount[m.family] || 0) >= 2) continue;
    picked.push(m); famCount[m.family] = (famCount[m.family] || 0) + 1;
    if (picked.length === 4) break;
  }
  const defaults = ['pcabs', 'anodized-aluminum', 'oak', 'glass', 'felt', 'ceramic'];
  for (const id of defaults) {
    if (picked.length >= 4) break;
    const m = MATERIALS.find((x) => x.id === id);
    if (!picked.includes(m) && (famCount[m.family] || 0) < 2) { picked.push(m); famCount[m.family] = (famCount[m.family] || 0) + 1; }
  }

  // Core query: the most specific content words, colour/mood words last.
  const descriptors = content.filter((t) => moodWords.has(t) || COLOR_WORDS[t]);
  const core = [...nouns.slice(0, 3), ...descriptors.slice(0, 1)].join(' ') || content.slice(0, 3).join(' ') || prompt;
  const subject = nouns.slice(0, 2).join(' ') || content[0] || prompt;
  const vibe = [...descriptors.slice(0, 2)].join(' ') || moods.map((m) => m.words[0]).slice(0, 2).join(' ') || subject;

  const finishKey = moods[0]?.finish || 'matte';
  return { prompt, tokens, content, moods, colors, materials: picked, core, subject, vibe, finishKey };
}

// ---------------------------------------------------------------- sources

const TIMEOUT = 12000;
async function getJSON(url) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) throw new Error(`${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

// Openverse: openly licensed photos from Flickr, Wikimedia, museums and more.
async function openverse(q, { n = 12, category } = {}) {
  const p = new URLSearchParams({ q, page_size: String(n), mature: 'false' });
  if (category) p.set('category', category);
  const j = await getJSON(`https://api.openverse.org/v1/images/?${p}`);
  return (j.results || []).map((r) => ({
    id: 'ov-' + r.id,
    title: r.title || 'Untitled',
    thumb: r.thumbnail || `https://api.openverse.org/v1/images/${r.id}/thumb/`,
    full: r.url,
    link: r.foreign_landing_url,
    creator: r.creator || 'Unknown',
    license: `${(r.license || '').toUpperCase()} ${r.license_version || ''}`.trim(),
    source: `Openverse · ${r.provider || r.source || ''}`,
  }));
}

// Art Institute of Chicago: public-domain artworks with dominant colour data.
async function artic(q, { n = 12 } = {}) {
  const p = new URLSearchParams({ q, limit: String(n), fields: 'id,title,image_id,artist_title,date_display,color,is_public_domain,medium_display' });
  const j = await getJSON(`https://api.artic.edu/api/v1/artworks/search?${p}`);
  const iiif = j.config?.iiif_url || 'https://www.artic.edu/iiif/2';
  // Prefer public-domain works; keep others only if there are too few.
  let rows = (j.data || []).filter((d) => d.image_id);
  const pd = rows.filter((d) => d.is_public_domain);
  if (pd.length >= 3) rows = pd;
  return rows.map((d) => ({
    id: 'aic-' + d.id,
    title: d.title,
    thumb: `${iiif}/${d.image_id}/full/400,/0/default.jpg`,
    full: `${iiif}/${d.image_id}/full/843,/0/default.jpg`,
    link: `https://www.artic.edu/artworks/${d.id}`,
    creator: d.artist_title || 'Unknown',
    meta: [d.date_display, d.medium_display].filter(Boolean).join(' · '),
    license: d.is_public_domain ? 'CC0 (public domain)' : 'In copyright: reference only',
    source: 'Art Institute of Chicago',
    color: d.color ? hslToRgb(d.color.h, d.color.s, d.color.l) : null,
  }));
}

// Cleveland Museum of Art: open-access objects (design, ceramics, metalwork…).
async function cleveland(q, { n = 12 } = {}) {
  const p = new URLSearchParams({ q, has_image: '1', limit: String(n), cc0: '1' });
  const j = await getJSON(`https://openaccess-api.clevelandart.org/api/artworks/?${p}`);
  return (j.data || []).filter((d) => d.images?.web?.url).map((d) => ({
    id: 'cma-' + d.id,
    title: d.title,
    thumb: d.images.web.url,
    full: d.images.web.url,
    link: d.url,
    creator: d.creators?.[0]?.description?.split('(')[0]?.trim() || d.culture?.[0] || 'Unknown',
    meta: [d.creation_date, d.technique].filter(Boolean).join(' · '),
    license: 'CC0',
    source: 'Cleveland Museum of Art',
    type: d.type,
  }));
}

// Wikimedia Commons: good for real material and texture photography.
async function commons(q, { n = 6 } = {}) {
  const p = new URLSearchParams({
    action: 'query', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: String(n),
    prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '480', format: 'json', origin: '*',
  });
  const j = await getJSON(`https://commons.wikimedia.org/w/api.php?${p}`);
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  return pages.filter((pg) => pg.imageinfo?.[0]?.thumburl).map((pg) => {
    const ii = pg.imageinfo[0];
    const md = ii.extmetadata || {};
    const strip = (s) => (s || '').replace(/<[^>]+>/g, '').trim();
    return {
      id: 'wm-' + pg.pageid,
      title: pg.title.replace(/^File:/, '').replace(/\.[a-z]+$/i, ''),
      thumb: ii.thumburl,
      full: ii.url,
      link: ii.descriptionurl,
      creator: strip(md.Artist?.value) || 'Wikimedia contributor',
      license: strip(md.LicenseShortName?.value) || 'See source',
      source: 'Wikimedia Commons',
    };
  });
}

// Try a list of queries in order until one returns enough results.
async function firstGood(fn, queries, opts = {}, min = 3) {
  let best = [];
  for (const q of queries.filter(Boolean)) {
    try {
      const r = await fn(q, opts);
      if (r.length >= min) return r;
      if (r.length > best.length) best = r;
    } catch (e) { /* try next */ }
  }
  return best;
}

// ---------------------------------------------------------------- pipeline

export async function research(prompt, { trend = true, onStep = () => {} } = {}) {
  const a = analyzePrompt(prompt);
  const uniq = (arr) => [...new Set(arr.filter(Boolean).map((s) => s.trim()).filter(Boolean))];
  const seen = new Set();
  const dedupe = (items, max) => items.filter((i) => (seen.has(i.thumb) ? false : (seen.add(i.thumb), true))).slice(0, max);

  onStep('Searching inspirational products');
  const productsP = firstGood(openverse, uniq([`${a.core} product design`, `${a.subject} design`, `${a.subject} product`, `${a.vibe} industrial design`, 'industrial design product']), { n: 16, category: 'photograph' });
  onStep('Searching mood imagery');
  const moodP = firstGood(openverse, uniq([`${a.vibe} ${a.subject}`, a.core, `${a.vibe} interior`, `${a.vibe} still life`]), { n: 12, category: 'photograph' });
  onStep('Searching fashion references');
  const fashionP = firstGood(openverse, uniq([`${a.vibe} fashion`, `${a.colors[0] || ''} fashion ${a.vibe}`, `${a.subject} fashion`, 'fashion runway', 'fashion textile']), { n: 12 });
  onStep('Searching art collections');
  const artP = firstGood(artic, uniq([a.core, a.vibe, a.subject, a.colors.join(' '), 'abstract']), { n: 14 });
  onStep('Searching design objects');
  const objectsP = firstGood(cleveland, uniq([a.core, `${a.subject}`, a.materials[0]?.name.split(' ').slice(-1)[0], a.vibe, 'vessel']), { n: 14 });
  onStep('Searching material samples');
  const materialP = Promise.all(a.materials.map((m) => firstGood(commons, [m.texture, m.name], { n: 4 }, 1).catch(() => [])));

  const [products, mood, fashion, art, objects, materialImgs] = await Promise.all([productsP, moodP, fashionP, artP, objectsP, materialP]);

  const board = {
    prompt, analysis: a, createdAt: new Date().toISOString(),
    hero: dedupe(mood.length ? mood : products, 5),
    products: dedupe(products, 8),
    fashion: dedupe(fashion, 6),
    art: dedupe(art, 6),
    objects: dedupe(objects, 6),
  };

  onStep('Extracting colour from imagery');
  const candidates = [];
  const sampleFrom = [...board.hero.slice(0, 3), ...board.products.slice(0, 4), ...board.fashion.slice(0, 3), ...board.art.slice(0, 3), ...board.objects.slice(0, 2)];
  const results = await Promise.allSettled(sampleFrom.map((i) => samplePixels(i.thumb)));
  results.forEach((r, idx) => {
    if (r.status !== 'fulfilled' || !r.value.length) return;
    const w = idx < 3 ? 1.3 : 1;
    for (const c of kmeans(r.value, 5)) candidates.push({ rgb: c.rgb, score: c.weight * w * chromaBoost(c.rgb), from: 'image' });
  });
  for (const it of board.art) if (it.color) candidates.push({ rgb: it.color, score: 0.5, from: 'art' });
  for (const m of a.moods) m.hints.forEach((h, i) => candidates.push({ rgb: hexToRgb(h), score: 0.9 - i * 0.08, from: 'mood' }));
  for (const c of a.colors) candidates.push({ rgb: hexToRgb(COLOR_WORDS[c]), score: 3, from: 'prompt' });
  if (trend) candidates.push({ rgb: hexToRgb(TREND_COLORS[0].hex), score: 2.2, from: 'trend' });
  if (candidates.length < 6) ['#F0EEE9', '#C9A877', '#5E6670', '#2E2D2B', '#85CED1', '#C46B4E'].forEach((h) => candidates.push({ rgb: hexToRgb(h), score: 0.3, from: 'default' }));

  board.candidates = candidates.map((c) => ({ ...c, rgb: c.rgb.map(Math.round) }));
  board.palette = buildPalette(board.candidates);
  board.materials = a.materials.map((m, i) => buildMaterial(m, materialImgs[i] || [], a, i));
  board.spec = buildSpec(board);
  board.credits = [...board.hero, ...board.products, ...board.fashion, ...board.art, ...board.objects, ...board.materials.map((m) => m.image).filter(Boolean)];
  board.trend = TREND_COLORS;
  board.title = titleFrom(a);
  return board;
}

function chromaBoost(rgb) {
  const [, s, l] = rgbToHsl(rgb);
  // Mid-saturation, mid-light colours are the most useful CMF candidates.
  return 0.6 + (s / 100) * 0.6 + (l > 12 && l < 92 ? 0.3 : 0);
}

const ROLES = ['Base', 'Secondary', 'Accent', 'Anchor', 'Detail', 'Highlight'];
export function buildPalette(candidates, { jitter = 0 } = {}) {
  const pool = candidates.map((c) => ({ ...c, score: c.score * (1 + (Math.random() - 0.5) * jitter) }));
  let chosen = pickPalette(pool, 6);
  // Guarantee one light and one dark value for a usable CMF story.
  const L = (c) => rgbToHsl(c.rgb)[2];
  if (!chosen.some((c) => L(c) > 80)) chosen[chosen.length - 1] = { rgb: hexToRgb('#F0EEE9'), from: 'trend', score: 0 };
  if (!chosen.some((c) => L(c) < 25)) chosen[chosen.length - 2] = { rgb: hexToRgb('#2A2725'), from: 'default', score: 0 };
  // Order by role: lightest = base, then by saturation for the accent.
  const sat = (c) => rgbToHsl(c.rgb)[1];
  const base = [...chosen].sort((a, b) => L(b) - L(a))[0];
  const anchor = [...chosen].filter((c) => c !== base).sort((a, b) => L(a) - L(b))[0];
  const rest = chosen.filter((c) => c !== base && c !== anchor);
  const accent = [...rest].sort((a, b) => sat(b) * (L(b) > 20 ? 1 : 0.3) - sat(a) * (L(a) > 20 ? 1 : 0.3))[0];
  const others = rest.filter((c) => c !== accent);
  const ordered = [base, others[0], accent, anchor, others[1], others[2]].filter(Boolean);
  const ratios = [52, 24, 8, 10, 4, 2];
  return ordered.map((c, i) => ({
    ...describeSwatch(c.rgb),
    code: `C${String(i + 1).padStart(2, '0')}`,
    role: ROLES[i],
    ratio: ratios[i],
    from: c.from,
    trend: TREND_COLORS.find((t) => deltaE(hexToRgb(t.hex), c.rgb) < 6) || null,
  }));
}

function buildMaterial(m, imgs, a, i) {
  // First finish from the material; bias toward the mood's finish when the material supports it.
  const pref = m.finishes.includes(a.finishKey) ? a.finishKey : m.finishes[i % m.finishes.length];
  const finish = FINISHES[pref];
  return {
    code: `M${String(i + 1).padStart(2, '0')}`,
    fcode: `F${String(i + 1).padStart(2, '0')}`,
    ...m,
    finish: { key: pref, ...finish },
    altFinishes: m.finishes.filter((f) => f !== pref).map((f) => FINISHES[f].label),
    image: imgs[0] || null,
    images: imgs,
  };
}

const PARTS = ['Primary housing', 'Secondary panel', 'Touchpoints / controls', 'Accent detail', 'Base / trim'];
export function buildSpec(board) {
  const p = board.palette, m = board.materials;
  const pairs = [[0, 0], [1, 1], [2, 2 % m.length], [3, 3 % m.length], [4 % p.length, 0]];
  return PARTS.map((part, i) => {
    const [ci, mi] = pairs[i];
    const c = p[ci] || p[0], mat = m[mi] || m[0];
    return { part, color: c, material: mat, finish: mat.finish, process: mat.process };
  });
}

function titleFrom(a) {
  const words = (a.subject || a.core).split(' ').slice(0, 3).map((w) => w[0].toUpperCase() + w.slice(1));
  const mood = a.moods[0]?.words[0];
  return [mood ? mood[0].toUpperCase() + mood.slice(1) : null, ...words].filter(Boolean).join(' ');
}
