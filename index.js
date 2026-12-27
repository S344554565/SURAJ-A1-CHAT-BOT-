const express = require("express");
const fs = require("fs");
const path = require("path");
const os = require("os");
const OpenAI = require("openai");

const PORT = process.env.PORT || 3000;
const API_KEY = (process.env.OPENAI_API_KEY || "").trim();
const BOT_NAME = "Suraj";
const openai = API_KEY ? new OpenAI({ apiKey: API_KEY }) : null;

const logs = [];
let botStatus = "Starting...";
let botUserID = null;

function addLog(type, text) {
  const entry = { time: new Date().toLocaleTimeString(), type, text: String(text) };
  logs.unshift(entry);
  if (logs.length > 60) logs.pop();
  console.log("[" + entry.time + "] [" + type + "] " + entry.text);
}

process.on("unhandledRejection", (e) => addLog("ERROR", "Unhandled: " + (e && e.message ? e.message : e)));
process.on("uncaughtException", (e) => addLog("ERROR", "Uncaught: " + (e && e.message ? e.message : e)));

const JOKES = [
  "Teacher: Bada hoke kya banoge? Student: Sir, aapke jaise bore nahi banunga.",
  "Doctor: Roz 2 ghante walk karo. Patient: Bike se karunga?",
  "Wife: Kitna pyaar karte ho? Husband: Utna jitna WiFi ka signal kamre me aata hai.",
  "Crush kaisi hai? Waisi jaise exam ka syllabus — samajh nahi aati par peecha nahi chhodti.",
  "Mom: Padhai kar lo warna zindagi barbaad. Me: Relax mom, already barbaad hoon."
];

const MASTI = [
  "Oye hoye! Kya baat hai boss 😎",
  "Masti karte raho, par group me spam mat karna warna Suraj naraz ho jayega 👑",
  "Aaj ka mood: Full attitude, zero bakwaas 🔥",
  "Group me entry maar ke aaya, ab sabko hasa ke hi jaunga 😂",
  "Stylish Boy ka style: masti + izzat dono 💯"
];

const SHAYARI = [
  "Dil se nikli hai ye aawaz, dosti me kabhi mat karna raaz!",
  "Chehra aisa ki log bhool jayein, style aisa ki nazar na hatayein.",
  "Hum toh masti ke badshah hain, tension ko door bhagayein.",
  "Padhai likhai se kya hoga, group me masti se kaam banega!",
  "Zindagi hai ek kahani, masti bhari aur sabse rangeeni.",
  "Dosti me na hisaab rakha, na koi shart rakhi, bas dil se nibhayi.",
  "Hasi bhi teri, baatein bhi teri, maza bhi tera, masti bhi teri.",
  "Jo log muskurate hain wo kabhi purane nahi hote.",
  "Chand ko dekha, tujhe yaad kiya, phir chand ko sharma ke bola, tera swag zyada hai.",
  "Style wahi jo dil se aaye, baat wahi jo dil tak jaaye."
];

const TRUTHS = [
  "Group me sabse zyada online kaun rehta hai? 😏",
  "Aaj tak ki sabse badi galti kya ki hai?",
  "Kiska naam sunte hi aapki smile aa jaati hai? 😁",
  "Aapne group ke kisi member ko secretly stalk kiya hai? 👀",
  "Aapki sabse embarrassing DP kaunsi thi? 😂"
];

const DARES = [
  "Group me apni purani DP ka link bhejo! 😂",
  "Apne crush ko 'Good Morning' bhejo aur screenshot lo! 📸",
  "Group me ek shayari sunao bina Google kiye! 😎",
  "Apne pichhle 3 WhatsApp chats ka last message paste karo! 👀",
  "Group ke kisi member ki achi photo ko 10 baar compliment do! 💯"
];

