/* Forehint demo app — one codebase, two variants:
 *   FH_VARIANT = 'classic' -> the original (old) UI/wording
 *   FH_VARIANT = 'new'     -> updated UI with all "Forehint Feedback Changes" applied
 * All data is local (data.js). Places marked API_TODO are where real API calls go later. */
'use strict';
var NEW = window.FH_VARIANT !== 'classic';
var T = NEW
  ? { tribe: 'Tribe', villager: 'Villager', value: 'Value', mask: 'Mask', card: 'Mood Details', find: 'Search People', status: 'Set Audio / Video Status' }
  : { tribe: 'Village', villager: 'Villager', value: 'FIRs', mask: 'Veil', card: 'My Card', find: 'Find People', status: 'Status' };
if (!NEW) document.documentElement.classList.add('classic'), document.body.classList.add('classic');

/* ---------- state ---------- */
var KEY = 'fh_' + (window.FH_VARIANT || 'new');
var st = { logged: false, night: false, masked: false, set: { push: true, tts: true, vib: true, sound: true, priv: false, online: true, pokes: true }, tone: 'Hint Bee', pokes: {}, roleCh: {}, blocked: [], hidden: [], muted: [] };
try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv) for (var k in sv) st[k] = sv[k]; } catch (e) { }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
function applyNight() { document.body.classList.toggle('dark', !!st.night); try { Android.statusBar(st.night ? '#1B3A5C' : '#3A8DDE'); } catch (e) { } }
applyNight();

