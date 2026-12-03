import { db, uid } from './db.js';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s ?? '').toLowerCase();

const ICONS = {
  car: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 16H3.5a1 1 0 0 1-1-1v-3.2a2 2 0 0 1 .6-1.4L5 8.5l1.6-3A2 2 0 0 1 8.4 4.5h7.2a2 2 0 0 1 1.8 1l1.6 3 1.9 1.9a2 2 0 0 1 .6 1.4V15a1 1 0 0 1-1 1H19"/><path d="M5 8.5h14"/><circle cx="7.5" cy="16" r="2"/><circle cx="16.5" cy="16" r="2"/><path d="M9.5 16h5"/></svg>',
  garage: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20V9l9-5 9 5v11"/><path d="M6.5 20v-8h11v8"/><path d="M6.5 15h11M6.5 17.5h11"/></svg>',
  shirt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3.5 4 5.5l-1.5 5 3 1L7 10v10.5h10V10l1.5 1.5 3-1-1.5-5-4.5-2a3.5 3.5 0 0 1-7 0z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7.5h3l1.5-2.5h7L17 7.5h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.8"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m21 16-5-5-9 9"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
  starOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10.5l5 5 5-5M4 20h16"/></svg>',
  upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V5M7 9.5l5-5 5 5M4 20h16"/></svg>',
  photos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="13" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v11"/></svg>',
};
ICONS.book = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7.5h8M8 11h5"/></svg>';
ICONS.check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
ICONS.pin = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
const icon = n => ICONS[n] || '';

const VEHICLE_CLASSES = ['Super', 'Sports', 'Muscle', 'Coupe', 'Sedan', 'SUV', 'Pickup', 'Off-Road', 'Van', 'Truck', 'Motorcycle', 'Boat', 'Aircraft', 'Emergency', 'Military', 'Utility', 'Industrial', 'Transport', 'Standout', 'Other'];

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ================= state ================= */
const TABS = ['garages', 'vehicles', 'outfits', 'library'];
const state = {
  tab: TABS.includes(localStorage.getItem('tab')) ? localStorage.getItem('tab') : 'vehicles',
  q: { garages: '', vehicles: '', outfits: '', library: '' },
  garageFilter: 'all',
  lib: { kind: 'vehicles', cls: 'all', show: 'all' },
  catalog: { vehicles: [], garages: [] },
  sort: localStorage.getItem('sort') || 'recent',
  garages: [], vehicles: [], outfits: [],
};

async function load() {
  [state.garages, state.vehicles, state.outfits] = await Promise.all(['garages', 'vehicles', 'outfits'].map(s => db.all(s)));
  state.garages.sort((a, b) => a.name.localeCompare(b.name));
}
const garageById = id => state.garages.find(g => g.id === id);
const vehiclesIn = gid => state.vehicles.filter(v => v.garageId === gid);

/* ================= images ================= */
const urlCache = new Map();
async function photoURL(id, kind = 'thumb') {
  const key = id + ':' + kind;
  if (urlCache.has(key)) return urlCache.get(key);
  const p = await db.get('photos', id);
  if (!p) return '';
  const url = URL.createObjectURL(p[kind] || p.full);
  urlCache.set(key, url);
  return url;
}
function forgetPhoto(id) {
  for (const k of ['thumb', 'full']) {
    const key = id + ':' + k;
    if (urlCache.has(key)) { URL.revokeObjectURL(urlCache.get(key)); urlCache.delete(key); }
  }
}
// <img data-photo="id" data-kind="thumb"> gets its src filled in after render
function hydrate(root) {
  $$('img[data-photo]', root).forEach(async img => {
    const url = await photoURL(img.dataset.photo, img.dataset.kind || 'thumb');
    if (url) img.src = url;
  });
}
const imgTag = (id, kind = 'thumb', alt = '') => `<img data-photo="${esc(id)}" data-kind="${kind}" alt="${esc(alt)}" loading="lazy">`;

async function loadBitmap(file) {
  try { return await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally { URL.revokeObjectURL(url); }
  }
}
function scaleTo(src, max, quality) {
  const w = src.width, h = src.height;
  const k = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k); c.height = Math.round(h * k);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', quality));
}
// Shrinks a phone photo to a sensible size so hundreds of photos fit comfortably on the device.
async function processImage(file) {
  const bmp = await loadBitmap(file);
  const [full, thumb] = await Promise.all([scaleTo(bmp, 1800, 0.86), scaleTo(bmp, 520, 0.8)]);
  bmp.close?.();
  return { id: uid(), full, thumb, createdAt: Date.now() };
}

/* ================= sheets (bottom panels, back button aware) ================= */
const sheets = [];
let closeWaiters = [];

function openSheet(build, { cls = '', rebuild = true } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'sheet-wrap ' + cls;
  wrap.innerHTML = '<div class="scrim"></div><section class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><div class="sheet-body"></div></section>';
  $('#sheet-root').append(wrap);
  const s = { wrap, body: $('.sheet-body', wrap), build, rebuild };
  sheets.push(s);
  s.build(s.body, s);
  hydrate(s.body);
  $('.scrim', wrap).addEventListener('click', () => closeSheet());
  history.pushState({ sheet: sheets.length }, '');
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
  document.body.style.overflow = 'hidden';
  return s;
}
function closeSheet() {
  return new Promise(res => {
    if (!sheets.length) return res();
    closeWaiters.push(res);
    history.back();
  });
}
window.addEventListener('popstate', () => {
  const s = sheets.pop();
  if (s) {
    s.onClose?.();
    s.wrap.classList.remove('open');
    setTimeout(() => s.wrap.remove(), 280);
  }
  if (!sheets.length) document.body.style.overflow = '';
  const w = closeWaiters; closeWaiters = [];
  w.forEach(r => r());
});

async function refreshAll() {
  await load();
  renderView();
  for (const s of sheets) if (s.rebuild) { s.build(s.body, s); hydrate(s.body); }
}

function sheetHead(title) {
  return `<div class="sheet-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div>`;
}
function wireClose(root) { $$('[data-close]', root).forEach(b => b.addEventListener('click', () => closeSheet())); }

/* ================= main views ================= */
function renderView() {
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  const sub = { garages: 'Properties & parking', vehicles: 'Registered vehicles', outfits: 'Saved outfits', library: 'Every known vehicle & garage' }[state.tab];
  $('#fab').classList.toggle('hidden', state.tab === 'library');
  $('#subtitle').textContent = sub;
  $('#fab').setAttribute('aria-label', { garages: 'Add garage', vehicles: 'Add vehicle', outfits: 'Add outfit' }[state.tab]);
  const view = $('#view');
  view.innerHTML = ({ garages: viewGarages, vehicles: viewVehicles, outfits: viewOutfits, library: viewLibrary })[state.tab]();
  hydrate(view);
  const chip = $('.chip.on', view);
  if (chip) chip.parentElement.scrollLeft = chip.offsetLeft - 16;
  const input = $('.search input', view);
  if (input) {
    input.addEventListener('input', () => {
      state.q[state.tab] = input.value;
      const pos = input.selectionStart;
      renderView();
      const again = $('.search input');
      again.focus();
      again.setSelectionRange(pos, pos);
    });
  }
}

