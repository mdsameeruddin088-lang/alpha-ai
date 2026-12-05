/* ALPHA web voice layer: runs fully in the browser (Chrome/Edge), no terminal needed */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var synth = window.speechSynthesis;
  var rec = null, active = false, speaking = false, listening = false;
  var SITES = {
    youtube: "https://www.youtube.com", google: "https://www.google.com", gmail: "https://mail.google.com",
    github: "https://github.com", maps: "https://maps.google.com", chatgpt: "https://chatgpt.com",
    claude: "https://claude.ai", wikipedia: "https://www.wikipedia.org", whatsapp: "https://web.whatsapp.com",
    instagram: "https://www.instagram.com", netflix: "https://www.netflix.com", spotify: "https://open.spotify.com",
    drive: "https://drive.google.com", docs: "https://docs.google.com", translate: "https://translate.google.com"
  };
  var SYS = "You are ALPHA, a calm, confident AI assistant like Jarvis. Answer in at most two short sentences, plain text only.";

  var css = document.createElement("style");
  css.textContent =
    "#aw-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;font-family:system-ui,sans-serif;color:#fff;text-align:center}" +
    "#aw-ov h1{font-size:44px;letter-spacing:12px;margin:0 0 14px;color:#ff3b5c;text-shadow:0 0 24px #ff3b5c}" +
    "#aw-ov p{opacity:.75;margin:4px 0;font-size:16px}" +
    "#aw-p{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:99998;width:min(560px,94vw);background:rgba(8,8,12,.88);border:1px solid #ff3b5c;border-radius:14px;padding:10px 14px;font-family:system-ui,sans-serif;color:#eee;font-size:14px;box-shadow:0 0 22px rgba(255,59,92,.35)}" +
    "#aw-p .s{color:#ff3b5c;font-size:12px;letter-spacing:2px}#aw-p .r{margin:4px 0;min-height:18px}" +
    "#aw-p input{width:100%;box-sizing:border-box;background:#000;border:1px solid #444;border-radius:8px;color:#fff;padding:7px 10px;margin-top:4px}";
  document.head.appendChild(css);

  var ov = document.createElement("div");
  ov.id = "aw-ov";
  ov.innerHTML = "<h1>ALPHA</h1><p>Click anywhere to activate</p><p style='font-size:13px'>Then just speak your command, for example: open YouTube. Use Chrome or Edge with the microphone allowed.</p>";
  document.body.appendChild(ov);

  var p = document.createElement("div");
  p.id = "aw-p";
  p.innerHTML = "<div class='s' id='aw-s'>OFFLINE</div><div class='r' id='aw-h'></div><div class='r' id='aw-r'></div><input id='aw-i' placeholder='Or type a command and press Enter (e.g. open youtube)'>";
  document.body.appendChild(p);
  var $ = function (id) { return document.getElementById(id); };
  function status(t) { $("aw-s").textContent = t; }

  function pickVoice() {
    var v = synth.getVoices();
    var prefs = [/google uk english male/i, /microsoft (david|mark|guy|ryan)/i, /daniel/i, /alex/i, /fred/i, /\bmale\b/i, /david|mark|james|george|tom/i];
    for (var k = 0; k < prefs.length; k++)
      for (var i = 0; i < v.length; i++) if (/^en/i.test(v[i].lang) && prefs[k].test(v[i].name)) return v[i];
    for (var j = 0; j < v.length; j++) if (/^en/i.test(v[j].lang) && !/female|zira|samantha|susan|hazel|karen|victoria|google us english/i.test(v[j].name)) return v[j];
    for (var n = 0; n < v.length; n++) if (/^en/i.test(v[n].lang)) return v[n];
    return null;
  }
  function say(text) {
    $("aw-r").textContent = "ALPHA: " + text;
    if (!synth) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice(); if (v) u.voice = v;
    u.pitch = 0.2; u.rate = 0.88; u.volume = 1;
    u.onstart = function () { speaking = true; status("SPEAKING"); };
    u.onend = u.onerror = function () { setTimeout(function () { speaking = false; }, 700); status(active ? "LISTENING" : "OFFLINE"); };
    synth.speak(u);
  }
  if (synth) synth.onvoiceschanged = function () {};

  function openUrl(url, label) {
    var w = window.open(url, "_blank");
    if (!w) { say("Pop-up blocked. Allow pop-ups for this site, then try again."); }
    else say("Opening " + label + ".");
  }

  async function chat(q) {
    status("THINKING");
    try {
      var r = await fetch("https://text.pollinations.ai/" + encodeURIComponent(q) + "?system=" + encodeURIComponent(SYS));
      var t = (await r.text()).trim();
      if (!r.ok || !t) throw new Error("bad");
      say(t.length > 400 ? t.slice(0, 400) : t);
    } catch (e) { say("I could not reach my cloud brain. Local commands still work: open, search, play, time, date."); }
  }

  function handle(raw) {
    var t = raw.toLowerCase().replace(/[.,!?]/g, "").trim();
    t = t.replace(/\b(hey |hi |ok |okay |a )?(alpha|alfa|alpa|elfa|olfa|hair fall|hey fall|alva|alfie|al fa)\b[ ,]*/g, "").trim();
    if (!t) { say("Yes? I am listening."); return; }
    var m;
    if ((m = t.match(/^play (.+?)(?: on youtube)?$/))) { openUrl("https://www.youtube.com/results?search_query=" + encodeURIComponent(m[1]), "YouTube results for " + m[1]); return; }
    if ((m = t.match(/^open (?:the )?(.+?)(?: and play (.+))?$/))) {
      var name = m[1].replace(/ (app|website|site)$/, "");
      if (m[2]) { openUrl("https://www.youtube.com/results?search_query=" + encodeURIComponent(m[2]), "YouTube results for " + m[2]); return; }
      var key = name.replace(/\s+/g, "");
      if (key === "yt") key = "youtube";
      if (SITES[key]) openUrl(SITES[key], key); else openUrl("https://www." + key + ".com", name);
      return;
    }
    if ((m = t.match(/^(?:search|google|look up|search for) (?:for )?(.+)$/))) { openUrl("https://www.google.com/search?q=" + encodeURIComponent(m[1]), "search for " + m[1]); return; }
    if (/\btime\b/.test(t) && t.length < 30) { say("It is " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + "."); return; }
    if (/\b(date|day|today)\b/.test(t) && t.length < 30) { say("Today is " + new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric", year: "numeric" }) + "."); return; }
    if (/^(stop|be quiet|shut up|silence)/.test(t)) { synth && synth.cancel(); say("Standing by."); return; }
    chat(t);
  }

  function onText(txt, needWake) {
    $("aw-h").textContent = "You: " + txt;
    if (needWake && !/\b(alpha|alfa|alpa|elfa|olfa)\b/i.test(txt)) return;
    handle(txt);
  }

  function startRec() {
    if (!SR) { say("Voice input needs Chrome or Edge. You can still type commands below."); return; }
    rec = new SR();
    rec.lang = "en-US"; rec.continuous = true; rec.interimResults = false;
    rec.onresult = function (e) {
      if (speaking) return;
      var res = e.results[e.results.length - 1];
      if (res.isFinal) onText(res[0].transcript, false);
    };
    rec.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { active = false; status("MIC BLOCKED"); say("Microphone is blocked. Click the lock icon in the address bar and allow the microphone, or type commands below."); }
    };
    rec.onstart = function () { listening = true; };
    rec.onend = function () { listening = false; if (active) setTimeout(function () { try { rec.start(); } catch (e) {} }, 250); };
    active = true;
    try { rec.start(); status("LISTENING"); } catch (e) {}
    setInterval(function () { if (active && !listening) { try { rec.start(); } catch (e) {} } }, 2500);
  }

  ov.addEventListener("click", function () {
    ov.remove();
    say("Alpha online. Speak your command.");
    setTimeout(startRec, 300);
  });
  $("aw-i").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && this.value.trim()) { var v = this.value.trim(); this.value = ""; onText(v, false); }
  });
})();
