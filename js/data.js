/* =========================================================
   data.js  ->  ALL challenge content lives here.
   Add a new email / URL / message by copying one item.
   (All brand names below are made up, for training only.)
   ========================================================= */
const CS = {};

/* ---------- Module 1: phishing emails ---------- */
const EMAILS = [
  { id: "phish-1", bad: true,
    from: { name: "Bharat National Bank", addr: "alerts@bharatnational-secure.co" },
    subject: "URGENT: Your account will be BLOCKED in 24 hrs - complete KYC",
    body: ["Dear Customer,", "Your KYC is incomplete. Your account will be permanently blocked within 24 hours.", "To avoid suspension, update your details immediately:", "{{link}}", "Bharat National Bank Security Team"],
    link: { text: "Update KYC Now", real: "http://bharatnatl-kyc.verify-account.xyz/login" },
    flags: ["Sender domain 'bharatnational-secure.co' is not the bank's real domain.", "A threat plus a 24-hour deadline is used to make you panic.", "Greets you as 'Dear Customer' instead of your name.", "The link goes to a strange .xyz site that is not even https."],
    why: "Banks never ask you to update KYC through an emailed link. Open the official app or website yourself." },

  { id: "phish-2", bad: false,
    from: { name: "QuickCart Orders", addr: "orders@quickcart.in" },
    subject: "Your order #QC48213 has shipped",
    body: ["Hi Riya,", "Good news! Your order #QC48213 (Wireless Mouse) has shipped and will arrive by Thursday.", "You can track it any time from your account:", "{{link}}", "Thanks for shopping with QuickCart."],
    link: { text: "Track my order", real: "https://www.quickcart.in/orders/QC48213" },
    flags: ["Sender domain matches the real site, quickcart.in.", "Uses your name and a specific order you made.", "No pressure, no payment and no password request.", "The link goes to the same https://www.quickcart.in domain."],
    why: "This looks like a normal shipping update. When unsure, you can always open the shopping app yourself instead of clicking." },

  { id: "phish-3", bad: true,
    from: { name: "PayEasy Rewards", addr: "winner@payeasy-lucky.top" },
    subject: "Congratulations! You won Rs 25,00,000 in the Diwali Lucky Draw",
    body: ["Dear Winner,", "Your mobile number was selected in the PayEasy Diwali Lucky Draw!", "To claim Rs 25,00,000, pay a small processing fee of Rs 2,500 and share your bank details here:", "{{link}}"],
    link: { text: "Claim Prize", real: "http://payeasy-lucky.top/claim" },
    flags: ["You never entered any draw, so you cannot win it.", "Real prizes never ask you to pay a fee first.", "Lookalike .top domain, not the official payeasy.in.", "Asks for bank details through a link."],
    why: "If you must pay money to receive money, it is a scam. Delete and report it." },

  { id: "phish-4", bad: true,
    from: { name: "College IT Desk", addr: "admin@college-portal-login.com" },
    subject: "Password expires today - re-login required",
    body: ["Hello Student,", "Your college portal password expires today at 11:59 PM.", "Log in now to keep access to your results and fee receipts:", "{{link}}"],
    link: { text: "Keep my password", real: "https://college-portal-login.com.session-check.net/auth" },
    flags: ["Not your college's official domain.", "The real site is the LAST part: session-check.net. 'college-portal-login.com' is only a subdomain trick.", "Deadline pressure ('expires today').", "Takes you to a login page to steal your password."],
    why: "Read a link domain from right to left. The word just before the first single slash decides who owns it." },

  { id: "phish-5", bad: false,
    from: { name: "CodeHub Security", addr: "no-reply@codehub.dev" },
    subject: "New sign-in to your CodeHub account",
    body: ["Hi dev_neo,", "We noticed a new sign-in from Chrome on Windows (Pune, India) at 9:42 AM.", "If this was you, no action is needed. If not, go to codehub.dev yourself and reset your password.", "{{link}}"],
    link: { text: "Review account activity", real: "https://codehub.dev/settings/security" },
    flags: ["Domain matches the service, codehub.dev.", "Calm tone with no deadline or threat.", "Tells you to type the site yourself if worried.", "Uses your username and real sign-in details."],
    why: "A genuine security alert informs you and lets you act on your own. It does not rush you." },

  { id: "phish-6", bad: true,
    from: { name: "TalentBridge HR", addr: "hr.talentbridge@gmail.com" },
    subject: "Job offer: Data Entry Executive - Rs 45,000/month (no interview)",
    body: ["Hi,", "You are selected for a Work From Home role. No interview needed!", "To confirm your seat, pay a refundable registration fee of Rs 4,999 today:", "{{link}}", "Limited seats. Reply fast."],
    link: { text: "Pay & Confirm", real: "https://tinyurl.com/talent-seat-pay" },
    flags: ["A real company would not hire from a free Gmail address.", "High pay with no interview is too good to be true.", "Asks YOU to pay money to get a job.", "A shortened link hides where it really goes."],
    why: "Real employers never charge a registration fee. Fake job offers are one of the most common scams for students." },

  { id: "phish-7", bad: true,
    from: { name: "SwiftShip Delivery", addr: "track@swiftship-parcel.info" },
    subject: "Parcel on hold - pay Rs 29 to reschedule",
    body: ["Your parcel could not be delivered due to an incomplete address.", "Pay a Rs 29 redelivery fee within 12 hours or it will be returned:", "{{link}}"],
    link: { text: "Pay Rs 29 now", real: "http://swiftship-parcel.info/pay-card" },
    flags: ["You may not even be expecting a parcel.", "A tiny fee tricks you into typing your card details.", "Lookalike .info domain and plain http.", "A 12-hour deadline adds pressure."],
    why: "The fee is small on purpose. The real goal is your card number and OTP." },

  { id: "phish-8", bad: false,
    from: { name: "StreamBox Billing", addr: "billing@streambox.com" },
    subject: "Receipt for your StreamBox subscription",
    body: ["Hi Aarav,", "Thanks! We received your payment of Rs 199 for StreamBox Basic.", "Your receipt is available on your account page:", "{{link}}", "Questions? Visit the Help Centre on streambox.com."],
    link: { text: "View receipt", real: "https://www.streambox.com/account/billing" },
    flags: ["Sender and link both use streambox.com.", "A receipt for something you actually subscribed to.", "No request for passwords, OTP or card details.", "No urgency or threat."],
    why: "A receipt only informs you. If you do not recognise the charge, open the app directly to check." }
];