function searchBar(placeholder, extra = '') {
  return `<div class="toolbar"><label class="search">${icon('search')}<input type="search" placeholder="${placeholder}" value="${esc(state.q[state.tab])}" enterkeyhint="search"></label>${extra}</div>`;
}

function emptyState(ic, title, text, action) {
  return `<div class="empty"><div class="big">${icon(ic)}</div><h2>${title}</h2><p>${text}</p>${action ? `<button class="btn primary" data-act="${action.act}">${icon('plus')} ${action.label}</button>` : ''}</div>`;
}

function viewGarages() {
  if (!state.garages.length) return emptyState('garage', 'No garages yet', 'Tick the garages you own from the full list and add them in one go.', { act: 'quick-garages', label: 'Quick add garages' });
  const q = norm(state.q.garages);
  const list = state.garages.filter(g => !q || norm(g.name + ' ' + g.location).includes(q));
  const total = state.garages.reduce((n, g) => n + (Number(g.capacity) || 0), 0);
  const used = state.vehicles.filter(v => garageById(v.garageId)).length;
  return `
    <div class="stats">
      <div class="stat"><strong>${state.garages.length}</strong><span>Garages</span></div>
      <div class="stat"><strong>${used}${total ? '/' + total : ''}</strong><span>Spaces used</span></div>
      <div class="stat"><strong>${total ? Math.max(0, total - used) : '–'}</strong><span>Free spaces</span></div>
    </div>
    ${searchBar('Search garages')}
    <div class="list">${list.map(g => garageRow(g)).join('') || '<p class="empty">No matches.</p>'}</div>`;
}
function garageRow(g) {
  const n = vehiclesIn(g.id).length;
  const cap = Number(g.capacity) || 0;
  const pct = cap ? Math.min(100, (n / cap) * 100) : 0;
  return `<button class="row" data-open-garage="${g.id}">
    <div class="thumb">${g.photoId ? imgTag(g.photoId) : icon('garage')}</div>
    <div class="row-main">
      <div class="row-title">${esc(g.name)}</div>
      <div class="row-sub">${esc(g.location || 'No location set')}</div>
      ${cap ? `<div class="cap ${n >= cap ? 'full' : ''}"><i style="width:${pct}%"></i></div><div class="cap-label">${n} of ${cap} spaces</div>` : `<div class="cap-label">${n} vehicle${n === 1 ? '' : 's'}</div>`}
    </div></button>`;
}

function sortItems(list) {
  const by = state.sort;
  const out = [...list];
  if (by === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  else if (by === 'fav') out.sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0) || b.createdAt - a.createdAt);
  else out.sort((a, b) => b.createdAt - a.createdAt);
  return out;
}
const sortSelect = () => `<select data-sort aria-label="Sort">
  <option value="recent" ${state.sort === 'recent' ? 'selected' : ''}>Newest</option>
  <option value="name" ${state.sort === 'name' ? 'selected' : ''}>A–Z</option>
  <option value="fav" ${state.sort === 'fav' ? 'selected' : ''}>Favourites</option></select>`;

function viewVehicles() {
  if (!state.vehicles.length) return emptyState('car', 'No vehicles yet', 'Got a new ride? Snap a photo of it on screen and register it here.', { act: 'add-vehicle', label: 'Add vehicle' });
  const q = norm(state.q.vehicles);
  const f = state.garageFilter;
  let list = state.vehicles.filter(v => {
    if (f === 'none' && garageById(v.garageId)) return false;
    if (f !== 'all' && f !== 'none' && v.garageId !== f) return false;
    if (!q) return true;
    const g = garageById(v.garageId);
    return norm([v.name, v.make, v.model, v.vclass, v.colour, v.plate, v.notes, g?.name].join(' ')).includes(q);
  });
  list = sortItems(list);
  const unassigned = state.vehicles.filter(v => !garageById(v.garageId)).length;
  const chips = [`<button class="chip ${f === 'all' ? 'on' : ''}" data-filter="all">All<b>${state.vehicles.length}</b></button>`]
    .concat(state.garages.map(g => `<button class="chip ${f === g.id ? 'on' : ''}" data-filter="${g.id}">${esc(g.name)}<b>${vehiclesIn(g.id).length}</b></button>`))
    .concat(unassigned ? [`<button class="chip ${f === 'none' ? 'on' : ''}" data-filter="none">No garage<b>${unassigned}</b></button>`] : []);
  return `${searchBar('Search vehicles', sortSelect())}
    <div class="chips">${chips.join('')}</div>
    <div class="grid">${list.map(v => vehicleCard(v)).join('')}</div>
    ${list.length ? '' : '<p class="empty">No vehicles match.</p>'}`;
}
function vehicleCard(v, mini = false) {
  const g = garageById(v.garageId);
  const sub = [v.make, v.model].filter(Boolean).join(' ') || v.vclass || '';
  const photos = v.photos || [];
  return `<button class="card" data-open-vehicle="${v.id}">
    <div class="thumb">${photos[0] ? imgTag(photos[0], 'thumb', v.name) : icon('car')}</div>
    ${v.favourite ? `<span class="fav-badge">${icon('star')}</span>` : ''}
    ${!mini && photos.length > 1 ? `<span class="count-badge">${icon('photos')}${photos.length}</span>` : ''}
    <div class="card-body"><div class="card-title">${esc(v.name)}</div>
    ${mini ? '' : `<div class="card-sub">${esc(sub)}${sub && g ? ' · ' : ''}${g ? esc(g.name) : ''}</div>`}</div></button>`;
}

function viewOutfits() {
  if (!state.outfits.length) return emptyState('shirt', 'No outfits yet', 'Save a look: take a photo of it in the wardrobe and give it the name you used in game.', { act: 'add-outfit', label: 'Add outfit' });
  const q = norm(state.q.outfits);
  const list = sortItems(state.outfits.filter(o => !q || norm([o.name, o.tags?.join(' '), o.notes, o.character].join(' ')).includes(q)));
  return `${searchBar('Search name or tag…', sortSelect())}
    <div class="grid">${list.map(o => outfitCard(o)).join('')}</div>
    ${list.length ? '' : '<p class="empty">No outfits match.</p>'}`;
}
function outfitCard(o) {
  const photos = o.photos || [];
  return `<button class="card" data-open-outfit="${o.id}">
    <div class="thumb tall">${photos[0] ? imgTag(photos[0], 'thumb', o.name) : icon('shirt')}</div>
    ${o.favourite ? `<span class="fav-badge">${icon('star')}</span>` : ''}
    ${photos.length > 1 ? `<span class="count-badge">${icon('photos')}${photos.length}</span>` : ''}
    <div class="card-body"><div class="card-title">${esc(o.name)}</div>
    <div class="card-sub">${esc([o.character, ...(o.tags || [])].filter(Boolean).join(' · '))}</div></div></button>`;
}

