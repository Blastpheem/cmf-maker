import { research, buildPalette, buildSpec } from './pipeline.js';
import { LAYOUTS, creditsHTML } from './layouts.js';

const $ = (s, r = document) => r.querySelector(s);
const state = { board: null, layout: 'editorial' };

const EXAMPLES = [
  'Warm Scandinavian kitchen appliance, calm and tactile',
  'Rugged outdoor speaker, gorpcore, olive and orange',
  'Luxury hotel bathroom accessories, marble and brass',
  'Playful kids headphones, pastel and soft',
  'Coastal summer fragrance packaging with aqua',
  'Dark moody smart home hub, stealth tech',
  'Retro 70s turntable, walnut and mustard',
  'Sustainable office chair, recycled and earthy',
];

// ------------------------------------------------------------------ setup
function init() {
  $('#examples').innerHTML = EXAMPLES.map((e) => `<button type="button" class="ex">${e}</button>`).join('');
  $('#examples').addEventListener('click', (e) => {
    const b = e.target.closest('.ex');
    if (b) { $('#prompt').value = b.textContent; generate(); }
  });
  $('#form').addEventListener('submit', (e) => { e.preventDefault(); generate(); });
  $('#prompt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey || !e.shiftKey)) { e.preventDefault(); generate(); } });

  $('#layouts').innerHTML = Object.entries(LAYOUTS).map(([k, v]) => `<button type="button" data-layout="${k}">${v.name}</button>`).join('');
  $('#layouts').addEventListener('click', (e) => {
    const b = e.target.closest('[data-layout]');
    if (b) { state.layout = b.dataset.layout; render(); syncURL(); }
  });
  $('#shuffle').addEventListener('click', shufflePalette);
  $('#print').addEventListener('click', () => window.print());
  $('#json').addEventListener('click', downloadSpec);
  $('#share').addEventListener('click', share);
  $('#new').addEventListener('click', () => { $('#prompt').focus(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

  $('#stage').addEventListener('click', onBoardClick);
  $('#lightbox').addEventListener('click', (e) => { if (e.target === e.currentTarget || e.target.closest('.lb-close')) closeLightbox(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
  window.addEventListener('resize', fit);
  renderHistory();

  const params = new URLSearchParams(location.search);
  if (params.get('layout') && LAYOUTS[params.get('layout')]) state.layout = params.get('layout');
  if (params.get('q')) { $('#prompt').value = params.get('q'); generate(); }
}

// ------------------------------------------------------------------ generate
async function generate() {
  const prompt = $('#prompt').value.trim();
  if (!prompt) { $('#prompt').focus(); return; }
  document.body.classList.add('busy');
  $('#go').disabled = true;
  const steps = $('#steps');
  steps.innerHTML = '';
  steps.hidden = false;
  const seen = [];
  const onStep = (s) => {
    seen.push(s);
    steps.innerHTML = seen.map((t, i) => `<li class="${i < seen.length - 1 ? 'done' : 'now'}">${t}</li>`).join('');
  };
  try {
    const board = await research(prompt, { trend: $('#trend').checked, onStep });
    const imgs = board.products.length + board.hero.length + board.fashion.length + board.art.length + board.objects.length;
    if (!imgs) throw new Error('The image sources returned nothing. Check your connection or try a broader prompt.');
    state.board = board;
    saveHistory(prompt);
    render();
    syncURL();
    $('#workspace').hidden = false;
    $('#workspace').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (e) {
    toast(e.message || 'Something went wrong while searching.');
  } finally {
    document.body.classList.remove('busy');
    $('#go').disabled = false;
    steps.hidden = true;
  }
}

function render() {
  const b = state.board;
  if (!b) return;
  $('#stage').innerHTML = LAYOUTS[state.layout].render(b);
  document.querySelectorAll('#layouts button').forEach((x) => x.classList.toggle('on', x.dataset.layout === state.layout));
  $('#credits').innerHTML = creditsHTML(b);
  $('#creditCount').textContent = $('#credits').children.length;
  requestAnimationFrame(fit);
  // Re-fit when images change the board height.
  $('#stage').querySelectorAll('img').forEach((i) => i.addEventListener('load', fit, { once: true }));
}

// Scale the fixed-width board to the available width.
function fit() {
  const stage = $('#stage'), board = stage.firstElementChild;
  if (!board) return;
  const s = Math.min(1, stage.parentElement.clientWidth / board.offsetWidth);
  board.style.transform = `scale(${s})`;
  stage.style.height = board.offsetHeight * s + 'px';
}

function shufflePalette() {
  const b = state.board;
  if (!b) return;
  b.palette = buildPalette(b.candidates, { jitter: 1.6 });
  b.spec = buildSpec(b);
  render();
}

// ------------------------------------------------------------------ interactions
function onBoardClick(e) {
  const chip = e.target.closest('.chip');
  if (chip) {
    navigator.clipboard?.writeText(chip.dataset.hex).then(() => toast(`Copied ${chip.dataset.hex}`), () => {});
    return;
  }
  const fig = e.target.closest('figure.tile');
  if (fig && !e.target.closest('[contenteditable]')) openLightbox(fig.dataset.credit);
}

function openLightbox(id) {
  const item = state.board.credits.find((c) => c && c.id === id);
  if (!item) return;
  $('#lb-img').src = item.full || item.thumb;
  $('#lb-img').onerror = () => { $('#lb-img').src = item.thumb; };
  $('#lb-cap').innerHTML = `<b>${escapeHTML(item.title)}</b><span>${escapeHTML(item.creator)}${item.meta ? ' · ' + escapeHTML(item.meta) : ''}</span><span>${escapeHTML(item.license)} · ${escapeHTML(item.source)}</span><a href="${escapeHTML(item.link)}" target="_blank" rel="noopener">View source ↗</a>`;
  $('#lightbox').hidden = false;
}
function closeLightbox() { $('#lightbox').hidden = true; $('#lb-img').src = ''; }

function downloadSpec() {
  const b = state.board;
  if (!b) return;
  const out = {
    title: $('.titleblock h1')?.textContent || b.title,
    brief: b.prompt,
    created: b.createdAt,
    palette: b.palette.map(({ code, role, name, hex, rgb, cmyk, lrv, ratio, trend }) => ({ code, role, name, hex, rgb, cmyk, lrv, ratio, trend: trend?.code || null })),
    materials: b.materials.map((m) => ({ code: m.code, name: m.name, family: m.family, process: m.process, finish: { code: m.fcode, ...m.finish }, alternatives: m.altFinishes })),
    spec: b.spec.map((r) => ({ part: r.part, color: r.color.code, material: r.material.code, finish: r.material.fcode, process: r.process })),
    references: b.credits.filter(Boolean).map((c) => ({ title: c.title, creator: c.creator, license: c.license, source: c.source, url: c.link })),
  };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }));
  a.download = `cmf-${slug(out.title)}.json`;
  a.click();
}

function share() {
  syncURL();
  navigator.clipboard?.writeText(location.href).then(() => toast('Link copied. It regenerates this board from the same prompt.'), () => toast(location.href));
}
function syncURL() {
  if (!state.board) return;
  const p = new URLSearchParams({ q: state.board.prompt, layout: state.layout });
  history.replaceState(null, '', `${location.pathname}?${p}`);
}

// ------------------------------------------------------------------ history
function saveHistory(q) {
  const h = JSON.parse(localStorage.getItem('cmf-history') || '[]').filter((x) => x !== q);
  h.unshift(q);
  localStorage.setItem('cmf-history', JSON.stringify(h.slice(0, 6)));
  renderHistory();
}
function renderHistory() {
  const h = JSON.parse(localStorage.getItem('cmf-history') || '[]');
  $('#history').innerHTML = h.length ? `<span>Recent</span>${h.map((q) => `<button type="button" class="ex">${escapeHTML(q)}</button>`).join('')}` : '';
  $('#history').onclick = (e) => { const b = e.target.closest('.ex'); if (b) { $('#prompt').value = b.textContent; generate(); } };
}

// ------------------------------------------------------------------ utils
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 3200);
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const escapeHTML = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

init();
