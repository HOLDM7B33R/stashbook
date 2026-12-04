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
ICONS.money = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/></svg>';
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
  chapter: Number(localStorage.getItem('chapter')) || 0,
  showLocked: false,
  catalog: { vehicles: [], garages: [] },
  sort: localStorage.getItem('sort') || 'recent',
  garages: [], vehicles: [], sold: [], outfits: [], wishlist: [],
};

async function load() {
  let all;
  [state.garages, all, state.outfits, state.wishlist] = await Promise.all(['garages', 'vehicles', 'outfits', 'wishlist'].map(s => db.all(s)));
  // Sold vehicles are kept as a record but leave the collection, garages and library counts.
  state.vehicles = all.filter(v => !v.soldAt);
  state.sold = all.filter(v => v.soldAt).sort((a, b) => b.soldAt - a.soldAt);
  await placeUnslottedOutfits();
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
  $('#chapterBtn').textContent = chapterLabel();
  $('#chapterBtn').classList.toggle('on', !!state.chapter);
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === state.tab));
  const sub = { garages: 'Properties & parking', vehicles: 'Registered vehicles', outfits: 'Saved outfits', library: 'Every known vehicle & garage' }[state.tab];
  $('#fab').classList.toggle('hidden', state.tab === 'library');
  $('#subtitle').textContent = sub;
  $('#fab').setAttribute('aria-label', { garages: 'Add garage', vehicles: 'Add vehicle', outfits: 'Add outfit' }[state.tab]);
  const view = $('#view');
  view.innerHTML = backupBanner() + ({ garages: viewGarages, vehicles: viewVehicles, outfits: viewOutfits, library: viewLibrary })[state.tab]();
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

const DAY = 86400000;
function backupBanner() {
  const all = [...state.garages, ...state.vehicles, ...state.outfits];
  if (all.length < 3) return '';
  const last = Number(localStorage.getItem('lastBackupAt')) || 0;
  if (Date.now() < (Number(localStorage.getItem('backupSnoozeUntil')) || 0)) return '';
  if (last && Date.now() - last < 14 * DAY) return '';
  const newest = Math.max(...all.map(r => Math.max(Number(r.createdAt) || 0, Number(r.updatedAt) || 0)));
  if (last && newest <= last) return '';
  const days = Math.floor((Date.now() - last) / DAY);
  const when = !last ? 'never' : days < 1 ? 'today' : days === 1 ? '1 day ago' : `${days} days ago`;
  return `<div class="backup-banner" role="status"><span>Last backup: ${when}</span><button class="btn" data-act="backup-now">Back up</button><button class="btn" data-act="backup-later">Later</button></div>`;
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
    ${parkingCard()}
    <button class="btn block map-btn" data-act="garage-map">${icon('pin')} Garage map</button>
    ${searchBar('Search garages')}
    <div class="list">${list.map(g => garageRow(g)).join('') || '<p class="empty">No matches.</p>'}</div>`;
}
function parkingCard() {
  const capped = state.garages.filter(g => Number(g.capacity) > 0);
  const open = state.garages.filter(g => { const cap = Number(g.capacity) || 0; return !cap || vehiclesIn(g.id).length < cap; });
  if (!open.length && capped.length) return `<div class="park-card warn"><b>All garages are full</b><p>Add more spaces with Quick add.</p><button class="btn" data-act="quick-garages">${icon('plus')} Quick add garages</button></div>`;
  if (!open.length) return '';
  return `<div class="park-card"><b>Where can I park?</b>${open.map(g => { const cap = Number(g.capacity) || 0; const label = cap ? `${cap - vehiclesIn(g.id).length} free` : 'no limit'; return `<button data-open-garage="${g.id}"><span>${esc(g.name)}</span><small>${label}</small></button>`; }).join('')}</div>`;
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

// Favourites are always pinned to the top; the chosen sort orders the rest (and the favourites among themselves).
function sortItems(list) {
  const byName = state.sort === 'name';
  return [...list].sort((a, b) => (b.favourite ? 1 : 0) - (a.favourite ? 1 : 0)
    || (byName ? a.name.localeCompare(b.name) : b.createdAt - a.createdAt));
}
const sortSelect = () => `<select data-sort aria-label="Sort">
  <option value="recent" ${state.sort !== 'name' ? 'selected' : ''}>Newest</option>
  <option value="name" ${state.sort === 'name' ? 'selected' : ''}>A–Z</option></select>`;

function viewVehicles() {
  if (!state.vehicles.length && !state.sold.length) return emptyState('car', 'No vehicles yet', 'Got a new ride? Snap a photo of it on screen and register it here.', { act: 'add-vehicle', label: 'Add vehicle' });
  const q = norm(state.q.vehicles);
  if (state.garageFilter === 'sold' && !state.sold.length) state.garageFilter = 'all';
  const f = state.garageFilter;
  if (f === 'sold') return viewSold(q);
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
    .concat(unassigned ? [`<button class="chip ${f === 'none' ? 'on' : ''}" data-filter="none">No garage<b>${unassigned}</b></button>`] : [])
    .concat(state.sold.length ? [soldChip(f)] : []);
  const value = state.vehicles.reduce((n, v) => n + (Number(v.pricePaid) || 0) + (Number(v.modsCost) || 0), 0);
  const stats = `<div class="stats stats-value">
      <div class="stat"><strong>${state.vehicles.length}</strong><span>Vehicles</span></div>
      <div class="stat"><strong>${state.vehicles.filter(v => v.favourite).length}</strong><span>Favourites</span></div>
      <div class="stat"><strong>${money(value)}</strong><span>Collection value</span></div>
    </div>`;
  return `${stats}${searchBar('Search vehicles', `<button class="btn" data-act="add-vehicle" >${icon('plus')} Add without photo</button>` + sortSelect())}
    <div class="chips">${chips.join('')}</div>
    <div class="grid">${list.map(v => vehicleCard(v)).join('')}</div>
    ${list.length ? '' : '<p class="empty">No vehicles match.</p>'}`;
}
const soldChip = f => `<button class="chip ${f === 'sold' ? 'on' : ''}" data-filter="sold">Sold<b>${state.sold.length}</b></button>`;
const costOf = v => (Number(v.pricePaid) || 0) + (Number(v.modsCost) || 0);
function viewSold(q) {
  const list = state.sold.filter(v => !q || norm([v.name, v.make, v.model, v.vclass, v.plate, v.notes, v.soldNote].join(' ')).includes(q));
  const takings = state.sold.reduce((n, v) => n + (Number(v.soldPrice) || 0), 0);
  const priced = state.sold.filter(v => v.soldPrice !== '' && v.soldPrice != null);
  const profit = priced.reduce((n, v) => n + (Number(v.soldPrice) || 0) - costOf(v), 0);
  return `<div class="stats stats-value">
      <div class="stat"><strong>${state.sold.length}</strong><span>Sold</span></div>
      <div class="stat"><strong>${money(takings)}</strong><span>Sold for</span></div>
      <div class="stat"><strong class="${profit < 0 ? 'neg' : ''}">${profit < 0 ? '−' : ''}${money(Math.abs(profit))}</strong><span>Profit</span></div>
    </div>${searchBar('Search sold vehicles')}
    <div class="chips"><button class="chip" data-filter="all">All<b>${state.vehicles.length}</b></button>${soldChip('sold')}</div>
    <div class="grid">${list.map(v => vehicleCard(v)).join('')}</div>
    ${list.length ? '' : '<p class="empty">No sold vehicles match.</p>'}`;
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
    ${v.soldAt ? '<span class="sold-badge">Sold</span>' : ''}
    ${mini ? '' : `<div class="card-sub">${v.soldAt ? esc(['Sold', v.soldPrice !== '' && v.soldPrice != null ? 'for ' + money(v.soldPrice) : '', new Date(v.soldAt).toLocaleDateString()].filter(Boolean).join(' ')) : `${esc(sub)}${sub && g ? ' · ' : ''}${g ? esc(g.name) : ''}`}</div>`}</div></button>`;
}