/* ================= library (known vehicles & garages from catalog.json) ================= */
// catalog.json ships with the app and is refreshed from the server whenever the phone is online.
async function loadCatalog() {
  try {
    const c = await (await fetch('catalog.json', { cache: 'no-cache' })).json();
    state.catalog = { ...c, vehicles: (c.vehicles || []).map(([make, model, vclass]) => [make || '', model, vclass || '']), garages: c.garages || [] };
  } catch (e) { console.warn('catalog', e); }
}
const vKey = (make, model) => norm(make).trim() + '|' + norm(model).trim();
const ownedVehicles = ([make, model]) => state.vehicles.filter(v => vKey(v.make, v.model) === vKey(make, model));
const ownedGarages = item => state.garages.filter(g => norm(g.name).trim() === norm(item.name).trim());
const isOwned = (kind, it) => (kind === 'vehicles' ? ownedVehicles(it) : ownedGarages(it)).length > 0;
const money = n => '$' + Number(n).toLocaleString('en-US');
function catalogGarageFields(item) {
  return {
    name: item.name,
    location: [item.area, item.region].filter(Boolean).join(', '),
    capacity: item.spaces ?? '',
    notes: [item.price ? `Price: ${money(item.price)}` : '', item.how ? `How to get: ${item.how}` : ''].filter(Boolean).join('\n'),
  };
}

function filterCatalog(kind, q, cls = 'all', show = 'all') {
  q = norm(q).trim();
  return state.catalog[kind].map((it, i) => [it, i]).filter(([it]) => {
    if (kind === 'vehicles' && cls !== 'all' && it[2] !== cls) return false;
    const text = kind === 'vehicles' ? it.join(' ') : [it.name, it.area, it.region, it.type, it.how].join(' ');
    if (q && !norm(text).includes(q)) return false;
    if (show !== 'all' && isOwned(kind, it) !== (show === 'owned')) return false;
    return true;
  });
}
function libVehicleRow(it, i) {
  const [make, model, vclass] = it;
  const n = ownedVehicles(it).length;
  return `<button class="lib-row" data-lib-v="${i}"><div class="lib-main"><b>${esc(model)}</b><small>${esc([make, vclass].filter(Boolean).join(' · '))}</small></div>
    ${n ? `<span class="owned" title="Owned">${icon('check')}${n > 1 ? n : ''}</span>` : ''}</button>`;
}
function libGarageRow(it, i) {
  const free = !it.price && it.how && it.how !== 'Purchase';
  const meta = [it.area || it.region, it.spaces ? `${it.spaces} space${it.spaces > 1 ? 's' : ''}` : '', it.price ? money(it.price) : free ? 'Free' : ''].filter(Boolean).join(' · ');
  return `<button class="lib-row" data-lib-g="${i}"><div class="lib-main"><b>${esc(it.name)}</b><small>${esc(meta)}</small></div>
    <span class="tag">${esc(it.type)}</span>${ownedGarages(it).length ? `<span class="owned" title="Owned">${icon('check')}</span>` : ''}</button>`;
}
const libRows = (kind, list) => list.map(([it, i]) => kind === 'vehicles' ? libVehicleRow(it, i) : libGarageRow(it, i)).join('');
const classChips = cls => {
  const classes = [...new Set(state.catalog.vehicles.map(v => v[2]).filter(Boolean))].sort();
  return `<div class="chips">${['all', ...classes].map(c => `<button class="chip ${cls === c ? 'on' : ''}" data-lib-cls="${esc(c)}">${c === 'all' ? 'All' : esc(c)}</button>`).join('')}</div>`;
};

