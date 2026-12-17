/* Villaige screens part 1: onboarding, home, posts, create, tribe, people */
for (var k in DB.users) DB.users[k].id = k;
DB.me.id = 'me';
var TRIBE = function () { return Object.keys(DB.users).filter(function (k) { return DB.users[k].tribe; }); };

/* ================= ONBOARDING ================= */
SCR.splash = function () { return '<div class="splash">' + logo(250, 'lg', 1) + '</div>'; };
AFT.splash = function () { TIMERS.push(setTimeout(function () { ls('in') ? reset('home') : reset('onb', { i: 0 }); }, 2300)); };

var ONB = [
  { t: 'Ask your <span class="c-b">Tribe</span>', d: 'Post a question. The people who know you best answer with one tap: Red, Orange or Green.' },
  { t: 'Feel their <span class="c-b">mood</span>', d: 'Live moods, Gravity and gentle alerts when someone close needs you.' },
  { t: 'Meet the whole <span class="c-b">Villaige</span>', d: 'Scan within 30 m, match with like-minded people and compare compatibility.' }
];
function onbArt(i) {
  if (i === 0) return '<div style="width:300px;position:relative">' +
    '<div class="card" style="transform:rotate(-3deg)"><div class="row">' + av('u1', 40) + '<div><b>Sara Khan</b><div class="tiny c-m">Sister · 2h</div></div></div><p class="mt small">Should I open my own design studio? 🎨</p>' +
    '<div class="sigs"><div class="sig r"><span class="d"></span>2</div><div class="sig o"><span class="d"></span>3</div><div class="sig g mine"><span class="d"></span>11</div></div>' + '<div class="mt">' + bar3({ r: 2, o: 3, g: 11 }) + '</div></div>' +
    '<div style="position:absolute;right:-14px;top:-26px">' + ring('u2', 54, 0, { mood: 1 }) + '</div><div style="position:absolute;left:-18px;bottom:-30px">' + ring('u5', 48, 0, { mood: 1 }) + '</div></div>';
  if (i === 1) return '<div style="position:relative;width:300px;height:300px">' +
    [['u3', 112, 94, 96], ['u1', 66, 20, 40], ['u2', 70, 205, 30], ['u9', 62, 220, 190], ['u4', 56, 30, 200], ['u10', 50, 140, 232]].map(function (b) {
      return '<div style="position:absolute;left:' + b[2] + 'px;top:' + b[3] + 'px;animation:bob 3.4s ' + (b[2] % 7) / 5 + 's ease-in-out infinite">' + cdRing(b[1] + 12, .35 + (b[1] % 5) / 8, av(b[0], b[1], { mood: 1 })) + '</div>';
    }).join('') + '</div>';
  return '<div class="radar" style="width:280px;height:280px"><div class="pulse"></div>' + [90, 170, 250].map(function (s) { return '<div class="rg" style="width:' + s + 'px;height:' + s + 'px"></div>'; }).join('') +
    '<div class="sweep"></div><div class="me">' + av('me', 58) + '</div>' +
    [['o1', 30, 28], ['o4', 76, 22], ['o3', 18, 72], ['o2', 80, 70]].map(function (p) { return '<div class="pp" style="left:' + p[1] + '%;top:' + p[2] + '%">' + av(p[0], 42) + '</div>'; }).join('') + '</div>';
}
SCR.onb = function (p) {
  var i = p.i || 0, o = ONB[i];
  return '<div class="onb fade"><div class="top" style="justify-content:space-between">' + logo(96) + (i < 2 ? '<button class="link" ' + on(function () { go('auth'); }) + '>Skip</button>' : '') + '</div>' +
    '<div class="art" ' + swipe(function (d) { var n = i + d; if (n >= 0 && n < 3) { cur().p.i = n; render('fade'); } }) + '>' + onbArt(i) + '</div>' +
    '<div class="txt"><h1>' + o.t + '</h1><p>' + o.d + '</p></div>' +
    '<div class="dots">' + [0, 1, 2].map(function (j) { return '<i class="' + (j === i ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
    '<div style="padding:0 22px calc(26px + env(safe-area-inset-bottom,0px))"><button class="btn" ' + on(function () { if (i < 2) { cur().p.i = i + 1; render('fade'); } else go('auth'); }) + '>' + (i < 2 ? 'Next' : 'Get started') + ' ' + ic('right', 's') + '</button></div></div>';
};
function swipe(fn) {
  var a = fnRef(fn);
  return 'ontouchstart="this._x=event.touches[0].clientX" ontouchend="var d=event.changedTouches[0].clientX-this._x;if(Math.abs(d)>50)' + a + '(d<0?1:-1)"';
}
SCR.auth = function () {
  var g = '<svg viewBox="0 0 24 24" width="22"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.7 0 3.3.6 4.5 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>';
  var f = '<svg viewBox="0 0 24 24" width="22"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M15.1 12.5h-2.2V20h-3v-7.5H8.4V10h1.5V8.4c0-2 .9-3.2 3.3-3.2h2v2.6h-1.3c-.9 0-1 .4-1 1V10h2.3z"/></svg>';
  var b = function (icon, t, fn) { return '<button class="auth-b mt tap" ' + on(fn) + '>' + icon + '<span class="grow" style="text-align:left">' + t + '</span>' + ic('right', 's c-m') + '</button>'; };
  var next = function () { go('otp'); };
  return '<div class="wash" style="min-height:100%;padding:calc(20px + var(--st)) 22px 30px;display:flex;flex-direction:column">' +
    '<button class="ibtn" ' + on(back) + '>' + ic('back') + '</button>' +
    '<div style="margin:36px 0 30px">' + logo(180, '', 1) + '<h1 class="ttl-big" style="margin-top:22px">Your inner circle.<br>Plus the whole Villaige.</h1><p class="c-m mt">Create your account to get your unique Villaige ID.</p></div>' +
    b(g, 'Continue with Google', next) + b(f, 'Continue with Facebook', next) +
    b('<span class="ic" style="width:22px;display:grid;place-items:center">' + ic('phone', 's') + '</span>', 'Continue with phone', next) +
    b('<span class="ic" style="width:22px;display:grid;place-items:center">' + ic('mail', 's') + '</span>', 'Continue with email', next) +
    '<div style="flex:1"></div><p class="tiny c-m" style="text-align:center;margin-top:26px">By continuing you agree to the Terms and Privacy Policy.<br>Villaige is for entertainment.</p></div>';
};
SCR.otp = function () {
  return topBar('') + '<div class="pad"><h1 class="ttl-big">Enter the code</h1><p class="c-m mt">We sent a 6-digit code to <b style="color:var(--text)">+92 300 1234567</b></p>' +
    '<div class="otp mt2" id="otp">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<div class="' + (i === 0 ? 'cur' : '') + '"></div>'; }).join('') + '</div>' +
    '<p class="small c-m" style="text-align:center;margin-top:18px">Resend code in <b>0:24</b></p>' +
    '<button class="btn mt2" id="vbtn" disabled ' + on(function () { go('setup'); }) + '>Verify</button></div>';
};
AFT.otp = function () {
  var code = '482193', i = 0, boxes = APP.querySelectorAll('#otp div');
  TIMERS.push(setInterval(function () {
    if (i >= 6) { APP.querySelector('#vbtn').disabled = false; return; }
    boxes[i].textContent = code[i]; boxes[i].className = ''; if (boxes[i + 1]) boxes[i + 1].className = 'cur'; i++;
  }, 260));
};
SCR.setup = function () {
  return topBar('<span class="small c-m">Step 1 of 2</span>') + '<div class="pad"><h1 class="ttl-big">Set up your profile</h1><p class="c-m mt">This is how Villaigers will see you.</p>' +
    '<div style="display:flex;justify-content:center;margin:26px 0"><div style="position:relative">' + av('me', 110) + '<button class="ibtn" style="position:absolute;right:-4px;bottom:-4px;background:var(--primary);color:var(--on-primary)">' + ic('camera', 's') + '</button></div></div>' +
    '<div class="card flat"><label class="tiny c-m b">FULL NAME</label><input value="' + DB.me.name + '" style="display:block;width:100%;font-size:16px;font-weight:600;margin-top:4px"></div>' +
    '<div class="card flat mt"><label class="tiny c-m b">STATUS</label><div class="wrapchips mt">' + ['Building something new ⚖️', 'Text', 'Audio 🎙️', 'Video 🎬'].map(function (s, i) { return '<span class="chip ' + (i === 0 ? 'on' : '') + '">' + s + '</span>'; }).join('') + '</div></div>' +
    '<button class="btn mt2" ' + on(function () { go('idcard'); }) + '>Continue</button></div>';
};
SCR.idcard = function () {
  return topBar('<span class="small c-m">Step 2 of 2</span>') + '<div class="pad" style="text-align:center"><div style="font-size:44px">🎉</div><h1 class="ttl-big">You’re in, ' + DB.me.first + '!</h1><p class="c-m mt">This is your globally unique Villaige ID. Anyone can find and verify you with it.</p></div>' +
    idCard() +
    '<div class="pad mt2"><div class="row"><button class="btn ghost" ' + on(function () { toast('Saved to gallery'); }) + '>' + ic('image', 's') + ' Save</button><button class="btn ghost" ' + on(shareId) + '>' + ic('share', 's') + ' Share</button></div>' +
    '<button class="btn mt" ' + on(function () { ls('in', 1); reset('home'); toast('Welcome to Villaige 👋'); }) + '>Enter Villaige</button></div>';
};
function idCard() {
  return '<div class="idcard mx mt2"><div class="row" style="position:relative;z-index:1">' + av('me', 52) + '<div class="grow"><b class="head" style="font-size:17px">' + DB.me.name + '</b><div class="small" style="opacity:.7">' + DB.me.handle + '</div></div>' + mark(34) + '</div>' +
    '<div style="text-align:center;margin:20px 0 8px;position:relative;z-index:1"><div class="qrbox">' + qrSVG(48217730, 170) + '</div></div>' +
    '<div style="text-align:center;position:relative;z-index:1"><div class="tiny" style="opacity:.6;letter-spacing:.2em">VILLAIGE ID</div><div class="head" style="font-size:24px;font-weight:700;letter-spacing:.06em">' + DB.me.vid + '</div></div></div>';
}
function shareId() { try { if (window.Android) return Android.share('Find me on Villaige: ' + DB.me.vid); } catch (e) { } toast('Share sheet opened'); }

/* ================= HOME ================= */
/* Home shortcuts (scans moved to the big Scan button in the bottom bar) */
function quickTiles() {
  var unread = DB.chats.reduce(function (s, c) { return s + c.unread; }, 0), w = walletLine();
  var T = [['wallet', 'wallet', 'Wallet', w, 'var(--sky-soft)', 'var(--blue)', 0], ['needs', 'swap', 'Needs', DB.needs.length + ' nearby', 'var(--amber-soft)', '#B26B00', 0],
    ['pages', 'news', 'Pages', DB.pages.length + ' pages', 'var(--green-soft)', 'var(--green)', 0], ['letters', 'msg', 'Letters', unread ? unread + ' new' : 'All read', 'var(--chip)', 'var(--text)', unread]];
  return '<div class="scans">' + T.map(function (t) {
    return '<button class="sc tap" ' + on(function () { go(t[0]); }) + '><span class="ic" style="background:' + t[4] + ';color:' + t[5] + '">' + ic(t[1]) + (t[6] ? '<i class="nbad">' + t[6] + '</i>' : '') + '</span>' + t[2] + '</button>';
  }).join('') + '</div>';
}
function greetCard() {
  if (ST.greetOff) return '';
  var h = new Date().getHours(), e = h < 12 ? '☀️' : h < 17 ? '🌤️' : '🌙';
  return '<div class="card greet mx" style="margin-bottom:14px"><div class="ge">' + e + '</div><div class="grow"><b class="head">' + greeting() + ', ' + DB.me.first + '</b>' +
    '<div class="small c-m" style="margin-top:2px">🌦️ Light rain after 4 pm — you may need an umbrella today.</div></div>' +
    '<button class="ibtn flat" style="width:32px;height:32px" aria-label="Dismiss" ' + on(function () { ST.greetOff = 1; refresh(); }) + '>' + ic('x', 'xs') + '</button></div>';
}
SCR.home = function () {
  var f = ST.filter, ceo = U(DB.hof[0]);
  var posts = DB.posts.filter(function (p) { return f === 'All' || (f === 'Tribe' && p.uid && !p.page) || (f === 'Pages' && p.page) || (f === 'Masked' && p.masked); });
  var unread = DB.notifs.filter(function (n) { return n.unread; }).length;
  var feed = f === 'Needs' ? '<div class="mx col" style="gap:12px">' + DB.needs.map(needCard).join('') + '</div><div style="text-align:center;margin-top:14px"><button class="link" ' + on(function () { go('needs'); }) + '>Open all needs ' + ic('right', 'xs') + '</button></div>'
    : (f === 'All' ? greetCard() : '') + (posts.length ? posts.map(postCard).join('') : emptyState('🌱', 'Nothing here yet.'));
  return '<div class="wash hwash"><div class="top"><div class="grow">' + logo(108) + '</div>' +
    '<button class="ibtn" ' + on(function () { go('notifs'); }) + ' aria-label="Notifications">' + ic('bell') + (unread ? '<span class="dot"></span>' : '') + '</button>' +
    '<div class="tap" ' + on(function () { go('me'); }) + '>' + av('me', 44) + '</div></div>' +
    '<div style="margin-top:6px">' + quickTiles() + '</div></div>' +
    '<div class="card mx row tap hof" style="margin-top:14px" ' + on(function () { go('hof'); }) + '><div style="position:relative">' + av(DB.hof[0], 46) + '<span class="crn">👑</span></div><div class="grow"><b>Hall of Fame</b><div class="small c-m ell">' + ceo.name + ' is Honorary CEO</div></div><span class="pill sky">You #' + rankOf('me') + '</span>' + ic('right', 's c-m') + '</div>' +
    '<div class="mx" style="margin:18px 16px 14px">' + tabs(['All', 'Tribe', 'Pages', 'Needs', 'Masked'], f, function (v) { ST.filter = v; refresh(); }) + '</div>' + feed;
};

function needCard(b) {
  var u = U(b.uid);
  return '<div class="card"><div class="row">' + av(b.uid, 40) + '<div class="grow"><b class="small">' + u.name + '</b><div class="tiny c-m">' + b.w + ' · ' + b.dist + '</div></div>' + (b.reward === 'app' ? '<span class="pill green">💛 Appreciation</span>' : '<span class="pill amber">💵 ' + b.amt + '</span>') + '</div>' +
    '<div class="head" style="font-size:17px;font-weight:600;margin-top:12px">' + esc(b.need) + '</div><div class="small c-m row" style="gap:4px;margin-top:4px">' + ic('pin', 'xs') + ' ' + b.where + '</div>' +
    (b.uid === 'me' ? '<div class="pill sky mt">Your need · waiting for helpers</div>' : '<div class="row mt"><button class="btn sm ghost" style="flex:1" ' + on(function () { go('chat', { id: b.uid }); }) + '>Message</button><button class="btn sm" style="flex:1" ' + on(function () { confirmSheet('Help ' + first(b.uid) + '?', first(b.uid) + ' will be told you can bring “' + esc(b.need) + '”. ' + (b.reward === 'app' ? 'Their Appreciation adds to your Score.' : 'You’ll receive ' + b.amt + ' on delivery.'), 'Yes, I can help', function () { toast('🎉 ' + first(b.uid) + ' was notified'); }); }) + '>I can help</button></div>') + '</div>';
}

function postHead(p) {
  if (p.masked) return '<div class="meta"><div class="av" style="width:44px;height:44px;background:var(--ink);color:var(--bg)">' + ic('eyeoff', 's') + '</div><div class="grow"><div class="name">Masked</div><div class="tiny c-m">Someone in your Tribe · ' + p.time + '</div></div>' + moreBtn(p) + '</div>';
  var u = U(p.uid);
  var tag = p.page ? '<span class="pill sky">' + ic('news', 'xs') + ' ' + p.page + '</span>' : u.role ? '<span class="pill">' + u.role + '</span>' : p.uid === 'me' ? '<span class="pill sky">You</span>' : '';
  return '<div class="meta"><div class="tap" ' + on(function () { openPerson(p.uid); }) + '>' + av(p.uid, 44, { online: 1 }) + '</div><div class="grow"><div class="row" style="gap:8px"><span class="name ell">' + u.name + '</span>' + tag + '</div><div class="tiny c-m">' + p.time + ' · Everyone</div></div>' + moreBtn(p) + '</div>';
}
function moreBtn(p) { return '<button class="ibtn flat" style="width:36px;height:36px" aria-label="More" ' + on(function () { postMenu(p); }) + '>' + ic('more', 's') + '</button>'; }
/* situations read as one sentence: "Ali Cheema is feeling happy and drinking coffee with Usman Tariq at Gloria Jeans, DHA." */
function situLine(s, uid) {
  var who = uid === 'me' ? 'You' : U(uid).name, be = uid === 'me' ? ' are ' : ' is ';
  var parts = [s.mood ? 'feeling ' + s.mood[1].toLowerCase() + ' ' + s.mood[0] : '', s.act ? s.act[1].toLowerCase() + ' ' + s.act[0] : ''].filter(Boolean).join(' and ');
  var w = s.tag ? (parts ? ' with ' : 'with ') + '<b>' + U(s.tag).name + '</b>' : '';
  var at = s.place ? (parts || w ? ' at ' : 'at ') + '<b>' + s.place + '</b>' : '';
  return '<div class="txt situ-s"><b>' + who + '</b>' + be + parts + w + at + '.</div>';
}
var SIGN = { r: 'Red', o: 'Orange', g: 'Green' };
function subCounts(p, c) {
  p.ss = p.ss || {};
  if (!p.ss[c]) { var n = p.s[c] - (p.my === c ? 1 : 0), h = hashN((p.id || '') + c), a = Math.round(n * (.35 + (h % 30) / 100)), b = Math.round((n - a) * (.4 + (h % 20) / 100)); p.ss[c] = [a, b, n - a - b]; if (p.my === c) p.ss[c][Math.max(0, DB.subs[c].indexOf(p.mysub))]++; }
  return p.ss[c];
}
function subRows(p, c, hi) {
  var cnt = subCounts(p, c), t = cnt[0] + cnt[1] + cnt[2] || 1;
  return DB.subs[c].map(function (x, i) { return '<div class="sbr"><div class="row" style="justify-content:space-between"><span>' + x + (hi === x ? ' <b class="tiny c-b">· you</b>' : '') + '</span><b>' + cnt[i] + '</b></div><div class="sbt"><i class="' + c + '" style="width:' + (cnt[i] / t * 100) + '%"></i></div></div>'; }).join('');
}
function sigBreakdown(p, first) {
  var order = ['r', 'o', 'g'].sort(function (a, b) { return (b === first) - (a === first); });
  sheet('<h3>Signals on your post</h3><p class="small c-m" style="margin:4px 0 14px">How many Villaigers picked each option.</p>' + order.map(function (c) {
    return '<div class="sbk"><div class="row" style="justify-content:space-between;margin-bottom:6px"><b class="row" style="gap:8px"><span class="sdot ' + c + '"></span>' + SIGN[c] + '</b><span class="small c-m">' + p.s[c] + ' signal' + sx(p.s[c]) + '</span></div>' + subRows(p, c) + '</div>';
  }).join(''));
}
function sigBtns(p) {
  return '<div class="sigs">' + ['r', 'o', 'g'].map(function (c) {
    var mine = p.my === c;
    return '<button class="sig ' + c + (mine ? ' mine' : '') + '" data-c="' + c + '" ' + on(function (e, el) { if (p.uid === 'me') return sigBreakdown(p, c); sigTap(p, c, el); }) + ' aria-label="' + { r: 'Red', o: 'Orange', g: 'Green' }[c] + ' signal"><span class="d"></span>' + p.s[c] + '</button>';
  }).join('') + '</div>';
}
function sharePost() { try { if (window.Android) return Android.share('See this on Villaige: https://villaige.app/p/' + Date.now().toString(36)); } catch (e) { } copyText('https://villaige.app/p/48217'); toast('Post link copied'); }
function postCard(p) {
  aiOpinion(p);
  var opn = p.op ? p.op.length : 0, ai = p.op && p.op[0] && p.op[0].ai ? p.op[0] : null;
  return '<div class="card post tap" ' + on(function () { go('post', { id: p.id }); }) + '>' + postHead(p) +
    (p.situ ? situLine(p.situ, p.uid) : '<div class="txt">' + esc(p.text) + '</div>') +
    (ai ? '<div class="aip">' + aiAv(22) + '<span><b>Forehint</b> ' + esc(ai.t) + '</span></div>' : '') +
    (p.img && !p.situ ? '<div class="media"><img src="' + p.img + '" loading="lazy" alt="" onerror="this.parentNode.classList.add(\'skel\');this.remove()"></div>' : '') +
    sigBtns(p) +
    '<div class="foot"><span>' + ic('msg', 'xs') + ' ' + opn + ' opinion' + sx(opn) + '</span><span>' + ic('eye', 'xs') + ' ' + p.seen + '</span>' + (p.uid === 'me' ? '<span class="grow tiny" style="text-align:right">Tap a signal for the breakdown</span>' : '') + '</div></div>';
}
function sigTap(p, c, el) {
  vib(15);
  if (p.my === c) { // withdraw
    var prev = { my: p.my, sub: p.mysub }, sc = subCounts(p, c), si = DB.subs[c].indexOf(p.mysub); p.s[c]--; if (si > -1 && sc[si] > 0) sc[si]--; p.my = null; p.mysub = null; refresh();
    toast('Signal withdrawn', function () { p.my = prev.my; p.mysub = prev.sub; p.s[c]++; if (si > -1) sc[si]++; refresh(); }); return;
  }
  var name = { r: 'Red', o: 'Orange', g: 'Green' }[c], col = { r: 'var(--red)', o: 'var(--amber)', g: 'var(--green)' }[c];
  var sel = null, cnt = subCounts(p, c);
  var s = sheet('<div class="row"><span class="sdot ' + c + '"></span><h3>' + name + ' signal</h3></div><p class="small c-m" style="margin:4px 0 16px" id="shd">Pick one, then see how others signalled.</p>' +
    '<div class="col" style="gap:10px" id="subs">' + DB.subs[c].map(function (x, i) { return '<button class="opt sopt" data-v="' + x + '" data-i="' + i + '"><i class="sfill ' + c + '"></i><span class="grow">' + x + '</span><b class="sc2"></b></button>'; }).join('') + '</div>' +
    '<div class="card flat mt" style="padding:12px 14px"><input id="opn" placeholder="Add an opinion (optional)" style="width:100%"></div>' +
    '<button class="btn mt2" id="sgo" disabled>Choose an option</button>');
  s.querySelectorAll('#subs button').forEach(function (b) { b.onclick = function () {
    sel = b.dataset.v; vib(6);
    var tot = cnt[0] + cnt[1] + cnt[2] + 1;
    s.querySelector('#subs').classList.add('rev'); s.querySelector('#shd').textContent = 'So far ' + tot + ' Villaiger' + sx(tot) + ' gave a ' + name + ' signal';
    s.querySelectorAll('#subs button').forEach(function (x) { var i = +x.dataset.i, n = cnt[i] + (x === b ? 1 : 0); x.classList.toggle('on', x === b); x.querySelector('.sc2').textContent = n; x.querySelector('.sfill').style.width = (n / tot * 100) + '%'; });
    var g = s.querySelector('#sgo'); g.disabled = false; g.textContent = 'Send ' + name + ' · ' + sel; }; });
  s.querySelector('#sgo').onclick = function () {
    if (p.my) { p.s[p.my]--; var oc = subCounts(p, p.my), oi = DB.subs[p.my].indexOf(p.mysub); if (oi > -1 && oc[oi] > 0) oc[oi]--; }
    p.my = c; p.mysub = sel; p.s[c]++; subCounts(p, c)[DB.subs[c].indexOf(sel)]++;
    var o = s.querySelector('#opn').value.trim(); if (o) p.op.push({ uid: 'me', t: o, w: 'now' });
    closeSheet(); vib(30); refresh();
    setTimeout(function () { var b = APP.querySelector('.sig.mine'); b && b.classList.add('pop'); }, 30);
    toast(name + ' signal sent · ' + sel); // API_TODO: POST /posts/:id/signal
  };
}
function menuList(items) {
  return '<div class="list" style="box-shadow:none">' + items.filter(Boolean).map(function (x) {
    return '<div class="li tap" ' + on(x[2]) + '><div class="ic" style="' + (x[3] ? 'color:var(--red);background:var(--red-soft)' : '') + '">' + ic(x[0], 's') + '</div><div class="grow"><b style="' + (x[3] ? 'color:var(--red)' : '') + '">' + x[1] + '</b>' + (x[4] ? '<div class="tiny c-m">' + x[4] + '</div>' : '') + '</div></div>';
  }).join('') + '</div>';
}
function postMenu(p) {
  sheet(menuList([
    ['share', 'Share post', function () { closeSheet(true); sharePost(); }],
    ['eyeoff', 'Don’t want to see this', function () { closeSheet(); DB.posts = DB.posts.filter(function (x) { return x !== p; }); refresh(); toast('Post hidden'); }],
    ['help', 'App feedback', function () { closeSheet(); go('contact'); }],
    ['flag', 'Report post', function () { closeSheet(); toast('Thanks — our team will review it'); }, 1]]));
}

/* ---------- post detail: the Villaige conclusion lives here ---------- */
SCR.post = function (p) {
  var post = DB.posts.filter(function (x) { return x.id === p.id; })[0], s = post.s, t = s.r + s.o + s.g || 1;
  var pct = function (c) { return Math.round(s[c] / t * 100); };
  aiOpinion(post);
  var tot = s.r + s.o + s.g, mine = post.uid === 'me';
  return topBar('Post') +
    '<div class="card mx post">' + postHead(post) + (post.situ ? situLine(post.situ, post.uid) : '<div class="txt" style="font-size:17px;margin:14px 2px 0">' + esc(post.text) + '</div>') +
    (post.img && !post.situ ? '<div class="media" style="margin:12px -4px 0;border-radius:18px;overflow:hidden;aspect-ratio:16/10"><img src="' + post.img + '" style="width:100%;height:100%;object-fit:cover" alt=""></div>' : '') + sigBtns(post) + '</div>' +
    '<div class="card mx mt vsays"><div class="row" style="justify-content:space-between"><b>Villaige says</b><span class="small c-m">' + tot + ' signal' + sx(tot) + ' · ' + post.seen + ' seen</span></div><div class="mt">' + bar3(s) + '</div>' +
    '<div class="vleg mt">' + ['r', 'o', 'g'].map(function (c) { return '<div' + (mine ? ' class="tap" ' + on(function () { sigBreakdown(post, c); }) : '') + '><span class="row small" style="gap:6px"><span class="sdot ' + c + '"></span>' + SIGN[c] + '</span><b>' + pct(c) + '%</b><span class="tiny c-m">' + s[c] + ' signal' + sx(s[c]) + '</span></div>'; }).join('') + '</div>' +
    (mine ? '<div class="divider"></div><p class="tiny c-m b">WHAT VILLAIGERS PICKED</p>' + ['r', 'o', 'g'].map(function (c) { return '<div class="mt"><div class="row small b" style="gap:6px;margin-bottom:4px"><span class="sdot ' + c + '"></span>' + SIGN[c] + '</div>' + subRows(post, c) + '</div>'; }).join('')
      : post.my ? '<div class="divider"></div><div class="row small b" style="gap:6px;margin-bottom:4px"><span class="sdot ' + post.my + '"></span>' + SIGN[post.my] + ' so far</div>' + subRows(post, post.my, post.mysub) : '') + '</div>' +
    '<div class="sec"><h3>Opinions</h3><span class="small c-m">' + post.op.length + '</span></div>' +
    '<div class="mx col" style="gap:10px">' + (post.op.length ? post.op.map(function (o) {
      if (o.ai) return '<div class="row" style="align-items:flex-start">' + aiAv(38) + '<div class="card aic" style="flex:1;padding:12px 14px;border-radius:18px;border-top-left-radius:6px"><div class="row" style="justify-content:space-between"><b class="small row" style="gap:6px">Forehint <span class="pill sky" style="height:18px;font-size:10px">AI</span></b><span class="tiny c-m">' + o.w + '</span></div><div class="small" style="margin-top:3px">' + esc(o.t) + '</div></div></div>';
      return '<div class="row" style="align-items:flex-start">' + av(o.uid, 38) + '<div class="card" style="flex:1;padding:12px 14px;border-radius:18px;border-top-left-radius:6px"><div class="row" style="justify-content:space-between"><b class="small">' + U(o.uid).name + '</b><span class="tiny c-m">' + o.w + '</span></div>' +
        (o.auto ? '<span class="pill ' + { r: 'red', o: 'amber', g: 'green' }[o.auto] + '" style="margin-top:6px">' + o.t + '</span>' : '<div class="small" style="margin-top:3px">' + esc(o.t) + '</div>') + '</div></div>';
    }).join('') : '<div class="card flat small c-m" style="text-align:center">No opinions yet — be the first.</div>') + '</div>' +
    '<div class="cbar" style="position:sticky;bottom:0;margin-top:18px">' + av('me', 36) + '<div class="in"><input id="opi" placeholder="Write an opinion…"></div><button class="send" id="opsend" aria-label="Send">' + ic('send', 's') + '</button></div>';
};
AFT.post = function (p) {
  var i = APP.querySelector('#opi'), b = APP.querySelector('#opsend');
  i.oninput = function () { b.classList.toggle('on', !!i.value.trim()); };
  b.onclick = function () { if (!i.value.trim()) return; DB.posts.filter(function (x) { return x.id === p.id; })[0].op.push({ uid: 'me', t: i.value.trim(), w: 'now' }); vib(10); refresh(); };
};

/* ================= CREATE ================= */
function createSheet() {
  vib(10);
  var o = [['ask', 'msg', 'Ask your Tribe', 'Get Red, Orange & Green signals', 'var(--sky-soft)', 'var(--blue)'], ['situation', 'smile', 'Situation', 'Share without typing', 'var(--green-soft)', 'var(--green)'],
    ['setStatus', 'heart', 'Set status', 'Mood, audio or video', 'var(--red-soft)', 'var(--red)'], ['needs', 'swap', 'Create need', 'Ask nearby Villaigers for help', 'var(--amber-soft)', '#B26B00'],
    ['quote', 'quote', 'Quote', 'Express a thought', 'var(--chip)', 'var(--text)'], ['letter', 'mail', 'Write a letter', 'Message someone with a mood tag', 'var(--sky-soft)', 'var(--blue)']];
  sheet('<h3>Create</h3><p class="small c-m" style="margin:2px 0 14px">What would you like to share?</p><div class="cgrid">' + o.map(function (x) {
    return '<button class="cg tap" ' + on(function () { closeSheet(true); if (x[0] === 'letter') return letterPicker(); go(x[0], x[0] === 'needs' ? { post: 1 } : { step: 0 }); }) + '><span class="ic" style="background:' + x[4] + ';color:' + x[5] + '">' + ic(x[1], 's') + '</span><b>' + x[2] + '</b><span class="tiny c-m">' + x[3] + '</span></button>';
  }).join('') + '</div>');
}
function letterPicker() {
  var s = sheet('<h3>Write a letter</h3><p class="small c-m" style="margin:2px 0 12px">Choose who it’s for.</p><div class="card flat row" style="padding:10px 14px">' + ic('search', 's c-m') + '<input id="lq" placeholder="Search your Tribe" style="flex:1"></div>' +
    '<div class="list mt" style="box-shadow:none;border:1px solid var(--line)" id="ll">' + TRIBE().map(function (k) { return '<div class="li tap" data-n="' + U(k).name.toLowerCase() + '" ' + on(function () { closeSheet(true); go('chat', { id: k }); }) + '>' + av(k, 42, { mood: 1 }) + '<div class="grow"><b class="small">' + U(k).name + '</b><div class="tiny c-m">' + U(k).role + '</div></div>' + ic('right', 's chev') + '</div>'; }).join('') + '</div>');
  s.querySelector('#lq').oninput = function () { var v = this.value.toLowerCase(); s.querySelectorAll('#ll .li').forEach(function (r) { r.style.display = r.dataset.n.indexOf(v) > -1 ? '' : 'none'; }); };
}
SCR.ask = function (p) {
  var aud = p.aud || 'Tribe';
  return '<div class="top"><button class="ibtn" aria-label="Close" ' + on(back) + '>' + ic('x') + '</button><div class="ttl">Ask your Tribe</div><button class="btn xs" id="postb" disabled ' + on(doPost) + '>Post</button></div>' +
    '<div class="card mx" style="min-height:300px;display:flex;flex-direction:column"><div class="row">' + av('me', 46) + '<div><b>' + DB.me.name + '</b><div><button class="pill sky tap" style="margin-top:3px" ' + on(audSheet) + '>' + ic(aud === 'Masked' ? 'eyeoff' : 'users', 'xs') + ' ' + aud + ' ' + ic('down', 'xs') + '</button></div></div></div>' +
    '<textarea class="big mt" id="q" placeholder="What do you want to ask your Tribe?"></textarea>' +
    (p.voice ? '<div class="card flat row" style="margin-top:auto"><button class="ibtn" style="background:var(--blue);color:#fff;box-shadow:none">' + ic('play', 's') + '</button><div class="grow" style="height:30px;background:repeating-linear-gradient(90deg,var(--muted2) 0 3px,transparent 3px 7px);border-radius:4px"></div><b class="small">0:12</b></div>' : '') +
    (p.photo ? '<div class="media" style="border-radius:18px;overflow:hidden;aspect-ratio:16/10;margin-top:auto"><img src="' + IMG(1060) + '" style="width:100%;height:100%;object-fit:cover" alt=""></div>' : '') + '</div>' +
    '<div class="sec"><h3 class="small">Need ideas?</h3></div><div class="chips">' + ['Should I switch jobs?', 'Is this outfit okay?', 'Weekend trip to Hunza?', 'Should I buy a car now?'].map(function (s) { return '<button class="chip" ' + on(function () { var q = APP.querySelector('#q'); q.value = s; q.oninput(); }) + '>' + s + '</button>'; }).join('') + '</div>' +
    '<div class="row mx mt2"><div class="row card" style="padding:8px;border-radius:24px;gap:6px">' +
    [['image', 'photo', 'Photo'], ['mic', 'voice', 'Voice'], ['eyeoff', 'mask', 'Mask']].map(function (b) { return '<button class="ibtn flat" aria-label="' + b[2] + '" ' + on(function () { if (b[1] === 'mask') { cur().p.aud = 'Masked'; refresh(); toast('Post will be Masked'); } else { cur().p[b[1]] = 1; refresh(); } }) + '>' + ic(b[0], 's') + '</button>'; }).join('') + '</div></div>';
};
AFT.ask = function () { var q = APP.querySelector('#q'), b = APP.querySelector('#postb'); q.oninput = function () { b.disabled = !q.value.trim(); }; setTimeout(function () { q.focus(); }, 300); };
function audSheet() {
  var o = [['globe', 'Everyone', 'All Villaigers can see and signal'], ['users', 'Tribe', 'Only your ' + DB.tribeCount + ' Tribe members'], ['grid', 'Group', 'Family, Secret Keepers…'], ['eyeoff', 'Masked', 'Hide your name on this post']];
  sheet('<h3>Who can see this?</h3><div class="col mt" style="gap:8px">' + o.map(function (x) { var sel = (cur().p.aud || 'Tribe') === x[1]; return '<button class="opt row ' + (sel ? 'on' : '') + '" ' + on(function () { cur().p.aud = x[1]; closeSheet(true); refresh(); }) + '><span class="oi">' + ic(x[0], 's') + '</span><span class="grow" style="text-align:left"><b>' + x[1] + '</b><span class="tiny c-m" style="display:block">' + x[2] + '</span></span>' + (sel ? ic('check', 's') : '') + '</button>'; }).join('') + '</div>');
}
function doPost() {
  var q = APP.querySelector('#q').value.trim(), p = cur().p;
  DB.posts.unshift({ id: 'n' + Date.now(), uid: p.aud === 'Masked' ? null : 'me', masked: p.aud === 'Masked', time: 'Just now', text: q, img: p.photo ? IMG(1060) : null, s: { r: 0, o: 0, g: 0 }, my: null, seen: 0, op: [] });
  ST.filter = 'All'; reset('home'); toast('Posted · signals incoming'); // API_TODO: POST /posts
}

/* ---------- Situation (no typing) ---------- */
SCR.situation = function (p) {
  var st = p.step || 0, sel = p.sel || (p.sel = {}), names = ['Mood', 'Activity', 'With', 'Place'], keys = ['mood', 'act', 'tag', 'place'];
  var tog = function (key, v) { return on(function () { sel[key] = sel[key] === v ? null : v; vib(6); refresh(); }); };
  var body;
  if (st === 0) body = '<div class="egrid">' + DB.moods.map(function (m) { return '<button class="eb ' + (sel.mood === m ? 'on' : '') + '" ' + tog('mood', m) + '><span class="e">' + m[0] + '</span>' + m[1] + '</button>'; }).join('') + '</div>';
  if (st === 1) body = '<div class="egrid">' + DB.acts.map(function (m) { return '<button class="eb ' + (sel.act === m ? 'on' : '') + '" ' + tog('act', m) + '><span class="e">' + m[0] + '</span><span class="ell" style="max-width:100%">' + m[1] + '</span></button>'; }).join('') + '</div>';
  if (st === 2) body = '<div class="egrid">' + TRIBE().map(function (k) { return '<button class="eb ' + (sel.tag === k ? 'on' : '') + '" ' + tog('tag', k) + '>' + av(k, 44) + '<span class="ell" style="max-width:100%">' + first(k) + '</span></button>'; }).join('') + '</div>';
  if (st === 3) body = '<div class="list">' + DB.places.map(function (pl, i) { return '<div class="li tap" ' + tog('place', pl) + '><div class="ic">' + ic('pin', 's') + '</div><div class="grow"><b class="small">' + pl + '</b><div class="tiny c-m">' + (0.2 + i * .6).toFixed(1) + ' km away</div></div>' + (sel.place === pl ? ic('check', 's c-b') : '') + '</div>'; }).join('') + '</div>';
  var any = sel.mood || sel.act || sel.tag || sel.place;
  var share = function () {
    if (!useFeature('situation', 'You shared a situation')) return;
    DB.posts.unshift({ id: 's' + Date.now(), uid: 'me', time: 'Just now', situ: { mood: sel.mood, act: sel.act, tag: sel.tag, place: sel.place }, s: { r: 0, o: 0, g: 0 }, my: null, seen: 0, op: [] });
    ST.filter = 'All'; reset('home'); toast('Situation shared · Forehint added a thought');
  };
  var prev = any ? situLine(sel, 'me').replace('class="txt situ-s"', 'class="small"') : '<span class="c-m small">Pick any mix: mood, activity, who or where. Nothing is required.</span>';
  return topBar('Situation', '<span class="small c-m">' + (st + 1) + ' of 4</span>') +
    '<div class="mx">' + tabs(names.map(function (n, i) { return [i, (sel[keys[i]] ? '✓ ' : '') + n]; }), st, function (v) { cur().p.step = v; refresh(); }) + '</div>' +
    '<div class="pad mt2"><h2 style="font-size:20px;margin-bottom:4px">' + ['How are you feeling?', 'What are you doing?', 'Who are you with?', 'Where are you?'][st] + '</h2><p class="tiny c-m" style="margin-bottom:14px">Optional · tap again to unselect</p>' + body + '</div>' +
    '<div class="preview"><div class="card" style="padding:14px">' + prev + '<div class="row mt">' +
    (st < 3 ? (any ? '<button class="btn ghost" ' + on(share) + '>Share now</button>' : '') + '<button class="btn" ' + on(function () { cur().p.step = st + 1; render('fade'); APP.querySelector('.scr').scrollTop = 0; }) + '>Next</button>'
      : '<button class="btn" ' + (any ? '' : 'disabled') + ' ' + on(share) + '>Share situation</button>') + '</div></div></div>';
};

/* ---------- Set mood ---------- */
SCR.setMood = function (p) { return topBar('Set your mood') + moodBody(p); };
function moodBody(p) {
  var m = p.m || DB.moods[1], d = p.d || '1 h';
  return '<div style="display:flex;flex-direction:column;align-items:center;margin:6px 0 18px">' + cdRing(150, 1, '<div style="font-size:70px">' + m[0] + '</div>') + '<b class="head mt" style="font-size:20px">Feeling ' + m[1].toLowerCase() + '</b><span class="small c-m">for ' + d + '</span></div>' +
    '<div class="pad"><div class="egrid">' + DB.moods.map(function (x) { return '<button class="eb ' + (x[1] === m[1] ? 'on' : '') + '" ' + on(function () { cur().p.m = x; vib(6); refresh(); }) + '><span class="e">' + x[0] + '</span>' + x[1] + '</button>'; }).join('') + '</div>' +
    '<h3 class="mt2" style="font-size:15px;margin-bottom:10px">Duration</h3>' + tabs(['30 min', '1 h', '3 h', 'Today'], d, function (v) { cur().p.d = v; refresh(); }) +
    '<h3 class="mt2" style="font-size:15px;margin-bottom:10px">Who can see it</h3>' + tabs(['Everyone', 'Only me'], ST.mood.who, function (v) { ST.mood.who = v; refresh(); }) +
    '<button class="btn mt2" ' + on(function () { DB.me.mood = m[0]; DB.me.moodTxt = m[1]; DB.me.moodLeft = { '30 min': 30, '1 h': 60, '3 h': 120, 'Today': 120 }[d]; back(); toast('Mood set · ' + m[0] + ' ' + m[1]); }) + '>Set mood</button></div>';
}
SCR.quote = function (p) {
  var bgs = ['linear-gradient(135deg,#c1d7f4,#eef3fb)', 'linear-gradient(135deg,#212121,#3d424a)', 'linear-gradient(135deg,#FDECEC,#FEF4E2)', 'linear-gradient(135deg,#E7F6EC,#EAF1FB)'], b = p.b || 0;
  return '<div class="top"><button class="ibtn" aria-label="Close" ' + on(back) + '>' + ic('x') + '</button><div class="ttl">Quote</div><button class="btn xs" ' + on(function () { reset('home'); toast('Quote shared'); }) + '>Share</button></div>' +
    '<div class="mx" style="border-radius:28px;aspect-ratio:1;background:' + bgs[b] + ';display:grid;place-items:center;padding:30px;box-shadow:var(--shadow);color:' + (b === 1 ? '#fff' : '#1c1c1c') + '"><div style="text-align:center">' + ic('quote', 'l') + '<textarea class="big head" style="text-align:center;font-weight:600;font-size:22px;color:inherit;min-height:120px;margin-top:10px" placeholder="Type your thought…">Kindness is free. Sprinkle it everywhere.</textarea><div class="small" style="opacity:.7">— ' + DB.me.name + '</div></div></div>' +
    '<div class="row mx mt2" style="justify-content:center;gap:14px">' + bgs.map(function (g, i) { return '<button aria-label="Background ' + (i + 1) + '" style="width:44px;height:44px;border-radius:50%;background:' + g + ';box-shadow:' + (i === b ? '0 0 0 3px var(--bg),0 0 0 5px var(--blue)' : 'var(--shadow)') + '" ' + on(function () { cur().p.b = i; refresh(); }) + '></button>'; }).join('') + '</div>';
};

/* ================= TRIBE ================= */
var STATC = { ROCKSTAR: 'sky', WRESTLER: 'amber', HAPPY: 'green', SAD: 'red', PLAYER: 'green', EXPLORER: 'sky', CALM: '', TIRED: 'amber' };
var DIFFC = { VULNERABLE: 'red', PRO: 'green', AMATEUR: 'amber' };
function statPill(u) { return '<span class="pill stp ' + (STATC[u.stat] || '') + '">' + (u.stat || 'NEW') + '</span>'; }
function diffOf(u) { return u.diff || (u.gravity < 300 ? 'VULNERABLE' : u.gravity >= 850 ? 'PRO' : 'AMATEUR'); }
function statBox(u) {
  return '<div class="stb"><span class="pill ' + (STATC[u.stat] || '') + '">' + (u.stat || 'NEW') + '</span><span class="tiny c-m">' + (u.diff ? 'Difficulty <b class="' + DIFFC[u.diff] + '-t">' + u.diff + '</b>' : 'Gravity <b>' + u.gravity + '</b>') + '</span></div>';
}
function memberRow(k, right) {
  var u = U(k);
  return '<div class="li tap" ' + on(function () { memberSheet(k); }) + '>' + av(k, 50, { mood: 1, online: 1 }) +
    '<div class="grow"><div class="row" style="gap:6px"><b class="small ell">' + u.name + '</b>' + (u.created ? '<span class="pill" style="height:20px;font-size:10px">Created</span>' : '') + '</div><div class="tiny c-m ell">' + u.role + ' · ' + u.moodTxt + ' ' + u.mood + '</div></div>' + (right != null ? right : statPill(u)) + '</div>';
}
function capBar(c, max) {
  var p = Math.max(.02, c / max);
  return '<div class="cap heat"><i style="width:' + (p * 100) + '%;background-size:' + (100 / p) + '% 100%"></i></div>';
}
function groupMembers(g) { return TRIBE().filter(function (k) { return DB.users[k].group === g; }).concat((DB.cgroups[g] || []).filter(function (k) { return DB.users[k].tribe && DB.users[k].group !== g; })); }
SCR.tribe = function () {
  var seg = ST.tribeSeg, tr = TRIBE(), body = '';
  if (seg === 'All') {
    var act = tr.filter(function (k) { return DB.users[k].online; }).length;
    body = '<div class="row mx" style="justify-content:space-between;margin:4px 16px 10px"><b>' + DB.tribeCount + ' members</b><span class="small c-m row" style="gap:6px"><span class="ldot"></span>' + act + ' active</span></div>' +
      '<div class="list mx">' + tr.map(function (k) { return memberRow(k); }).join('') + '</div>' +
      '<p class="tiny c-m" style="text-align:center;margin-top:12px">Showing ' + tr.length + ' of ' + DB.tribeCount + ' · Tap someone to see more</p>';
  }
  if (seg === 'Groups') body = '<div class="mx col" style="gap:12px">' + DB.groups.concat(Object.keys(DB.cgroups)).map(function (g) {
    var m = groupMembers(g);
    return '<div class="card row tap" ' + on(function () { go('group', { g: g }); }) + '><div class="grow"><b class="head">' + g + '</b><div class="small c-m">' + m.length + ' member' + sx(m.length) + '</div></div><div class="row" style="gap:0">' + m.slice(0, 4).map(function (k, i) { return '<div style="margin-left:' + (i ? -12 : 0) + 'px;border:2px solid var(--surface);border-radius:50%">' + av(k, 34) + '</div>'; }).join('') + '</div>' + ic('right', 's c-m') + '</div>';
  }).join('') + '<button class="card flat tap row" style="justify-content:center;border-style:dashed;color:var(--muted);width:100%" ' + on(newGroupSheet) + '>' + ic('plus', 's') + ' New group</button></div>';
  if (seg === 'Requests') body = DB.requests.length ? '<div class="mx col" style="gap:12px">' + DB.requests.map(function (k) {
    var u = DB.users[k];
    return '<div class="card"><div class="row"><div class="tap" ' + on(function () { openPerson(k); }) + '>' + av(k, 52) + '</div><div class="grow"><b>' + u.name + '</b><div class="small c-m">' + u.prof + ' · ' + (u.dist ? u.dist + ' m away' : u.city) + '</div></div></div>' +
      '<div class="row mt"><button class="btn sm ghost" style="flex:1" ' + on(function () { DB.requests = DB.requests.filter(function (x) { return x !== k; }); refresh(); toast('Request declined'); }) + '>Decline</button><button class="btn sm" style="flex:1" ' + on(function () { addToTribe(k); }) + '>Accept</button></div></div>';
  }).join('') + '</div>' : emptyState('📭', 'No pending requests.');
  if (seg === 'Track') {
    var tk = tr.filter(function (k) { return DB.users[k].track; }), pos = [[24, 30], [66, 24], [44, 58], [78, 66], [22, 76]];
    var cnt = Object.keys(ST.trackMe).filter(function (k) { return ST.trackMe[k]; }).length;
    body = '<div class="map mx" style="height:300px">' + mapBG() + tk.map(function (k, i) {
      return '<div class="pin tap" style="left:' + pos[i % 5][0] + '%;top:' + pos[i % 5][1] + '%" ' + on(function () { memberSheet(k); }) + '><div class="pinav">' + av(k, 38, { mood: 1 }) + '</div><span class="plb">' + first(k) + '</span></div>';
    }).join('') + '<div class="pill sky" style="position:absolute;left:12px;top:12px">' + ic('shield', 'xs') + ' ' + tk.length + ' share their location with you</div></div>' +
      '<div class="list mx mt">' + tk.map(function (k, i) { var u = U(k); return '<div class="li tap" ' + on(function () { memberSheet(k); }) + '>' + av(k, 44) + '<div class="grow"><b class="small">' + u.name + '</b><div class="tiny c-m">' + ic('pin', 'xs').replace('class="i', 'style="width:11px;height:11px;vertical-align:-1px" class="i') + ' ' + u.loc + ' · ' + [2, 5, 1, 9, 4][i % 5] + ' min ago</div></div><span class="pill green">Live</span></div>'; }).join('') + '</div>' +
      '<div class="card mx mt row tap" ' + on(trackMeSheet) + '><div class="ic" style="width:46px;height:46px;border-radius:15px;background:var(--sky-soft);color:var(--blue);display:grid;place-items:center">' + ic('route', 's') + '</div><div class="grow"><b>TrackMe</b><div class="small c-m">' + cnt + ' ' + (cnt === 1 ? 'person' : 'people') + ' can see where you are</div></div>' + ic('right', 's c-m') + '</div>' +
      '<p class="tiny c-m mx" style="text-align:center;margin-top:10px">A safety feature. People appear here only if they allow you to track them.</p>';
  }
  var c = DB.tribeCount, left = DB.tribeMax - c;
  return '<div class="wash"><div class="top"><div class="grow"><div class="ttl-big">Tribe</div><div class="sub">Your closest people</div></div>' +
    '<button class="ibtn" aria-label="Search" ' + on(function () { go('search'); }) + '>' + ic('search') + '</button><button class="ibtn" aria-label="Grow your Tribe" ' + on(inviteSheet) + '>' + ic('userplus') + '</button></div>' +
    '<div class="card mx"><div class="row" style="justify-content:space-between"><div><span class="head" style="font-size:28px;font-weight:700">' + c + '</span><span class="c-m"> / ' + DB.tribeMax + ' members</span></div><span class="pill ' + (left > 10 ? 'green' : left > 0 ? 'amber' : 'red') + '">' + (left ? left + ' spot' + sx(left) + ' left' : 'Tribe full') + '</span></div>' +
    '<div class="mt">' + capBar(c, DB.tribeMax) + '</div><div class="tiny c-m mt">When your Tribe is full, remove someone to add a new member.</div></div></div>' +
    '<div class="mx mt2">' + tabs([['All', 'All'], ['Groups', 'Groups'], ['Requests', 'Requests' + (DB.requests.length ? ' · ' + DB.requests.length : '')], ['Track', 'Track']], seg, function (v) { ST.tribeSeg = v; refresh(); }) + '</div>' +
    '<div class="mt">' + body + '</div>';
};
/* bottom sheet for a Tribe member (replaces the old flip cards) */
function memberSheet(k) {
  var u = U(k);
  sheet('<div class="msh"><div class="cv" style="background-image:url(' + u.cover + ')"></div><div class="mav">' + av(k, 92, { mood: 1 }) + '</div></div>' +
    '<div class="row" style="gap:8px;margin-top:8px"><h2 style="font-size:23px">' + u.name + '</h2>' + (u.verified ? '<span class="c-b">' + ic('badge', 's') + '</span>' : '') + (u.created ? '<span class="pill">Created</span>' : '') + '</div>' +
    '<div class="row small c-m" style="gap:8px;margin-top:4px;flex-wrap:wrap"><span class="pill sky">' + u.role + ' · ' + u.group + '</span><span>' + u.prof + ' · ' + u.city + '</span></div>' +
    '<p class="small" style="margin-top:10px">' + u.mood + ' Feeling ' + u.moodTxt.toLowerCase() + (u.status ? ' · “' + esc(u.status) + '”' : '') + '</p>' +
    sgd(u) +
    (u.created ? '<div class="card flat mt row" style="padding:12px"><span class="c-m">' + ic('info', 's') + '</span><div class="small grow">Created by you · not on Villaige yet.</div><button class="btn xs" ' + on(function () { toast('Invite sent to ' + (u.phone || 'their phone')); }) + '>Invite</button></div>' : '') +
    '<button class="btn mt2" ' + on(function () { closeSheet(true); openPerson(k); }) + '>View profile</button>' +
    '<div class="row mt"><button class="btn ghost" ' + on(function () { closeSheet(true); go('chat', { id: k }); }) + '>' + ic('msg', 's') + ' Message</button><button class="btn ghost" ' + on(function () { closeSheet(true); openCompare(k); }) + '>' + ic('compare', 's') + ' Compare</button></div>', { cls: 'media' });
}
/* the same three facts sit above "View profile" on every Villaiger sheet */
function sgd(u, rk) {
  var d = diffOf(u);
  return '<div class="kv3 mt"><div><span>Status</span><b class="' + (STATC[u.stat] || '') + '-t">' + (u.stat || 'NEW') + '</b></div><div>' + (rk ? '<span>Rank</span><b>#' + rankOf(rk) + '</b>' : '<span>Gravity</span><b>' + u.gravity + '</b>') + '</div><div><span>Difficulty</span><b class="' + DIFFC[d] + '-t">' + d + '</b></div></div>';
}
function trackMeSheet() {
  var s = sheet('<h3>TrackMe</h3><p class="small c-m" style="margin:4px 0 14px">Choose who in your Tribe can see your live location — like your father, mother or a close friend. You can turn it off anytime.</p>' +
    '<div class="list" style="box-shadow:none;border:1px solid var(--line)">' + TRIBE().filter(function (k) { return !DB.users[k].created; }).map(function (k) {
      return '<div class="li">' + av(k, 42) + '<div class="grow"><b class="small">' + U(k).name + '</b><div class="tiny c-m">' + U(k).role + '</div></div><button class="tog ' + (ST.trackMe[k] ? 'on' : '') + '" aria-label="Allow ' + first(k) + '" data-k="' + k + '"></button></div>';
    }).join('') + '</div><button class="btn mt2" ' + on(function () { closeSheet(); refresh(); }) + '>Done</button>');
  s.querySelectorAll('.tog').forEach(function (t) { t.onclick = function () { var k = t.dataset.k; ST.trackMe[k] = !ST.trackMe[k]; t.classList.toggle('on', !!ST.trackMe[k]); vib(8); toast(ST.trackMe[k] ? first(k) + ' can now track you' : first(k) + ' can no longer track you'); }; });
}
SCR.group = function (p) {
  var g = p.g, m = groupMembers(g);
  return topBar(g, '<button class="ibtn" aria-label="Add members" ' + on(function () { newGroupSheet(g); }) + '>' + ic('userplus', 's') + '</button>') +
    '<p class="small c-m pad" style="margin-bottom:12px">' + m.length + ' member' + sx(m.length) + ' · only you can see this group</p>' +
    (m.length ? '<div class="list mx">' + m.map(function (k) { return memberRow(k); }).join('') + '</div>' : emptyState('👥', 'No one here yet.', 'Add members', function () { newGroupSheet(g); }));
};
function newGroupSheet(existing) {
  var picked = {}; (existing ? groupMembers(existing) : []).forEach(function (k) { picked[k] = 1; });
  var s = sheet('<h3>' + (existing ? 'Add to ' + existing : 'New group') + '</h3>' +
    (existing ? '' : '<div class="card flat mt" style="padding:12px 14px"><label class="tiny c-m b">GROUP NAME</label><input id="gn" placeholder="e.g. Office lunch" style="display:block;width:100%;font-size:16px;margin-top:4px"></div>') +
    '<p class="tiny c-m b mt2">MEMBERS</p><div class="egrid mt" id="gp">' + TRIBE().map(function (k) { return '<button class="eb ' + (picked[k] ? 'on' : '') + '" data-k="' + k + '">' + av(k, 42) + '<span class="ell" style="max-width:100%">' + first(k) + '</span></button>'; }).join('') + '</div>' +
    '<button class="btn mt2" id="gg">' + (existing ? 'Save' : 'Create group') + '</button>');
  s.querySelectorAll('#gp button').forEach(function (b) { b.onclick = function () { var k = b.dataset.k; picked[k] = !picked[k]; b.classList.toggle('on', !!picked[k]); vib(6); }; });
  s.querySelector('#gg').onclick = function () {
    var ids = Object.keys(picked).filter(function (k) { return picked[k]; });
    var name = existing || (s.querySelector('#gn').value.trim() || 'My group');
    if (existing && DB.groups.indexOf(existing) > -1) { ids.forEach(function (k) { if (DB.users[k].group !== existing) (DB.cgroups[existing] = DB.cgroups[existing] || []).push(k); }); }
    else DB.cgroups[name] = ids;
    closeSheet(true); if (existing) refresh(); else { ST.tribeSeg = 'Groups'; refresh(); } toast(existing ? 'Group updated' : 'Group “' + name + '” created');
  };
}
function inviteSheet() {
  sheet('<h3>Grow your Tribe</h3><p class="small c-m" style="margin:4px 0 14px">' + (DB.tribeMax - DB.tribeCount) + ' spots left of ' + DB.tribeMax + '</p><div class="col" style="gap:10px">' +
    [['users', 'Invite contacts', 'Send your invite link', inviteLink], ['search', 'Find by name or Villaige ID', 'Search the global Villaige', function () { go('search'); }],
     ['qr', 'Scan QR code', 'They get a request to accept', function () { go('qrscan'); }], ['userplus', 'Create a contact', 'For someone not on Villaige yet', function () { go('createContact'); }]].map(function (x) {
      return '<button class="opt row" ' + on(function () { closeSheet(true); x[3](); }) + '><span class="oi">' + ic(x[0], 's') + '</span><span class="grow" style="text-align:left"><b>' + x[1] + '</b><span class="tiny c-m" style="display:block">' + x[2] + '</span></span>' + ic('right', 's c-m') + '</button>';
    }).join('') + '</div>');
}
function inviteLink() {
  var link = 'https://villaige.app/join/umer-7730';
  sheet('<h3>Invite to your Tribe</h3><p class="small c-m" style="margin:4px 0 14px">Anyone with this link can join Villaige and send you a Tribe request.</p>' +
    '<div class="linkbox"><span class="ell grow">' + link + '</span><button class="btn xs" ' + on(function () { copyText(link); vib(20); toast('Invite link copied — paste it anywhere'); }) + '>' + ic('copy', 'xs') + ' Copy</button></div>' +
    '<button class="btn ghost mt" ' + on(function () { try { if (window.Android) return Android.share('Join my Tribe on Villaige: ' + link); } catch (e) { } copyText(link); toast('Link copied'); }) + '>' + ic('share', 's') + ' Share via…</button>' +
    '<p class="tiny c-m b mt2">FROM YOUR PHONEBOOK</p><div class="list mt" style="box-shadow:none;border:1px solid var(--line)">' + DB.phoneContacts.map(function (c) {
      return '<div class="li">' + av({ name: c[0] }, 40) + '<div class="grow"><b class="small">' + c[0] + '</b><div class="tiny c-m">' + c[1] + '</div></div><button class="btn xs ghost" ' + on(function (e, el) { el.textContent = 'Sent ✓'; el.disabled = true; toast('Invite sent to ' + c[0]); }) + '>Invite</button></div>';
    }).join('') + '</div>');
}
SCR.createContact = function (p) {
  var f = p.f || (p.f = { role: 'Friend', group: 'Family' });
  return topBar('Create a contact') + '<div class="pad"><p class="small c-m">For someone who isn’t on Villaige yet — like a grandparent. They’ll show as <b>Created</b> in your Tribe until they join.</p>' +
    '<div style="display:flex;justify-content:center;margin:20px 0"><button class="ccam tap" aria-label="Add photo" ' + on(function () { toast('Photo added'); }) + '>' + ic('camera') + '<span class="tiny">Add photo</span></button></div>' +
    [['cn', 'FULL NAME', 'e.g. Shamim Begum'], ['cp', 'PHONE', '+92 3xx xxxxxxx'], ['cc', 'CITY', 'Lahore']].map(function (x) { return '<div class="card flat mt" style="padding:12px 14px"><label class="tiny c-m b">' + x[1] + '</label><input id="' + x[0] + '" placeholder="' + x[2] + '" style="display:block;width:100%;font-size:16px;margin-top:4px"></div>'; }).join('') +
    '<p class="tiny c-m b mt2">RELATION</p><div class="wrapchips mt">' + DB.roles.map(function (r) { return '<button class="chip ' + (f.role === r ? 'on' : '') + '" ' + on(function () { f.role = r; refresh(); }) + '>' + r + '</button>'; }).join('') + '</div>' +
    '<p class="tiny c-m b mt2">GROUP</p><div class="mt">' + tabs(DB.groups.slice(0, 3), f.group, function (v) { f.group = v; refresh(); }) + '</div>' +
    '<button class="btn mt2" ' + on(function () {
      var n = (APP.querySelector('#cn').value || '').trim(); if (!n) return toast('Add their name first');
      var k = 'c' + Date.now();
      DB.users[k] = { id: k, name: n, photo: null, cover: IMG(1059), role: f.role, group: f.group, prof: 'Not on Villaige', city: APP.querySelector('#cc').value || 'Lahore', mood: '🙂', moodTxt: 'Unknown', moodLeft: 0, gravity: 500, score: 0, stat: 'NEW', status: '', online: 0, tribe: 0, loc: 'Lahore', created: 1, phone: APP.querySelector('#cp').value };
      addToTribe(k, function () { ST.tribeSeg = 'All'; reset('tribe'); }, f.role, f.group);
    }) + '>Save contact</button><div style="height:20px"></div></div>';
};
/* add to Tribe: role → (if full) remove someone first */
function addToTribe(k, after, presetRole, presetGroup) {
  if (DB.tribeCount >= DB.tribeMax) return fullSheet(k, function () { addToTribe(k, after, presetRole, presetGroup); });
  var done = function (role, group) {
    var u = DB.users[k]; u.tribe = 1; u.role = role; u.group = group; u.loc = u.loc || u.city; u.status = u.status || 'New in my Tribe'; u.moodLeft = u.moodLeft || 60; u.roleChanges = 2; u.stat = u.stat || 'NEW';
    DB.tribeCount++; DB.requests = DB.requests.filter(function (x) { return x !== k; });
    vib(30); if (after) after(); else refresh(); toast(first(k) + ' joined your Tribe as ' + role); // API_TODO: POST /tribe
  };
  if (presetRole) return done(presetRole, presetGroup || 'Just Friends');
  var u0 = DB.users[k];
  if (DB.requests.indexOf(k) > -1 || u0.created) return roleSheet(k, done); // they asked you, or a contact you created
  if (ST.pending[k]) return requestSent(k);
  roleSheet(k, function (role, group) {
    ST.pending[k] = { role: role, group: group }; vib(30); requestSent(k); // API_TODO: POST /tribe/requests
    setTimeout(function () { // demo: they accept a few seconds later
      if (!ST.pending[k]) return; delete ST.pending[k];
      if (DB.tribeCount >= DB.tribeMax) return toast(first(k) + ' accepted, but your Tribe is full');
      var u = DB.users[k]; u.tribe = 1; u.role = role; u.group = group; u.loc = u.loc || u.city; u.status = u.status || 'New in my Tribe'; u.moodLeft = u.moodLeft || 60; u.roleChanges = 2; u.stat = u.stat || 'NEW'; DB.tribeCount++;
      DB.notifs.unshift({ k: 'join', uid: k, t: 'joined your Tribe as ' + role + ' · ' + group, w: 'now', g: 'Today', unread: 1 });
      vib(40); toast('🎉 ' + first(k) + ' joined your Tribe as ' + role); if (!APP.querySelector('.sheet') && !/scan$/.test(cur().n)) refresh();
    }, 7000);
  }, 0, 1);
}
function requestSent(k) {
  var u = DB.users[k], pd = ST.pending[k] || {};
  sheet('<div style="text-align:center"><div style="display:flex;justify-content:center">' + av(k, 76, { mood: 1 }) + '</div><h3 class="mt">' + u.name + ' <span class="c-b">' + (u.verified ? ic('badge', 's') : '') + '</span></h3><div class="small c-m">' + vidOf(k) + ' · ' + u.prof + '</div>' +
    '<div class="sent mt2">' + ic('check', 's') + ' Tribe request sent</div><p class="small c-m mt">' + first(k) + ' can <b>Accept</b> or <b>Decline</b>. If they accept, they join as <b>' + (pd.role || 'Friend') + ' · ' + (pd.group || 'Just Friends') + '</b> and we’ll notify you.</p></div>' +
    '<div class="row mt2"><button class="btn ghost" ' + on(function () { closeSheet(true); go('person', { id: k }); }) + '>View profile</button><button class="btn" ' + on(function () { closeSheet(); }) + '>Done</button></div>' +
    '<button class="link" style="display:block;margin:14px auto 0" ' + on(function () { delete ST.pending[k]; closeSheet(); toast('Request cancelled'); }) + '>Cancel request</button>');
}
function roleSheet(k, done, change, asReq) {
  var u = U(k), role = change ? u.role : null, group = (change && u.group) || 'Just Friends';
  var s = sheet('<div class="row">' + av(k, 48) + '<div><h3>' + (change ? 'Change role' : 'Add ' + first(k) + ' to your Tribe') + '</h3><div class="small c-m">' + (change ? 'Changes left: ' + (u.roleChanges == null ? 2 : u.roleChanges) + ' of 2' : 'Choose a role — required') + '</div></div></div>' +
    '<p class="tiny c-m b mt2">ROLE</p><div class="wrapchips mt" id="roles">' + DB.roles.map(function (r) { return '<button class="chip ' + (r === role ? 'on' : '') + '" data-v="' + r + '">' + r + '</button>'; }).join('') + '</div>' +
    '<p class="tiny c-m b mt2">GROUP</p><div class="wrapchips mt" id="groups">' + DB.groups.map(function (g) { return '<button class="chip ' + (g === group ? 'on' : '') + '" data-v="' + g + '">' + g + '</button>'; }).join('') + '</div>' +
    '<div class="row mt2 small c-m" style="gap:8px">' + ic('info', 's') + ' A role can be changed only 2 times.</div>' +
    (asReq ? '<p class="tiny c-m mt">' + first(k) + ' gets a request and joins once they accept.</p>' : '') + '<button class="btn mt2" id="rgo" ' + (role ? '' : 'disabled') + '>' + (change ? 'Save role' : asReq ? 'Send Tribe request' : 'Add to Tribe') + '</button>');
  var pick = function (id, cb) { s.querySelectorAll(id + ' button').forEach(function (b) { b.onclick = function () { s.querySelectorAll(id + ' button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cb(b.dataset.v); vib(6); }; }); };
  pick('#roles', function (v) { role = v; s.querySelector('#rgo').disabled = false; }); pick('#groups', function (v) { group = v; });
  s.querySelector('#rgo').onclick = function () { closeSheet(true); done(role, group); };
}
function fullSheet(k, cont) {
  var s = sheet('<div class="row"><div class="ic" style="width:44px;height:44px;border-radius:14px;background:var(--red-soft);color:var(--red);display:grid;place-items:center">' + ic('users', 's') + '</div><div><h3>Your Tribe is full</h3><div class="small c-m">' + DB.tribeMax + ' / ' + DB.tribeMax + ' · remove someone to add ' + first(k) + '</div></div></div>' +
    '<div class="card flat row mt2" style="padding:10px 14px">' + ic('search', 's c-m') + '<input placeholder="Search your Tribe" style="flex:1" id="fs"></div>' +
    '<div class="list mt" style="box-shadow:none;border:1px solid var(--line)" id="fl">' + TRIBE().map(function (m) {
      var u = DB.users[m];
      return '<div class="li" data-n="' + u.name.toLowerCase() + '">' + av(m, 40) + '<div class="grow"><b class="small">' + u.name + '</b><div class="tiny c-m">' + u.role + ' · ' + u.group + '</div></div><button class="btn xs danger" ' + on(function () {
        confirmSheet('Remove ' + first(m) + ' and add ' + first(k) + '?', first(m) + ' will be removed from your Tribe. They won’t be notified.', 'Remove & continue', function () { DB.users[m].tribe = 0; DB.tribeCount--; cont(); }, 1);
      }) + '>Remove</button></div>';
    }).join('') + '</div>');
  s.querySelector('#fs').oninput = function () { var v = this.value.toLowerCase(); s.querySelectorAll('#fl .li').forEach(function (r) { r.style.display = r.dataset.n.indexOf(v) > -1 ? '' : 'none'; }); };
}

/* ================= PEOPLE ================= */
function openPerson(k) { if (k === 'me') go('me'); else go('person', { id: k }); }
function poke(k) {
  var t = ST.poked[k];
  if (t && Date.now() - t < 3600000) { var m = 60 - Math.floor((Date.now() - t) / 60000); vib(40); return toast('You can poke ' + first(k) + ' again in ' + m + ' min'); }
  ST.poked[k] = Date.now(); vib(60); toast('👉 You poked ' + first(k)); // API_TODO: POST /poke
}
SCR.person = function (p) {
  var k = p.id, u = DB.users[k], tab = p.tab || 'Posts';
  var posts = DB.posts.filter(function (x) { return x.uid === k; });
  var content;
  if (tab === 'Posts') content = posts.length ? posts.map(postCard).join('') : emptyState('📝', first(k) + ' hasn’t posted yet.');
  if (tab === 'About') content = '<div class="list mx">' + [['brief', 'Profession', u.prof], ['pin', 'Lives in', u.city], ['hash', 'Villaige ID', vidOf(k)], ['star', 'Status', (u.stat || 'NEW') + ' · ' + diffOf(u)], ['activity', 'Gravity', u.gravity]].map(function (r) { return '<div class="li"><div class="ic">' + ic(r[0], 's') + '</div><div class="grow"><div class="tiny c-m">' + r[1] + '</div><b class="small">' + r[2] + '</b></div></div>'; }).join('') + '</div>';
  if (tab === 'Mood') content = moodPanel(k);
  var openTab = function (v) { if (v === 'Mood' && !ST.moodSeen[k]) { if (!useFeature('mood', 'You viewed ' + first(k) + '’s mood details')) return; ST.moodSeen[k] = 1; } cur().p.tab = v; refresh(); };
  var quick = [['poke', 'Poke', function () { poke(k); }], ['heartplus', 'Appreciate', function () { appreciateSheet(k); }], ['lifebuoy', 'Support', function () { supportSheet(k); }], ['compare', 'Compare', function () { openCompare(k); }]];
  return '<div class="cover" style="background-image:url(' + u.cover + ')"><div class="top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="ttl"></div><button class="ibtn" aria-label="More" ' + on(function () { personMenu(k); }) + '>' + ic('more') + '</button></div></div>' +
    '<div class="pad" style="margin-top:-58px;position:relative;z-index:2"><div style="display:inline-block;padding:4px;background:var(--bg);border-radius:50%">' + av(k, 96, { mood: 1 }) + '</div>' +
    '<div class="row" style="margin-top:8px;gap:8px"><h1 style="font-size:23px">' + u.name + '</h1>' + (u.verified ? '<span class="c-b">' + ic('badge', 's') + '</span>' : '') + (u.jailed ? '<span class="pill red">' + ic('lock', 'xs') + ' Jailed</span>' : '') + '</div>' +
    '<div class="row small c-m" style="gap:8px;margin-top:4px;flex-wrap:wrap">' + (u.tribe ? '<span class="pill sky">' + u.role + ' · ' + u.group + '</span>' : '<span class="pill">Not in your Tribe</span>') + '<span>' + u.prof + ' · ' + u.city + '</span></div>' +
    '<p class="small" style="margin-top:8px">' + u.mood + ' Feeling ' + u.moodTxt.toLowerCase() + (u.status ? ' · “' + esc(u.status) + '”' : '') + '</p>' + mediaStrip(k) + '</div>' +
    '<div class="stats mx mt"><div><b>' + num(u.score) + '</b><span>Score</span></div><div class="tap" ' + on(function () { go('hof'); }) + '><b>#' + rankOf(k) + '</b><span>Hall of Fame</span></div><div><b class="stw ' + (STATC[u.stat] || '') + '-t">' + (u.stat || 'NEW') + '</b><span>Status</span></div></div>' +
    '<div class="row mx mt"><button class="btn" style="flex:1" ' + on(function () { go('chat', { id: k }); }) + '>' + ic('msg', 's') + ' Message</button>' +
    (u.tribe ? '' : ST.pending[k] ? '<button class="btn sky" style="flex:1" ' + on(function () { requestSent(k); }) + '>' + ic('check', 's') + ' Requested</button>' : '<button class="btn sky" style="flex:1" ' + on(function () { addToTribe(k); }) + '>' + ic('userplus', 's') + ' Add to Tribe</button>') + '</div>' +
    '<div class="qrow mx mt">' + quick.map(function (q) { return '<button class="tap" ' + on(q[2]) + '><span>' + ic(q[0], 's') + '</span>' + q[1] + '</button>'; }).join('') + '</div>' +
    '<div class="mx mt2">' + tabs(['Posts', 'About', 'Mood'], tab, openTab) + '</div><div class="mt">' + content + '</div>';
};
function personMenu(k) {
  var u = DB.users[k];
  sheet(menuList([
    u.tribe ? ['edit', 'Change role', function () {
      if (u.roleChanges === 0) { closeSheet(); return toast('No role changes left'); }
      roleSheet(k, function (r, g) { u.role = r; u.group = g; u.roleChanges = (u.roleChanges == null ? 2 : u.roleChanges) - 1; refresh(); toast('Role changed · ' + u.roleChanges + ' change' + sx(u.roleChanges) + ' left'); }, 1);
    }, 0, 'Changes left: ' + (u.roleChanges == null ? 2 : u.roleChanges) + ' of 2'] : null,
    ['eyeoff', 'Mask ' + first(k), function () { closeSheet(); toast(first(k) + ' is now masked'); }, 0, 'Hide your activity from them'],
    u.tribe ? ['userx', 'Remove from Tribe', function () { confirmSheet('Remove ' + first(k) + '?', 'They will be removed from your Tribe.', 'Remove', function () { u.tribe = 0; DB.tribeCount--; refresh(); toast(first(k) + ' removed'); }, 1); }] : null,
    ['gavel', 'Register a complaint', function () { closeSheet(true); complaintSheet(k); }, 1, 'Anyone can be reported, Tribe or not'],
    ['ban', 'Block', function () { closeSheet(); toast(first(k) + ' blocked'); }, 1]]));
}
/* appreciation: pick a quality, optional note, celebratory confirmation */
function appreciateSheet(k) {
  var sel = null, u = U(k);
  var s = sheet('<div id="aps"><div class="row">' + av(k, 52, { mood: 1 }) + '<div class="grow"><h3>Appreciate ' + first(k) + '</h3><div class="small c-m">Adds +10 to their Score</div></div></div>' +
    '<p class="tiny c-m b mt2">WHAT STOOD OUT?</p><div class="apg mt" id="ap">' + DB.appreciations.map(function (a) { return '<button class="apc" data-v="' + a[1] + '" data-e="' + a[0] + '"><span class="e">' + a[0] + '</span>' + a[1] + '</button>'; }).join('') + '</div>' +
    '<div class="card flat mt" style="padding:12px 14px"><input id="apn" placeholder="Add a short note (optional)" style="width:100%"></div><button class="btn mt2" id="apg" disabled>Choose a quality</button></div>');
  s.querySelectorAll('#ap button').forEach(function (b) { b.onclick = function () { s.querySelectorAll('#ap button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); sel = [b.dataset.e, b.dataset.v]; var g = s.querySelector('#apg'); g.disabled = false; g.textContent = 'Send ' + sel[0] + ' ' + sel[1]; vib(6); }; });
  s.querySelector('#apg').onclick = function () {
    u.score += 10; vib(40);
    s.querySelector('#aps').innerHTML = '<div class="done-st"><div class="big-e">' + sel[0] + '</div><h3>You appreciated ' + first(k) + '</h3><p class="small c-m">as <b>' + sel[1] + '</b> · ' + first(k) + '’s Score is now ' + num(u.score) + ' (+10)</p><button class="btn mt2" ' + on(function () { closeSheet(); if (cur().n === 'person') refresh(); }) + '>Done</button></div>';
  };
}
/* send support: ready-made, editable messages — goes to Letters with a support tag */
var SUPPORT_MSGS = [['Gentle', 'Thinking of you today 💛'], ['Warm', 'Want to grab chai later? ☕ No pressure.'], ['Here for you', 'Call me anytime — I’m here 📞'], ['Cheer', 'You’ve got this 💪']];
function supportSheet(k) {
  var u = U(k), txt = SUPPORT_MSGS[0][1];
  var s = sheet('<div id="sps"><div class="row">' + av(k, 52, { mood: 1 }) + '<div class="grow"><h3>Support ' + first(k) + '</h3><div class="small c-m">' + u.mood + ' Feeling ' + u.moodTxt.toLowerCase() + ' right now</div></div></div>' +
    '<p class="tiny c-m b mt2">CHOOSE A MESSAGE · YOU CAN EDIT IT</p><div class="col mt" style="gap:8px" id="sm">' + SUPPORT_MSGS.map(function (m, i) { return '<button class="opt ' + (i === 0 ? 'on' : '') + '" data-t="' + m[1] + '"><span class="tiny c-m" style="display:block">' + m[0] + '</span>' + m[1] + '</button>'; }).join('') + '</div>' +
    '<div class="card flat mt" style="padding:12px 14px"><textarea id="st" style="width:100%;min-height:54px;resize:none">' + txt + '</textarea></div>' +
    '<button class="btn mt2" id="sgo">' + ic('send', 's') + ' Send to ' + first(k) + '</button><p class="tiny c-m" style="text-align:center;margin-top:8px">Nothing is sent until you tap Send.</p></div>');
  s.querySelectorAll('#sm button').forEach(function (b) { b.onclick = function () { s.querySelectorAll('#sm button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); s.querySelector('#st').value = b.dataset.t; vib(6); }; });
  s.querySelector('#sgo').onclick = function () {
    var t = s.querySelector('#st').value.trim(); if (!t) return;
    var c = DB.chats.filter(function (x) { return x.uid === k; })[0]; if (!c) { c = { uid: k, unread: 0, when: 'now', msgs: [] }; DB.chats.unshift(c); }
    c.msgs.push({ me: 1, t: t, at: 'now', mt: '🤝 Support' }); c.when = 'now'; vib(30);
    s.querySelector('#sps').innerHTML = '<div class="done-st"><div class="big-e">🤝</div><h3>Support sent</h3><p class="small c-m">' + first(k) + ' will see it in Letters with a Support tag.</p><div class="row mt2"><button class="btn ghost" ' + on(function () { closeSheet(); }) + '>Done</button><button class="btn" ' + on(function () { closeSheet(true); go('chat', { id: k }); }) + '>Open letter</button></div></div>';
  };
}
function complaintSheet(k) {
  var sel = null;
  var s = sheet('<div class="row"><div class="ic" style="width:44px;height:44px;border-radius:14px;background:var(--red-soft);color:var(--red);display:grid;place-items:center">' + ic('gavel', 's') + '</div><div><h3>Complaint about ' + first(k) + '</h3><div class="small c-m">Your name stays hidden</div></div></div>' +
    '<div class="wrapchips mt2" id="ct">' + DB.complaintTypes.map(function (t) { return '<button class="chip" data-v="' + t + '">' + t + '</button>'; }).join('') + '</div>' +
    '<div class="card flat mt" style="padding:12px 14px"><textarea id="cx" placeholder="What happened? (short)" style="width:100%;min-height:70px;resize:none"></textarea></div>' +
    '<div class="row small c-m mt" style="gap:8px;align-items:flex-start">' + ic('info', 's') + '<span>You’ll both talk it out first. If you’re not satisfied, you can ask an admin to step in.</span></div>' +
    '<button class="btn danger mt2" id="cgo" disabled>Register complaint</button>');
  s.querySelectorAll('#ct button').forEach(function (b) { b.onclick = function () { s.querySelectorAll('#ct button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); sel = b.dataset.v; s.querySelector('#cgo').disabled = false; }; });
  s.querySelector('#cgo').onclick = function () {
    var c = { id: 'c' + Date.now(), dir: 'out', uid: k, type: sel, text: s.querySelector('#cx').value || 'No details', stage: 1, w: 'now', msgs: [] };
    DB.complaints.unshift(c); closeSheet(true); go('thread', { id: c.id }); toast('Complaint registered'); // API_TODO: POST /complaints
  };
}
function moodPanel(k) {
  var u = U(k);
  return '<div class="card mx" style="text-align:center"><div style="display:flex;justify-content:center">' + cdRing(150, (u.moodLeft || 60) / 120, '<div style="font-size:66px">' + u.mood + '</div>') + '</div>' +
    '<b class="head" style="display:block;font-size:19px;margin-top:10px">Feeling ' + u.moodTxt.toLowerCase() + '</b><span class="small c-m">Mood ends in <b>' + (u.moodLeft || 60) + ' min</b></span></div>' +
    '<div class="card mx mt"><div class="row" style="justify-content:space-between"><b>Live state</b><span class="pill green"><span class="ldot"></span> Live</span></div>' +
    [['Energy', 'var(--blue)'], ['Stress', 'var(--red)'], ['Social', 'var(--green)'], ['Focus', 'var(--amber)']].map(function (g, i) { var v = 40 + (u.gravity * (i + 3)) % 50; return '<div class="mini mt"><div class="row small" style="justify-content:space-between"><span>' + g[0] + '</span><b class="gvv">' + v + '%</b></div><div class="tr"><i style="width:' + v + '%;background:' + g[1] + '"></i></div></div>'; }).join('') + '</div>' +
    (k === 'me' ? '' : '<div class="row mx mt"><button class="btn ghost" ' + on(function () { supportSheet(k); }) + '>' + ic('lifebuoy', 's') + ' Send support</button><button class="btn" ' + on(function () { go('chat', { id: k }); }) + '>' + ic('msg', 's') + ' Message</button></div>');
}
SCR.moodDetail = function (p) {
  var k = p.id;
  return topBar('My mood', '<button class="btn xs" ' + on(function () { go('setMood'); }) + '>Change</button>') + moodPanel(k);
};
AFT.moodDetail = AFT.person = function () {
  TIMERS.push(setInterval(function () {
    APP.querySelectorAll('.mini').forEach(function (m) { var v = Math.max(8, Math.min(96, parseInt(m.querySelector('.gvv').textContent) + Math.round(Math.random() * 10 - 5))); m.querySelector('.gvv').textContent = v + '%'; m.querySelector('i').style.width = v + '%'; });
  }, 1400));
};