/* Outfits: in game each character keeps 5 saved outfits, so the tab is two rows of 5 slots. */
const CHARS = ['Jason', 'Lucia'], OUTFIT_SLOTS_N = 5;
const charOf = o => CHARS.find(c => c.toLowerCase() === (o.character || '').trim().toLowerCase()) || '';
const inSlot = (c, n) => state.outfits.find(o => charOf(o) === c && o.slot === n);
const isSlotted = o => charOf(o) && o.slot >= 1 && o.slot <= OUTFIT_SLOTS_N && inSlot(charOf(o), o.slot) === o;
function firstFreeSlot(pref) {
  for (const c of pref ? [pref, ...CHARS.filter(x => x !== pref)] : CHARS)
    for (let n = 1; n <= OUTFIT_SLOTS_N; n++) if (!inSlot(c, n)) return { character: c, slot: n };
  return null;
}
// Older outfits had no slot: put Jason's and Lucia's into their free slots once.
async function placeUnslottedOutfits() {
  const loose = state.outfits.filter(o => charOf(o) && o.slot === undefined).sort((a, b) => a.createdAt - b.createdAt);
  const changed = [];
  for (const o of loose) {
    const c = charOf(o);
    o.slot = 0;
    for (let n = 1; n <= OUTFIT_SLOTS_N; n++) if (!inSlot(c, n)) { o.slot = n; o.character = c; break; }
    changed.push(o);
  }
  if (changed.length) await db.putMany('outfits', changed);
}

function viewOutfits() {
  const rows = CHARS.map(c => {
    const used = state.outfits.filter(o => isSlotted(o) && charOf(o) === c).length;
    const tiles = Array.from({ length: OUTFIT_SLOTS_N }, (_, i) => {
      const n = i + 1, o = inSlot(c, n);
      if (!o) return `<button class="slot-tile empty" data-act="add-outfit" data-char="${c}" data-slot="${n}" aria-label="Add ${c} outfit ${n}">${icon('plus')}<span>${n}</span></button>`;
      const ph = (o.photos || [])[0];
      return `<button class="slot-tile" data-open-outfit="${o.id}"><div class="thumb tall">${ph ? imgTag(ph, 'thumb', o.name) : icon('shirt')}</div><b>${esc(o.name)}</b><span class="slot-n">${n}</span></button>`;
    }).join('');
    return `<section class="char-row"><div class="char-head"><h2>${c}</h2><span>${used} / ${OUTFIT_SLOTS_N}</span></div><div class="slot-grid">${tiles}</div></section>`;
  }).join('');
  const others = state.outfits.filter(o => !isSlotted(o));
  return `${rows}
    ${others.length ? `<div class="section-label">Other saved outfits</div>
      <p class="hint" style="margin:-4px 0 10px">Not in a slot. Open one and tap Edit to give it a slot, or delete it.</p>
      <div class="grid">${others.map(o => outfitCard(o)).join('')}</div>` : ''}`;
}
function outfitCard(o) {
  const photos = o.photos || [];
  return `<button class="card" data-open-outfit="${o.id}">
    <div class="thumb tall">${photos[0] ? imgTag(photos[0], 'thumb', o.name) : icon('shirt')}</div>
    <div class="card-body"><div class="card-title">${esc(o.name)}</div>
    <div class="card-sub">${esc(o.character || '')}</div></div></button>`;
}

/* ================= library (known vehicles & garages from catalog.json) ================= */
// catalog.json ships with the app and is refreshed from the server whenever the phone is online.
async function loadCatalog() {
  try {
    const c = await (await fetch('catalog.json', { cache: 'no-cache' })).json();
    state.catalog = { ...c, vehicles: (c.vehicles || []).map(([make, model, vclass, page]) => [make || '', model, vclass || '', page || '']), garages: (c.garages || []).slice().sort((a, b) => (a.chapter || 99) - (b.chapter || 99) || a.name.localeCompare(b.name)) };
  } catch (e) { console.warn('catalog', e); }
}
const vKey = (make, model) => norm(make).trim() + '|' + norm(model).trim();
const wishFor = ([make, model]) => state.wishlist.find(w => w.id === vKey(make, model));
const ownedVehicles = ([make, model]) => state.vehicles.filter(v => vKey(v.make, v.model) === vKey(make, model));
const soldVehicles = ([make, model]) => state.sold.filter(v => vKey(v.make, v.model) === vKey(make, model));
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

// Story chapter filter: garages that unlock in a later chapter than the player has reached are hidden.
// state.chapter 0 means "show everything". Vehicles have no chapter data, so they are never filtered.
const lockedFor = it => !!(state.chapter && it.chapter && it.chapter > state.chapter);
const isFreeGarage = it => !it.price && !!it.how && !/^Purchase/.test(it.how);
const chapterTag = it => it.chapter ? `<span class="tag ch-tag ${lockedFor(it) ? 'locked' : ''}">Ch ${it.chapter}</span>` : '';
const lockedNote = () => {
  const n = state.catalog.garages.filter(lockedFor).length;
  return n ? `${n} more unlock after Chapter ${state.chapter}.` : '';
};
const chapterLabel = () => state.chapter ? (state.chapter >= 6 ? 'Ch 6+' : `Ch ${state.chapter}`) : 'All ch.';
function openChapterPicker() {
  openSheet(body => {
    const opts = [[0, 'Show everything'], [1, 'Chapter 1'], [2, 'Chapter 2'], [3, 'Chapter 3'], [4, 'Chapter 4'], [5, 'Chapter 5'], [6, 'Chapter 6 or later']];
    body.innerHTML = `${sheetHead('Story progress')}
      <p class="hint" style="margin:-6px 0 12px">Pick the chapter you're on. Garages you can't get yet are hidden from the library, Quick add and the pickers. Vehicles aren't limited by chapter.</p>
      <div class="lib-list">${opts.map(([v, t]) => `<button class="lib-row" data-ch="${v}"><div class="lib-main"><b>${t}</b>${v ? `<small>${state.catalog.garages.filter(g => g.chapter && g.chapter <= v).length} garages & safehouses unlocked</small>` : ''}</div>${state.chapter === v ? `<span class="owned">${icon('check')}</span>` : ''}</button>`).join('')}</div>`;
    wireClose(body);
    $$('[data-ch]', body).forEach(b => b.addEventListener('click', async () => {
      state.chapter = Number(b.dataset.ch);
      localStorage.setItem('chapter', String(state.chapter));
      state.showLocked = false;
      await closeSheet();
      await refreshAll();
      toast(state.chapter ? `Showing what's available by ${b.querySelector('b').textContent}` : 'Showing everything');
    }));
  }, { rebuild: false });
}

function filterCatalog(kind, q, cls = 'all', show = 'all') {
  q = norm(q).trim();
  return state.catalog[kind].map((it, i) => [it, i]).filter(([it]) => {
    if (kind === 'vehicles' && cls !== 'all' && it[2] !== cls) return false;
    if (kind === 'garages' && lockedFor(it) && !state.showLocked) return false;
    const text = kind === 'vehicles' ? it.join(' ') : [it.name, it.area, it.region, it.type, it.how].join(' ');
    if (q && !norm(text).includes(q)) return false;
    if (show === 'wishlist') { if (kind === 'vehicles' && !wishFor(it)) return false; }
    else if (show !== 'all' && isOwned(kind, it) !== (show === 'owned')) return false;
    return true;
  });
}
function libVehicleRow(it, i) {
  const [make, model, vclass] = it;
  const n = ownedVehicles(it).length;
  return `<button class="lib-row" data-lib-v="${i}"><div class="lib-main"><b>${esc(model)}</b><small>${esc([make, vclass].filter(Boolean).join(' · '))}</small></div>
    ${wishFor(it) ? `<span class="wished" title="On your wishlist">${icon('star')}</span>` : ''}
    ${!n && soldVehicles(it).length ? '<span class="tag sold-tag" title="You sold one before">Sold</span>' : ''}
    ${n ? `<span class="owned" title="Owned">${icon('check')}${n > 1 ? n : ''}</span>` : ''}</button>`;
}
function libGarageRow(it, i) {
  const meta = [it.area || it.region, it.spaces ? `${it.spaces} space${it.spaces > 1 ? 's' : ''}` : '', it.price ? money(it.price) : isFreeGarage(it) ? 'Free' : ''].filter(Boolean).join(' · ');
  return `<button class="lib-row ${lockedFor(it) ? 'is-locked' : ''}" data-lib-g="${i}"><div class="lib-main"><b>${esc(it.name)}</b><small>${esc(meta)}</small></div>
    ${lockedFor(it) ? chapterTag(it) : ''}<span class="tag">${esc(it.type)}</span>${ownedGarages(it).length ? `<span class="owned" title="Owned">${icon('check')}</span>` : ''}</button>`;
}
const libRows = (kind, list, grouped) => kind === 'vehicles' ? (grouped ? withClassHeads(list) : list.map(([it, i]) => libVehicleRow(it, i)).join('')) : withChapterHeads(list, libGarageRow);
// Vehicles grouped by class (A to Z), models A to Z inside, with "owned of total" on each heading.
function withClassHeads(list) {
  const groups = new Map();
  for (const e of list) { const c = e[0][2] || 'Other'; if (!groups.has(c)) groups.set(c, []); groups.get(c).push(e); }
  return [...groups.keys()].sort().map(c => {
    const all = state.catalog.vehicles.filter(v => (v[2] || 'Other') === c);
    const own = all.filter(v => isOwned('vehicles', v)).length;
    const rows = groups.get(c).sort((a, b) => a[0][1].localeCompare(b[0][1]));
    return `<div class="ch-head"><span>${esc(c)}</span><span class="ch-count">${own} / ${all.length}</span></div>` + rows.map(([it, i]) => libVehicleRow(it, i)).join('');
  }).join('');
}
// Garages are sorted by chapter; put a small heading above each chapter's group.
function withChapterHeads(list, row) {
  let last;
  return list.map(([it, i]) => {
    const head = it.chapter !== last ? `<div class="ch-head">${it.chapter ? `Chapter ${it.chapter}` : 'Side activities'}</div>` : '';
    last = it.chapter;
    return head + row(it, i);
  }).join('');
}
const classChips = cls => {
  const classes = [...new Set(state.catalog.vehicles.map(v => v[2]).filter(Boolean))].sort();
  const n = c => state.catalog.vehicles.filter(v => c === 'all' || v[2] === c).length;
  return `<div class="chips">${['all', ...classes].map(c => `<button class="chip ${cls === c ? 'on' : ''}" data-lib-cls="${esc(c)}">${c === 'all' ? 'All classes' : esc(c)}<b>${n(c)}</b></button>`).join('')}</div>`;
};