function viewLibrary() {
  const L = state.lib, kind = L.kind, cat = state.catalog[kind];
  const seg = `<div class="seg"><button data-lib-kind="vehicles" class="${kind === 'vehicles' ? 'on' : ''}">Vehicles</button><button data-lib-kind="garages" class="${kind === 'garages' ? 'on' : ''}">Garages</button></div>`;
  if (!cat.length) return seg + emptyState('book', 'Library not loaded', 'Open the app once while online so the library can download.');
  const owned = cat.filter(it => isOwned(kind, it)).length;
  const list = filterCatalog(kind, state.q.library, kind === 'vehicles' ? L.cls : 'all', L.show);
  const show = `<select data-lib-show aria-label="Show">${[['all', 'All'], ['owned', 'Owned'], ['missing', 'Missing']].map(([v, t]) => `<option value="${v}" ${L.show === v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  return `${seg}
    <div class="lib-progress"><div><strong>${owned}</strong> of ${cat.length} ${kind === 'vehicles' ? 'models' : 'garages & safehouses'} owned</div>
      <div class="cap"><i style="width:${cat.length ? owned / cat.length * 100 : 0}%"></i></div></div>
    ${kind === 'garages' ? `<button class="btn primary block" data-act="quick-garages" style="margin-bottom:12px">${icon('plus')} Quick add garages</button>` : ''}
    ${searchBar(kind === 'vehicles' ? 'Search model or make' : 'Search garages or areas', show)}
    ${kind === 'vehicles' ? classChips(L.cls) : ''}
    <div class="lib-list">${libRows(kind, list) || '<p class="empty">No matches.</p>'}</div>
    <p class="hint lib-src">${esc(state.catalog.note || '')} ${state.catalog.updated ? 'Updated ' + esc(state.catalog.updated) + '.' : ''} Tap anything to add it.</p>`;
}

function openLibraryVehicle(i) {
  openSheet(body => {
    const it = state.catalog.vehicles[i];
    const [make, model, vclass] = it;
    const mine = ownedVehicles(it);
    body.innerHTML = `${sheetHead('Library')}
      <div class="detail-title"><div><h2>${esc(model)}</h2><p>${esc(make)}</p></div></div>
      <div class="tags">${vclass ? `<span class="tag accent">${esc(vclass)}</span>` : ''}<span class="tag">${mine.length ? `You own ${mine.length}` : 'Not owned yet'}</span></div>
      ${mine.length ? `<div class="mini-grid">${mine.map(v => vehicleCard(v, true)).join('')}</div>` : ''}
      <button class="btn primary block" data-add>${icon('plus')} ${mine.length ? 'Add another' : 'Add to my vehicles'}</button>`;
    wireClose(body);
    $$('[data-open-vehicle]', body).forEach(b => b.addEventListener('click', () => openVehicle(b.dataset.openVehicle)));
    $('[data-add]', body).onclick = () => vehicleForm(null, '', { make, model, vclass, name: [make, model].filter(Boolean).join(' ') });
  });
}

function openLibraryGarage(i) {
  openSheet(body => {
    const it = state.catalog.garages[i];
    const mine = ownedGarages(it);
    const facts = [['Area', it.area], ['Region', it.region], ['Type', it.type], ['Spaces', it.spaces], ['Price', it.price ? money(it.price) : ''], ['How to get', it.how]].filter(f => f[1]);
    body.innerHTML = `${sheetHead('Library')}
      <div class="detail-title"><div><h2>${esc(it.name)}</h2><p>${esc([it.area, it.region].filter(Boolean).join(', '))}</p></div></div>
      <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${garageLinks(it)}
      ${mine.length ? `<button class="btn block" data-open-mine style="margin-bottom:8px">${icon('check')} In your garages: open it</button>` : `<button class="btn primary block" data-add>${icon('plus')} Add to my garages</button>`}`;
    wireClose(body);
    $('[data-open-mine]', body)?.addEventListener('click', () => openGarage(mine[0].id));
    $('[data-add]', body)?.addEventListener('click', () => garageForm(null, it));
  });
}

// Links out to the fan wiki page (photos, info) and the online map. Images stay on that site; nothing is copied.
const catalogGarageFor = g => state.catalog.garages.find(it => norm(it.name).trim() === norm(g.name).trim());
function garageLinks(it) {
  const map = it?.map || state.catalog.mapUrl;
  if (!it?.page && !map) return '';
  const a = (href, ic, label) => `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${icon(ic)} ${label}</a>`;
  return `<div class="btn-row link-row">${it?.page ? a(it.page, 'image', 'Photos & info') : ''}${map ? a(map, 'pin', 'Map') : ''}</div>
    <p class="hint">Opens a fan site in your browser.${map ? ` The map shows every ${it?.type === 'Safehouse' ? 'safehouse' : 'garage'}: tap the pin${it ? ` for ${esc(it.name)}` : ''}.` : ''}</p>`;
}

// Quick add: tick any number of known garages and add them all in one go.
function openQuickAddGarages() {
  let q = '';
  const picked = new Set();
  openSheet(body => {
    const cat = state.catalog.garages;
    body.innerHTML = `${sheetHead('Quick add garages')}
      <p class="hint" style="margin:-6px 0 12px">Tick the garages you own, then add them all at once. You can add photos later.</p>
      <div class="toolbar"><label class="search">${icon('search')}<input type="search" placeholder="Search garages or areas" enterkeyhint="search"></label></div>
      <div class="lib-list" data-results></div>
      <div class="qa-bar">
        <button class="btn primary block" data-add disabled>Tick garages to add</button>
        <button class="btn block qa-custom" data-custom>${icon('edit')} Add a garage that isn't listed</button>
      </div>`;
    wireClose(body);
    const results = $('[data-results]', body);
    const addBtn = $('[data-add]', body);
    const draw = () => {
      const list = filterCatalog('garages', q);
      results.innerHTML = !cat.length
        ? '<p class="empty">Library not loaded. Open the app once while online.</p>'
        : list.map(([it, i]) => {
          const owned = ownedGarages(it).length > 0;
          const on = picked.has(i);
          const meta = [it.area || it.region, it.price ? money(it.price) : it.how && it.how !== 'Purchase' ? 'Free' : ''].filter(Boolean).join(' · ');
          return `<button class="lib-row qa-row ${on ? 'on' : ''}" data-i="${i}" ${owned ? 'disabled' : ''} aria-pressed="${on}">
            <span class="qa-check">${owned || on ? icon('check') : ''}</span>
            <div class="lib-main"><b>${esc(it.name)}</b><small>${esc(meta)}</small></div>
            ${owned ? '<span class="owned">Owned</span>' : `<span class="tag">${esc(it.type)}</span>`}</button>`;
        }).join('') || '<p class="empty">No matches.</p>';
      addBtn.disabled = !picked.size;
      addBtn.innerHTML = picked.size ? `${icon('plus')} Add ${picked.size} garage${picked.size > 1 ? 's' : ''}` : 'Tick garages to add';
    };
    $('input', body).addEventListener('input', e => { q = e.target.value; draw(); });
    results.addEventListener('click', e => {
      const row = e.target.closest('.qa-row');
      if (!row || row.disabled) return;
      const i = Number(row.dataset.i);
      picked.has(i) ? picked.delete(i) : picked.add(i);
      draw();
    });
    addBtn.addEventListener('click', async () => {
      if (!picked.size) return;
      addBtn.disabled = true;
      const now = Date.now();
      const recs = [...picked].map((i, n) => ({ id: uid(), createdAt: now + n, updatedAt: now, photoId: '', ...catalogGarageFields(cat[i]) }));
      await db.putMany('garages', recs);
      await closeSheet();
      await refreshAll();
      toast(`Added ${recs.length} garage${recs.length > 1 ? 's' : ''}`);
    });
    $('[data-custom]', body).addEventListener('click', async () => { await closeSheet(); garageForm(); });
    draw();
  }, { rebuild: false });
}

// Search sheet used by the "Pick from library" button in the forms.
function openCatalogPicker(kind, onPick) {
  let q = '', cls = 'all';
  openSheet(body => {
    body.innerHTML = `${sheetHead(kind === 'vehicles' ? 'Pick a vehicle' : 'Pick a garage')}
      <div class="toolbar"><label class="search">${icon('search')}<input type="search" placeholder="Search…" enterkeyhint="search"></label></div>
      ${kind === 'vehicles' ? classChips(cls) : ''}
      <div class="lib-list" data-results></div>`;
    wireClose(body);
    const results = $('[data-results]', body);
    const draw = () => {
      results.innerHTML = state.catalog[kind].length
        ? libRows(kind, filterCatalog(kind, q, cls)) || '<p class="empty">No matches. You can still type it in yourself.</p>'
        : '<p class="empty">Library not loaded. Open the app once while online.</p>';
    };
    $('input', body).addEventListener('input', e => { q = e.target.value; draw(); });
    $$('[data-lib-cls]', body).forEach(b => b.addEventListener('click', () => {
      cls = b.dataset.libCls;
      $$('[data-lib-cls]', body).forEach(c => c.classList.toggle('on', c === b));
      draw();
    }));
    results.addEventListener('click', async e => {
      const row = e.target.closest('.lib-row');
      if (!row) return;
      const item = state.catalog[kind][Number(row.dataset.libV ?? row.dataset.libG)];
      await closeSheet();
      onPick(item);
    });
    draw();
  }, { rebuild: false });
}

/* ================= detail sheets ================= */
function carousel(ids, tall = false) {
  if (!ids?.length) return '';
  return `<div class="carousel ${tall ? 'tall' : ''}">${ids.map((id, i) => `<button data-lightbox="${i}">${imgTag(id, 'full')}</button>`).join('')}</div>
    ${ids.length > 1 ? `<div class="dots">${ids.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}`;
}
function wireCarousel(root, ids) {
  const c = $('.carousel', root);
  if (!c) return;
  $$('[data-lightbox]', c).forEach(b => b.addEventListener('click', () => openLightbox(ids, Number(b.dataset.lightbox))));
  const dots = $$('.dots i', root);
  if (dots.length) c.addEventListener('scroll', () => {
    const i = Math.round(c.scrollLeft / c.clientWidth);
    dots.forEach((d, j) => d.classList.toggle('on', i === j));
  }, { passive: true });
}

function openLightbox(ids, start = 0) {
  openSheet(body => {
    body.innerHTML = `<button class="icon-btn lb-close" data-close aria-label="Close">${icon('x')}</button>
      <div class="lb-track">${ids.map(id => `<figure>${imgTag(id, 'full')}</figure>`).join('')}</div>`;
    wireClose(body);
    requestAnimationFrame(() => { const t = $('.lb-track', body); t.scrollLeft = t.clientWidth * start; });
  }, { cls: 'lightbox', rebuild: false });
}

function openVehicle(id) {
  openSheet((body, s) => {
    const v = state.vehicles.find(x => x.id === id);
    if (!v) { body.innerHTML = sheetHead('Vehicle removed'); wireClose(body); return; }
    const g = garageById(v.garageId);
    const facts = [
      ['Make', v.make], ['Model', v.model], ['Class', v.vclass], ['Colour', v.colour], ['Plate', v.plate],
      ['Garage', g ? `<button data-goto-garage="${g.id}">${esc(g.name)}</button>` : 'Not stored', true],
      ['Added', new Date(v.createdAt).toLocaleDateString()],
    ].filter(f => f[1]);
    body.innerHTML = `${sheetHead('Vehicle')}
      ${carousel(v.photos)}
      <div class="detail-title"><div><h2>${esc(v.name)}</h2><p>${esc([v.make, v.model].filter(Boolean).join(' '))}</p></div>
        <button class="star-btn ${v.favourite ? 'on' : ''}" data-fav aria-label="Favourite">${icon(v.favourite ? 'star' : 'starOff')}</button></div>
      <dl class="facts">${facts.map(([k, val, raw]) => `<dt>${k}</dt><dd>${raw ? val : esc(val)}</dd>`).join('')}</dl>
      ${v.notes ? `<div class="section-label">Mods & notes</div><div class="notes">${esc(v.notes)}</div>` : ''}
      <div class="btn-row"><button class="btn" data-edit>${icon('edit')} Edit</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`;
    wireClose(body);
    wireCarousel(body, v.photos);
    $('[data-fav]', body).onclick = async () => { await db.put('vehicles', { ...v, favourite: !v.favourite }); refreshAll(); };
    $('[data-edit]', body).onclick = () => vehicleForm(v);
    $('[data-goto-garage]', body)?.addEventListener('click', e => openGarage(e.currentTarget.dataset.gotoGarage));
    $('[data-del]', body).onclick = async () => {
      if (!confirm(`Delete "${v.name}" and its photos?`)) return;
      await db.del('vehicles', v.id);
      await deletePhotos(v.photos);
      await closeSheet();
      await refreshAll();
      toast('Vehicle deleted');
    };
  });
}

function openGarage(id) {
  openSheet(body => {
    const g = garageById(id);
    if (!g) { body.innerHTML = sheetHead('Garage removed'); wireClose(body); return; }
    const vs = sortItems(vehiclesIn(g.id));
    const cap = Number(g.capacity) || 0;
    body.innerHTML = `${sheetHead('Garage')}
      ${g.photoId ? carousel([g.photoId]) : ''}
      <div class="detail-title"><div><h2>${esc(g.name)}</h2><p>${esc(g.location || '')}</p></div></div>
      ${cap ? `<div style="margin:14px 0"><div class="cap ${vs.length >= cap ? 'full' : ''}"><i style="width:${Math.min(100, vs.length / cap * 100)}%"></i></div><div class="cap-label">${vs.length} of ${cap} spaces used${vs.length > cap ? ' · over capacity' : ''}</div></div>` : ''}
      ${g.notes ? `<div class="notes">${esc(g.notes)}</div>` : ''}
      ${garageLinks(catalogGarageFor(g))}
      <div class="section-label">Vehicles stored here (${vs.length})</div>
      ${vs.length ? `<div class="mini-grid">${vs.map(v => vehicleCard(v, true)).join('')}</div>` : '<p class="hint" style="margin:0 0 14px">Nothing parked here yet.</p>'}
      <button class="btn primary block" data-add-here style="margin-bottom:8px">${icon('plus')} Add vehicle here</button>
      <div class="btn-row"><button class="btn" data-edit>${icon('edit')} Edit</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`;
    wireClose(body);
    wireCarousel(body, [g.photoId]);
    $$('[data-open-vehicle]', body).forEach(b => b.addEventListener('click', () => openVehicle(b.dataset.openVehicle)));
    $('[data-add-here]', body).onclick = () => vehicleForm(null, g.id);
    $('[data-edit]', body).onclick = () => garageForm(g);
    $('[data-del]', body).onclick = async () => {
      const n = vehiclesIn(g.id).length;
      if (!confirm(`Delete garage "${g.name}"?${n ? `\n\nIts ${n} vehicle${n === 1 ? '' : 's'} will be kept and marked "No garage".` : ''}`)) return;
      await db.del('garages', g.id);
      if (g.photoId) await deletePhotos([g.photoId]);
      await db.putMany('vehicles', vehiclesIn(g.id).map(v => ({ ...v, garageId: '' })));
      if (state.garageFilter === g.id) state.garageFilter = 'all';
      await closeSheet();
      await refreshAll();
      toast('Garage deleted');
    };
  });
}

function openOutfit(id) {
  openSheet(body => {
    const o = state.outfits.find(x => x.id === id);
    if (!o) { body.innerHTML = sheetHead('Outfit removed'); wireClose(body); return; }
    body.innerHTML = `${sheetHead('Outfit')}
      ${carousel(o.photos, true)}
      <div class="detail-title"><div><h2>${esc(o.name)}</h2>${o.character ? `<p>${esc(o.character)}</p>` : ''}</div>
        <button class="star-btn ${o.favourite ? 'on' : ''}" data-fav aria-label="Favourite">${icon(o.favourite ? 'star' : 'starOff')}</button></div>
      ${o.tags?.length ? `<div class="tags">${o.tags.map(t => `<span class="tag accent">${esc(t)}</span>`).join('')}</div>` : ''}
      ${o.notes ? `<div class="section-label">Pieces & notes</div><div class="notes">${esc(o.notes)}</div>` : ''}
      <div class="btn-row" style="margin-top:14px"><button class="btn" data-edit>${icon('edit')} Edit</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`;
    wireClose(body);
    wireCarousel(body, o.photos);
    $('[data-fav]', body).onclick = async () => { await db.put('outfits', { ...o, favourite: !o.favourite }); refreshAll(); };
    $('[data-edit]', body).onclick = () => outfitForm(o);
    $('[data-del]', body).onclick = async () => {
      if (!confirm(`Delete outfit "${o.name}" and its photos?`)) return;
      await db.del('outfits', o.id);
      await deletePhotos(o.photos);
      await closeSheet();
      await refreshAll();
      toast('Outfit deleted');
    };
  });
}

async function deletePhotos(ids = []) {
  ids = ids.filter(Boolean);
  if (!ids.length) return;
  ids.forEach(forgetPhoto);
  await db.delMany('photos', ids);
}

/* ================= crop screen ================= */
// Lets you drag a frame (in the card's shape) over the part of the photo you want.
// Resolves with the cropped image as a Blob, or null to keep the whole photo.
function openCropper(blob, aspect = 4 / 3) {
  return new Promise(resolve => {
    let done = false;
    const finish = v => { if (!done) { done = true; resolve(v); } };
    const url = URL.createObjectURL(blob);
    const s = openSheet(body => {
      body.innerHTML = `${sheetHead('Frame the photo')}
        <p class="hint" style="margin:-6px 0 10px">Drag the box over the ${aspect < 1 ? 'outfit' : 'vehicle'}. Use the slider to zoom in.</p>
        <div class="crop-stage"><img alt="" draggable="false"><div class="crop-frame"></div></div>
        <label class="crop-zoom"><span>Zoom</span><input type="range" min="0" max="100" value="0"></label>
        <div class="btn-row"><button class="btn" data-skip>Keep whole photo</button><button class="btn primary" data-ok>${icon('check')} Use this</button></div>`;
      wireClose(body);
      const stage = $('.crop-stage', body), img = $('img', stage), frame = $('.crop-frame', stage), zoom = $('input[type=range]', body);
      let box = null; // frame in displayed pixels: x, y, w, h
      const fit = () => {
        const W = img.clientWidth, H = img.clientHeight;
        const maxW = Math.min(W, H * aspect);
        const k = 1 - (Number(zoom.value) / 100) * 0.7; // zoom slider shrinks the frame down to 30%
        const w = maxW * k, h = w / aspect;
        const cx = box ? box.x + box.w / 2 : W / 2, cy = box ? box.y + box.h / 2 : H / 2;
        box = { w, h, x: cx - w / 2, y: cy - h / 2 };
        place();
      };
      const place = () => {
        const W = img.clientWidth, H = img.clientHeight;
        box.x = Math.max(0, Math.min(W - box.w, box.x));
        box.y = Math.max(0, Math.min(H - box.h, box.y));
        Object.assign(frame.style, { left: box.x + 'px', top: box.y + 'px', width: box.w + 'px', height: box.h + 'px' });
      };
      img.onload = fit;
      img.src = url;
      zoom.addEventListener('input', fit);
      let drag = null;
      stage.addEventListener('pointerdown', e => {
        if (!box) return;
        stage.setPointerCapture(e.pointerId);
        const r = stage.getBoundingClientRect();
        const px = e.clientX - r.left, py = e.clientY - r.top;
        // Tapping outside the box jumps it there; dragging moves it.
        if (px < box.x || px > box.x + box.w || py < box.y || py > box.y + box.h) { box.x = px - box.w / 2; box.y = py - box.h / 2; place(); }
        drag = { x: e.clientX, y: e.clientY, bx: box.x, by: box.y };
      });
      stage.addEventListener('pointermove', e => {
        if (!drag) return;
        box.x = drag.bx + e.clientX - drag.x;
        box.y = drag.by + e.clientY - drag.y;
        place();
      });
      const end = () => { drag = null; };
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
      $('[data-skip]', body).onclick = () => { finish(null); closeSheet(); };
      $('[data-ok]', body).onclick = async e => {
        e.currentTarget.disabled = true;
        try {
          const bmp = await loadBitmap(blob);
          const k = bmp.width / img.clientWidth;
          const sw = box.w * k, sh = box.h * k;
          const out = Math.min(1, 1800 / Math.max(sw, sh));
          const c = document.createElement('canvas');
          c.width = Math.round(sw * out); c.height = Math.round(sh * out);
          const ctx = c.getContext('2d');
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(bmp, box.x * k, box.y * k, sw, sh, 0, 0, c.width, c.height);
          bmp.close?.();
          finish(await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92)));
        } catch (err) { console.error(err); toast('Could not crop that photo'); finish(null); }
        closeSheet();
      };
    }, { rebuild: false });
    s.onClose = () => { URL.revokeObjectURL(url); finish(null); };
  });
}

/* ================= photo picker (camera or gallery) ================= */
// Keeps existing photo ids plus new, not yet saved photos. First photo is the cover.
// aspect: shape of the card the photo is shown in (4:3 vehicles and garages, 3:4 outfits).
function photoPicker(container, existing = [], { max = 12, single = false, aspect = 4 / 3 } = {}) {
  let items = existing.filter(Boolean).map(id => ({ id, saved: true }));
  const removed = [];
  let busy = 0;
  let pending = Promise.resolve();
  const queue = job => (pending = pending.then(job).catch(e => console.error(e)));
  container.innerHTML = `<div class="photo-picker">
      <div class="photo-strip"></div>
      <p class="hint photo-hint hidden">Tap a photo to re-frame it.</p>
      <div class="btn-row">
        <label class="btn">${icon('camera')} Take photo<input type="file" accept="image/*" capture="environment" hidden data-camera></label>
        <label class="btn">${icon('image')} ${single ? 'Choose' : 'From gallery'}<input type="file" accept="image/*" ${single ? '' : 'multiple'} hidden></label>
      </div></div>`;
  const strip = $('.photo-strip', container);

  async function draw() {
    $('.photo-hint', container).classList.toggle('hidden', !items.some(it => !it.busy));
    strip.innerHTML = items.map((it, i) => `<div class="ph ${i ? '' : 'first'} ${it.busy ? 'busy' : ''}" data-i="${i}">
        <img alt="" ${it.busy ? '' : 'data-crop'}>${it.busy ? '' : `<button type="button" class="x" aria-label="Remove photo">${icon('x')}</button>
        ${single ? '' : `<button type="button" class="cover" aria-label="Make cover photo">${icon('star')}</button>`}`}</div>`).join('');
    for (const [i, it] of items.entries()) {
      const img = $(`[data-i="${i}"] img`, strip);
      if (it.saved) img.src = await photoURL(it.id, 'thumb');
      else if (it.photo) img.src = it.url || (it.url = URL.createObjectURL(it.photo.thumb));
    }
    $$('.x', strip).forEach(b => b.onclick = () => {
      const i = Number(b.closest('.ph').dataset.i);
      const [it] = items.splice(i, 1);
      if (it.saved) removed.push(it.id); else if (it.url) URL.revokeObjectURL(it.url);
      draw();
    });
    $$('.cover', strip).forEach(b => b.onclick = () => {
      const i = Number(b.closest('.ph').dataset.i);
      items.unshift(...items.splice(i, 1));
      draw();
    });
    $$('img[data-crop]', strip).forEach(img => img.onclick = () => recrop(items[Number(img.closest('.ph').dataset.i)]));
  }

  // Re-frame a photo that is already in the list (saved or not).
  function recrop(it) {
    if (!it || it.busy) return;
    queue(async () => {
      const source = it.saved ? (await db.get('photos', it.id))?.full : it.photo.full;
      if (!source) return;
      const cropped = await openCropper(source, aspect);
      if (!cropped) return;
      it.busy = true; busy++; draw();
      try {
        const photo = await processImage(cropped);
        if (it.saved) { removed.push(it.id); it.saved = false; delete it.id; }
        if (it.url) { URL.revokeObjectURL(it.url); delete it.url; }
        it.photo = photo;
      } catch (e) { console.error(e); toast('Could not crop that photo'); }
      it.busy = false; busy--; draw();
    });
  }

  $$('input[type=file]', container).forEach(input => input.addEventListener('change', () => {
    const files = [...input.files];
    input.value = '';
    if (single && files.length) {
      items.forEach(it => { if (it.saved) removed.push(it.id); else if (it.url) URL.revokeObjectURL(it.url); });
      items = [];
    }
    const queued = files.slice(0, Math.max(0, max - items.length)).map(file => {
      const it = { busy: true, file };
      items.push(it); busy++;
      return it;
    });
    // One photo (e.g. straight from the camera): offer the crop screen right away.
    const askCrop = queued.length === 1;
    draw();
    queue(async () => {
      for (const it of queued) {
        try {
          const cropped = askCrop ? await openCropper(it.file, aspect) : null;
          it.photo = await processImage(cropped || it.file);
        } catch (e) { console.error(e); items.splice(items.indexOf(it), 1); toast('Could not read that image'); }
        it.busy = false; delete it.file; busy--; draw();
      }
    });
  }));
  draw();

  return {
    get busy() { return busy > 0; },
    ready: () => pending,
    // Writes new photos to storage, deletes removed ones, returns the ordered id list.
    async commit() {
      const fresh = items.filter(it => it.photo && !it.saved);
      if (fresh.length) await db.putMany('photos', fresh.map(it => it.photo));
      await deletePhotos(removed);
      return items.map(it => it.saved ? it.id : it.photo.id);
    },
  };
}

/* ================= forms ================= */
function field(label, name, value = '', type = 'text', extra = '') {
  return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
}

function formShell(title, inner, item) {
  return `${sheetHead(title)}<form novalidate>
    <div data-photos></div>
    ${inner}
    <button class="btn primary block" type="submit">${item ? 'Save changes' : 'Save'}</button></form>`;
}

// Validates, then waits for any photos still being processed. Returns false if the save should not go ahead.
async function submitGuard(e, picker, nameInput) {
  e.preventDefault();
  const btn = $('button[type=submit]', e.target);
  if (btn.disabled) return false;
  if (!nameInput.value.trim()) { nameInput.focus(); toast('Give it a name first'); return false; }
  btn.disabled = true;
  btn.textContent = 'Saving…';
  await picker.ready();
  return true;
}

// preset: starting values for a new vehicle, e.g. { make, model, vclass } from the library.
function vehicleForm(v = null, presetGarage = '', preset = null) {
  openSheet(body => {
    const b = v || preset || {};
    const gid = v ? v.garageId : presetGarage;
    const classes = b.vclass && !VEHICLE_CLASSES.includes(b.vclass) ? [...VEHICLE_CLASSES, b.vclass] : VEHICLE_CLASSES;
    body.innerHTML = formShell(v ? 'Edit vehicle' : 'New vehicle', `
      <button type="button" class="btn block lib-pick" data-pick>${icon('book')} Pick model from library</button>
      ${field('Name / nickname *', 'name', b.name, 'text', 'autocomplete="off" placeholder="e.g. My pink Vitello"')}
      <div class="two">${field('Make', 'make', b.make, 'text', 'autocomplete="off"')}${field('Model', 'model', b.model, 'text', 'autocomplete="off"')}</div>
      <div class="two">
        <label class="field"><span>Class</span><select name="vclass"><option value="">–</option>${classes.map(c => `<option ${b.vclass === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        ${field('Colour', 'colour', b.colour, 'text', 'autocomplete="off"')}
      </div>
      <div class="two">
        <label class="field"><span>Garage</span><select name="garageId"><option value="">No garage</option>${state.garages.map(g => `<option value="${g.id}" ${gid === g.id ? 'selected' : ''}>${esc(g.name)}${garageFullLabel(g, v)}</option>`).join('')}</select></label>
        ${field('Plate', 'plate', b.plate, 'text', 'autocomplete="off" style="text-transform:uppercase"')}
      </div>
      <label class="field"><span>Mods & notes</span><textarea name="notes" placeholder="Upgrades, livery, where you got it…">${esc(b.notes)}</textarea></label>
      <label class="toggle"><input type="checkbox" name="favourite" ${b.favourite ? 'checked' : ''}> Favourite</label>`, v);
    wireClose(body);
    const picker = photoPicker($('[data-photos]', body), v?.photos);
    const form = $('form', body);
    $('[data-pick]', body).onclick = () => openCatalogPicker('vehicles', ([make, model, vclass]) => {
      const oldAuto = [form.make.value, form.model.value].filter(Boolean).join(' ');
      if (!form.name.value.trim() || form.name.value.trim() === oldAuto) form.name.value = [make, model].filter(Boolean).join(' ');
      form.make.value = make; form.model.value = model;
      if (![...form.vclass.options].some(o => o.value === vclass)) form.vclass.add(new Option(vclass, vclass));
      form.vclass.value = vclass;
    });
    form.addEventListener('submit', async e => {
      if (!await submitGuard(e, picker, form.name)) return;
      const fd = new FormData(form);
      const rec = {
        ...(v || { id: uid(), createdAt: Date.now() }),
        name: fd.get('name').trim(), make: fd.get('make').trim(), model: fd.get('model').trim(),
        vclass: fd.get('vclass'), colour: fd.get('colour').trim(), plate: fd.get('plate').trim().toUpperCase(),
        garageId: fd.get('garageId'), notes: fd.get('notes').trim(), favourite: fd.get('favourite') === 'on',
        updatedAt: Date.now(),
      };
      rec.photos = await picker.commit();
      await db.put('vehicles', rec);
      await closeSheet();
      await refreshAll();
      toast(v ? 'Vehicle updated' : 'Vehicle registered');
    });
  }, { rebuild: false });
}
function garageFullLabel(g, v) {
  const cap = Number(g.capacity) || 0;
  if (!cap) return '';
  const n = vehiclesIn(g.id).filter(x => x.id !== v?.id).length;
  return n >= cap ? ' (full)' : ` (${cap - n} free)`;
}

