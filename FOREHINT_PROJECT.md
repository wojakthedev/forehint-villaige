# Forehint: Project Overview

## 1. What Forehint is

Forehint is a **private social app for your close circle**, which the app calls your **Tribe** (the old app called it your *Village*).
Normal social apps are built around likes and comments. Forehint is built around **signals**: quick, low-effort reactions that tell you how the people closest to you feel about something.

The core idea:

1. You post a thought, question or situation, for example *"Should I start my own law firm this year?"*.
2. Your Tribe responds with a **signal**:
   - 🔴 **Red**: disagree or stop. Sub-options are things like *Disagree*.
   - 🟠 **Orange**: unsure. Sub-options are things like *Hmm / Not Sure*.
   - 🟢 **Green**: agree or go for it. Sub-options are things like *Agree*.
3. **Forehint** itself replies with a system hint based on the overall signal, for example *"It's a Green Signal, go for it!"*.
4. People can also add written **opinions** under the post.

Around this core, the app tracks how people are doing (their **Moods**, **Status** and **Gravity**). It also lets you rate people in your circle through **Value** (Appreciations, Complaints, Pokes), and shows where people are on maps (**Villaige**, **TrackMe**, **FreeZones**, **Jungle**, **LiveScan**).

---

## 2. What exists today

The old Android app (`Final_Release.apk`, package `com.appcrates.forhint`) was built for Android 4–7. Its backend at `http://forehint.com/api/...` **no longer exists**: the domain now serves a different website and every API call returns 404. So the old app can install, but it cannot log in or load data.

This project produced **three installable APKs** in `D:\APK\OUTPUT\`:

| APK | Package | What it is |
|---|---|---|
| `1_Forehint_Original_Resigned.apk` | `com.appcrates.forhint` | The original app, unchanged, re-signed so modern Android (14–16) accepts it. Login fails because the server is gone. |
| `2_Forehint_Classic_OldUI.apk` | `com.forehint.classic` | **Classic**: the old design and wording, rebuilt with offline demo data so every screen can be browsed. |
| `3_Forehint_New_UI.apk` | `com.forehint.app` | **New UI**: a modern redesign with all changes from *Forehint Feedback Changes.pdf* and *Forehint updated screens.pdf*. |

All three can be installed side by side. In apps 2 and 3, **any username and password logs you in**. They run fully offline.

---

## 3. Classic vs New: wording and style

Both demo apps share one codebase. A single switch (`FH_VARIANT = 'classic' | 'new'`) changes the look and the vocabulary.

| Concept | Classic (old) | New |
|---|---|---|
| Your close circle | Village / Villager | Tribe / Tribe member |
| Rating people | FIRs | Value |
| Anonymous or secret post | Veil | Mask |
| A person's mood card | My Card | Mood Details |
| Settings controls | Checkboxes | Native-style toggles |
| Look | Original images, colours and layout | Clean cards, rounded UI, dark mode ("Turn Off Lights") |

---

## 4. Feature tour (New UI)

### Onboarding
- Splash, then Welcome, then Sign up or Log in.
- Email confirmation screen, Forgot Password (shown after 3 empty password tries) and Logout.

### Home (swipe between three tabs)
- **Diary**: your own posts.
- **Forehint**: the main feed of posts from your Tribe.
- **Tribe**: flip-cards for each member. The front shows their mood; the back shows their **Status**, **Gravity** and location.

### Posts
- **Time Machine** is the compose screen.
- **Post detail** shows the signal counts, the Forehint system reply, the seen count and opinions.
- **Signals**: tap red, orange or green to see sub-options. Your own signal shows in blue, and tapping it again withdraws it.
- **Dotted menu and long-press** offer Report, App Feedback and Don't Want To See.
- **Masked posts** hide content and the author.

### Situations (no typing needed)
A guided post builder with four tabs: **Moods**, then **Activities**, then **Tag Villager**, then **Add Places**. Some tabs stay locked until the earlier ones are filled.

### Profile
- Tabs: **About**, **Myself** (a short survey) and **Favorites** (film, person, place).
- **Mood Details**: live gauges for the person's current state.
- **Gravity**: a live score. You can **Poke** someone, at most once per hour.
- **Moods**: each mood has a countdown timer and a bubble "burst" effect when it ends.

### Tribe management
- **Search** has three tabs: Search, Requests and Invite.
- **Assign Role**: you must pick a role (Father, Friend, Colleague and so on) when you connect or accept a request. A role can be changed only **2 times**.
- **Assign Group**: Just Friends, Family, Secret Keepers or Groups.

### Value
- **Appreciations**: positive tags such as Helpful, Honest or Kind.
- **Complaints**: anonymous, and only Tribe members can file them. Types include Rude, Liar and Late Comer. The other person can reply with a clarification.
- **Pokes**.

### Messages and notifications
- **Chat list**: long-press a chat to clear it.
- **Chat screen**: the background is the other person's blurred cover photo, and the Send button turns blue when you type.
- **Notifications** cover signals, pokes, requests, appreciations, clarifications and tags.

### Maps and location
- **Villaige**: a zoomable map of your Tribe, starting at 40% zoom.
- **TrackMe** and **FreeZones**: live tracking and safe zones.
- **LiveScan**: uses the phone camera.
- **Jungle**: discover people outside your Tribe.

### Settings
- Status, notification sounds (10 tones), blocked users, change password, delete account and Contact Us (with subject choices).
- **Turn Off Lights** switches to night mode.
- Click sounds and vibration feedback throughout the app.

---

## 5. How it is built

```
D:\APK\
├── Final_Release.apk          ← original old app
├── OUTPUT\                    ← the 3 finished APKs + README.txt
├── _tools\                    ← portable JDK 17 + Android build-tools 34 (no Android Studio needed)
└── project\
    ├── shell\                 ← tiny native Android app (the "container")
    │   ├── AndroidManifest.xml
    │   ├── src\com\forehint\app\MainActivity.java
    │   ├── res\               ← app icon
    │   └── build.sh           ← builds + signs an APK
    ├── web\                   ← the whole app UI
    │   ├── index.html
    │   ├── app.js             ← all screens, navigation, logic
    │   ├── style.css          ← styling, dark mode, Classic overrides
    │   ├── data.js            ← offline demo data (users, posts, chats…)
    │   └── img\               ← 42 images taken from the original APK
    └── forehint-demo.keystore ← signing key for the demo APKs
