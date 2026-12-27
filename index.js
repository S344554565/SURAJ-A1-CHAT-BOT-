const express = require("express");
const fs = require("fs");
const path = require("path");
const os = require("os");
const OpenAI = require("openai");

const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = (process.env.OPENAI_API_KEY || "").trim();
const BOT_NAME = "Suraj";
const openai = OPENAI_API_KEY ? new OpenAI({ apiKey: OPENAI_API_KEY }) : null;

const logs = [];
let botStatus = "Starting...";
let botUserID = null;

function addLog(type, text) {
  const entry = { time: new Date().toLocaleTimeString(), type, text: String(text) };
  logs.unshift(entry);
  if (logs.length > 60) logs.pop();
  console.log(`[${entry.time}] [${type}] ${entry.text}`);
}

process.on("unhandledRejection", (err) => {
  addLog("ERROR", "UnhandledRejection: " + (err && err.message ? err.message : err));
});
process.on("uncaughtException", (err) => {
  addLog("ERROR", "UncaughtException: " + (err && err.message ? err.message : err));
});

const JOKES = [
  "Teacher: Bada hoke kya banoge? Student: Sir, aapke jaise bore nahi banunga.",
  "Doctor: Roz 2 ghante walk karo. Patient: Bike se karunga?",
  "Wife: Kitna pyaar karte ho? Husband: Utna jitna WiFi ka signal kamre me aata hai.",
  "Crush kaisi hai? Waisi jaise exam ka syllabus — samajh nahi aati par peecha nahi chhodti.",
  "Mom: Padhai kar lo warna zindagi barbaad. Me: Relax mom, already barbaad hoon."
];

