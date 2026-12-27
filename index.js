const e=require("express"),f=require("fs"),p=require("path"),o=require("os"),{OpenAI}=require("openai");
const P=process.env.PORT||3000,K=(process.env.OPENAI_API_KEY||"").trim(),N="Suraj",ai=K?new OpenAI({apiKey:K}):null,L=[];let S="Starting...",U=null;
const log=(t,m)=>{m=String(m);L.unshift({t:new Date().toLocaleTimeString(),k:t,m});L.length>50&&L.pop();console.log(t,m)};
process.on("unhandledRejection",x=>log("ERR",x?.message||x));process.on("uncaughtException",x=>log("ERR",x?.message||x));
const R=a=>a[Math.floor(Math.random()*a.length)],sp=s=>s.split("|");
const J=sp("Teacher: Bada hoke kya banoge? Student: Sir, aapke jaise bore nahi banunga.|Doctor: Roz 2 ghante walk karo. Patient: Bike se karunga?|Wife: Kitna pyaar karte ho? Husband: Utna jitna WiFi ka signal kamre me aata hai.|Crush kaisi hai? Waisi jaise exam ka syllabus — samajh nahi aati par peecha nahi chhodti.");
const M=sp("Oye hoye! Kya baat hai boss 😎|Masti karte raho, par spam mat karna warna Suraj naraz ho jayega 👑|Aaj ka mood: Full attitude, zero bakwaas 🔥|Stylish Boy ka style: masti + izzat dono 💯");
const SH=sp("Dil se nikli hai ye aawaz, dosti me kabhi mat karna raaz!|Chehra aisa ki log bhool jayein, style aisa ki nazar na hatayein.|Hum toh masti ke badshah hain, tension ko door bhagayein.|Zindagi hai ek kahani, masti bhari aur sabse rangeeni.|Dosti me na hisaab rakha, bas dil se nibhayi.|Style wahi jo dil se aaye, baat wahi jo dil tak jaaye.");
const T=sp("Group me sabse zyada online kaun rehta hai? 😏|Aaj tak ki sabse badi galti kya ki hai?|Kiska naam sunte hi aapki smile aa jaati hai? 😁|Aapki sabse embarrassing DP kaunsi thi? 😂");
const D=sp("Group me apni purani DP ka link bhejo! 😂|Apne crush ko Good Morning bhejo aur screenshot lo! 📸|Group me ek shayari sunao bina Google kiye! 😎|Group ke kisi member ki photo ko 10 baar compliment do! 💯");
const FL=sp("Kya aapne WiFi on kiya? Kyunki aapke aur mere beech connection strong lag raha hai. 📶|Aap toh ekdum HD quality ke insaan ho, log toh SD rehte hain. 📺|Aapki smile dekh ke lagta hai jaise Monday ko chhutti mil gayi. 😍");
const Q=sp("Masti karo, par izzat kabhi mat khona. — Suraj 👑|Jo log hasna jaante hain, wo kabhi akela nahi hote. 😄|Style wahi jo dil se aaye. 🔥|Life me tension kam, smile zyada rakho. ✨");
const FA=sp("Shah Rukh Khan ke naam ka ek museum London me hai! 🎬|Honey kabhi kharab nahi hota! 🍯|Octopus ke 3 dil hote hain! 🐙|Facebook ka naam pehle TheFacebook tha 📘");
const RO=sp("{n}, tu itna cool hai ki fridge bhi tujhse jal jaaye 🧊😂|{n}, tera dimaag airplane mode pe rehta hai na? ✈️|{n}, tu group ka WiFi hai — sabko chahiye par koi pasand nahi karta 📶😂|{n}, tu itna slow hai ki snail bhi tujhe overtake kar le 🐌");
const W=sp("Swagat hai {n} ka is masti bhari group me! 🎉|Oye hoye! {n} aa gaya, ab group aur bhi colorful ho gaya! 🌈|Welcome {n}! Yahan full masti, full dhamaka! 🔥|Namaste {n} ji, aapka swagat! 🙏😎");
const E=sp("Haan bhai, pakka! ✅|Nahi, bhool jao! ❌|Abhi time nahi hai, baad me poochho. 🤔|Bilkul ho jayega, chill! 😎|Jo hoga achha hi hoga. 👑");
const BW=sp("Mobile bina 1 saal ya WiFi bina 1 mahina? 🤔|100 crore paisa ya best shakal? 😂|Ek crore followers ya 10 crore bank balance? 💰|Free pizza roz ya free recharge roz? 🍕");
const GF=sp("Riya|Sneha|Pooja|Anjali|Simran|Kavya"),BF=sp("Rahul|Aman|Rohit|Suraj|Karan|Vicky");
const PR=sp("Chhota|Bada|Sasta|Stylish|King|Don"),SU=sp("Don|Chacha|Bhai|Raja|Master");
const SB=sp("Oye hoye masti chhaayi, sabki smile le aayi, Suraj ka group hai ye!|Masti masti masti, poori raat masti, Suraj bhai zindabaad!");
const PRMP=`Tumhara naam "${N}" (Stylish Boy) hai. Masti-bhara FB group bot. Hinglish witty replies max 2 lines. Motto: I came to live out loud.`;
const clean=s=>String(s).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,"").replace(/\n+/g," ").replace(/\s+/g," ").trim().slice(0,185);
const tf=(b,x)=>{const q=p.join(o.tmpdir(),"s"+Date.now()+Math.random().toString(36).slice(2)+"."+x);f.writeFileSync(q,b);setTimeout(()=>{try{f.unlinkSync(q)}catch(_){}},8000);return q};
async function tts(api,ev,t){
  const s=clean(t)||"Hmm";
  try{
    const r=await fetch("https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=hi&q="+encodeURIComponent(s),{headers:{"User-Agent":"Mozilla/5.0"}});
    if(!r.ok)throw Error("TTS "+r.status);
    const q=tf(Buffer.from(await r.arrayBuffer()),"mp3");
    await api.sendMessage({body:"🔊 Alexa: "+s,attachment:f.createReadStream(q)},ev.threadID);
  }catch(e){log("ERR","TTS "+e.message);await api.sendMessage("🔊 Alexa: "+s,ev.threadID)}
}
async function gif(api,ev,q,txt){
  try{
    const k=process.env.GIPHY_API_KEY||"dc6zaTOxFJmzC";
    const r=await fetch(`https://api.giphy.com/v1/gifs/search?api_key=${k}&q=${encodeURIComponent(q)}&limit=20&rating=pg-13`);
    const d=await r.json(),a=d.data||[];
    if(!a.length)throw Error("no gif");
    const im=R(a).images,u=im?.original?.url||im?.downsized?.url;
    const b=Buffer.from(await (await fetch(u)).arrayBuffer()),file=tf(b,"gif");
    await api.sendMessage({body:txt||"😄",attachment:f.createReadStream(file)},ev.threadID);
  }catch(e){log("ERR","GIF "+e.message);await api.sendMessage((txt||"")+"\n(GIF nahi mila 😅)",ev.threadID)}
}
const app=e();app.use(e.json());
const HTML='<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Suraj AI</title><style>body{margin:0;min-height:100vh;background:#140c08 url("/background.jpg") center/cover fixed;display:flex;align-items:center;justify-content:center;font-family:sans-serif;color:#fff}.c{background:rgba(20,12,8,.85);padding:20px;border-radius:16px;width:90%;max-width:460px;border:1px solid #fff3}.r{display:flex;justify-content:space-between;margin:12px 0;padding:10px;background:#fff1;border-radius:10px}.b{padding:3px 9px;border-radius:99px;background:#1db954;font-weight:700;font-size:12px}.b.o{background:#d9534f}#l{height:220px;overflow:auto;background:#0008;padding:8px;border-radius:10px;font-size:12px}</style></head><body><div class="c"><h2 style="margin:0">♛ Suraj AI</h2><div style="color:#e6c9a8;font-style:italic;font-size:13px">"I came to live out loud."</div><div class="r"><span>Status: <b id="s">...</b></span><span id="b" class="b">...</span></div><div id="l"></div><p style="font-size:12px;text-align:center;margin:10px 0 0;color:#ccc">Group me /help bhejo</p></div><script>async function r(){try{let d=await(await fetch("/api/status")).json();s.textContent=d.status;let o=d.status.includes("Online");b.textContent=o?"ONLINE":"OFFLINE";b.className="b"+(o?"":" o");l.innerHTML=d.logs.map(function(x){return "["+x.t+"] ["+x.k+"] "+x.m}).join("<br>")||"No activity"}catch(e){}}r();setInterval(r,2500)</script></body></html>';
app.get("/",(q,r)=>r.send(HTML));
app.get("/background.jpg",(q,r)=>{const i=p.join(__dirname,"background.jpg");f.existsSync(i)?r.sendFile(i):r.status(404).send("missing")});
app.get("/api/status",(q,r)=>r.json({status:S,botName:N,userID:U,logs:L}));
app.listen(P,"0.0.0.0",()=>log("SYS","Online port "+P+" Node "+process.version));
async function ask(txt){
  if(!ai)throw Error("No OPENAI_API_KEY");
  const c=await ai.chat.completions.create({model:"gpt-4o-mini",messages:[{role:"system",content:PRMP},{role:"user",content:txt}],max_tokens:130,temperature:.85});
  return c.choices[0].message.content.trim();
}
async function welcome(api,ev,n){
  const line=R(W).replace("{n}",n);
  await gif(api,ev,"welcome friends","👋 "+line);
  await tts(api,ev,"Swagat hai "+n+", is masti bhari group me.");
}
async function cmd(api,ev,c,a){
  const id=ev.threadID,Lc=(a||"").toLowerCase();
  if(c==="/help")return api.sendMessage(`👑 ${N} Commands:\n/ai <sawal> /alexa <baat> /song <topic>\n/shayari /joke /masti /quote /fact /say <txt> /pic\n/taunt /roast /rate /nickname /gf /bf /welcome <naam>\n/hug /slap /kiss /pat <naam>\n/truth /dare /flirt /8ball <sawal> /coin /dice /bw /ping /id`,id);
  if(c==="/ai")return a?api.sendMessage(await ask(a).catch(()=>"AI busy 😅"),id):api.sendMessage("Kuch likh: /ai kaise ho?",id);
  if(c==="/alexa"){
    if(!Lc)return api.sendMessage("Bolo: alexa kya kar rahi ho / alexa chuma do",id);
    const h=(...w)=>w.some(x=>Lc.includes(x));
    if(h("chuma","chumma","kiss","pappi")){await tts(api,ev,"Ye lo chuma");return gif(api,ev,"kiss","😘 Ye lo chuma!")}
    if(h("hug","gale","jhappi")){await tts(api,ev,"Ye lo jhappi");return gif(api,ev,"hug","🤗 Ye lo jhappi!")}
    if(h("slap","thappad")){await tts(api,ev,"Ye lo thappad");return gif(api,ev,"anime slap","👋 Ye lo thappad 😂")}
    if(h("pat","shabash")){await tts(api,ev,"Shabash beta");return gif(api,ev,"head pat","🫳 Shabash beta!")}
    if(h("kya kar rahi","kya kar rhi","kya kr rhi"))return tts(api,ev,"Aapka intezar kar rahi hoon");
    if(h("kaise ho","kaisi ho"))return tts(api,ev,"Main bilkul mast hoon, aap sunao");
    if(h("naam"))return tts(api,ev,"Mera naam Alexa hai, masti queen hoon");
    if(h("time","kitne baje"))return tts(api,ev,"Abhi "+new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})+" baj rahe hain");
    if(h("date"))return tts(api,ev,"Aaj "+new Date().toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"})+" hai");
    if(h("joke","hasao"))return tts(api,ev,R(J));
    if(h("shayari"))return tts(api,ev,R(SH));
    if(h("song","gaana","gana"))return cmd(api,ev,"/song",Lc.replace(/.*(song|gaana|gana)\s*/i,"").trim()||"masti");
    if(h("love","pyar"))return tts(api,ev,"Aww, main bhi aapse pyar karti hoon");
    return tts(api,ev,await ask('User: "'+a+'". Alexa style 1 line witty Hinglish reply.').catch(()=>"Samajh nahi aaya, phir bolo"));
  }
  if(c==="/song"){
    const tp=(a||"masti").trim();
    try{const l=await ask('Topic "'+tp+'" par 3-4 line funny Hinglish song. Sirf lyrics.');await api.sendMessage("🎵 Song - "+tp+"\n"+l,id);return tts(api,ev,l)}
    catch{const x=R(SB);await api.sendMessage(x,id);return tts(api,ev,x)}
  }
  if(c==="/welcome")return welcome(api,ev,(a||"Naya Member").trim());
  if(c==="/say")return a&&api.sendMessage("🗣️ "+a,id);
  if(c==="/pic"){const i=p.join(__dirname,"background.jpg");return f.existsSync(i)?api.sendMessage({body:`👑 ${N} — Stylish Boy\n"I came to live out loud."`,attachment:f.createReadStream(i)},id):api.sendMessage("background.jpg missing",id)}
  if(c==="/joke")return api.sendMessage("😂 "+R(J),id);
  if(c==="/masti")return api.sendMessage(R(M),id);
  if(c==="/shayari")return api.sendMessage("✨ "+R(SH),id);
  if(c==="/quote")return api.sendMessage("💬 "+R(Q),id);
  if(c==="/fact")return api.sendMessage("🧠 "+R(FA),id);
  if(c==="/taunt")return api.sendMessage(R([`${a||"Bhai"}, tera style sasta superhero jaisa hai 😂`,`${a||"Bhai"}, tu group ka WiFi hai — sabko chahiye par koi pasand nahi karta 📶😂`]),id);
  if(c==="/roast")return api.sendMessage("🔥 "+R(RO).replace("{n}",a||"Bhai"),id);
  if(c==="/rate")return api.sendMessage(`📊 ${a||"Swag"} rating: *${Math.floor(Math.random()*101)}%*`,id);
  if(c==="/nickname")return api.sendMessage(`😎 *${R(PR)} ${(a||"Bhai").split(" ")[0]} ${R(SU)}*`,id);
  if(c==="/hug")return gif(api,ev,"hug",`🤗 ${N} ne ${a||"sabko"} ko hug diya!`);
  if(c==="/slap")return gif(api,ev,"anime slap",`👋 Dhadam! ${a||"Bhai"} ko slap! 😂`);
  if(c==="/kiss")return gif(api,ev,"kiss",`😘 ${a||"Bhai"} ko virtual kiss!`);
  if(c==="/pat")return gif(api,ev,"head pat",`🫳 ${a||"Bhai"} ke sar pe hath: Shabash beta!`);
  if(c==="/gf")return api.sendMessage(`💘 ${a||"Bhai"} GF: *${R(GF)}* (${Math.floor(Math.random()*100)}%) 😂`,id);
  if(c==="/bf")return api.sendMessage(`💘 ${a||"Bhai"} BF: *${R(BF)}* (${Math.floor(Math.random()*100)}%) 😂`,id);
  if(c==="/truth")return api.sendMessage("🕵️ "+R(T),id);
  if(c==="/dare")return api.sendMessage("🔥 "+R(D),id);
  if(c==="/flirt")return api.sendMessage("😘 "+R(FL),id);
  if(c==="/8ball")return a&&api.sendMessage(`🎱 ${a}\nJawab: ${R(E)}`,id);
  if(c==="/coin")return api.sendMessage("🪙 *"+(Math.random()<.5?"HEADS":"TAILS")+"*",id);
  if(c==="/dice")return api.sendMessage("🎲 *"+(Math.floor(Math.random()*6)+1)+"*",id);
  if(c==="/bw")return api.sendMessage("🤔 "+R(BW),id);
  if(c==="/ping")return api.sendMessage("🏓 Pong! Online hoon.",id);
  if(c==="/id")return api.sendMessage(`🆔 Thread: ${ev.threadID}\n👤 Sender: ${ev.senderID}`,id);
}
function norm(x){if(Array.isArray(x))return x;if(Array.isArray(x?.cookies))return x.cookies;if(Array.isArray(x?.appState))return x.appState;throw Error("Invalid appstate")}
function loadState(){
  if(process.env.APPSTATE_JSON){const s=process.env.APPSTATE_JSON.trim();return norm(JSON.parse(s.startsWith("[")?s:Buffer.from(s,"base64").toString("utf8")))}
  for(const q of["/etc/secrets/appstate.json",p.join(__dirname,"appstate.json")])if(f.existsSync(q))return norm(JSON.parse(f.readFileSync(q,"utf8")));
  throw Error("appstate.json nahi mila");
}
(async()=>{
  try{
    const fc=require("@eryxenxdev/fca-v2"),fn=typeof fc==="function"?fc:(fc.login||fc.default);
    if(typeof fn!=="function")throw Error("fca login missing");
    const st=loadState();log("SYS","FB Login...");
    const api=await new Promise((res,rej)=>{const r=fn({appState:st},{listenEvents:true,selfListen:false,forceLogin:false},(e,a)=>e?rej(e):res(a));if(r?.then)r.then(res).catch(rej)});
    U=api.getCurrentUserID();S="Online ✅";log("SYS","Login OK! ID: "+U);
    const ls=(api.listenMqtt||api.listen).bind(api);
    ls(async(e,ev)=>{
      if(e)return log("ERR",e.message||e);if(!ev)return;
      if(ev.type==="log:subscribe"){
        const ps=(ev.logMessageData?.addedParticipants||[]).filter(x=>x.userFbId!==U);
        if(ps.length)await welcome(api,ev,ps.map(x=>x.fullName||"Member").join(", "));
        return;
      }
      if(ev.type!=="message"||!ev.body||ev.senderID===U)return;
      const t=ev.body.trim(),lo=t.toLowerCase();let c,a;
      if(lo.startsWith("alexa")){c="/alexa";a=t.slice(5).trim()}
      else if(t.startsWith("/")){const sp=t.indexOf(" ");c=(sp<0?t:t.slice(0,sp)).toLowerCase().split("@")[0];a=sp<0?"":t.slice(sp+1).trim()}
      else return;
      try{await cmd(api,ev,c,a)}catch(x){log("ERR",c+": "+x.message)}
    });
    if(api.on)api.on("error",x=>log("ERR","FCA: "+(x?.message||x)));
  }catch(x){S="Error ❌: "+x.message;log("ERR","START FAIL: "+x.message)}
})();