```

### Architecture
- **Native shell:** a minimal Android app (`minSdk 24`, `targetSdk 34`) with a full-screen WebView.
  - It loads the app from `assets/www/index.html`.
  - It exposes a small `Android` bridge to the UI for vibration, status bar colour, sharing and toasts.
  - It handles camera permission (for LiveScan) and the hardware back button.
- **UI layer:** a single-page app in plain JavaScript with no frameworks.
  - The router lives in `app.js`: `go`, `back`, `reset`.
  - Each screen is a function in `S.*`.
  - App state is saved on the phone in `localStorage`.
- **Build:** done without Gradle or Android Studio. `build.sh` compiles the shell, bundles the web files and signs the APK (v2/v3 signatures).

### Rebuilding after a change
Edit files in `project\web\`, then run this in Git Bash:

```bash
bash /d/APK/project/shell/build.sh com.forehint.app "Forehint" new /d/APK/OUTPUT/3_Forehint_New_UI.apk
bash /d/APK/project/shell/build.sh com.forehint.classic "Forehint Classic" classic /d/APK/OUTPUT/2_Forehint_Classic_OldUI.apk
```

To preview in a browser instead, serve `project\web` (for example `python -m http.server 8765 -d D:/APK/project/web`) and open `http://localhost:8765`. Add `#classic` to the URL to see the Classic version.

---

## 6. Data model (demo)

All demo content lives in `web/data.js` in one object called `DB`:

| Key | Contents |
|---|---|
| `me` | The logged-in user's profile: name, profession, city, cover, status, favorites. |
| `users` | Other people. `rel` is `tribe`, `pendingIn`, `pendingOut` or `none`; each also has role, group, mood, status, gravity and availability. |
| `posts` | Text, mentioned user, place, signal counts `{r, o, g}`, your signal, Forehint reply, seen count, opinions. |
| `chats` | Conversations with messages and unread counts. |
| `notifs` | The notification feed. |
| `moods`, `activities`, `places` | The pick lists used by Situations. |
| `roles`, `groups` | Tribe roles and groups. |
| `firTypes`, `appreciations` | Value categories. |
| `sounds`, `covers` | Notification tones and cover gradients. |
| `admin` | Rules such as the complaint note and the role-change limit (2). |

---

## 7. Next step: API integration

The demo apps are designed so that a real backend can be plugged in later:

1. Build or restore a backend API (auth, posts and signals, tribe, chat, value, location).
2. In `app.js`, every place that should call the server is marked with an **`API_TODO`** comment.
3. At each `API_TODO`, replace the read or write of `DB` with a `fetch()` call to the new API.
4. Rebuild the APKs with `build.sh`.

---

## 8. Known limitations

- **Not tested on a physical phone or emulator yet.** All 48 screens in both versions rendered without errors in a browser, and all APKs passed signature checks.
- **Demo builds only.** The two demo apps use sample data and a demo signing key. For Play Store release, use a new private release key and a proper versioning scheme.
- **Not native screens.** Apps 2 and 3 are web screens inside a native shell. That is fast to iterate on and fine for design review. For the production app with real-time chat, maps and push notifications, consider a native or Flutter/React Native rebuild that reuses these screens as the design reference.
- **Play Protect may warn.** Because the apps are not from the Play Store, Play Protect may show an "unrecognised developer" warning. Tap **More details → Install anyway**.
