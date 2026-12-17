/* Villaige v6: match bar colour spectrum, Rank, and the "View more" match details page */

/* v7: each person has a fixed 1–100% match per filter */
function matchPct(k, f) { return hashN(U(k).name + '|' + f + '|mp') % 100 + 1; }
/* v7: short reaction on the match box. high (70+) confetti, medium (40–69) nod, low (<40) shrug */
function matchFx(sh, pct) {
  var mb = sh && sh.querySelector('.mbar'); if (!mb) return;
  var lv = pct >= 70 ? 'hi' : pct >= 40 ? 'md' : 'lo', fx = document.createElement('div');
  fx.className = 'mfx ' + lv;
  var h = '<span class="mfe">' + (lv === 'hi' ? '🎉' : lv === 'md' ? '🙂' : '😕') + '</span>';
  if (lv === 'hi') { var C = ['var(--red)', 'var(--amber)', 'var(--green)', 'var(--blue)']; for (var i = 0; i < 22; i++) { var a = Math.random() * Math.PI * 2, r = 50 + Math.random() * 90; h += '<i style="background:' + C[i % 4] + ';--x:' + Math.round(Math.cos(a) * r) + 'px;--y:' + Math.round(Math.sin(a) * r - 30) + 'px;--r:' + Math.round(Math.random() * 540) + 'deg;animation-delay:' + (Math.random() * .25).toFixed(2) + 's"></i>'; } }
  fx.innerHTML = h; mb.classList.add('fx-' + lv); mb.appendChild(fx);
  vib(lv === 'hi' ? 40 : 12);
  setTimeout(function () { fx.remove(); mb.classList.remove('fx-' + lv); }, lv === 'hi' ? 2200 : 1700);
}
/* red → orange → green → blue across the full width, filled up to pct */
function specBar(pct, style) {
  return '<div class="cap spec" style="' + (style || '') + '"><i style="width:' + pct + '%;background-size:' + (10000 / Math.max(pct, 1)) + '% 100%"></i></div>';
}

/* ---------- data points (demo values, stable per person) ---------- */
var LV8 = ['Slight', 'Mild', 'Gentle', 'Considerable', 'Substantial', 'Significant', 'Marked', 'Intense'];
var LVN = { Slight: 1, Mild: 2, Light: 2, Gentle: 2, Considerable: 3, Substantial: 4, Significant: 4, Marked: 4, Intense: 5 };
var PT_HINT = {
  Passive: 'They may typically avoid conflict and tend to be non-confrontational.',
  Assertive: 'They may say clearly what they want and expect the same from you.',
  Analytical: 'They may want facts and time to think before deciding.',
  Expressive: 'They may share feelings openly and enjoy lively conversations.',
  Amiable: 'They may value harmony and go out of their way to keep things friendly.',
  Dominant: 'They may like to take charge and set the direction.',
  Supportive: 'They may put your needs first and back you up.',
  'Easy-going': 'They may go with the flow and rarely get upset.',
  Loyal: 'They may stand by you once they trust you.'
};
var PC_HINT = { Low: 'Little effort or strategy required.', Medium: 'Some patience and a clear reason will help.', High: 'Needs a well-planned approach.', 'Very high': 'Expect to work hard to change their mind.' };
var CG_MSG = { Contradictory: 'You may get disappointed sooner or later.', Complementary: 'You fill each other’s gaps well.', Similar: 'You think alike, so it’s easy to get along.', Balanced: 'A steady give-and-take connection.', Mixed: 'Some days great, some days hard.' };
var HEALTH = { Excellent: ['green', 'Highly recommended.'], Good: ['green', 'Recommended.'], OK: ['amber', 'Go slow and keep it light.'], Poor: ['red', 'Not recommended.'] };