/* ---------- Module 2: URL inspector ---------- */
const URLS = [
  { id: "url-1", bad: false, url: "https://www.bharatnational.in/netbanking", domain: "bharatnational.in",
    context: "You want to log in to Bharat National Bank. The official site is bharatnational.in.",
    flags: ["https is on.", "The real domain is bharatnational.in, exactly the official one.", "'www' and '/netbanking' are normal parts."],
    why: "The domain (the part right before the first single slash) matches the official site." },
  { id: "url-2", bad: true, url: "https://bharatnational.in.secure-login.xyz/verify", domain: "secure-login.xyz",
    context: "An SMS asks you to verify your account. The official site is bharatnational.in.",
    flags: ["The real domain is secure-login.xyz.", "'bharatnational.in' is only a subdomain, placed first to fool you.", "A .xyz site that asks you to 'verify'."],
    why: "Always read from the first single slash backwards. The last two words before it show who really owns the site." },
  { id: "url-3", bad: true, url: "http://quickcart-offers.top/flash-sale?id=88", domain: "quickcart-offers.top",
    context: "A WhatsApp forward says 'QuickCart 90% OFF flash sale'. The official site is quickcart.in.",
    flags: ["Not quickcart.in at all, just a similar word with a hyphen.", ".top domains are cheap and common in scams.", "No https padlock (plain http)."],
    why: "Adding words like 'offers' or 'login' to a brand name is a classic trick." },
  { id: "url-4", bad: false, url: "https://accounts.quickcart.in/signin", domain: "quickcart.in",
    context: "You tapped 'Sign in' inside the QuickCart website. The official site is quickcart.in.",
    flags: ["The real domain is quickcart.in.", "'accounts' is a normal subdomain of the real site.", "https is on."],
    why: "Subdomains BEFORE the real domain are fine when the real domain is the official one." },
  { id: "url-5", bad: true, url: "https://quickcart.in@evil-deals.com/login", domain: "evil-deals.com",
    context: "A pop-up shows this link to 'sign in to QuickCart'. The official site is quickcart.in.",
    flags: ["Everything before the @ sign is ignored by the browser.", "The site you really visit is evil-deals.com.", "The official name is used as bait in front of the @."],
    why: "If you see an @ sign inside a web address, treat it as dangerous." },
  { id: "url-6", bad: true, url: "https://www.payeasyy.in/refund", domain: "payeasyy.in",
    context: "An SMS says 'Refund pending'. The official site is payeasy.in.",
    flags: ["Spelled 'payeasyy' with an extra y.", "A lookalike (typosquat) of payeasy.in.", "Money refunds are a common bait."],
    why: "Slow down and spell the domain letter by letter. One extra or swapped letter is enough to fool you." },
  { id: "url-7", bad: false, url: "https://streambox.com/account/billing", domain: "streambox.com",
    context: "You typed streambox.com yourself to check your bill. The official site is streambox.com.",
    flags: ["Domain exactly matches.", "https is on.", "Path '/account/billing' is plain and expected."],
    why: "You typed the address yourself and it matches the official domain." },
  { id: "url-8", bad: true, url: "https://bit.ly/FreeiPhone-Claim", domain: "bit.ly",
    context: "A message says 'Claim your free iPhone'. No official site is given.",
    flags: ["Shortened links hide the real destination.", "'Free iPhone' is too good to be true.", "You cannot judge safety before clicking."],
    why: "Be careful with short links, especially from strangers. Use a link-expander tool before opening." }
];

