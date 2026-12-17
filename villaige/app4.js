/* Villaige screens part 4 (v5): Wallet & usage, Set status (mood · audio · video), Edit profile,
   Jungle mode, Forehint AI opinions, Hall of Fame ranks. Boot code is at the end. */
ST.pending = {}; ST.moodSeen = {}; ST.jungle = 0;

/* ================= HALL OF FAME RANK (one ranking everywhere) ================= */
function ranked() {
  var all = Object.keys(DB.users).filter(function (k) { return !DB.users[k].created; }).concat(['me']);
  return all.sort(function (a, b) { return U(b).score - U(a).score; });
}
function rankOf(k) { return ranked().indexOf(k) + 1; }
function hofList() { return ranked().filter(function (k) { return k !== 'me'; }).slice(0, 8); }

/* ================= FOREHINT (AI) — first opinion under every situation ================= */
function aiAv(s) { return '<div class="av aiav" style="width:' + s + 'px;height:' + s + 'px">' + mark(Math.round(s * .62), '#fff', '#c1d7f4') + '</div>'; }
var LOWM = { Sad: 1, Sleepy: 1, Tired: 1, Worried: 1, Quiet: 1, Angry: 1, Sick: 1 }, BUSYM = { Working: 1, Travelling: 1, Studying: 1, Busy: 1 };
function aiText(p) {
  var x = p.situ, h = hashN(p.id || 'x'), pick = function (a) { return a[h % a.length]; };
  if (x.tag) {
    var t = U(x.tag), n = t.name, m = t.moodTxt;
    if (diffOf(t) === 'VULNERABLE') return pick(['You should avoid sensitive discussions with ' + n + ' at the moment.', 'I would suggest limited or restricted exposure of ideas with ' + n + ' right now.']);
    if (LOWM[m]) return pick(['But ' + n + ' is feeling ' + m.toLowerCase() + ' at the moment. Keep it gentle.', n + '’s inferring ability is low at the moment.', n + ' is not feeling attentive at the moment.']);
    if (BUSYM[m]) return pick([n + ' is busy at the moment. Keep it short and to the point.', n + '’s focus is elsewhere right now. Save big decisions for later.']);
    return pick(['This is the right time to discuss things with ' + n + '.', n + ' is attentive right now. A good moment to share ideas.', n + '’s energy matches yours today. Make the most of it.']);
  }
  var me = p.uid === 'me' ? DB.me : U(p.uid);
  if (x.mood && LOWM[x.mood[1]]) return 'Go easy on yourself today. A short walk or a call with someone close may help.';
  if (x.place) return x.place + ' is calm at this hour. A good spot to think things through.';
  return pick(['Nice! Moments like this lift your Gravity.', 'Good energy, ' + me.name.split(' ')[0] + '. Share it with someone in your Tribe.']);
}
function aiOpinion(p) {
  if (!p.situ || p.aiDone) return; p.aiDone = 1;
  if (!(p.op[0] && p.op[0].ai)) p.op.unshift({ ai: 1, t: aiText(p), w: p.time === 'Just now' ? 'now' : p.time }); // API_TODO: AI opinion service
}

/* ================= JUNGLE MODE (animal matched to status) ================= */
var ANIMAL = { ROCKSTAR: ['🦁', 'var(--amber-soft)'], WRESTLER: ['🐻', 'var(--red-soft)'], HAPPY: ['🐬', 'var(--sky-soft)'], SAD: ['🐼', 'var(--chip)'], PLAYER: ['🐆', 'var(--amber-soft)'],
  EXPLORER: ['🦅', 'var(--sky-soft)'], CALM: ['🐢', 'var(--green-soft)'], TIRED: ['🐨', 'var(--chip)'], NEW: ['🐣', 'var(--amber-soft)'] };
function jav(k, s) {
  var a = ANIMAL[U(k).stat] || ANIMAL.NEW;
  return '<div class="av jungle" style="width:' + s + 'px;height:' + s + 'px;font-size:' + Math.round(s * .56) + 'px;background:' + a[1] + '">' + a[0] + '</div>';
}