function cardVal(k, f, label) { var r = (cardRows(k)[f] || []).filter(function (x) { return x[0] === label; })[0]; return r && r[1]; }
function urgeLv(k, n) {
  var same = { Talk: 'Converse', Compete: 'Challenge', Dominate: 'Dominate', Socialize: 'Socialize' }[n];
  return same ? pk(k, LV, same) : pk(k, LV8, 'u' + n);
}
function tone(v) {
  if (/negative|poor|below average|contradictory|not matched|not recommended/i.test(v)) return 'red-t';
  if (/positive|excellent|very good|^good$|complementary|^matched$|compatible$/i.test(v)) return 'green-t';
  return '';
}
function mdata(k, f, pct) {
  var u = U(k), hi = pct >= 85, hs = pk(k, ['Good to go', 'Good to go', 'Warning'], 'hs');
  var pt = cardVal(k, f, 'Personality type') || pk(k, ['Passive', 'Assertive', 'Analytical', 'Expressive', 'Amiable'], 'pt2');
  var pc = pk(k, ['Low', 'Medium', 'High', 'Very high'], 'p');
  var cg = pk(k, ['Contradictory', 'Complementary', 'Similar', 'Balanced', 'Mixed'], 'cg');
  var h = hs === 'Good to go' ? pk(k, ['Excellent', 'Good'], 'h2') : pk(k, ['OK', 'Poor'], 'h2');
  var ml = hi ? ['Moderate', 'High', 'Very high'] : ['Low', 'Limited', 'Moderate', 'High'];
  return {
    actAs: pk(k, ['Potentially Obedient', 'Potentially Supportive', 'Potentially Competitive', 'Potentially Protective', 'Potentially Independent'], 'aa'),
    psych: pk(k, ['Significantly Follower', 'Moderately Follower', 'Balanced', 'Moderately Leader', 'Significantly Leader'], 'ps'),
    ptype: pt, phint: PT_HINT[pt] || '',
    pmode: pk(k, ['Beginner', 'Intermediate', 'Advanced', 'Expert'], 'pm'),
    impact: cardVal(k, f, 'Persona impact') || pk(k, ['Significantly Negative', 'Slightly Negative', 'Neutral', 'Slightly Positive', 'Significantly Positive'], 'im'),
    esteem: pk(k, ['Balanced', 'Marked', 'High', 'Quiet'], 'se'),
    charac: pk(k, ['Apologetic', 'Generous', 'Protective', 'Curious', 'Straightforward', 'Cautious'], 'ch'),
    philo: pk(k, ['Desire to be liked by you', 'Desire to lead you', 'Desire to learn from you', 'Desire to win with you', 'Desire to help you'], 'ph'),
    belief: pk(k, ['Risk-averse', 'Risk-taking', 'Practical', 'Idealistic'], 'be'),
    diff: pk(k, ['Relatively Manageable', 'Manageable', 'Moderately complicated', 'Complicated'], 'dl'),
    pc: pc, pchint: PC_HINT[pc],
    cg: cg, cqThem: pk(k, ['Below Average', 'Average', 'Good', 'Very Good', 'Excellent'], 'q1'), cqYou: pk(k, ['Average', 'Good', 'Very Good', 'Excellent'], 'q2'), cmsg: CG_MSG[cg],
    health: h, hcol: HEALTH[h][0], hmsg: HEALTH[h][1],
    mood: u.mood + ' ' + u.moodTxt, focus: pk(k, ['Satisfactory', 'Distracted', 'Sharp'], 'fo'),
    deep: pk(k, ['Calmly Analytical', 'Guiltily Analytical', 'Happily Social', 'Quietly Focused', 'Restlessly Creative'], 'dm'), stat: u.stat || 'NEW',
    sAdapt: pk(k, hi ? ['Matched', 'Matched', 'Partly matched'] : ['Matched', 'Partly matched', 'Not matched'], 'sa'),
    sInt: pk(k, ['Low', 'Moderate', 'High'], 'si'), sFreq: pk(k, hi ? ['Compatible', 'Compatible', 'Somewhat compatible'] : ['Compatible', 'Somewhat compatible', 'Different'], 'sf'),
    tMatch: pk(k, ml, 'tm'), pMatch: pk(k, ml, 'pm2'), bMatch: pk(k, ml, 'bm'),
    compat: pct >= 90 ? 'Excellent' : pct >= 80 ? 'Good' : pct >= 70 ? 'Average' : 'Low'
  };
}

/* which data points each match type shows on its details page */
var MSECT = {
  Friendship: ['gen', 'now', ['per', 'ptype', 'pmode', 'esteem'], ['urg', 'Socialize', 'Talk', 'Give', 'Take', 'Forgive', 'Respect'], 'beh', 'con'],
  Relationship: ['gen', 'sex', ['per', 'actAs', 'psych', 'ptype', 'pmode', 'impact', 'esteem'], ['urg', 'Dominate', 'Follow', 'Compete', 'Socialize', 'Talk', 'Respect', 'Forgive', 'Give', 'Take'], 'beh', 'con', 'dif'],
  Partnership: ['gen', ['per', 'actAs', 'psych', 'ptype', 'pmode', 'impact'], ['urg', 'Dominate', 'Follow', 'Pay', 'Compete', 'Respect', 'Give', 'Take'], 'beh', 'dif', 'con'],
  'Co-founder': ['gen', ['per', 'actAs', 'psych', 'ptype', 'pmode', 'impact', 'esteem'], ['urg', 'Dominate', 'Follow', 'Compete', 'Pay', 'Give', 'Take', 'Respect'], 'beh', 'dif', 'con'],
  Interaction: ['hea', 'now', 'dif', 'con', ['urg', 'Talk', 'Socialize', 'Forgive', 'Respect'], 'beh']
};
var PLBL = { actAs: 'May act as', psych: 'Psychology type', ptype: 'Personality type', pmode: 'Personality mode', impact: 'Impact on you', esteem: 'Self-esteem' };