// You can only keep as many vehicles as your garages have spaces, so the Library
// measures against garage spaces, not against every model in the game.
function spacesCard(models, total) {
  const kept = state.vehicles.length;
  const spaces = state.garages.reduce((n, g) => n + (Number(g.capacity) || 0), 0);
  const noLimit = state.garages.some(g => !(Number(g.capacity) > 0));
  const sub = `${models} different model${models === 1 ? '' : 's'} · ${total} in the game`;
  if (!state.garages.length) return `<div class="lib-progress"><div><strong>${kept}</strong> vehicle${kept === 1 ? '' : 's'} registered</div>
    <p class="lib-sub">${sub}. Add your garages to see how many spaces you have.</p></div>`;
  const pct = spaces ? Math.min(100, kept / spaces * 100) : 0;
  return `<div class="lib-progress"><div><strong>${kept}</strong> of ${spaces}${noLimit ? '+' : ''} garage spaces used</div>
    <div class="cap ${spaces && kept >= spaces ? 'full' : ''}"><i style="width:${pct}%"></i></div>
    <p class="lib-sub">${sub}. Each vehicle needs a free garage space to register.</p></div>`;
}

function viewLibrary() {
  const L = state.lib, kind = L.kind, cat = state.catalog[kind];
  const seg = `<div class="seg"><button data-lib-kind="vehicles" class="${kind === 'vehicles' ? 'on' : ''}">Vehicles</button><button data-lib-kind="garages" class="${kind === 'garages' ? 'on' : ''}">Garages</button></div>`;
  if (!cat.length) return seg + emptyState('book', 'Library not loaded', 'Open the app once while online so the library can download.');
  // Garages hidden by the chapter filter don't count towards the totals.
  const pool = kind === 'garages' ? cat.filter(it => !lockedFor(it) || state.showLocked) : cat;
  const owned = pool.filter(it => isOwned(kind, it)).length;
  const list = filterCatalog(kind, state.q.library, kind === 'vehicles' ? L.cls : 'all', L.show);
  const wishN = kind === 'vehicles' ? cat.filter(it => wishFor(it)).length : 0;
  const shows = [['all', 'All', pool.length], ['owned', 'Owned', owned], ['missing', kind === 'vehicles' ? 'Not owned' : 'Missing', pool.length - owned], ...(kind === 'vehicles' ? [['wishlist', 'Wishlist', wishN]] : [])];
  const show = `<div class="show-seg" role="tablist" style="grid-template-columns:repeat(${shows.length},1fr)">${shows.map(([v, t, c]) => `<button role="tab" aria-selected="${L.show === v}" class="${L.show === v ? 'on' : ''}" data-lib-show="${v}">${t}<small>${c}</small></button>`).join('')}</div>`;
  const emptyMsg = L.show === 'owned' ? 'Nothing owned here yet. Tap a model under All to add it.' : L.show === 'wishlist' ? 'No wishlist yet. Open a model and tap "Want it".' : 'No matches.';
  return `${seg}
    ${kind === 'vehicles' ? spacesCard(owned, pool.length) : `<div class="lib-progress"><div><strong>${owned}</strong> of ${pool.length} garages & safehouses owned${pool.length < cat.length ? ` <span class="lib-sub">(${cat.length - pool.length} more in later chapters)</span>` : ''}</div>
      <div class="cap"><i style="width:${pool.length ? owned / pool.length * 100 : 0}%"></i></div></div>`}
    ${kind === 'garages' ? `<div class="btn-row" style="margin-bottom:12px"><button class="btn primary" data-act="quick-garages">${icon('plus')} Quick add</button><button class="btn" data-act="garage-map">${icon('pin')} Map</button></div>` : ''}
    ${searchBar(kind === 'vehicles' ? 'Search model or make' : 'Search garages or areas')}
    ${show}
    ${kind === 'vehicles' ? classChips(L.cls) : ''}
    <div class="lib-list">${libRows(kind, list, L.cls === 'all') || `<p class="empty">${emptyMsg}</p>`}</div>
    ${kind === 'garages' && lockedNote() ? `<button class="locked-note" data-act="toggle-locked">${state.showLocked ? 'Hide garages from later chapters' : esc(lockedNote()) + ' Show them'}</button>` : ''}
    <p class="hint lib-src">${esc(state.catalog.note || '')} ${state.catalog.updated ? 'Updated ' + esc(state.catalog.updated) + '.' : ''} Tap anything to add it.</p>`;
}

function openLibraryVehicle(i) {
  openSheet(body => {
    const it = state.catalog.vehicles[i];
    const [make, model, vclass, page] = it;
    const mine = ownedVehicles(it);
    const wish = wishFor(it);
    body.innerHTML = `${sheetHead('Library')}
      <div class="detail-title"><div><h2>${esc(model)}</h2><p>${esc(make)}</p></div></div>
      <div class="tags">${vclass ? `<span class="tag accent">${esc(vclass)}</span>` : ''}<span class="tag">${mine.length ? `You own ${mine.length}` : 'Not owned yet'}</span>${soldVehicles(it).length ? `<span class="tag sold-tag">Sold ${soldVehicles(it).length} before</span>` : ''}</div>
      ${mine.length ? `<div class="mini-grid">${mine.map(v => vehicleCard(v, true)).join('')}</div>` : ''}
      ${soldVehicles(it).length ? `<div class="section-label">Sold before</div><div class="mini-grid">${soldVehicles(it).map(v => vehicleCard(v, true)).join('')}</div>` : ''}
      <button class="btn block wish-btn ${wish ? 'on' : ''}" data-wish aria-pressed="${wish ? 'true' : 'false'}">${icon(wish ? 'star' : 'starOff')} ${wish ? 'On your wishlist' : 'Want it'}</button>
      ${wish ? `<label class="field"><span>Where to find it</span><input type="text" data-wish-note maxlength="200" value="${esc(wish.note || '')}" placeholder="e.g. Sold at the docks"></label>` : ''}
      ${vehicleLinks(make, model, page)}
      <button class="btn primary block" data-add>${icon('plus')} ${mine.length ? 'Add another' : 'Add to my vehicles'}</button>`;
    wireClose(body);
    $$('[data-open-vehicle]', body).forEach(b => b.addEventListener('click', () => openVehicle(b.dataset.openVehicle)));
    $('[data-wish]', body).onclick = async () => {
      const cur = wishFor(it);
      if (cur) await db.del('wishlist', cur.id);
      else await db.put('wishlist', { id: vKey(make, model), make, model, vclass, note: '', createdAt: Date.now() });
      await refreshAll();
    };
    $('[data-wish-note]', body)?.addEventListener('change', async e => {
      const cur = wishFor(it);
      if (!cur) return;
      await db.put('wishlist', { ...cur, note: e.target.value.trim() });
      state.wishlist = await db.all('wishlist');
      renderView();
    });
    $('[data-add]', body).onclick = () => vehicleForm(null, '', { make, model, vclass, name: [make, model].filter(Boolean).join(' ') });
  });
}

