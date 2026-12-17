// Villaige demo data. Replace with API calls later (search API_TODO in the app files).
var P = function (g, n) { return 'https://randomuser.me/api/portraits/' + g + '/' + n + '.jpg'; };
var IMG = function (id, w, h) { return 'https://picsum.photos/id/' + id + '/' + (w || 800) + '/' + (h || 600); };

var DB = {
  me: { id: 'me', name: 'Umer Saeed', first: 'Umer', handle: '@umer.saeed', vid: 'VLG-4821-7730', photo: P('men', 32), cover: IMG(1015, 900, 500),
        city: 'Lahore, Pakistan', prof: 'Lawyer', status: 'Building something new ⚖️', mood: '😌', moodTxt: 'Relaxed', moodLeft: 74,
        score: 4820, gravity: 780, appreciations: 126, complaints: 2, violations: 0, rank: 14, verified: 1, stat: 'WRESTLER', audio: null, audioLen: 0, video: null,
        fav: { film: 'The Pursuit of Happyness', person: 'Abdul Sattar Edhi', place: 'Hunza Valley' } },
  users: {
    u1: { name: 'Sara Khan', photo: P('women', 44), cover: IMG(1018), role: 'Sister', group: 'Family', prof: 'Designer', city: 'Dubai, UAE', mood: '🤩', moodTxt: 'Excited', moodLeft: 52, gravity: 822, score: 6120, stat: 'ROCKSTAR', status: 'New studio loading…', online: 1, tribe: 1, loc: 'Downtown Dubai', track: 1, verified: 1, video: 'https://youtu.be/aqz-KE-bpKQ' },
    u2: { name: 'Ali Cheema', photo: P('men', 46), cover: IMG(1043), role: 'Brother', group: 'Family', prof: 'Banker', city: 'Islamabad', mood: '😊', moodTxt: 'Happy', moodLeft: 30, gravity: 611, score: 3980, stat: 'HAPPY', diff: 'PRO', status: 'Coffee first ☕', online: 1, tribe: 1, loc: 'F-7 Markaz', track: 1, verified: 1, video: 'https://youtu.be/aqz-KE-bpKQ' },
    u3: { name: 'Ayesha Malik', photo: P('women', 68), cover: IMG(1039), role: 'Best Friend', group: 'Secret Keepers', prof: 'Journalist', city: 'Lahore', mood: '😢', moodTxt: 'Sad', moodLeft: 95, gravity: 99, score: 5210, stat: 'SAD', diff: 'VULNERABLE', status: 'Need a break', online: 0, tribe: 1, loc: 'Gulberg' },
    u4: { name: 'Hamza Raza', photo: P('men', 75), cover: IMG(1048), role: 'Colleague', group: 'Just Friends', prof: 'Engineer', city: 'Lahore', mood: '💼', moodTxt: 'Working', moodLeft: 120, gravity: 664, score: 2890, stat: 'WRESTLER', status: 'Ship it 🚀', online: 1, tribe: 1, loc: 'Arfa Tower' },
    u5: { name: 'Zara Ahmed', photo: P('women', 65), cover: IMG(1050), role: 'Friend', group: 'Just Friends', prof: 'Doctor', city: 'Karachi', mood: '😴', moodTxt: 'Sleepy', moodLeft: 40, gravity: 903, score: 9940, stat: 'ROCKSTAR', diff: 'PRO', status: 'Night shift done', online: 0, tribe: 1, loc: 'Clifton', track: 1, verified: 1 },
    u6: { name: 'Bilal Qureshi', photo: P('men', 22), cover: IMG(1036), role: 'Neighbor', group: 'Just Friends', prof: 'Architect', city: 'Lahore', mood: '🏏', moodTxt: 'Playing', moodLeft: 60, gravity: 742, score: 3340, stat: 'PLAYER', status: 'Sunday cricket?', online: 1, tribe: 1, loc: 'DHA Phase 5', dist: 22, match: 88, purp: ['Friendship', 'Interaction'], traits: ['Sporty', 'Loyal'] },
    u7: { name: 'Hina Javed', photo: P('women', 12), cover: IMG(1057), role: 'Cousin', group: 'Family', prof: 'Teacher', city: 'Multan', mood: '🙂', moodTxt: 'Good', moodLeft: 80, gravity: 690, score: 4100, stat: 'HAPPY', diff: 'AMATEUR', status: 'Good morning ☀️', online: 0, tribe: 1, loc: 'Cantt', track: 1 },
    u8: { name: 'Usman Tariq', photo: P('men', 52), cover: IMG(1067), role: 'Friend', group: 'Just Friends', prof: 'Pilot', city: 'Islamabad', mood: '✈️', moodTxt: 'Travelling', moodLeft: 200, gravity: 771, score: 4560, stat: 'EXPLORER', status: 'Above the clouds', online: 0, tribe: 1, loc: 'In flight' },
    u9: { name: 'Mahnoor Ali', photo: P('women', 90), cover: IMG(1069), role: 'Colleague', group: 'Just Friends', prof: 'Marketing', city: 'Lahore', mood: '🤔', moodTxt: 'Thoughtful', moodLeft: 25, gravity: 815, score: 8870, stat: 'ROCKSTAR', diff: 'PRO', status: 'Campaign week', online: 1, tribe: 1, loc: 'MM Alam Rd', verified: 1, dist: 28, match: 90, purp: ['Friendship', 'Partnership'], traits: ['Creative', 'Driven'], video: 'https://youtu.be/aqz-KE-bpKQ' },
    u10: { name: 'Daniyal Shah', photo: P('men', 85), cover: IMG(1074), role: 'Friend', group: 'Just Friends', prof: 'Founder', city: 'Karachi', mood: '🔥', moodTxt: 'Motivated', moodLeft: 140, gravity: 884, score: 9210, stat: 'WRESTLER', status: 'Hiring co-founders', online: 1, tribe: 1, loc: 'Shahrah-e-Faisal', verified: 1, video: 'https://youtu.be/aqz-KE-bpKQ' },
    u11: { name: 'Shamim Begum', photo: null, cover: IMG(1059), role: 'Grandmother', group: 'Family', prof: 'Retired teacher', city: 'Lahore', mood: '🙂', moodTxt: 'Good', moodLeft: 60, gravity: 540, score: 0, stat: 'CALM', diff: 'AMATEUR', status: 'Not on Villaige yet', online: 0, tribe: 1, loc: 'Model Town', created: 1, phone: '+92 300 4455667' },
    // outside the Tribe (scans)
    o1: { name: 'Noor Fatima', age: 26, photo: P('women', 33), cover: IMG(1027), prof: 'Product Designer', city: 'Lahore', mood: '☕', moodTxt: 'Chilling', gravity: 790, score: 5400, dist: 12, match: 92, traits: ['Creative', 'Calm', 'Curious'], purp: ['Friendship', 'Relationship', 'Interaction'], tribe: 0, verified: 1, stat: 'HAPPY', status: 'Coffee and sketches' },
    o2: { name: 'Faris Iqbal', age: 29, photo: P('men', 11), cover: IMG(1035), prof: 'Developer', city: 'Lahore', mood: '🎧', moodTxt: 'Listening', gravity: 640, score: 2100, dist: 18, match: 86, traits: ['Logical', 'Night owl', 'Gamer'], purp: ['Friendship', 'Partnership', 'Interaction'], tribe: 0, stat: 'PLAYER', status: 'Ranked games tonight' },
    o3: { name: 'Laiba Hassan', age: 24, photo: P('women', 26), cover: IMG(1044), prof: 'Photographer', city: 'Lahore', mood: '📸', moodTxt: 'Exploring', gravity: 830, score: 6900, dist: 24, match: 81, traits: ['Adventurous', 'Kind', 'Visual'], purp: ['Friendship', 'Relationship', 'Partnership'], tribe: 0, verified: 1, stat: 'EXPLORER', status: 'Golden hour hunter' },
    o4: { name: 'Rayan Malik', age: 31, photo: P('men', 36), cover: IMG(1076), prof: 'Entrepreneur', city: 'Lahore', mood: '🚀', moodTxt: 'Building', gravity: 910, score: 7700, dist: 9, match: 95, traits: ['Driven', 'Leader', 'Optimist'], purp: ['Partnership', 'Co-founder', 'Interaction'], tribe: 0, verified: 1, stat: 'ROCKSTAR', diff: 'PRO', status: 'Building the next big thing', video: 'https://youtu.be/aqz-KE-bpKQ' },
    o5: { name: 'Emaan Siddiqui', age: 21, photo: P('women', 57), cover: IMG(1011), prof: 'Student', city: 'Lahore', mood: '📚', moodTxt: 'Studying', gravity: 580, score: 1800, dist: 27, match: 77, traits: ['Funny', 'Loyal', 'Bookworm'], purp: ['Friendship', 'Interaction'], tribe: 0, stat: 'HAPPY', diff: 'AMATEUR', status: 'Exams next week' },
    o7: { name: 'Hassan Ali', age: 33, photo: P('men', 41), cover: IMG(1031), prof: 'Software Architect', city: 'Lahore', mood: '💡', moodTxt: 'Inspired', gravity: 860, score: 6400, dist: 15, match: 89, traits: ['Builder', 'Calm', 'Strategic'], purp: ['Co-founder', 'Partnership'], tribe: 0, verified: 1, stat: 'CALM', status: 'Looking for a co-founder' },
    o8: { name: 'Mehwish Khan', age: 27, photo: P('women', 79), cover: IMG(1041), prof: 'Architect', city: 'Lahore', mood: '🎨', moodTxt: 'Creative', gravity: 720, score: 4300, dist: 21, match: 84, traits: ['Artsy', 'Warm', 'Honest'], purp: ['Relationship', 'Friendship', 'Interaction'], tribe: 0, stat: 'HAPPY', status: 'Designing calm spaces' },
    o6: { name: 'Kashif Mehmood', photo: P('men', 60), cover: IMG(1062), prof: 'Trader', city: 'Lahore', mood: '😶', moodTxt: 'Quiet', gravity: 220, score: 310, dist: 30, match: 40, traits: ['—'], tribe: 0, jailed: 1, stat: 'SAD', diff: 'VULNERABLE', status: '' }
  },
  tribeCount: 158, tribeMax: 160,
  requests: ['o3', 'o5'],
  posts: [
    { id: 'p1', uid: 'u1', time: '2h', text: 'Thinking of quitting my job to open my own design studio. Should I take the leap? 🎨', s: { r: 2, o: 3, g: 11 }, my: null, seen: 48,
      op: [{ uid: 'u2', t: 'You have the talent. Go for it!', w: '1h' }, { uid: 'u5', t: 'Save 6 months of expenses first, then yes.', w: '40m' }, { uid: 'u9', auto: 'o', t: 'Hmm', w: '20m' }] },
    { id: 'p2', uid: 'u2', time: '3h', situ: { mood: ['😊', 'Happy'], act: ['☕', 'Drinking coffee'], tag: 'u8', place: 'Gloria Jeans, DHA' }, s: { r: 0, o: 1, g: 8 }, my: 'g', seen: 31, op: [] },
    { id: 'p3', uid: 'me', time: 'Yesterday', text: 'Should I start my own law firm this year? ⚖️', s: { r: 1, o: 3, g: 6 }, my: null, seen: 62,
      op: [{ uid: 'u4', t: 'Absolutely — your clients already trust you.', w: '20h' }, { uid: 'u3', auto: 'o', t: 'Not sure', w: '18h' }] },
    { id: 'p4', uid: 'u10', time: 'Yesterday', page: 'Lahore Eats', text: 'Weekend food festival at Fortress Square — 60+ stalls, live music 🍔🎶', img: IMG(292), s: { r: 1, o: 2, g: 24 }, my: null, seen: 410, op: [] },
    { id: 'p7', uid: 'me', time: '5h', situ: { act: ['💼', 'Working'], tag: 'u3', place: 'Gloria Jeans, DHA' }, s: { r: 0, o: 2, g: 5 }, my: null, seen: 23, op: [{ uid: 'u2', t: 'Say hi to Ayesha!', w: '4h' }] },
    { id: 'p5', masked: 1, time: '2d', text: 'Is it okay to tell my best friend the truth, even if it hurts her?', s: { r: 1, o: 4, g: 9 }, my: null, seen: 27, op: [] },
    { id: 'p6', uid: 'u6', time: '2d', situ: { mood: ['🤩', 'Excited'], act: ['🏏', 'Playing cricket'], tag: 'u4', place: 'Gaddafi Stadium' }, s: { r: 0, o: 0, g: 19 }, my: null, seen: 88, op: [] }
  ],
  subs: { r: ['Disagree', 'Stop', 'No way'], o: ['Hmm', 'Not sure', 'Maybe later'], g: ['Agree', 'Go for it', 'Love it'] },
  chats: [
    { uid: 'u1', unread: 2, when: '09:41', msgs: [{ me: 0, t: 'Did you see my post? 😅', at: '09:30', mt: '🤩 Excited' }, { me: 1, t: 'Yes! Green from me 💚', at: '09:35', mt: '😌 Relaxed' }, { me: 0, t: 'Haha thank you. Need your legal advice on the contract too', at: '09:40', mt: '🤩 Excited' }, { me: 0, t: 'Call later?', at: '09:41', mt: '🙂 Hopeful' }] },
    { uid: 'u3', unread: 1, when: '08:12', msgs: [{ me: 0, t: 'Rough week honestly…', at: '08:12', mt: '😢 Sad' }] },
    { uid: 'u10', unread: 0, when: 'Yesterday', msgs: [{ me: 1, t: 'Send me the pitch deck', at: '21:00', mt: '💼 Working' }, { me: 0, t: 'On it. Looking for a legal co-founder btw 👀', at: '21:04', mt: '🔥 Motivated' }] },
    { uid: 'u4', unread: 0, when: 'Yesterday', msgs: [{ me: 0, t: 'Meeting moved to 3pm', at: '13:10', mt: '💼 Working' }] },
    { uid: 'o1', unread: 0, when: 'Mon', msgs: [{ me: 0, t: 'Hi! Found you on Air Scan at the café 😄', at: '17:20', mt: '☕ Chilling' }] },
    { uid: 'u5', unread: 0, when: 'Sun', msgs: [{ me: 1, t: 'Get some rest doc!', at: '07:02', mt: '🥰 Caring' }] }
  ],
  notifs: [
    { k: 'well', uid: 'u3', t: 'is feeling sad right now. Why don’t you call her?', w: 'now', g: 'Today', unread: 1 },
    { k: 'scan', uid: 'o4', t: 'scanned you for a Co-founder match · 95%', w: '20m', g: 'Today', unread: 1 },
    { k: 'sig', uid: 'u4', t: 'gave a Green signal on your post', w: '5m', g: 'Today', unread: 1 },
    { k: 'well', uid: 'u5', t: 'has been sleepy and tired for 3 days. A kind word may help.', w: '40m', g: 'Today', unread: 1 },
    { k: 'poke', uid: 'u6', t: 'poked you 👉', w: '1h', g: 'Today' },
    { k: 'req', uid: 'o3', t: 'wants to join your Tribe', w: '2h', g: 'Today' },
    { k: 'app', uid: 'u9', t: 'appreciated you as “Helpful”', w: '3h', g: 'Today' },
    { k: 'voice', uid: 'u1', t: 'sent you a voice note', w: '4h', g: 'Today' },
    { k: 'comp', uid: 'u4', t: 'replied in a complaint thread', w: '1d', g: 'Earlier' },
    { k: 'scan', uid: 'o1', t: 'said hi after an Air Scan · Friendship', w: '1d', g: 'Earlier' },
    { k: 'tag', uid: 'u2', t: 'tagged you at Gloria Jeans, DHA', w: '2d', g: 'Earlier' },
    { k: 'checkin', uid: 'u9', t: 'checked in today · feeling Confident', w: '2d', g: 'Earlier' }
  ],
  moods: [['😊', 'Happy'], ['😌', 'Relaxed'], ['🤩', 'Excited'], ['🥰', 'Loved'], ['😂', 'Funny'], ['🔥', 'Motivated'], ['🤔', 'Thoughtful'], ['😴', 'Sleepy'], ['😢', 'Sad'], ['😟', 'Worried'], ['😠', 'Angry'], ['🤒', 'Sick']],
  acts: [['☕', 'Drinking coffee'], ['🍽️', 'Eating'], ['✈️', 'Travelling'], ['🎬', 'Watching a movie'], ['📖', 'Reading'], ['🎮', 'Gaming'], ['🏃', 'Running'], ['🛒', 'Shopping'], ['🎧', 'Listening to music'], ['💼', 'Working'], ['🕌', 'Praying'], ['🏏', 'Playing cricket']],
  places: ['Gloria Jeans, DHA', 'Liberty Market', 'Emporium Mall', 'Lahore Fort', 'Gaddafi Stadium', 'Packages Mall', 'Badshahi Mosque', 'Hunza Valley'],
  roles: ['Friend', 'Best Friend', 'Brother', 'Sister', 'Father', 'Mother', 'Grandmother', 'Cousin', 'Colleague', 'Neighbor', 'Doctor', 'Teacher', 'Plumber', 'Mentor'],
  groups: ['Family', 'Just Friends', 'Secret Keepers', 'Groups'],
  cgroups: {},
  appreciations: [['🤝', 'Helpful'], ['💎', 'Honest'], ['💛', 'Kind'], ['⏰', 'Punctual'], ['🎁', 'Generous'], ['🦁', 'Brave']],
  complaintTypes: ['Rude', 'Liar', 'Late Comer', 'Arrogant', 'Selfish', 'Show Off', 'Careless', 'Backbiter'],
  complaints: [
    { id: 'c1', dir: 'in', uid: 'u4', type: 'Late Comer', text: 'Missed our project meeting twice this week.', stage: 1, w: '1d',
      msgs: [{ me: 0, t: 'You missed the meeting on Monday and Wednesday.', at: 'Mon' }, { me: 1, t: 'Really sorry Hamza — court hearings ran late both days. I\'ll be on time Friday.', at: 'Mon' }] },
    { id: 'c2', dir: 'out', uid: 'o2', type: 'Rude', text: 'Used offensive language in Letters after an Air Scan connect.', stage: 2, unsat: 1, w: '3d',
      msgs: [{ me: 1, t: 'Your messages yesterday were really offensive.', at: 'Sat' }, { me: 0, t: 'whatever', at: 'Sat' }] },
    { id: 'c3', dir: 'in', uid: 'u6', type: 'Careless', text: 'Forgot to return my cricket bat.', stage: 4, w: '2w', msgs: [] }
  ],
  needs: [
    { uid: 'u6', need: 'Cold Coca-Cola × 2', where: 'DHA Phase 5', reward: 'app', w: '10m', dist: '0.4 km' },
    { uid: 'o1', need: 'Phone charger (USB-C)', where: 'Gloria Jeans, DHA', reward: 'money', amt: 'Rs 300', w: '25m', dist: '0.2 km' },
    { uid: 'u9', need: 'Ride to Liberty Market', where: 'MM Alam Rd', reward: 'app', w: '1h', dist: '1.1 km' },
    { uid: 'o5', need: 'Calculus notes for tomorrow', where: 'Model Town', reward: 'money', amt: 'Rs 500', w: '2h', dist: '3.2 km' }
  ],
  pages: [
    { n: 'Lahore Eats', c: 'Entertainment', img: IMG(292, 300, 300), subs: '128K', d: 'Food spots, festivals & deals' },
    { n: 'PSX Daily', c: 'Business', img: IMG(180, 300, 300), subs: '64K', d: 'Markets in 60 seconds' },
    { n: 'Dawn Brief', c: 'News', img: IMG(1081, 300, 300), subs: '310K', d: 'Top stories every morning' },
    { n: 'Startup Pakistan', c: 'Business', img: IMG(3, 300, 300), subs: '42K', d: 'Founders, funding, jobs' },
    { n: 'Coke Studio Fans', c: 'Entertainment', img: IMG(145, 300, 300), subs: '220K', d: 'Music & behind the scenes' },
    { n: 'Weather PK', c: 'News', img: IMG(1016, 300, 300), subs: '95K', d: 'Alerts for your city' }
  ],
  checkins: [
    { uid: 'u9', st: 'Confident', w: 'Just now' }, { anon: 1, st: 'Not ok', w: '12 min ago' }, { uid: 'u1', st: 'Confident', w: '30 min ago' },
    { uid: 'u4', st: 'Ok', w: '2 h ago' }, { uid: 'u7', st: 'Rockstar', w: '5 h ago' }
  ],
  phoneContacts: [['Adeel Butt', '+92 321 7788990'], ['Fatima Noor', '+92 333 1122334'], ['Kamran Akmal', '+92 300 9988776']],
  hof: ['u5', 'u10', 'u9', 'o4', 'o3', 'u1', 'u3', 'u8']
};