function garageForm(g = null, preset = null) {
  openSheet(body => {
    const b = g || (preset ? catalogGarageFields(preset) : {});
    body.innerHTML = formShell(g ? 'Edit garage' : 'New garage', `
      <button type="button" class="btn block lib-pick" data-pick>${icon('book')} Pick from library</button>
      ${field('Name *', 'name', b.name, 'text', 'autocomplete="off" placeholder="e.g. Beach house garage"')}
      <div class="two">${field('Location / area', 'location', b.location, 'text', 'autocomplete="off"')}${field('Spaces', 'capacity', b.capacity, 'number', 'inputmode="numeric" min="0"')}</div>
      <label class="field"><span>Notes</span><textarea name="notes" placeholder="Price paid, upgrades, access…">${esc(b.notes)}</textarea></label>`, g);
    wireClose(body);
    const picker = photoPicker($('[data-photos]', body), [g?.photoId], { single: true });
    const form = $('form', body);
    $('[data-pick]', body).onclick = () => openCatalogPicker('garages', item => {
      const f = catalogGarageFields(item);
      form.name.value = f.name; form.location.value = f.location;
      if (f.capacity !== '') form.capacity.value = f.capacity;
      if (!form.notes.value.trim()) form.notes.value = f.notes;
    });
    form.addEventListener('submit', async e => {
      if (!await submitGuard(e, picker, form.name)) return;
      const fd = new FormData(form);
      const ids = await picker.commit();
      const rec = {
        ...(g || { id: uid(), createdAt: Date.now() }),
        name: fd.get('name').trim(), location: fd.get('location').trim(),
        capacity: fd.get('capacity') ? Math.max(0, parseInt(fd.get('capacity'), 10) || 0) : '',
        notes: fd.get('notes').trim(), photoId: ids[0] || '', updatedAt: Date.now(),
      };
      await db.put('garages', rec);
      await closeSheet();
      await refreshAll();
      toast(g ? 'Garage updated' : 'Garage added');
    });
  }, { rebuild: false });
}