const FLIRTS = [
  "Kya aapne WiFi on kiya? Kyunki aapke aur mere beech connection strong lag raha hai. 📶",
  "Aapke naam me kya masala hai? Kyunki aap dil ke bahut kareeb ho. 🌶️",
  "Kya aap science padhte ho? Kyunki aapke saath gravity ka kaam ho raha hai. 🧲",
  "Aap toh ekdum HD quality ke insaan ho, log toh SD rehte hain. 📺",
  "Aapki smile dekh ke lagta hai jaise Monday ko chhutti mil gayi. 😍"
];

const BW = [
  "Mobile bina 1 saal rehna ya WiFi bina 1 mahina? 🤔",
  "100 crore paisa ya duniya ki sabse acchi shakal? 😂",
  "Group me hamesha last reply karna ya hamesha pehla online hona? 📱",
  "Ek crore followers ya 10 crore ka bank balance? 💰",
  "Free pizza roz ya free recharge roz? 🍕"
];

const BALL8 = [
  "Haan bhai, pakka! ✅",
  "Nahi, bhool jao! ❌",
  "Abhi time nahi hai, baad me poochho. 🤔",
  "Bilkul ho jayega, chill! 😎",
  "Lagta hai mushkil hai, par try karke dekho. 🔥",
  "Jo hoga achha hi hoga. 👑"
];

const QUOTES = [
  "Masti karo, par izzat kabhi mat khona. — Suraj 👑",
  "Jo log hasna jaante hain, wo kabhi akela nahi hote. 😄",
  "Style wahi jo dil se aaye. 🔥",
  "Dosti me hisaab nahi, sirf masti aur yaari. 🤝",
  "Life me tension kam, smile zyada rakho. ✨"
];

const FACTS = [
  "Shah Rukh Khan ke naam ka ek museum London me hai! 🎬",
  "Honey kabhi kharab nahi hota — 3000 saal purana honey bhi khaya ja sakta hai 🍯",
  "Octopus ke 3 dil hote hain! 🐙",
  "Chewing gum chabate rehne se focus improve hota hai 🧠",
  "Facebook ka naam pehle 'TheFacebook' tha 📘"
];

const ROASTS = [
  "{name}, tu itna cool hai ki fridge bhi tujhse jal jaaye 🧊😂",
  "{name}, tera dimaag airplane mode pe rehta hai na? ✈️📴",
  "{name}, tu group ka wahi member hai jise sab ignore karte hain par wo phir bhi type karta rehta hai 😂",
  "{name}, teri smile dekh ke lagta hai kal exam hai aur syllabus khatam nahi 😭",
  "{name}, tu itna slow hai ki WiFi bhi tujhse tez chalta hai 📶"
];

const SONG_FB = [
  "🎵 Oye hoye masti chhaayi, sabki smile le aayi, Suraj ka group hai ye, dosti yahan hai chhaayi!",
  "🎵 Masti masti masti, poori raat masti, Suraj bhai zindabaad, group me sabki masti!",
  "🎵 Chalo gaayein, hasse, naachein, group me sab sang sang, masti ka ye geet sunayein!"
];

const WELCOME = [
  "Swagat hai {name} ka is masti bhari group me! 🎉",
  "Oye hoye! {name} aa gaya, ab group aur bhi colorful ho gaya! 🌈",
  "Welcome {name}! Yahan full masti, full dhamaka! 🔥",
  "Namaste {name} ji, group ki masti me aapka swagat! 🙏😎",
  "Arre {name} bhai, aapka intezaar tha, ab maza aayega! 🎊"
];

const PROMPT = 'Tumhara naam "' + BOT_NAME + '" (Stylish Boy) hai. Tum ek masti-bhare Facebook group chat bot ho. Style: cool, witty, Hinglish, max 2 lines. Motto: "I came to live out loud."';

const GF_NAMES = ["Riya", "Sneha", "Pooja", "Anjali", "Simran", "Kavya"];
const BF_NAMES = ["Rahul", "Aman", "Rohit", "Suraj", "Karan", "Vicky"];
const PRE = ["Chhota", "Bada", "Sasta", "Stylish", "King", "Don"];
const SUF = ["Don", "Chacha", "Bhai", "Raja", "Master"];