/* ---------- helpers ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function U(id) { return id === 'me' ? DB.me : DB.users.find(function (u) { return u.id === id; }); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function tribe() { return DB.users.filter(function (u) { return u.rel === 'tribe' && st.blocked.indexOf(u.id) < 0; }); }
var CB = new Map(), cbn = 0;
function reg(fn) { cbn++; CB.set(cbn, fn); return cbn; }
function on(fn) { return 'onclick="cb(' + reg(fn) + ',event)"'; }
function lp(fn) { return 'data-lp="' + reg(fn) + '"'; }
window.cb = function (i, ev) { if (suppressClick) { suppressClick = false; return; } var f = CB.get(i); if (f) f(ev); };

/* sounds + vibration */
var AC = null;
function tone(f1, f2, dur, type, vol) {
  if (!st.set.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { }
}
var fx = {
  click: function () { if (NEW) tone(1500, 900, 0.035, 'triangle', 0.05); },
  key: function () { tone(940, 900, 0.05, 'square', 0.03); },
  link: function () { tone(700, 1200, 0.07, 'sine', 0.06); },
  pop: function () { tone(300, 1400, 0.12, 'sine', 0.09); },
  burst: function () { tone(1200, 200, 0.18, 'sawtooth', 0.04); }
};
function vib(ms) { if (!st.set.vib || !NEW) return; try { Android.vibrate(ms); } catch (e) { try { navigator.vibrate(ms); } catch (e2) { } } }

/* icons */
var P = {
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  dots: '<circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  bell: '<path d="M6 16V11a6 6 0 0112 0v5l2 2H4z"/><path d="M10 20a2 2 0 004 0"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  send: '<path d="M4 12l16-8-6 16-2-7z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  reply: '<path d="M10 9V5l-7 7 7 7v-4c5 0 8 1.5 11 5-1-6-4-11-11-11z"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M17 14c3 0 5 1.6 5 4.5"/>',
  role: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="11" r="2.5"/><path d="M5 17c1-2 2.5-3 4-3s3 1 4 3M15 9h3M15 13h3"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  moon: '<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2A16 16 0 013 5a2 2 0 012-2z"/>',
  out: '<path d="M15 4h4a1 1 0 011 1v14a1 1 0 01-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  mask: '<path d="M3 8c3-2 15-2 18 0 0 6-3 9-6 9-1.5 0-2-2-3-2s-1.5 2-3 2c-3 0-6-3-6-9z"/><circle cx="8.5" cy="10.5" r="1.3"/><circle cx="15.5" cy="10.5" r="1.3"/>',
  smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><circle cx="9" cy="9.5" r="1" fill="currentColor"/><circle cx="15" cy="9.5" r="1" fill="currentColor"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3z"/>',
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  pause: '<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  connect: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M16 11h6"/>',
  pending: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6 1.5 0 3 .3 4 1"/><circle cx="18" cy="17" r="4"/><path d="M18 15v2l1.5 1"/>',
  discon: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 11h6"/>',
  loc: '<path d="M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  nav: '<path d="M12 2l8 20-8-5-8 5z" fill="currentColor"/>',
  cam: '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 011 1v11a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z"/><circle cx="12" cy="13" r="4"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  refresh: '<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.3L12 17.5 6.5 20.4l1-6.3L3 9.7l6.2-.9z"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
  gravity: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/>'
};
function I(n, s) { return '<svg viewBox="0 0 24 24" ' + (s ? 'style="width:' + s + 'px;height:' + s + 'px"' : '') + ' fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + P[n] + '</svg>'; }
var SC = { r: '#E5222B', o: '#F7A30A', g: '#8CC63F' };
function flag(c, s) { return '<svg class="fl" viewBox="0 0 12 15" ' + (s ? 'style="width:' + s + 'px;height:' + (s * 1.25) + 'px"' : '') + '><path d="M1 0h10v10L6 7.5 1 10z" fill="' + SC[c] + '"/><path d="M1 0v15" stroke="' + SC[c] + '" stroke-width="1.5"/></svg>'; }
var VER = '<svg class="verified" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#3A8DDE"/><path d="M7 12l3.5 3.5L17 9" stroke="#fff" stroke-width="2.4" fill="none"/></svg>';

function av(u, size, shape, extra) {
  size = size || 44; shape = shape || 'hex';
  var ini = (u.name || '?').split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('');
  var bg = st.masked && u.id === 'me' ? '#555' : u.color;
  var inner = st.masked && u.id === 'me' ? I('mask', size * 0.55) : '<span class="ini" style="font-size:' + Math.round(size * 0.36) + 'px">' + esc(ini) + '</span>';
  return '<div class="av ' + shape + '" style="width:' + size + 'px;height:' + size + 'px;background:linear-gradient(140deg,' + bg + ',' + shade(bg) + ');' + (extra || '') + '">' + inner + '</div>';
}
function shade(hex) { var n = parseInt(hex.slice(1), 16); var r = Math.max(0, (n >> 16) - 60), g = Math.max(0, ((n >> 8) & 255) - 60), b = Math.max(0, (n & 255) - 60); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
function hexAv(u, size, grey) { return '<div class="hexwrap' + (grey ? ' grey' : '') + '">' + av(u, size) + '</div>'; }
function cover(u) { return (st.masked && u.id === 'me') ? 'linear-gradient(160deg,#333,#666)' : DB.covers[u.cover || 'c1']; }

/* toast / overlays */
var toastT;
function toast(msg, icon) {
  var t = $('#toast'); t.innerHTML = (icon ? '<img src="img/' + icon + '.png">' : '') + '<span>' + esc(msg) + '</span>';
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2300);
}
function overlay(html) { var o = $('#overlay'); o.innerHTML = '<div class="scrim" ' + on(closeOv) + '></div>' + html; o.classList.add('show'); }
function closeOv() { var o = $('#overlay'); if (!o.classList.contains('show')) return false; o.classList.remove('show'); o.innerHTML = ''; return true; }
/* items: [{t, f, danger, right}] */
function sheet(items, title) {
  var h = '<div class="sheet"><div class="grp">' + (title ? '<div class="h">' + esc(title) + '</div>' : '') +
    items.map(function (it) { return '<button class="' + (it.danger ? 'danger' : '') + '" ' + on(function () { closeOv(); it.f && it.f(); }) + (it.c ? ' style="color:' + it.c + '"' : '') + '>' + esc(it.t) + '</button>'; }).join('') +
    '</div><div class="grp"><button class="cancel" ' + on(closeOv) + '>Cancel</button></div></div>';
  overlay(h);
}
function pop(items, left) {
  overlay('<div class="pop' + (left ? ' left' : '') + '" style="' + (st.night ? '' : '') + '">' + items.map(function (it) {
    return '<button ' + on(function () { closeOv(); it.f && it.f(); }) + '><span>' + esc(it.t) + '</span>' + (it.right || '') + '</button>';
  }).join('') + '</div>');
}
function dialog(title, text, acts) {
  overlay('<div class="dialog"><h3>' + esc(title) + '</h3><p>' + text + '</p><div class="acts">' + acts.map(function (a) {
    return '<button ' + on(function () { closeOv(); a.f && a.f(); }) + (a.c ? ' style="color:' + a.c + '"' : '') + '>' + esc(a.t) + '</button>';
  }).join('') + '</div></div>');
}

/* ---------- router ---------- */
var stack = [], S = {}, AFTER = {}, cleanups = [];
function go(name, p, replace) { if (replace) stack.pop(); stack.push({ name: name, p: p || {} }); render(); }
function reset(name, p) { stack = [{ name: name, p: p || {} }]; render(); }
function back() { if (closeOv()) return true; if (stack.length > 1) { stack.pop(); render(true); return true; } return false; }
window.fhBack = back;
function cur() { return stack[stack.length - 1]; }
function render(noanim, keepScroll) {
  cleanups.forEach(function (f) { try { f(); } catch (e) { } }); cleanups = [];
  CB.clear(); closeOv();
  var top = cur(), app = $('#app');
  var scrolls = keepScroll ? Array.prototype.map.call(app.querySelectorAll('.body,.msgs'), function (e) { return e.scrollTop; }) : null;
  app.innerHTML = '<div class="screen' + (noanim ? ' noanim' : '') + '">' + S[top.name](top.p) + '</div>';
  if (scrolls) Array.prototype.forEach.call(app.querySelectorAll('.body,.msgs'), function (e, i) { e.scrollTop = scrolls[i] || 0; });
  if (AFTER[top.name]) AFTER[top.name](top.p);
}
function refresh() { render(true, true); }

/* long press + click sounds */
var lpT = null, suppressClick = false, lpXY = null;
document.addEventListener('touchstart', function (e) {
  var el = e.target.closest('[data-lp]'); if (!el) return;
  lpXY = [e.touches[0].clientX, e.touches[0].clientY];
  lpT = setTimeout(function () { lpT = null; suppressClick = true; setTimeout(function () { suppressClick = false; }, 600); vib(30); var f = CB.get(+el.dataset.lp); f && f(); }, 520);
}, { passive: true });
document.addEventListener('touchmove', function (e) { if (lpT && lpXY && (Math.abs(e.touches[0].clientX - lpXY[0]) + Math.abs(e.touches[0].clientY - lpXY[1]) > 12)) { clearTimeout(lpT); lpT = null; } }, { passive: true });
document.addEventListener('touchend', function () { if (lpT) { clearTimeout(lpT); lpT = null; } });
document.addEventListener('contextmenu', function (e) { var el = e.target.closest('[data-lp]'); if (el) { e.preventDefault(); var f = CB.get(+el.dataset.lp); f && f(); } });
document.addEventListener('click', function (e) { if (e.target.closest('button,a,[onclick]')) fx.click(); }, true);

/* ---------- shared chrome ---------- */
function unreadCount() { return DB.chats.reduce(function (a, c) { return a + (c.unread || 0); }, 0); }
function mainMenuItems() {
  if (!NEW) return [
    { t: 'Profile', f: function () { go('profile'); } },
    { t: 'Messages', f: function () { go('messages'); }, right: '<span class="chip blue">' + unreadCount() + '</span>' },
    { t: 'Settings', f: function () { go('settings'); } },
    { t: st.night ? 'Turn Off Night Mode' : 'Turn On Night Mode', f: toggleNight },
    { t: 'Store', f: function () { toast('Store coming soon'); } },
    { t: 'Contact us', f: function () { go('contact'); } },
    { t: 'Logout', f: logout }];
  return [
    { t: 'Profile', f: function () { go('profile'); } },
    { t: 'Mood Details', f: function () { go('moodDetail', { id: 'me' }); } },
    { t: 'Messages', f: function () { go('messages'); }, right: '<span class="chip blue">' + unreadCount() + '</span>' },
    { t: 'Moods', f: function () { go('moods'); } },
    { t: 'Situations', f: function () { go('situations', { fresh: 1 }); } },
    { t: 'Settings', f: function () { go('settings'); } },
    { t: st.night ? 'Turn On Lights' : 'Turn Off Lights', f: toggleNight },
    { t: 'Contact Us', f: function () { go('contact'); } },
    { t: 'Logout', f: logout }];
}
function toggleNight() { st.night = !st.night; save(); applyNight(); refresh(); toast(st.night ? 'Lights turned off' : 'Lights turned on'); }
function logout() { dialog('Logout', 'Are you sure you want to log out of Forehint?', [{ t: 'Cancel' }, { t: 'Logout', c: '#E5222B', f: function () { st.logged = false; save(); reset('logout'); } }]); }
function drawer() {
  var icons = ['user', 'smile', 'mail', 'bolt', 'loc', 'gear', st.night ? 'sun' : 'moon', 'phone', 'out'];
  var items = mainMenuItems();
  overlay('<div class="drawer"><div class="hd"><div style="display:flex;gap:12px;align-items:center">' + hexAv(DB.me, 58) + '<div><div style="font-weight:600;font-size:17px">' + esc(DB.me.name) + '</div><div style="opacity:.8;font-size:13px">' + esc(DB.me.email) + '</div></div></div></div>' +
    items.map(function (it, i) { return '<button class="it" ' + on(function () { closeOv(); it.f(); }) + '>' + I(icons[i]) + '<span>' + esc(it.t) + '</span>' + (it.right ? '<span class="cnt">' + unreadCount() + '</span>' : '') + '</button>'; }).join('') + '</div>');
}
function beeAct() { if (NEW) go('situations', { fresh: 1 }); else go('timeMachine'); }
function hdr(o) {
  o = o || {};
  var h = '<div class="hdr">';
  if (o.main) {
    h += NEW ? '<button class="ib" ' + on(drawer) + '>' + I('menu') + '</button>' : '';
  } else {
    h += '<button class="ib" ' + on(back) + '>' + I('back') + '</button><div class="ttl">' + esc(o.title || '') + '</div>';
  }
  h += '<div class="sp"></div>';
  if (o.bee !== false) h += '<button class="bee" ' + (o.beeOff ? 'style="opacity:.55"' : on(beeAct)) + '></button>';
  h += (o.right || '');
  if (o.main) {
    var n = unreadCount();
    h += '<button class="ib' + (NEW ? '' : ' sm') + '" ' + on(function () { go('messages'); }) + '>' + I('mail', NEW ? 24 : 20) + (n ? '<span class="badge">' + n + '</span>' : '') + '</button>';
    h += '<button class="ib sm" ' + on(function () { go('notifications'); }) + '>' + I('bell') + '<span class="badge">' + DB.notifs.length + '</span></button>';
    if (!NEW) h += '<button class="ib sm" ' + on(function () { pop(mainMenuItems()); }) + '>' + I('dots') + '</button>';
  } else if (o.menu !== false) {
    h += '<button class="ib sm" ' + on(o.menuFn || function () { pop(mainMenuItems()); }) + '>' + I('dots') + '</button>';
  }
  return h + '</div>';
}
function tabsBar(labels, idx, fnName) {
  var w = 100 / labels.length;
  return '<div class="tabs">' + labels.map(function (l, i) { return '<button class="' + (i === idx ? 'on' : '') + '" ' + on(function () { fnName(i); }) + '>' + esc(l) + '</button>'; }).join('') +
    '<div class="ink" style="left:' + (idx * w + w * 0.18) + '%;width:' + (w * 0.64) + '%"></div></div>';
}
function swipe(el, onLeft, onRight) {
  if (!el) return; var x0 = null, y0 = null;
  el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener('touchend', function (e) {
    if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.6) { dx < 0 ? onLeft() : onRight(); }
  }, { passive: true });
}
function openUser(id) { fx.link(); vib(15); if (id === 'me') go('profile'); else go('user', { id: id }); }
function userLink(u) { return '<span class="name" ' + on(function (e) { e.stopPropagation(); openUser(u.id); }) + '>' + esc(u.name) + '</span>'; }
function storeLink() { return 'https://play.google.com/store/apps/details?id=com.appcrates.forhint'; }
function share(text) { var full = text + '\n\n— shared via ' + (NEW ? 'Villaige' : 'Forehint') + '\n' + storeLink(); try { Android.share(full); } catch (e) { if (navigator.share) navigator.share({ text: full }).catch(function () { }); else toast('Shared!'); } }

/* ---------- AUTH ---------- */
S.splash = function () { return '<div class="splash"></div>'; };
AFTER.splash = function () { var t = setTimeout(function () { reset(st.logged ? 'home' : 'welcome'); }, 1500); cleanups.push(function () { clearTimeout(t); }); };
function authShell(inner) { return '<div class="auth"><div class="logo"></div><div class="tag">She used forehint<br>to roll her first pasta</div><div style="flex:1"></div>' + inner + '</div>'; }
function doLogin() { st.logged = true; save(); reset('home'); toast('Welcome back, ' + DB.me.first + '!'); }
S.welcome = function () {
  return authShell('<button class="btn fb" ' + on(doLogin) + '>CONTINUE WITH FACEBOOK</button>' +
    '<button class="btn gg" ' + on(doLogin) + '>CONTINUE WITH GOOGLE</button>' +
    '<button class="btn w" ' + on(function () { go('signup'); }) + '>SIGN UP USING EMAIL</button>' +
    '<div class="lnk">Have an account? <b ' + on(function () { go('login'); }) + '>LOG IN</b></div>');
};
S.signup = function () {
  return '<div class="auth" style="padding-top:20px"><button style="color:#fff;width:40px" ' + on(back) + '>' + I('back') + '</button><div class="logo" style="height:70px;margin-top:0"></div><div style="flex:1"></div>' +
    '<input class="inp" placeholder="Your name"><input class="inp" placeholder="Surname"><input class="inp" type="email" placeholder="Email address"><input class="inp" type="password" placeholder="Password">' +
    '<button class="btn" style="background:#5BA8EE" ' + on(function () { st.logged = true; save(); reset('home'); go('profile', { fresh: 1 }); toast('Account created! A welcome email has been sent.'); }) + '>Sign up</button>' +
    '<div class="lnk">Have an account? <b ' + on(function () { go('login', {}, true); }) + '>LOG IN</b></div></div>';
};
var badPw = 0;
S.login = function (p) {
  return '<div class="auth" style="padding-top:20px"><button style="color:#fff;width:40px" ' + on(back) + '>' + I('back') + '</button><div class="logo" style="height:80px;margin-top:0"></div><div class="tag" style="font-size:22px">She used forehint<br>to roll her first pasta</div><div style="flex:1"></div>' +
    '<input class="inp" id="lu" placeholder="Username or email" value="umer.saeed"><input class="inp" id="lp" type="password" placeholder="Password (any)">' +
    '<label style="display:flex;gap:10px;align-items:center;margin:-2px 0 14px;font-size:14px" ' + on(function () { p.keep = !p.keep; $('#kp').classList.toggle('on', !!p.keep); }) + '><span id="kp" class="cb' + (p.keep ? ' on' : '') + '" style="border-color:#fff"></span>Keep me logged in</label>' +
    '<button class="btn y" ' + on(function () {
      if (!$('#lp').value) { badPw++; if (badPw >= 3) { badPw = 0; forgot(); } else toast('Incorrect password (' + badPw + '/3). Hint: type anything.'); return; }
      doLogin(); // API_TODO: POST /auth/login
    }) + '>Sign in</button>' +
    '<div class="lnk"><b ' + on(forgot) + '>Forget password?</b></div><div class="lnk" style="margin-top:6px">Have no account? <b ' + on(function () { go('signup', {}, true); }) + '>Sign up</b></div></div>';
};
function forgot() { dialog('Incorrect password', "It looks like you're having trouble with your password. Do you want to reset it?", [{ t: 'NOT NOW', c: '#333' }, { t: 'Reset', f: function () { go('confirm'); } }]); }
S.confirm = function () {
  return hdr({ title: 'Confirm your account', menu: false }) + '<div class="body pad" style="text-align:center"><div class="muted" style="font-size:18px;margin:20px 0 10px">' + esc(DB.me.email) + '</div><p class="muted" style="font-size:14px">We sent a message to this email address. Enter the code from that message here.</p>' +
    '<input class="inp" style="text-align:center;font-size:20px;letter-spacing:6px" inputmode="numeric" maxlength="6" placeholder="Enter Code here">' +
    '<input class="inp" type="password" placeholder="New password">' +
    '<button class="btn" ' + on(function () { toast('Password has been reset. Please sign in.'); back(); }) + '>CONTINUE</button><div style="height:12px"></div>' +
    '<button class="btn g" ' + on(function () { toast('Code sent again to ' + DB.me.email); }) + '>Send Code Again</button></div>';
};
S.logout = function () {
  return '<div class="auth"><div class="logo"></div><div class="tag">You have been logged out.<br><span style="font-size:16px;opacity:.85">See you soon!</span></div><div style="flex:1"></div><button class="btn y" ' + on(function () { reset('welcome'); go('login'); }) + '>Log in</button></div>';
};

/* ---------- HOME (Diary / Forehint / Tribe) ---------- */
S.home = function (p) {
  var t = p.tab || 0;
  var labels = ['Diary', 'Forehint', NEW ? 'Tribe' : 'Village'];
  var content = t === 0 ? diary() : t === 1 ? modes() : tribeList();
  return hdr({ main: true }) + tabsBar(labels, t, function (i) { p.tab = i; refresh(); var b = $('.body'); if (b) b.scrollTop = 0; }) + '<div class="body" id="hb">' + content + '</div>';
};
AFTER.home = function (p) {
  swipe($('#hb'), function () { if ((p.tab || 0) < 2) { p.tab = (p.tab || 0) + 1; refresh(); } }, function () { if ((p.tab || 0) > 0) { p.tab--; refresh(); } });
};
function diary(uid) {
  var h = '';
  if (!navigator.onLine) h += '<div class="offline">No internet available, Check your connection.</div>';
  if (!uid) h += '<div class="compose" ' + on(function () { go('timeMachine'); }) + '>' + av(DB.me, 36) + '<span>What\'s up!</span></div>';
  var list = DB.posts.filter(function (x) { return (!uid || x.uid === uid) && st.hidden.indexOf(x.id) < 0; });
  if (!list.length) h += '<div class="empty">No posts yet</div>';
  return h + list.map(function (x) { return postCard(x); }).join('');
}
function postCard(x, detail) {
  var u = U(x.uid);
  var ment = x.ment ? ' <span class="ment" ' + on(function (e) { e.stopPropagation(); openUser(x.ment); }) + '>' + (NEW ? '' : '@') + esc(U(x.ment).name) + '</span>' : '';
  var place = x.place ? ' at <b>' + esc(x.place) + '</b>' : '';
  var txt = x.masked ? '<span class="muted" style="font-style:italic">' + esc(x.text) + '</span>' : esc(x.text) + ment + place;
  var h = '<div class="card post" ' + lp(function () { postMenu(x); }) + '>' +
    '<div class="top"><div ' + on(function () { openUser(u.id); }) + '>' + av(u, 44) + '</div><div class="meta" ' + (detail ? '' : on(function () { go('post', { id: x.id }); })) + '>' +
    '<div>' + userLink(u) + ' <span class="time">- ' + esc(x.time) + '</span>' + (x.priv ? '<span class="private-tag">• Private</span>' : '') + '</div><div class="txt">' + txt + '</div></div>' +
    (NEW ? '<button class="dots" ' + on(function (e) { e.stopPropagation(); postMenu(x); }) + '>' + I('dots') + '</button>' : '') + '</div>';
  if (x.fh) h += '<div class="fh" ' + (detail ? '' : on(function () { go('post', { id: x.id }); })) + '><div class="lg"></div><div><div class="name">Forehint</div><div class="sub">' + esc(x.fh) + '</div></div></div>';
  h += '<div class="sigs">' + ['r', 'o', 'g'].map(function (c) {
    return '<button class="sig' + (NEW && x.my === c ? ' mine' : '') + '" ' + on(function (e) { e.stopPropagation(); signal(x, c); }) + '>' + flag(c) + '<span class="cnt">' + x.s[c] + '</span></button>';
  }).join('') + '<span class="sp"></span>' +
    '<button class="ico" ' + on(function () { go('reply', { id: x.id }); }) + '>' + I('reply') + '</button>' +
    '<button class="ico" ' + on(function () { go('post', { id: x.id }); }) + '>' + I('chat') + '<span style="color:' + (NEW ? 'var(--text)' : 'var(--text3)') + '">' + x.op.length + '</span></button>' +
    '<span class="ico">' + I('eye') + '<span>' + x.seen + '</span></span></div></div>';
  return h;
}
var SUB = { r: ['Disagree', 'Dislike', 'Boring'], o: ['Hmm', "Don't know", 'Not Sure'], g: ['Agree', 'Like', 'Interesting'] };
function setSignal(x, c, word) {
  if (x.my) x.s[x.my]--;
  x.op = x.op.filter(function (o) { return !(o.uid === 'me' && o.auto); });
  if (c) { x.s[c]++; x.op.push({ uid: 'me', auto: c, text: word || SUB[c][0], time: 'now' }); }
  x.my = c; // API_TODO: POST /posts/{id}/signal
  refresh();
}
function signal(x, c) {
  vib(20);
  if (!NEW) { setSignal(x, x.my === c ? null : c); return; }
  if (x.my === c) { setSignal(x, null); toast('Signal withdrawn'); return; }
  sheet(SUB[c].map(function (w) { return { t: w, c: SC[c], f: function () { fx.pop(); setSignal(x, c, w); } }; }), { r: 'Red Signal', o: 'Orange Signal', g: 'Green Signal' }[c]);
}
function appFeedback() { sheet([{ t: '❤️  Love', c: '#E84393' }, { t: '👏  Appreciate', c: '#27AE60' }, { t: '👎  Disapprove', c: '#E5222B' }].map(function (o) { o.f = function () { toast('Thanks for your feedback!'); }; return o; }), 'App Feedback'); }
function postMenu(x) {
  if (x.uid === 'me') {
    sheet(NEW ? [
      { t: x.priv ? 'Public Post' : 'Private Post', f: function () { x.priv = !x.priv; refresh(); toast(x.priv ? 'Post is now private' : 'Post is now public'); } },
      { t: 'Edit Post', f: function () { go('timeMachine', { edit: x.id }); } },
      { t: 'Share', f: function () { share(x.text); } },
      { t: 'App Feedback', f: appFeedback },
      { t: 'Delete Post', danger: 1, f: function () { DB.posts.splice(DB.posts.indexOf(x), 1); if (cur().name === 'post') back(); else refresh(); toast('Post deleted'); } }
    ] : [
      { t: 'Delete', danger: 1, f: function () { DB.posts.splice(DB.posts.indexOf(x), 1); refresh(); } },
      { t: 'Satisfied', f: function () { toast('Marked satisfied'); } }, { t: 'Not Satisfied', f: function () { toast('Marked not satisfied'); } }]);
  } else {
    sheet(NEW ? [
      { t: "Don't Want To See", f: function () { st.hidden.push(x.id); save(); if (cur().name === 'post') back(); else refresh(); toast('Post hidden & notifications muted'); } },
      { t: 'Report Post', f: function () { sheet(['Abusive', 'Ethnic', 'Harassment'].map(function (w) { return { t: w, f: function () { toast('Post reported as ' + w); } }; }), 'Report Post'); } },
      { t: 'App Feedback', f: appFeedback },
      { t: 'Share', f: function () { share(x.text); } }
    ] : [{ t: 'Report', f: function () { toast('Reported'); } }, { t: 'Satisfied', f: function () { toast('Marked satisfied'); } }, { t: 'Not Satisfied', f: function () { toast('Marked not satisfied'); } }]);
  }
}

/* post detail + opinions */
S.post = function (p) {
  var x = DB.posts.find(function (q) { return q.id === p.id; }); if (!x) return hdr({ title: 'Post' }) + '<div class="empty">Post removed</div>';
  var ops = x.op.map(function (o, i) {
    var u = U(o.uid), menu = null;
    if (NEW && !o.auto) {
      if (o.uid === 'me') menu = function () { sheet([{ t: 'Edit Opinion', f: function () { go('reply', { id: x.id, edit: i }); } }, { t: 'Delete Opinion', danger: 1, f: function () { x.op.splice(i, 1); refresh(); } }]); };
      else if (x.uid === 'me') menu = function () { sheet([{ t: 'Remove Opinion', danger: 1, f: function () { x.op.splice(i, 1); refresh(); toast('Opinion removed'); } }]); };
    }
    return '<div class="row" ' + (menu ? lp(menu) : '') + ' style="align-items:flex-start' + (i === x.op.length - 1 ? ';border-bottom:0' : '') + '"><div ' + on(function () { openUser(u.id); }) + '>' + av(u, 38) + '</div><div class="grow">' + userLink(u) + ' <span class="time muted" style="font-size:12px">' + esc(o.time) + '</span><div class="sub" style="color:var(--text)">' +
      (o.auto ? flag(o.auto, 10) + ' <i>' + esc(o.text) + '</i>' : esc(o.text)) + '</div></div>' + (menu ? '<button class="dots" ' + on(menu) + '>' + I('dots') + '</button>' : '') + '</div>';
  }).join('');
  return hdr({ title: 'Post' }) + '<div class="body">' + postCard(x, true) + '<div class="sec">Opinions (' + x.op.length + ')</div><div class="card">' + (ops || '<div class="empty" style="padding:30px">No opinions yet. Be the first!</div>') + '</div></div>' +
    '<div class="composer" ' + on(function () { go('reply', { id: x.id }); }) + '>' + av(DB.me, 34) + '<input placeholder="Write your opinion…" readonly></div>';
};
S.reply = function (p) {
  var x = DB.posts.find(function (q) { return q.id === p.id; });
  if (p.sig === undefined) p.sig = x.my || 'g';
  var ed = p.edit != null ? x.op[p.edit] : null;
  return hdr({ title: 'Post Reply' }) + '<div class="body"><div class="card pad"><div style="display:flex;gap:12px;align-items:flex-start"><div style="padding:3px;border-radius:50%;background:' + SC[p.sig] + '">' + av(DB.me, 46, 'round', 'border:2px solid var(--card)') + '</div>' +
    '<textarea id="rt" class="inp" style="border:0;min-height:140px;padding:6px" placeholder="Type Here">' + esc(ed ? ed.text : '') + '</textarea></div></div>' +
    '<div class="sec">Select your signal for this post</div><div class="card" style="display:flex;justify-content:space-around;padding:14px">' +
    ['r', 'o', 'g'].map(function (c) {
      return '<button style="display:flex;flex-direction:column;align-items:center;gap:6px" ' + on(function () { p.sig = c; vib(15); var v = $('#rt').value; refresh(); $('#rt').value = v; }) + '>' +
        '<img src="img/ic_' + { r: 'red', o: 'yellow', g: 'green' }[c] + (p.sig === c ? 'tick' : 'untick') + '.png" style="width:44px;height:44px;border-radius:8px"><span style="font-size:12px;color:' + SC[c] + ';font-weight:600">' + { r: 'Red', o: 'Orange', g: 'Green' }[c] + '</span></button>';
    }).join('') + '</div><div class="pad"><button class="btn" ' + on(function () {
      var v = $('#rt').value.trim(); if (!v) { toast('Please type your opinion'); return; }
      if (ed) ed.text = v; else x.op.push({ uid: 'me', text: v, time: 'now' });
      if (x.my !== p.sig) { if (x.my) x.s[x.my]--; x.s[p.sig]++; x.my = p.sig; }
      toast(ed ? 'Opinion updated' : 'Opinion posted'); back();
    }) + '>' + (ed ? 'Update' : 'Post') + '</button></div></div>';
};
AFTER.reply = function () { var t = $('#rt'); if (t) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); } };