/* ---------- Module 3: scam messages ---------- */
const SCAMS = [
  { id: "scam-1", bad: true, channel: "SMS", from: "+91 98XXXXX210",
    text: "Dear consumer, your electricity connection will be disconnected tonight at 9:30 PM as previous month bill is not updated. Call 98XXXXX210 immediately. - Electricity Dept",
    flags: ["Comes from a personal mobile number, not an official sender name.", "Threat plus a time limit tonight.", "Asks you to call a mobile number."],
    why: "Utility companies do not disconnect on same-day SMS from a personal number. Check your official app or bill." },
  { id: "scam-2", bad: true, channel: "UPI app", from: "Rahul Sales",
    text: "Collect request: Rs 5,000 from Rahul Sales. Enter your UPI PIN to RECEIVE money.",
    flags: ["You never enter your PIN to receive money.", "A 'collect request' takes money out of your account.", "Stranger sending money you did not expect."],
    why: "Your UPI PIN is only for sending money. Decline any request that asks for the PIN to 'receive'." },
  { id: "scam-3", bad: false, channel: "SMS", from: "AX-NBBANK",
    text: "482913 is your OTP for login to Bharat National Bank. Valid for 5 minutes. Never share this OTP with anyone, including bank staff.",
    flags: ["Official sender name (not a mobile number).", "No link and no request to call or reply.", "Warns you not to share the OTP."],
    why: "This is a normal OTP message, which is safe if YOU just tried to log in. If you did not, change your password." },
  { id: "scam-4", bad: true, channel: "WhatsApp", from: "+44 7XXX XXXXXX",
    text: "Hi! Earn Rs 5,000/day by liking YouTube videos from home. Join our Telegram group to start: t.me/easyincome",
    flags: ["Unknown foreign number messaged you first.", "Unrealistic pay for a very easy task.", "Moves you to Telegram, where later they ask for deposits."],
    why: "Task scams pay small amounts at first to build trust, then ask for bigger 'deposits'." },
  { id: "scam-5", bad: false, channel: "SMS", from: "AX-NBBANK",
    text: "Alert: Rs 1,200 debited from A/c XX4821 at QuickCart. If not done by you, block your card in the official Bharat National Bank app.",
    flags: ["Official sender name.", "Shows a specific, checkable transaction.", "Tells you to use the official app, with no link or number."],
    why: "A real alert gives details and sends you to the official app. It does not ask for your PIN or OTP." },
  { id: "scam-6", bad: true, channel: "WhatsApp", from: "Unknown number",
    text: "Hi Mum, I broke my phone, this is my new number. Please send Rs 15,000 urgently to this account, I will explain later.",
    flags: ["Unknown number claims to be family.", "Urgent money request with no explanation.", "Asks for a transfer to a bank account."],
    why: "Always call the person on their old number before sending money." }
];

