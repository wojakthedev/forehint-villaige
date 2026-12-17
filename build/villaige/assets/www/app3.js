/* Villaige screens part 3: Grow — Daily Check-in, Career Exploration, Personal Support (from the SSS Figma flows) */
var CHECK_ST = { Confident: 'green', Rockstar: 'sky', Ok: 'amber', 'Not ok': 'red' };

/* ================= GROW (tab) ================= */
SCR.grow = function () {
  var ck = ST.checked;
  var hero = ck ? '<div class="ghero done tap" ' + on(function () { go('checkinDone'); }) + '><div class="grow"><span class="pill green">' + ic('check', 'xs') + ' Checked in today</span><div class="h2">You’re feeling <em>' + ck.label + '</em></div><p>Thanks for taking a minute for yourself.</p></div><div class="gbig">' + ck.e + '</div></div>'
    : '<div class="ghero"><div class="grow"><span class="pill" style="background:rgba(255,255,255,.75);color:#16233a">' + ic('clock', 'xs') + ' Daily Check-in · 1 min</span><div class="h2">How are you feeling <em>right now?</em></div><p>Answer honestly. There’s no right response.</p><button class="btn sm" style="background:#212121;color:#fff" ' + on(function () { go('checkin'); }) + '>Start check-in ' + ic('right', 's') + '</button></div>' + '<div class="gring">' + ic('checkin', 'l') + '</div></div>';
  var tile = function (ico, t, d, fn, bg, fg) { return '<button class="gt tap" ' + on(fn) + '><span class="ic" style="background:' + bg + ';color:' + fg + '">' + ic(ico) + '</span><b>' + t + '</b><span>' + d + '</span></button>'; };
  return '<div class="wash"><div class="top"><div class="grow"><div class="ttl-big">Grow</div><div class="sub">Ask. Learn. Grow. We’ve got your back.</div></div></div>' + '<div class="mx">' + hero + '</div></div>' +
    '<div class="gtiles mx mt">' + tile('brief', 'Career Exploration', 'Explore paths without pressure', function () { go('careers'); }, 'var(--sky-soft)', 'var(--blue)') +
    tile('lifebuoy', 'Personal Support', 'Feeling overwhelmed?', function () { go('support'); }, 'var(--green-soft)', 'var(--green)') + '</div>' +
    '<div class="sec"><h3>Who checked in</h3><span class="tiny c-m">Shown only with their consent</span></div>' +
    '<div class="list mx">' + DB.checkins.map(function (c) {
      var nm = c.anon ? 'Someone in your Tribe' : U(c.uid).name;
      return '<div class="li' + (c.anon ? '' : ' tap') + '" ' + (c.anon ? '' : on(function () { openPerson(c.uid); })) + '>' + (c.anon ? '<div class="av" style="width:44px;height:44px;background:var(--chip);color:var(--muted)">' + ic('eyeoff', 's') + '</div>' : av(c.uid, 44)) +
        '<div class="grow"><b class="small">' + nm + '</b><div class="tiny c-m">' + (c.anon ? 'Anonymous' : U(c.uid).role) + ' · ' + c.w + '</div></div><span class="pill ' + CHECK_ST[c.st] + '">' + c.st + '</span></div>';
    }).join('') + '</div>';
};

/* ================= DAILY CHECK-IN ================= */
var CHECKQ = [['Mental clarity', 'How mentally clear do you feel right now?', 'Very unclear', 'Very clear'], ['Emotional weight', 'How heavy does today feel to you?', 'Very heavy', 'Very light'],
  ['Support', 'How supported do you feel at this moment?', 'Not supported', 'Fully supported'], ['Forward confidence', 'How confident do you feel about what’s next?', 'Not confident', 'Very confident']];
