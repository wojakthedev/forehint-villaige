/* Villaige screens part 2: scans, search, needs, pages, letters, notifications, me, settings */
var OUT = function () { return Object.keys(DB.users).filter(function (k) { return !DB.users[k].tribe && !DB.users[k].jailed && !DB.users[k].created; }); };

/* ================= SCANS (full screen) ================= */
var PURPOSES = [['All', 'globe', 'Everyone around you'], ['Friendship', 'users', 'People to hang out with'], ['Relationship', 'heart', 'Dating & matchmaking'],
  ['Partnership', 'brief', 'Business partners'], ['Co-founder', 'rocket', 'Build a company together'], ['Interaction', 'msg', 'Light, friendly conversations']];
function pic(f, c) { return ic(purposeOf(f)[1], c || 's'); }
/* scan range (v6): each scan has its own radius slider */
var RANGES = { airscan: [10, 100, 5, 30, 'm'], camscan: [5, 50, 5, 30, 'm'], mapscan: [0.5, 10, 0.5, 1, 'km'] };
function rangeOf(n) { ST.range = ST.range || {}; return ST.range[n] != null ? ST.range[n] : RANGES[n][3]; }
function inRange(k, n) { var r = rangeOf(n); return RANGES[n][4] === 'km' ? DB.users[k].dist <= r * 1000 : DB.users[k].dist <= r; }
function rangeBar(n) {
  var R = RANGES[n], v = rangeOf(n);
  return '<div class="sx-rng"><span class="rg-i">' + ic('target', 's') + '</span><span class="tiny b">Range</span><input type="range" id="rng" min="' + R[0] + '" max="' + R[1] + '" step="' + R[2] + '" value="' + v + '"><b id="rngv">' + v + ' ' + R[4] + '</b></div>';
}
function scanCount(n) { return scanPeople().filter(function (k) { return inRange(k, n); }).length; }
function wireRange(n, upd) {
  var el = APP.querySelector('#rng'); if (!el) return;
  var paint = function () { el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); };
  paint();
  el.oninput = function () {
    ST.range = ST.range || {}; ST.range[n] = +el.value; paint();
    APP.querySelector('#rngv').textContent = el.value + ' ' + RANGES[n][4];
    APP.querySelectorAll('.sx-stage [data-k]').forEach(function (d) { d.classList.toggle('out', !inRange(d.getAttribute('data-k'), n)); });
    upd && upd();
  };
  el.onchange = function () { vib(6); };
}
function scanPeople() { var f = ST.purpose; return Object.keys(DB.users).filter(function (k) { var u = DB.users[k]; return u.dist && !u.jailed && !u.created && (f === 'All' || (u.purp || []).indexOf(f) > -1); }); }
/* scan avatar: real photo in Normal mode, an animal matched to status in Jungle mode */
function sav(k, s, o) { return ST.jungle ? jav(k, s) : av(k, s, o); }
function scanTap(k, how) { logUse((how || 'Air Scanned') + ' ' + U(k).name + (ST.purpose !== 'All' ? ' for ' + ST.purpose : ''), 'radar'); purposeSheet(k); }
function purposeOf(f) { return PURPOSES.filter(function (x) { return x[0] === f; })[0]; }
function filterSheet() {
  var all = Object.keys(DB.users).filter(function (k) { var u = DB.users[k]; return u.dist && !u.jailed; });
  sheet('<h3>Show me people for</h3><p class="small c-m" style="margin:4px 0 12px">Scans only show Villaigers open to this purpose.</p>' +
    '<p class="tiny c-m b">MODE</p><div class="mt" style="margin-bottom:14px">' + tabs([[0, 'Normal'], [1, '🐾 Jungle']], ST.jungle ? 1 : 0, function (v) { if (v && !useFeature('jungle', 'You switched to Jungle mode')) return; ST.jungle = v; closeSheet(true); refresh(); toast(v ? 'Jungle mode · photos become animals' : 'Normal mode · real photos'); }) +
    '<p class="tiny c-m" style="margin-top:6px">' + (ST.jungle ? 'Everyone appears as an animal that matches their status.' : 'Everyone appears with their real photo.') + '</p></div>' +
    '<p class="tiny c-m b">PURPOSE</p><div class="col mt" style="gap:8px">' + PURPOSES.map(function (p) {
    var n = p[0] === 'All' ? all.length : all.filter(function (k) { return (DB.users[k].purp || []).indexOf(p[0]) > -1; }).length, sel = ST.purpose === p[0];
    return '<button class="opt row ' + (sel ? 'on' : '') + '" ' + on(function () { if (!sel && p[0] !== 'All' && !useFeature('filter', 'You filtered scans for ' + p[0])) return; ST.purpose = p[0]; closeSheet(true); refresh(); vib(10); }) + '><span class="oi">' + ic(p[1], 's') + '</span><span class="grow" style="text-align:left"><b>' + p[0] + '</b><span class="tiny c-m" style="display:block">' + p[2] + '</span></span><span class="small c-m">' + n + '</span>' + (sel ? ic('check', 's') : '') + '</button>';
  }).join('') + '</div>');
}
function scanShell(n, title, sub, stage, dark) {
  var P = purposeOf(ST.purpose), vis = ST.scanVis == null ? 1 : ST.scanVis;
  return '<div class="scanx' + (dark ? ' dk' : '') + '">' + stage + (RANGES[n] ? rangeBar(n) : '') +
    '<div class="sx-top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="grow"><b class="head" style="font-size:18px">' + title + '</b><div class="tiny sx-sub"><span class="ldot"></span> ' + sub + '</div></div>' +
    '<button class="sx-f" ' + on(filterSheet) + '>' + (ST.jungle ? '🐾 ' : ic(P[1], 's')) + P[0] + ' ' + ic('down', 'xs') + '</button></div>' +
    '<div class="sx-bot"><div class="sx-vis"><span class="c-b">' + ic(vis ? 'eye' : 'eyeoff', 's') + '</span><div class="grow"><b class="small">Visible in scans</b><div class="tiny c-m">' + (vis ? 'Others nearby can find you' : 'You are hidden') + '</div></div><button class="tog ' + (vis ? 'on' : '') + '" aria-label="Visible in scans" ' + on(function () { ST.scanVis = vis ? 0 : 1; refresh(); toast(ST.scanVis ? 'You are visible in scans' : 'You are hidden from scans'); }) + '></button></div>' +
    tabs([['airscan', 'Air'], ['camscan', 'Camera'], ['mapscan', 'Map'], ['qrscan', 'QR']], n, function (v) { ST.stack[ST.stack.length - 1] = { n: v, p: {} }; render('fade'); }, 'sx-seg') + '</div></div>';
}
var RPOS = [[26, 24], [76, 30], [18, 62], [70, 72], [50, 88], [86, 52], [40, 12], [12, 40], [62, 12], [30, 84]];
SCR.airscan = function () {
  var ps = scanPeople();
  var stage = '<div class="sx-stage"><div class="radar"><div class="pulse"></div>' + [120, 230, 340].map(function (s) { return '<div class="rg" style="width:' + s + 'px;height:' + s + 'px"></div>'; }).join('') +
    '<div class="sweep"></div><div class="me">' + myDot() + '</div>' +
    ps.map(function (k, i) { var p = RPOS[i % 10]; return '<div class="pp tap' + (DB.users[k].tribe ? ' trb' : '') + (inRange(k, 'airscan') ? '' : ' out') + '" data-k="' + k + '" style="left:' + p[0] + '%;top:' + p[1] + '%;opacity:0" ' + on(function () { scanTap(k, 'Air Scanned'); }) + '>' + sav(k, 50, { mood: 1 }) + '</div>'; }).join('') + '</div>' +
    '<div class="sx-count" id="fc">Scanning…</div></div>';
  return scanShell('airscan', 'Air Scan', 'Live · around you', stage);
};
AFT.airscan = function () {
  var ks = scanPeople(), i = 0, fc = APP.querySelector('#fc');
  if (!ks.length) { fc.textContent = 'No one nearby for ' + ST.purpose + ' yet'; return; }
  TIMERS.push(setInterval(function () {
    if (i >= ks.length) return; var pp = APP.querySelector('.pp[data-k="' + ks[i++] + '"]'); if (pp) pp.style.opacity = 1; vib(8);
    cnt();
  }, 650));
  function cnt() { var c = [].filter.call(APP.querySelectorAll('.pp:not(.out)'), function (d) { return d.style.opacity === '1'; }).length; fc.textContent = c ? c + ' Villaiger' + sx(c) + ' found · tap a photo' : 'No one in this range yet'; }
  wireRange('airscan', function () { if (i) cnt(); });
};
SCR.camscan = function () {
  var ps = scanPeople(), pos = [[22, 30], [70, 26], [46, 48], [16, 62], [78, 58], [52, 70], [34, 20], [84, 40], [60, 12], [28, 78]];
  var stage = '<div class="sx-stage cam-st"><video id="vid" autoplay playsinline muted></video><div class="cam-fb"></div>' +
    ps.map(function (k, i) { var p = pos[i % 10], u = DB.users[k]; return '<div class="arb tap' + (inRange(k, 'camscan') ? '' : ' out') + '" data-k="' + k + '" style="left:' + p[0] + '%;top:' + p[1] + '%" ' + on(function () { scanTap(k, 'Camera Scanned'); }) + '>' + sav(k, 54, { mood: 1 }) + '<span><b>' + u.name.split(' ')[0] + '</b></span></div>'; }).join('') +
    '<div class="reticle"></div><div class="sx-count dk" id="cc"><b>Turn slowly around you · 360°</b><div class="prog"><i id="cp"></i></div></div></div>';
  return scanShell('camscan', 'Camera Scan', 'Live · point your camera around', stage, 1);
};
function startCam(facing) {
  var v = APP.querySelector('#vid'); if (!v) return;
  try { navigator.mediaDevices.getUserMedia({ video: { facingMode: facing || 'environment' } }).then(function (s) { if (!APP.contains(v)) { s.getTracks().forEach(function (t) { t.stop(); }); return; } v.srcObject = s; ST.stream = s; v.classList.add('on'); }).catch(function () { }); } catch (e) { }
}
AFT.camscan = function () {
  startCam(); var ks = scanPeople(), i = 0, t = 0;
  TIMERS.push(setInterval(function () {
    t++; var bar = APP.querySelector('#cp'); if (bar) bar.style.width = Math.min(100, t * 4) + '%';
    if (t % 4 === 0 && i < ks.length) { var b = APP.querySelector('.arb[data-k="' + ks[i++] + '"]'); if (b) b.classList.add('in'); vib(8); }
    if (t === 25) cnt();
  }, 200));
  function cnt() { var c = APP.querySelector('#cc b'), n = scanCount('camscan'); if (c) c.textContent = n ? n + ' Villaiger' + sx(n) + ' around you · tap a photo' : 'No one in this range yet'; }
  wireRange('camscan', function () { if (t >= 25) cnt(); });
};
/* v8: Google-style map - blue location dot, pinch zoom + pan, map types, nearby places */
var PLACE_IC = {
  cafe: '<path d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 9h2a2 2 0 0 1 0 4h-2"/>',
  park: '<path d="M12 3l5 7h-3l4 5H6l4-5H7zM12 15v6"/>',
  mosque: '<path d="M5 20v-6a7 7 0 0 1 14 0v6zM12 4v3M3 20h18"/>',
  shop: '<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',
  food: '<path d="M7 3v6a2 2 0 0 0 4 0V3M9 11v10M16 3c-2 2-2 7 0 9v9"/>',
  clinic: '<path d="M12 5v14M5 12h14"/>',
  school: '<path d="M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5"/>',
  gym: '<path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12"/>',
  fuel: '<path d="M5 20V5h9v15zM3 20h13M14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V8l-3-3M8 8h3v3H8z"/>',
  bank: '<path d="M3 9l9-5 9 5zM5 10v7M10 10v7M14 10v7M19 10v7M3 20h18"/>'
};
var PLACES = [['cafe', 'Chai Corner', '#E8833A', 46, 40], ['park', 'Green Park', '#2E9E5B', 78, 33], ['mosque', 'Central Masjid', '#2F6FD8', 21, 55],
  ['shop', 'City Mart', '#1A9AA8', 53, 57], ['food', 'Pizza Point', '#E0533D', 61, 81], ['clinic', 'Care Clinic', '#D64545', 85, 63],
  ['school', 'Model School', '#8A6D3B', 86, 44], ['gym', 'Fit Hub', '#5B6B7A', 13, 34], ['bank', 'Town Bank', '#3E7C59', 35, 76]];
