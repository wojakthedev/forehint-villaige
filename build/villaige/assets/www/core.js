/* Villaige core: icons, router, helpers, shared components */
var APP = document.getElementById('app');
var CB = [];
function on(fn) { CB.push(fn); return 'onclick="event.stopPropagation();CB[' + (CB.length - 1) + '](event,this)"'; }
function fnRef(fn) { CB.push(fn); return 'CB[' + (CB.length - 1) + ']'; }
function lp(fn, tap) {
  var a = fnRef(fn), b = tap ? fnRef(tap) : 'null';
  return 'ontouchstart="LP.s(event,' + a + ')" ontouchend="LP.e(event,' + b + ',this)" ontouchmove="LP.c()" onmousedown="LP.s(event,' + a + ')" onmouseup="LP.e(event,' + b + ',this)" onmouseleave="LP.c()"';
}
var LP = { t: null, f: 0,
  s: function (e, fn) { LP.f = 0; clearTimeout(LP.t); LP.t = setTimeout(function () { LP.f = 1; vib(25); fn(e); }, 480); },
  e: function (e, tap, el) { clearTimeout(LP.t); if (!LP.f && tap) { if (e.type === 'touchend') e.preventDefault(); tap(e, el); } LP.f = 0; },
  c: function () { clearTimeout(LP.t); } };
function ls(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('vl_' + k)); localStorage.setItem('vl_' + k, JSON.stringify(v)); } catch (e) { return null; } }
function vib(ms) { try { if (window.Android) Android.vibrate(ms || 12); else if (navigator.vibrate) navigator.vibrate(ms || 12); } catch (e) { } }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function U(id) { return id === 'me' ? DB.me : DB.users[id]; }
function first(id) { return U(id).name.split(' ')[0]; }
function fmt(n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + 'k' : '' + n; }
function num(n) { return n.toLocaleString('en-US'); }

/* ---------- icons (rounded line set) ---------- */
var IC = {
  home: '<path d="M3 10.2 12 3l9 7.2V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.5H9v6.5H4.5A1.5 1.5 0 0 1 3 20z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
  msg: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  qr: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M14 14h3v3h-3zM21 14v.01M14 21h.01M17.5 21H21v-3.5"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  back: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', down: '<path d="m6 9 6 6 6-6"/>',
  more: '<circle cx="12" cy="5" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="12" cy="19" r="1.2"/>',
  moreh: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
  smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  radar: '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34M4 6h.01M2.29 9.62A10 10 0 1 0 21.31 8.35M16.24 7.76A6 6 0 1 0 8.23 16.67M12 18h.01M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
  spark: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/><path d="M19 3v4M17 5h4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  star: '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0z"/>',
  compare: '<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7M11 18H8a2 2 0 0 1-2-2V9"/>',
  brief: '<rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  swap: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', check: '<path d="M20 6 9 17l-5-5"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2.5"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61M2 2l20 20"/>',
  userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>',
  userx: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="m17 8 5 5M22 8l-5 5"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
  sprout: '<path d="M7 20h10M12 20v-9"/><path d="M12 11C12 7.5 9.5 5 5 5c0 4 2.5 6 7 6zM12 11c0-3.5 2.5-6.5 7-6.5 0 4.2-2.5 6.5-7 6.5z"/>',
  scan: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="12" r="3.2"/>',
  checkin: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 14l2 2 4-4"/>',
  lifebuoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 14.83l4.24 4.24M14.83 9.17l4.24-4.24M4.93 19.07l4.24-4.24"/>',
  building: '<path d="M3 21h18M5 21V10M19 21V10M9 21v-6h6v6M12 3 3 8h18z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  badge: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76z"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
  poke: '<path d="M18 11V6a2 2 0 0 0-4 0v0M14 10V4a2 2 0 0 0-4 0v2M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  gavel: '<path d="m14 13-7.5 7.5a2.12 2.12 0 0 1-3-3L11 10M16 16l6-6M8 8l6-6M9 7l8 8M21 11l-8-8"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m22 7-10 6L2 7"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  trash: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
  film: '<rect x="2" y="2" width="20" height="20" rx="2.5"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
  music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  quote: '<path d="M3 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2H4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .01-1 1.03V20c0 1 0 1 1 1zM15 21c3 0 7-1 7-8V5c0-1.25-.76-2.02-2-2h-4c-1.25 0-2 .75-2 1.97V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/>',
  help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3zM12 9v4M12 17h.01"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2zM9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  voice: '<path d="M11 5 6 9H2v6h4l5 4zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14"/>',
  play: '<path d="m6 3 14 9-14 9z"/>',
  ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
  refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8M21 3v5h-5"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  heartplus: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/><path d="M12 9v6M9 12h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  create: '<rect x="3" y="3" width="18" height="18" rx="6"/><path d="M12 8v8M8 12h8"/>',
  wallet: '<path d="M19 7V5.5A1.5 1.5 0 0 0 17.5 4h-12A2.5 2.5 0 0 0 3 6.5v11A2.5 2.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V16"/><path d="M3 6.5A2.5 2.5 0 0 0 5.5 9h13A1.5 1.5 0 0 1 20 10.5V16h-4a2.5 2.5 0 0 1 0-5h4"/>',
  paw: '<circle cx="6" cy="10" r="2"/><circle cx="10" cy="5.5" r="2"/><circle cx="14" cy="5.5" r="2"/><circle cx="18" cy="10" r="2"/><path d="M12 12c-3 0-6 3.6-6 6.2C6 20 7.5 21 9 21c1.2 0 2-.6 3-.6s1.8.6 3 .6c1.5 0 3-1 3-2.8 0-2.6-3-6.2-6-6.2z"/>',
  video: '<rect x="2" y="6" width="14" height="12" rx="3"/><path d="m16 10.5 6-3.5v10l-6-3.5"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2.5"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20M6 15h4"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'
};
function ic(n, c) { return '<svg class="i ' + (c || '') + '" viewBox="0 0 24 24">' + (IC[n] || '') + '</svg>'; }