function openLibraryGarage(i) {
  openSheet(body => {
    const it = state.catalog.garages[i];
    const mine = ownedGarages(it);
    const facts = [['Area', it.area], ['Region', it.region], ['Type', it.type], ['Spaces', it.spaces], ['Price', it.price ? money(it.price) : ''], ['How to get', it.how], ['Available from', it.chapter ? `Chapter ${it.chapter}` : 'Side activity (chapter not known)']].filter(f => f[1]);
    body.innerHTML = `${sheetHead('Library')}
      <div class="detail-title"><div><h2>${esc(it.name)}</h2><p>${esc([it.area, it.region].filter(Boolean).join(', '))}</p></div></div>
      <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${miniMap(it)}${garageDetails(it)}${garageLinks(it)}
      ${mine.length ? `<button class="btn block" data-open-mine style="margin-bottom:8px">${icon('check')} In your garages: open it</button>` : `<button class="btn primary block" data-add>${icon('plus')} Add to my garages</button>`}`;
    wireClose(body);
    $('[data-open-mine]', body)?.addEventListener('click', () => openGarage(mine[0].id));
    $('[data-add]', body)?.addEventListener('click', () => garageForm(null, it));
  });
}

// Links out to the fan wiki page (photos, info) and the online map. Images stay on that site; nothing is copied.
const catalogGarageFor = g => state.catalog.garages.find(it => norm(it.name).trim() === norm(g.name).trim());
/* ---------- garage map (CC BY 4.0 tiles from gtadb.org, joined into map/leonida.jpg) ---------- */
// Game coordinates to pixels in map/leonida.jpg (zoom level 2 of the gtadb.org tile set).
const MAP = { w: 1926, h: 2528, src: 'map/leonida.jpg' };
const mapXY = pos => ({ ix: pos.x / 8 + 1376, iy: 1376 - pos.y / 8 });
const PRECISION = { exact: 'Map pin', street: 'Street location', area: 'Rough area only' };
const MAP_CREDIT = `Map: GTA VI Map Tiles, <a href="https://github.com/rolux/gtadb.org" target="_blank" rel="noopener">gtadb.org and all contributors</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, joined into one image.`;

function miniMap(it) {
  if (!it?.pos) return '';
  const { ix, iy } = mapXY(it.pos);
  const k = 0.55;
  return `<button class="minimap" data-map-focus="${esc(it.name)}" aria-label="Open the garage map">
    <img src="${MAP.src}" alt="" style="width:${Math.round(MAP.w * k)}px;left:calc(50% - ${Math.round(ix * k)}px);top:calc(50% - ${Math.round(iy * k)}px)">
    <span class="pin focus ${it.pos.p === 'area' ? 'area' : ''}" style="left:50%;top:50%"></span>
    <span class="minimap-label">${PRECISION[it.pos.p] || ''} · tap for full map</span></button>`;
}

function openGarageMap(focus = '') {
  let z = 0.55, mineOnly = false;
  openSheet(body => {
    body.innerHTML = `${sheetHead('Garage map')}
      <div class="map-tools">
        <button class="btn" data-zoom="-1" aria-label="Zoom out">−</button><button class="btn" data-zoom="1" aria-label="Zoom in">+</button>
        <label class="toggle"><input type="checkbox" data-mine> Mine only</label>
      </div>
      <div class="map-view"><div class="map-inner"><img src="${MAP.src}" alt="Map of Leonida"><div class="map-pins"></div></div></div>
      <div class="map-pop"><p class="hint">Tap a pin. Pink = yours. Dashed rings mark a rough area only.</p></div>
      <p class="hint map-credit">${MAP_CREDIT} Garage positions are community estimates.</p>`;
    wireClose(body);
    const view = $('.map-view', body), inner = $('.map-inner', body), pins = $('.map-pins', body), pop = $('.map-pop', body);
    const list = () => state.catalog.garages.map((it, i) => [it, i]).filter(([it]) => it.pos && (!lockedFor(it) || state.showLocked) && (!mineOnly || ownedGarages(it).length));
    const draw = () => {
      pins.innerHTML = list().map(([it, i]) => {
        const { ix, iy } = mapXY(it.pos);
        const mine = ownedGarages(it).length > 0;
        return `<button class="pin ${mine ? 'mine' : ''} ${it.pos.p === 'area' ? 'area' : ''} ${it.name === focus ? 'focus' : ''}" data-i="${i}" title="${esc(it.name)}" style="left:${ix / MAP.w * 100}%;top:${iy / MAP.h * 100}%"></button>`;
      }).join('');
    };
    const setZoom = nz => {
      const cx = view.clientWidth / 2, cy = view.clientHeight / 2;
      const rx = (view.scrollLeft + cx) / inner.offsetWidth, ry = (view.scrollTop + cy) / inner.offsetHeight;
      z = Math.max(0.2, Math.min(1.6, nz));
      inner.style.width = MAP.w * z + 'px';
      view.scrollLeft = rx * inner.offsetWidth - cx;
      view.scrollTop = ry * inner.offsetHeight - cy;
    };
    const centreOn = (ix, iy) => { view.scrollLeft = ix * z - view.clientWidth / 2; view.scrollTop = iy * z - view.clientHeight / 2; };
    const show = i => {
      const it = state.catalog.garages[i];
      const mine = ownedGarages(it);
      pop.innerHTML = `<div class="map-card"><div><b>${esc(it.name)}</b><small>${esc([it.area, it.chapter ? `Chapter ${it.chapter}` : '', PRECISION[it.pos.p]].filter(Boolean).join(' · '))}</small></div>
        <button class="btn" data-open>${mine.length ? 'Open' : 'Details'}</button></div>`;
      $('[data-open]', pop).onclick = () => mine.length ? openGarage(mine[0].id) : openLibraryGarage(i);
      $$('.pin', pins).forEach(p => p.classList.toggle('focus', Number(p.dataset.i) === i));
    };
    inner.style.width = MAP.w * z + 'px';
    draw();
    pins.addEventListener('click', e => { const p = e.target.closest('.pin'); if (p) show(Number(p.dataset.i)); });
    $$('[data-zoom]', body).forEach(b => b.onclick = () => setZoom(z * (Number(b.dataset.zoom) > 0 ? 1.4 : 1 / 1.4)));
    $('[data-mine]', body).onchange = e => { mineOnly = e.target.checked; draw(); };
    const start = () => {
      const f = state.catalog.garages.findIndex(it => it.name === focus && it.pos);
      if (f >= 0) { const { ix, iy } = mapXY(state.catalog.garages[f].pos); centreOn(ix, iy); show(f); }
      else centreOn(1376, 1376 - 900 / 8);
    };
    const img = $('img', inner);
    if (img.complete) requestAnimationFrame(start); else img.addEventListener('load', start, { once: true });
  }, { cls: 'map-sheet', rebuild: false });
}
document.addEventListener('click', e => {
  const m = e.target.closest('[data-map-focus]');
  if (m) openGarageMap(m.dataset.mapFocus);
});

function garageDetails(it) {
  if (!it?.details?.length) return '';
  return `<div class="section-label">Good to know</div><ul class="details">${it.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>`;
}
function garageLinks(it) {
  const map = it?.map || state.catalog.mapUrl;
  if (!it?.page && !map) return '';
  const a = (href, ic, label) => `<a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${icon(ic)} ${label}</a>`;
  return `<div class="btn-row link-row">${it?.page ? a(it.page, 'image', 'Photos & info') : ''}${map ? a(map, 'pin', 'Map') : ''}</div>
    <p class="hint">Opens a fan site in your browser.${map ? ` The map shows every ${it?.type === 'Safehouse' ? 'safehouse' : 'garage'}: tap the pin${it ? ` for ${esc(it.name)}` : ''}.` : ''}</p>`;
}

