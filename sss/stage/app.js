/* Student Support System – frontend only (no backend).
   Every screen is the exact Figma frame (bg/oNN.jpg = original, bg/cNN.jpg = same frame without text)
   with an interactive layer placed on the Figma coordinates (390 x 844 design units). */
var $ = function (s) { return document.querySelector(s); };
var Z = 1, KB = 0;
var st = {};
try { st = JSON.parse(localStorage.getItem('sss') || '{}'); } catch (e) { st = {}; }
function save() { try { localStorage.setItem('sss', JSON.stringify(st)); } catch (e) {} }
st.cat = st.cat || 'tech'; st.career = st.career || 'Product Manager'; st.second = st.second || 'UI/UX Designer';
st.set = st.set || {}; st.read = st.read || {};
var A = window.Android || null;

function fit() {
  Z = window.innerWidth / 390;
  var a = $('#app');
  a.style.zoom = Z;
  a.style.height = (window.innerHeight / Z) + 'px';
}
window.addEventListener('resize', fit);
window.kb = function (px) { // keyboard height from Android shell (dp)
  KB = px / Z;
  var s = document.querySelector('#view .scr');
  if (s) s.style.bottom = KB + 'px';
  var f = document.activeElement;
  if (KB > 0 && f && f.scrollIntoView) setTimeout(function () { f.scrollIntoView({ block: 'center' }); }, 60);
};

function toast(t) {
  var e = $('#toast'); e.textContent = t; e.classList.add('on');
  clearTimeout(toast.h); toast.h = setTimeout(function () { e.classList.remove('on'); }, 2200);
}

