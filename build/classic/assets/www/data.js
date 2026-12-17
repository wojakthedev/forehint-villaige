// Offline demo data. Replace with API calls later (see API_TODO comments in app.js).
var DB = {
  me: { id: 'me', name: 'Umer Saeed', first: 'Umer', last: 'Saeed', profile: 'umer.saeed', email: 'umersaeed109@gmail.com',
        phone: '+92-323-4613682', country: 'Pakistan', city: 'Lahore', prof: 'Lawyer', gender: 'Male', dob: '1992-04-14',
        color: '#3A6EA5', cover: 'c1', status: 'Feeling relaxed today', video: 'https://youtu.be/dQw4w9WgXcQ',
        fav: { film: 'The Pursuit of Happyness', person: 'Abdul Sattar Edhi', place: 'Hunza Valley' } },
  users: [
    { id: 'u1', name: 'Jhonny Lever', prof: 'Doctor', city: 'Chicago, America', role: 'Child', group: 'Family', color: '#C0392B', cover: 'c2', gender: 'M', rel: 'tribe', status: 'Rockstar', statusColor: '#F39C12', grav: 'Vulnerable', gravColor: '#E74C3C', mood: '😊', moodTxt: 'Hey brother! I am relaxed.', avail: 'g' },
    { id: 'u2', name: 'Kami Jutt', prof: 'Engineer', city: 'Earth, Solar System', role: 'Neighbor', group: 'Just Friends', color: '#16A085', cover: 'c3', gender: 'M', rel: 'tribe', status: 'Wrestler', statusColor: '#C0392B', grav: '822', gravColor: '#F1C40F', mood: '😤', moodTxt: 'Hey child! I am obsessed.', avail: 'o' },
    { id: 'u3', name: 'Sultan Rana', prof: 'Teacher', city: 'Karachi, Pakistan', role: 'Friend', group: 'Just Friends', color: '#8E44AD', cover: 'c4', gender: 'M', rel: 'tribe', status: 'Sir Einstein', statusColor: '#E67E22', grav: 'Active 65%', gravColor: '#E74C3C', mood: '🙂', moodTxt: 'Oo husband! I am fine.', avail: 'g' },
    { id: 'u4', name: 'Ali Cheema', prof: 'Banker', city: 'Islamabad, Pakistan', role: 'Brother', group: 'Family', color: '#D35400', cover: 'c5', gender: 'M', rel: 'tribe', status: 'Calm', statusColor: '#27AE60', grav: 'Stable', gravColor: '#27AE60', mood: '😴', moodTxt: 'My love! I am smart.', avail: 'r' },
    { id: 'u5', name: 'Sara Khan', prof: 'Designer', city: 'Dubai, UAE', role: 'Sister', group: 'Secret Keepers', color: '#E84393', cover: 'c2', gender: 'F', rel: 'tribe', status: 'Creative', statusColor: '#9B59B6', grav: 'Rising', gravColor: '#3498DB', mood: '🥳', moodTxt: 'Boss! I am dumb.', avail: 'g' },
    { id: 'u6', name: 'Hint Fore', prof: 'Photographer', city: 'Algeria', rel: 'pendingOut', color: '#2C3E50', cover: 'c3', gender: 'M', mood: '😎', moodTxt: 'Hey you! Go away.' },
    { id: 'u7', name: 'Kilo Milo', prof: 'Student', city: 'United Arab Emirates', rel: 'pendingIn', color: '#7F8C8D', cover: 'c4', gender: 'M', mood: '🤔', moodTxt: 'My dear! I am chilling.' },
    { id: 'u8', name: 'Krim Khan', prof: 'Architect', city: 'Afghanistan', rel: 'none', color: '#27AE60', cover: 'c5', gender: 'M', mood: '😌' },
    { id: 'u9', name: 'Ayesha Malik', prof: 'Journalist', city: 'Lahore, Pakistan', rel: 'pendingIn', color: '#F368E0', cover: 'c1', gender: 'F', mood: '😇' },
    { id: 'u10', name: 'Schehzad Khan', prof: 'Pilot', city: 'Multan, Pakistan', rel: 'none', color: '#0984E3', cover: 'c2', gender: 'M', mood: '😁' },
    { id: 'u11', name: 'Ring Blong', prof: 'Chef', city: 'Bangkok, Thailand', role: 'Colleague', group: 'Groups', rel: 'tribe', color: '#6C5CE7', cover: 'c3', gender: 'F', status: 'Spicy', statusColor: '#E17055', grav: 'Hot', gravColor: '#D63031', mood: '😋', moodTxt: 'Boss! I am hungry.', avail: 'o' }
  ],
  roles: ['Father', 'Mother', 'Brother', 'Sister', 'Child', 'Husband', 'Wife', 'Friend', 'Best Friend', 'Neighbor', 'Colleague', 'Teacher', 'Student', 'Doctor', 'Boss'],
  groups: ['Just Friends', 'Family', 'Secret Keepers', 'Groups'],
  posts: [
    { id: 'p1', uid: 'u3', text: 'I am feeling happy with', ment: 'u1', time: '1 day ago', s: { r: 2, o: 1, g: 6 }, my: null, fh: "It's a Green Signal, go for it!", seen: 24, op: [
      { uid: 'u1', text: 'Great to hear that brother!', time: '20h' },
      { uid: 'me', text: 'Enjoy your day Sultan 👍', time: '18h' },
      { uid: 'u2', auto: 'g', text: 'Agree', time: '12h' } ] },
    { id: 'p2', uid: 'me', text: 'Should I start my own law firm this year?', time: 'Oct 14 at 12:45 PM', s: { r: 1, o: 3, g: 4 }, my: null, fh: "That's something I don't know yet, I am still learning; thanks for your contribution.", seen: 41, op: [
      { uid: 'u3', text: 'Absolutely, you are ready!', time: '2d' },
      { uid: 'u4', auto: 'o', text: 'Not Sure', time: '2d' } ] },
    { id: 'p3', uid: 'u2', text: 'Situation: feeling annoyed with', ment: 'u5', place: 'Liberty Market', time: 'Oct 7 at 03:16 AM', s: { r: 5, o: 0, g: 1 }, my: 'r', fh: "It's a Red Signal, stay calm.", seen: 12, op: [] },
    { id: 'p4', uid: 'u5', text: 'The post is masked and is a secret', masked: true, time: '2 days ago', s: { r: 0, o: 0, g: 0 }, my: null, fh: 'System reply is masked', seen: 3, op: [] },
    { id: 'p5', uid: 'u4', text: 'Who is coming for cricket on Sunday? 🏏', time: 'Oct 5 at 01:06 AM', s: { r: 0, o: 2, g: 9 }, my: 'g', seen: 30, op: [
      { uid: 'u1', text: 'Count me in', time: '3d' } ] }
  ],
  chats: [
    { uid: 'u1', unread: 3, when: 'YESTERDAY', msgs: [
      { me: 0, t: 'aoa,,, Algo is working fine now,, please check it once', at: '11:11', d: '17 September 2026' },
      { me: 0, t: 'uploaded', at: '16:45' }, { me: 0, t: 'what', at: '16:45' },
      { me: 1, t: 'what', at: '16:45', d: '21 October 2026' }, { me: 1, t: 'uploaded', at: '16:45' },
      { me: 1, t: 'aoa,,, Algo is working fine now,, please check it once', at: '11:11' } ] },
    { uid: 'u2', unread: 2, when: '01:42', msgs: [ { me: 0, t: 'Hello.', at: '05:59', d: '15/06/2026' }, { me: 0, t: 'Bro', at: '05:59' }, { me: 0, t: 'Hey man', at: '06:00' }, { me: 1, t: 'Hey how are u', at: '06:00' } ] },
    { uid: 'u3', unread: 0, when: '18-03-2026', msgs: [ { me: 0, t: 'First of all i would like to ask wasim about the project', at: '09:10' } ] },
    { uid: 'u4', unread: 0, when: 'YESTERDAY', msgs: [ { me: 1, t: 'See you Sunday', at: '21:00' } ] },
    { uid: 'u11', unread: 1, when: '05-10-2026', msgs: [ { me: 0, t: 'Dinner is ready 🍜', at: '20:30' } ] }
  ],
  notifs: [
    { uid: 'u3', t: 'gave a Green Signal on your post', w: '5m' },
    { uid: 'u1', t: 'poked you', w: '1h' },
    { uid: 'u7', t: 'sent you a request to join your Tribe', w: '2h' },
    { uid: 'u2', t: 'appreciated you: "Helpful"', w: '1d' },
    { uid: 'u4', t: 'gave a clarification on your complaint', w: '2d' },
    { uid: 'u5', t: 'tagged you in a situation at Hunza Valley', w: '3d' }
  ],
  moods: [ ['😊', 'Happy'], ['😐', 'Serious'], ['😂', 'Funny'], ['🙂', 'Good'], ['😢', 'Sad'], ['😟', 'Worried'], ['😠', 'Angry'], ['😴', 'Sleepy'], ['🥰', 'Loved'], ['🤩', 'Excited'], ['😌', 'Relaxed'], ['🤒', 'Sick'], ['😎', 'Cool'], ['🤔', 'Thoughtful'] ],
  activities: [ ['🍽️', 'Eating'], ['☕', 'Drinking'], ['✈️', 'Travelling'], ['🎬', 'Watching'], ['📖', 'Reading'], ['🎮', 'Playing'], ['🏃', 'Running'], ['🛒', 'Shopping'], ['🎧', 'Listening'], ['💼', 'Working'], ['🕌', 'Praying'], ['🏏', 'Cricket'] ],
  places: [ ['📍', 'Liberty Market'], ['📍', 'Emporium Mall'], ['📍', 'Badshahi Mosque'], ['📍', 'Gaddafi Stadium'], ['📍', 'Hunza Valley'], ['📍', 'Packages Mall'], ['📍', 'Lahore Fort'], ['📍', 'DHA Phase 5'] ],
  firTypes: ['Rude', 'Liar', 'Arrogant', 'Late Comer', 'Selfish', 'Show Off', 'Careless', 'Backbiter'],
  appreciations: ['Helpful', 'Honest', 'Kind', 'Punctual', 'Generous', 'Brave'],
  sounds: ['Default', 'Bubble', 'Chime', 'Crystal', 'Ding', 'Glass', 'Hint Bee', 'Pop', 'Ripple', 'Tri-tone'],
  covers: {
    c1: 'linear-gradient(160deg,#2c3e50 0%,#4b6584 45%,#a5b1c2 46%,#778ca3 70%,#4b6584 100%)',
    c2: 'linear-gradient(160deg,#6a3093 0%,#a044ff 50%,#f8b500 100%)',
    c3: 'linear-gradient(160deg,#c94b4b 0%,#f0a35e 55%,#4b134f 100%)',
    c4: 'linear-gradient(160deg,#134e5e 0%,#71b280 100%)',
    c5: 'linear-gradient(160deg,#0f2027 0%,#203a43 50%,#2c5364 100%)'
  },
  admin: { firNote: 'Complaints are anonymous. Only Tribe members can register a complaint. Abuse of this feature can lead to your account being restricted.', roleChanges: 2 }
};