// Fan-site link for a vehicle: the listed page if we have one, otherwise a web search.
const catalogVehicleFor = v => state.catalog.vehicles.find(it => vKey(it[0], it[1]) === vKey(v.make, v.model));
function vehicleLinks(make, model, page) {
  const href = page || 'https://www.google.com/search?q=' + encodeURIComponent(['GTA 6', make, model].filter(Boolean).join(' ')).replace(/%20/g, '+');
  return `<div class="btn-row link-row"><a class="btn" href="${esc(href)}" target="_blank" rel="noopener">${icon('image')} ${page ? 'Photos & info' : 'Search photos & info'}</a></div>
    <p class="hint">Opens a fan site in your browser.</p>`;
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
        : withChapterHeads(list, (it, i) => {
          const owned = ownedGarages(it).length > 0;
          const on = picked.has(i);
          const meta = [it.area || it.region, it.price ? money(it.price) : isFreeGarage(it) ? 'Free' : ''].filter(Boolean).join(' · ');
          return `<button class="lib-row qa-row ${on ? 'on' : ''}" data-i="${i}" ${owned ? 'disabled' : ''} aria-pressed="${on}">
            <span class="qa-check">${owned || on ? icon('check') : ''}</span>
            <div class="lib-main"><b>${esc(it.name)}</b><small>${esc(meta)}</small></div>
            ${owned ? '<span class="owned">Owned</span>' : `<span class="tag">${esc(it.type)}</span>`}</button>`;
        }) || '<p class="empty">No matches.</p>';
      if (cat.length && lockedNote()) results.insertAdjacentHTML('beforeend', `<p class="hint" style="padding:10px 14px;margin:0">${esc(lockedNote())} Change your chapter with the button at the top of the app.</p>`);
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

// Garage capacity: blank/0 = unlimited. "Full" ignores the vehicle given by exceptId.
function isFull(g, exceptId) {
  const cap = Number(g.capacity) || 0;
  return !!cap && vehiclesIn(g.id).filter(x => x.id !== exceptId).length >= cap;
}
function pickSwapOut(g, occupants) {
  return new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done) { done = true; resolve(r); } };
    openSheet((body, s) => {
      s.onClose = () => finish(null);
      body.innerHTML = `${sheetHead('Swap with which car?')}
        <p class="hint" style="margin:-6px 0 12px">${esc(g.name)} is full. Pick the car that moves out.</p>
        <div class="list">${occupants.map(o => `<button class="row" data-swap="${o.id}"><div class="thumb">${o.photos?.[0] ? imgTag(o.photos[0]) : icon('garage')}</div><div class="row-main"><div class="row-title">${esc(o.name)}</div><div class="row-sub">${esc([o.make, o.model].filter(Boolean).join(' '))}</div></div></button>`).join('')}</div>`;
      wireClose(body);
      $$('[data-swap]', body).forEach(b => b.addEventListener('click', async () => { finish(occupants.find(o => o.id === b.dataset.swap)); await closeSheet(); }));
    }, { rebuild: false });
  });
}
async function moveVehicle(v, toId) {
  if ((v.garageId || '') === toId) return;
  const now = Date.now();
  if (!toId) {
    await db.put('vehicles', { ...v, garageId: '', updatedAt: now });
    await refreshAll(); toast('Moved to No garage'); return;
  }
  const g = garageById(toId);
  if (!g) return;
  if (!isFull(g, v.id)) {
    await db.put('vehicles', { ...v, garageId: toId, updatedAt: now });
    localStorage.setItem('lastGarageId', toId);
    await refreshAll(); toast(`Moved to ${g.name}`); return;
  }
  const occ = vehiclesIn(toId).filter(o => o.id !== v.id);
  let out = occ[0];
  if (occ.length > 1) { out = await pickSwapOut(g, occ); if (!out) return; }
  const from = garageById(v.garageId);
  if (!confirm(`${g.name} is full. Swap "${v.name}" with "${out.name}"?\n\n"${out.name}" will go to ${from ? from.name : 'No garage'}.`)) return;
  await db.putMany('vehicles', [{ ...v, garageId: toId, updatedAt: now }, { ...out, garageId: from ? from.id : '', updatedAt: now }]);
  localStorage.setItem('lastGarageId', toId);
  await refreshAll(); toast(`Swapped with ${out.name}`);
}

function openVehicle(id) {
  openSheet((body, s) => {
    const v = state.vehicles.find(x => x.id === id) || state.sold.find(x => x.id === id);
    if (!v) { body.innerHTML = sheetHead('Vehicle removed'); wireClose(body); return; }
    const g = garageById(v.garageId);
    const facts = [
      ['Make', v.make], ['Model', v.model], ['Class', v.vclass], ['Colour', v.colour], ['Plate', v.plate],
      ['Garage', g ? `<button data-goto-garage="${g.id}">${esc(g.name)}</button>` : 'Not stored', true],
      ['Price paid', v.pricePaid !== '' && v.pricePaid != null ? money(v.pricePaid) : ''],
      ['Mods cost', v.modsCost !== '' && v.modsCost != null ? money(v.modsCost) : ''],
      ['Added', new Date(v.createdAt).toLocaleDateString()],
    ].filter(f => f[1]);
    if (v.soldAt) {
      facts.splice(facts.findIndex(f => f[0] === 'Garage'), 1);
      const hasPrice = v.soldPrice !== '' && v.soldPrice != null;
      facts.push(['Sold', new Date(v.soldAt).toLocaleDateString()]);
      if (hasPrice) facts.push(['Sold for', money(v.soldPrice)]);
      if (v.soldNote) facts.push(['Sold to / at', v.soldNote]);
      if (hasPrice && costOf(v)) { const p = Number(v.soldPrice) - costOf(v); facts.push([p < 0 ? 'Loss' : 'Profit', money(Math.abs(p))]); }
    }
    body.innerHTML = `${sheetHead('Vehicle')}
      ${carousel(v.photos)}
      <div class="detail-title"><div><h2>${esc(v.name)}</h2><p>${esc([v.make, v.model].filter(Boolean).join(' '))}</p></div>
        <button class="star-btn ${v.favourite ? 'on' : ''}" data-fav aria-label="Favourite">${icon(v.favourite ? 'star' : 'starOff')}</button></div>
      <dl class="facts">${facts.map(([k, val, raw]) => `<dt>${k}</dt><dd>${raw ? val : esc(val)}</dd>`).join('')}</dl>
      ${v.notes ? `<div class="section-label">Mods & notes</div><div class="notes">${esc(v.notes)}</div>` : ''}
      ${v.make || v.model ? vehicleLinks(v.make, v.model, catalogVehicleFor(v)?.[3]) : ''}
      ${v.soldAt ? '<p class="sold-note">Sold. Kept here as a record; it no longer counts towards your collection or garages.</p>' : ''}
      ${state.garages.length && !v.soldAt ? `<div class="section-label">Move to garage</div>
      <div class="chips wrap" data-move>
        <button class="chip ${v.garageId && g ? '' : 'on'}" data-move-to="">No garage</button>
        ${state.garages.map(x => { const occ = vehiclesIn(x.id).filter(o => o.id !== v.id); const full = isFull(x, v.id); return `<button class="chip ${x.id === v.garageId ? 'on' : ''}" data-move-to="${x.id}">${esc(x.name)}${full ? ` <b>${esc(occ.map(o => o.name).join(', '))}</b>` : ''}</button>`; }).join('')}
      </div>` : ''}
      ${v.soldAt
        ? `<div class="btn-row"><button class="btn" data-unsell>Undo sale</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`
        : `<button class="btn block sell-btn" data-sell>${icon('money')} Sold it</button>
      <div class="btn-row"><button class="btn" data-edit>${icon('edit')} Edit</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`}`;
    wireClose(body);
    wireCarousel(body, v.photos);
    $('[data-sell]', body)?.addEventListener('click', () => sellVehicle(v));
    $('[data-unsell]', body)?.addEventListener('click', async () => {
      const { soldAt, soldPrice, soldNote, ...rest } = v;
      await db.put('vehicles', { ...rest, garageId: '', updatedAt: Date.now() });
      await closeSheet();
      await refreshAll();
      toast('Back in your collection. Pick a garage for it.');
    });
    $$('[data-move-to]', body).forEach(b => b.addEventListener('click', () => moveVehicle(v, b.dataset.moveTo)));
    $('[data-fav]', body).onclick = async () => { await db.put('vehicles', { ...v, favourite: !v.favourite }); refreshAll(); };
    $('[data-edit]', body)?.addEventListener('click', () => vehicleForm(v));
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

function sellVehicle(v) {
  openSheet(body => {
    const g = garageById(v.garageId);
    body.innerHTML = `${sheetHead('Sold it')}
      <p class="hint" style="margin:-4px 0 14px">${esc(v.name)} moves to your Sold list${g ? ` and frees its space in ${esc(g.name)}` : ''}. Photos and notes are kept.</p>
      <form>
        <label class="field"><span>Sold for (optional)</span><input name="soldPrice" inputmode="numeric" placeholder="e.g. 45,000" autocomplete="off"></label>
        ${costOf(v) ? `<p class="hint" style="margin:-4px 0 14px">You paid ${money(costOf(v))} including mods.</p>` : ''}
        <label class="field"><span>Where or who to (optional)</span><input name="soldNote" maxlength="200" placeholder="e.g. Los Santos Customs, or a friend" autocomplete="off"></label>
        <button class="btn primary block" type="submit">Mark as sold</button>
      </form>`;
    wireClose(body);
    $('form', body).addEventListener('submit', async e => {
      e.preventDefault();
      const soldPrice = parseMoney(e.target.soldPrice.value);
      const soldNote = e.target.soldNote.value.trim();
      await db.put('vehicles', { ...v, soldAt: Date.now(), soldPrice, soldNote, garageId: '', favourite: false, updatedAt: Date.now() });
      await closeSheet(); await closeSheet();
      await refreshAll();
      toast(`${v.name} marked as sold`);
    });
  }, { rebuild: false });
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
      ${miniMap(catalogGarageFor(g))}${garageDetails(catalogGarageFor(g))}${garageLinks(catalogGarageFor(g))}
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
      <div class="detail-title"><div><h2>${esc(o.name)}</h2><p>${esc(isSlotted(o) ? `${charOf(o)} · Slot ${o.slot}` : (o.character || 'Not in a slot'))}</p></div></div>
      <div class="btn-row" style="margin-top:14px"><button class="btn" data-edit>${icon('edit')} Edit</button><button class="btn danger" data-del>${icon('trash')} Delete</button></div>`;
    wireClose(body);
    wireCarousel(body, o.photos);
    $('[data-edit]', body).onclick = () => outfitForm(o);
    $('[data-del]', body).onclick = async () => {
      if (!confirm(`Delete outfit "${o.name}" and its photo?`)) return;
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
// initial: optional not-yet-saved photo objects (from processImage) to start with.
function photoPicker(container, existing = [], { max = 12, single = false, aspect = 4 / 3, initial = [] } = {}) {
  let items = existing.filter(Boolean).map(id => ({ id, saved: true }));
  for (const photo of (initial || []).filter(Boolean)) if (!single || !items.length) items.push({ photo });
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
// opts: { photos: [photoObj from processImage], openPicker: true to open the library picker on top }.
function lastGarageDefault() {
  const free = g => { const cap = Number(g.capacity) || 0; return !cap || vehiclesIn(g.id).length < cap; };
  const last = garageById(localStorage.getItem('lastGarageId'));
  if (last && free(last)) return last.id;
  return state.garages.find(free)?.id || '';
}
const parseMoney = x => { const n = parseInt(String(x || '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) ? n : ''; };
function vehicleForm(v = null, presetGarage = '', preset = null, opts = {}) {
  const s = openSheet(body => {
    const b = v || { ...(preset || {}) };
    const gid = v ? v.garageId : (presetGarage || lastGarageDefault());
    if (!v && !b.vclass) { const lc = localStorage.getItem('lastVclass'); if (lc) b.vclass = lc; }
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
      <div class="two">
        <label class="field"><span>Price paid ($)</span><input name="pricePaid" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(b.pricePaid ?? '')}"></label>
        <label class="field"><span>Mods cost ($)</span><input name="modsCost" type="text" inputmode="numeric" autocomplete="off" placeholder="0" value="${esc(b.modsCost ?? '')}"></label>
      </div>
      <label class="field"><span>Mods & notes</span><textarea name="notes" placeholder="Upgrades, livery, where you got it…">${esc(b.notes)}</textarea></label>
      <label class="toggle"><input type="checkbox" name="favourite" ${b.favourite ? 'checked' : ''}> Favourite</label>`, v);
    wireClose(body);
    const picker = photoPicker($('[data-photos]', body), v?.photos, { initial: opts.photos });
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
        pricePaid: parseMoney(fd.get('pricePaid')), modsCost: parseMoney(fd.get('modsCost')),
        garageId: fd.get('garageId'), notes: fd.get('notes').trim(), favourite: fd.get('favourite') === 'on',
        updatedAt: Date.now(),
      };
      if (rec.soldAt) rec.garageId = '';
      const tg = rec.garageId && garageById(rec.garageId);
      if (tg && isFull(tg, rec.id) && !confirm(`${tg.name} is full. Save anyway?`)) {
        const sb = $('button[type=submit]', form); sb.disabled = false; sb.textContent = v ? 'Save changes' : 'Save';
        return;
      }
      rec.photos = await picker.commit();
      await db.put('vehicles', rec);
      const wl = state.wishlist.find(w => w.id === vKey(rec.make, rec.model));
      const ticked = !!wl && !v;
      if (ticked) await db.del('wishlist', wl.id);
      if (rec.garageId) localStorage.setItem('lastGarageId', rec.garageId);
      if (rec.vclass) localStorage.setItem('lastVclass', rec.vclass);
      await closeSheet();
      await refreshAll();
      toast(ticked ? 'Ticked off your wishlist' : v ? 'Vehicle updated' : 'Vehicle registered');
    });
  }, { rebuild: false });
  if (opts.openPicker) $('[data-pick]', s.body).click();
}
function garageFullLabel(g, v) {
  const cap = Number(g.capacity) || 0;
  if (!cap) return '';
  const n = vehiclesIn(g.id).filter(x => x.id !== v?.id).length;
  return n >= cap ? ' (full)' : ` (${cap - n} free)`;
}