/* ---------- Module 4: password missions ---------- */
const MISSIONS = [
  { id: "pass-1", title: "Warm-up", brief: "Create a password that scores 60 or more on the strength meter.",
    reqs: [["score60", "Strength score 60 or more"]] },
  { id: "pass-2", title: "Policy Pass", brief: "Your account username is neo_runner. Follow the company password policy.", username: "neo_runner",
    reqs: [["len12", "At least 12 characters"], ["upper", "An uppercase letter"], ["lower", "A lowercase letter"], ["digit", "A number"], ["symbol", "A symbol (! @ # ...)"], ["noUser", "Does not contain your username"], ["notCommon", "Not a common password or word"], ["score70", "Strength score 70 or more"]] },
  { id: "pass-3", title: "Crack-proof", brief: "Build a password that would take 100+ years to crack. Tip: a long phrase of unrelated words beats a short complex one.",
    reqs: [["len16", "At least 16 characters"], ["notCommon", "Not a common password or word"], ["noSeq", "No sequences or repeats (abc, 111)"], ["crack100", "Crack time 100 years or more"]] }
];

/* ---------- Modules (meta) ---------- */
CS.MODULES = {
  phish: { id: "phish", title: "Phishing Radar", sub: "Spot the fake email before you click.", icon: "mail", limit: 40, labels: ["Phishing", "Legit"], items: EMAILS },
  url:   { id: "url",   title: "URL Inspector",  sub: "Read the web address like a detective.", icon: "link", limit: 25, labels: ["Fake / Unsafe", "Safe"], items: URLS },
  scam:  { id: "scam",  title: "Scam Shield",    sub: "Judge SMS, WhatsApp and UPI messages.", icon: "chat", limit: 25, labels: ["Scam", "Legit"], items: SCAMS },
  pass:  { id: "pass",  title: "Password Forge", sub: "Build passwords and test them in a crack simulator.", icon: "key", limit: 0, items: MISSIONS }
};

CS.TOTAL = Object.values(CS.MODULES).reduce((n, m) => n + m.items.length, 0);

/* ---------- Badges ---------- */
CS.BADGES = [
  { id: "first_blood",   name: "First Blood",    desc: "Finish your first challenge." },
  { id: "phish_hunter",  name: "Phish Hunter",   desc: "Get 5 phishing emails right." },
  { id: "link_ninja",    name: "Link Ninja",     desc: "Judge 5 web addresses correctly." },
  { id: "scam_slayer",   name: "Scam Slayer",    desc: "Spot 4 scam messages correctly." },
  { id: "fort_knox",     name: "Fort Knox",      desc: "Pass all 3 password missions." },
  { id: "speed_demon",   name: "Speed Demon",    desc: "Answer 3 questions correctly in under 5 seconds each." },
  { id: "streak_5",      name: "On Fire",        desc: "Get 5 correct answers in a row." },
  { id: "perfect_round", name: "Flawless",       desc: "Finish a round of 6+ questions with no mistakes." },
  { id: "completionist", name: "Full Stack Defender", desc: "Complete all " + CS.TOTAL + " challenges." }
];

CS.RANKS = ["Script Kiddie", "Packet Sniffer", "Firewall Fan", "Threat Hunter", "Cyber Guardian", "Zero-Day Hero"];