/* ================= WALLET: $0.99 a day buffet, usage & free allowances ================= */
var PLANS = [['day', 'Day Pass', 0.99, 1, 'Unlimited everything, today'], ['week', 'Week', 4.99, 7, '7 days · save 28%'], ['month', 'Month', 14.99, 30, '30 days · save 50%']];
var FEAT = { scan: ['Scans', 'radar', 'free every day'], compare: ['Comparisons', 'compare', 'free for life'], mood: ['Mood details', 'heart', 'free for life'], situation: ['Situations', 'smile', 'free for life'], filter: ['Scan filters', 'sliders', 'free for life'], jungle: ['Jungle mode', 'paw', 'free for life'] };
var FREE = 2;
function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
var USE = ls('use') || { life: { compare: 1, mood: 0, situation: 0, filter: 0, jungle: 0 }, day: dayKey(), scan: 0, tot: { scan: 41, compare: 9, mood: 14, situation: 6, hi: 23 },
  log: [{ t: 'You compared yourself with Kannika for Friendship', i: 'compare', at: Date.now() - 864e5 }, { t: 'You Air Scanned Ebad ur Rahman for Interaction', i: 'radar', at: Date.now() - 1.3 * 864e5 },
    { t: 'You interacted with Ebad ur Rahman (Interaction)', i: 'msg', at: Date.now() - 1.3 * 864e5 }, { t: 'You scanned Elon for a Co-founder match', i: 'radar', at: Date.now() - 2.2 * 864e5 }],
  pay: [{ t: 'Day Pass', p: 0.99, at: Date.now() - 3 * 864e5 }] };