function garageForm(g = null, preset = null, opts = {}) {
  openSheet(body => {
    const b = g || (preset ? catalogGarageFields(preset) : {});
    body.innerHTML = formShell(g ? 'Edit garage' : 'New garage', `
      <button type="button" class="btn block lib-pick" data-pick>${icon('book')} Pick from library</button>
      ${field('Name *', 'name', b.name, 'text', 'autocomplete="off" placeholder="e.g. Beach house garage"')}
      <div class="two">${field('Location / area', 'location', b.location, 'text', 'autocomplete="off"')}${field('Spaces', 'capacity', b.capacity, 'number', 'inputmode="numeric" min="0"')}</div>
      <label class="field"><span>Notes</span><textarea name="notes" placeholder="Price paid, upgrades, access…">${esc(b.notes)}</textarea></label>`, g);
    wireClose(body);
    const picker = photoPicker($('[data-photos]', body), [g?.photoId], { single: true, initial: opts.photos });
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

// Outfit: one photo, a name, and which character and slot it's saved in.
function outfitForm(o = null, opts = {}) {
  const at = o && isSlotted(o) ? { character: charOf(o), slot: o.slot }
    : opts.character ? { character: opts.character, slot: opts.slot }
    : (firstFreeSlot(o ? charOf(o) : '') || { character: (o && charOf(o)) || 'Jason', slot: 1 });
  openSheet(body => {
    body.innerHTML = formShell(o ? 'Edit outfit' : 'New outfit', `
      ${field('Outfit name *', 'name', o?.name, 'text', 'autocomplete="off" placeholder="The name you saved it as"')}
      <div class="field"><span>Character</span><div class="seg char-seg">${CHARS.map(c => `<button type="button" data-c="${c}">${c}</button>`).join('')}</div></div>
      <div class="field"><span>Slot</span><div class="slot-pick"></div></div>`, o);
    wireClose(body);
    const first = (o?.photos || []).slice(0, 1);
    const picker = photoPicker($('[data-photos]', body), first, { single: true, aspect: 3 / 4, initial: opts.photos });
    const form = $('form', body);
    let character = at.character, slot = at.slot;
    const drawSlots = () => {
      $('.slot-pick', body).innerHTML = Array.from({ length: OUTFIT_SLOTS_N }, (_, i) => {
        const n = i + 1, occ = inSlot(character, n);
        const taken = occ && occ.id !== o?.id;
        return `<button type="button" class="slot-chip ${n === slot ? 'on' : ''} ${taken ? 'taken' : ''}" data-n="${n}"><b>${n}</b><small>${taken ? esc(occ.name) : 'Empty'}</small></button>`;
      }).join('');
      $$('.slot-chip', body).forEach(b => b.onclick = () => { slot = Number(b.dataset.n); drawSlots(); });
      $$('.char-seg button', body).forEach(b => b.classList.toggle('on', b.dataset.c === character));
    };
    $$('.char-seg button', body).forEach(b => b.onclick = () => { character = b.dataset.c; drawSlots(); });
    drawSlots();
    form.addEventListener('submit', async e => {
      if (!await submitGuard(e, picker, form.name)) return;
      const occ = inSlot(character, slot);
      const bump = occ && occ.id !== o?.id ? occ : null;
      if (bump && !confirm(`${character}'s slot ${slot} has "${bump.name}". Replace it? "${bump.name}" moves to Other saved outfits.`)) {
        const sb = $('button[type=submit]', form); sb.disabled = false; sb.textContent = o ? 'Save changes' : 'Save';
        return;
      }
      const ids = await picker.commit();
      const rec = {
        ...(o || { id: uid(), createdAt: Date.now() }),
        name: form.name.value.trim(), character, slot, updatedAt: Date.now(),
        photos: [...ids, ...(o?.photos || []).slice(1)],
      };
      if (bump) await db.put('outfits', { ...bump, slot: 0, updatedAt: Date.now() });
      await db.put('outfits', rec);
      await closeSheet();
      await refreshAll();
      toast(o ? 'Outfit updated' : 'Outfit saved');
    });
  }, { rebuild: false });
}

/* ================= settings & backup ================= */
const blobToDataURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

/* Password-protected backups: AES-256-GCM with a key from PBKDF2-SHA256. Nothing is stored;
   without the password the file can't be opened by anyone, including us. */
const PBKDF2_ITER = 600000;
const b64 = async buf => (await blobToDataURL(new Blob([buf]))).split(',')[1];
const unb64 = async str => (await fetch('data:application/octet-stream;base64,' + str)).arrayBuffer();
async function backupKey(password, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptBackup(json, password) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await backupKey(password, salt, PBKDF2_ITER);
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(json));
  return JSON.stringify({ app: 'stashbook', encrypted: true, version: 1, cipher: 'AES-256-GCM', kdf: 'PBKDF2-SHA256', iterations: PBKDF2_ITER,
    exportedAt: new Date().toISOString(), salt: await b64(salt), iv: await b64(iv), data: await b64(data) });
}
async function decryptBackup(wrap, password) {
  const key = await backupKey(password, new Uint8Array(await unb64(wrap.salt)), wrap.iterations);
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(await unb64(wrap.iv)) }, key, await unb64(wrap.data));
  return JSON.parse(new TextDecoder().decode(plain));
}