var LAYERS = [['def', 'Default'], ['sat', 'Satellite'], ['ter', 'Terrain']];
function layerBG(t) {
  if (t === 'sat') {
    var s = 11, rnd = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }, g = '', C = ['#56653F', '#4B5A38', '#617048', '#6B6A4A', '#5A5E44', '#475537', '#7A7656'];
    for (var y = 0; y < 340; y += 20) for (var x = 0; x < 400; x += 25) g += '<rect x="' + x + '" y="' + y + '" width="25" height="20" fill="' + C[Math.floor(rnd() * C.length)] + '"/>';
    for (var i = 0; i < 70; i++) g += '<rect x="' + Math.floor(rnd() * 390) + '" y="' + Math.floor(rnd() * 330) + '" width="' + (5 + Math.floor(rnd() * 7)) + '" height="' + (4 + Math.floor(rnd() * 6)) + '" fill="' + (rnd() > .5 ? '#B7B2A6' : '#9C6F55') + '" opacity=".85"/>';
    return '<svg class="bgm sat" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice">' + g +
      '<path d="M250 0h150v120c-40 10-90-10-150-30z" fill="#34502E" opacity=".9"/><circle cx="70" cy="270" r="60" fill="#34502E" opacity=".9"/>' +
      '<path d="M0 190c60-10 120 30 190 20s120-60 210-40v40c-90-15-130 35-210 45S60 215 0 225z" fill="#2C4656"/>' +
      '<g stroke="#A39E92" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"><path d="M-10 70h420M120-10v360M300-10l-60 360M-10 300 410 250"/></g>' +
      '<g stroke="#8E8A80" stroke-width="4" fill="none" opacity=".8"><path d="M-10 130h420M40-10v360M210-10v360M360-10v360M-10 20h420"/></g></svg>';
  }
  if (t === 'ter') {
    var c = '';
    [[90, 80], [320, 260]].forEach(function (o) { for (var r = 18; r < 130; r += 16) c += '<ellipse cx="' + o[0] + '" cy="' + o[1] + '" rx="' + (r * 1.3) + '" ry="' + r + '" transform="rotate(' + (r % 30) + ' ' + o[0] + ' ' + o[1] + ')"/>'; });
    return '<svg class="bgm ter" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice"><rect width="400" height="340" fill="#F1EDE2"/>' +
      '<path d="M0 0h180c-20 60-90 120-180 130z" fill="#DDE9CF"/><path d="M400 340H230c30-60 100-110 170-120z" fill="#D2E3C2"/>' +
      '<g fill="none" stroke="#D9CBAE" stroke-width="1.3">' + c + '</g>' +
      '<path d="M250 0h150v120c-40 10-90-10-150-30z" fill="#BFDDB5" opacity=".9"/><circle cx="70" cy="270" r="60" fill="#BFDDB5" opacity=".9"/>' +
      '<path d="M0 190c60-10 120 30 190 20s120-60 210-40v40c-90-15-130 35-210 45S60 215 0 225z" fill="#B5D5EE"/>' +
      '<g stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"><path d="M-10 70h420M120-10v360M300-10l-60 360M-10 300 410 250"/></g>' +
      '<g stroke="#fff" stroke-width="4" fill="none" opacity=".9"><path d="M-10 130h420M40-10v360M210-10v360M360-10v360M-10 20h420"/></g></svg>';
  }
  return mapBG();
}
function myDot() { return '<div class="mydot"><i></i></div>'; }
function placeMk(p) {
  return '<div class="plc" style="left:' + p[3] + '%;top:' + p[4] + '%" ' + on(function () { vib(6); toast(p[1]); }) + '><span style="background:' + p[2] + '"><svg viewBox="0 0 24 24">' + PLACE_IC[p[0]] + '</svg></span><b style="color:' + p[2] + '">' + p[1] + '</b></div>';
}
SCR.mapscan = function () {
  var ps = scanPeople(), pos = [[36, 34], [66, 40], [30, 60], [62, 64], [48, 74], [74, 52], [42, 26], [24, 46], [58, 24], [20, 70]], ly = ST.mapLayer || 'def';
  var stage = '<div class="sx-stage map-st ly-' + ly + '"><div class="mw">' + layerBG(ly) + '<div class="zone"></div>' + PLACES.map(placeMk).join('') + myDot() +
    ps.map(function (k, i) { var p = pos[i % 10]; return '<div class="pin tap' + (inRange(k, 'mapscan') ? '' : ' out') + '" data-k="' + k + '" style="left:' + p[0] + '%;top:' + p[1] + '%" ' + on(function () { scanTap(k, 'Map Scanned'); }) + '><div class="pinav">' + sav(k, 40, { mood: 1 }) + '</div></div>'; }).join('') + '</div>' +
    '<button class="mbtn mlyr" aria-label="Map type" ' + on(layerSheet) + '><svg viewBox="0 0 24 24"><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/></svg></button>' +
    '<button class="mbtn mloc" aria-label="My location" ' + on(function () { vib(6); MAPG && MAPG.reset(); }) + '><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 1v4M12 19v4M1 12h4M19 12h4"/></svg></button>' +
    '<div class="sx-count" id="mc" style="bottom:auto;top:calc(var(--st) + 140px)">' + ps.length + ' Villaiger' + sx(ps.length) + ' found</div></div>';
  return scanShell('mapscan', 'Map Scan', 'Live · your neighbourhood', stage);
};
function layerSheet() {
  var cur = ST.mapLayer || 'def';
  sheet('<h3>Map type</h3><div class="mlay">' + LAYERS.map(function (l) {
    return '<button class="' + (l[0] === cur ? 'on' : '') + '" ' + on(function () { setLayer(l[0]); closeSheet(); }) + '><span class="th">' + layerBG(l[0]) + '</span><b class="small">' + l[1] + '</b></button>';
  }).join('') + '</div>');
}
function setLayer(t) {
  ST.mapLayer = t; vib(8);
  var st = APP.querySelector('.map-st'); if (!st) return;
  st.className = st.className.replace(/ly-\w+/, 'ly-' + t);
  var bg = st.querySelector('svg.bgm'); if (bg) bg.outerHTML = layerBG(t);
  mapZoom();
}
/* one finger pans, two fingers pinch, double tap zooms in; photos and places keep their size */
var MAPG = null;
function mapGest(st) {
  var w = st.querySelector('.mw'), z = 1, tx = 0, ty = 0, g = null, moved = false, lastTap = 0;
  function apply(anim) {
    var W = st.clientWidth, H = st.clientHeight, mx = (z - 1) * W / 2, my = (z - 1) * H / 2;
    tx = Math.max(-mx, Math.min(mx, tx)); ty = Math.max(-my, Math.min(my, ty));
    w.style.transition = anim ? 'transform .3s ease' : 'none'; w.classList.toggle('anim', !!anim);
    w.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + z + ')'; w.style.setProperty('--z', z);
  }
  function zoomAt(nz, cx, cy, anim) {
    var r = st.getBoundingClientRect(), ox = cx - r.left - r.width / 2, oy = cy - r.top - r.height / 2;
    nz = Math.max(1, Math.min(4, nz));
    tx = ox - nz * (ox - tx) / z; ty = oy - nz * (oy - ty) / z; z = nz; apply(anim);
  }
  function two(T) { return { d: Math.hypot(T[0].clientX - T[1].clientX, T[0].clientY - T[1].clientY), x: (T[0].clientX + T[1].clientX) / 2, y: (T[0].clientY + T[1].clientY) / 2 }; }
  function begin(T) {
    if (T.length >= 2) { var m = two(T); g = { d: m.d, x: m.x, y: m.y, z: z, tx: tx, ty: ty }; }
    else if (T.length === 1) g = { x: T[0].clientX, y: T[0].clientY, tx: tx, ty: ty };
    else g = null;
  }
  st.addEventListener('touchstart', function (e) { if (e.target.closest('.mbtn,.sx-count')) return; if (e.touches.length === 1) moved = false; begin(e.touches); }, { passive: true });
  st.addEventListener('touchmove', function (e) {
    if (!g) return; e.preventDefault(); var T = e.touches;
    if (T.length >= 2 && g.d) {
      var m = two(T), r = st.getBoundingClientRect(), c = { x: r.left + r.width / 2, y: r.top + r.height / 2 }, nz = Math.max(1, Math.min(4, g.z * m.d / g.d));
      tx = m.x - c.x - nz * (g.x - c.x - g.tx) / g.z; ty = m.y - c.y - nz * (g.y - c.y - g.ty) / g.z; z = nz; moved = true; apply();
    } else if (T.length === 1 && !g.d) {
      var dx = T[0].clientX - g.x, dy = T[0].clientY - g.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      if (moved) { tx = g.tx + dx; ty = g.ty + dy; apply(); }
    }
  }, { passive: false });
  st.addEventListener('touchend', function (e) {
    begin(e.touches);
    if (!e.touches.length && !moved && !e.target.closest('.mbtn,.pin,.plc,.sx-count')) {
      var now = Date.now(), t = e.changedTouches[0];
      if (now - lastTap < 300) { zoomAt(z * 2, t.clientX, t.clientY, 1); lastTap = 0; } else lastTap = now;
    }
  });
  st.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  st.addEventListener('wheel', function (e) { e.preventDefault(); zoomAt(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });
  apply();
  return { reset: function () { z = 1; tx = 0; ty = 0; apply(1); }, zoomAt: zoomAt, get z() { return z; } };
}
SCR.qrscan = function (p) {
  var mine = !!p.mine;
  var stage = '<div class="sx-stage cam-st">' + (mine ? '<div class="qr-mine">' + idCard() + '<div class="row" style="margin:14px 16px 0"><button class="btn ghost" ' + on(function () { copyText(DB.me.vid); toast('Villaige ID copied'); }) + '>' + ic('copy', 's') + ' Copy ID</button><button class="btn sky" ' + on(shareId) + '>' + ic('share', 's') + ' Share</button></div></div>'
    : '<video id="vid" autoplay playsinline muted></video><div class="cam-fb"></div><div class="cam"><div class="fr"><i></i><i></i><i></i><i></i><div class="line"></div></div></div><div class="sx-count dk"><b>Point at a Villaige QR code</b></div>') +
    '<div class="qr-sw">' + tabs([[0, 'Scan a code'], [1, 'My code']], mine ? 1 : 0, function (v) { cur().p.mine = !!v; render('fade'); }) + '</div></div>';
  return scanShell('qrscan', 'QR Scan', mine ? 'Let others scan you' : 'Scan any Villaige code', stage, 1);
};
/* v7: the map zooms in for a small range and out for a large one */
function mapZoom() {
  var st = APP.querySelector('.map-st'); if (!st) return;
  var R = RANGES.mapscan, z = 1 + (R[1] - rangeOf('mapscan')) / (R[1] - R[0]) * 0.6;
  var bg = st.querySelector('svg.bgm'); if (bg) bg.style.transform = 'scale(' + (1 + (z - 1) * 2) + ')';
  var zn = st.querySelector('.zone'); if (zn) zn.style.transform = 'translate(-50%,-50%) scale(' + (1 + (z - 1) * 1.5) + ')';
}
AFT.mapscan = function () { var st = APP.querySelector('.map-st'); MAPG = st ? mapGest(st) : null; mapZoom(); wireRange('mapscan', function () { mapZoom(); var n = scanCount('mapscan'), c = APP.querySelector('#mc'); if (c) c.textContent = n + ' Villaiger' + sx(n) + ' found'; }); };
AFT.qrscan = function (p) {
  if (p.mine) return; startCam();
  TIMERS.push(setTimeout(function () { vib(40); scanTap('o4', 'QR Scanned'); }, 2800));
};
var _clr = clearTimers; clearTimers = function () { _clr(); if (ST.stream) { ST.stream.getTracks().forEach(function (t) { t.stop(); }); ST.stream = null; } };
function qrResult(k) {
  var u = DB.users[k], already = u.tribe || DB.requests.indexOf(k) > -1;
  sheet(coverHead(k, av(k, 92, { mood: 1 }), 1) + '<div style="text-align:center"><h3 class="mt">' + u.name + ' <span class="c-b">' + (u.verified ? ic('badge', 's') : '') + '</span></h3><div class="small c-m">' + vidOf(k) + ' · ' + u.prof + '</div>' +
    '<div class="sent mt2">' + ic('check', 's') + ' Tribe request sent</div><p class="small c-m mt">' + first(k) + ' will get your request and can <b>Accept</b> or <b>Decline</b> it. We’ll let you know.</p></div>' +
    '<div class="row mt2"><button class="btn ghost" ' + on(function () { closeSheet(true); go('person', { id: k }); }) + '>View profile</button><button class="btn" ' + on(function () { closeSheet(); }) + '>Done</button></div>' +
    '<button class="link" style="display:block;margin:14px auto 0" ' + on(function () { closeSheet(); toast('Request cancelled'); }) + '>Cancel request</button>', { cls: 'media' });
  if (!already) toast('Request sent to ' + first(k));
}

/* ---------- what you see when you tap a Villaiger in a scan ---------- */
function hashN(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
function pk(k, arr, salt) { return arr[hashN(U(k).name + (salt || '')) % arr.length]; }
var LV = ['Mild', 'Light', 'Considerable', 'Significant'];
function cardRows(k) {
  var u = U(k), PC = ['Low', 'Medium', 'High', 'Very high'];
  return {
    Relationship: [['Personality type', pk(k, ['Dominant', 'Supportive', 'Analytical', 'Expressive'], 'pt')], ['Behaviour', pk(k, ['Authoritative friend', 'Gentle listener', 'Playful teaser', 'Calm planner'], 'bt')],
      ['Persuasion', pk(k, PC, 'p')], ['Self-esteem', pk(k, ['Balanced', 'Marked', 'High', 'Quiet'], 'se')]],
    Friendship: [['Personality type', pk(k, ['Supportive', 'Expressive', 'Easy-going', 'Loyal'], 'pt')], ['Shared interests', (u.traits || ['Coffee', 'Cricket']).slice(0, 2).join(', ')]],
    Partnership: [['Work style', pk(k, ['Structured', 'Fast & flexible', 'Detail-first', 'Big-picture'], 'w')], ['Persona impact', pk(k, ['Moderately positive', 'Strongly positive', 'Neutral'], 'pi')], ['Reliability', pk(k, ['High', 'Very high', 'Good'], 'r')], ['Persuasion', pk(k, PC, 'p')]],
    'Co-founder': [['Leadership', pk(k, ['Natural leader', 'Shared lead', 'Prefers to support'], 'l')], ['Risk appetite', pk(k, ['Bold', 'Measured', 'Careful'], 'ra')], ['Decision style', pk(k, ['Data-driven', 'Instinctive', 'Collaborative'], 'ds')], ['Complements you', pk(k, ['Tech + product', 'Design + brand', 'Sales + growth'], 'c')]],
    Interaction: [['Mood now', u.mood + ' ' + u.moodTxt], ['Emotional state', pk(k, ['Apprehensive', 'Relaxed', 'Upbeat', 'Reserved'], 'es')], ['Health signal', pk(k, ['Good to go', 'Good to go', 'Warning'], 'hs')], ['Alignment', pk(k, ['On and off', 'Steady', 'Strong'], 'al')], ['Focus', pk(k, ['Satisfactory', 'Distracted', 'Sharp'], 'fo')], ['Persuasion complexity', pk(k, PC, 'p')]]
  };
}
function detailRows(k, f) {
  var u = U(k), D = ['Easy', 'Moderate', 'Moderately complicated', 'Complicated'], PC = ['Low', 'Medium', 'High', 'Very high'];
  var urges = function (list) { return '<div class="urges">' + list.map(function (x) { return '<div><span class="uc">' + x[0] + '</span><b>' + x[1] + '</b><i>' + pk(k, LV, x[1]) + '</i></div>'; }).join('') + '</div>'; };
  var R = cardRows(k);
  var rows = R[f] || R.Friendship; void D;
  var html = '<div class="kvg">' + rows.map(function (r) { var warn = r[1] === 'Warning', good = r[1] === 'Good to go'; return '<div><span>' + r[0] + '</span><b class="' + (warn ? 'red-t' : good ? 'green-t' : '') + '">' + r[1] + '</b></div>'; }).join('') + '</div>';
  if (f === 'Relationship') html = urges([['🫵', 'Dominate'], ['⚡', 'Challenge'], ['🥳', 'Socialize'], ['💬', 'Converse']]) + html;
  if (f === 'Friendship') html = urges([['🥳', 'Socialize'], ['💬', 'Converse'], ['🎯', 'Adventure']]) + html;
  if (f === 'Interaction') html += '<div class="tipb">' + ic('info', 's') + '<span>' + pk(k, ['Keep it light — ask about their day.', 'Give them space first; a smile works.', 'Great moment to say hi.'], 'tip') + '</span></div>';
  return html;
}
/* v9: cover photo header, same as the Tribe member card */
function coverHead(k, avatar, center) { return '<div class="msh' + (center ? ' c' : '') + '"><div class="cv" style="background-image:url(' + U(k).cover + ')"></div><div class="mav">' + avatar + '</div></div>'; }
function purposeSheet(k, f0, still) {
  var u = DB.users[k], list = ST.purpose === 'All' ? (u.purp || ['Friendship']) : [ST.purpose], f = f0 && list.indexOf(f0) > -1 ? f0 : list[0];
  var pct = matchPct(k, f), inT = u.tribe, pend = ST.pending[k];
  var hi = function () { logUse('interacted with ' + u.name + ' (' + f + ')', 'msg'); closeSheet(true); go('chat', { id: k }); };
  var sh = sheet(coverHead(k, sav(k, 92, { mood: 1 })) + '<div class="row" style="margin-top:8px"><div class="grow"><div class="row" style="gap:6px"><h3 class="ell">' + u.name + (u.age ? ', ' + u.age : '') + '</h3>' + (u.verified ? '<span class="c-b">' + ic('badge', 's') + '</span>' : '') + '</div>' +
    (inT ? '<div class="row" style="gap:6px;margin-top:3px"><span class="pill sky">' + u.role + ' · ' + u.group + '</span><span class="tiny c-m">' + (u.dist ? u.dist + ' m away' : u.city) + '</span></div>' : '<div class="small c-m">' + u.prof + ' · ' + (u.dist ? u.dist + ' m away' : u.city) + '</div>') + '</div></div>' +
    (list.length > 1 ? '<div class="mt">' + tabs(list, f, function (v) { purposeSheet(k, v, 1); }) + '</div>' : '') +
    '<div class="mbar mt"><div class="row" style="justify-content:space-between"><b class="small row" style="gap:6px">' + pic(f) + f + ' match</b><b class="c-b">' + pct + '%</b></div>' + specBar(pct, 'margin-top:8px') + '</div>' +
    detailRows(k, f) + sgd(u, k) +
    '<button class="link vmore" ' + on(function () { closeSheet(true); go('matchmore', { id: k, f: f, pct: pct }); }) + '>View full match ' + ic('back', 'xs') + '</button>' +
    (inT ? '<div class="row mt2"><button class="btn ghost" ' + on(hi) + '>' + ic('msg', 's') + ' Message</button><button class="btn ghost" ' + on(function () { closeSheet(true); openCompare(k, f); }) + '>' + ic('compare', 's') + ' Compare</button></div>' +
        '<button class="btn mt" ' + on(function () { closeSheet(true); go('person', { id: k }); }) + '>View profile</button>'
      : '<div class="row mt2"><button class="btn ghost" ' + on(hi) + '>' + ic('msg', 's') + ' Say hi</button><button class="btn ghost" ' + on(function () { closeSheet(true); openCompare(k, f); }) + '>' + ic('compare', 's') + ' Compare</button></div>' +
        (pend ? '<button class="btn mt sky" ' + on(function () { requestSent(k); }) + '>' + ic('check', 's') + ' Tribe request sent</button>' : '<button class="btn mt" ' + on(function () { closeSheet(true); addToTribe(k); }) + '>' + ic('userplus', 's') + ' Add to Tribe</button>') +
        '<button class="link" style="display:block;margin:14px auto 0" ' + on(function () { closeSheet(true); go('person', { id: k }); }) + '>View full profile</button>'), { still: still, cls: 'media' });
  matchFx(sh, pct);
}

/* ---------- compatibility (opened from a scan, a Tribe member or a profile) ---------- */
SCR.compare = function (p) {
  var k = p.id || 'o4', u = U(k), mode = p.mode || 'Personality', sc = p.f ? matchPct(k, p.f) : (u.match || 87);
  var tr = mode === 'Personality' ? [['Openness', 82, 76], ['Kindness', 74, 88], ['Ambition', 90, 85], ['Calmness', 66, 58]] : [['Leadership', 78, 91], ['Creativity', 70, 80], ['Discipline', 88, 72], ['Communication', 84, 79]];
  return topBar('Compatibility', '<button class="ibtn" aria-label="Share" ' + on(function () { toast('Score card shared'); }) + '>' + ic('share', 's') + '</button>') +
    '<div class="card mx" style="text-align:center">' + (p.f ? '<span class="pill sky">' + pic(p.f, 'xs') + p.f + '</span>' : '') + '<div class="row" style="justify-content:center;gap:0;margin-top:' + (p.f ? 10 : 0) + 'px">' + av('me', 72) + '<div class="vs">VS</div>' + av(k, 72) + '</div>' +
    '<div class="row small mt" style="justify-content:center;gap:40px"><b>You</b><b>' + first(k) + '</b></div><div class="mt">' + gauge(sc, 'Compatibility', 'var(--green)') + '</div>' +
    '<div class="row mt" style="gap:8px;justify-content:center"><span class="pill green">Status: Harmonious</span><span class="pill sky">Difficulty: Easy</span></div></div>' +
    '<div class="card mx mt"><div class="row" style="justify-content:space-between"><b>Gravity</b><span class="tiny c-m">Activity & stability · out of 1000</span></div>' +
    [['me', 'You', 'var(--blue)'], [k, first(k), 'var(--green)']].map(function (g) { var v = U(g[0]).gravity; return '<div class="mt"><div class="row small" style="justify-content:space-between"><span class="row" style="gap:8px">' + av(g[0], 26) + g[1] + '</span><b>' + v + '</b></div><div class="cap" style="margin-top:6px"><i style="width:' + v / 10 + '%;background:' + g[2] + '"></i></div></div>'; }).join('') +
    '<p class="tiny c-m mt">' + (Math.abs(DB.me.gravity - u.gravity) < 80 ? 'Very close gravities, you pull at a similar pace.' : DB.me.gravity > u.gravity ? 'You carry more gravity right now; give ' + first(k) + ' room to lead sometimes.' : first(k) + ' carries more gravity right now; follow their pace.') + '</p></div>' +
    '<div class="mx mt2">' + tabs(['Personality', 'Potential'], mode, function (v) { cur().p.mode = v; refresh(); }) + '</div>' +
    '<div class="card mx mt">' + tr.map(function (t) {
      return '<div class="mt"><div class="row small" style="justify-content:space-between"><b>' + t[1] + '</b><span class="c-m">' + t[0] + '</span><b>' + t[2] + '</b></div><div class="row" style="gap:4px;margin-top:6px"><div class="cap grow" style="transform:scaleX(-1)"><i style="width:' + t[1] + '%;background:var(--blue)"></i></div><div class="cap grow"><i style="width:' + t[2] + '%;background:var(--green)"></i></div></div></div>';
    }).join('') + '</div><div class="row mx mt2"><button class="btn ghost" ' + on(function () { go('chat', { id: k }); }) + '>' + ic('msg', 's') + ' Message</button>' + (u.tribe ? '' : ST.pending[k] ? '<button class="btn sky" ' + on(function () { requestSent(k); }) + '>' + ic('check', 's') + ' Requested</button>' : '<button class="btn" ' + on(function () { addToTribe(k); }) + '>' + ic('userplus', 's') + ' Add to Tribe</button>') + '</div>' +
    '<div class="disc">' + ic('info', 'xs') + ' For entertainment only. Results can be wrong.</div>';
};

/* ================= SEARCH (find by name or Villaige ID) ================= */
SCR.search = function (p) {
  var q = (p.q || '').toLowerCase(), t = p.t || 'All';
  var all = Object.keys(DB.users).filter(function (k) {
    var u = DB.users[k];
    if (t === 'Tribe' && !u.tribe) return false; if (t === 'Nearby' && !u.dist) return false; if (t === 'Verified' && !u.verified) return false;
    return !q || u.name.toLowerCase().indexOf(q) > -1 || vidOf(k).toLowerCase().indexOf(q) > -1;
  });
  if (t === 'Nearby') all.sort(function (a, b) { return DB.users[a].dist - DB.users[b].dist; });
  return '<div class="top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="card row grow" style="padding:0 14px;height:48px;border-radius:16px">' + ic('search', 's c-m') + '<input id="sq" placeholder="Name or Villaige ID (VLG-…)" value="' + esc(p.q || '') + '" style="flex:1"></div></div>' +
    '<div class="mx">' + tabs(['All', 'Tribe', 'Nearby', 'Verified'], t, function (v) { cur().p.t = v; refresh(); }) + '</div>' +
    '<p class="tiny c-m mx" style="margin:12px 16px 8px">' + all.length + ' result' + sx(all.length) + '</p>' +
    (all.length ? '<div class="list mx">' + all.map(function (k) {
      var u = DB.users[k];
      return '<div class="li tap" ' + on(function () { u.tribe ? memberSheet(k) : u.dist ? purposeSheet(k) : openPerson(k); }) + '>' + av(k, 46, { mood: 1 }) + '<div class="grow"><div class="row" style="gap:5px"><b class="small ell">' + u.name + '</b>' + (u.verified ? '<span class="c-b">' + ic('badge', 'xs') + '</span>' : '') + '</div><div class="tiny c-m ell">' + (u.tribe ? u.role + ' · Tribe' : u.prof + ' · ' + (u.dist ? u.dist + ' m away' : u.city)) + ' · ' + vidOf(k) + '</div></div>' +
        (u.tribe ? '<span class="pill sky">Tribe</span>' : u.jailed ? '<span class="pill red">' + ic('lock', 'xs') + ' Jailed</span>' : ST.pending[k] ? '<span class="pill">Requested</span>' : '<button class="btn xs" ' + on(function () { addToTribe(k); }) + '>Add</button>') + '</div>';
    }).join('') + '</div>' : emptyState('🔎', 'No one found. Try a Villaige ID like VLG-4821.'));
};
AFT.search = function () { var i = APP.querySelector('#sq'); i.oninput = function () { cur().p.q = i.value; refresh(); var n = APP.querySelector('#sq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }; };

/* ================= NEEDS ================= */
SCR.needs = function (p) {
  if (p.post) setTimeout(postNeed, 350), delete p.post;
  var f = p.f || 'All';
  var list = DB.needs.filter(function (b) { return f === 'All' || (f === 'Appreciation' && b.reward === 'app') || (f === 'Money' && b.reward === 'money') || (f === 'Mine' && b.uid === 'me'); });
  var others = DB.needs.filter(function (b) { return b.uid !== 'me'; }), money = others.filter(function (b) { return b.reward === 'money'; }).length;
  return topBar('Needs', '<button class="btn xs" ' + on(postNeed) + '>' + ic('plus', 's') + ' Create Need</button>') +
    '<div class="card mx nsum"><div class="ic">' + ic('swap') + '</div><div class="grow"><b class="head" style="font-size:17px">' + others.length + ' people need help nearby</b><div class="small c-m">' + money + ' offer money · ' + (others.length - money) + ' offer Appreciation</div></div></div>' +
    '<p class="small c-m pad" style="margin:12px 0">Help nearby Villaigers and earn money or Appreciation.</p>' +
    '<div class="mx" style="margin-bottom:14px">' + tabs(['All', 'Appreciation', 'Money', 'Mine'], f, function (v) { cur().p.f = v; refresh(); }) + '</div>' +
    (list.length ? '<div class="mx col" style="gap:12px">' + list.map(needCard).join('') + '</div>' : emptyState('🤲', 'Nothing here yet.', 'Create a need', postNeed));
};
function postNeed() {
  var rw = 'app', amt = 200;
  var s = sheet('<h3>Create a need</h3><p class="small c-m" style="margin:4px 0 14px">Tell nearby Villaigers what you need.</p>' +
    '<div class="card flat" style="padding:12px 14px"><label class="tiny c-m b">WHAT DO YOU NEED?</label><input placeholder="e.g. A cold Coca-Cola" style="width:100%;font-size:16px;margin-top:4px" id="rn"></div>' +
    '<div class="card flat mt row" style="padding:12px 14px">' + ic('pin', 's c-m') + '<input value="Gloria Jeans, DHA" style="flex:1"></div>' +
    '<p class="tiny c-m b mt2">REWARD</p><div class="mt" id="rw"></div>' +
    '<button class="btn mt2" id="rgo">Create need</button>');
  var drawRw = function () {
    s.querySelector('#rw').innerHTML = tabs([['app', '💛 Appreciation'], ['money', '💵 Money']], rw, function (v) { rw = v; drawRw(); }) +
      (rw === 'money' ? '<div class="card flat mt amtb"><label class="tiny c-m b">YOU WILL PAY</label><div class="row" style="gap:6px;margin-top:4px"><b style="font-size:18px">Rs</b><input id="amt" type="number" inputmode="numeric" min="10" value="' + amt + '" style="flex:1;font-size:22px;font-weight:700;font-family:var(--head)"></div></div>' +
        '<div class="wrapchips mt">' + [100, 200, 500, 1000].map(function (v) { return '<button class="chip ' + (+amt === v ? 'on' : '') + '" data-a="' + v + '">Rs ' + v + '</button>'; }).join('') + '</div><p class="tiny c-m mt">Paid to the helper when they deliver.</p>'
        : '<p class="tiny c-m mt">The helper receives your Appreciation, which adds to their Score.</p>');
    var ai = s.querySelector('#amt'); if (ai) ai.oninput = function () { amt = ai.value; s.querySelectorAll('[data-a]').forEach(function (c) { c.classList.toggle('on', +c.dataset.a === +amt); }); };
    s.querySelectorAll('[data-a]').forEach(function (c) { c.onclick = function () { amt = +c.dataset.a; drawRw(); vib(6); }; });
  };
  drawRw();
  s.querySelector('#rgo').onclick = function () {
    var n = s.querySelector('#rn').value.trim() || 'A cold Coca-Cola';
    if (rw === 'money' && !(+amt > 0)) return toast('Enter the amount you will pay');
    DB.needs.unshift({ uid: 'me', need: n, where: 'Gloria Jeans, DHA', reward: rw, amt: 'Rs ' + num(+amt || 200), w: 'now', dist: '0 km' }); closeSheet(true); if (cur().n !== 'needs') go('needs'); else refresh(); toast('Need created · nearby Villaigers notified');
  };
}

/* ================= PAGES ================= */
SCR.pages = function (p) {
  var c = p.c || 'All', subs = ST.subs || (ST.subs = { 'Lahore Eats': 1 });
  var list = DB.pages.filter(function (x) { return c === 'All' || x.c === c; });
  return topBar('Pages') + '<div class="mx" style="margin-bottom:14px">' + tabs(['All', 'Business', 'Entertainment', 'News'], c, function (v) { cur().p.c = v; refresh(); }) + '</div>' +
    '<div class="tiles">' + list.map(function (x) {
      var s = subs[x.n];
      return '<div class="tile" style="padding:0;overflow:hidden;gap:0"><div style="height:96px;background:var(--chip)"><img src="' + x.img + '" style="width:100%;height:100%;object-fit:cover" alt="" onerror="this.remove()"></div><div style="padding:12px;display:flex;flex-direction:column;gap:4px"><span class="pill" style="align-self:flex-start;height:20px;font-size:10px">' + x.c + '</span><b>' + x.n + '</b><span>' + x.d + '</span><span class="tiny c-m">' + x.subs + ' subscribers</span>' +
        '<button class="btn xs ' + (s ? 'ghost' : '') + '" style="margin-top:6px" ' + on(function () { subs[x.n] = !s; refresh(); toast(s ? 'Unsubscribed' : 'Subscribed to ' + x.n); }) + '>' + (s ? ic('check', 'xs') + ' Subscribed' : 'Subscribe') + '</button></div></div>';
    }).join('') + '</div>';
};

/* ================= LETTERS (same as messages) ================= */
function moodTag(m, k) { return m.mt || (m.me ? DB.me.mood + ' ' + DB.me.moodTxt : U(k).mood + ' ' + U(k).moodTxt); }
SCR.letters = function () {
  return '<div class="wash"><div class="top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="grow"><div class="ttl-big">Letters</div><div class="sub">Every message carries a mood</div></div><button class="ibtn" aria-label="New letter" ' + on(letterPicker) + '>' + ic('edit') + '</button></div>' +
    '<div class="stories">' + DB.chats.filter(function (c) { return U(c.uid).online; }).map(function (c) { return '<div class="story tap" ' + on(function () { go('chat', { id: c.uid }); }) + '>' + av(c.uid, 56, { online: 1, mood: 1 }) + '<span class="ell">' + first(c.uid) + '</span></div>'; }).join('') + '</div></div>' +
    '<div class="list mx mt">' + DB.chats.map(function (c) {
      var u = U(c.uid), last = c.msgs[c.msgs.length - 1];
      return '<div class="li tap" ' + lp(function () { chatMenu(c); }, function () { go('chat', { id: c.uid }); }) + '>' + av(c.uid, 52, { mood: 1 }) + '<div class="grow"><div class="row" style="justify-content:space-between"><b class="ell">' + u.name + '</b><span class="tiny ' + (c.unread ? 'c-b b' : 'c-m') + '">' + c.when + '</span></div>' +
        '<div class="row" style="justify-content:space-between;margin-top:2px"><span class="small c-m ell">' + (last ? moodTag(last, c.uid).split(' ')[0] + ' ' + (last.me ? 'You: ' : '') + esc(last.t) : 'Chat cleared') + '</span>' + (c.unread ? '<span class="badge" style="background:var(--blue)">' + c.unread + '</span>' : '') + '</div></div></div>';
    }).join('') + '</div><p class="tiny c-m" style="text-align:center;margin-top:12px">Long-press a letter for more options</p>';
};
function chatMenu(c) {
  sheet('<div class="row" style="margin-bottom:10px">' + av(c.uid, 44) + '<h3>' + U(c.uid).name + '</h3></div>' + menuList([
    ['bell', 'Mute', function () { closeSheet(); toast('Muted'); }],
    ['trash', 'Clear letters', function () { closeSheet(true); confirmSheet('Clear these letters?', 'All letters with ' + first(c.uid) + ' will be removed from this device.', 'Clear', function () { c.msgs = []; c.unread = 0; refresh(); toast('Letters cleared'); }, 1); }, 1]]));
}
SCR.chat = function (p) {
  var k = p.id, u = U(k), c = DB.chats.filter(function (x) { return x.uid === k; })[0];
  if (!c) { c = { uid: k, unread: 0, when: 'now', msgs: [] }; DB.chats.unshift(c); }
  c.unread = 0;
  var mine = ST.mtag || (DB.me.mood + ' ' + DB.me.moodTxt);
  return '<div class="chat in"><div class="bgc" style="background-image:url(' + u.cover + ')"></div>' +
    '<div class="top" style="position:relative;background:var(--surface);box-shadow:0 1px 0 var(--line)"><button class="ibtn flat" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button>' +
    '<div class="row grow tap" ' + on(function () { openPerson(k); }) + '>' + av(k, 42, { online: 1 }) + '<div class="grow"><b class="ell" style="display:block">' + u.name + '</b><div class="tiny c-m">' + u.mood + ' ' + u.moodTxt + (u.online ? ' · Online' : '') + '</div></div></div>' +
    '<button class="ibtn flat" aria-label="Call" ' + on(function () { toast('Calling ' + first(k) + '…'); }) + '>' + ic('phone', 's') + '</button></div>' +
    '<div class="msgs" id="msgs"><span class="daysep">Today</span>' + (c.msgs.length ? c.msgs.map(function (m) { return bubble(m, k); }).join('') : '<div class="empty" style="padding:30px"><div style="display:flex;justify-content:center">' + av(k, 70) + '</div><p class="mt small">Write your first letter to ' + first(k) + ' 👋</p></div>') + '</div>' +
    '<div class="cbar"><button class="mtagb" aria-label="Mood tag" ' + on(moodTagSheet) + '>' + mine.split(' ')[0] + '</button><div class="in"><input id="ci" placeholder="Write a letter…"><span class="c-m">' + ic('image', 's') + '</span></div><button class="send" id="cs" aria-label="Send">' + ic('send', 's') + '</button></div></div>';
};
function bubble(m, k) { return '<div class="bub' + (m.me ? ' me' : '') + '"><span class="mt">' + moodTag(m, k) + '</span>' + esc(m.t) + '<span class="t">' + m.at + (m.me ? ' ✓✓' : '') + '</span></div>'; }
AFT.chat = function (p) {
  var i = APP.querySelector('#ci'), b = APP.querySelector('#cs'), box = APP.querySelector('#msgs');
  var c = DB.chats.filter(function (x) { return x.uid === p.id; })[0];
  box.scrollTop = box.scrollHeight;
  i.oninput = function () { b.classList.toggle('on', !!i.value.trim()); };
  var send = function () {
    var t = i.value.trim(); if (!t) return;
    var now = new Date(), at = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    var m = { me: 1, t: t, at: at, mt: ST.mtag || (DB.me.mood + ' ' + DB.me.moodTxt) }; c.msgs.push(m); c.when = at;
    var e = box.querySelector('.empty'); e && e.remove();
    box.insertAdjacentHTML('beforeend', bubble(m, p.id)); i.value = ''; b.classList.remove('on'); box.scrollTop = box.scrollHeight; vib(8);
    setTimeout(function () { if (cur().n !== 'chat') return; var r = { me: 0, t: ['Haha true 😄', 'Sounds good!', 'Let’s talk tonight 👍', 'Agreed 💯'][c.msgs.length % 4], at: at }; c.msgs.push(r); box.insertAdjacentHTML('beforeend', bubble(r, p.id)); box.scrollTop = box.scrollHeight; }, 1400);
  }; // API_TODO: POST /letters
  b.onclick = send; i.onkeydown = function (e) { if (e.key === 'Enter') send(); };
};
function moodTagSheet() {
  sheet('<h3>Mood tag</h3><p class="small c-m" style="margin:4px 0 14px">Every letter you send carries this mood.</p><div class="egrid">' + DB.moods.slice(0, 12).map(function (m) {
    var t = m[0] + ' ' + m[1];
    return '<button class="eb ' + ((ST.mtag || DB.me.mood + ' ' + DB.me.moodTxt) === t ? 'on' : '') + '" ' + on(function () { ST.mtag = t; closeSheet(true); var b = APP.querySelector('.mtagb'); if (b) b.textContent = m[0]; toast('Mood tag: ' + t); }) + '><span class="e">' + m[0] + '</span>' + m[1] + '</button>';
  }).join('') + '</div>');
}

/* ================= NOTIFICATIONS ================= */
SCR.notifs = function () {
  var icn = { well: ['heart', 'var(--red-soft)', 'var(--red)'], sig: ['zap', 'var(--green-soft)', 'var(--green)'], poke: ['poke', 'var(--amber-soft)', '#B26B00'], req: ['userplus', 'var(--sky-soft)', 'var(--blue)'], app: ['heart', 'var(--red-soft)', 'var(--red)'], voice: ['voice', 'var(--sky-soft)', 'var(--blue)'], comp: ['gavel', 'var(--chip)', 'var(--text)'], tag: ['pin', 'var(--chip)', 'var(--text)'], checkin: ['checkin', 'var(--green-soft)', 'var(--green)'], join: ['users', 'var(--green-soft)', 'var(--green)'], scan: ['radar', 'var(--sky-soft)', 'var(--blue)'] };
  var grp = function (g) {
    return '<div class="sec"><h3>' + g + '</h3></div><div class="list mx">' + DB.notifs.filter(function (n) { return n.g === g; }).map(function (n) {
      var c = icn[n.k], nm = U(n.uid).name;
      return '<div class="li tap' + (n.unread ? ' unread' : '') + '" ' + on(function () { n.unread = 0; n.k === 'comp' ? go('complaints') : n.k === 'scan' ? purposeSheet(n.uid) : n.k === 'req' ? (ST.tribeSeg = 'Requests', reset('tribe')) : n.k === 'well' ? go('person', { id: n.uid, tab: 'Mood' }) : openPerson(n.uid); }) + '><div style="position:relative">' + av(n.uid, 46, n.k === 'well' ? { mood: 1 } : null) + (n.k === 'well' ? '' : '<span class="nb" style="background:' + c[1] + ';color:' + c[2] + '">' + ic(c[0], 'xs') + '</span>') + '</div>' +
        '<div class="grow small"><b>' + nm + '</b> ' + n.t + '<div class="tiny c-m">' + n.w + '</div></div>' +
        (n.k === 'req' ? '<button class="btn xs" ' + on(function () { addToTribe(n.uid); }) + '>Accept</button>'
          : n.k === 'well' ? '<button class="playb" aria-label="Play" ' + on(function (e, el) { n.unread = 0; el.closest('.li').classList.remove('unread'); el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 3500); speak(nm + ' ' + n.t.replace('’', "'")); }) + '>' + ic('voice', 's') + '</button>'
          : n.k === 'voice' ? '<button class="playb" aria-label="Play voice note" ' + on(function (e, el) { el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, 3000); toast('▶ Playing voice note (0:06)'); }) + '>' + ic('play', 'xs') + '</button>' : (n.unread ? '<span class="udot"></span>' : '')) + '</div>';
    }).join('') + '</div>';
  };
  var un = DB.notifs.filter(function (n) { return n.unread; }).length;
  return topBar('Notifications', un ? '<button class="link" ' + on(function () { DB.notifs.forEach(function (n) { n.unread = 0; }); refresh(); toast('All caught up ✓'); }) + '>Mark all read</button>' : '') +
    (un ? '<p class="small c-m pad">' + un + ' unread · tap ' + ic('voice', 'xs').replace('class="i', 'style="vertical-align:-3px" class="i') + ' to hear it</p>' : '') + grp('Today') + grp('Earlier');
};

/* ================= ME / SCORE ================= */
SCR.me = function (p) {
  var m = DB.me, tab = p.tab || 'Overview';
  var mine = DB.posts.filter(function (x) { return x.uid === 'me'; });
  var body = tab === 'Posts' ? (mine.length ? mine.map(postCard).join('') : emptyState('📝', 'You haven’t posted yet.', 'Ask your Tribe', function () { go('ask'); })) :
    tab === 'About' ? '<div class="list mx">' + [['brief', 'Profession', m.prof], ['pin', 'Lives in', m.city], ['film', 'Favourite film', m.fav.film], ['star', 'Favourite person', m.fav.person], ['map', 'Favourite place', m.fav.place], ['voice', 'Audio status', DB.me.audio ? 'Recorded · ' + DB.me.audioLen + 's' : 'Not set'], ['video', 'Video status', DB.me.video ? 'YouTube link set' : 'Not set']].map(function (r) { return '<div class="li"><div class="ic">' + ic(r[0], 's') + '</div><div class="grow"><div class="tiny c-m">' + r[1] + '</div><b class="small">' + r[2] + '</b></div></div>'; }).join('') + '</div>' :
    '<div class="kgrid mx">' + [['Appreciations', m.appreciations, '+8 this week', 'up', 'score'], ['Complaints', m.complaints, '1 open', 'down', 'complaints'], ['Tribe', DB.tribeCount + '/' + DB.tribeMax, (DB.tribeMax - DB.tribeCount) + ' spots left', 'up', 'tribe'], ['Gravity', m.gravity, '+12 today', 'up', 'myMood']].map(function (k) {
      return '<button class="kpi tap" style="text-align:left" ' + on(function () { k[4] === 'tribe' ? reset('tribe') : k[4] === 'myMood' ? go('moodDetail', { id: 'me' }) : go(k[4]); }) + '><div class="l">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="' + k[3] + '">' + k[2] + '</div></button>';
    }).join('') + '</div>' +
    '<div class="list mx mt">' + [['wallet', 'Wallet', walletLine(), 'wallet'], ['trophy', 'Score & Hall of Fame', 'Rank #' + rankOf('me') + ' in the Hall of Fame', 'score'], ['gavel', 'Complaints', 'Resolve to protect your account', 'complaints'], ['qr', 'My Villaige ID', m.vid, 'qrscan'], ['swap', 'My Needs', 'Help nearby, get help', 'needs'], ['gear', 'Settings & Privacy', null, 'settings']].map(function (r) {
      return '<div class="li tap" ' + on(function () { go(r[3], r[3] === 'qrscan' ? { mine: 1 } : r[3] === 'needs' ? { f: 'Mine' } : {}); }) + '><div class="ic">' + ic(r[0], 's') + '</div><div class="grow"><b class="small">' + r[1] + '</b>' + (r[2] ? '<div class="tiny c-m">' + r[2] + '</div>' : '') + '</div>' + ic('right', 's chev') + '</div>';
    }).join('') + '</div>';
  return '<div class="cover" style="background-image:url(' + m.cover + ')"><div class="top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="ttl"></div><button class="ibtn" aria-label="Settings" ' + on(function () { go('settings'); }) + '>' + ic('gear') + '</button></div></div>' +
    '<div class="pad row" style="margin-top:-54px;position:relative;z-index:2;align-items:flex-end"><div style="padding:4px;background:var(--bg);border-radius:50%" class="tap" ' + on(function () { go('setStatus'); }) + '>' + av('me', 96, { mood: 1 }) + '</div><div class="grow"></div><button class="btn sm ghost" ' + on(function () { go('editProfile'); }) + '>' + ic('edit', 's') + ' Edit profile</button></div>' +
    '<div class="pad"><div class="row" style="gap:6px;margin-top:8px"><h1 style="font-size:23px">' + m.name + '</h1><span class="c-b">' + ic('badge', 's') + '</span></div><div class="row small c-m" style="gap:8px;margin-top:2px"><span>' + m.handle + '</span><span class="pill sky tap" ' + on(function () { go('qrscan', { mine: 1 }); }) + '>' + ic('qr', 'xs') + ' ' + m.vid + '</span></div><p class="small" style="margin-top:8px">' + m.mood + ' ' + m.moodTxt + ' · ' + esc(m.status) + '</p>' + mediaStrip('me') + '</div>' +
    '<div class="stats mx mt"><div><b>' + num(m.score) + '</b><span>Score</span></div><div class="tap" ' + on(function () { go('hof'); }) + '><b>#' + rankOf('me') + '</b><span>Hall of Fame</span></div><div><b class="stw ' + (STATC[m.stat] || '') + '-t">' + m.stat + '</b><span>Status</span></div></div>' +
    '<div class="mx mt2">' + tabs(['Overview', 'Posts', 'About'], tab, function (v) { cur().p.tab = v; refresh(); }) + '</div><div class="mt">' + body + '</div>';
};
SCR.score = function () {
  var m = DB.me, pts = [3900, 4010, 4150, 4120, 4380, 4560, 4700, 4820], max = 5000, min = 3800;
  var path = pts.map(function (v, i) { return (i ? 'L' : 'M') + (i * 300 / 7).toFixed(1) + ' ' + (90 - (v - min) / (max - min) * 80).toFixed(1); }).join(' ');
  return topBar('Score') +
    '<div class="mx" style="border-radius:28px;padding:20px;background:linear-gradient(150deg,#212121,#3a3f47);color:#fff;position:relative;overflow:hidden"><div class="small" style="opacity:.7">Your Villaige Score</div><div class="row" style="align-items:baseline;gap:10px"><span class="head" style="font-size:44px;font-weight:700">' + num(m.score) + '</span><span class="pill" style="background:rgba(22,163,74,.25);color:#7EE2A0">' + ic('trend', 'xs') + ' +240 this month</span></div>' +
    '<svg viewBox="0 0 300 100" style="width:100%;height:90px;margin-top:8px"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c1d7f4" stop-opacity=".45"/><stop offset="1" stop-color="#c1d7f4" stop-opacity="0"/></linearGradient></defs><path d="' + path + ' L300 100 L0 100Z" fill="url(#sg)"/><path d="' + path + '" fill="none" stroke="#c1d7f4" stroke-width="3" stroke-linecap="round"/></svg>' +
    '<div class="row small" style="justify-content:space-between;opacity:.7"><span>Jun</span><span>Aug</span><span>Oct</span><span>Nov</span></div></div>' +
    '<div class="kgrid mx mt">' + [['Appreciations', m.appreciations, '+8 this week', 'up'], ['Complaints', m.complaints, '1 open', 'down'], ['Violations', m.violations, 'Clean record', 'up'], ['Punishments', 0, 'None', 'up']].map(function (k) { return '<div class="kpi"><div class="l">' + k[0] + '</div><div class="v">' + k[1] + '</div><div class="' + k[3] + '">' + k[2] + '</div></div>'; }).join('') + '</div>' +
    '<div class="card mx mt row tap" ' + on(function () { go('hof'); }) + '><span style="font-size:32px">👑</span><div class="grow"><b>Hall of Fame</b><div class="small c-m">You’re #' + rankOf('me') + '. Top scorer becomes Honorary CEO.</div></div>' + ic('right', 's c-m') + '</div>' +
    '<div class="card mx mt"><div class="row">' + av('o6', 56) + '<div class="grow"><b>How a Jailed Account works</b><div class="small c-m">If complaints aren’t resolved, bars appear on the profile photo and the account is locked until they are.</div></div></div>' +
    '<button class="btn soft mt" ' + on(function () { go('complaints'); }) + '>' + ic('gavel', 's') + ' View my complaints</button></div>';
};
SCR.hof = function () {
  var h = hofList(), P = function (k, n, hgt) { var u = U(k); return '<div class="p p' + n + '">' + (n === 1 ? '<div class="crown">👑</div>' : '') + av(k, n === 1 ? 76 : 60) + '<b class="small ell" style="max-width:100%">' + u.name.split(' ')[0] + '</b><span class="tiny c-m">' + num(u.score) + '</span><div class="blk" style="height:' + hgt + 'px">' + n + '</div></div>'; };
  return topBar('Hall of Fame') + '<div style="text-align:center"><span class="pill amber">👑 Honorary CEO of the Villaige</span><h2 class="mt" style="font-size:22px">' + U(h[0]).name + '</h2><p class="small c-m">Holds the title until someone scores higher.</p></div>' +
    '<div class="podium mt">' + P(h[1], 2, 86) + P(h[0], 1, 120) + P(h[2], 3, 66) + '</div>' +
    '<div class="list mx" style="border-radius:0 0 24px 24px">' + h.slice(3).map(function (k, i) { var u = U(k); return '<div class="li tap" ' + on(function () { openPerson(k); }) + '><b class="c-m" style="width:22px">' + (i + 4) + '</b>' + av(k, 42) + '<div class="grow"><b class="small">' + u.name + '</b><div class="tiny c-m">' + u.prof + '</div></div><b class="small">' + num(u.score) + '</b></div>'; }).join('') +
    '<div class="li" style="background:var(--sky-soft)"><b class="c-b" style="width:22px">' + rankOf('me') + '</b>' + av('me', 42) + '<div class="grow"><b class="small">You</b><div class="tiny c-m">' + num(U(h[0]).score - DB.me.score) + ' to the top</div></div><b class="small">' + num(DB.me.score) + '</b></div></div>';
};

/* ---------- complaints ---------- */
var STAGES = ['Open', 'Talking', 'Satisfied?', 'Admin', 'Closed'];
function stageLabel(c) { return c.stage === 4 ? ['green', 'Resolved'] : c.stage === 3 ? ['amber', 'Admin review'] : c.unsat ? ['red', 'Not satisfied'] : ['sky', 'Talking it out']; }
SCR.complaints = function (p) {
  var dir = p.dir || 'in', list = DB.complaints.filter(function (c) { return c.dir === dir; });
  var open = DB.complaints.filter(function (c) { return c.dir === 'in' && c.stage < 4; }).length;
  return topBar('Complaints') +
    (open ? '<div class="card mx row" style="background:var(--amber-soft);box-shadow:none"><span style="color:#B26B00">' + ic('alert') + '</span><div class="grow small"><b>' + open + ' open complaint' + sx(open) + ' against you</b><div class="tiny c-m">Resolve them to keep your account unlocked.</div></div></div>' : '') +
    '<div class="mx mt">' + tabs([['in', 'Against me'], ['out', 'By me']], dir, function (v) { cur().p.dir = v; refresh(); }) + '</div>' +
    '<div class="mx col mt" style="gap:12px">' + (list.length ? list.map(function (c) {
      var s = stageLabel(c);
      return '<div class="card tap" ' + on(function () { go('thread', { id: c.id }); }) + '><div class="row">' + av(c.uid, 44) + '<div class="grow"><b class="small">' + (dir === 'in' ? 'From ' : 'Against ') + U(c.uid).name + '</b><div class="tiny c-m">' + c.w + ' · ' + (U(c.uid).tribe ? 'Tribe' : 'Outside Tribe') + '</div></div><span class="pill ' + s[0] + '">' + s[1] + '</span></div>' +
        '<div class="row mt" style="gap:8px"><span class="pill red">' + c.type + '</span><span class="small c-m ell grow">' + esc(c.text) + '</span></div></div>';
    }).join('') : emptyState('🕊️', 'Nothing here. Keep it peaceful!')) + '</div>';
};
SCR.thread = function (p) {
  var c = DB.complaints.filter(function (x) { return x.id === p.id; })[0], u = U(c.uid), mineC = c.dir === 'out';
  var stp = '<div class="stepper">' + STAGES.map(function (s, i) { var cls = i < c.stage ? 'done' : i === c.stage ? 'cur' : ''; var lbl = i === 2 && c.unsat ? 'Not satisfied' : s; return '<div class="st ' + cls + '"><i>' + (i < c.stage ? '✓' : i + 1) + '</i>' + lbl + '</div>'; }).join('') + '</div>';
  var actions;
  if (c.stage === 4) actions = '<div class="card mx row" style="background:var(--green-soft);box-shadow:none"><span style="color:var(--green)">' + ic('check') + '</span><b class="small">Resolved — Score restored.</b></div>';
  else if (c.stage === 3) actions = '<div class="card mx row" style="background:var(--amber-soft);box-shadow:none"><span style="color:#B26B00">' + ic('shield') + '</span><div class="small"><b>Under admin review</b><div class="tiny c-m">An admin will decide within 48 hours.</div></div></div>';
  else if (mineC) actions = '<div class="mx"><p class="small c-m" style="margin-bottom:10px">Are you satisfied with ' + first(c.uid) + '’s response?</p><div class="row"><button class="btn ghost" ' + on(function () { c.unsat = 1; c.stage = 2; refresh(); toast('Marked not satisfied'); }) + '>Not satisfied</button><button class="btn" style="background:var(--green);color:#fff" ' + on(function () { c.stage = 4; refresh(); toast('Complaint resolved 🎉'); }) + '>Satisfied</button></div>' +
    (c.unsat ? '<button class="btn soft mt" ' + on(function () { confirmSheet('Request an admin?', 'An admin will review this thread and decide. Both of you will be notified.', 'Request admin', function () { c.stage = 3; refresh(); toast('Admin requested'); }); }) + '>' + ic('shield', 's') + ' Request admin</button>' : '') + '</div>';
  else actions = '<div class="mx"><div class="card row" style="background:var(--sky-soft);box-shadow:none"><span class="c-b">' + ic('info') + '</span><div class="small">Talk it out with ' + first(c.uid) + '. When they mark it <b>Satisfied</b>, it’s resolved.</div></div>' +
    (c.unsat ? '<button class="btn soft mt" ' + on(function () { c.stage = 3; refresh(); toast('Admin requested'); }) + '>' + ic('shield', 's') + ' Request admin</button>' : '') + '</div>';
  return topBar('Complaint') + '<div class="card mx"><div class="row">' + av(c.uid, 48) + '<div class="grow"><b>' + (mineC ? 'You → ' + u.name : u.name + ' → You') + '</b><div class="tiny c-m">' + c.w + ' · ' + (u.tribe ? 'Tribe member' : 'Outside your Tribe') + '</div></div><span class="pill red">' + c.type + '</span></div>' +
    '<p class="small mt">' + esc(c.text) + '</p><div class="divider"></div>' + stp + '</div>' +
    '<div class="sec"><h3>Conversation</h3></div><div class="mx col" style="gap:6px">' + (c.msgs.length ? c.msgs.map(function (m) { return bubble(m, c.uid); }).join('') : '<div class="card flat small c-m" style="text-align:center">No messages yet. Start the conversation.</div>') + '</div>' +
    (c.stage < 3 ? '<div class="cbar mx mt" style="border-radius:20px;border:1px solid var(--line)"><div class="in"><input id="ti" placeholder="' + (mineC ? 'Reply…' : 'Write a clarification…') + '"></div><button class="send on" aria-label="Send" ' + on(function () { var i = APP.querySelector('#ti'); if (!i.value.trim()) return; c.msgs.push({ me: 1, t: i.value.trim(), at: 'now' }); if (c.stage < 1) c.stage = 1; refresh(); }) + '>' + ic('send', 's') + '</button></div>' : '') +
    '<div class="mt2">' + actions + '</div>';
};

/* ================= SETTINGS ================= */
SCR.settings = function () {
  var row = function (i, t, right, fn, red) { return '<div class="li tap" ' + (fn ? on(fn) : '') + '><div class="ic" style="' + (red ? 'color:var(--red);background:var(--red-soft)' : '') + '">' + ic(i, 's') + '</div><b class="small grow" style="' + (red ? 'color:var(--red)' : '') + '">' + t + '</b>' + (right == null ? ic('right', 's chev') : right) + '</div>'; };
  var tog = function (key, def) { var v = ST[key] == null ? def : ST[key]; return '<button class="tog ' + (v ? 'on' : '') + '" ' + on(function (e, el) { ST[key] = !el.classList.contains('on'); el.classList.toggle('on'); if (key === 'dark') { ls('dark', ST.dark); document.body.classList.toggle('dark', ST.dark); } vib(6); }) + '></button>'; };
  var g = function (t, rows) { return '<div class="sec" style="margin-top:20px"><h3 class="small c-m" style="font-weight:600;letter-spacing:.06em">' + t + '</h3></div><div class="list mx">' + rows + '</div>'; };
  var block = function (i, t, inner) { return '<div class="li"><div class="ic">' + ic(i, 's') + '</div><div class="grow"><b class="small">' + t + '</b><div class="mt" style="margin-top:8px">' + inner + '</div></div></div>'; };
  return topBar('Settings') +
    '<div class="card mx row tap" ' + on(function () { go('me'); }) + '>' + av('me', 56) + '<div class="grow"><b>' + DB.me.name + '</b><div class="small c-m">' + DB.me.vid + '</div></div>' + ic('right', 's c-m') + '</div>' +
    g('ACCOUNT', row('user', 'Edit profile', null, function () { go('editProfile'); }) + row('wallet', 'Wallet & plans', '<span class="small c-m">' + walletLine() + '</span>', function () { go('wallet'); }) + row('qr', 'Villaige ID & QR', null, function () { go('qrscan', { mine: 1 }); }) + row('lock', 'Change password', null, function () { toast('Password reset code sent'); })) +
    g('PRIVACY & SAFETY', block('eye', 'Who can see my mood & location', tabs(['Everyone', 'Only me'], ST.mood.who, function (v) { ST.mood.who = v; refresh(); }, 'sm')) +
      row('radar', 'Visible in scans', tog('scanVis', 1)) + row('route', 'TrackMe', '<span class="small c-m">' + Object.keys(ST.trackMe).filter(function (k) { return ST.trackMe[k]; }).length + ' people</span>', trackMeSheet) +
      block('checkin', 'Share my daily check-ins', tabs([['Anonymously', 'Anonymous'], ['With my name', 'With name'], ['Don’t share', 'Off']], ST.share, function (v) { ST.share = v; refresh(); }, 'sm')) +
      row('ban', 'Blocked Villaigers', '<span class="small c-m">2</span>', function () { toast('2 blocked'); })) +
    g('NOTIFICATIONS', row('heart', 'Wellbeing alerts', tog('well', 1)) + row('voice', 'Read notifications aloud', tog('voiceN', 1)) + row('music', 'Notification sound', '<span class="small c-m">Hint Bee</span>', function () { toast('♪ Hint Bee'); })) +
    g('APPEARANCE', row('moon', 'Turn Off Lights', tog('dark', 0))) +
    g('SUPPORT', row('help', 'Contact us', null, function () { go('contact'); }) + row('info', 'About Villaige', '<span class="small c-m">v5.0</span>', function () { go('about'); })) +
    '<div class="list mx mt2">' + row('logout', 'Log out', '', function () { confirmSheet('Log out?', 'You can log back in anytime.', 'Log out', function () { ls('in', 0); ST.stack = []; reset('onb', { i: 0 }); }); }) + row('trash', 'Delete account', '', function () { confirmSheet('Delete your account?', 'This permanently removes your profile, Tribe and Score. It can’t be undone.', 'Delete account', function () { toast('Account deletion requested'); }, 1); }, 1) + '</div>';
};
SCR.contact = function (p) {
  var s = p.s || 'Bug';
  return topBar('Contact us') + '<div class="pad"><p class="c-m small">We usually reply within a day.</p><p class="tiny c-m b mt2">SUBJECT</p><div class="wrapchips mt">' + ['Bug', 'Feedback', 'Account', 'Safety', 'Other'].map(function (x) { return '<button class="chip ' + (x === s ? 'on' : '') + '" ' + on(function () { cur().p.s = x; refresh(); }) + '>' + x + '</button>'; }).join('') + '</div>' +
    '<div class="card flat mt2"><textarea placeholder="Tell us what happened…" style="width:100%;min-height:140px;resize:none"></textarea></div>' +
    '<button class="card flat mt row tap" style="width:100%;border-style:dashed;justify-content:center;color:var(--muted)" ' + on(function () { toast('Screenshot attached'); }) + '>' + ic('image', 's') + ' Attach screenshots</button>' +
    '<button class="btn mt2" ' + on(function () { back(); toast('Thanks! Ticket #4821 created'); }) + '>Send</button></div>';
};
SCR.about = function () {
  return topBar('About') + '<div style="text-align:center;padding:30px 20px">' + logo(220, '', 1) + '<p class="c-m mt2">Your inner circle. Plus the whole Villaige.</p><p class="small c-m mt">Version 11.0 (demo build)</p><p class="tiny c-m mt2">Villaige is an entertainment app. Scores, matches and reports can be wrong.</p></div>';
};