function rand(a) {
  return a[Math.floor(Math.random() * a.length)];
}

function cleanTTS(t) {
  return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\n+/g, " ").replace(/\s+/g, " ").trim().slice(0, 190);
}

function tmpFile(buf, ext) {
  const f = path.join(os.tmpdir(), "s_" + Date.now() + "_" + Math.floor(Math.random() * 9999) + "." + ext);
  fs.writeFileSync(f, buf);
  return f;
}

function unlinkLater(f) {
  setTimeout(() => { try { fs.unlinkSync(f); } catch (e) {} }, 8000);
}

const app = express();
app.use(express.json());

const HTML = '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Suraj AI</title><style>*{box-sizing:border-box;margin:0;padding:0;font-family:sans-serif}body{min-height:100vh;background:#140c08 url("/background.jpg") center/cover fixed;display:flex;align-items:center;justify-content:center;padding:20px}body::before{content:"";position:fixed;inset:0;background:rgba(0,0,0,.6)}.card{position:relative;z-index:1;width:100%;max-width:500px;background:rgba(20,12,8,.82);border:1px solid rgba(255,255,255,.18);border-radius:20px;padding:24px;color:#fff}.title{font-size:26px;font-weight:800}.subtitle{color:#e6c9a8;font-style:italic;font-size:13px;margin-top:4px}.status-row{display:flex;justify-content:space-between;margin:16px 0;padding:12px;background:rgba(255,255,255,.08);border-radius:12px;font-size:14px}.badge{padding:4px 10px;border-radius:99px;background:#1db954;font-weight:700;font-size:12px}.badge.off{background:#d9534f}.logs{height:240px;overflow-y:auto;background:rgba(0,0,0,.45);border-radius:12px;padding:10px;font-size:13px;line-height:1.5}.log-item{padding:4px 0;border-bottom:1px dashed rgba(255,255,255,.1)}.footer{margin-top:14px;font-size:12px;color:#ccc;text-align:center}</style></head><body><div class="card"><div class="title">♛ Suraj AI</div><div class="subtitle">"I came to live out loud." — Masti Bot</div><div class="status-row"><span>Status: <strong id="st">Loading...</strong></span><span id="bg" class="badge">...</span></div><div class="logs" id="lb"></div><div class="footer">Group me /help bhejo</div></div><script>async function r(){try{const a=await fetch("/api/status"),d=await a.json();document.getElementById("st").textContent=d.status;const b=document.getElementById("bg"),o=d.status.includes("Online");b.textContent=o?"ONLINE":"OFFLINE";b.className="badge"+(o?"":" off");document.getElementById("lb").innerHTML=d.logs.map(x=>"<div class=log-item>["+x.time+"] ["+x.type+"] "+x.text+"</div>").join("")||"<div class=log-item>No activity</div>"}catch(e){}}r();setInterval(r,2500);</script></body></html>';

app.get("/", (req, res) => res.send(HTML));
app.get("/background.jpg", (req, res) => {
  const img = path.join(__dirname, "background.jpg");
  if (fs.existsSync(img)) res.sendFile(img);
  else res.status(404).send("missing");
});
app.get("/api/status", (req, res) => {
  res.json({ status: botStatus, botName: BOT_NAME, userID: botUserID, logs: logs });
});
app.listen(PORT, "0.0.0.0", () => addLog("SYSTEM", "Online port " + PORT + " | Node " + process.version));

async function aiReply(p) {
  if (!openai) throw new Error("OPENAI_API_KEY missing");
  const c = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "system", content: PROMPT }, { role: "user", content: p }],
    max_tokens: 140,
    temperature: 0.85
  });
  return c.choices[0].message.content.trim();
}

