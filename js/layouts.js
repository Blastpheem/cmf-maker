// Board layouts. Each returns an HTML string for the board canvas.
// They share building blocks that follow common CMF board conventions:
// a title block, a coded colour palette with proportions, material and
// finish callouts, inspiration imagery grouped by source, and a spec table.

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function img(item, cls = '', label = '') {
  if (!item) return `<div class="tile empty ${cls}"><span>No image found</span></div>`;
  return `<figure class="tile ${cls}" data-credit="${esc(item.id)}">
    <img src="${esc(item.thumb)}" alt="${esc(item.title)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('figure').classList.add('broken')">
    ${label ? `<figcaption><b>${esc(label)}</b><span>${esc(item.title).slice(0, 60)}</span></figcaption>` : ''}
  </figure>`;
}

function titleBlock(b, { compact = false } = {}) {
  const a = b.analysis;
  const date = new Date(b.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  const tags = [...a.moods.map((m) => m.id), ...a.colors, ...a.materials.map((m) => m.family.toLowerCase())];
  return `<header class="titleblock ${compact ? 'compact' : ''}">
    <div class="eyebrow">CMF Board <span>·</span> ${esc(date)}</div>
    <h1 contenteditable="true" spellcheck="false">${esc(b.title)}</h1>
    <p class="brief">“${esc(b.prompt)}”</p>
    <div class="tags">${[...new Set(tags)].slice(0, 7).map((t) => `<span>${esc(t)}</span>`).join('')}</div>
  </header>`;
}

function chip(s, { size = 'md', meta = true } = {}) {
  return `<div class="chip chip-${size}" style="--c:${s.hex};--ink:${s.ink}" data-hex="${s.hex}" title="Click to copy ${s.hex}">
    <div class="chip-color">
      <span class="chip-code">${s.code}</span>
      ${s.trend ? `<span class="chip-trend">${esc(s.trend.code)}</span>` : ''}
    </div>
    ${meta ? `<div class="chip-meta">
      <b>${esc(s.name)}</b>
      <span class="mono">${s.hex}</span>
      <span class="mono dim">RGB ${s.rgb.join(' ')}</span>
      <span class="mono dim">LRV ${s.lrv} · ${s.role} ${s.ratio}%</span>
    </div>` : ''}
  </div>`;
}

function ratioBar(p) {
  return `<div class="ratio">${p.map((s) => `<i style="flex:${s.ratio};background:${s.hex}" title="${s.code} ${s.role} ${s.ratio}%"></i>`).join('')}</div>`;
}

function material(m, { size = 'md', tint } = {}) {
  const bg = m.image ? `<img src="${esc(m.image.thumb)}" alt="${esc(m.name)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : '';
  return `<div class="mat mat-${size}">
    <div class="mat-swatch" style="background:${m.css}">${bg}${tint ? `<i class="mat-tint" style="background:${tint}"></i>` : ''}<span class="mat-code">${m.code}</span></div>
    <div class="mat-meta">
      <b>${esc(m.name)}</b>
      <span class="dim">${esc(m.family)} · ${esc(m.process)}</span>
      <span class="finish"><em>${m.fcode}</em> ${esc(m.finish.label)}</span>
      <span class="mono dim">${esc(m.finish.gloss)} · ${esc(m.finish.touch)}</span>
    </div>
  </div>`;
}

function specTable(b) {
  return `<table class="spec">
    <thead><tr><th>#</th><th>Part</th><th>Colour</th><th>Material</th><th>Finish</th><th>Process</th></tr></thead>
    <tbody>${b.spec.map((r, i) => `<tr>
      <td class="mono">${i + 1}</td><td>${esc(r.part)}</td>
      <td><i class="dot" style="background:${r.color.hex}"></i>${r.color.code} ${esc(r.color.name)}</td>
      <td>${r.material.code} ${esc(r.material.name)}</td>
      <td>${r.material.fcode} ${esc(r.finish.label)}</td>
      <td class="dim">${esc(r.process)}</td></tr>`).join('')}</tbody>
  </table>`;
}

function trendCard(b) {
  const t = b.trend[0];
  return `<div class="trend" style="--c:${t.hex}">
    <i></i><div><span class="eyebrow">Trend signal</span><b>${esc(t.name)}</b><span class="mono">${esc(t.code)} · ${t.hex}</span><p>${esc(t.note)}</p></div>
  </div>`;
}

function callouts(b) {
  // Numbered dots placed over the hero image, keyed to the spec table.
  const spots = [[28, 36], [64, 28], [46, 62], [74, 70], [20, 78]];
  return b.spec.map((r, i) => `<span class="callout" style="left:${spots[i][0]}%;top:${spots[i][1]}%;--c:${r.color.hex}">${i + 1}</span>`).join('');
}

function section(label, body, cls = '') {
  return `<section class="sec ${cls}"><h3 class="sec-label">${esc(label)}</h3>${body}</section>`;
}

// ------------------------------------------------------------- Editorial
export function editorial(b) {
  return `<div class="board l-editorial">
    <div class="e-left">
      <div class="e-title">${titleBlock(b)}${ratioBar(b.palette)}</div>
      ${section('Colour', `<div class="e-palette">${b.palette.map((s) => chip(s)).join('')}</div>`, 'e-col')}
      <div class="e-trend">${trendCard(b)}</div>
    </div>
    <div class="e-hero">${img(b.hero[0] || b.products[0], 'fill', 'Mood')}</div>
    <div class="e-moods">${img(b.hero[1] || b.products[1], 'fill')}${img(b.hero[2] || b.art[0], 'fill')}</div>
    ${section('Material & finish', `<div class="e-mats">${b.materials.map((m, i) => material(m, { tint: null })).join('')}</div>`, 'e-mat')}
    ${section('Products', `<div class="grid g4">${b.products.slice(0, 4).map((x) => img(x, 'sq')).join('')}</div>`, 'e-prod')}
    ${section('Fashion', `<div class="grid g2">${b.fashion.slice(0, 2).map((x) => img(x, 'tall')).join('')}</div>`, 'e-fash')}
    ${section('Art & objects', `<div class="grid g2">${[b.art[0], b.objects[0], b.art[1], b.objects[1]].filter(Boolean).slice(0, 4).map((x) => img(x, 'sq')).join('')}</div>`, 'e-art')}
  </div>`;
}

// ------------------------------------------------------------- Swatch wall
export function swatchWall(b) {
  return `<div class="board l-wall">
    <div class="w-top">
      ${titleBlock(b, { compact: true })}
      <div class="w-strip">${[b.hero[0], b.products[0], b.fashion[0], b.art[0], b.objects[0]].map((x) => img(x, 'fill')).join('')}</div>
    </div>
    <div class="w-chips">${b.palette.map((s, i) => `<div class="w-col">
      ${chip(s, { size: 'xl' })}
      ${b.materials[i] ? `<div class="w-mat">${material(b.materials[i], { size: 'sm' })}</div>` : ''}
    </div>`).join('')}</div>
    <div class="w-foot">${ratioBar(b.palette)}${trendCard(b)}</div>
  </div>`;
}

// ------------------------------------------------------------- Collage
export function collage(b) {
  const pool = [
    ...b.hero.map((x) => ['Mood', x]), ...b.products.slice(0, 5).map((x) => ['Product', x]),
    ...b.fashion.slice(0, 4).map((x) => ['Fashion', x]), ...b.art.slice(0, 3).map((x) => ['Art', x]), ...b.objects.slice(0, 3).map((x) => ['Object', x]),
  ];
  // Interleave swatches and materials through the imagery.
  const cards = [];
  let si = 0, mi = 0;
  pool.forEach(([label, x], i) => {
    cards.push(img(x, 'c-img', label));
    if (i % 3 === 1 && si < b.palette.length) cards.push(chip(b.palette[si++], { size: 'card' }));
    if (i % 4 === 2 && mi < b.materials.length) cards.push(`<div class="c-matcard">${material(b.materials[mi++], { size: 'sm' })}</div>`);
  });
  while (si < b.palette.length) cards.push(chip(b.palette[si++], { size: 'card' }));
  while (mi < b.materials.length) cards.push(`<div class="c-matcard">${material(b.materials[mi++], { size: 'sm' })}</div>`);
  return `<div class="board l-collage">
    <div class="c-head">${titleBlock(b, { compact: true })}<div class="c-pal">${ratioBar(b.palette)}</div></div>
    <div class="c-masonry">${cards.join('')}</div>
  </div>`;
}

// ------------------------------------------------------------- Spec sheet
export function specSheet(b) {
  return `<div class="board l-spec">
    <div class="s-bar"><span>CMF SPECIFICATION</span><span class="mono">REV A · ${new Date(b.createdAt).toISOString().slice(0, 10)}</span></div>
    <div class="s-left">${titleBlock(b, { compact: true })}<div><h3 class="sec-label">Part breakdown</h3>${specTable(b)}</div></div>
    <div class="s-hero">${img(b.products[0] || b.hero[0], 'fill')}${callouts(b)}</div>
    ${section('Colour standards', `<div class="s-chips">${b.palette.map((s) => chip(s, { size: 'sm' })).join('')}</div>`, 's-col')}
    ${section('Materials & finishes', `<div class="s-mats">${b.materials.map((m) => material(m, { size: 'sm' })).join('')}</div>`, 's-mat')}
    ${section('References', `<div class="grid g6">${[...b.products.slice(1, 3), b.fashion[0], b.art[0], b.objects[0], b.hero[1]].filter(Boolean).map((x) => img(x, 'sq')).join('')}</div>`, 's-ref')}
    <div class="s-notes">
      <h3 class="sec-label">Notes</h3>
      <ol>
        <li>Colour values are digital targets. Confirm against physical standards (Pantone, RAL or NCS) and approve master chips before tooling.</li>
        <li>Gloss measured at 60°. Texture references are examples; specify the supplier's equivalent on the part drawing.</li>
        <li>Validate finish durability (abrasion, UV, chemical) for each touchpoint.</li>
      </ol>
      ${trendCard(b)}
    </div>
  </div>`;
}

export const LAYOUTS = {
  editorial: { name: 'Editorial', render: editorial },
  wall: { name: 'Swatch wall', render: swatchWall },
  collage: { name: 'Moodboard', render: collage },
  spec: { name: 'Spec sheet', render: specSheet },
};

export function creditsHTML(b) {
  const seen = new Set();
  return b.credits.filter((c) => c && !seen.has(c.id) && seen.add(c.id)).map((c) =>
    `<li><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.title).slice(0, 80)}</a> <span>by ${esc(c.creator).slice(0, 60)} · ${esc(c.license)} · ${esc(c.source)}</span></li>`).join('');
}
