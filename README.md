# CyberShield Lab

Gamified cyber-security awareness lab (Cyberpunk style).
Phishing Radar, URL Inspector, Scam Shield and Password Forge.
25 challenges, timer, score, XP, ranks, 9 badges and a progress dashboard.

## Run it (Live Server)
1. Extract the zip.
2. In VS Code: File -> Open Folder -> choose the `cybershield-lab` folder itself
   (the one that directly contains index.html).
3. Right-click `index.html` -> "Open with Live Server".

## Files
- index.html      Landing page
- lab.html        The game (hub, challenges, results)
- dashboard.html  Progress dashboard
- css/theme.css   Shared design system + 60/30/10 colour tokens
- css/*.css       Page styles
- js/data.js      ALL challenge content (add new emails / URLs / messages here)
- js/store.js     Saves progress (localStorage). Becomes Django API calls later.
- js/password.js  Password strength + crack-time engine
- js/lab.js       Game engine
- js/dashboard.js Dashboard
- js/fx.js        Cursor glow, toasts, sound

## Colours (60 / 30 / 10)
- 60%  #0B0F1E  deep navy   (background)
- 30%  #1F1B4A  indigo      (panels)
- 10%  #00E5FF  neon cyan   (buttons, success)  +  #FF2E88 magenta (warnings, wrong)

## Next phases (planned)
- Django + MySQL backend: Users, Challenge, Attempt, Badge tables and a REST API
- React frontend replacing the static pages
- Auth, leaderboard, admin panel to add challenges