function kvRows(rows) {
  return '<div class="kvg">' + rows.map(function (r) { return '<div' + (r[2] ? ' class="wide"' : '') + '><span>' + r[0] + '</span><b class="' + tone(r[1]) + '">' + r[1] + '</b></div>'; }).join('') + '</div>';
}
function msec(title, sub, body) { return '<div class="card mx mt mds"><b>' + title + '</b>' + (sub ? '<div class="tiny c-m">' + sub + '</div>' : '') + body + '</div>'; }
function mnote(t, cls) { return '<div class="tipb ' + (cls || '') + '">' + ic('info', 's') + '<span>' + t + '</span></div>'; }

SCR.matchmore = function (p) {
  var k = p.id, f = p.f || 'Friendship', u = U(k), pct = p.pct || u.match || 80, d = mdata(k, f, pct), nm = first(k);
  var body = MSECT[f].map(function (s) {
    var key = Array.isArray(s) ? s[0] : s;
    if (key === 'gen') return msec('General match', 'Between you and ' + nm, kvRows([['Temperament', d.tMatch], ['Personality', d.pMatch], ['Behaviour', d.bMatch], ['Compatibility', d.compat]]));
    if (key === 'sex') return msec('Intimacy match', 'Between you and ' + nm, kvRows([['Sexual adaptability', d.sAdapt], ['Intimacy level', d.sInt], ['Sexual frequency', d.sFreq, 1]]));
    if (key === 'per') return msec('Personality & psychology', nm + ' relative to you', kvRows(s.slice(1).map(function (x) { return [PLBL[x], d[x]]; })) + (s.indexOf('ptype') > -1 && d.phint ? mnote(d.phint, 'sky') : ''));
    if (key === 'urg') return msec('Internal urges', 'How strongly ' + nm + ' feels the urge to…', '<div class="urg2">' + s.slice(1).map(function (n) { var lv = urgeLv(k, n), w = LVN[lv] || 3; return '<div><span>' + n + '</span><b>' + lv + '</b><i class="lvl">' + [1, 2, 3, 4, 5].map(function (j) { return '<em class="' + (j <= w ? 'on' : '') + '"></em>'; }).join('') + '</i></div>'; }).join('') + '</div>');
    if (key === 'beh') return msec('Behaviour', nm + ' relative to you', kvRows(f === 'Interaction' ? [['Characteristic', d.charac], ['Philosophy', d.philo, 1]] : [['Characteristic', d.charac], ['Belief', d.belief], ['Philosophy', d.philo, 1]]));
    if (key === 'dif') return msec('Difficulty & persuasion', 'How easy ' + nm + ' is to deal with', kvRows([['Difficulty level', d.diff], ['Persuasion complexity', d.pc]]) + mnote(d.pchint, 'sky'));
    if (key === 'con') return msec('Connection', 'Between you and ' + nm, kvRows([['Connection genre', d.cg, 1], ['Their connection with you', d.cqThem], ['Your connection with them', d.cqYou]]) + mnote(d.cmsg, d.cg === 'Contradictory' ? 'red' : 'sky'));
    if (key === 'hea') return msec('Interaction health', 'Should you interact right now?', '<div class="hrow mt"><span class="hdot ' + d.hcol + '"></span><div class="grow"><b>' + d.health + '</b><div class="tiny c-m">' + d.hmsg + '</div></div><span class="pill ' + d.hcol + '">' + d.hcol.charAt(0).toUpperCase() + d.hcol.slice(1).replace('Amber', 'Orange') + '</span></div>');
    if (key === 'now') return msec('Right now', nm + '’s current state', kvRows([['Mood', d.mood], ['Focus', d.focus], ['Deep mood', d.deep], ['Status', d.stat]]));
    return '';
  }).join('');
  return topBar(f + ' match') +
    '<div class="card mx"><div class="row">' + av(k, 56, { mood: 1 }) + '<div class="grow"><div class="row" style="gap:6px"><b class="ell" style="font-size:17px">' + u.name + (u.age ? ', ' + u.age : '') + '</b>' + (u.verified ? '<span class="c-b">' + ic('badge', 's') + '</span>' : '') + '</div><div class="small c-m">' + (u.tribe ? u.role + ' · ' + u.group : u.prof) + '</div></div></div>' +
    '<div class="mbar mt"><div class="row" style="justify-content:space-between"><b class="small row" style="gap:6px">' + pic(f) + f + ' match</b><b class="c-b">' + pct + '%</b></div>' + specBar(pct, 'margin-top:8px') + '</div></div>' +
    body +
    '<div class="row mx mt2"><button class="btn ghost" ' + on(function () { go('chat', { id: k }); }) + '>' + ic('msg', 's') + (u.tribe ? ' Message' : ' Say hi') + '</button><button class="btn ghost" ' + on(function () { openCompare(k, f); }) + '>' + ic('compare', 's') + ' Compare</button></div>' +
    '<div class="disc">' + ic('info', 'xs') + ' For entertainment only. Results can be wrong.</div>';
};