async function sendVoice(api, event, text) {
  const sp = cleanTTS(text) || "Hmm";
  try {
    const u = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=hi&q=" + encodeURIComponent(sp);
    const r = await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!r.ok) throw new Error("TTS " + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    const f = tmpFile(buf, "mp3");
    await api.sendMessage({ body: "🔊 Alexa: " + sp, attachment: fs.createReadStream(f) }, event.threadID);
    unlinkLater(f);
    addLog("SENT", "Voice: " + sp);
  } catch (e) {
    addLog("ERROR", "TTS: " + e.message);
    await api.sendMessage("🔊 Alexa: " + sp, event.threadID);
  }
}

async function sendGif(api, event, q, body) {
  try {
    const k = process.env.GIPHY_API_KEY || "dc6zaTOxFJmzC";
    const r = await fetch("https://api.giphy.com/v1/gifs/search?api_key=" + k + "&q=" + encodeURIComponent(q) + "&limit=20&rating=pg-13");
    const d = await r.json();
    const arr = d.data || [];
    if (!arr.length) throw new Error("no gif");
    const p = rand(arr);
    const url = (p.images && p.images.original && p.images.original.url) || (p.images && p.images.downsized && p.images.downsized.url);
    const g = await fetch(url);
    const buf = Buffer.from(await g.arrayBuffer());
    const f = tmpFile(buf, "gif");
    await api.sendMessage({ body: body || "😄", attachment: fs.createReadStream(f) }, event.threadID);
    unlinkLater(f);
  } catch (e) {
    addLog("ERROR", "GIF: " + e.message);
    await api.sendMessage((body || "") + "\n(GIF load nahi hua)", event.threadID);
  }
}

async function sendWelcome(api, event, name) {
  const line = rand(WELCOME).replace("{name}", name);
  await sendGif(api, event, "welcome friends", "👋 " + line);
  await sendVoice(api, event, "Swagat hai " + name + ", is masti bhari group me.");
}