// Ask whether to lock the backup with a password, then export. Resolves true once the file is shared or saved.
function exportBackup() {
  return new Promise(resolve => {
    let started = false;
    const s = openSheet(body => {
      body.innerHTML = `${sheetHead('Export backup')}
        <p class="hint" style="margin:-4px 0 12px">One file with everything, photos included. Add a password if you'll keep it somewhere others could see, like a shared Drive. Leave it blank for no password.</p>
        <form autocomplete="off">
          <label class="field"><span>Password (optional)</span><input name="pw" type="password" autocomplete="new-password" maxlength="128"></label>
          <label class="field pw2" hidden><span>Type it again</span><input name="pw2" type="password" autocomplete="new-password" maxlength="128"></label>
          <p class="hint pw-warn" hidden>Write it down. If the password is forgotten, the backup can't be opened by anyone.</p>
          <p class="pin-err" role="alert"></p>
          <button class="btn primary block" type="submit">${icon('download')} Export</button>
        </form>`;
      wireClose(body);
      const f = $('form', body);
      f.pw.addEventListener('input', () => { const on = !!f.pw.value; $('.pw2', body).hidden = !on; $('.pw-warn', body).hidden = !on; });
      f.onsubmit = async e => {
        e.preventDefault();
        const pw = f.pw.value;
        if (pw && pw.length < 6) { $('.pin-err', body).textContent = 'Use at least 6 characters.'; return; }
        if (pw && pw !== f.pw2.value) { $('.pin-err', body).textContent = "The passwords don't match."; return; }
        started = true;
        const btn = $('button[type=submit]', body); btn.disabled = true; btn.textContent = pw ? 'Locking backup…' : 'Building backup…';
        let ok = false;
        try { ok = await doExport(pw); } catch (err) { console.error(err); toast('Export failed'); }
        if (ok) { localStorage.setItem('lastBackupAt', String(Date.now())); localStorage.removeItem('backupSnoozeUntil'); renderView(); }
        await closeSheet();
        resolve(ok);
      };
    }, { rebuild: false });
    s.onClose = () => { if (!started) resolve(false); };
  });
}
async function doExport(password = '') {
  const photos = await db.all('photos');
  const data = {
    app: 'stashbook', version: 1, exportedAt: new Date().toISOString(),
    garages: state.garages, vehicles: [...state.vehicles, ...state.sold], outfits: state.outfits, wishlist: state.wishlist,
    photos: await Promise.all(photos.map(async p => ({ id: p.id, createdAt: p.createdAt, full: await blobToDataURL(p.full), thumb: await blobToDataURL(p.thumb) }))),
  };
  const name = `stashbook-backup-${new Date().toISOString().slice(0, 10)}${password ? '-locked' : ''}.json`;
  const body = password ? await encryptBackup(JSON.stringify(data), password) : JSON.stringify(data);
  const file = new File([body], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Stashbook backup' }); return true; }
    catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return true;
}

async function importBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { toast('That is not a Stashbook backup'); return; }
  if (data?.app !== 'stashbook') { toast('That is not a Stashbook backup'); return; }
  if (data.encrypted) {
    data = await unlockBackup(data);
    if (!data) return;
  }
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
  await db.putMany('wishlist', data.wishlist || []);
  await refreshAll();
  toast(`Imported ${n} items`);
}

// Ask for a locked backup's password until it opens or the user gives up.
function unlockBackup(wrap) {
  return new Promise(resolve => {
    let done = false;
    const s = openSheet(body => {
      body.innerHTML = `${sheetHead('Locked backup')}
        <p class="hint" style="margin:-4px 0 12px">This backup has a password. Type it to import.</p>
        <form autocomplete="off"><label class="field"><span>Password</span><input name="pw" type="password" autocomplete="current-password" maxlength="128" required></label>
          <p class="pin-err" role="alert"></p>
          <button class="btn primary block" type="submit">Unlock</button></form>`;
      wireClose(body);
      const f = $('form', body);
      setTimeout(() => f.pw.focus(), 300);
      f.onsubmit = async e => {
        e.preventDefault();
        const btn = $('button[type=submit]', body); btn.disabled = true; btn.textContent = 'Unlocking…';
        try {
          const data = await decryptBackup(wrap, f.pw.value);
          done = true; await closeSheet(); resolve(data);
        } catch {
          $('.pin-err', body).textContent = 'Wrong password, or the file is damaged.';
          btn.disabled = false; btn.textContent = 'Unlock'; f.pw.value = ''; f.pw.focus();
        }
      };
    }, { rebuild: false });
    s.onClose = () => { if (!done) resolve(null); };
  });
}

// The Android app opens this site with an android-app:// referrer; remember it for the session.
const APK_URL = 'https://github.com/HOLDM7B33R/stashbook/releases/latest';
if (document.referrer.startsWith('android-app://')) sessionStorage.setItem('inApk', '1');
const IN_APK = sessionStorage.getItem('inApk') === '1';
// iPhone/iPad (iPadOS reports as Mac with touch). Installed = opened from the home screen.
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

// Expandable "how backups work" notes under the Export / Import buttons, with the phone's own tips first.
function backupDetails() {
  const general = `<ul>
      <li>Your garages, vehicles, outfits, sold list and photos live only on this device. Nothing is uploaded.</li>
      <li><b>Export</b> makes one <code>.json</code> file with everything, photos included. Keep it somewhere safe: Drive, iCloud, email to yourself.</li>
      <li>Add a <b>password</b> when exporting to lock the file. Import then asks for it. A forgotten password can't be recovered.</li>
      <li><b>Import</b> adds the backup to what's already here. Anything in both is replaced by the backup's copy, so nothing is doubled and nothing else is removed.</li>
      <li>Moving to a new phone: Export on the old one, open Stashbook on the new one, then Import.</li>
    </ul>`;
  const ios = `<h4>iPhone and iPad</h4><ul>
      <li>Export, then <b>Save to Files</b> and pick iCloud Drive or Google Drive. To restore, Import and pick the file from Files.</li>
      <li>The home screen app and Safari keep <b>separate data</b>. Export in one, Import in the other.</li>
      <li>Use the home screen app: Safari can clear a website's saved data after a few weeks without a visit. Home screen apps are kept.</li>
      <li>Sharing screenshots in from Photos isn't possible on iPhone. Use From gallery in the app.</li>
    </ul>`;
  const android = `<h4>Android</h4><ul>
      <li>Export, then <b>Share</b> and pick Drive, or keep the file in Downloads.</li>
      <li>The Android app and Chrome keep <b>separate data</b>. Export in one, Import in the other.</li>
      <li>Uninstalling the app or clearing Chrome's site data deletes everything here, so Export first.</li>
      <li>Turn on Protected storage above so the phone won't clear your data when space runs low.</li>
    </ul>`;
  return `<details class="more-info"><summary>How backups work</summary>
    ${general}${IS_IOS ? ios + android : android + ios}</details>`;
}