/* time machine (write post) */
S.timeMachine = function (p) {
  p.aud = p.aud || 'Just friends';
  var ed = p.edit ? DB.posts.find(function (q) { return q.id === p.edit; }) : null;
  var auds = ['All contacts', 'Just friends', 'Family', 'Secret keepers', 'Forehint only'];
  return hdr({ title: 'Time Machine', beeOff: 1, right: '<button class="ib sm" ' + on(function () { pop(['30 sec', '60 sec', '30 min', '60 min'].map(function (v) { return { t: T.mask + ' post in ' + v, f: function () { toast('Post will be ' + (NEW ? 'masked' : 'veiled') + ' after ' + v); } }; })); }) + '>' + I('eye') + '</button>' }) +
    '<div class="body"><div class="card pad"><div style="display:flex;align-items:center;gap:12px">' + av(DB.me, 46) + '<div class="grow name" style="flex:1">' + esc(DB.me.name) + '</div>' +
    '<button class="chip blue" ' + on(function () { pop(auds.map(function (a) { return { t: a, right: a === p.aud ? I('check', 18) : '', f: function () { var v = $('#tm').value; p.aud = a; refresh(); $('#tm').value = v; } }; })); }) + '>' + I('users', 14) + ' ' + esc(p.aud) + ' ▾</button></div>' +
    '<textarea id="tm" class="inp" style="border:0;min-height:160px;font-size:18px;padding:12px 2px" placeholder="What\'s up!">' + esc(ed ? ed.text : '') + '</textarea>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px">' + ['Should I', 'Will I', 'Today', 'Thanks', 'Feeling', 'Help me', 'Yes', 'No'].map(function (w) { return '<button class="chip" ' + on(function () { fx.key(); var t = $('#tm'); t.value += (t.value && !/\s$/.test(t.value) ? ' ' : '') + w + ' '; t.focus(); }) + '>' + w + '</button>'; }).join('') + '</div></div>' +
    '<div class="hint">' + (p.aud === 'Forehint only' ? 'Only Forehint will see this post and answer you.' : 'Visible to: ' + esc(p.aud)) + '</div>' +
    '<div class="pad"><button class="btn" ' + on(function () {
      var v = $('#tm').value.trim(); if (!v) { toast('Write something first'); return; }
      if (ed) ed.text = v; else DB.posts.unshift({ id: 'p' + Date.now(), uid: 'me', text: v, time: 'Just now', s: { r: 0, o: 0, g: 0 }, my: null, fh: 'Forehint is thinking about your question…', seen: 0, op: [], priv: p.aud === 'Forehint only' });
      toast(ed ? 'Post updated' : 'Posted to your Diary'); reset('home');
    }) + '>' + (ed ? 'Update' : 'Post') + '</button></div></div>';
};
AFTER.timeMachine = function () { var t = $('#tm'); if (t) t.focus(); };