/* ---------- building blocks ---------- */
function mk(tag, cls, css, html) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (css) e.style.cssText = css;
  if (html != null) e.innerHTML = html;
  return e;
}
function P(bg, h) { var p = mk('div', 'pg', 'height:' + (h || 844) + 'px'); if (bg) p.style.backgroundImage = 'url(bg/' + bg + '.jpg)'; return p; }
function pos(e, x, y, w, h) { e.style.left = x + 'px'; e.style.top = y + 'px'; if (w != null) e.style.width = w + 'px'; if (h != null) e.style.height = h + 'px'; return e; }
function box(p, x, y, w, h, css, html, cls) { var e = pos(mk('div', 'a ' + (cls || ''), css, html), x, y, w, h); p.appendChild(e); return e; }
function hs(p, x, y, w, h, fn) { var b = pos(mk('button', 'hs'), x, y, w, h); b.onclick = fn; p.appendChild(b); return b; }
function patch(p, pg, x, y, w, h, ph) { // erase baked text with the text-free version of the same frame
  return box(p, x, y, w, h, 'background:url(bg/' + pg + '.jpg) -' + x + 'px -' + y + 'px/390px ' + (ph || 844) + 'px no-repeat');
}
function txt(p, x, y, w, t, css) { return box(p, x, y, w, null, 'white-space:nowrap;' + (css || ''), esc(t)); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function back(p) { hs(p, 14, 38, 44, 44, goBack); }
function field(p, x, y, w, h, o) {
  o = o || {};
  var e;
  if (o.sel) {
    e = mk('select', 'fi');
    e.appendChild(mk('option', '', '', esc(o.ph || 'Select'))).value = '';
    OPTS[o.sel].forEach(function (v) { var op = mk('option', '', '', esc(v)); op.value = v; e.appendChild(op); });
    e.onchange = function () { e.classList.toggle('set', !!e.value); if (o.key) { st.set[o.key] = e.value; save(); } };
  } else if (o.area) { e = mk('textarea', 'fi'); }
  else if (o.type === 'date') { // shows yyyy-mm-dd like the design, native picker on tap
    e = mk('input', 'fi'); e.type = 'text'; e.readOnly = true;
    e.onclick = function () { e.readOnly = false; e.type = 'date'; try { e.showPicker(); } catch (x) { e.focus(); } };
    e.onblur = function () { e.type = 'text'; e.readOnly = true; };
    e.onchange = function () { if (o.key) { st.set[o.key] = e.value; save(); } };
  }
  else { e = mk('input', 'fi'); e.type = o.type || 'text'; }
  if (o.cls) e.className += ' ' + o.cls;
  if (o.ph && !o.sel) e.placeholder = o.ph;
  if (o.max) e.maxLength = o.max;
  if (o.key && st.set[o.key] != null) { e.value = st.set[o.key]; if (o.sel && e.value) e.classList.add('set'); }
  else if (o.val != null) e.value = o.val;
  if (o.key && !o.sel) e.oninput = function () { st.set[o.key] = e.value; save(); };
  pos(e, x, y, w, h); p.appendChild(e); return e;
}
var CHECK = '<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="6.2" fill="none" stroke="#503ffd" stroke-width="1.3"/><path d="M4.3 7.2l1.9 1.9 3.6-3.8" stroke="#503ffd" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function catOf(id) { for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i]; return CATS[0]; }
function catBar(p, y) { // the "Technology" strip – redrawn only when another category is chosen
  if (st.cat === 'tech') return;
  var c = catOf(st.cat);
  box(p, 20, y, 350, 42, '', '<img src="img/caticon_' + c.id + '.png"><span>' + esc(c.name) + '</span>', 'bar');
}

/* ---------- router ---------- */
var stack = [], TABS = { home: 1, news: 1, notifs: 1 };
function go(n, prm, how) {
  if (how === 'reset') stack = [];
  else if (how === 'replace') stack.pop();
  stack.push({ n: n, p: prm || {} });
  render(how === 'back' ? 'fade' : 'in');
}
function goBack() {
  if ($('#overlay').style.display === 'block') { closeOverlay(); return true; }
  if (stack.length <= 1) return false;
  stack.pop(); render('fade'); return true;
}
window.fhBack = goBack;
function render(anim) {
  var cur = stack[stack.length - 1];
  var scr = mk('div', 'scr ' + (anim || ''));
  if (KB) scr.style.bottom = KB + 'px';
  var page = S[cur.n](cur.p, scr);
  scr.appendChild(page);
  var v = $('#view'); v.innerHTML = ''; v.appendChild(scr);
  nav(TABS[cur.n] ? cur.n : null);
}
function nav(active) {
  var n = $('#navbar');
  if (!active) { n.style.display = 'none'; return; }
  n.style.display = 'block'; n.innerHTML = '';
  ['home', 'news', 'bell', 'me'].forEach(function (k, i) {
    var on = (k === 'home' && active === 'home') || (k === 'news' && active === 'news') || (k === 'bell' && active === 'notifs');
    var im = mk('img'); im.src = 'img/nav_' + k + (on ? '_on' : '_off') + '.png'; im.style.left = (i * 87.5) + 'px'; n.appendChild(im);
    var t = mk('div', 't'); t.style.left = (i * 87.5) + 'px';
    t.onclick = function () {
      if (k === 'me') return openDrawer();
      var tgt = { home: 'home', news: 'news', bell: 'notifs' }[k];
      if (tgt !== active) go(tgt, {}, 'reset');
    };
    n.appendChild(t);
  });
}
function closeOverlay() { var o = $('#overlay'); o.style.display = 'none'; o.innerHTML = ''; }
function openDrawer() {
  var o = $('#overlay'); o.innerHTML = ''; o.style.display = 'block';
  var s = mk('div', 'scr fade'); var p = P('o13'); s.appendChild(p); o.appendChild(s);
  hs(p, 20, 196, 240, 34, function () { closeOverlay(); go('profile'); });
  hs(p, 20, 240, 240, 34, function () { closeOverlay(); go('pw1', { change: 1 }); });
  hs(p, 20, 284, 240, 34, function () { closeOverlay(); go('settings'); });
  hs(p, 164, 136, 66, 24, function () { closeOverlay(); go('login', {}, 'reset'); });
  hs(p, 280, 0, 110, 844, closeOverlay);
}

/* ---------- screens ---------- */
var S = {};

S.splash = function () {
  var p = P('o01');
  setTimeout(function () { if (stack.length === 1 && stack[0].n === 'splash') go('login', {}, 'replace'); }, 1800);
  hs(p, 0, 0, 390, 844, function () { go('login', {}, 'replace'); });
  return p;
};

S.login = function () {
  var p = P('o02');
  var r = field(p, 21, 345, 348, 43, { ph: 'e.g., BC-201-052', key: 'reg' });
  var pw = field(p, 21, 435, 309, 43, { ph: 'Enter your password', type: 'password' });
  hs(p, 330, 438, 38, 38, function () { pw.type = pw.type === 'password' ? 'text' : 'password'; });
  hs(p, 278, 480, 96, 24, function () { go('pw1'); });
  hs(p, 20, 612, 350, 45, function () {
    if (!r.value.trim()) return toast('Please enter your Registration Number');
    if (!pw.value) return toast('Please enter your password');
    go('home', {}, 'reset');
  });
  hs(p, 240, 781, 64, 26, function () { go('reg', { tab: 0 }); });
  return p;
};

/* Register (p3-5) and Edit profile (p20-22) share one layout */
function regForm(edit) {
  return function (prm) {
    var tab = prm.tab || 0;
    var p = P(edit ? ['o20', 'o21', 'o22'][tab] : ['o03', 'o04', 'o05'][tab]);
    var name = edit ? 'edit' : 'reg';
    back(p);
    [0, 1, 2].forEach(function (i) { hs(p, 20 + i * 111, 105, 101, 33, function () { if (i !== tab) go(name, { tab: i }, 'replace'); }); });
    var by = edit ? 755 : 716;
    if (tab === 0) {
      var ta = field(p, 21, 183, 348, 75, { area: 1, ph: 'Type here', max: 160, key: 'about' });
      var cnt = patch(p, edit ? 'c20' : 'c03', 330, 261, 42, 16);
      var upd = function () { cnt.innerHTML = '<div style="position:absolute;right:2px;top:3px;font-size:11px;color:#8f8f8f">' + ta.value.length + '/160</div>'; };
      ta.addEventListener('input', upd); upd();
      field(p, 21, 316, 348, 38, { ph: 'John Doe', cls: 'dk', key: 'fullname' });
      field(p, 21, 396, 348, 38, { ph: 'First name', cls: 'dk', key: 'known' });
      field(p, 21, 476, 136, 38, { sel: 'sex', ph: 'Male', key: 'sex' }).classList.add('set');
      field(p, 201, 476, 130, 38, { type: 'date', val: '2007-09-14', key: 'dob' });
      field(p, 21, 556, 348, 38, { ph: 'abc@xyz.com', cls: 'dk', type: 'email', key: 'email' });
      field(p, 21, 636, 348, 38, { ph: '0000 0000 0000', cls: 'dk', type: 'tel', key: 'phone' });
    } else if (tab === 1) {
      [['marital', 183], ['religion', 263], ['education', 343], ['employment', 423], ['income', 503]].forEach(function (f) {
        field(p, 21, f[1], 318, 38, { sel: f[0], key: f[0] });
      });
      field(p, 21, 583, 138, 38, { sel: 'city', key: 'city' });
      field(p, 201, 583, 138, 38, { sel: 'country', key: 'country' });
    } else {
      ['fb', 'li', 'ig', 'tt', 'yt', 'x'].forEach(function (k, i) {
        field(p, 60, 164 + i * 46, 308, 38, { key: 'soc_' + k, type: 'url' }).style.paddingLeft = '2px';
      });
    }
    hs(p, 20, by, 350, 45, function () {
      if (tab < 2) return go(name, { tab: tab + 1 }, 'replace');
      if (edit) { toast('Profile updated'); goBack(); }
      else { toast('Account created successfully'); go('home', {}, 'reset'); }
    });
    if (!edit) hs(p, 236, 781, 74, 26, function () { go('login', {}, 'reset'); });
    return p;
  };
}
S.reg = regForm(false);
S.edit = regForm(true);

/* Forgot password (p6-8) / Change password (p9-11) */
S.pw1 = function (prm) {
  var p = P(prm.change ? 'o09' : 'o06'); back(p);
  var e = field(p, 21, 230, 348, 43, { ph: 'Enter your email', type: 'email', cls: 'lg' });
  hs(p, 20, 755, 350, 45, function () {
    if (!/^\S+@\S+\.\S+$/.test(e.value.trim())) return toast('Please enter a valid email');
    toast('Code sent to ' + e.value.trim());
    go('pw2', { change: prm.change, email: e.value.trim() });
  });
  return p;
};
S.pw2 = function (prm) {
  var p = P(prm.change ? 'o10' : 'o07'); back(p);
  patch(p, prm.change ? 'c10' : 'c07', 18, 153, 360, 20);
  txt(p, 20, 156, 350, 'We sent a code to ' + prm.email, 'font-size:13px;color:#1a1a1a');
  var xs = [20, 79, 138, 199, 260, 321], ins = [];
  xs.forEach(function (x, i) {
    var w = (i === 2 || i === 3) ? 51 : 49;
    var e = mk('input', 'otp'); e.inputMode = 'numeric'; e.maxLength = 1; pos(e, x + 1, 230, w - 2, 47);
    e.oninput = function () { e.value = e.value.replace(/\D/g, ''); if (e.value && ins[i + 1]) ins[i + 1].focus(); };
    e.onkeydown = function (ev) { if (ev.key === 'Backspace' && !e.value && ins[i - 1]) ins[i - 1].focus(); };
    p.appendChild(e); ins.push(e);
  });
  hs(p, 200, 349, 100, 18, function () { toast('A new code has been sent'); });
  hs(p, 20, 755, 350, 45, function () {
    var c = ins.map(function (e) { return e.value; }).join('');
    if (c.length < 6) return toast('Enter the 6-digit code');
    go('pw3', { change: prm.change });
  });
  return p;
};
S.pw3 = function (prm) {
  var p = P(prm.change ? 'o11' : 'o08'); back(p);
  var a = field(p, 21, 250, 348, 43, { ph: 'Enter your new password', type: 'password', cls: 'lg' });
  var b = field(p, 21, 330, 348, 43, { ph: 'Enter confirm password', type: 'password', cls: 'lg' });
  hs(p, 20, 755, 350, 45, function () {
    if (a.value.length < 8) return toast('Password must be at least 8 characters');
    if (a.value !== b.value) return toast('Passwords do not match');
    toast('Password changed successfully');
    if (prm.change) go('home', {}, 'reset'); else go('login', {}, 'reset');
  });
  return p;
};

/* Home (p12) */
S.home = function () {
  var rows = CHECKINS.length, H = 596 + rows * 65 + 95;
  var p = P(null, H);
  box(p, 0, 0, 390, 200, '', '<img src="img/home_hdr.jpg" style="width:390px;height:200px">');
  hs(p, 18, 40, 92, 92, function () { go('upload'); });
  var sc = box(p, 0, 208, 390, 180, 'display:flex;gap:6px;overflow-x:auto;padding:0 19px', '');
  sc.className += ' scr'; sc.style.position = 'absolute'; sc.style.background = 'transparent';
  var c1 = mk('img', '', 'flex:0 0 152px;height:180px'); c1.src = 'img/card1.jpg'; c1.onclick = function () { go('career1'); };
  var c2 = mk('img', '', 'flex:0 0 152px;height:180px'); c2.src = 'img/card2.jpg'; c2.onclick = function () { go('personal'); };
  var c3 = mk('div', 'card3', 'background-image:url(img/card3photo.jpg)', '<img src="img/card3icon.png"><b>Daily Check-in</b><i>How are you feeling?</i>');
  c3.onclick = function () { go('checkin'); };
  sc.appendChild(c1); sc.appendChild(c2); sc.appendChild(c3); sc.appendChild(mk('div', '', 'flex:0 0 13px'));
  box(p, 18, 418, 354, 100, '', '<img src="img/banner.jpg" style="width:354px;height:100px">').onclick = function () { go('checkin'); };
  box(p, 15, 540, 315, 46, '', '<img src="img/lwc_head.png" style="width:315px;height:46px">');
  CHECKINS.forEach(function (c, i) {
    var col = STATUS[c.s];
    var r = box(p, 19, 596 + i * 65, 352, 58, '', '<img src="img/' + c.img + '"><div class="n">' + esc(c.n) + '</div><div class="d">' + esc(c.d) +
      '</div><div class="m">' + esc(c.m) + '</div><div class="s" style="background:' + col[0] + '">Status: <span style="color:' + col[1] + '">' + c.s + '</span></div>', 'row');
    r.style.left = '19px';
  });
  return p;
};

/* Settings (p14) */
S.settings = function () {
  var p = P('o14'); back(p);
  st.tg = st.tg || {}; st.rad = st.rad || {};
  [['notif', 109], ['photo', 157]].forEach(function (t) {
    var e = box(p, 328, t[1], 42, 21, '', '', 'tg' + (st.tg[t[0]] ? ' on' : ''));
    hs(p, 310, t[1] - 12, 70, 45, function () { st.tg[t[0]] = !st.tg[t[0]]; save(); e.classList.toggle('on', st.tg[t[0]]); });
  });
  var groups = { checkin: [235, 265, 294], career: [367, 397], well: [470, 500] };
  Object.keys(groups).forEach(function (g) {
    var dots = groups[g].map(function (y, i) {
      var d = box(p, 20, y, 16, 16, '', '', 'rad' + (st.rad[g] === i ? ' on' : ''));
      hs(p, 14, y - 7, 300, 30, function () { st.rad[g] = i; save(); dots.forEach(function (x, j) { x.classList.toggle('on', j === i); }); });
      return d;
    });
  });
  return p;
};

/* Upload profile picture (p15) */
S.upload = function () {
  var p = P('o15'); back(p);
  var holder = box(p, 107, 215, 176, 176, 'border-radius:50%;overflow:hidden;display:none');
  function pick() {
    var f = $('#file'); f.value = '';
    f.onchange = function () {
      var file = f.files[0]; if (!file) return;
      if (file.size > 5 * 1024 * 1024) return toast('Maximum file size is 5 MB');
      var rd = new FileReader();
      rd.onload = function () { holder.innerHTML = '<img src="' + rd.result + '" style="width:100%;height:100%;object-fit:cover">'; holder.style.display = 'block'; toast('Profile photo updated'); };
      rd.readAsDataURL(file);
    };
    f.click();
  }
  hs(p, 100, 208, 190, 190, pick).style.borderRadius = '50%';
  hs(p, 99, 500, 192, 45, pick);
  return p;
};

/* My profile (p16-19) – accordion states are the four Figma frames */
S.profile = function (prm) {
  var open = prm.open || 0; // 0 none,1 personal,2 general,3 social
  var p = P(['o16', 'o17', 'o18', 'o19'][open]); back(p);
  hs(p, 336, 40, 40, 40, function () { go('edit', { tab: 0 }); });
  hs(p, 214, 181, 36, 36, function () { go('upload'); });
  var ys = [[413, 468, 523], [413, 679, 734], [413, 468, 770], [413, 468, 523]][open];
  ys.forEach(function (y, i) {
    hs(p, 20, y, 350, 45, function () { stack[stack.length - 1].p = { open: open === i + 1 ? 0 : i + 1 }; render('fade'); });
  });
  if (open === 3) {
    hs(p, 18, 580, 28, 28, function () { toast('Facebook profile not added yet'); });
    hs(p, 46, 580, 28, 28, function () { toast('LinkedIn profile not added yet'); });
    hs(p, 74, 580, 28, 28, function () { toast('Instagram profile not added yet'); });
  }
  return p;
};

/* Career exploration – categories (p23) */
var CARD_POS = [[20, 204], [140, 204], [260, 204], [20, 340], [140, 340], [260, 340], [20, 474], [140, 474], [260, 474], [20, 610], [140, 610]];
var CHK_FILL = '<svg width="14" height="14" viewBox="0 0 14 14"><circle cx="7" cy="7" r="7" fill="#8338fb"/><path d="M4 7.2l2 2 4-4.2" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
S.career1 = function () {
  var p = P('o23'); back(p);
  var marks = [];
  CATS.forEach(function (c, i) {
    var x = CARD_POS[i][0], y = CARD_POS[i][1];
    var m = box(p, x, y, 111, 125, 'pointer-events:none;border-radius:9px');
    marks.push(m);
    hs(p, x, y, 111, 125, function () { st.cat = c.id; save(); paint(); });
  });
  function paint() {
    CATS.forEach(function (c, i) {
      var m = marks[i], sel = st.cat === c.id;
      if (c.id === 'tech') {
        m.style.boxShadow = sel ? '' : 'inset 0 0 0 2px #ece5fb';
        m.innerHTML = sel ? '' : '<div style="position:absolute;left:89px;top:3px;width:18px;height:18px;border-radius:50%;background:#f4f0fd"><div style="position:absolute;left:2px;top:2px;width:14px;height:14px;border-radius:50%;background:#fff;border:1px solid #d5d5d5"></div></div>';
      } else {
        m.style.boxShadow = sel ? 'inset 0 0 0 1.5px #8338fb' : '';
        m.innerHTML = sel ? '<div style="position:absolute;left:91px;top:5px;width:14px;height:14px">' + CHK_FILL + '</div>' : '';
      }
    });
  }
  paint();
  hs(p, 20, 746, 350, 45, function () { go('career2'); });
  return p;
};

function careerList(p, x, y, w, h, rowH, fs, pad, items, getSel, setSel) {
  var l = box(p, x, y, w, h, '', '', 'lst');
  function draw(filter) {
    l.innerHTML = '';
    items.filter(function (c) { return !filter || c.toLowerCase().indexOf(filter) >= 0; }).forEach(function (c) {
      var d = mk('div', getSel() === c ? 'on' : '', 'height:' + rowH + 'px;line-height:' + rowH + 'px;font-size:' + fs + 'px;padding-left:' + pad + 'px', esc(c) + (getSel() === c ? CHECK : ''));
      d.onclick = function () { setSel(c); draw(filter); };
      l.appendChild(d);
    });
  }
  draw(); l.draw = draw; return l;
}
S.career2 = function () {
  var p = P('o24'); back(p);
  var c = catOf(st.cat);
  if (c.careers.indexOf(st.career) < 0) { st.career = c.careers[0]; save(); }
  catBar(p, 189);
  var l = careerList(p, 20, 283, 350, 348, 35, 12, 12, c.careers, function () { return st.career; }, function (v) { st.career = v; save(); });
  var s = mk('input', 'srch'); s.placeholder = 'Search careers'; p.appendChild(s);
  s.oninput = function () { l.draw(s.value.trim().toLowerCase()); };
  hs(p, 336, 40, 40, 40, function () { var on = s.style.display !== 'block'; s.style.display = on ? 'block' : 'none'; if (on) s.focus(); else { s.value = ''; l.draw(); } });
  hs(p, 19, 746, 350, 45, function () { go('detail', { tab: 0 }); });
  return p;
};

function report() {
  return 'Student Support System – Career Exploration\n' + catOf(st.cat).name + ' › ' + st.career +
    '\nFit Confidence Meter: HIGH FIT 75%\nYour personality strongly aligns with team-based ' + st.career + ' roles.\n\n' +
    'Average Salary: $110K per year (US)\nJob Growth: +10% next 5 years\nExperience Needed: 2-5 years\nDemand Level: High\n\n' +
    'Your Strengths: Strong Communication, Collaborative Mindset, Growth-Oriented Learning\n' +
    'Potential Challenges: May overlook others’ input at times; Risk of overconfidence in decisions\n' +
    'Recommendations: Practice active listening in team discussions; Build deep technical skills; Seek regular feedback from peers\n\n' +
    'You’re not choosing your future; just exploring it.';
}
S.detail = function (prm) {
  var tab = prm.tab || 0;
  var p = P(['o25', 'o26', 'o27'][tab]); back(p);
  catBar(p, 89);
  if (st.career !== 'Product Manager') {
    patch(p, 'c25', 60, 146, 270, 19);
    txt(p, 0, 148, 390, st.career, 'text-align:center;font-size:12px;color:#523ffd;width:390px');
    patch(p, 'c25', 30, 364, 330, 32);
    box(p, 0, 366, 390, 30, 'text-align:center;font-size:12px;line-height:14px;color:#525252', 'Your personality strongly aligns with team-based<br>' + esc(st.career) + ' roles.');
  }
  [[20, 86], [112, 102], [220, 121]].forEach(function (t, i) {
    hs(p, t[0], 431, t[1], 36, function () { if (i !== tab) { stack[stack.length - 1].p = { tab: i }; render('fade'); } });
  });
  hs(p, 301, 42, 34, 34, function () {
    var name = 'SSS_' + st.career.replace(/[^A-Za-z0-9]+/g, '_') + '_Report.txt';
    if (A && A.saveText) A.saveText(name, report()); else toast('Report saved');
  });
  hs(p, 338, 42, 34, 34, function () { if (A) A.share(report()); else toast('Sharing is available on the phone'); });
  hs(p, 16, 776, 124, 28, function () { go('similar'); });
  hs(p, 155, 769, 215, 45, function () { go('compare1'); });
  return p;
};

var SIMILAR = ['Product Manager', 'UI/UX Designer', 'Data Analyst', 'Tech Lead', 'Cybersecurity Analyst'];
S.similar = function () {
  var p = P('o28', 1212); back(p);
  catBar(p, 185);
  [407, 595, 783, 971, 1159].forEach(function (y, i) {
    hs(p, 238, y - 14, 122, 28, function () { st.career = SIMILAR[i]; save(); go('detail', { tab: 0 }); });
  });
  return p;
};

function pill(p, x, y, t) {
  box(p, x, y, null, 28, 'padding:0 18px;border-radius:14px;background:linear-gradient(90deg,#503ffd,#9b4dff);color:#fff;font-size:14px;line-height:28px;white-space:nowrap', esc(t));
}
S.compare1 = function () {
  var p = P('o29'); back(p);
  catBar(p, 184);
  if (st.career !== 'Product Manager') { patch(p, 'c29', 18, 258, 300, 34); pill(p, 20, 261, st.career); }
  var c = catOf(st.cat);
  var items = c.careers.slice(); if (items.indexOf(st.career) < 0) items.unshift(st.career);
  if (st.second === st.career || items.indexOf(st.second) < 0) st.second = items.filter(function (x) { return x !== st.career; })[items.length > 1 ? items.length - 2 : 0];
  careerList(p, 20, 351, 350, 286, 29, 14, 15, items, function () { return st.second; }, function (v) {
    if (v === st.career) return toast('Choose a different career to compare');
    st.second = v; save();
  });
  hs(p, 20, 769, 350, 45, function () { go('compare2'); });
  return p;
};
S.compare2 = function () {
  var p = P('o30'); back(p);
  catBar(p, 184);
  if (st.career !== 'Product Manager') { patch(p, 'c30', 30, 266, 270, 24); txt(p, 33, 269, 260, st.career, 'font-size:16px;font-weight:500;color:#111'); }
  if (st.second !== 'UI/UX Designer') { patch(p, 'c30', 30, 478, 270, 24); txt(p, 33, 481, 260, st.second, 'font-size:16px;font-weight:500;color:#111'); }
  hs(p, 248, 400, 96, 26, function () { go('detail', { tab: 0 }); });
  hs(p, 248, 612, 96, 26, function () { st.career = st.second; save(); go('detail', { tab: 0 }); });
  hs(p, 20, 769, 350, 45, function () { go('inst', { kind: 'career' }); });
  return p;
};

/* Institutional support (p31 career, p44 wellbeing) */
S.inst = function (prm) {
  var p = P(prm.kind === 'career' ? 'o31' : 'o44'); back(p);
  hs(p, 236, 306, 122, 28, function () { toast('Sent anonymously. Thank you.'); go('home', {}, 'reset'); });
  hs(p, 236, 470, 122, 28, function () { toast('Sent with your name. Support services will reach out.'); go('home', {}, 'reset'); });
  hs(p, 20, 769, 350, 45, function () { toast('No one has been notified'); go('home', {}, 'reset'); });
  return p;
};

/* Daily check-in (p32) + thank you (p33) */
var SEGS = 22;
function segColor(i) {
  var stops = [[231, 76, 60], [243, 141, 60], [244, 196, 48], [138, 201, 74]];
  var t = i / (SEGS - 1) * (stops.length - 1), k = Math.min(Math.floor(t), stops.length - 2), f = t - k;
  var c = stops[k].map(function (v, j) { return Math.round(v + (stops[k + 1][j] - v) * f); });
  return 'rgb(' + c.join(',') + ')';
}
S.checkin = function () {
  var p = P('o32'); back(p);
  st.ci = st.ci || [8, 15, 19, 13];
  [423, 517, 611, 705].forEach(function (y, q) {
    var s = box(p, 31, y, 328, 14, '', '', 'seg');
    for (var i = 0; i < SEGS; i++) s.appendChild(mk('i'));
    function paint() { [].forEach.call(s.children, function (e, i) { e.style.background = i < st.ci[q] ? segColor(i) : '#e6e6e6'; }); }
    function set(ev) {
      var r = s.getBoundingClientRect(), xx = (ev.touches ? ev.touches[0].clientX : ev.clientX);
      st.ci[q] = Math.max(1, Math.min(SEGS, Math.ceil((xx - r.left) / r.width * SEGS))); paint();
    }
    var hit = box(p, 20, y - 26, 350, 50, 'touch-action:none');
    hit.addEventListener('touchstart', set, { passive: true }); hit.addEventListener('touchmove', set, { passive: true });
    hit.addEventListener('click', set);
    paint();
  });
  hs(p, 117, 167, 153, 153, function () { save(); go('thanks', {}, 'replace'); }).style.borderRadius = '50%';
  hs(p, 118, 764, 154, 26, function () { go('home', {}, 'reset'); });
  return p;
};
S.thanks = function () {
  var p = P('o33');
  hs(p, 20, 486, 142, 34, function () { go('home', {}, 'reset'); });
  hs(p, 166, 486, 204, 34, function () { go('personal', {}, 'replace'); });
  return p;
};

/* Personal support (p34) */
S.personal = function () {
  var p = P('o34'); back(p);
  hs(p, 20, 245, 110, 110, function () { go('textmsg'); });
  hs(p, 141, 245, 110, 110, function () { location.href = 'tel:'; });
  hs(p, 20, 431, 110, 110, function () { go('nudge'); });
  hs(p, 20, 617, 110, 110, function () { go('inst', { kind: 'well' }); });
  hs(p, 19, 769, 352, 45, goBack);
  return p;
};

/* Text someone I trust (p36, sending opens the phone share sheet = p37) */
S.textmsg = function () {
  var p = P('o36'); back(p);
  var titles = ['Low-Intensity', 'Medium-Intensity', 'Connection-Forward'];
  var sel = st.msgSel == null ? 0 : st.msgSel, opts = [];
  var ta = field(p, 20, 443, 350, 130, { area: 1, ph: 'Select any of the above or write your own message.' });
  ta.style.background = '#f7f7f7'; ta.style.fontSize = '11px'; ta.className += ' dk';
  ta.value = sel >= 0 ? MESSAGES[sel].replace(/[“”]/g, '') : '';
  titles.forEach(function (t, i) {
    var o = box(p, 19, 190 + i * 66, 352, 57, '', '<b>' + t + '</b><i>' + MESSAGES[i] + '</i><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="#0c83da" stroke-width="1.4"/><path d="M5 8.2l2.1 2.1 4-4.3" stroke="#0c83da" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>', 'opt' + (sel === i ? ' on' : ''));
    o.onclick = function () { sel = i; st.msgSel = i; save(); opts.forEach(function (x, j) { x.classList.toggle('on', j === i); }); ta.value = MESSAGES[i].replace(/[“”]/g, ''); };
    opts.push(o);
  });
  hs(p, 19, 746, 352, 45, function () {
    if (!ta.value.trim()) return toast('Write a message first');
    if (A) A.share(ta.value.trim()); else toast('Opens the share sheet on the phone');
  });
  return p;
};

/* Self-support nudge (p38-43) – each expanded state is its own Figma frame */
var NUDGE_ROWS = [
  [202, 266, 330, 394, 458], [202, 334, 398, 462, 526], [202, 266, 501, 565, 629],
  [202, 266, 330, 564, 628], [202, 266, 330, 394, 651], [202, 266, 330, 394, 458]
];
S.nudge = function (prm) {
  var o = prm.open || 0;
  var p = P(['o38', 'o39', 'o40', 'o41', 'o42', 'o43'][o]); back(p);
  NUDGE_ROWS[o].forEach(function (y, i) {
    hs(p, 20, y - 12, 350, 54, function () { stack[stack.length - 1].p = { open: o === i + 1 ? 0 : i + 1 }; render('fade'); });
  });
  return p;
};

/* News (p45) */
S.news = function () {
  var p = P(null, 900);
  box(p, 0, 0, 390, 748, 'background:url(bg/o45.jpg) 0 0/390px 844px no-repeat');
  box(p, 20, 752, 240, 60, 'font-size:13px;line-height:13px;color:#000;white-space:normal', 'Productive meeting to strengthen academic pathways<div style="font-size:9px;color:#7a7a7a;margin-top:7px">December 24, 2025</div>');
  box(p, 273, 752, 200, 60, 'font-size:13px;line-height:13px;color:#000;white-space:normal', 'Superior Group of Colleges Campaign Program<div style="font-size:9px;color:#7a7a7a;margin-top:7px">December 22, 2025</div>');
  return p;
};

/* Notifications (p46) */
S.notifs = function (prm) {
  var f = prm.f || 'all';
  var list = NOTIFS.filter(function (n) { return f === 'all' ? !n.hide : (f === 'well' ? n.t === 'w' : f === 'career' ? n.t === 'c' : n.t === 'o'); });
  var p = P(null, 152 + list.length * 51 + 100);
  box(p, 0, 0, 390, 150, 'background:url(bg/o46.jpg) 0 0/390px 844px no-repeat');
  var unreadOther = NOTIFS.filter(function (n, i) { return n.t === 'o' && !st.read[i]; }).length;
  [['all', 'All', 20, 47], ['well', 'Wellbeing', 73, 80], ['career', 'Career', 159, 66], ['other', 'Other', 231, 50]].forEach(function (c) {
    var e = box(p, c[2], 97, c[3], 28, '', c[1], 'chip' + (f === c[0] ? ' on' : ''));
    e.onclick = function () { stack[stack.length - 1].p = { f: c[0] }; render('fade'); };
  });
  if (unreadOther) box(p, 275, 106, 10, 10, 'border-radius:50%;background:#ff0000;color:#fff;font-size:7px;line-height:10px;text-align:center', '' + unreadOther);
  var wrap = box(p, 0, 152, 390, null, '');
  list.forEach(function (n) {
    var idx = NOTIFS.indexOf(n);
    var e = mk('div', 'nt' + (n.r || st.read[idx] ? ' rd' : ''), '', esc(n.x));
    e.onclick = function () { st.read[idx] = 1; save(); e.classList.add('rd'); };
    wrap.appendChild(e);
  });
  if (!list.length) wrap.innerHTML = '<div class="nt rd" style="text-align:center">No notifications</div>';
  return p;
};

/* ---------- start ---------- */
fit();
go('splash');