const MASTI_LINES = [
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
  "Jo log muskurate hain wo kabhi purane nahi hote, sirf yaadon me jaane nahi hote.",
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

const WOULD_YOU_RATHER = [
  "Mobile bina 1 saal rehna ya WiFi bina 1 mahina? 🤔",
  "100 crore paisa ya duniya ki sabse acchi shakal? 😂",
  "Group me hamesha last reply karna ya hamesha pehla online hona? 📱",
  "Ek crore followers ya 10 crore ka bank balance? 💰",
  "Free pizza roz ya free recharge roz? 🍕"
];

const EIGHT_BALL = [
  "Haan bhai, pakka! ✅",
  "Nahi, bhool jao! ❌",
  "Abhi time nahi hai, baad me poochho. 🤔",
  "Bilkul ho jayega, chill! 😎",
  "Lagta hai mushkil hai, par try karke dekho. 🔥",
  "Jo hoga achha hi hoga. 👑"
];

const QUOTES = [
  "“Masti karo, par izzat kabhi mat khona.” — Suraj 👑",
  "“Jo log hasna jaante hain, wo kabhi akela nahi hote.” 😄",
  "“Style wahi jo dil se aaye.” 🔥",
  "“Dosti me hisaab nahi, sirf masti aur yaari.” 🤝",
  "“Life me tension kam, smile zyada rakho.” ✨"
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

const SONG_FALLBACK = [
  "🎵 Oye hoye masti chhaayi, sabki smile le aayi, Suraj ka group hai ye, dosti yahan hai chhaayi!",
  "🎵 Masti masti masti, poori raat masti, Suraj bhai zindabaad, group me sabki masti!",
  "🎵 Chalo gaayein, hasse, naachein, group me sab sang sang, masti ka ye geet sunayein!"
];

const WELCOME_LINES = [
  "Swagat hai {name} ka is masti bhari group me! 🎉",
  "Oye hoye! {name} aa gaya, ab group aur bhi colorful ho gaya! 🌈",
  "Welcome {name}! Yahan full masti, full dhamaka! 🔥",
  "Namaste {name} ji, group ki masti me aapka swagat! 🙏😎",
  "Arre {name} bhai, aapka intezaar tha, ab maza aayega! 🎊"
];

const SYSTEM_PROMPT = `Tumhara naam "${BOT_NAME}" (Stylish Boy) hai. Tum ek masti-bhare Facebook group chat bot ho. Style: cool, witty, Hinglish, chhote aur funny replies (max 2 lines). Motto: "I came to live out loud."`;

const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

function cleanForTTS(text) {
  return String(text)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 190);
}

function tempFile(buffer, ext) {
  const file = path.join(os.tmpdir(), `suraj_${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`);
  fs.writeFileSync(file, buffer);
  return file;
}

function scheduleUnlink(file) {
  setTimeout(() => {
    try { fs.unlinkSync(file); } catch (_) {}
  }, 8000);
}

const app = express();
app.use(express.json());

const DASHBOARD_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Suraj AI — Masti Bot</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', sans-serif; }
  body { min-height: 100vh; background: #140c08 url('/background.jpg') center/cover no-repeat fixed; display: flex; align-items: center; justify-content: center; padding: 20px; }
  body::before { content: ""; position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(2px); }
  .card { position: relative; z-index: 1; width: 100%; max-width: 520px; background: rgba(20,12,8,0.82); border: 1px solid rgba(255,255,255,0.18); border-radius: 20px; padding: 24px; color: #fff; box-shadow: 0 20px 50px rgba(0,0,0,0.6); backdrop-filter: blur(10px); }
  .title { font-size: 28px; font-weight: 800; display: flex; align-items: center; gap: 8px; }
  .crown { color: #ff2b2b; }
  .subtitle { color: #e6c9a8; font-style: italic; margin-top: 4px; font-size: 14px; }
  .status-row { display: flex; justify-content: space-between; align-items: center; margin: 18px 0; padding: 12px 14px; background: rgba(255,255,255,0.08); border-radius: 12px; font-size: 14px; }
  .badge { padding: 4px 10px; border-radius: 999px; background: #1db954; font-weight: 700; font-size: 12px; }
  .badge.off { background: #d9534f; }
  .logs-title { font-size: 14px; font-weight: 700; margin-bottom: 8px; color: #f5deb3; }
  .logs { height: 260px; overflow-y: auto; background: rgba(0,0,0,0.45); border-radius: 12px; padding: 10px; font-size: 13px; line-height: 1.5; }
  .log-item { padding: 4px 0; border-bottom: 1px dashed rgba(255,255,255,0.1); word-break: break-word; }
  .log-time { color: #9e9e9e; margin-right: 6px; }
  .log-type { font-weight: 700; margin-right: 6px; color: #ffb347; }
  .footer { margin-top: 16px; font-size: 12px; color: #cfcfcf; text-align: center; }
</style>
</head>
<body>
  <div class="card">
    <div class="title"><span class="crown">♛</span> Suraj AI</div>
    <div class="subtitle">“I came to live out loud.” — Masti Group Bot</div>
    <div class="status-row">
      <span>Bot Status: <strong id="statusText">Loading...</strong></span>
      <span id="statusBadge" class="badge">...</span>
    </div>
    <div class="logs-title">Live Activity Log</div>
    <div class="logs" id="logsBox"></div>
    <div class="footer">Group me <b>/help</b> bhejo commands ke liye</div>
  </div>
<script>
async function refresh() {
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    document.getElementById('statusText').textContent = data.status;
    const badge = document.getElementById('statusBadge');
    const online = data.status.includes('Online');
    badge.textContent = online ? 'ONLINE' : 'OFFLINE';
    badge.className = 'badge' + (online ? '' : ' off');
    const box = document.getElementById('logsBox');
    box.innerHTML = data.logs.map(l =>
      '<div class="log-item"><span class="log-time">' + l.time +
      '</span><span class="log-type">[' + l.type + ']</span>' + l.text + '</div>'
    ).join('') || '<div class="log-item">Abhi koi activity nahi...</div>';
  } catch (e) {
    document.getElementById('statusText').textContent = 'Server connect nahi hua';
  }
}
refresh();
setInterval(refresh, 2500);
</script>
</body>
</html>`;

app.get("/", (req, res) => res.send(DASHBOARD_HTML));

app.get("/background.jpg", (req, res) => {
  const img = path.join(__dirname, "background.jpg");
  if (fs.existsSync(img)) res.sendFile(img);
  else res.status(404).send("background.jpg missing");
});

app.get("/api/status", (req, res) => {
  res.json({ status: botStatus, botName: BOT_NAME, userID: botUserID, logs });
});

app.listen(PORT, "0.0.0.0", () => {
  addLog("SYSTEM", `Server online port ${PORT} par. Node: ${process.version}`);
});

async function getAIReply(userPrompt) {
  if (!openai) throw new Error("OPENAI_API_KEY missing hai");
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt }
    ],
    max_tokens: 140,
    temperature: 0.85
  });
  return completion.choices[0].message.content.trim();
}

async function fetchTTS(text, lang = "hi") {
  const speak = cleanForTTS(text);
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(speak)}`;
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error("TTS HTTP " + res.status);
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length) throw new Error("Empty TTS audio");
  return buf;
}

async function sendVoice(api, event, text) {
  const speak = cleanForTTS(text) || "Hmm";
  try {
    const buf = await fetchTTS(speak);
    const file = tempFile(buf, "mp3");
    await api.sendMessage(
      { body: `🔊 Alexa: ${speak}`, attachment: fs.createReadStream(file) },
      event.threadID
    );
    scheduleUnlink(file);
    addLog("SENT", `Alexa voice: ${speak}`);
  } catch (e) {
    addLog("ERROR", "Alexa TTS fail: " + e.message);
    await api.sendMessage(`🔊 Alexa: ${speak}`, event.threadID);
  }
}

async function fetchGif(query) {
  const key = process.env.GIPHY_API_KEY || "dc6zaTOxFJmzC";
  const searchUrl = `https://api.giphy.com/v1/gifs/search?api_key=${key}&q=${encodeURIComponent(query)}&limit=25&rating=pg-13`;
  const res = await fetch(searchUrl);
  if (!res.ok) throw new Error("Giphy HTTP " + res.status);
  const data = await res.json();
  const arr = data.data || [];
  if (!arr.length) throw new Error("GIF nahi mila");
  const pick = rand(arr);
  const gifUrl =
    (pick.images && pick.images.original && pick.images.original.url) ||
    (pick.images && pick.images.downsized && pick.images.downsized.url);
  if (!gifUrl) throw new Error("GIF URL missing");
  const gRes = await fetch(gifUrl);
  if (!gRes.ok) throw new Error("GIF download HTTP " + gRes.status);
  return Buffer.from(await gRes.arrayBuffer());
}

async function sendGif(api, event, query, body) {
  try {
    const buf = await fetchGif(query);
    const file = tempFile(buf, "gif");
    await api.sendMessage(
      { body: body || "😄", attachment: fs.createReadStream(file) },
      event.threadID
    );
    scheduleUnlink(file);
    addLog("SENT", `GIF (${query}) bheja`);
  } catch (e) {
    addLog("ERROR", "GIF fail: " + e.message);
    await api.sendMessage((body || "") + "\n(GIF load nahi hua 😅)", event.threadID);
  }
}

async function sendWelcome(api, event, name) {
  const line = rand(WELCOME_LINES).replace("{name}", name);
  await sendGif(api, event, "welcome friends", `👋 ${line}`);
  await sendVoice(api, event, `Swagat hai ${name}, is masti bhari group me.`);
  addLog("SENT", `Welcome -> ${name}`);
}

async function handleCommand(api, event, cmd, args) {
  const threadID = event.threadID;

  switch (cmd) {
    case "/help": {
      const msg =
        `👑 ${BOT_NAME} (Stylish Boy) Commands:\n` +
        `• /ai <sawal>\n• /alexa <baat> (ya "alexa kya kar rahi ho")\n` +
        `• /song <topic>\n• /shayari /joke /masti /quote /fact\n` +
        `• /taunt /roast /rate /nickname <naam>\n` +
        `• /hug /slap /kiss /pat <naam>\n` +
        `• /gf /bf /welcome <naam>\n` +
        `• /truth /dare /flirt /8ball <sawal>\n` +
        `• /coin /dice /bw /pic /say /ping /id`;
      await api.sendMessage(msg, threadID);
      break;
    }

    case "/ai": {
      if (!args) return api.sendMessage("Kuch likh na bhai: /ai kaise ho?", threadID);
      try {
        const reply = await getAIReply(args);
        await api.sendMessage(reply, threadID);
      } catch (e) {
        addLog("ERROR", "AI: " + e.message);
        await api.sendMessage("AI abhi busy hai 😅", threadID);
      }
      break;
    }

    case "/alexa": {
      const q = (args || "").toLowerCase().trim();
      if (!q) return api.sendMessage("Bolo: alexa kya kar rahi ho / alexa chuma do", threadID);
      const has = (...w) => w.some((x) => q.includes(x));

      if (has("chuma", "chumma", "kiss", "pappi")) {
        await sendVoice(api, event, "Ye lo chuma");
        await sendGif(api, event, "kiss", "😘💋 Ye lo chuma!");
        return;
      }
      if (has("hug", "gale", "jhappi")) {
        await sendVoice(api, event, "Ye lo jhappi");
        await sendGif(api, event, "hug", "🤗 Ye lo jhappi!");
        return;
      }
      if (has("slap", "thappad")) {
        await sendVoice(api, event, "Ye lo thappad");
        await sendGif(api, event, "anime slap", "👋 Dhadam! Ye lo thappad 😂");
        return;
      }
      if (has("pat", "shabash")) {
        await sendVoice(api, event, "Shabash beta");
        await sendGif(api, event, "head pat", "🫳 Shabash beta 😄");
        return;
      }
      if (has("kya kar rahi", "kya kar rhi", "kya kr rhi")) {
        await sendVoice(api, event, "Aapka intezar kar rahi hoon");
        return;
      }
      if (has("kaise ho", "kaisi ho")) {
        await sendVoice(api, event, "Main bilkul mast hoon, aap sunao");
        return;
      }
      if (has("naam")) {
        await sendVoice(api, event, "Mera naam Alexa hai, main is group ki masti queen hoon");
        return;
      }
      if (has("time", "kitne baje")) {
        const t = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
        await sendVoice(api, event, `Abhi ${t} baj rahe hain`);
        return;
      }
      if (has("date")) {
        const d = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
        await sendVoice(api, event, `Aaj ${d} hai`);
        return;
      }
      if (has("joke", "hasao")) {
        await sendVoice(api, event, rand(JOKES));
        return;
      }
      if (has("shayari")) {
        await sendVoice(api, event, rand(SHAYARI));
        return;
      }
      if (has("song", "gaana", "gana")) {
        const topic = q.replace(/.*(song|gaana|gana)\s*/i, "").trim() || "masti";
        return handleCommand(api, event, "/song", topic);
      }
      if (has("love", "pyar")) {
        await sendVoice(api, event, "Aww, main bhi aapse bahut pyar karti hoon");
        return;
      }
      try {
        const ai = await getAIReply(`User ne Alexa se poocha: "${args}". Chhota witty Hinglish jawab jaise Alexa bol rahi ho.`);
        await sendVoice(api, event, ai);
      } catch {
        await sendVoice(api, event, "Mujhe samajh nahi aaya, phir se bolo");
      }
      break;
    }

    case "/song": {
      const topic = (args || "masti").trim();
      try {
        const lyrics = await getAIReply(`Topic "${topic}" par 3-4 line ka funny Hinglish song likho. Sirf lyrics.`);
        await api.sendMessage(`🎵 *Song — ${topic}*\n${lyrics}`, threadID);
        await sendVoice(api, event, lyrics.replace(/\n/g, ", "));
      } catch {
        const fb = rand(SONG_FALLBACK);
        await api.sendMessage(fb, threadID);
        await sendVoice(api, event, fb.replace(/🎵/g, ""));
      }
      break;
    }

    case "/welcome":
      await sendWelcome(api, event, (args || "Naya Member").trim());
      break;

    case "/say":
      if (args) await api.sendMessage(`🗣️ ${args}`, threadID);
      break;

    case "/pic": {
      const imgPath = path.join(__dirname, "background.jpg");
      if (!fs.existsSync(imgPath)) return api.sendMessage("background.jpg missing hai", threadID);
      await api.sendMessage(
        { body: `👑 ${BOT_NAME} — Stylish Boy\n"I came to live out loud."`, attachment: fs.createReadStream(imgPath) },
        threadID
      );
      break;
    }

    case "/joke": await api.sendMessage("😂 " + rand(JOKES), threadID); break;
    case "/masti": await api.sendMessage(rand(MASTI_LINES), threadID); break;
    case "/shayari": await api.sendMessage("✨ " + rand(SHAYARI), threadID); break;
    case "/quote": await api.sendMessage("💬 " + rand(QUOTES), threadID); break;
    case "/fact": await api.sendMessage("🧠 " + rand(FACTS), threadID); break;

    case "/taunt": {
      const n = args || "Bhai";
      await api.sendMessage(rand([
        `${n}, tera style sasta superhero jaisa hai 😂`,
        `${n}, tu group ka WiFi hai — sabko chahiye par koi pasand nahi karta 📶😂`,
        `${n}, tu itna slow hai ki snail bhi tujhe overtake kar le 🐌`
      ]), threadID);
      break;
    }

    case "/roast":
      await api.sendMessage("🔥 " + rand(ROASTS).replace("{name}", args || "Bhai"), threadID);
      break;

    case "/rate": {
      const score = Math.floor(Math.random() * 101);
      await api.sendMessage(`📊 ${args || "Tera swag"} rating: *${score}%*`, threadID);
      break;
    }

    case "/nickname": {
      const n = (args || "Bhai").split(" ")[0];
      const pre = ["Chhota", "Bada", "Sasta", "Stylish", "King", "Don"];
      const suf = ["Don", "Chacha", "Bhai", "Raja", "Master"];
      await api.sendMessage(`😎 Naya naam: *${rand(pre)} ${n} ${rand(suf)}*`, threadID);
      break;
    }

    case "/hug": await sendGif(api, event, "hug", `🤗 ${BOT_NAME} ne ${args || "sabko"} ko hug diya!`); break;
    case "/slap": await sendGif(api, event, "anime slap", `👋 Dhadam! ${args || "Bhai"} ko slap maara 😂`); break;
    case "/kiss": await sendGif(api, event, "kiss", `😘 ${args || "Bhai"} ko virtual kiss!`); break;
    case "/pat": await sendGif(api, event, "head pat", `🫳 ${args || "Bhai"} ke sar pe hath: Shabash beta!`); break;

    case "/gf": {
      const names = ["Riya", "Sneha", "