/* situations (new) */
var sit = null;
S.situations = function (p) {
  if (p.fresh || !sit) { sit = { tab: 'moods', mood: null, act: null, tags: [], place: null, start: null, q: '', page: 0, aud: 'Tribe' }; p.fresh = 0; }
  var s = sit, hasMA = !!(s.mood || s.act);
  var tabs = [['moods', 'Moods', s.start !== 'act'], ['acts', 'Activities', s.start !== 'mood'], ['tags', 'Tag ' + T.villager, hasMA], ['places', 'Add Places', hasMA && s.tags.length > 0]];
  var src = s.tab === 'moods' ? DB.moods : s.tab === 'acts' ? DB.activities : s.tab === 'places' ? DB.places : tribe().map(function (u) { return [u, u.name]; });
  var items = src.filter(function (it) { return !s.q || it[1].toLowerCase().indexOf(s.q.toLowerCase()) >= 0; });
  var per = 8, pages = Math.max(1, Math.ceil(items.length / per)); if (s.page >= pages) s.page = 0;
  var shown = items.slice(s.page * per, s.page * per + per);
  var sum = '';
  if (s.mood) sum += ' is feeling <b>' + s.mood[0] + ' ' + s.mood[1].toLowerCase() + '</b>';
  if (s.act) sum += ' is <b>' + s.act[0] + ' ' + s.act[1].toLowerCase() + '</b>';
  if (s.tags.length) sum += ' with <b>' + s.tags.map(function (id) { return esc(U(id).name); }).join(', ') + '</b>';
  if (s.place) sum += ' at <b>📍 ' + esc(s.place) + '</b>';
  return hdr({ title: 'Situations', beeOff: 1 }) + '<div class="body">' +
    '<div class="row" style="background:var(--card)">' + av(DB.me, 46) + '<div class="grow"><div class="name">' + esc(DB.me.name) + '</div><button class="chip blue" style="margin-top:4px" ' + on(function () { sheet(['Tribe', 'Just Friends', 'Family', 'Secret Keepers', 'Only me'].map(function (a) { return { t: a, f: function () { s.aud = a; refresh(); } }; }), 'Share your situation with'); }) + '>' + esc(s.aud) + ' ▾</button></div>' +
    '<button class="chip or" style="padding:9px 18px;font-size:14px;' + (hasMA ? '' : 'opacity:.4') + '" ' + on(postSituation) + '>Post</button></div>' +
    '<div class="summary">' + (sum ? '<span class="name">' + esc(DB.me.first) + '</span>' + sum : '<span class="muted">Select a mood or activity — no typing needed.</span>') + '</div>' +
    '<div class="subtabs">' + tabs.map(function (t) { return '<button class="' + (s.tab === t[0] ? 'on' : '') + '" ' + (t[2] ? '' : 'disabled') + ' ' + on(function () { fx.key(); s.tab = t[0]; s.q = ''; s.page = 0; refresh(); }) + '>' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="searchbar"><button class="iconbtn" ' + on(function () { fx.key(); s.page = (s.page - 1 + pages) % pages; refresh(); }) + '>' + I('back') + '</button><input id="sq" placeholder="' + (s.tab === 'tags' ? 'Search ' + T.villager.toLowerCase() + 's' : s.tab === 'places' ? 'Search locations' : 'What are you ' + (s.tab === 'acts' ? 'doing' : 'feeling') + '?') + '" value="' + esc(s.q) + '"><button class="iconbtn" style="transform:scaleX(-1)" ' + on(function () { fx.key(); s.page = (s.page + 1) % pages; refresh(); }) + '>' + I('back') + '</button></div>' +
    (s.tab === 'tags' ? '<div class="card" style="margin:0;border-radius:0">' + shown.map(function (it) {
      var u = it[0], onn = s.tags.indexOf(u.id) >= 0;
      return '<div class="row" ' + on(function () { fx.key(); vib(10); if (onn) s.tags.splice(s.tags.indexOf(u.id), 1); else s.tags.push(u.id); if (!s.tags.length) s.place = null; refresh(); }) + '>' + av(u, 40) + '<div class="grow"><div class="name">' + esc(u.name) + '</div><div class="sub">' + esc(u.role || '') + '</div></div><span class="cb' + (onn ? ' on' : '') + '"></span></div>';
    }).join('') + '</div>'
      : '<div class="sgrid">' + shown.map(function (it) {
        var onn = (s.tab === 'moods' && s.mood && s.mood[1] === it[1]) || (s.tab === 'acts' && s.act && s.act[1] === it[1]) || (s.tab === 'places' && s.place === it[1]);
        return '<button class="' + (onn ? 'on' : '') + '" ' + on(function () {
          fx.key(); vib(10);
          if (s.tab === 'moods') { s.mood = onn ? null : it; s.start = s.mood ? 'mood' : null; }
          else if (s.tab === 'acts') { s.act = onn ? null : it; s.start = s.act ? 'act' : null; }
          else s.place = onn ? null : it[1];
          if (!s.mood && !s.act) { s.tags = []; s.place = null; }
          refresh();
        }) + '><span class="e">' + it[0] + '</span>' + esc(it[1]) + '</button>';
      }).join('') + '</div>') +
    (shown.length ? '' : '<div class="empty" style="padding:30px">Nothing found</div>') +
    '<div class="hint" style="text-align:center">Page ' + (s.page + 1) + ' of ' + pages + ' · use the arrows to browse</div></div>';
};
AFTER.situations = function () { var q = $('#sq'); if (q) q.addEventListener('input', function () { sit.q = q.value; sit.page = 0; var pos = q.selectionStart; refresh(); var n = $('#sq'); n.focus(); n.setSelectionRange(pos, pos); }); };
function postSituation() {
  var s = sit; if (!s.mood && !s.act) { toast('Select a mood or activity first'); return; }
  var text = s.mood ? 'is feeling ' + s.mood[0] + ' ' + s.mood[1].toLowerCase() : 'is ' + s.act[0] + ' ' + s.act[1].toLowerCase();
  if (s.tags.length > 1) text += ' with ' + s.tags.slice(1).map(function (id) { return U(id).name; }).join(', ') + ' and';
  else if (s.tags.length) text += ' with';
  DB.posts.unshift({ id: 'p' + Date.now(), uid: 'me', text: text, ment: s.tags[0], place: s.place, time: 'Just now', s: { r: 0, o: 0, g: 0 }, my: null, seen: 0, op: [], priv: s.aud === 'Only me' });
  fx.pop(); vib(30); toast('Situation posted'); sit = null; reset('home');
}

/* forehint modes */
function modes() {
  var list = [['Time Machine', 'ic_timemachinemode', function () { go('timeMachine'); }],
    ['LiveScan', 'ic_livescanmode', function () { go('livescan'); }],
    ['TrackMe', 'ic_trackmemode', function () { go('map', { kind: 'tracker' }); }],
    ['Jungle', 'ic_junglemode', function () { go('jungle'); }],
    ['Nearby FreeZones', 'ic_nearbymode', function () { go('map', { kind: 'free' }); }]];
  if (NEW) list = list.concat([
    ['Situations', 'ic_situation', function () { go('situations', { fresh: 1 }); }],
    ['Moods', 'ic_moods', function () { go('moods'); }],
    ['Neighbors', 'ic_neighbours', function () { go('livescan', { neighbors: 1 }); }],
    ['Villaige', 'ic_main_app', function () { go('villaige'); }]]);
  else list.push(['Moods', 'ic_moods', function () { sheet([{ t: T.card, f: function () { go('moodDetail', { id: 'me' }); } }, { t: 'Villagers', f: function () { go('moods'); } }]); }]);
  return '<div class="sec">Select mode</div><div class="card">' + list.map(function (m) {
    return '<div class="row" ' + on(m[2]) + '><img class="mode-ic" src="img/' + m[1] + '.png"><div class="grow name" style="font-weight:500">' + m[0] + '</div><span class="chev">›</span></div>';
  }).join('') + '</div>';
}

/* tribe / village */
function tribeList() {
  var h = '<div class="row" style="background:var(--card);border-bottom:1px solid var(--line)"><div class="grow"><b>' + tribe().length + '</b> <span class="muted">' + T.villager.toLowerCase() + 's in your ' + T.tribe + '</span></div><button class="chip blue" style="font-size:' + (NEW ? 14 : 12) + 'px;padding:7px 12px" ' + on(function () { go('search'); }) + '>' + I('search', 15) + ' ' + T.find + '</button></div>';
  return h + tribe().map(tribeCard).join('');
}
function relMenu(u) {
  var items = [];
  if (!NEW) return [{ t: 'Block', f: function () { block(u); } }, { t: 'FIR', f: function () { go('complaints', { id: u.id }); } }, { t: 'Veil', f: function () { toast(u.name + ' veiled'); } }];
  items.push({ t: 'Mood Details', f: function () { go('moodDetail', { id: u.id }); } }, { t: 'Gravity', f: function () { go('gravity', { id: u.id }); } });
  if (u.rel === 'tribe') items.push({ t: 'Private Contact', f: function () { toast(u.name + ' marked as private contact'); } }, { t: 'Block', f: function () { block(u); } }, { t: 'Disconnect', danger: 1, f: function () { dialog('Disconnect', 'Remove <b>' + esc(u.name) + '</b> from your ' + T.tribe + '?', [{ t: 'Cancel' }, { t: 'Disconnect', c: '#E5222B', f: function () { u.rel = 'none'; refresh(); toast('Disconnected from ' + u.name); } }]); } });
  else if (u.rel === 'pendingIn') items.push({ t: 'Accept', f: function () { go('assignRole', { id: u.id, after: 'accept' }); } });
  else if (u.rel === 'pendingOut') items.push({ t: 'Pending', f: function () { toast('Your request is pending'); } });
  else items.push({ t: 'Connect', f: function () { go('assignRole', { id: u.id, after: 'connect' }); } });
  return items;
}
function block(u) { dialog('Block ' + u.name + '?', 'They will not be able to message you or see your Diary.', [{ t: 'Cancel' }, { t: 'Block', c: '#E5222B', f: function () { st.blocked.push(u.id); save(); refresh(); toast(u.name + ' blocked'); } }]); }
function tribeCard(u) {
  return '<div class="tcard" id="tc_' + u.id + '"><div class="cv" style="background:' + cover(u) + '"><div class="ov" style="background:' + (u.statusColor || '#333') + 'bb"><div>STATUS<b>' + esc(u.status || '-') + '</b></div><div>' + (NEW ? 'GRAVITY' : 'DIFFICULTY') + '<b>' + esc(u.grav || '-') + '</b></div></div>' +
    '<div class="pic"><div class="flip" ' + on(function () { flipCard(u); }) + '>' + hexAv(u, 80) + '</div></div></div>' +
    '<div class="row" style="padding-bottom:6px"><div class="grow" ' + on(function () { openUser(u.id); }) + '><div class="name" style="font-size:16px">' + esc(u.name) + VER + '</div><div class="sub">' + esc(u.prof) + '</div>' + (NEW ? '<div class="sub2">' + I('loc', 11) + ' ' + esc(u.city) + '</div>' : '') + '</div>' +
    '<button class="dots" ' + on(function () { pop(relMenu(u)); }) + '>' + I('dots') + '</button></div>' +
    '<div class="acts"><button ' + on(function () { go('assignRole', { id: u.id }); }) + '>' + I('role') + '<span style="color:var(--amber);font-weight:600">' + esc(u.role || 'Role') + '</span></button><button ' + on(function () { go('assignGroup', { id: u.id }); }) + '>' + I('users') + 'Group</button><button ' + on(function () { go('chat', { id: u.id }); }) + '>' + I('mail') + (NEW ? 'Letters' : 'Message') + '</button></div></div>';
}
function flipCard(u) {
  if (!NEW) { openUser(u.id); return; }
  var c = $('#tc_' + u.id), f = c.querySelector('.flip');
  f.classList.add('on'); vib(25); fx.link();
  setTimeout(function () { c.classList.toggle('flipped'); }, 300);
  setTimeout(function () { f.classList.remove('on'); }, 650);
}

/* ---------- PROFILE (me) ---------- */
function profileMenu() {
  if (!NEW) return pop([{ t: T.card, f: function () { go('moodDetail', { id: 'me' }); } }, { t: T.mask, f: toggleMask }, { t: 'Status', f: function () { go('status'); } }]);
  sheet([
    { t: 'Mood Details', f: function () { go('moodDetail', { id: 'me' }); } },
    { t: st.masked ? 'Unmask' : 'Mask', f: toggleMask },
    { t: 'Set Audio / Video Status', f: function () { go('status'); } },
    { t: 'Settings', f: function () { go('settings'); } },
    { t: st.night ? 'Turn On Lights' : 'Turn Off Lights', f: toggleNight },
    { t: 'Contact Us', f: function () { go('contact'); } }]);
}
function toggleMask() { st.masked = !st.masked; save(); refresh(); toast(st.masked ? 'You are now ' + (NEW ? 'masked' : 'veiled') : 'Mask removed'); }
var SURVEY = ['I am the life of the party', 'I often forget to put things back in their proper place', 'I have difficulty understanding abstract ideas', 'I am not interested in other people\'s problems', 'I get upset easily', 'I keep in the background', 'I make a mess of things', 'I do not have a good imagination', 'I sympathize with others\' feelings'];
var survey = {};
S.profile = function (p) {
  var me = DB.me, t = p.tab || 0, myPosts = DB.posts.filter(function (x) { return x.uid === 'me'; }).length;
  var pct = [86, Math.round(Object.keys(survey).length / SURVEY.length * 100), 100][t];
  var h = hdr({ title: 'Profile' }) + '<div class="body" id="pb"><div class="cover" style="background:' + cover(me) + '"><span class="cam" ' + on(function () { toast('Choose cover photo (gallery)'); }) + '>' + I('cam', 12) + ' Edit</span><div class="pic" ' + on(function () { toast('Choose profile picture'); }) + '>' + hexAv(me, 92) + '</div></div>' +
    '<div class="phead"><div class="nm"><span ' + on(function () { p.view = null; refresh(); }) + '>' + esc(st.masked ? 'Masked User' : me.name) + '</span>' + VER + '<span style="flex:1"></span><button class="dots" ' + on(profileMenu) + '>' + I('dots') + '</button></div><div class="sub" style="padding-bottom:10px">' + esc(me.email) + '</div></div>' +
    '<div class="stats">' +
    '<button ' + on(function () { p.view = 'tribe'; refresh(); }) + '><b>' + tribe().length + '</b><span>' + T.tribe + '</span></button>' +
    '<button ' + on(function () { p.view = 'diary'; refresh(); }) + '><b>' + myPosts + '</b><span>Diary</span></button>' +
    '<button ' + on(function () { go('value', { id: 'me' }); }) + '><b>' + valueTotal('me') + '</b><span>' + T.value + '</span></button></div>';
  if (p.view === 'tribe') return h + '<div class="hint">Tap your name to return to your profile</div>' + tribe().map(tribeCard).join('') + '</div>';
  if (p.view === 'diary') return h + '<div class="hint">Tap your name to return to your profile</div>' + diary('me') + '</div>';
  h += '<div class="tabs">' + ['About', 'Myself', 'Favorites'].map(function (l, i) { return '<button class="' + (i === t ? 'on' : '') + '" style="text-transform:none;font-size:15px" ' + on(function () { p.tab = i; refresh(); }) + '>' + l + '</button>'; }).join('') + '</div>' +
    '<div class="progress"><i style="width:' + pct + '%"></i><b>' + pct + '%</b></div><div style="height:14px"></div>';
  if (t === 0) {
    h += '<div class="card" style="overflow:hidden">' +
      fieldRow('Your Name', '<input value="' + esc(me.first) + '">') + fieldRow('Surname', '<input value="' + esc(me.last) + '">') +
      fieldRow('Profile name', '<input value="' + esc(me.profile) + '"><span class="pen">' + I('edit', 16) + '</span>') +
      fieldRow('Birthday', '<input type="date" value="' + me.dob + '">') +
      fieldRow('Gender', ['Male', 'Female'].map(function (g) { return '<span style="display:flex;gap:6px;align-items:center;margin-right:14px" ' + on(function () { me.gender = g; refresh(); }) + '><span class="' + (NEW ? 'rd' : 'cb') + (me.gender === g ? ' on' : '') + '"></span>' + g + '</span>'; }).join('')) +
      fieldRow('Email', '<input value="' + esc(me.email) + '">') + fieldRow('Phone', '<input value="' + esc(me.phone) + '">') +
      fieldRow('Country', '<select><option>Pakistan</option><option>United Arab Emirates</option><option>United Kingdom</option><option>United States</option></select>') +
      fieldRow('Profession', '<input value="' + esc(me.prof) + '">') + '</div>';
  } else if (t === 1) {
    h += '<div class="hint" style="padding-bottom:8px">Answer each statement with a signal — this powers Forehint.</div><div class="card">' + SURVEY.map(function (q, i) {
      var a = survey[i];
      return '<div class="row"><div class="grow" style="font-size:14px">' + q + '</div>' + (a ? '<button ' + on(function () { delete survey[i]; refresh(); }) + '>' + flag(a, 16) + '</button>' :
        ['r', 'o', 'g'].map(function (c) { return '<button style="padding:4px 6px" ' + on(function () { survey[i] = c; vib(10); refresh(); }) + '>' + flag(c, 14) + '</button>'; }).join('')) + '</div>';
    }).join('') + '</div>';
  } else {
    h += '<div class="card">' + [['Favorite Film', 'film'], ['Favorite Personality', 'person'], ['Favorite Place', 'place']].map(function (f) {
      return '<div class="row"><div class="grow"><div class="sub2">' + f[0] + '</div><input id="fv_' + f[1] + '" value="' + esc(me.fav[f[1]]) + '" style="border:0;outline:0;width:100%;padding:4px 0;font-size:15px" readonly></div><button class="pen" style="color:var(--sel)" ' + on(function () { var i = $('#fv_' + f[1]); i.readOnly = false; i.focus(); }) + '>' + I('edit', 18) + '</button></div>';
    }).join('') + '</div>';
  }
  return h + '<div class="pad"><button class="btn" ' + on(function () { toast('Changes saved'); }) + '>Save Changes</button></div></div>'; // API_TODO: PUT /profile
};
AFTER.profile = function (p) { swipe($('#pb'), function () { if ((p.tab || 0) < 2 && !p.view) { p.tab = (p.tab || 0) + 1; refresh(); } }, function () { if ((p.tab || 0) > 0 && !p.view) { p.tab--; refresh(); } }); };
function fieldRow(l, inner) { return '<div class="field"><label>' + l + '</label>' + inner + '</div>'; }

/* ---------- OTHER USER PROFILE ---------- */
function relBadge(u) {
  if (u.rel === 'tribe') return '<span class="chip or">' + esc(u.role) + '</span>';
  if (u.rel === 'pendingOut') return '<span class="chip" style="color:var(--amber)">Pending</span>';
  if (u.rel === 'pendingIn') return '<button class="chip gr" ' + on(function () { go('assignRole', { id: u.id, after: 'accept' }); }) + '>Accept</button>';
  return '<button class="chip blue" ' + on(function () { if (NEW) go('assignRole', { id: u.id, after: 'connect' }); else { u.rel = 'pendingOut'; refresh(); toast('Request Sent'); } }) + '>Connect</button>';
}
S.user = function (p) {
  var u = U(p.id);
  var h = hdr({ title: u.name }) + '<div class="body"><div class="cover" style="background:' + cover(u) + '"><div class="pic">' + hexAv(u, 92) + '</div></div>' +
    '<div class="phead"><div class="nm">' + esc(u.name) + VER + '<span style="flex:1"></span>' + relBadge(u) + '<button class="dots" ' + on(function () { pop(relMenu(u)); }) + '>' + I('dots') + '</button></div>' +
    '<div class="sub">' + esc(u.prof) + '</div>' + (NEW ? '<div class="sub2" style="padding-bottom:6px">' + I('loc', 11) + ' ' + esc(u.city) + '</div>' : '<div style="height:8px"></div>') + '</div>' +
    '<div class="audio" style="background:var(--card);margin:0;border-radius:0;border-bottom:1px solid var(--line)"><button class="iconbtn" style="background:var(--sel);color:#fff;width:34px;height:34px" id="ap">' + I('play', 16) + '</button><div class="pb"><i id="apb" style="width:0"></i></div><span class="sub2" id="apt">0:00 / 0:12</span><span class="sub2">Audio status</span></div>' +
    '<div class="stats"><button ' + on(function () { p.view = 'tribe'; refresh(); }) + '><b>' + (NEW ? 150 : 30) + '</b><span>' + T.tribe + '</span></button><button ' + on(function () { p.view = 'diary'; refresh(); }) + '><b>' + DB.posts.filter(function (x) { return x.uid === u.id; }).length + '</b><span>Diary</span></button><button ' + on(function () { go('value', { id: u.id }); }) + '><b>' + valueTotal(u.id) + '</b><span>' + T.value + '</span></button></div>';
  if (p.view === 'diary') return h + diary(u.id) + '</div>';
  var others = DB.users.filter(function (o) { return o.id !== u.id; }).slice(0, 7);
  h += '<div class="sec">' + (NEW ? 'Contacts · mutual & pending first' : 'Contacts') + '</div><div class="card">' + others.map(function (o) {
    var tag = NEW ? (o.rel === 'tribe' ? '<span class="chip gr">Mutual</span>' : o.rel === 'pendingOut' ? '<span class="chip" style="color:var(--amber)">Pending</span>' : '') : '';
    return '<div class="row" ' + on(function () { openUser(o.id); }) + '>' + av(o, 42) + '<div class="grow"><div class="name">' + esc(o.name) + '</div><div class="sub">' + esc(o.prof) + '</div>' + (NEW ? '<div class="sub2">' + esc(o.city) + '</div>' : '') + '</div>' + tag + '</div>';
  }).join('') + '</div></div>';
  return h;
};
AFTER.user = function () {
  var b = $('#ap'); if (!b) return; var playing = false, t = 0, iv = null;
  function upd() { $('#apb').style.width = (t / 12 * 100) + '%'; $('#apt').textContent = '0:' + String(Math.floor(t)).padStart(2, '0') + ' / 0:12'; }
  b.onclick = function () {
    playing = !playing; b.innerHTML = I(playing ? 'pause' : 'play', 16);
    if (playing) { iv = setInterval(function () { t += 0.25; if (t >= 12) { t = 0; playing = false; clearInterval(iv); b.innerHTML = I('play', 16); } upd(); }, 250); } else clearInterval(iv);
  };
  cleanups.push(function () { clearInterval(iv); });
};

/* ---------- MOOD DETAILS / GRAVITY ---------- */
function gaugeSvg(v, col) {
  var a = Math.PI * (1 - v / 100), x = 50 + 38 * Math.cos(a), y = 52 - 38 * Math.sin(a);
  var len = Math.PI * 38, off = len * (1 - v / 100);
  return '<svg viewBox="0 0 100 60"><path d="M12 52a38 38 0 0176 0" fill="none" stroke="var(--line)" stroke-width="9" stroke-linecap="round"/><path d="M12 52a38 38 0 0176 0" fill="none" stroke="' + col + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + len + '" stroke-dashoffset="' + off + '" style="transition:stroke-dashoffset 1s,stroke 1s"/><line x1="50" y1="52" x2="' + x + '" y2="' + y + '" stroke="var(--text)" stroke-width="2.5" stroke-linecap="round" style="transition:all 1s"/><circle cx="50" cy="52" r="4" fill="var(--text)"/></svg>';
}
function levelColor(v) { return v < 20 ? '#8CC63F' : v < 40 ? '#C3D82E' : v < 60 ? '#F7D10A' : v < 80 ? '#F7A30A' : '#E5222B'; }
function detailMenu(u) {
  if (u.id === 'me') return profileMenu;
  if (!NEW) return function () { pop([{ t: 'Share', f: function () { share(u.name + "'s card"); } }]); };
  return function () { pop([{ t: 'Share', f: function () { share(u.name + "'s Mood: " + (u.moodTxt || '')); } }].concat(relMenu(u))); };
}
S.moodDetail = function (p) {
  var u = U(p.id);
  if (!p.loaded) return hdr({ title: T.card }) + '<div class="body"><div style="padding:80px 0"><div class="loader"></div><div class="hint" style="text-align:center;margin-top:12px">Loading live mood…</div></div></div>';
  p.g = p.g || [rnd(20, 90), rnd(20, 90), rnd(10, 70)];
  var names = ['Happiness', 'Energy', 'Stress'];
  return hdr({ title: T.card, menuFn: detailMenu(u) }) + '<div class="body">' +
    '<div class="yt" id="yt"><span class="wm">' + (NEW ? 'Villaige' : '') + '</span><button class="play" ' + on(function () { try { location.href = DB.me.video; } catch (e) { } }) + '>' + I('play', 30) + '</button><button class="fs" ' + on(function () { var e = $('#yt'); (e.requestFullscreen || e.webkitRequestFullscreen || function () { }).call(e); }) + '>' + I('full', 22) + '</button><div style="position:absolute;bottom:10px;left:12px;font-size:12px;opacity:.8">Video status · YouTube</div></div>' +
    '<div class="row" style="background:var(--card)">' + hexAv(u, 52) + '<div class="grow" ' + on(function () { openUser(u.id); }) + '><div class="name" style="font-size:17px">' + esc(u.name) + VER + '</div><div class="sub">' + esc(u.prof) + '</div></div>' + (u.id === 'me' ? '' : relBadge(u)) + '</div>' +
    '<div class="card pad" style="text-align:center"><div style="font-size:46px">' + (u.mood || '😊') + '</div><div style="font-weight:700;font-size:17px;margin:6px 0">' + esc(u.moodTxt || DB.me.status) + '</div><div class="sub">A Mood is here from an intelligent ' + T.villager.toLowerCase() + ' of your choice.</div></div>' +
    '<div class="card"><div class="gauges">' + p.g.map(function (v, i) { return '<div class="gauge" id="g' + i + '">' + gaugeSvg(v, levelColor(v)) + '<b>' + v + '%</b><span>' + names[i] + '</span></div>'; }).join('') + '</div><div class="watermark-note">● LIVE — values update automatically</div></div>' +
    '<div class="card" style="display:flex">' + [['share', 'Share', function () { share((u.id === 'me' ? 'My' : u.name + "'s") + ' mood: ' + (u.moodTxt || DB.me.status)); }],
      [u.id === 'me' ? 'gear' : 'connect', u.id === 'me' ? 'Status' : (u.rel === 'tribe' ? u.role : u.rel === 'pendingOut' ? 'Pending' : u.rel === 'pendingIn' ? 'Accept' : 'Connect'), function () { if (u.id === 'me') go('status'); else if (u.rel === 'none') go('assignRole', { id: u.id, after: 'connect' }); else if (u.rel === 'pendingIn') go('assignRole', { id: u.id, after: 'accept' }); else if (u.rel === 'tribe') go('assignRole', { id: u.id }); }],
      ['gravity', 'Gravity', function () { go('gravity', { id: u.id === 'me' ? 'u1' : u.id }); }]].map(function (b) {
        return '<button style="flex:1;padding:14px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;color:var(--text2)" ' + on(b[2]) + '>' + I(b[0], 22) + esc(b[1]) + '</button>';
      }).join('') + '</div></div>';
};
function rnd(a, b) { return Math.round(a + Math.random() * (b - a)); }
AFTER.moodDetail = function (p) {
  if (!p.loaded) { var t = setTimeout(function () { p.loaded = 1; refresh(); vibPattern(p.g = [rnd(20, 90), rnd(20, 90), rnd(10, 70)]); }, 900); cleanups.push(function () { clearTimeout(t); }); return; }
  var iv = setInterval(function () {
    p.g = p.g.map(function (v) { return Math.max(3, Math.min(97, v + rnd(-12, 12))); });
    p.g.forEach(function (v, i) { var g = $('#g' + i); if (!g) return; g.querySelector('svg').outerHTML = gaugeSvg(v, levelColor(v)); g.querySelector('b').textContent = v + '%'; });
  }, 3500);
  cleanups.push(function () { clearInterval(iv); });
};
function vibPattern(vals) { if (!NEW || !st.set.vib) return; var pat = []; vals.forEach(function (v) { pat.push(v * 4, 180); }); try { navigator.vibrate(pat); } catch (e) { } try { Android.vibrate(vals[0] * 4); } catch (e) { } }
var PARAMS = [['Honesty', '#3498DB'], ['Kindness', '#27AE60'], ['Patience', '#9B59B6'], ['Humor', '#F39C12'], ['Intelligence', '#E74C3C'], ['Punctuality', '#1ABC9C']];
S.gravity = function (p) {
  var u = U(p.id);
  p.a = p.a || PARAMS.map(function () { return rnd(30, 95); }); p.b = p.b || PARAMS.map(function () { return rnd(30, 95); });
  var sa = Math.round(p.a.reduce(function (x, y) { return x + y; }) * 1.7), sb = Math.round(p.b.reduce(function (x, y) { return x + y; }) * 1.7);
  var pk = st.pokes[u.id], poked = pk && Date.now() - pk < 3600e3;
  return hdr({ title: NEW ? 'Gravity' : 'Score Card', menuFn: detailMenu(u) }) + '<div class="body"><div class="card pad"><div style="display:flex;align-items:center;justify-content:space-around;text-align:center">' +
    '<div>' + hexAv(DB.me, 64) + '<div class="name" style="margin-top:6px">You</div><div class="score" id="sa">' + (p.loaded ? sa : '<div class="loader" style="margin:10px auto"></div>') + '</div></div><div class="muted" style="font-weight:800">VS</div>' +
    '<div ' + on(function () { openUser(u.id); }) + '>' + hexAv(u, 64) + '<div class="name" style="margin-top:6px">' + esc(u.name.split(' ')[0]) + '</div><div class="score" id="sb" style="color:var(--amber)">' + (p.loaded ? sb : '<div class="loader" style="margin:10px auto"></div>') + '</div></div></div></div>' +
    '<div class="card pad">' + PARAMS.map(function (pr, i) {
      return '<div class="kv"><b>' + pr[0] + '</b><span class="muted"><span style="color:var(--sel)" id="pa' + i + '">' + p.a[i] + '</span> · <span style="color:var(--amber)" id="pb' + i + '">' + p.b[i] + '</span></span></div>' +
        '<div class="bar" style="margin-bottom:4px"><i id="ba' + i + '" style="width:' + (p.loaded ? p.a[i] : 0) + '%;background:' + pr[1] + '"></i></div><div class="bar" style="height:6px"><i id="bb' + i + '" style="width:' + (p.loaded ? p.b[i] : 0) + '%;background:' + pr[1] + '88"></i></div>';
    }).join('') + '<div class="watermark-note">● LIVE score — parameters and colors come from admin</div></div>' +
    '<div class="pad" style="display:flex;gap:10px"><button class="btn out" ' + on(function () { share('Gravity: Me ' + sa + ' vs ' + u.name + ' ' + sb); }) + '>Share</button>' +
    (NEW && u.id !== 'me' ? '<button class="btn" style="' + (poked ? 'background:#7FB2EE' : '') + '" ' + on(function () { poke(u); }) + '>POKE</button>' : '') + '</div></div>';
};
AFTER.gravity = function (p) {
  if (!p.loaded) { var t = setTimeout(function () { p.loaded = 1; refresh(); }, 900); cleanups.push(function () { clearTimeout(t); }); return; }
  var iv = setInterval(function () {
    var i = rnd(0, PARAMS.length - 1); p.a[i] = Math.max(5, Math.min(99, p.a[i] + rnd(-6, 6))); p.b[i] = Math.max(5, Math.min(99, p.b[i] + rnd(-6, 6)));
    ['a', 'b'].forEach(function (k) { var e = $('#p' + k + i); if (e) { e.textContent = p[k][i]; $('#b' + k + i).style.width = p[k][i] + '%'; } var s = $('#s' + k); if (s) s.textContent = Math.round(p[k].reduce(function (x, y) { return x + y; }) * 1.7); });
  }, 2500);
  cleanups.push(function () { clearInterval(iv); });
};
function poke(u) {
  var last = st.pokes[u.id];
  if (last && Date.now() - last < 3600e3) { var m = Math.ceil((3600e3 - (Date.now() - last)) / 60000); toast('You have already Poked ' + u.name + ', You can poke again after ' + m + ' minutes'); return; }
  st.pokes[u.id] = Date.now(); save(); vib(60); fx.pop(); toast('You Poked ' + u.name); refresh(); // API_TODO: POST /pokes
}

/* ---------- MOODS ---------- */
S.moods = function (p) {
  var list = tribe();
  if (!p.timers) { p.timers = {}; list.forEach(function (u) { p.timers[u.id] = rnd(8, 45); }); }
  return hdr({ title: 'Moods', right: NEW ? '' : '<button class="ib sm" ' + on(function () { p.loaded = 0; refresh(); }) + '>' + I('refresh') + '</button>' }) + '<div class="body"><div class="card">' +
    list.map(function (u) {
      return '<div class="row" style="padding:14px" ' + on(function () { fx.link(); vib(20); go('moodDetail', { id: u.id }); }) + '>' + hexAv(u, NEW ? 54 : 44, NEW) + '<div class="grow"><div class="name">' + esc(u.name) + '</div><div class="sub" style="font-size:' + (NEW ? 14 : 12) + 'px">' + esc(u.moodTxt || 'Mood will refresh in') + '</div></div>' +
        '<div class="mood-hex" id="mh_' + u.id + '">' + (p.loaded ? '<span class="em">' + u.mood + '</span><span class="t" id="mt_' + u.id + '">' + fmt(p.timers[u.id]) + '</span>' : '<div class="loader" style="width:22px;height:22px"></div>') + '</div></div>';
    }).join('') + '</div><div class="hint" style="text-align:center">Moods refresh automatically when their timer ends</div></div>';
};
function fmt(s) { return '00:' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
AFTER.moods = function (p) {
  if (!p.loaded) { var t = setTimeout(function () { p.loaded = 1; refresh(); }, 1100); cleanups.push(function () { clearTimeout(t); }); return; }
  var EM = ['😊', '😂', '😢', '😠', '😴', '🥰', '🤩', '😌', '🤔', '😎', '😇', '🥳'];
  var iv = setInterval(function () {
    tribe().forEach(function (u) {
      p.timers[u.id]--;
      var te = $('#mt_' + u.id); if (te) te.textContent = fmt(Math.max(0, p.timers[u.id]));
      if (p.timers[u.id] <= 0) {
        var box = $('#mh_' + u.id), em = box && box.querySelector('.em');
        if (em) { em.classList.add('burst'); fx.burst(); }
        setTimeout(function () {
          u.mood = EM[rnd(0, EM.length - 1)]; p.timers[u.id] = rnd(15, 50);
          var b2 = $('#mh_' + u.id); if (b2) { b2.querySelector('.em').outerHTML = '<span class="em emerge">' + u.mood + '</span>'; fx.pop(); vib(40); }
        }, 450);
      }
    });
  }, 1000);
  cleanups.push(function () { clearInterval(iv); });
};

/* ---------- MESSAGES / CHAT ---------- */
S.messages = function () {
  var list = DB.chats.filter(function (c) { return st.blocked.indexOf(c.uid) < 0; });
  return hdr({ title: NEW ? 'Messages' : 'Letters', right: NEW ? '' : '<button class="ib sm" ' + on(function () { go('selectContact'); }) + '>' + I('edit') + '</button>' }) + '<div class="body">' +
    (list.length ? '<div class="sec" style="color:var(--sel);text-transform:none;font-size:16px;font-weight:500">' + unreadCount() + ' New messages</div><div class="card">' + list.map(function (c) {
      var u = U(c.uid), last = c.msgs[c.msgs.length - 1];
      return '<div class="row" ' + lp(function () { sheet([{ t: 'Clear Chat', danger: 1, f: function () { c.msgs = []; c.unread = 0; refresh(); toast('Chat cleared'); } }, { t: 'Mute', f: function () { toast(u.name + ' muted'); } }], u.name); }) + ' ' + on(function () { c.unread = 0; go('chat', { id: u.id }); }) + '>' + av(u, 48) +
        '<div class="grow"><div style="display:flex;justify-content:space-between"><span class="name">' + esc(u.name) + '</span><span class="sub2">' + esc(c.when) + '</span></div><div style="display:flex;justify-content:space-between;gap:8px"><span class="sub ell">' + esc(last ? last.t : 'No messages') + '</span>' + (c.unread ? '<span class="chip blue" style="padding:1px 7px">' + c.unread + '</span>' : '') + '</div></div></div>';
    }).join('') + '</div>' + (NEW ? '<div class="hint" style="text-align:center">Tip: press and hold a chat to clear it</div>' : '') : '<div class="empty">' + I('mail', 48) + '<div style="margin-top:10px">No Messages yet</div></div>') + '</div>';
};
S.selectContact = function () {
  return hdr({ title: 'Write to' }) + '<div class="body"><div class="card">' + tribe().map(function (u) {
    return '<div class="row" ' + on(function () { go('chat', { id: u.id }, true); }) + '>' + av(u, 44) + '<div class="grow"><div class="name">' + esc(u.name) + '</div><div class="sub">' + esc(u.moodTxt || '') + '</div></div>' + flag(u.avail || 'g', 14) + '</div>';
  }).join('') + '</div></div>';
};
S.chat = function (p) {
  var u = U(p.id), c = DB.chats.find(function (x) { return x.uid === u.id; });
  if (!c) { c = { uid: u.id, unread: 0, when: 'now', msgs: [] }; DB.chats.push(c); }
  var menu = function () {
    pop(NEW ? [{ t: 'View Mood Details', f: function () { go('moodDetail', { id: u.id }); } }, { t: 'Mute', f: function () { toast(u.name + ' muted'); } }, { t: 'Clear Chat', f: function () { c.msgs = []; refresh(); } }, { t: 'Block', f: function () { block(u); } }, { t: 'Complaint (Value)', f: function () { go('complaints', { id: u.id }); } }, { t: 'Mask', f: function () { toast(u.name + ' masked'); } }]
      : [{ t: 'View Card', f: function () { go('moodDetail', { id: u.id }); } }, { t: 'Mute', f: function () { toast('Muted'); } }, { t: 'Clear chat', f: function () { c.msgs = []; refresh(); } }, { t: 'Block', f: function () { block(u); } }, { t: 'FIR', f: function () { go('complaints', { id: u.id }); } }, { t: 'Veil', f: function () { toast('Veiled'); } }]);
  };
  var prev = null, html = '';
  c.msgs.forEach(function (m) {
    if (m.d) html += '<div class="date"><span>' + esc(m.d) + '</span></div>';
    var first = !prev || prev.me !== m.me || m.d;
    html += '<div class="bub' + (m.me ? ' me' : '') + (first ? ' first' : '') + '">' + esc(m.t) + '<div class="tm">' + esc(m.at) + '</div></div>';
    prev = m;
  });
  if (!c.msgs.length) html = '<div class="empty">Say hello to ' + esc(u.name.split(' ')[0]) + ' 👋</div>';
  var av_ = u.avail || 'g', availWord = { g: 'Available', o: 'Busy', r: 'In hour' }[av_];
  return '<div class="hdr"><button class="ib" ' + on(back) + '>' + I('back') + '</button><div ' + on(function () { openUser(u.id); }) + ' style="display:flex;gap:8px;align-items:center">' + av(u, 34) + '<div><div style="font-weight:600;font-size:14px">' + esc(u.name) + '</div><div style="font-size:' + (NEW ? 13 : 11) + 'px;opacity:.85">' + esc(u.role || '') + '</div></div></div><div class="sp"></div>' +
    '<div style="display:flex;gap:4px;align-items:flex-end;margin-right:4px;flex-direction:column"><div style="display:flex;gap:6px">' + ['r', 'o', 'g'].map(function (k) { return '<span style="opacity:' + (k === av_ ? 1 : .35) + '">' + flag(k, 12) + '</span>'; }).join('') + '</div><span style="font-size:10px">' + availWord + '</span></div>' +
    '<button class="ib sm" ' + on(menu) + '>' + I('dots') + '</button></div>' +
    '<div style="flex:1;position:relative;display:flex;flex-direction:column;overflow:hidden">' + (NEW ? '<div class="chatbg" style="background:' + cover(u) + '"></div>' : '') + '<div class="msgs" id="msgs">' + html + '</div></div>' +
    '<div class="composer"><input id="ci" placeholder="Type a message"><button class="send" id="sb">' + I('send') + '</button></div>';
};
AFTER.chat = function (p) {
  var m = $('#msgs'); m.scrollTop = m.scrollHeight;
  var i = $('#ci'), b = $('#sb'), c = DB.chats.find(function (x) { return x.uid === p.id; });
  i.addEventListener('input', function () { b.classList.toggle('on', !!i.value.trim()); });
  function send() {
    var v = i.value.trim(); if (!v) return;
    var d = new Date(), at = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
    c.msgs.push({ me: 1, t: v, at: at }); c.when = at; i.value = ''; fx.pop(); // API_TODO: POST /messages
    refresh(); setTimeout(function () { var ii = $('#ci'); if (ii) ii.focus(); }, 30);
    var t = setTimeout(function () { c.msgs.push({ me: 0, t: ['👍', 'Ok sure', 'Haha 😄', 'Talk later', 'Nice!'][rnd(0, 4)], at: at }); if (cur().name === 'chat') refresh(); }, 1600);
  }
  b.onclick = send; i.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
};

/* ---------- NOTIFICATIONS ---------- */
S.notifications = function () {
  return hdr({ title: 'Notifications' }) + '<div class="body"><div class="card">' + DB.notifs.map(function (n) {
    var u = U(n.uid);
    return '<div class="row" ' + on(function () { openUser(u.id); }) + '>' + av(u, 44) + '<div class="grow"><span class="name">' + esc(u.name) + '</span> <span style="color:var(--text2)">' + esc(n.t) + '</span><div class="sub2">' + esc(n.w) + ' ago</div></div></div>';
  }).join('') + '</div></div>';
};

/* ---------- SEARCH / REQUESTS / INVITE ---------- */
function relAction(u) {
  if (u.rel === 'tribe') return '<button class="iconbtn" style="color:#E5222B;background:#FDE2E3" ' + on(function () { pop(relMenu(u)); }) + '>' + I('discon') + '</button>';
  if (u.rel === 'pendingOut') return '<button class="iconbtn" style="color:#F7A30A;background:#FFF1D6" ' + on(function () { toast('Request pending'); }) + '>' + I('pending') + '</button>';
  if (u.rel === 'pendingIn') return '<button class="chip gr" style="padding:8px 14px" ' + on(function () { if (NEW) go('assignRole', { id: u.id, after: 'accept' }); else { u.rel = 'tribe'; u.role = 'Friend'; refresh(); toast('Request accepted'); } }) + '>Accept</button>';
  return '<button class="iconbtn" style="color:#1F6FC5;background:#E3F0FD" ' + on(function () { if (NEW) go('assignRole', { id: u.id, after: 'connect' }); else { u.rel = 'pendingOut'; refresh(); toast('Request Sent'); } }) + '>' + I('connect') + '</button>';
}
function personRow(u, right) {
  return '<div class="row">' + '<div ' + on(function () { openUser(u.id); }) + '>' + av(u, 48) + '</div><div class="grow" ' + on(function () { openUser(u.id); }) + '><div class="name" style="color:var(--text)">' + esc(u.name) + '</div><div class="sub">' + esc(u.prof) + '</div><div class="sub2">' + esc(u.city) + '</div></div>' + right + '</div>';
}
S.search = function (p) {
  var t = p.tab || 0, h = hdr({ title: T.find }) + tabsBar(['Search', 'Requests', 'Invite'], t, function (i) { p.tab = i; refresh(); }) + '<div class="body" id="sbd">';
  if (t === 0) {
    var q = (p.q || '').toLowerCase(), list = DB.users.filter(function (u) { return !q || (u.name + u.prof + u.city).toLowerCase().indexOf(q) >= 0; });
    h += '<div class="searchbar"><input id="sq" placeholder="Search by name or email" value="' + esc(p.q || '') + '"></div>';
    if (NEW) h += '<div class="hint" style="display:flex;gap:14px;padding-bottom:6px"><span><span class="counter-dot" style="background:#1F6FC5"></span>Connect</span><span><span class="counter-dot" style="background:#F7A30A"></span>Pending</span><span><span class="counter-dot" style="background:#E5222B"></span>Disconnect</span></div>';
    h += '<div class="card">' + list.map(function (u) { return personRow(u, relAction(u)); }).join('') + '</div>';
  } else if (t === 1) {
    var rq = DB.users.filter(function (u) { return u.rel === 'pendingIn'; });
    h += rq.length ? '<div class="card">' + rq.map(function (u) { return personRow(u, '<div style="display:flex;gap:6px">' + relAction(u) + '<button class="iconbtn" style="background:var(--fill)" ' + on(function () { u.rel = 'none'; refresh(); toast('Request rejected'); }) + '>' + I('x', 18) + '</button></div>'); }).join('') + '</div>' : '<div class="empty">No pending requests</div>';
  } else {
    h += '<div class="pad" style="text-align:center"><img src="img/ic_main_app.png" style="width:90px"><h3 style="margin:10px 0 4px">Forehint is better with contacts</h3><p class="muted">Invite your friends from other platforms to join you.</p></div><div class="card">' +
      [['WhatsApp', '#25D366'], ['Facebook', '#1877F2'], ['SMS', '#34C759'], ['Email', '#EA4335'], ['Instagram', '#E1306C'], ['Copy link', '#888']].map(function (s) {
        return '<div class="row" ' + on(function () { share('Join me on Forehint! See my moods, situations and more.'); }) + '><span class="iconbtn" style="background:' + s[1] + ';color:#fff">' + I('share', 18) + '</span><div class="grow name" style="font-weight:500">Invite via ' + s[0] + '</div><span class="chev">›</span></div>';
      }).join('') + '</div>';
  }
  return h + '</div>';
};
AFTER.search = function (p) {
  var q = $('#sq'); if (q) q.addEventListener('input', function () { p.q = q.value; var pos = q.selectionStart; refresh(); var n = $('#sq'); n.focus(); n.setSelectionRange(pos, pos); });
  swipe($('#sbd'), function () { if ((p.tab || 0) < 2) { p.tab = (p.tab || 0) + 1; refresh(); } }, function () { if ((p.tab || 0) > 0) { p.tab--; refresh(); } });
};

/* ---------- ROLE / GROUP ---------- */
S.assignRole = function (p) {
  var u = U(p.id); p.sel = p.sel || u.role;
  var roles = DB.roles.slice(); if (p.sel && NEW) { roles.splice(roles.indexOf(p.sel), 1); roles.unshift(p.sel); }
  return hdr({ title: 'Assign Role' }) + '<div class="body"><div class="row" style="background:var(--card)">' + av(u, 50) + '<div class="grow"><div class="name">' + esc(u.name) + '</div><div class="sub">' + (p.after === 'connect' ? 'Choose a role to send your request' : p.after === 'accept' ? 'Choose a role to accept the request' : 'Who is ' + esc(u.name.split(' ')[0]) + ' to you?') + '</div></div></div>' +
    '<div class="card">' + roles.map(function (r, i) {
      var onn = p.sel === r;
      return '<div class="row" ' + on(function () { pickRole(p, u, r); }) + ' style="' + (onn && NEW ? 'background:#E3F0FD10' : '') + '"><span class="rd' + (onn ? ' on' : '') + '"></span><div class="grow" style="' + (onn ? 'font-weight:700;color:var(--sel)' : '') + '">' + r + '</div>' + (onn && NEW && i === 0 ? '<span class="chip blue">Selected</span>' : '') + '</div>';
    }).join('') + '</div></div>';
};
function pickRole(p, u, r) {
  var changing = u.rel === 'tribe' && u.role && u.role !== r && !p.after;
  if (changing && NEW) {
    var n = st.roleCh[u.id] || 0;
    if (n >= DB.admin.roleChanges) { toast('You can change the role of ' + u.name + ' only ' + DB.admin.roleChanges + ' times', 'ic_popup_redcross'); return; }
    st.roleCh[u.id] = n + 1; save();
  }
  p.sel = r; vib(15);
  if (p.after === 'connect') { u.rel = 'pendingOut'; u.role = r; toast('Request sent to ' + u.name + ' as your ' + r, 'ic_popup_greentick'); back(); return; }
  if (p.after === 'accept') { u.rel = 'tribe'; u.role = r; u.group = u.group || 'Groups'; toast(u.name + ' joined your ' + T.tribe + ' as ' + r, 'ic_popup_greentick'); back(); return; }
  u.role = r; refresh();
  toast(u.name + ' is now your ' + r + (NEW && changing ? ' (' + (DB.admin.roleChanges - st.roleCh[u.id]) + ' changes left)' : ''), 'ic_popup_greentick');
}
S.assignGroup = function (p) {
  var u = U(p.id);
  return hdr({ title: 'Assign Group' }) + '<div class="body"><div class="row" style="background:var(--card)">' + av(u, 50) + '<div class="grow"><div class="name">' + esc(u.name) + '</div><div class="sub">Current group: <b>' + esc(u.group || 'Groups') + '</b></div></div></div><div class="card">' +
    DB.groups.map(function (g) {
      var n = tribe().filter(function (x) { return (x.group || 'Groups') === g; }).length;
      return '<div class="row"><span class="rd' + ((u.group || 'Groups') === g ? ' on' : '') + '" ' + on(function () { u.group = g; refresh(); toast(u.name + ' added to ' + g, 'ic_popup_greentick'); }) + '></span><div class="grow" ' + on(function () { u.group = g; refresh(); toast(u.name + ' added to ' + g, 'ic_popup_greentick'); }) + '>' + g + '<div class="sub2">' + n + ' contacts</div></div><button class="chip blue" ' + on(function () { go('group', { g: g }); }) + '>View Contacts</button></div>';
    }).join('') + '</div></div>';
};
S.group = function (p) {
  var list = tribe().filter(function (x) { return (x.group || 'Groups') === p.g; });
  return hdr({ title: p.g }) + '<div class="body">' + (list.length ? '<div class="card">' + list.map(function (u) {
    return '<div class="row">' + av(u, 46, NEW ? 'round' : 'hex') + '<div class="grow" ' + on(function () { openUser(u.id); }) + '><div class="name">' + esc(u.name) + '</div><div class="sub" style="color:var(--amber)">' + esc(u.role || '') + '</div></div>' +
      (p.g !== 'Groups' ? '<button class="dots" ' + on(function () { pop([{ t: 'Remove from group', f: function () { u.group = 'Groups'; refresh(); toast(u.name + ' moved to Groups'); } }]); }) + '>' + I('dots') + '</button>' : '') + '</div>';
  }).join('') + '</div>' : '<div class="empty">No contacts in this group</div>') + '</div>';
};

/* ---------- VALUE (FIRs) ---------- */
var VAL = {};
function val(id) { if (!VAL[id]) VAL[id] = { ap: DB.appreciations.map(function () { return rnd(0, 9); }), co: DB.firTypes.map(function () { return rnd(0, 5); }), po: tribe().map(function () { return rnd(0, 6); }), mine: {} }; return VAL[id]; }
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
function valueTotal(id) { var v = val(id); return NEW ? sum(v.ap) + sum(v.co) + sum(v.po) : sum(v.co); }
S.value = function (p) {
  var u = U(p.id), v = val(p.id);
  if (!NEW) return S.complaints(p);
  return hdr({ title: T.value + (p.id === 'me' ? '' : ' · ' + u.name) }) + '<div class="body"><div class="card pad" style="text-align:center"><div class="muted" style="font-size:13px;letter-spacing:1px">TOTAL VALUE</div><div class="score">' + valueTotal(p.id) + '</div></div><div class="card">' +
    [['Appreciations', sum(v.ap), '#27AE60', 'heart', 'appreciations'], ['Complaints', sum(v.co), '#E5222B', 'info', 'complaints'], ['Pokes', sum(v.po), '#F7A30A', 'bolt', 'pokes']].map(function (r) {
      return '<div class="row" ' + on(function () { go(r[4], { id: p.id }); }) + '><span class="iconbtn" style="background:' + r[2] + '22;color:' + r[2] + '">' + I(r[3], 20) + '</span><div class="grow name">' + r[0] + '</div><b style="color:' + r[2] + ';font-size:17px">' + r[1] + '</b><span class="chev">›</span></div>';
    }).join('') + '</div></div>';
};
function checkList(p, key, labels, title, color) {
  var u = U(p.id), v = val(p.id), canVote = p.id !== 'me' && u.rel === 'tribe';
  v.mine[key] = v.mine[key] || {};
  return hdr({ title: title + (p.id === 'me' ? '' : ' · ' + u.name.split(' ')[0]) }) + '<div class="body"><div class="card">' + labels.map(function (l, i) {
    var sel = v.mine[key][i];
    return '<div class="row" ' + (canVote ? on(function () { v.mine[key][i] = !sel; refresh(); }) : '') + '>' + (canVote ? '<span class="cb' + (sel ? ' on' : '') + '"></span>' : '') + '<div class="grow">' + l + '</div><span class="chip" style="color:' + color + '">' + (v[key][i] + (sel ? 1 : 0)) + '</span></div>';
  }).join('') + '</div>' +
    (canVote ? '<div class="pad"><button class="btn" ' + on(function () { toast(title + ' submitted', 'ic_popup_greentick'); back(); }) + '>Submit</button></div><div class="hint" style="padding-top:0">' + esc(DB.admin.firNote) + '</div>' :
      '<div class="hint">' + (p.id === 'me' ? 'These are the ' + title.toLowerCase() + ' registered for you.' : 'Only ' + T.villager + 's can participate. Counters only.') + '</div>') + '</div>';
}
S.complaints = function (p) { return checkList(p, 'co', DB.firTypes, NEW ? 'Complaints' : 'FIRs', '#E5222B'); };
S.appreciations = function (p) { return checkList(p, 'ap', DB.appreciations, 'Appreciations', '#27AE60'); };
S.pokes = function (p) {
  var v = val(p.id);
  return hdr({ title: 'Pokes' }) + '<div class="body"><div class="card">' + tribe().map(function (u, i) {
    var pk = st.pokes[u.id], poked = pk && Date.now() - pk < 3600e3;
    return '<div class="row">' + av(u, 44) + '<div class="grow">' + userLink(u) + '<div class="sub">' + (v.po[i] || 0) + ' pokes</div></div>' + (p.id === 'me' ? '<button class="chip" style="color:' + (poked ? 'var(--sel)' : 'var(--text2)') + '" ' + on(function () { go('gravity', { id: u.id }); }) + '>POKE</button>' : '') + '</div>';
  }).join('') + '</div><div class="hint">Pokes can only be sent from the Gravity screen, once per hour per person.</div></div>';
};

/* ---------- STATUS ---------- */
S.status = function (p) {
  return hdr({ title: NEW ? 'Audio / Video Status' : 'Status' }) + '<div class="body">' +
    (NEW ? '' : '<div class="sec">Text Status</div><div class="card pad"><input class="inp" style="margin:0" value="' + esc(DB.me.status) + '"></div>') +
    '<div class="sec">Audio Status</div><div class="card pad" style="text-align:center"><button id="rec" class="iconbtn" style="width:72px;height:72px;margin:auto;background:' + (p.rec ? '#E5222B' : 'var(--sel)') + ';color:#fff" ' + on(function () {
      if (p.rec) { p.rec = 0; p.has = 1; refresh(); toast('Audio status recorded'); } else { p.rec = 1; refresh(); }
    }) + '>' + I('mic', 32) + '</button><div class="sub" style="margin-top:10px">' + (p.rec ? '● Recording… tap to stop' : p.has ? 'New audio status ready (0:08)' : 'Tap to record your audio status') + '</div></div>' +
    (NEW ? '<div class="sec">Video Status</div><div class="card pad"><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px"><span class="iconbtn" style="background:#FF000022;color:#E00">' + I('video') + '</span><div class="sub">Paste a YouTube link. It plays on your Mood Details and Score Card screens.</div></div><input class="inp" style="margin:0" placeholder="https://youtube.com/…" value="' + esc(DB.me.video) + '"></div>' : '') +
    '<div class="pad"><button class="btn" ' + on(function () { toast('Status updated', 'ic_popup_greentick'); back(); }) + '>Save</button></div></div>';
};

/* ---------- SETTINGS ---------- */
function setRow(label, key, sub) {
  var onn = !!st.set[key];
  return '<div class="row" ' + on(function () { st.set[key] = !onn; save(); refresh(); }) + '><div class="grow">' + label + (sub ? '<div class="sub2">' + sub + '</div>' : '') + '</div><span class="' + (NEW ? 'tg' : 'cb') + (onn ? ' on' : '') + '"></span></div>';
}
function linkRow(label, fn, right, danger) { return '<div class="row" ' + on(fn) + '><div class="grow" style="' + (danger ? 'color:#E5222B' : '') + '">' + label + '</div>' + (right ? '<span class="sub2">' + right + '</span>' : '') + '<span class="chev">›</span></div>'; }
function aboutPage(t) { return function () { dialog(t, t === 'About Forehint' ? 'Forehint lets you share moods, situations and questions with your Tribe and get signals and answers. Version 2.0 (demo build).' : 'This page will open on the Forehint website.', [{ t: 'OK' }]); }; }
S.settings = function (p) {
  if (!NEW) {
    var t = p.tab || 0, h = hdr({ title: 'Settings' }) + tabsBar(['General', 'Account', 'About'], t, function (i) { p.tab = i; refresh(); }) + '<div class="body"><div class="card">';
    if (t === 0) h += setRow('Push notifications', 'push') + setRow('Text to speech notifications', 'tts') + setRow('Vibrate', 'vib') + setRow('Sounds', 'sound') + setRow('Private profile', 'priv');
    if (t === 1) h += linkRow('Change password', function () { go('changePw'); }) + linkRow('Blocked contacts', function () { go('blocked'); }) + linkRow('Delete account', function () { go('deleteAcc'); }, '', 1);
    if (t === 2) h += linkRow('About us', aboutPage('About Forehint')) + linkRow('FAQs', aboutPage('FAQs')) + linkRow('Terms and privacy policy', aboutPage('Terms & Privacy Policy')) + linkRow('Contact forehint', function () { go('contact'); });
    return h + '</div></div>';
  }
  return hdr({ title: 'Settings' }) + '<div class="body">' +
    '<div class="sec">Notifications</div><div class="card">' + setRow('Push Notifications', 'push') + setRow('Text to Speech', 'tts', 'Pokes, complaints & appreciations are read aloud') + setRow('Vibration', 'vib') + setRow('Click Sounds', 'sound') + linkRow('Notification Sound', function () { go('sounds'); }, st.tone) + '</div>' +
    '<div class="sec">Privacy</div><div class="card">' + setRow('Private Profile', 'priv') + setRow('Show Online Status', 'online') + setRow('Allow Pokes', 'pokes') + '</div>' +
    '<div class="sec">Display</div><div class="card"><div class="row" ' + on(toggleNight) + '><div class="grow">Turn Off Lights<div class="sub2">Night mode</div></div><span class="tg' + (st.night ? ' on' : '') + '"></span></div></div>' +
    '<div class="sec">Account</div><div class="card">' + linkRow('Change Password', function () { go('changePw'); }) + linkRow('Blocked Contacts', function () { go('blocked'); }, st.blocked.length || '') + linkRow('Delete Account', function () { go('deleteAcc'); }, '', 1) + '</div>' +
    '<div class="sec">About</div><div class="card">' + linkRow('About Forehint', aboutPage('About Forehint')) + linkRow('FAQs', aboutPage('FAQs')) + linkRow('Terms & Privacy Policy', aboutPage('Terms & Privacy Policy')) + linkRow('Contact Us', function () { go('contact'); }) + '</div>' +
    '<div class="hint" style="text-align:center;padding:16px">Forehint 2.0 · demo build</div></div>';
};
S.sounds = function (p) {
  p.sel = p.sel || st.tone;
  return hdr({ title: 'Notification Sound' }) + '<div class="body"><div class="card">' + DB.sounds.map(function (s, i) {
    return '<div class="row" ' + on(function () { p.sel = s; tone(500 + i * 90, 900 + i * 120, 0.25, 'sine', 0.1); refresh(); }) + '><span class="rd' + (p.sel === s ? ' on' : '') + '"></span><div class="grow">' + s + '</div></div>';
  }).join('') + '</div><div class="pad" style="display:flex;gap:10px"><button class="btn out" ' + on(back) + '>Cancel</button><button class="btn" ' + on(function () { st.tone = p.sel; save(); toast('Notification sound saved', 'ic_popup_greentick'); back(); }) + '>Save</button></div></div>';
};
S.blocked = function () {
  var list = st.blocked.map(U);
  return hdr({ title: 'Blocked Contacts' }) + '<div class="body">' + (list.length ? '<div class="card">' + list.map(function (u) {
    return '<div class="row">' + av(u, 44) + '<div class="grow name">' + esc(u.name) + '</div><button class="chip blue" ' + on(function () { st.blocked.splice(st.blocked.indexOf(u.id), 1); save(); refresh(); toast(u.name + ' unblocked'); }) + '>Unblock</button></div>';
  }).join('') + '</div>' : '<div class="empty">No blocked contacts</div>') + '</div>';
};
S.changePw = function () {
  return hdr({ title: 'Change Password' }) + '<div class="body pad"><input class="inp" type="password" placeholder="Current password"><input class="inp" type="password" placeholder="New password"><input class="inp" type="password" placeholder="Confirm new password"><button class="btn" ' + on(function () { toast('Password changed', 'ic_popup_greentick'); back(); }) + '>Save</button></div>';
};
S.deleteAcc = function () {
  return hdr({ title: 'Delete Account' }) + '<div class="body pad"><div class="card pad" style="margin:0 0 14px"><b style="color:#E5222B">This is permanent.</b><p class="sub">Your Diary, ' + T.tribe + ', messages and ' + T.value + ' will be deleted and cannot be recovered.</p></div><input class="inp" type="password" placeholder="Enter your password"><button class="btn" style="background:#E5222B" ' + on(function () { dialog('Delete account?', 'This cannot be undone.', [{ t: 'Cancel' }, { t: 'Delete', c: '#E5222B', f: function () { st.logged = false; save(); reset('logout'); toast('Account deleted (demo)'); } }]); }) + '>Delete my account</button></div>';
};
S.contact = function (p) {
  p.sub = p.sub || 'Feedback';
  return hdr({ title: 'Contact Us' }) + '<div class="body"><div class="sec">Subject</div><div class="card">' + ['Feedback', 'Question', 'Help'].map(function (s) {
    return '<div class="row" ' + on(function () { p.sub = s; refresh(); if (s === 'Feedback' && NEW) appFeedback(); }) + '><span class="rd' + (p.sub === s ? ' on' : '') + '"></span><div class="grow">' + s + '</div></div>';
  }).join('') + '</div><div class="pad"><textarea class="inp" placeholder="Write your ' + p.sub.toLowerCase() + ' here…"></textarea>' +
    '<label class="btn out" style="margin-bottom:12px;display:flex;gap:8px;justify-content:center;align-items:center">' + I('img', 18) + ' Add screenshot<input type="file" accept="image/*" style="display:none" onchange="toast(\'Screenshot attached\')"></label>' +
    '<button class="btn" ' + on(function () { toast('Thanks! We will get back to you soon.', 'ic_popup_greentick'); back(); }) + '>Send</button></div></div>';
};

/* ---------- MAPS: tracker / freezones / villaige ---------- */
function streets() {
  var s = '<svg class="streets" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice"><rect width="400" height="700" fill="' + (st.night ? '#1d2630' : '#EDEEE6') + '"/>';
  var road = st.night ? '#3a4654' : '#FFFFFF', main = st.night ? '#5a4a26' : '#F9D66B';
  for (var i = 0; i < 9; i++) s += '<path d="M-20 ' + (i * 85 + 20) + ' L420 ' + (i * 85 - 30) + '" stroke="' + (i % 3 ? road : main) + '" stroke-width="' + (i % 3 ? 7 : 12) + '"/>';
  for (var j = 0; j < 6; j++) s += '<path d="M' + (j * 80 + 10) + ' -20 L' + (j * 80 + 50) + ' 720" stroke="' + (j % 2 ? road : main) + '" stroke-width="' + (j % 2 ? 7 : 11) + '"/>';
  s += '<rect x="250" y="400" width="90" height="70" fill="' + (st.night ? '#22402a' : '#CFE8C0') + '" rx="6"/>';
  ['BLOCK B', 'BLOCK D', 'WAPDA TOWN', 'BLOCK J3', 'BLOCK K2', 'BLOCK N1', 'BLOCK E1'].forEach(function (b, k) { s += '<text x="' + (30 + (k * 97) % 330) + '" y="' + (60 + k * 95) + '" font-size="11" fill="#8C9298" font-family="sans-serif">' + b + '</text>'; });
  return s + '</svg>';
}
var PINPOS = [[22, 22], [70, 18], [48, 34], [80, 45], [18, 52], [62, 60], [35, 72], [78, 78], [25, 88], [55, 86]];
S.map = function (p) {
  var free = p.kind === 'free', pins = '';
  if (free) pins = PINPOS.slice(0, 8).map(function (pp, i) { return '<div class="pin" style="left:' + pp[0] + '%;top:' + pp[1] + '%" ' + on(function () { toast('Free Zone: ' + DB.places[i][1] + ' — all Forehint features are free here'); }) + '><div class="hexwrap" style="background:#F7A30A"><div class="av hex" style="width:40px;height:40px;background:#fff;color:#F7A30A;font-size:10px;font-weight:800">FREE</div></div></div>'; }).join('');
  else pins = tribe().concat(DB.users.filter(function (u) { return u.rel !== 'tribe'; }).slice(0, 3)).map(function (u, i) { var pp = PINPOS[i % PINPOS.length]; return '<div class="pin" style="left:' + pp[0] + '%;top:' + pp[1] + '%" ' + on(function () { trackerPop(u); }) + '><div class="hexwrap" style="background:' + (u.rel === 'tribe' ? '#E5222B' : '#555') + '">' + av(u, 42) + '</div></div>'; }).join('');
  return hdr({ title: free ? 'Nearby FreeZones' : 'TrackMe' }) + '<div class="map">' + streets() + pins +
    '<div class="pin" style="left:50%;top:50%"><div style="width:18px;height:18px;border-radius:50%;background:#2F80ED;border:3px solid #fff;box-shadow:0 0 0 10px rgba(47,128,237,.2)"></div></div>' +
    '<div class="maplabel"><img src="img/ic_main_app.png">' + (free ? 'FreeZones' : 'Tracker') + '</div><button class="fab" ' + on(function () { toast('Centered on your location'); }) + '>' + I('nav') + '</button></div>';
};
function trackerPop(u) {
  vib(20);
  overlay('<div class="dialog" style="text-align:center"><div style="margin-bottom:10px">' + hexAv(u, 60) + '</div><h3>Select Mode</h3>' +
    '<button class="btn out" style="margin:14px 0 10px" ' + on(function () { closeOv(); go('moodDetail', { id: u.id }); }) + '>' + esc(u.name.split(' ')[0]) + '\'s ' + (NEW ? 'Mood Details' : 'Wallet') + '</button>' +
    '<button class="btn out" style="margin-bottom:10px" ' + on(function () { closeOv(); go('gravity', { id: u.id }); }) + '>' + (NEW ? 'Gravity (Score Card)' : 'Score Card') + '</button>' +
    '<button class="btn" style="background:#E5222B" ' + on(closeOv) + '>Cancel</button></div>');
}
S.villaige = function (p) {
  p.z = p.z || 0.4;
  var users = DB.users;
  return hdr({ title: 'Villaige' }) + '<div class="map" id="vm"><div id="vz" style="position:absolute;left:50%;top:50%;width:1000px;height:1400px;margin:-700px 0 0 -500px;transform:scale(' + p.z + ');transition:transform .25s">' + streets().replace('class="streets"', 'class="streets" style="position:absolute;inset:0"') +
    users.map(function (u, i) {
      var x = 8 + (i * 37) % 84, y = 8 + (i * 53) % 84;
      return '<div class="pin" style="left:' + x + '%;top:' + y + '%" ' + on(function () { liveCard(u); }) + '><div style="transform:scale(' + (1 / Math.max(p.z, .4)) + ');transform-origin:center"><img src="img/normal_ic.png" style="width:40px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4)) ' + (st.night ? '' : 'invert(.6) sepia(1) hue-rotate(170deg) saturate(4)') + '"><div style="font-size:' + Math.round(14 * Math.max(p.z, .5)) + 'px;text-align:center;color:' + (u.gender === 'F' ? '#E84393' : '#2F80ED') + '">' + (u.gender === 'F' ? '♀' : '♂') + '</div></div></div>';
    }).join('') + '</div>' +
    '<div class="zoomctl"><button ' + on(function () { p.z = Math.min(2.2, p.z + 0.2); zoomV(p); }) + '>+</button><button ' + on(function () { p.z = Math.max(0.3, p.z - 0.2); zoomV(p); }) + '>−</button></div>' +
    '<div class="maplabel" style="color:var(--text)"><img src="img/ic_main_app.png">Villaige · <span id="zl">' + Math.round(p.z * 100) + '%</span></div></div>';
};
function zoomV(p) { refresh(); }
AFTER.villaige = function (p) {
  var el = $('#vm'), d0 = null, z0 = p.z;
  el.addEventListener('touchstart', function (e) { if (e.touches.length === 2) { d0 = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); z0 = p.z; } }, { passive: true });
  el.addEventListener('touchmove', function (e) { if (d0 && e.touches.length === 2) { var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); p.z = Math.max(0.3, Math.min(2.2, z0 * d / d0)); $('#vz').style.transform = 'scale(' + p.z + ')'; $('#zl').textContent = Math.round(p.z * 100) + '%'; } }, { passive: true });
  el.addEventListener('touchend', function () { if (d0) { d0 = null; refresh(); } });
};
function liveCard(u) {
  vib(20); fx.link();
  overlay('<div class="center-card glass"><button style="position:absolute;right:12px;top:12px" ' + on(closeOv) + '>' + I('x', 20) + '</button>' +
    '<div ' + on(function () { closeOv(); openUser(u.id); }) + '>' + hexAv(u, 74) + '<div class="name" style="font-size:18px;margin-top:8px">' + esc(u.name) + '</div></div><div class="sub">' + esc(u.prof) + '</div><div class="sub2">' + esc(u.city) + '</div>' +
    '<div style="font-size:34px;margin:10px 0 4px">' + (u.mood || '🙂') + '</div><div class="sub">' + esc(u.moodTxt || '') + '</div>' +
    '<button class="btn" style="margin-top:14px" ' + on(function () { closeOv(); go('moodDetail', { id: u.id }); }) + '>View Mood</button></div>');
}

/* ---------- LIVE SCAN (camera) ---------- */
S.livescan = function (p) {
  var users = p.neighbors ? DB.users.slice(0, 6) : DB.users.slice(0, 8);
  return '<div class="hdr" style="position:absolute;left:0;right:0;background:transparent;z-index:6"><button class="ib" ' + on(back) + '>' + I('back') + '</button><div class="ttl">' + (p.neighbors ? 'Neighbors' : 'LiveScan') + '</div></div>' +
    '<div class="jungle" id="ls" style="background:linear-gradient(#3b3b3b,#111)"><video class="cam" id="camv" autoplay playsinline muted></video>' +
    users.map(function (u, i) { return '<div class="livepin" data-i="' + i + '" style="left:' + (15 + (i * 29) % 72) + '%;top:' + (28 + (i * 17) % 50) + '%" ' + on(function () { liveCard(u); }) + '><img src="img/live_pin_' + ['g', 'r', 'y'][i % 3] + '.png" style="width:26px;display:block;margin:0 auto"><div style="margin-top:-38px;margin-bottom:16px">' + av(u, 34, 'hex', 'margin:auto') + '</div>' + esc(u.name.split(' ')[0]) + '<br>' + (rnd(40, 900)) + ' m</div>'; }).join('') +
    '<div style="position:absolute;left:14px;bottom:20px;color:#fff;display:flex;gap:8px;align-items:center;font-weight:600"><img src="img/ic_livescanmode.png" style="width:36px">' + (p.neighbors ? 'Neighbors' : 'Live') + '</div>' +
    '<div id="camnote" style="position:absolute;top:70px;left:0;right:0;text-align:center;color:#ddd;font-size:12px"></div></div>';
};
AFTER.livescan = function () {
  var v = $('#camv'), stream = null;
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (s) { stream = s; if (v) v.srcObject = s; }).catch(function () { var n = $('#camnote'); if (n) n.textContent = 'Camera not available — showing demo view'; });
  }
  var iv = setInterval(function () { document.querySelectorAll('.livepin').forEach(function (e) { e.style.transform = 'translate(-50%,-100%) translate(' + rnd(-6, 6) + 'px,' + rnd(-4, 4) + 'px)'; e.style.transition = 'transform 1.5s'; }); }, 1500);
  cleanups.push(function () { clearInterval(iv); if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); });
};
var ANIMALS = [['🦁', 'Lion'], ['🐘', 'Elephant'], ['🦒', 'Giraffe'], ['🐒', 'Monkey'], ['🐊', 'Crocodile'], ['🦓', 'Zebra'], ['🐆', 'Leopard'], ['🦏', 'Rhino'], ['🐿️', 'Squirrel']];
S.jungle = function () {
  return '<div class="hdr" style="position:absolute;left:0;right:0;background:transparent;z-index:6"><button class="ib" ' + on(back) + '>' + I('back') + '</button><div class="ttl">Jungle Mode</div></div><div class="jungle" id="jg">' +
    ANIMALS.map(function (a, i) { var u = DB.users[i]; return '<div class="animal" data-i="' + i + '" style="left:' + rnd(5, 80) + '%;top:' + rnd(10, 80) + '%" ' + on(function () { vib(20); dialog(a[0] + ' ' + a[1], '<b>' + a[1] + ' (' + esc(u.name) + ')</b> was just here ' + rnd(1, 5) + ' hours ago.', [{ t: 'Profile', f: function () { openUser(u.id); } }, { t: 'OK' }]); }) + '>' + a[0] + '</div>'; }).join('') +
    '<div style="position:absolute;left:14px;bottom:20px;color:#fff;display:flex;gap:8px;align-items:center;font-size:13px"><img src="img/normal_ic.png" style="width:34px">Jungle Mode</div></div>';
};
AFTER.jungle = function () {
  var iv = setInterval(function () { document.querySelectorAll('.animal').forEach(function (e) { e.style.left = rnd(5, 80) + '%'; e.style.top = rnd(10, 80) + '%'; }); }, 3000);
  cleanups.push(function () { clearInterval(iv); });
};

/* ---------- boot ---------- */
window.addEventListener('online', function () { if (cur() && cur().name === 'home') refresh(); });
window.addEventListener('offline', function () { if (cur() && cur().name === 'home') refresh(); });
reset('splash');