async function runCmd(api, event, cmd, args) {
  const tid = event.threadID;

  if (cmd === "/help") {
    const m = "👑 " + BOT_NAME + " Commands:\n/ai <sawal>\n/alexa <baat>\n/song <topic>\n/shayari /joke /masti /quote /fact\n/taunt /roast /rate /nickname <naam>\n/hug /slap /kiss /pat <naam>\n/gf /bf /welcome <naam>\n/truth /dare /flirt /8ball <sawal>\n/coin /dice /bw /pic /say /ping /id";
    return api.sendMessage(m, tid);
  }

  if (cmd === "/ai") {
    if (!args) return api.sendMessage("Kuch likh: /ai kaise ho?", tid);
    try { return api.sendMessage(await aiReply(args), tid); }
    catch (e) { return api.sendMessage("AI busy hai 😅", tid); }
  }

  if (cmd === "/alexa") {
    const q = (args || "").toLowerCase().trim();
    if (!q) return api.sendMessage("Bolo: alexa kya kar rahi ho / alexa chuma do", tid);
    const has = (...w) => w.some((x) => q.includes(x));

    if (has("chuma", "chumma", "kiss", "pappi")) {
      await sendVoice(api, event, "Ye lo chuma");
      return sendGif(api, event, "kiss", "😘 Ye lo chuma!");
    }
    if (has("hug", "gale", "jhappi")) {
      await sendVoice(api, event, "Ye lo jhappi");
      return sendGif(api, event, "hug", "🤗 Ye lo jhappi!");
    }
    if (has("slap", "thappad")) {
      await sendVoice(api, event, "Ye lo thappad");
      return sendGif(api, event, "anime slap", "👋 Ye lo thappad 😂");
    }
    if (has("pat", "shabash")) {
      await sendVoice(api, event, "Shabash beta");
      return sendGif(api, event, "head pat", "🫳 Shabash beta!");
    }
    if (has("kya kar rahi", "kya kar rhi", "kya kr rhi")) {
      return sendVoice(api, event, "Aapka intezar kar rahi hoon");
    }
    if (has("kaise ho", "kaisi ho")) return sendVoice(api, event, "Main bilkul mast hoon, aap sunao");
    if (has("naam")) return sendVoice(api, event, "Mera naam Alexa hai, main is group ki masti queen hoon");
    if (has("time", "kitne baje")) {
      const t = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      return sendVoice(api, event, "Abhi " + t + " baj rahe hain");
    }
    if (has("date")) {
      const d = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
      return sendVoice(api, event, "Aaj " + d + " hai");
    }
    if (has("joke", "hasao")) return sendVoice(api, event, rand(JOKES));
    if (has("shayari")) return sendVoice(api, event, rand(SHAYARI));
    if (has("song", "gaana", "gana")) {
      const tp = q.replace(/.*(song|gaana|gana)\s*/i, "").trim() || "masti";
      return runCmd(api, event, "/song", tp);
    }
    if (has("love", "pyar")) return sendVoice(api, event, "Aww, main bhi aapse bahut pyar karti hoon");
    try {
      const a = await aiReply('User ne Alexa se poocha: "' + args + '". Witty Hinglish jawab 1 line.');
      return sendVoice(api, event, a);
    } catch (e) {
      return sendVoice(api, event, "Mujhe samajh nahi aaya, phir se bolo");
    }
  }

  if (cmd === "/song") {
    const tp = (args || "masti").trim();
    try {
      const l = await aiReply('Topic "' + tp + '" par 3-4 line ka funny Hinglish song likho. Sirf lyrics.');
      await api.sendMessage("🎵 Song - " + tp + "\n" + l, tid);
      return sendVoice(api, event, l.replace(/\n/g, ", "));
    } catch (e) {
      const fb = rand(SONG_FB);
      await api.sendMessage(fb, tid);
      return sendVoice(api, event, fb.replace(/🎵/g, ""));
    }
  }

  if (cmd === "/welcome") return sendWelcome(api, event, (args || "Naya Member").trim());
  if (cmd === "/say") { if (args) return api.sendMessage("🗣️ " + args, tid); return; }
  if (cmd === "/pic") {
    const p = path.join(__dirname, "background.jpg");
    if (!fs.existsSync(p)) return api.sendMessage("background.jpg missing", tid);
    return api.sendMessage({ body: "👑 " + BOT_NAME + ' — Stylish Boy\n"I came to live out loud."', attachment: fs.createReadStream(p) }, tid);
  }
  if (cmd === "/joke") return api.sendMessage("😂 " + rand(JOKES), tid);
  if (cmd === "/masti") return api.sendMessage(rand(MASTI), tid);
  if (cmd === "/shayari") return api.sendMessage("✨ " + rand(SHAYARI), tid);
  if (cmd === "/quote") return api.sendMessage("💬 " + rand(QUOTES), tid);
  if (cmd === "/fact") return api.sendMessage("🧠 " + rand(FACTS), tid);
  if (cmd === "/taunt") {
    const n = args || "Bhai";
    return api.sendMessage(rand([
      n + ", tera style sasta superhero jaisa hai 😂",
      n + ", tu group ka WiFi hai — sabko chahiye par koi pasand nahi karta 📶😂",
      n + ", tu itna slow hai ki snail bhi tujhe overtake kar le 🐌"
    ]), tid);
  }
  if (cmd === "/roast") return api.sendMessage("🔥 " + rand(ROASTS).replace("{name}", args || "Bhai"), tid);
  if (cmd === "/rate") return api.sendMessage("📊 " + (args || "Tera swag") + " rating: *" + Math.floor(Math.random() * 101) + "%*", tid);
  if (cmd === "/nickname") {
    const n = (args || "Bhai").split(" ")[0];
    return api.sendMessage("😎 Naya naam: *" + rand(PRE) + " " + n + " " + rand(SUF) + "*", tid);
  }
  if (cmd === "/hug") return sendGif(api, event, "hug", "🤗 " + BOT_NAME + " ne " + (args || "sabko") + " ko hug diya!");
  if (cmd === "/slap") return sendGif(api, event, "anime slap", "👋 Dhadam! " + (args || "Bhai") + " ko slap maara 😂");
  if (cmd === "/kiss") return sendGif(api, event, "kiss", "😘 " + (args || "Bhai") + " ko virtual kiss!");
  if (cmd === "/pat") return sendGif(api, event, "head pat", "🫳 " + (args || "Bhai") + " ke sar pe hath: Shabash beta!");
  if (cmd === "/gf") return api.sendMessage("💘 " + (args || "Bhai") + " ki GF guess: *" + rand(GF_NAMES) + "* (" + Math.floor(Math.random() * 100) + "%) 😂", tid);
  if (cmd === "/bf") return api.sendMessage("💘 " + (args || "Bhai") + " ke BF guess: *" + rand(BF_NAMES) + "* (" + Math.floor(Math.random() * 100) + "%) 😂", tid);
  if (cmd === "/truth") return api.sendMessage("🕵️ Truth: " + rand(TRUTHS), tid);
  if (cmd === "/dare") return api.sendMessage("🔥 Dare: " + rand(DARES), tid);
  if (cmd === "/flirt") return api.sendMessage("😘 " + rand(FLIRTS), tid);
  if (cmd === "/8ball") { if (args) return api.sendMessage("🎱 " + args + "\nJawab: " + rand(BALL8), tid); return; }
  if (cmd === "/coin") return api.sendMessage("🪙 *" + (Math.random() < 0.5 ? "HEADS" : "TAILS") + "*", tid);
  if (cmd === "/dice") return api.sendMessage("🎲 *" + (Math.floor(Math.random() * 6) + 1) + "*", tid);
  if (cmd === "/bw") return api.sendMessage("🤔 Would You Rather:\n" + rand(BW), tid);
  if (cmd === "/ping") return api.sendMessage("🏓 Pong! Online hoon bhai.", tid);
  if (cmd === "/id") return api.sendMessage("🆔 Thread: " + event.threadID + "\n👤 Sender: " + event.senderID, tid);

  addLog("RECV", "Unknown: " + cmd);
}