function saveUse() { ls('use', USE); }
function planOn() { var p = ls('plan'); return p && p.until > Date.now() ? p : null; }
function planName(id) { return PLANS.filter(function (x) { return x[0] === id; })[0][1]; }
function rollDay() { if (USE.day !== dayKey()) { USE.day = dayKey(); USE.scan = 0; saveUse(); } }
function scansLeft() { rollDay(); return Math.max(0, FREE - USE.scan); }
function walletLine() { var p = planOn(); if (p) return planName(p.id) + ' active'; var l = scansLeft(); return l + ' free scan' + sx(l); }
function logUse(t, i) { USE.log.unshift({ t: /^You /.test(t) ? t : 'You ' + t, i: i || 'activity', at: Date.now() }); USE.log = USE.log.slice(0, 40); if (/^(interacted|You interacted)/.test(t)) USE.tot.hi++; saveUse(); }
/* returns true when the action may go ahead; otherwise shows the plans */
function useFeature(key, label) {
  rollDay();
  var ok = !!planOn(), left;
  if (!ok && key === 'scan') { ok = USE.scan < FREE; if (ok) { USE.scan++; left = FREE - USE.scan; } }
  else if (!ok) { ok = (USE.life[key] || 0) < FREE; if (ok) { USE.life[key] = (USE.life[key] || 0) + 1; left = FREE - USE.life[key]; } }
  if (!ok) { paywall(key); return false; }
  USE.tot[key] = (USE.tot[key] || 0) + 1;
  if (label) logUse(label, FEAT[key][1]); else saveUse();
  if (left != null) setTimeout(function () { toast(left ? left + ' free ' + FEAT[key][0].toLowerCase().replace(/s$/, '') + (left > 1 ? 's' : '') + ' left' + (key === 'scan' ? ' today' : '') : 'That was your last free ' + FEAT[key][0].toLowerCase().replace(/s$/, '') + (key === 'scan' ? ' today' : '')); }, 400);
  return true;
}
function openScan() { if (useFeature('scan')) go('airscan'); }
function openCompare(k, f) { if (useFeature('compare', 'You compared yourself with ' + U(k).name + (f ? ' for ' + f : ''))) go('compare', { id: k, f: f }); }
function planCards(active) {
  return '<div class="plans">' + PLANS.map(function (x) {
    var on1 = active && active.id === x[0];
    return '<button class="plan tap' + (x[0] === 'month' ? ' best' : '') + (on1 ? ' on' : '') + '" ' + on(function () { if (!on1) buyPlan(x); }) + '>' + (x[0] === 'month' ? '<span class="bv">Best value</span>' : '') +
      '<b>' + x[1] + '</b><span class="pp">$' + x[2] + '</span><span class="tiny c-m">' + x[4] + '</span>' + (on1 ? '<span class="pill green" style="margin-top:6px">' + ic('check', 'xs') + ' Active</span>' : '') + '</button>';
  }).join('') + '</div>';
}
function paywall(key) {
  var f = FEAT[key], t = key === 'scan' ? 'You’ve used today’s ' + FREE + ' free scans' : 'You’ve used your ' + FREE + ' free ' + f[0].toLowerCase();
  vib(30);
  sheet('<div style="text-align:center"><div class="pwic">' + ic(f[1]) + '</div><h3 class="mt">' + t + '</h3><p class="small c-m" style="margin:6px 0 16px">One small price, everything unlimited. Pay only for the days you use Villaige.</p></div>' +
    planCards(null) + '<p class="tiny c-m" style="text-align:center;margin-top:10px">Demo build · no real payment is taken</p><button class="btn ghost mt" ' + on(function () { closeSheet(); }) + '>Not now</button>');
}
function buyPlan(x) {
  confirmSheet('Activate ' + x[1] + '?', '$' + x[2] + ' · ' + x[4] + '. Scans, filters, Jungle mode, comparisons, mood details and situations become unlimited.<br><span class="tiny">Demo build: no real payment is taken.</span>', 'Pay $' + x[2], function () {
    var until = x[0] === 'day' ? new Date(new Date().setHours(23, 59, 59, 999)).getTime() : Date.now() + x[3] * 864e5;
    ls('plan', { id: x[0], until: until }); USE.pay.unshift({ t: x[1], p: x[2], at: Date.now() }); saveUse(); vib(40);
    if (cur().n === 'wallet' || TABS[cur().n]) refresh(); toast('🎉 ' + x[1] + ' active · everything unlimited'); // API_TODO: payments
  });
}
function ago(t) { var m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
SCR.wallet = function () {
  rollDay();
  var p = planOn(), left = scansLeft(), today = USE.log.filter(function (l) { return Date.now() - l.at < 864e5; }).length + USE.scan;
  var spent = USE.pay.filter(function (x) { return Date.now() - x.at < 30 * 864e5; }).reduce(function (s, x) { return s + x.p; }, 0);
  var hero = '<div class="whero mx"><div class="small" style="opacity:.7">Your plan</div><div class="row" style="align-items:baseline;gap:10px;margin-top:2px"><span class="head" style="font-size:30px;font-weight:700">' + (p ? planName(p.id) : 'Free') + '</span>' +
    (p ? '<span class="pill" style="background:rgba(22,163,74,.25);color:#7EE2A0">Unlimited</span>' : '') + '</div>' +
    '<div class="small" style="opacity:.75;margin-top:4px">' + (p ? 'Active until ' + new Date(p.until).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : left + ' of ' + FREE + ' free scans left today') + '</div>' +
    (p ? '' : '<button class="btn sm mt" style="background:#c1d7f4;color:#16233a;width:auto;padding:0 18px" ' + on(function () { buyPlan(PLANS[0]); }) + '>Go unlimited today · $0.99</button>') + '</div>';
  var kp = [['Scans today', USE.scan, p ? 'Unlimited' : left + ' free left', 'scan'], ['Actions today', today, 'scans, chats, compares', 'activity'], ['Comparisons', USE.tot.compare, 'all time', 'compare'], ['Spent', '$' + spent.toFixed(2), 'last 30 days', 'card']];
  var bars = [6, 9, 4, 11, 7, 3, today], mx = Math.max.apply(null, bars) || 1, dn = ['M', 'T', 'W', 'T', 'F', 'S', 'Today'];
  return topBar('Wallet') + hero +
    '<div class="kgrid mx mt">' + kp.map(function (k) { return '<div class="kpi"><div class="l row" style="gap:6px">' + ic(k[3], 'xs') + k[0] + '</div><div class="v">' + k[1] + '</div><div class="tiny c-m">' + k[2] + '</div></div>'; }).join('') + '</div>' +
    '<div class="card mx mt"><div class="row" style="justify-content:space-between"><b>This week</b><span class="tiny c-m">actions per day</span></div><div class="wbars mt">' + bars.map(function (v, i) { return '<div><i style="height:' + Math.max(6, v / mx * 100) + '%"' + (i === 6 ? ' class="on"' : '') + '></i><span>' + dn[i] + '</span></div>'; }).join('') + '</div></div>' +
    '<div class="sec"><h3>Free uses</h3><span class="tiny c-m">' + (p ? 'Not needed, you’re unlimited' : FREE + ' each') + '</span></div><div class="list mx">' + Object.keys(FEAT).map(function (k) {
      var used = k === 'scan' ? USE.scan : (USE.life[k] || 0), f = FEAT[k], l = Math.max(0, FREE - used);
      return '<div class="li"><div class="ic">' + ic(f[1], 's') + '</div><div class="grow"><div class="row" style="justify-content:space-between"><b class="small">' + f[0] + '</b><span class="tiny ' + (l ? 'c-m' : 'red-t b') + '">' + (p ? 'Unlimited' : l + ' of ' + FREE + ' left') + '</span></div><div class="cap" style="margin-top:6px;height:6px"><i style="width:' + (p ? 100 : l / FREE * 100) + '%;' + (p ? 'background:var(--green)' : '') + '"></i></div><div class="tiny c-m" style="margin-top:4px">' + FREE + ' ' + f[2] + '</div></div></div>';
    }).join('') + '</div>' +
    '<div class="sec"><h3>Plans</h3><span class="tiny c-m">Pay only when you use it</span></div><div class="mx">' + planCards(p) + '</div>' +
    '<div class="sec"><h3>Recent activity</h3></div><div class="list mx">' + USE.log.slice(0, 12).map(function (l) { return '<div class="li"><div class="ic">' + ic(l.i, 's') + '</div><div class="grow"><b class="small">' + esc(l.t) + '</b><div class="tiny c-m">' + ago(l.at) + '</div></div></div>'; }).join('') + '</div>' +
    '<div class="sec"><h3>Payments</h3></div><div class="list mx">' + (USE.pay.length ? USE.pay.map(function (x) { return '<div class="li"><div class="ic">' + ic('card', 's') + '</div><div class="grow"><b class="small">' + x.t + '</b><div class="tiny c-m">' + new Date(x.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</div></div><b class="small">$' + x.p + '</b></div>'; }).join('') : '<div class="li small c-m">No payments yet</div>') + '</div>' +
    '<button class="link" style="display:block;margin:18px auto 0" ' + on(function () { confirmSheet('Reset demo usage?', 'Free uses, plan and activity go back to the starting demo state.', 'Reset', function () { localStorage.removeItem('vl_use'); localStorage.removeItem('vl_plan'); location.reload(); }); }) + '>Reset demo usage</button>';
};

/* ================= SET STATUS: mood · audio (hold to record) · video (YouTube link) ================= */
var SAMPLE_VIDEO = 'https://youtu.be/aqz-KE-bpKQ';
function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null; }
function ytThumb(u) { var id = ytId(u); return id ? 'https://img.youtube.com/vi/' + id + '/hqdefault.jpg' : ''; }
function saveMedia() { ls('meMedia', { audio: DB.me.audio, audioLen: DB.me.audioLen, video: DB.me.video }); }
SCR.setStatus = function (p) {
  var tab = p.tab || 'Mood', body;
  if (tab === 'Mood') body = moodBody(p);
  if (tab === 'Audio') body = '<div class="pad" style="text-align:center"><p class="small c-m">Press and hold the mic to record. Up to 15 seconds.</p>' +
    '<div class="recw mt2"><svg viewBox="0 0 160 160"><circle cx="80" cy="80" r="72" fill="none" stroke="var(--line)" stroke-width="7"/><circle id="rr" cx="80" cy="80" r="72" fill="none" stroke="var(--red)" stroke-width="7" stroke-linecap="round" stroke-dasharray="0 453" transform="rotate(-90 80 80)"/></svg>' +
    '<button class="recb" id="recb" aria-label="Hold to record">' + ic('mic', 'l') + '</button></div><div class="head mt" id="rt" style="font-size:22px;font-weight:700">0:00</div><div class="tiny c-m" id="rs">Hold to record</div>' +
    (DB.me.audio ? '<div class="card mt2 row" style="text-align:left"><button class="playb" id="rp" aria-label="Play">' + ic('play', 'xs') + '</button><div class="grow"><b class="small">Your audio status</b><div class="tiny c-m">' + DB.me.audioLen + ' s · Tribe can listen on your profile</div></div><button class="ibtn flat" aria-label="Delete" ' + on(function () { DB.me.audio = null; DB.me.audioLen = 0; saveMedia(); refresh(); toast('Audio status removed'); }) + '>' + ic('trash', 's') + '</button></div>' : '') + '</div>';
  if (tab === 'Video') {
    var v = p.v != null ? p.v : (DB.me.video || ''), th = ytThumb(v);
    body = '<div class="pad"><p class="small c-m">Paste a YouTube link. Your Tribe can watch it from your profile.</p>' +
      '<div class="card flat mt row" style="padding:10px 14px">' + ic('link', 's c-m') + '<input id="yv" placeholder="https://youtu.be/…" value="' + esc(v) + '" style="flex:1;font-size:15px"></div>' +
      '<button class="link mt" ' + on(function () { cur().p.v = SAMPLE_VIDEO; refresh(); }) + '>Use a sample video</button>' +
      '<div class="ytp mt2" id="ytp">' + (th ? '<img src="' + th + '" alt=""><span class="ytpl">' + ic('play') + '</span>' : '<span class="c-m small">' + ic('video') + '<br>Preview appears here</span>') + '</div>' +
      '<button class="btn mt2" id="yvs" ' + (th ? '' : 'disabled') + '>Save video status</button>' +
      (DB.me.video ? '<button class="btn ghost mt" ' + on(function () { DB.me.video = null; saveMedia(); cur().p.v = ''; refresh(); toast('Video status removed'); }) + '>Remove video status</button>' : '') + '</div>';
  }
  return topBar('Set status') + '<div class="mx" style="margin-bottom:14px">' + tabs([['Mood', '😌 Mood'], ['Audio', 'Audio'], ['Video', 'Video']], tab, function (x) { cur().p.tab = x; refresh(); }) + '</div>' + body;
};
AFT.setStatus = function (p) {
  if (p.tab === 'Video') {
    var i = APP.querySelector('#yv'), sv = APP.querySelector('#yvs');
    i.oninput = function () { var th = ytThumb(i.value); sv.disabled = !th; APP.querySelector('#ytp').innerHTML = th ? '<img src="' + th + '" alt=""><span class="ytpl">' + ic('play') + '</span>' : '<span class="c-m small">' + (i.value ? 'That doesn’t look like a YouTube link' : ic('video') + '<br>Preview appears here') + '</span>'; };
    sv.onclick = function () { DB.me.video = i.value.trim(); saveMedia(); vib(20); back(); toast('Video status saved'); };
  }
  if (p.tab !== 'Audio') return;
  var btn = APP.querySelector('#recb'), ring = APP.querySelector('#rr'), rt = APP.querySelector('#rt'), rs = APP.querySelector('#rs'), rp = APP.querySelector('#rp');
  if (rp) rp.onclick = function () { playMine(rp); };
  var rec = null, chunks = [], t0 = 0, tick = null, stream = null, MAX = 15;
  var stop = function () {
    if (!rec) return; clearInterval(tick); btn.classList.remove('on');
    try { rec.state !== 'inactive' && rec.stop(); } catch (e) { }
  };
  var start = function (e) {
    e.preventDefault(); if (rec) return;
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast('Recording isn’t available on this device');
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s; chunks = []; rec = new MediaRecorder(s);
      rec.ondataavailable = function (ev) { if (ev.data.size) chunks.push(ev.data); };
      rec.onstop = function () {
        stream.getTracks().forEach(function (t) { t.stop(); });
        var secs = Math.max(1, Math.round((Date.now() - t0) / 1000)); rec = null;
        if (secs < 1 || !chunks.length) { rs.textContent = 'Too short, hold a little longer'; return; }
        var fr = new FileReader(); fr.onload = function () { DB.me.audio = fr.result; DB.me.audioLen = Math.min(MAX, secs); saveMedia(); vib(30); refresh(); toast('Audio status saved · ' + DB.me.audioLen + ' s'); };
        fr.readAsDataURL(new Blob(chunks, { type: chunks[0].type || 'audio/webm' }));
      };
      rec.start(); t0 = Date.now(); btn.classList.add('on'); rs.textContent = 'Recording… release to save'; vib(20);
      tick = setInterval(function () { var el = (Date.now() - t0) / 1000; rt.textContent = '0:' + ('0' + Math.floor(el)).slice(-2); ring.setAttribute('stroke-dasharray', (453 * Math.min(1, el / MAX)) + ' 453'); if (el >= MAX) stop(); }, 100);
      TIMERS.push(tick);
    }).catch(function () { toast('Allow the microphone to record your audio status'); });
  };
  btn.addEventListener('touchstart', start); btn.addEventListener('mousedown', start);
  ['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach(function (ev) { btn.addEventListener(ev, stop); });
  btn.oncontextmenu = function (e) { e.preventDefault(); };
};
var AUD = null;
function playMine(el) {
  try { if (AUD) { AUD.pause(); AUD = null; el && el.classList.remove('on'); return; } AUD = new Audio(DB.me.audio); AUD.onended = function () { AUD = null; el && el.classList.remove('on'); }; AUD.play(); el && el.classList.add('on'); } catch (e) { toast('Can’t play this recording'); }
}
/* audio + video status chips on a profile. Other people’s audio is a dummy voice (text-to-speech). */
function mediaStrip(k) {
  var me = k === 'me', u = me ? DB.me : U(k); if (u.created) return '';
  var hasA = me ? !!DB.me.audio : true, len = me ? DB.me.audioLen : 6 + hashN(u.name) % 9;
  var a = hasA ? '<button class="mchip" ' + on(function (e, el) {
    if (me) return playMine(el);
    el.classList.add('on'); setTimeout(function () { el.classList.remove('on'); }, len * 1000); speak('Hi, it’s ' + u.name.split(' ')[0] + '. ' + (u.status || 'Feeling ' + u.moodTxt.toLowerCase() + ' today.'));
  }) + '><span class="pb">' + ic('play', 'xs') + '</span><span class="wave"><i></i><i></i><i></i><i></i><i></i><i></i></span><b>0:' + ('0' + len).slice(-2) + '</b></button>' : '';
  var v = u.video ? '<button class="mchip" ' + on(function () { videoSheet(u); }) + '><span class="pb" style="background:var(--red);color:#fff">' + ic('play', 'xs') + '</span><b>Video status</b></button>' : '';
  if (me && !a && !v) return '<div class="mstrip"><button class="mchip" ' + on(function () { go('setStatus', { tab: 'Audio' }); }) + '><span class="pb">' + ic('plus', 'xs') + '</span><b>Add audio or video status</b></button></div>';
  return a || v ? '<div class="mstrip">' + a + v + '</div>' : '';
}
function videoSheet(u) {
  sheet('<h3>' + (u === DB.me ? 'Your' : u.name.split(' ')[0] + '’s') + ' video status</h3><p class="small c-m" style="margin:4px 0 14px">Opens in YouTube.</p>' +
    '<a class="ytp tap" href="' + esc(u.video) + '" target="_blank" rel="noopener">' + '<img src="' + ytThumb(u.video) + '" alt=""><span class="ytpl">' + ic('play') + '</span></a>' +
    '<a class="btn mt2" style="text-decoration:none" href="' + esc(u.video) + '" target="_blank" rel="noopener">' + ic('play', 's') + ' Watch on YouTube</a>');
}

/* ================= EDIT PROFILE (real photo + cover from the gallery) ================= */
function readImg(file, max, cb) {
  var fr = new FileReader();
  fr.onload = function () {
    var im = new Image(); im.onload = function () {
      var r = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', .82));
    }; im.src = fr.result;
  }; fr.readAsDataURL(file);
}
function pickImg(max, cb) {
  var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.style.display = 'none';
  i.onchange = function () { if (i.files && i.files[0]) readImg(i.files[0], max, cb); i.remove(); };
  document.body.appendChild(i); i.click();
}
SCR.editProfile = function (p) {
  var m = DB.me, f = p.f || (p.f = { name: m.name, prof: m.prof, city: m.city, status: m.status });
  var fld = function (k, l) { return '<div class="card flat mt" style="padding:12px 14px"><label class="tiny c-m b">' + l + '</label><input data-k="' + k + '" value="' + esc(f[k]) + '" style="display:block;width:100%;font-size:16px;font-weight:600;margin-top:4px"></div>'; };
  return '<div class="cover" style="background-image:url(' + m.cover + ')"><div class="top"><button class="ibtn" aria-label="Back" ' + on(back) + '>' + ic('back') + '</button><div class="ttl"></div>' +
    '<button class="btn xs" style="background:rgba(0,0,0,.45);color:#fff;width:auto" ' + on(function () { pickImg(1400, function (d) { m.cover = d; refresh(); toast('Cover photo updated'); }); }) + '>' + ic('camera', 'xs') + ' Change cover</button></div></div>' +
    '<div class="pad" style="margin-top:-58px;position:relative;z-index:2"><div style="display:inline-block;position:relative;padding:4px;background:var(--bg);border-radius:50%">' + av('me', 96) +
    '<button class="ibtn" style="position:absolute;right:-2px;bottom:-2px;background:var(--primary);color:var(--on-primary);width:38px;height:38px" aria-label="Change photo" ' + on(function () { pickImg(600, function (d) { m.photo = d; refresh(); toast('Profile picture updated'); }); }) + '>' + ic('camera', 's') + '</button></div>' +
    '<p class="tiny c-m mt">Tap the camera to choose from your gallery.</p></div>' +
    '<div class="mx">' + fld('name', 'FULL NAME') + fld('prof', 'PROFESSION') + fld('city', 'CITY') + fld('status', 'STATUS LINE') + '</div>' +
    '<div class="sec"><h3>Status</h3></div><div class="list mx">' +
    [['heart', 'Mood', m.mood + ' ' + m.moodTxt, 'Mood'], ['mic', 'Audio status', m.audio ? m.audioLen + ' s recorded' : 'Hold the mic to record', 'Audio'], ['video', 'Video status', m.video ? 'YouTube link set' : 'Paste a YouTube link', 'Video']].map(function (r) {
      return '<div class="li tap" ' + on(function () { go('setStatus', { tab: r[3] }); }) + '><div class="ic">' + ic(r[0], 's') + '</div><div class="grow"><b class="small">' + r[1] + '</b><div class="tiny c-m">' + r[2] + '</div></div>' + ic('right', 's chev') + '</div>';
    }).join('') + '</div>' +
    '<div class="pad mt2"><button class="btn" ' + on(function () {
      if (!f.name.trim()) return toast('Name can’t be empty');
      m.name = f.name.trim(); m.first = m.name.split(' ')[0]; m.prof = f.prof; m.city = f.city; m.status = f.status;
      ls('meProfile', { name: m.name, prof: m.prof, city: m.city, status: m.status, photo: m.photo, cover: m.cover }); vib(20); back(); toast('Profile saved'); // API_TODO: PUT /me
    }) + '>Save profile</button></div>';
};
AFT.editProfile = function (p) { APP.querySelectorAll('input[data-k]').forEach(function (i) { i.oninput = function () { p.f[i.dataset.k] = i.value; }; }); };

/* ================= BOOT ================= */
(function () {
  var pr = ls('meProfile'), md = ls('meMedia');
  if (pr) for (var k in pr) if (pr[k]) DB.me[k] = pr[k];
  if (pr && pr.name) DB.me.first = pr.name.split(' ')[0];
  if (md) { DB.me.audio = md.audio; DB.me.audioLen = md.audioLen; DB.me.video = md.video; }
  DB.hof = hofList();
})();
document.body.classList.toggle('dark', ST.dark);
reset('splash');