/* ---------- brand ---------- */
/* logo(w) = wordmark; logo(w, cls, 1) = wordmark + "people search engine" tagline (new client logo) */
function logo(w, cls, tag) { return '<svg class="logo ' + (cls || '') + (tag ? ' tagged' : '') + '" viewBox="' + (tag ? '8 0 756 262' : '10 -2 740 250') + '" style="width:' + w + 'px">' + LOGO_PATHS + '</svg>'; }
var MARK = (function () {
  var m = LOGO_PATHS.match(/<(?:path|circle|rect)[^>]*\/>/g) || [];
  return m.filter(function (p) { return /M192\.23|cx="226\.24"|M214\.56/.test(p); }).join('');
})();
function mark(w, inkColor, dotColor) {
  return '<svg viewBox="12 36 240 182" style="width:' + w + 'px">' + MARK.replace(/class="lg-ink"/g, 'fill="' + (inkColor || '#fff') + '"').replace('cx="226.24"', 'fill="' + (dotColor || '#c1d7f4') + '" cx="226.24"') + '</svg>';
}

/* ---------- avatar ---------- */
var AVC = ['#5B7DB1', '#3E8E7E', '#B46A55', '#7A6AA8', '#C08A2E', '#4C8AB8'];
function av(id, s, o) {
  var u = typeof id === 'string' ? U(id) : id; s = s || 44; o = o || {};
  var ini = u.name.split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('');
  var bg = AVC[u.name.length % AVC.length];
  return '<div class="av' + (u.jailed || o.jail ? ' jail' : '') + '" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .36) + 'px">' +
    '<div class="ph" style="background:' + bg + '">' + ini + '</div>' + (u.photo ? '<img src="' + u.photo + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
    (o.mood ? '<span class="mb">' + u.mood + '</span>' : '') + (o.online && u.online ? '<span class="on-dot"></span>' : '') + '</div>';
}
function ring(id, s, seen, o) { return '<div class="ring' + (seen ? ' seen' : '') + '"><div class="inner">' + av(id, s, o) + '</div></div>'; }

/* ---------- router ---------- */
var ST = { stack: [], dark: !!ls('dark'), poked: {}, filter: 'All', tribeSeg: 'All', mood: { who: 'Everyone' }, purpose: 'All', trackMe: { u1: 1, u5: 1 }, share: 'Anonymously' };
var TABS = { home: 1, tribe: 1, grow: 1 };
var FULL = /^<div class="(chat|onb|splash|scanx)/;
var WASHED = { home: 1, tribe: 1, grow: 1, letters: 1 }, DARKSCR = { camscan: 1, qrscan: 1 };
var SCR = {}, AFT = {}, TIMERS = [];
function cur() { return ST.stack[ST.stack.length - 1]; }
function clearTimers() { TIMERS.forEach(function (t) { clearInterval(t); clearTimeout(t); }); TIMERS = []; }
function render(anim, keepScroll) {
  clearTimers();
  var c = cur(), old = APP.querySelector('.scr'), st = keepScroll && old ? old.scrollTop : 0;
  var html = SCR[c.n](c.p || {});
  var full = FULL.test(html);
  APP.innerHTML = (full ? html : '<div class="scr ' + (TABS[c.n] ? 'tabbed ' : '') + (anim || '') + '">' + html + '</div>') + (TABS[c.n] ? navHTML(c.n) : '');
  if (keepScroll) { var n = APP.querySelector('.scr'); if (n) n.scrollTop = st; }
  if (AFT[c.n]) AFT[c.n](c.p || {});
  var sb = DARKSCR[c.n] ? '#000000' : ST.dark ? (WASHED[c.n] || c.n === 'splash' || c.n === 'onb' ? '#1B2840' : '#0E0F11') : (WASHED[c.n] || c.n === 'splash' || c.n === 'onb' || c.n === 'auth' ? '#c1d7f4' : '#F4F5F7');
  try { if (window.Android && Android.statusBar) Android.statusBar(sb); } catch (e) { }
}
function go(n, p) { closeSheet(true); ST.stack.push({ n: n, p: p || {} }); render('in'); }
function reset(n, p) { closeSheet(true); ST.stack = [{ n: n, p: p || {} }]; render('fade'); }
function back() { if (closeSheet()) return true; if (ST.stack.length > 1) { ST.stack.pop(); render('back-in'); return true; } if (cur().n !== 'home' && TABS[cur().n]) { reset('home'); return true; } return false; }
function refresh() { render('', true); }
window.fhBack = back;

/* bottom bar: Home · Tribe · [Scan] · Grow · Create — Scan is the big centre button */
function navHTML(a) {
  var items = [['home', 'home', 'Home'], ['tribe', 'users', 'Tribe'], ['scan', 'scan', 'Scan'], ['grow', 'sprout', 'Grow'], ['create', 'create', 'Create']];
  return '<nav class="nav">' + items.map(function (it) {
    var fn = it[0] === 'scan' ? function () { vib(14); openScan(); } : it[0] === 'create' ? createSheet : function () { if (a !== it[0]) { vib(8); reset(it[0]); } };
    if (it[0] === 'scan') return '<button class="scanb" ' + on(fn) + ' aria-label="Scan"><span class="sbig">' + ic('scan') + '<i class="lvr"></i></span><span class="lb">Scan</span></button>';
    return '<button class="' + (a === it[0] ? 'on' : '') + '" ' + on(fn) + ' aria-label="' + it[2] + '">' + ic(it[1]) + '<span class="lb">' + it[2] + '</span></button>';
  }).join('') + '</nav>';
}

/* ---------- sheets / toast / dialog ---------- */
function sheet(html, opt) {
  closeSheet(true);
  var b = document.createElement('div'); b.className = 'backdrop'; b.onclick = function () { closeSheet(); };
  var s = document.createElement('div'); s.className = 'sheet' + (opt && opt.cls ? ' ' + opt.cls : ''); s.innerHTML = '<div class="grab"></div>' + html;
  if (opt && opt.still) { s.style.animation = 'none'; b.style.animation = 'none'; }
  APP.appendChild(b); APP.appendChild(s);
  if (opt && opt.after) opt.after(s);
  sheetSwipe(s, b);
  return s;
}
/* v8: drag a sheet down (or up) to close it */
function sheetSwipe(s, b) {
  var y0 = null, dy = 0, dir = 0, t0 = 0;
  s.addEventListener('touchstart', function (e) {
    y0 = e.touches.length > 1 || e.target.closest('input[type=range],textarea') ? null : e.touches[0].clientY; dy = 0; dir = 0; t0 = Date.now();
  }, { passive: true });
  s.addEventListener('touchmove', function (e) {
    if (y0 == null) return; var d = e.touches[0].clientY - y0;
    if (!dir) {
      if (Math.abs(d) < 8) return;
      if (d > 0 && s.scrollTop <= 0) dir = 1; else if (d < 0 && s.scrollTop + s.clientHeight >= s.scrollHeight - 1) dir = -1; else { y0 = null; return; }
      y0 = e.touches[0].clientY; d = 0; s.style.animation = 'none';
    }
    e.preventDefault(); dy = dir > 0 ? Math.max(0, d) : Math.min(0, d);
    s.style.transition = 'none'; s.style.transform = 'translateY(' + dy + 'px)';
    if (b) b.style.opacity = Math.max(.2, 1 - Math.abs(dy) / 400);
  }, { passive: false });
  s.addEventListener('touchend', function () {
    if (y0 == null || !dir) { y0 = null; return; }
    var fast = Math.abs(dy) / (Date.now() - t0) > .5; y0 = null;
    if (Math.abs(dy) > 90 || (fast && Math.abs(dy) > 30)) closeSheet(false, dir < 0);
    else { s.style.transition = 'transform .2s'; s.style.transform = 'none'; if (b) { b.style.transition = 'opacity .2s'; b.style.opacity = 1; } }
  });
}
function closeSheet(instant, up) {
  var s = APP.querySelector('.sheet'), b = APP.querySelector('.backdrop');
  if (!s) return false;
  if (instant) { s.remove(); b && b.remove(); return true; }
  s.style.transition = 'transform .22s'; s.style.transform = up ? 'translateY(' + -APP.clientHeight + 'px)' : 'translateY(100%)'; b && (b.style.opacity = 0, b.style.transition = 'opacity .22s');
  setTimeout(function () { s.remove(); b && b.remove(); }, 220); return true;
}
var toastT;
function toast(msg, undo) {
  var o = APP.querySelector('.toast'); o && o.remove(); clearTimeout(toastT);
  var t = document.createElement('div'); t.className = 'toast';
  t.innerHTML = '<span>' + msg + '</span>' + (undo ? '<button>Undo</button>' : '');
  if (undo) t.querySelector('button').onclick = function () { t.remove(); undo(); };
  APP.appendChild(t); toastT = setTimeout(function () { t.remove(); }, 2600);
}
function confirmSheet(title, text, okLabel, ok, danger) {
  sheet('<h3>' + title + '</h3><p class="c-m" style="margin:8px 0 18px">' + text + '</p>' +
    '<button class="btn ' + (danger ? 'danger' : '') + '" ' + on(function () { closeSheet(true); ok(); }) + '>' + okLabel + '</button>' +
    '<button class="btn ghost mt" ' + on(function () { closeSheet(); }) + '>Cancel</button>');
}

/* ---------- shared components ---------- */
function topBar(title, right, opt) {
  opt = opt || {};
  return '<div class="top">' + (opt.noBack ? '' : '<button class="ibtn" ' + on(back) + ' aria-label="Back">' + ic('back') + '</button>') +
    '<div class="ttl">' + title + '</div>' + (right || '') + '</div>';
}
function hintText(s) {
  var t = s.r + s.o + s.g; if (!t) return 'Waiting for your Tribe’s signals…';
  if (s.g / t >= .5) return 'It’s a <b>Green Signal</b> — go for it!';
  if (s.r / t >= .5) return 'It’s a <b>Red Signal</b> — pause and rethink.';
  return '<b>Mixed signals</b> — give it a little more thought.';
}
function hintBox(s) { return ''; }
function hintBoxOld(s) { return '<div class="hint"><div class="mk">' + mark(20) + '</div><div>' + hintText(s) + '</div></div>'; }
function bar3(s) {
  var t = s.r + s.o + s.g || 1;
  return '<div class="bar3">' + ['r', 'o', 'g'].map(function (c) { return s[c] ? '<i class="' + c + '" style="flex:' + s[c] + ' 1 0"></i>' : ''; }).join('') + (s.r + s.o + s.g ? '' : '<i style="flex:1;background:var(--line)"></i>') + '</div>';
}
function gauge(v, label, color, shown) {
  var L = Math.PI * 80, d = L * Math.min(100, v) / 100;
  return '<div class="gauge"><svg viewBox="0 0 200 118"><path d="M20 100a80 80 0 0 1 160 0" fill="none" stroke="var(--line)" stroke-width="16" stroke-linecap="round"/>' +
    '<path class="gp" d="M20 100a80 80 0 0 1 160 0" fill="none" stroke="' + (color || 'var(--blue)') + '" stroke-width="16" stroke-linecap="round" stroke-dasharray="' + d + ' ' + L + '"/></svg>' +
    '<div class="gv"><b>' + (shown == null ? v : shown) + '</b><span class="small c-m">' + (label || '') + '</span></div></div>';
}
function cdRing(size, pct, inner) {
  var r = size / 2 - 4, L = 2 * Math.PI * r;
  return '<div class="cd" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="5"/><circle class="cdr" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--blue)" stroke-width="5" stroke-linecap="round" stroke-dasharray="' + (L * pct) + ' ' + L + '"/></svg>' + inner + '</div>';
}
function qrSVG(seed, size) {
  var n = 25, s = seed || 7, rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }, out = '';
  var finder = function (x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" rx="1.6" fill="#212121"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" rx="1" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" rx=".8" fill="#212121"/>'; };
  for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
    if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) continue;
    if (x > 9 && x < 15 && y > 9 && y < 15) continue;
    if (rnd() > .52) out += '<rect x="' + x + '" y="' + y + '" width=".92" height=".92" rx=".3" fill="#212121"/>';
  }
  return '<svg viewBox="0 0 25 25" width="' + (size || 180) + '" height="' + (size || 180) + '">' + out + finder(0, 0) + finder(18, 0) + finder(0, 18) +
    '<rect x="10" y="10" width="5" height="5" rx="1.4" fill="#212121"/><g transform="translate(10.6 10.9) scale(.016)">' + MARK.replace(/class="lg-ink"/g, 'fill="#fff"').replace('cx="226.24"', 'fill="#c1d7f4" cx="226.24"') + '</g></svg>';
}
function mapBG() {
  return '<svg class="bgm" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="400" height="340" fill="var(--map-bg,#E9EEF3)"/>' +
    '<path d="M250 0h150v120c-40 10-90-10-150-30z" fill="#D4E8D6" opacity=".9"/><circle cx="70" cy="270" r="60" fill="#D4E8D6" opacity=".9"/>' +
    '<path d="M0 190c60-10 120 30 190 20s120-60 210-40v40c-90-15-130 35-210 45S60 215 0 225z" fill="#CFE1F6"/>' +
    '<g stroke="#fff" stroke-width="13" fill="none" stroke-linecap="round"><path d="M-10 70h420M120-10v360M300-10l-60 360M-10 300 410 250"/></g>' +
    '<g stroke="#fff" stroke-width="6" fill="none" opacity=".9"><path d="M-10 130h420M40-10v360M210-10v360M360-10v360M-10 20h420"/></g></svg>';
}
function emptyState(e, t, btn, fn) { return '<div class="empty"><div class="em">' + e + '</div><p class="mt">' + t + '</p>' + (btn ? '<button class="btn sm mt2" style="margin:16px auto 0" ' + on(fn) + '>' + btn + '</button>' : '') + '</div>'; }
function greeting() { var h = new Date().getHours(); return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening'; }
function today() { return new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }

/* one tab style for the whole app: never wraps, scrolls if it has to */
function tabs(items, active, fn, cls) {
  return '<div class="seg ' + (cls || '') + '">' + items.map(function (it) {
    var v = Array.isArray(it) ? it[0] : it, l = Array.isArray(it) ? it[1] : it;
    return '<button class="' + (v === active ? 'on' : '') + '" ' + on(function () { if (v !== active) { vib(6); fn(v); } }) + '>' + l + '</button>';
  }).join('') + '</div>';
}
function speak(t) {
  try { if (window.Android && Android.speak) return Android.speak(t); } catch (e) { }
  try { var u = new SpeechSynthesisUtterance(t); u.rate = 1; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { toast('🔊 ' + t); }
}
function copyText(t) {
  try { if (window.Android && Android.copy) { Android.copy(t); return; } } catch (e) { }
  try { navigator.clipboard.writeText(t); } catch (e) { }
}
function vidOf(k) { if (k === 'me') return DB.me.vid; var u = U(k); return 'VLG-' + (1000 + u.name.length * 377) + '-' + (2000 + (u.score || 77) % 7000); }
function sx(n) { return n === 1 ? '' : 's'; }