SCR.checkin = function (p) {
  var a = p.a || (p.a = []), all = a.filter(function (x) { return x != null; }).length === 4;
  return topBar('Daily Check-in', '<span class="small c-m">1 minute</span>') +
    '<div class="pad"><h1 class="ttl-big">How are you<br><span class="c-b">feeling right now?</span></h1><p class="small c-m mt">Answer honestly. There’s no right response.</p></div>' +
    '<div class="mx col mt2" style="gap:12px">' + CHECKQ.map(function (q, i) {
      return '<div class="card"><b>' + q[0] + '</b><div class="small c-m">' + q[1] + '</div><div class="scale mt">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) {
        return '<button class="' + (a[i] != null && n <= a[i] ? 'on' : '') + '" style="--h:' + ((n - 1) * 12) + '" aria-label="' + n + ' of 10" ' + on(function () { a[i] = n; vib(6); refresh(); }) + '></button>';
      }).join('') + '</div><div class="row tiny c-m" style="justify-content:space-between;margin-top:6px"><span>' + q[2] + '</span>' + (a[i] != null ? '<b class="c-b">' + a[i] + '/10</b>' : '') + '<span>' + q[3] + '</span></div></div>';
    }).join('') + '</div>' +
    '<div class="preview"><button class="btn" ' + (all ? '' : 'disabled') + ' ' + on(function () {
      var avg = (a[0] + a[1] + a[2] + a[3]) / 4;
      ST.checked = avg >= 7.5 ? { e: '🤩', label: 'Confident', avg: avg } : avg >= 5 ? { e: '🙂', label: 'Ok', avg: avg } : { e: '😔', label: 'Not ok', avg: avg };
      if (ST.share !== 'Don’t share') DB.checkins.unshift({ uid: 'me', anon: ST.share === 'Anonymously', st: ST.checked.label, w: 'Just now' });
      vib(30); ST.stack.pop(); go('checkinDone'); // API_TODO: POST /checkins
    }) + '>' + (all ? 'Submit check-in' : 'Answer all 4 to continue') + '</button><button class="link" style="display:block;margin:12px auto 0" ' + on(back) + '>You can skip this anytime</button></div>';
};
SCR.checkinDone = function () {
  var ck = ST.checked || { e: '🙂', label: 'Ok', avg: 6 }, low = ck.avg < 5;
  return topBar('') + '<div class="pad" style="text-align:center;padding-top:10px"><div class="done-ring">' + ck.e + '</div>' +
    '<h1 class="ttl-big mt2">Thank you for<br>checking in.</h1><p class="c-m mt">You’re always in control of what Villaige notices or ignores.</p>' +
    '<div class="card mt2" style="text-align:left"><b class="small">Share this check-in with your Tribe</b><div class="tiny c-m" style="margin:2px 0 10px">Only your status is shared, never your answers.</div>' +
    tabs([['Anonymously', 'Anonymous'], ['With my name', 'With name'], ['Don’t share', 'Off']], ST.share, function (v) { ST.share = v; refresh(); }, 'sm') + '</div>' +
    (low ? '<div class="card mt" style="background:var(--green-soft);box-shadow:none;text-align:left"><div class="row"><span style="font-size:26px">🫶</span><div class="small grow"><b>It sounds like a heavy day.</b> A small connection can make it easier.</div></div></div>' : '') +
    '<div class="row mt2"><button class="btn ghost" ' + on(function () { reset('grow'); }) + '>Return home</button><button class="btn" ' + on(function () { ST.stack.pop(); go('support'); }) + '>Personal support</button></div></div>';
};

/* ================= CAREER EXPLORATION ================= */
var CAREER_CATS = [['💻', 'Technology'], ['🚚', 'Transport & Logistics'], ['📈', 'Business & Finance'], ['🩺', 'Healthcare'], ['🎓', 'Education'], ['🔬', 'Science'], ['⚙️', 'Engineering'], ['🎨', 'Creative Arts'], ['⚖️', 'Law & Public Service'], ['🔧', 'Skilled Trades'], ['🏨', 'Hospitality & Tourism']];
var CAREERS = {
  Technology: ['Product Manager', 'Software Engineer', 'Data Scientist', 'Cybersecurity Analyst', 'UI/UX Designer', 'AI Engineer', 'Cloud Architect', 'Web Designer', 'Network Administrator'],
  'Law & Public Service': ['Corporate Lawyer', 'Mediator', 'Policy Analyst', 'Judge', 'Legal Advisor', 'Diplomat', 'Public Prosecutor'],
  _: ['Analyst', 'Consultant', 'Specialist', 'Coordinator', 'Manager', 'Researcher', 'Advisor']
};
function careersOf(cat) { return CAREERS[cat] || CAREERS._.map(function (x) { return cat.split(' ')[0] + ' ' + x; }); }
function fitOf(name) { var s = CAREER_SIM.filter(function (x) { return x[0] === name; })[0]; return s ? s[1] : 62 + hashN(name) % 33; }
var CAREER_SIM = [['Product Manager', 91, 'Your assertiveness, collaborative spirit and love of learning map strongly to the decision-driven nature of product work.', ['Decision-making', 'Stakeholder comms', 'Roadmaps']],
  ['UI/UX Designer', 86, 'Your empathy and respect for others’ perspectives are core to designing products people love.', ['User research', 'Prototyping', 'Empathy']],
  ['Data Analyst', 80, 'Your curiosity and decisiveness suit the pattern-finding and storytelling side of data.', ['Critical thinking', 'Data storytelling', 'SQL / Excel']],
  ['Tech Lead', 74, 'Strong leadership readiness — deep technical mastery comes first.', ['Mentoring', 'Architecture', 'Code review']],
  ['Cybersecurity Analyst', 70, 'Your integrity fits the ethical core of security work; solo detail work needs practice.', ['Threat analysis', 'Ethics', 'Attention to detail']]];