function outfitForm(o = null) {
  openSheet(body => {
    body.innerHTML = formShell(o ? 'Edit outfit' : 'New outfit', `
      ${field('Outfit name *', 'name', o?.name, 'text', 'autocomplete="off" placeholder="The name you saved it as"')}
      <div class="two">${field('Character', 'character', o?.character, 'text', 'autocomplete="off"')}${field('Tags', 'tags', o?.tags?.join(', '), 'text', 'autocomplete="off" placeholder="heist, beach"')}</div>
      <label class="field"><span>Pieces & notes</span><textarea name="notes" placeholder="Top, legs, shoes, hat, where to buy…">${esc(o?.notes)}</textarea></label>
      <label class="toggle"><input type="checkbox" name="favourite" ${o?.favourite ? 'checked' : ''}> Favourite</label>`, o);
    wireClose(body);
    const picker = photoPicker($('[data-photos]', body), o?.photos, { aspect: 3 / 4 });
    const form = $('form', body);
    form.addEventListener('submit', async e => {
      if (!await submitGuard(e, picker, form.name)) return;
      const fd = new FormData(form);
      const rec = {
        ...(o || { id: uid(), createdAt: Date.now() }),
        name: fd.get('name').trim(), character: fd.get('character').trim(),
        tags: fd.get('tags').split(',').map(t => t.trim()).filter(Boolean),
        notes: fd.get('notes').trim(), favourite: fd.get('favourite') === 'on', updatedAt: Date.now(),
      };
      rec.photos = await picker.commit();
      await db.put('outfits', rec);
      await closeSheet();
      await refreshAll();
      toast(o ? 'Outfit updated' : 'Outfit saved');
    });
  }, { rebuild: false });
}