function openSettings() {
  openSheet(async body => {
    const est = await navigator.storage?.estimate?.().catch(() => null);
    const persisted = await navigator.storage?.persisted?.().catch(() => false);
    const mb = b => (b / 1048576).toFixed(1) + ' MB';
    const photoCount = (await db.all('photos')).length;
    const lastBk = Number(localStorage.getItem('lastBackupAt')) || 0;
    body.innerHTML = `${sheetHead('Settings & backup')}
      <div class="setting-row"><div>Saved on this device<small>${state.garages.length} garages · ${state.vehicles.length} vehicles · ${state.outfits.length} outfits · ${photoCount} photos</small></div></div>
      ${est ? `<div class="setting-row"><div>Storage used<small>${mb(est.usage || 0)} of about ${mb(est.quota || 0)} available</small></div></div>` : ''}
      <div class="setting-row"><div>Protected storage<small>${persisted ? 'On: the phone will not clear your data to free space.' : 'Off: the phone may clear data if it runs very low on space.'}</small></div>
        ${persisted ? '' : '<button class="btn" data-persist>Turn on</button>'}</div>
      <div class="section-label">Backup</div>
      <p class="hint" style="margin:0 0 12px">Everything is stored only on this phone. Export a backup now and then, or before you switch phones or clear browser data. ${IS_IOS ? 'Tip: Export, then Save to Files and pick iCloud Drive or Google Drive.' : 'Tip: Export, then Share and pick Drive to save it to Google Drive.'}</p>
      <p class="hint" style="margin:0 0 12px">Last backup: ${lastBk ? esc(new Date(lastBk).toLocaleString()) : 'never'}</p>
      <div class="btn-row" style="margin-bottom:10px">
        <button class="btn" data-export>${icon('download')} Export</button>
        <label class="btn">${icon('upload')} Import<input type="file" accept="application/json,.json" hidden data-import></label>
      </div>
      ${backupDetails()}
      ${IS_IOS ? (STANDALONE ? '' : `<div class="section-label">iPhone app</div>
      <p class="hint" style="margin:0 0 6px">Add Stashbook to your home screen so it opens full screen like an app and works offline:</p>
      <ol class="hint ios-steps"><li>Open this page in <b>Safari</b>.</li><li>Tap <b>Share</b> (the square with an arrow).</li><li>Tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol>
      <p class="hint" style="margin:0 0 10px">The home screen app keeps its own data, separate from Safari: Export here first, then Import in the app.</p>`)
      : IN_APK ? '' : `<div class="section-label">Android app</div>
      <p class="hint" style="margin:0 0 10px">Get Stashbook as an Android app from GitHub. Your data doesn't move over by itself: Export here first, then Import in the app.</p>
      <a class="btn block" href="${APK_URL}" target="_blank" rel="noopener">${icon('download')} Download the Android app</a>`}
      ${IS_IOS ? '' : '<p class="hint" style="margin-top:18px">Tip: install Stashbook, then share screenshots to it from your gallery.</p>'}
      <p class="hint" style="margin-top:10px">Stashbook is a fan-made personal log. Not affiliated with any game publisher.</p>`;
    wireClose(body);
    $('[data-export]', body).onclick = async () => { if (await exportBackup()) closeSheet(); };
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
  const t = e.target.closest('[data-open-vehicle],[data-open-garage],[data-open-outfit],[data-filter],[data-act],[data-lib-v],[data-lib-g],[data-lib-kind],[data-lib-cls],[data-lib-show]');
  // Sheets wire their own buttons; this only handles the main screen.
  if (!t || !t.closest('#view')) return;
  if (t.dataset.openVehicle) openVehicle(t.dataset.openVehicle);
  else if (t.dataset.openGarage) openGarage(t.dataset.openGarage);
  else if (t.dataset.openOutfit) openOutfit(t.dataset.openOutfit);
  else if (t.dataset.filter) { state.garageFilter = t.dataset.filter; renderView(); }
  else if (t.dataset.act === 'backup-now') exportBackup();
  else if (t.dataset.act === 'backup-later') { localStorage.setItem('backupSnoozeUntil', String(Date.now() + 3 * DAY)); renderView(); }
  else if (t.dataset.act === 'add-vehicle') vehicleForm();
  else if (t.dataset.act === 'add-garage') garageForm();
  else if (t.dataset.act === 'quick-garages') openQuickAddGarages();
  else if (t.dataset.act === 'garage-map') openGarageMap();
  else if (t.dataset.act === 'toggle-locked') { state.showLocked = !state.showLocked; renderView(); }
  else if (t.dataset.act === 'add-outfit') outfitForm(null, t.dataset.char ? { character: t.dataset.char, slot: Number(t.dataset.slot) } : {});
  else if (t.dataset.libV) openLibraryVehicle(Number(t.dataset.libV));
  else if (t.dataset.libG) openLibraryGarage(Number(t.dataset.libG));
  else if (t.dataset.libKind) { state.lib.kind = t.dataset.libKind; state.q.library = ''; if (state.lib.show === 'wishlist') state.lib.show = 'all'; renderView(); }
  else if (t.dataset.libCls) { state.lib.cls = t.dataset.libCls; renderView(); }
  else if (t.dataset.libShow) { state.lib.show = t.dataset.libShow; renderView(); }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-sort]')) { state.sort = e.target.value; localStorage.setItem('sort', state.sort); renderView(); }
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
// Vehicles: open the camera straight away (the click must happen synchronously to count as a user gesture).
const cam = document.createElement('input');
cam.type = 'file'; cam.accept = 'image/*'; cam.setAttribute('capture', 'environment'); cam.hidden = true;
document.body.append(cam);
cam.addEventListener('change', async () => {
  const file = cam.files[0];
  cam.value = '';
  if (!file) return;
  try {
    const cropped = await openCropper(file, 4 / 3);
    const photo = await processImage(cropped || file);
    vehicleForm(null, '', null, { photos: [photo], openPicker: true });
  } catch (e) { console.error(e); toast('Could not read that image'); }
});
$('#fab').addEventListener('click', () => {
  if (state.tab === 'vehicles') cam.click();
  else if (state.tab === 'outfits' && !firstFreeSlot()) toast('All 10 outfit slots are full. Open one to replace it.');
  else ({ garages: openQuickAddGarages, outfits: () => outfitForm() })[state.tab]?.();
});
$('#settingsBtn').addEventListener('click', openSettings);
$('#chapterBtn').addEventListener('click', openChapterPicker);

/* ================= photos shared into the app (Web Share Target) ================= */
async function readShareInbox() {
  const blobs = [];
  try {
    const cache = await caches.open('stashbook-share-inbox');
    const keys = await cache.keys();
    keys.sort((a, b) => a.url.localeCompare(b.url, undefined, { numeric: true }));
    for (const k of keys) { const r = await cache.match(k); if (r) blobs.push(await r.blob()); await cache.delete(k); }
  } catch (e) { console.warn('share inbox', e); }
  return blobs;
}
async function handleShare() {
  const blobs = await readShareInbox();
  history.replaceState(history.state, '', location.pathname + location.hash);
  if (!blobs.length) { toast('No photos received'); return; }
  openSheet(body => {
    body.innerHTML = `${sheetHead('Add shared photo')}
      <p class="hint" style="margin:-6px 0 12px">${blobs.length} photo${blobs.length > 1 ? 's' : ''} received. What are they for?</p>
      <div class="btn-row"><button class="btn" data-share="vehicle">Vehicle</button><button class="btn" data-share="outfit">Outfit</button><button class="btn" data-share="garage">Garage</button></div>`;
    wireClose(body);
    $$('[data-share]', body).forEach(btn => btn.onclick = async () => {
      const kind = btn.dataset.share;
      await closeSheet();
      try {
        const aspect = kind === 'outfit' ? 3 / 4 : 4 / 3;
        const photos = [];
        if (blobs.length === 1) {
          const cropped = await openCropper(blobs[0], aspect);
          photos.push(await processImage(cropped || blobs[0]));
        } else {
          for (const b of blobs) photos.push(await processImage(b));
        }
        if (kind === 'vehicle') vehicleForm(null, '', null, { photos });
        else if (kind === 'outfit') outfitForm(null, { photos });
        else garageForm(null, null, { photos });
      } catch (e) { console.warn(e); toast('Could not read that photo'); }
    });
  });
}

(async () => {
  await Promise.all([load(), loadCatalog()]);
  renderView();
  if (new URLSearchParams(location.search).has('share')) handleShare();
  // Ask once to keep data safe from automatic cleanup (silently granted for installed apps on Android).
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e));
  }
})();

// Keep sticky list headings just below the sticky app header.
{
  const top = document.querySelector('.top');
  if (top && 'ResizeObserver' in window) new ResizeObserver(() => document.documentElement.style.setProperty('--top-h', top.offsetHeight + 'px')).observe(top);
}

// Keyboard: where the browser doesn't shrink the page for the on-screen keyboard,
// lift open sheets by the keyboard's height so their lists stay visible.
if (window.visualViewport) {
  const vv = window.visualViewport;
  const fitKeyboard = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    document.documentElement.style.setProperty('--kb', (kb > 80 ? kb : 0) + 'px');
  };
  vv.addEventListener('resize', fitKeyboard);
  vv.addEventListener('scroll', fitKeyboard);
}