SCR.careers = function (p) {
  return topBar('Career Exploration') + '<div class="pad"><h1 class="ttl-big">Explore paths<br><span class="c-b">without pressure</span></h1><p class="small c-m mt">Pick an area you’re curious about.</p></div>' +
    '<div class="catg mx mt2">' + CAREER_CATS.map(function (c) {
      return '<button class="cat tap ' + (p.cat === c[1] ? 'on' : '') + '" ' + on(function () { cur().p.cat = c[1]; refresh(); vib(6); }) + '><span class="e">' + c[0] + '</span><b>' + c[1] + '</b><span class="tiny c-m">' + (180 + hashN(c[1]) % 120) + ' careers</span></button>';
    }).join('') + '</div>' +
    '<div class="preview"><button class="btn" ' + (p.cat ? '' : 'disabled') + ' ' + on(function () { go('careerPick', { cat: p.cat }); }) + '>Next</button><p class="tiny c-m" style="text-align:center;margin-top:8px">You’re not choosing your future; just exploring it.</p></div>';
};
SCR.careerPick = function (p) {
  var list = careersOf(p.cat);
  return topBar('Career Exploration') + '<div class="mx"><div class="catbar">' + p.cat + '</div></div><div class="sec" style="margin-top:16px"><h3>Select a career</h3><span class="small c-m">' + list.length + ' shown</span></div>' +
    '<div class="list mx">' + list.map(function (c) { return '<div class="li tap" ' + on(function () { cur().p.sel = c; refresh(); vib(6); }) + '><div class="grow"><b class="small">' + c + '</b></div>' + (p.sel === c ? '<span class="c-b">' + ic('check', 's') + '</span>' : '<span class="rdo"></span>') + '</div>'; }).join('') + '</div>' +
    '<div class="preview"><button class="btn" ' + (p.sel ? '' : 'disabled') + ' ' + on(function () { go('careerReport', { cat: p.cat, c: p.sel }); }) + '>Explore this path</button></div>';
};
function fitRing(v, size) {
  var r = size / 2 - 9, L = 2 * Math.PI * r;
  return '<div class="fitr" style="width:' + size + 'px;height:' + size + 'px"><svg viewBox="0 0 ' + size + ' ' + size + '"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--line)" stroke-width="12"/><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="var(--blue)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + (L * v / 100) + ' ' + L + '"/></svg><div><span class="tiny b c-m">' + (v >= 75 ? 'HIGH FIT' : v >= 60 ? 'GOOD FIT' : 'LOW FIT') + '</span><b>' + v + '%</b></div></div>';
}
SCR.careerReport = function (p) {
  var c = p.c || 'Product Manager', v = p.v || fitOf(c), tab = p.tab || 'Career Info';
  var body;
  if (tab === 'Career Info') body = '<div class="kgrid">' + [['💰', 'Average salary', 'Rs ' + (180 + hashN(c) % 220) + 'K', 'per month'], ['📈', 'Job growth', '+' + (6 + hashN(c) % 9) + '%', 'next 5 years'], ['⏳', 'Experience needed', (1 + hashN(c) % 3) + '–' + (4 + hashN(c) % 3) + ' years', 'to get started'], ['🔥', 'Demand', ['High', 'Very high', 'Steady'][hashN(c) % 3], 'in job market']].map(function (x, i) {
    return '<div class="kpi" style="background:' + ['var(--green-soft)', 'var(--red-soft)', 'var(--amber-soft)', 'var(--sky-soft)'][i] + ';box-shadow:none"><div style="font-size:20px">' + x[0] + '</div><div class="l mt">' + x[1] + '</div><div class="v" style="font-size:20px">' + x[2] + '</div><div class="tiny c-m">' + x[3] + '</div></div>';
  }).join('') + '</div>';
  if (tab === 'Fit') body = '<div class="card"><b>What may help</b><ul class="ul">' + ['Learn the basics of the field’s core frameworks to build vocabulary early.', 'Seek internships or associate programmes for real-world exposure.', 'Practise with case studies — it builds comfort with ambiguity.'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
    '<div class="card mt" style="background:var(--sky-soft);box-shadow:none"><b>' + ic('star', 'xs') + ' Fit confidence</b><p class="small mt" style="margin-top:6px">Of all careers explored, ' + c + ' is one of your strongest matches. Your warmth, decisiveness and drive for growth are the qualities that set the best apart.</p></div>';
  if (tab === 'Tips') body = '<div class="card" style="background:var(--green-soft);box-shadow:none"><b>Your strengths</b><div class="wrapchips mt">' + ['Strong communication', 'Collaborative mindset', 'Growth-oriented'].map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div></div>' +
    '<div class="card mt" style="background:var(--red-soft);box-shadow:none"><b>Potential challenges</b><ul class="ul"><li>May overlook others’ input at times</li><li>Risk of overconfidence in decisions</li></ul></div>' +
    '<div class="card mt" style="background:var(--amber-soft);box-shadow:none"><b>Do this next</b><ul class="ul"><li>Practise active listening in team discussions</li><li>Build deep skills, not just surface knowledge</li><li>Ask peers for regular feedback</li></ul></div>';
  return topBar('Career report', '<button class="ibtn" aria-label="Download" ' + on(function () { toast('Report saved to Downloads'); }) + '>' + ic('download', 's') + '</button><button class="ibtn" aria-label="Share" ' + on(function () { toast('Report link copied'); }) + '>' + ic('share', 's') + '</button>') +
    '<div class="mx"><div class="catbar">' + (p.cat || 'Technology') + '</div></div>' +
    '<div style="text-align:center;margin-top:14px"><div class="small c-b b">' + c + '</div><h2 style="font-size:20px">Fit Confidence Meter</h2><div style="display:flex;justify-content:center;margin-top:12px">' + fitRing(v, 168) + '</div>' +
    '<p class="small c-m pad mt">Your personality aligns ' + (v >= 75 ? 'strongly' : 'well') + ' with ' + c + ' roles.</p></div>' +
    '<div class="mx mt2">' + tabs([['Career Info', 'Career info'], ['Fit', 'Fit'], ['Tips', 'Next steps']], tab, function (x) { cur().p.tab = x; refresh(); }) + '</div><div class="mx mt">' + body + '</div>' +
    '<div class="row mx mt2"><button class="btn ghost" ' + on(function () { go('careerSimilar', { cat: p.cat, c: c }); }) + '>Similar careers</button><button class="btn" ' + on(function () { go('careerCompare', { cat: p.cat, a: c }); }) + '>Compare career</button></div>';
};
function simCard(s, cat) {
  return '<div class="card"><div class="row" style="justify-content:space-between"><b>' + s[0] + '</b><span class="pill sky">' + s[1] + '% fit</span></div><div class="cap" style="margin-top:10px"><i style="width:' + s[1] + '%"></i></div>' +
    '<p class="small c-m mt">' + s[2] + '</p><div class="wrapchips mt">' + s[3].map(function (x) { return '<span class="pill">' + x + '</span>'; }).join('') + '</div>' +
    '<button class="link mt" ' + on(function () { go('careerReport', { cat: cat, c: s[0], v: s[1] }); }) + '>View full report ' + ic('right', 'xs') + '</button></div>';
}
SCR.careerSimilar = function (p) {
  return topBar('Similar careers') + '<div class="pad"><h1 class="ttl-big">Explore similar<br><span class="c-b">paths without pressure</span></h1></div>' +
    '<div class="mx mt2"><div class="catbar">' + (p.cat || 'Technology') + '</div></div><div class="mx col mt" style="gap:12px">' + CAREER_SIM.map(function (s) { return simCard(s, p.cat); }).join('') + '</div>';
};
SCR.careerCompare = function (p) {
  var a = p.a || 'Product Manager', list = careersOf(p.cat || 'Technology').filter(function (x) { return x !== a; });
  if (p.done) {
    var A = CAREER_SIM.filter(function (s) { return s[0] === a; })[0] || [a, fitOf(a), 'A strong match for your personality and goals.', ['Communication', 'Leadership', 'Growth']];
    var B = CAREER_SIM.filter(function (s) { return s[0] === p.b; })[0] || [p.b, fitOf(p.b), 'A good match — some skills need practice first.', ['Focus', 'Analysis', 'Patience']];
    return topBar('Compare careers') + '<div class="mx"><div class="catbar">' + (p.cat || 'Technology') + '</div></div>' +
      '<p class="tiny c-m b mx" style="margin:16px 16px 8px">YOUR FIRST CHOICE</p><div class="mx">' + simCard(A, p.cat) + '</div>' +
      '<p class="tiny c-m b mx" style="margin:16px 16px 8px">YOUR SECOND CHOICE</p><div class="mx">' + simCard(B, p.cat) + '</div>' +
      '<div class="card mx mt2" style="text-align:center"><div style="font-size:30px">🤔</div><b>Still confused?</b><p class="small c-m">Talk to someone who can guide you.</p><button class="btn mt" ' + on(function () { go('instSupport', { kind: 'career' }); }) + '>' + ic('building', 's') + ' Get institutional support</button></div>';
  }
  return topBar('Compare careers') + '<div class="pad"><h1 class="ttl-big">Compare career<br><span class="c-b">paths without pressure</span></h1></div>' +
    '<p class="tiny c-m b mx" style="margin:18px 16px 8px">YOUR FIRST CHOICE</p><div class="mx"><span class="chip on">' + a + '</span></div>' +
    '<p class="tiny c-m b mx" style="margin:18px 16px 8px">SELECT YOUR SECOND CHOICE</p><div class="list mx">' + list.map(function (c) { return '<div class="li tap" ' + on(function () { cur().p.b = c; refresh(); vib(6); }) + '><b class="small grow">' + c + '</b>' + (p.b === c ? '<span class="c-b">' + ic('check', 's') + '</span>' : '<span class="rdo"></span>') + '</div>'; }).join('') + '</div>' +
    '<div class="preview"><button class="btn" ' + (p.b ? '' : 'disabled') + ' ' + on(function () { cur().p.done = 1; render('fade'); APP.querySelector('.scr').scrollTop = 0; }) + '>Compare</button></div>';
};

/* ================= INSTITUTIONAL SUPPORT ================= */
SCR.instSupport = function (p) {
  var kind = p.kind || 'career', w = kind === 'career' ? 'career' : 'wellbeing';
  var opt = function (t, prev) {
    return '<div class="card mt"><b>' + t + '</b><div class="prevb"><span class="tiny c-m">Message preview</span><p class="small">“' + prev + '”</p></div><button class="btn sm soft" style="margin-left:auto;display:flex" ' + on(function () { confirmSheet('Send this request?', 'Student support services will receive: “' + prev + '”', 'Approve and send', function () { reset('grow'); toast('Request sent · they’ll reach out soon'); }); }) + '>Approve and send</button></div>';
  };
  return topBar('Institutional support') + '<div class="pad"><h1 class="ttl-big">Would you like<br><span class="c-b">additional ' + w + ' support?</span></h1><p class="small c-m mt">You decide how much is shared.</p></div>' +
    '<div class="mx mt">' + opt('Notify anonymously', 'Someone from Lahore has opted to receive ' + w + ' support resources today.') + opt('Notify with my name', DB.me.first + ' has requested a ' + w + ' check-in from support services.') + '</div>' +
    '<div class="mx mt2"><button class="btn ghost" ' + on(back) + '>Don’t notify anyone</button></div>';
};

/* ================= PERSONAL SUPPORT ================= */
SCR.support = function () {
  var c = function (ico, t, d, fn, bg, fg) { return '<button class="sup tap" ' + on(fn) + '><span class="ic" style="background:' + bg + ';color:' + fg + '">' + ic(ico) + '</span><b>' + t + '</b>' + (d ? '<span class="tiny c-m">' + d + '</span>' : '') + '</button>'; };
  return topBar('Personal support') + '<div class="pad"><h1 class="ttl-big">You don’t have to<br><span class="c-b">handle everything alone</span></h1></div>' +
    '<div class="sec"><h3>Some moments feel easier with a small connection</h3></div><div class="gtiles mx">' +
    c('msg', 'Text someone I trust', 'Pick a gentle message', function () { go('trustText'); }, 'var(--sky-soft)', 'var(--blue)') + c('phone', 'Call someone I trust', 'Hear a familiar voice', trustCall, 'var(--green-soft)', 'var(--green)') + '</div>' +
    '<div class="sec"><h3>You’re in control of what happens next</h3></div><div class="gtiles mx">' +
    c('spark', 'Self-support nudge', 'One small idea', function () { go('nudge'); }, 'var(--amber-soft)', '#B26B00') + c('building', 'Institutional support', 'Without sharing your feelings', function () { go('instSupport', { kind: 'wellbeing' }); }, 'var(--chip)', 'var(--text)') + '</div>' +
    '<div class="mx mt2"><button class="btn ghost" ' + on(back) + '>Not right now</button></div>';
};
function trustPeople() { return ['u1', 'u3', 'u5', 'u2', 'u11'].filter(function (k) { return DB.users[k].tribe; }); }
function trustCall() {
  sheet('<h3>Call someone you trust</h3><p class="small c-m" style="margin:4px 0 14px">Opens your phone’s dialer. Nothing happens until you press call.</p><div class="list" style="box-shadow:none;border:1px solid var(--line)">' + trustPeople().map(function (k) {
    return '<a class="li tap" style="color:inherit;text-decoration:none" href="tel:' + (U(k).phone || '+923001234567').replace(/\s/g, '') + '">' + av(k, 44, { mood: 1 }) + '<div class="grow"><b class="small">' + U(k).name + '</b><div class="tiny c-m">' + U(k).role + '</div></div><span class="playb" style="background:var(--green);color:#fff">' + ic('phone', 's') + '</span></a>';
  }).join('') + '</div>');
}
var TRUST_MSGS = [['Low-intensity', 'Hey, just checking in. Thought of you today.'], ['Medium-intensity', 'Hi, I’m feeling a bit off and could use a familiar voice.'], ['Connection-forward', 'Would you like to catch up later today? No pressure.']];
SCR.trustText = function (p) {
  var sel = p.sel == null ? 0 : p.sel, to = p.to || trustPeople()[0];
  return topBar('Text someone I trust') + '<div class="pad"><h1 class="ttl-big">Choose a message</h1><p class="small c-m">You can edit it.</p></div>' +
    '<div class="mx col mt" style="gap:8px">' + TRUST_MSGS.map(function (m, i) { return '<button class="opt ' + (sel === i ? 'on' : '') + '" ' + on(function () { cur().p.sel = i; cur().p.txt = null; refresh(); vib(6); }) + '><span class="tiny c-m" style="display:block">' + m[0] + '</span>“' + m[1] + '”</button>'; }).join('') + '</div>' +
    '<p class="tiny c-m b mx" style="margin:18px 16px 8px">YOUR MESSAGE · SHORT. NATURAL. NO EXPLANATION NEEDED.</p><div class="card flat mx" style="padding:12px 14px"><textarea id="tt" style="width:100%;min-height:70px;resize:none">' + esc(p.txt || TRUST_MSGS[sel][1]) + '</textarea></div>' +
    '<p class="tiny c-m b mx" style="margin:18px 16px 8px">SEND TO</p><div class="stories">' + trustPeople().map(function (k) { return '<div class="story tap" ' + on(function () { cur().p.txt = APP.querySelector('#tt').value; cur().p.to = k; refresh(); }) + '><div class="pick ' + (to === k ? 'on' : '') + '">' + av(k, 54) + '</div><span class="ell">' + first(k) + '</span></div>'; }).join('') + '</div>' +
    '<div class="preview"><button class="btn" ' + on(function () {
      var t = APP.querySelector('#tt').value.trim(); if (!t) return;
      var c = DB.chats.filter(function (x) { return x.uid === to; })[0]; if (!c) { c = { uid: to, unread: 0, when: 'now', msgs: [] }; DB.chats.unshift(c); }
      c.msgs.push({ me: 1, t: t, at: 'now', mt: DB.me.mood + ' ' + DB.me.moodTxt }); c.when = 'now'; vib(30);
      ST.stack.pop(); go('chat', { id: to }); toast('Sent to ' + first(to));
    }) + '>' + ic('send', 's') + ' Send to ' + first(to) + '</button><p class="tiny c-m" style="text-align:center;margin-top:8px">Nothing is sent until you tap Send.</p></div>';
};
var NUDGES = [['activity', 'Suggest activity', 'Let’s redirect your energy.', 'var(--green-soft)', 'var(--green)'], ['film', 'Suggest movie', 'Let’s redirect your imagination.', 'var(--sky-soft)', 'var(--blue)'],
  ['globe', 'Suggest documentary', 'Let’s redirect your curiosity.', 'var(--chip)', 'var(--text)'], ['music', 'Suggest music', 'Let’s redirect your mood.', 'var(--red-soft)', 'var(--red)'], ['spark', 'Surprise me', 'Let’s redirect your attention.', 'var(--amber-soft)', '#B26B00']];
function nudgeBody(i, seed) {
  var A = ['Take a gentle 15-minute walk where the air is breezy, letting the trees shade your path.', 'Make a cup of chai and drink it slowly, phone face down.', 'Stretch for 5 minutes — neck, shoulders, back.'];
  var poster = function (list) { return '<div class="posters">' + list.map(function (x) { return '<div><div class="pst"><img src="' + IMG(x[1], 200, 300) + '" alt="" onerror="this.remove()"></div><span class="tiny b ell">' + x[0] + '</span></div>'; }).join('') + '</div>'; };
  if (i === 0) return '<p class="small">' + A[seed % 3] + '</p>';
  if (i === 1) return '<p class="tiny c-m">Top picks aligned with your current mindset.</p>' + poster([['Inside Out', 1062], ['Paddington 2', 1025], ['The Intern', 1080], ['Up', 1074]]);
  if (i === 2) return '<p class="tiny c-m">Curated choices for your current curiosity.</p>' + poster([['Our Planet', 1018], ['The Mind, Explained', 1050], ['Chef’s Table', 292], ['Night on Earth', 1022]]);
  if (i === 3) return '<p class="tiny c-m">Genres matched with your current mood.</p><div class="wrapchips mt">' + ['Lo-fi', 'Sufi', 'Acoustic', 'Coke Studio calm'].map(function (x) { return '<span class="chip">🎵 ' + x + '</span>'; }).join('') + '</div>';
  return '<p class="small">How about a quick moment to refresh yourself with a glass of water? 💧</p>';
}
SCR.nudge = function (p) {
  var o = p.o, seed = p.seed || 0;
  return topBar('Self-support nudge') + '<div class="pad"><h1 class="ttl-big">A small pause<br><span class="c-b">might help</span></h1></div>' +
    '<div class="mx col mt2" style="gap:10px">' + NUDGES.map(function (n, i) {
      return '<div class="nud ' + (o === i ? 'open' : '') + '"><button class="row tap" style="width:100%;text-align:left" ' + on(function () { cur().p.o = o === i ? null : i; cur().p.seed = seed + 1; vib(6); refresh(); }) + '><span class="ic" style="background:' + n[3] + ';color:' + n[4] + '">' + ic(n[0], 's') + '</span><span class="grow"><b class="small">' + n[1] + '</b><span class="tiny c-m" style="display:block">' + n[2] + '</span></span>' + ic(o === i ? 'down' : 'right', 's c-m') + '</button>' +
        (o === i ? '<div class="nb2">' + nudgeBody(i, seed) + '</div>' : '') + '</div>';
    }).join('') + '</div><p class="tiny c-m" style="text-align:center;margin-top:16px">No stacking. No overwhelm. One suggestion at a time.</p>';
};