/* ================= settings & backup ================= */
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

async function exportBackup() {
  toast('Building backup…');
  const photos = await db.all('photos');
  const data = {
    app: 'stashbook', version: 1, exportedAt: new Date().toISOString(),
    garages: state.garages, vehicles: state.vehicles, outfits: state.outfits,
    photos: await Promise.all(photos.map(async p => ({ id: p.id, createdAt: p.createdAt, full: await blobToDataURL(p.full), thumb: await blobToDataURL(p.thumb) }))),
  };
  const name = `stashbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Stashbook backup' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

async function importBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { toast('That is not a Stashbook backup'); return; }
  if (data?.app !== 'stashbook') { toast('That is not a Stashbook backup'); return; }
  const n = (data.vehicles?.length || 0) + (data.outfits?.length || 0) + (data.garages?.length || 0);
  if (!confirm(`Import ${n} items from this backup?\n\nItems already here with the same ID will be replaced; everything else is kept.`)) return;
  toast('Importing…');
  const photos = await Promise.all((data.photos || []).map(async p => ({
    id: p.id, createdAt: p.createdAt,
    full: await (await fetch(p.full)).blob(), thumb: await (await fetch(p.thumb)).blob(),
  })));
  photos.forEach(p => forgetPhoto(p.id));
  await db.putMany('photos', photos);
  await db.putMany('garages', data.garages || []);
  await db.putMany('vehicles', data.vehicles || []);
  await db.putMany('outfits', data.outfits || []);
  await refreshAll();
  toast(`Imported ${n} items`);
}

function openSettings() {
  openSheet(async body => {
    const est = await navigator.storage?.estimate?.().catch(() => null);
    const persisted = await navigator.storage?.persisted?.().catch(() => false);
    const mb = b => (b / 1048576).toFixed(1) + ' MB';
    const photoCount = (await db.all('photos')).length;
    body.innerHTML = `${sheetHead('Settings & backup')}
      <div class="setting-row"><div>Saved on this device<small>${state.garages.length} garages · ${state.vehicles.length} vehicles · ${state.outfits.length} outfits · ${photoCount} photos</small></div></div>
      ${est ? `<div class="setting-row"><div>Storage used<small>${mb(est.usage || 0)} of about ${mb(est.quota || 0)} available</small></div></div>` : ''}
      <div class="setting-row"><div>Protected storage<small>${persisted ? 'On: the phone will not clear your data to free space.' : 'Off: the phone may clear data if it runs very low on space.'}</small></div>
        ${persisted ? '' : '<button class="btn" data-persist>Turn on</button>'}</div>
      <div class="section-label">Backup</div>
      <p class="hint" style="margin:0 0 12px">Everything is stored only on this phone. Export a backup now and then, or before you switch phones or clear browser data.</p>
      <div class="btn-row" style="margin-bottom:10px">
        <button class="btn" data-export>${icon('download')} Export</button>
        <label class="btn">${icon('upload')} Import<input type="file" accept="application/json,.json" hidden data-import></label>
      </div>
      <p class="hint" style="margin-top:18px">Stashbook is a fan-made personal log. Not affiliated with any game publisher.</p>`;
    wireClose(body);
    $('[data-export]', body).onclick = exportBackup;
    $('[data-import]', body).onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importBackup(f); };
    $('[data-persist]', body)?.addEventListener('click', async () => {
      const ok = await navigator.storage?.persist?.();
      toast(ok ? 'Storage protected' : 'Your browser did not allow this. Installing the app usually helps.');
      refreshAll();
    });
  });
}

/* ================= global wiring ================= */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-open-vehicle],[data-open-garage],[data-open-outfit],[data-filter],[data-act],[data-lib-v],[data-lib-g],[data-lib-kind],[data-lib-cls]');
  // Sheets wire their own buttons; this only handles the main screen.
  if (!t || !t.closest('#view')) return;
  if (t.dataset.openVehicle) openVehicle(t.dataset.openVehicle);
  else if (t.dataset.openGarage) openGarage(t.dataset.openGarage);
  else if (t.dataset.openOutfit) openOutfit(t.dataset.openOutfit);
  else if (t.dataset.filter) { state.garageFilter = t.dataset.filter; renderView(); }
  else if (t.dataset.act === 'add-vehicle') vehicleForm();
  else if (t.dataset.act === 'add-garage') garageForm();
  else if (t.dataset.act === 'quick-garages') openQuickAddGarages();
  else if (t.dataset.act === 'add-outfit') outfitForm();
  else if (t.dataset.libV) openLibraryVehicle(Number(t.dataset.libV));
  else if (t.dataset.libG) openLibraryGarage(Number(t.dataset.libG));
  else if (t.dataset.libKind) { state.lib.kind = t.dataset.libKind; state.q.library = ''; renderView(); }
  else if (t.dataset.libCls) { state.lib.cls = t.dataset.libCls; renderView(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-lib-show]')) { state.lib.show = e.target.value; renderView(); }
  else if (e.target.matches('[data-sort]')) { state.sort = e.target.value; localStorage.setItem('sort', state.sort); renderView(); }
});

$$('.tabs button').forEach(b => b.addEventListener('click', () => {
  state.tab = b.dataset.tab;
  localStorage.setItem('tab', state.tab);
  renderView();
  window.scrollTo({ top: 0 });
}));
$$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
$('#fab').innerHTML = icon('plus');
$('#settingsBtn').innerHTML = icon('gear');
$('#fab').addEventListener('click', () => ({ garages: openQuickAddGarages, vehicles: () => vehicleForm(), outfits: () => outfitForm() })[state.tab]());
$('#settingsBtn').addEventListener('click', openSettings);

(async () => {
  await Promise.all([load(), loadCatalog()]);
  renderView();
  // Ask once to keep data safe from automatic cleanup (silently granted for installed apps on Android).
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
  }
})();