function normState(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw && Array.isArray(raw.cookies)) return raw.cookies;
  if (raw && Array.isArray(raw.appState)) return raw.appState;
  throw new Error("appstate array format me hona chahiye");
}

function loadState() {
  if (process.env.APPSTATE_JSON) {
    const s = process.env.APPSTATE_JSON.trim();
    if (s.startsWith("[")) return normState(JSON.parse(s));
    return normState(JSON.parse(Buffer.from(s, "base64").toString("utf8")));
  }
  const paths = ["/etc/secrets/appstate.json", path.join(__dirname, "appstate.json")];
  for (const p of paths) {
    if (fs.existsSync(p)) return normState(JSON.parse(fs.readFileSync(p, "utf8")));
  }
  throw new Error("appstate.json nahi mila");
}

function doLogin(fn, creds, opts) {
  return new Promise((res, rej) => {
    try {
      const r = fn(creds, opts, (err, api) => err ? rej(err) : res(api));
      if (r && typeof r.then === "function") r.then(res).catch(rej);
    } catch (e) { rej(e); }
  });
}

async function start() {
  try {
    const fca = require("@eryxenxdev/fca-v2");
    const fn = typeof fca === "function" ? fca : (fca.login || fca.default);
    if (typeof fn !== "function") throw new Error("login function missing");

    const state = loadState();
    addLog("SYSTEM", "FB login try...");
    const api = await doLogin(fn, { appState: state }, { listenEvents: true, selfListen: false, forceLogin: false });

    botUserID = api.getCurrentUserID();
    botStatus = "Online ✅";
    addLog("SYSTEM", "Login OK! ID: " + botUserID);

    const listen = api.listenMqtt ? api.listenMqtt.bind(api) : api.listen.bind(api);

    listen(async (err, ev) => {
      if (err) return addLog("ERROR", err.message || String(err));
      if (!ev) return;

      if (ev.type === "log:subscribe") {
        try {
          const ps = (ev.logMessageData && ev.logMessageData.addedParticipants) || [];
          const f = ps.filter((p) => p.userFbId !== botUserID);
          if (f.length) await sendWelcome(api, ev, 
