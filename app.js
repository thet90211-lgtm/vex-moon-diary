/* ============================================================
   Moon Diary — app.js
   Core: starfield, moon phase, day counter, sheets, nav,
   diary editor, sounds/music, photos, search, mood.
   New features live in features.js (same folder).
   ============================================================ */
(function(){
"use strict";
var $=function(s){return document.querySelector(s)};
var MM="၀၁၂၃၄၅၆၇၈၉";
function mm(n){return String(n).replace(/\d/g,function(d){return MM[+d]})}
function pad(n){return (n<10?"0":"")+n}

/* starfield */
var stars=$("#stars"),html="";
for(var i=0;i<90;i++){
  var s=(Math.random()*2+1).toFixed(1);
  html+='<i style="left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+'%;width:'+s+'px;height:'+s+'px;--d:'+(1.6+Math.random()*2.6).toFixed(2)+'s"></i>';
}
stars.innerHTML=html;

/* moon phase (synodic month from a known new moon) */
var PHASES=[
  {name:"လဆန်းဦး",badge:"လဆန်းဦး",clip:"inset(0 0 0 100%)"},
  {name:"လခြမ်းဆန်း",badge:"လခြမ်းဆန်း",clip:"inset(0 0 0 68%)"},
  {name:"လဆန်းတစ်ဝက်",badge:"လဆန်းတစ်ဝက်",clip:"inset(0 0 0 50%)"},
  {name:"လပြည့်နီး",badge:"လပြည့်နီး",clip:"inset(0 0 0 22%)"},
  {name:"လပြည့်ဝန်း",badge:"လပြည့်",clip:"inset(0 0 0 0)"},
  {name:"လပြည့်ပြီး",badge:"လပြည့်ပြီး",clip:"inset(0 22% 0 0)"},
  {name:"လဆုတ်တစ်ဝက်",badge:"လဆုတ်တစ်ဝက်",clip:"inset(0 50% 0 0)"},
  {name:"လခြမ်းဆုတ်",badge:"လခြမ်းဆုတ်",clip:"inset(0 68% 0 0)"}
];
var SYNODIC=29.53058867;
/* real moon age from the known new moon of 2000-01-06 18:14 UTC */
var age=((Date.now()-Date.UTC(2000,0,6,18,14))/86400000)%SYNODIC;
if(age<0)age+=SYNODIC;
var idx=Math.floor(((age/SYNODIC)*8)+0.5)%8;
var illum=Math.round((1-Math.cos(2*Math.PI*age/SYNODIC))/2*100);
$("#badgePhase").textContent=PHASES[idx].badge;
$("#todayPhase").textContent=PHASES[idx].badge+" • လသက် "+mm(age.toFixed(1))+" ရက် • လင်းအား "+mm(illum)+"%";
$("#diaryPhase").textContent=PHASES[idx].badge;
var pp=$("#profilePhase");if(pp)pp.textContent=PHASES[idx].badge+" • "+mm(illum)+"%";
$("#miniMoons").innerHTML=PHASES.filter(function(_,i){return i%2===0||i===idx}).slice(0,5).map(function(p){
  var i=PHASES.indexOf(p);
  return '<i class="'+(i===idx?"on":"")+'"><b style="clip-path:'+p.clip+'"></b></i>';
}).join("");
$("#phases").innerHTML=PHASES.map(function(p,i){
  return '<div class="phase'+(i===idx?" active":"")+'"><div class="pm"><i style="clip-path:'+p.clip+'"></i></div><small>'+p.name+"</small></div>";
}).join("");

/* day counter + capsule countdown */
var start=new Date(2022,3,12), target=new Date(2027,3,12);
function tick(){
  var now=new Date();
  var daysText=Math.floor((now-start)/86400000).toLocaleString("en-US");
  ["#dayCount","#homeDayCount","#diaryDayCount","#memoryDayCount","#memoryDayCount2","#profileDayCount"].forEach(function(sel){
    var el=$(sel);if(el)el.textContent=daysText;
  });
  var diff=Math.max(0,target-now);
  var d=Math.floor(diff/86400000),h=Math.floor(diff/3600000)%24,
      m=Math.floor(diff/60000)%60,sec=Math.floor(diff/1000)%60;
  $("#countdown").textContent=mm(d)+" ရက် : "+mm(pad(h))+" နာရီ : "+mm(pad(m))+" မိနစ်";
  var tc=$("#treasureCountdown");
  if(tc)tc.textContent=mm(d)+" ရက် : "+mm(pad(h))+" နာရီ : "+mm(pad(m))+" မိနစ် : "+mm(pad(sec))+" စက္ကန့်";
  var big=$("#bigCount");
  if(big)big.textContent=mm(d)+" ရက် : "+mm(pad(h))+" နာရီ : "+mm(pad(m))+" မိနစ် : "+mm(pad(sec))+" စက္ကန့်";
}
tick();setInterval(tick,1000);

/* heart burst */
function burst(x,y){
  for(var i=0;i<14;i++){
    var el=document.createElement("span");
    el.className="heart-burst";el.textContent=["💖","✨","🌙","💛"][i%4];
    el.style.left=x+"px";el.style.top=y+"px";
    el.style.setProperty("--dx",(Math.random()*180-90)+"px");
    el.style.setProperty("--rot",(Math.random()*70-35)+"deg");
    document.body.appendChild(el);
    (function(e){setTimeout(function(){e.remove()},1600)})(el);
  }
}

/* modal sheet */
var overlay=$("#overlay"),body=$("#sheetBody"),sheet=$("#sheet");
function openSheet(htmlContent){
  body.innerHTML=htmlContent;
  overlay.classList.add("open");
  document.body.style.overflow="hidden";
  $("#closeBtn").focus();
}
function closeSheet(){
  overlay.classList.remove("open");
  document.body.style.overflow="";
  stopMelody();
}
$("#closeBtn").addEventListener("click",closeSheet);
overlay.addEventListener("click",function(e){if(e.target===overlay)closeSheet()});
document.addEventListener("keydown",function(e){if(e.key==="Escape")closeSheet()});

var VIEWS={
  bell:function(){
    openSheet('<h3 id="sheetTitle">🔔 ဒီနေ့ည<span class="en-sub" lang="en">Tonight</span></h3>'+
      "<p>လကို ကြည့်ဖို့ မမေ့နဲ့နော် 🌙<br>မင်းကြည့်နေတဲ့ လဟာ<br>ငါကြည့်နေတဲ့ လနဲ့ တူညီတယ် 💖</p>");
  },
  secret:function(){
    openSheet('<img class="hero-img" src="assets/envelope.webp" alt="">'+
      '<h3 id="sheetTitle">လျှို့ဝှက်ကုဒ် 🔐<span class="en-sub" lang="en">Secret Code</span></h3>'+
      "<p>ငါတို့ စတွေ့တဲ့ ရက်စွဲကို<br>ဂဏန်း ၄ လုံးနဲ့ ရိုက်ပါ 💖</p>"+
      '<div class="code-row"><input id="codeInput" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="••••" aria-label="လျှို့ဝှက်ကုဒ်">'+
      '<button id="codeBtn">ဖွင့်မယ် · Open</button></div>'+
      '<p id="codeMsg" aria-live="polite"></p>'+
      '<div class="letter" id="letter"><p>မှန်တယ် 💖</p>'+
      "<p>မင်းအတွက် စာ —<br>ညတိုင်း လကို ကြည့်တိုင်း<br>မင်းကို သတိရတယ်။<br>ချစ်တယ် kALAY 🌙</p>"+
      '<p class="en-script dl-en" lang="en">I love you, always</p>'+
      '<p style="text-align:right;font-weight:700">— KOKO</p></div>');
    var input=$("#codeInput");
    function check(){
      if(input.value.trim()==="1204"){
        $("#letter").classList.add("show");
        $("#codeMsg").textContent="";
        var r=input.getBoundingClientRect();
        confettiBurst(r.left+r.width/2,r.top+r.height/2);
        playArpeggio();
      }else{
        sheet.classList.remove("shake");void sheet.offsetWidth;sheet.classList.add("shake");
        $("#codeMsg").textContent="ကုဒ် မှားနေတယ် 🙈 ထပ်ကြိုးစားပါ";
        input.value="";input.focus();
      }
    }
    $("#codeBtn").addEventListener("click",check);
    input.addEventListener("keydown",function(e){if(e.key==="Enter")check()});
    setTimeout(function(){input.focus()},350);
  },
  star:function(){
    openSheet('<img class="hero-img" src="assets/constellation.webp" alt="">'+
      '<h3 id="sheetTitle">ကြယ်မြေပုံ ✨<span class="en-sub" lang="en">Star Map</span></h3>'+
      "<p>၂၀၂၂ ဧပြီ ၁၂ ညက ကြယ်တွေ —<br>အဲဒီညက စပြီး မင်းနဲ့ အတူ 🌙<br>ကြယ်တိုင်းက ငါတို့ရဲ့ အမှတ်တရပဲ 💖</p>");
  },
  scratch:function(){
    openSheet('<h3 id="sheetTitle">ခြစ်ကတ် 🎁<span class="en-sub" lang="en">Scratch Card</span></h3>'+
      "<p>ရွှေကတ်ကို လက်နဲ့ ခြစ်ကြည့်ပါ ✨</p>"+
      '<div class="scratch-box"><div class="prize">မင်းအတွက် ဆုက —<br>တစ်သက်လုံး ချစ်မယ် 💖</div>'+
      '<canvas id="scratchCanvas" width="640" height="360"></canvas></div>');
    var cv=$("#scratchCanvas"),ctx=cv.getContext("2d");
    var g=ctx.createLinearGradient(0,0,640,360);
    g.addColorStop(0,"#e9bc6d");g.addColorStop(.5,"#f7dd9e");g.addColorStop(1,"#d9a84e");
    ctx.fillStyle=g;ctx.fillRect(0,0,640,360);
    ctx.fillStyle="rgba(122,82,48,.85)";ctx.font="700 44px Quicksand,Padauk,'Noto Sans Myanmar',sans-serif";
    ctx.textAlign="center";ctx.fillText("✨ ခြစ်ပါ · Scratch ✨",320,195);
    var down=false,done=false,moves=0;
    function pos(e){
      var r=cv.getBoundingClientRect();
      return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*360/r.height};
    }
    function scratch(e){
      if(!down||done)return;
      var p=pos(e);
      ctx.globalCompositeOperation="destination-out";
      ctx.beginPath();ctx.arc(p.x,p.y,42,0,7);ctx.fill();
      if(++moves%14===0){
        var data=ctx.getImageData(0,0,640,360).data,clear=0;
        for(var i=3;i<data.length;i+=64)if(data[i]===0)clear++;
        if(clear/(data.length/64)>0.45){
          done=true;ctx.clearRect(0,0,640,360);
          var r=cv.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2);playArpeggio();
        }
      }
    }
    cv.addEventListener("pointerdown",function(e){down=true;cv.setPointerCapture(e.pointerId);scratch(e)});
    cv.addEventListener("pointermove",scratch);
    cv.addEventListener("pointerup",function(){down=false});
    cv.addEventListener("pointercancel",function(){down=false});
  },
  finger:function(){
    openSheet('<h3 id="sheetTitle">လက်ဗွေ 💖<span class="en-sub" lang="en">Fingerprint</span></h3>'+
      "<p>လက်ဗွေကို ဖိထားပါ —<br>မင်းရဲ့ ထူးခြားတဲ့ အမှတ်အသား ✨</p>"+
      '<button class="finger-btn" id="fingerBtn" aria-label="လက်ဗွေကို ဖိထားပါ">🫆</button>'+
      '<p id="fingerMsg" aria-live="polite"></p>');
    var btn=$("#fingerBtn"),raf=null,t0=0;
    function step(t){
      var p=Math.min(1,(t-t0)/1300);
      btn.style.setProperty("--p",p);
      if(p<1){raf=requestAnimationFrame(step)}
      else{
        $("#fingerMsg").innerHTML="မှန်တယ် 💖 မင်းက ငါ့ရဲ့<br>တစ်ယောက်တည်းသော လူ 🌙";
        var r=btn.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2);playArpeggio();
      }
    }
    btn.addEventListener("pointerdown",function(e){e.preventDefault();t0=performance.now();raf=requestAnimationFrame(step)});
    ["pointerup","pointerleave","pointercancel"].forEach(function(ev){
      btn.addEventListener(ev,function(){
        if(btn.style.getPropertyValue("--p")<1){cancelAnimationFrame(raf);btn.style.setProperty("--p",0)}
      });
    });
  },
  capsule:function(){
    openSheet('<img class="hero-img" src="assets/chest.webp" alt="">'+
      '<h3 id="sheetTitle">အချိန်သေတ္တာ ⏳<span class="en-sub" lang="en">Time Capsule</span></h3>'+
      "<p>၂၀၂၇ ဧပြီ ၁၂ ရက်နေ့မှာ ပွင့်မယ် 💖<br>အဲဒီနေ့အထိ စောင့်နေမယ် —</p>"+
      '<p class="big-count" id="bigCount">…</p>');
    tick();
  },
  voice:function(){
    var bars="";
    [16,28,20,38,24,44,30,18,34,26,42,22,30,16,26,36,20,28].forEach(function(h,i){
      bars+='<i style="--h:'+h+'px;--dl:'+(i*0.06)+'s"></i>';
    });
    openSheet('<img class="hero-img" src="assets/cassette.webp" alt="">'+
      '<h3 id="sheetTitle">အသံစာ 🎙️<span class="en-sub" lang="en">Voice Note</span></h3>'+
      "<p>မင်းအတွက် ငါ့အသံ —<br>အသံအစစ် မကြာခင် ထည့်ပေးမယ် 💖<br>အခုတော့ လရောင်တေးလေး နားထောင်ပါ 🌙</p>"+
      '<div class="voice-wave" id="voiceWave" aria-hidden="true">'+bars+"</div>"+
      '<button class="close" id="playBtn" style="margin-top:6px">▶ နားထောင်မယ် · Play</button>');
    $("#playBtn").addEventListener("click",toggleMelody);
  },
  us:function(){
    openSheet('<h3 id="sheetTitle">နှစ်ယောက်ထဲ ♾️<span class="en-sub" lang="en">Just Us Two</span></h3>'+
      '<p style="font-size:22px;font-weight:700;letter-spacing:2px;color:#7a3a8c">KOKO ❤️ kALAY</p>'+
      "<p>အတူရှိတာ <b style='color:#c2507e'>"+$("#dayCount").textContent+"</b> ရက်<br>"+
      "ညတိုင်း တူညီတဲ့ လကို ကြည့်နေတယ် 🌙💖</p>");
  }
};

document.querySelectorAll("[data-open]").forEach(function(el){
  el.addEventListener("click",function(){VIEWS[el.getAttribute("data-open")]()});
});
$("#bellBtn").addEventListener("click",VIEWS.bell);

/* bottom nav — diary & memory are their own full pages */
var PAGE_OF={home:"home",diary:"diary",write:"write",memory:"memory",us:"profile"};
function showPage(name){
  ["home","diary","write","memory","profile"].forEach(function(k){
    document.getElementById("page-"+k).hidden=(k!==name);
  });
  document.querySelectorAll(".nav [data-nav]").forEach(function(b){
    b.classList.toggle("active",PAGE_OF[b.getAttribute("data-nav")]===name);
  });
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-back]").forEach(function(el){
  el.addEventListener("click",function(){showPage("home")});
});
document.querySelectorAll("[data-nav]").forEach(function(el){
  el.addEventListener("click",function(){
    showPage(PAGE_OF[el.getAttribute("data-nav")]||"home");
  });
});


/* ---------- write page: editor, mood picker, save into diary ---------- */
var writeMood="";
document.querySelectorAll("#writeMoods button").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll("#writeMoods button").forEach(function(b){b.classList.remove("picked")});
    btn.classList.add("picked");
    writeMood=btn.getAttribute("data-mood");
    var r=btn.getBoundingClientRect();burst(r.left+r.width/2,r.top);
  });
});
(function(){
  var now=new Date();
  var months=["ဇန်နဝါရီ","ဖေဖော်ဝါရီ","မတ်","ဧပြီ","မေ","ဇွန်","ဇူလိုင်","ဩဂုတ်","စက်တင်ဘာ","အောက်တိုဘာ","နိုဝင်ဘာ","ဒီဇင်ဘာ"];
  var el=$("#writeDate");
  if(el)el.textContent="🌙 "+mm(now.getFullYear())+" "+months[now.getMonth()]+" "+mm(now.getDate())+" • "+PHASES[idx].badge;
})();
function escHtml(t){
  return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}
$("#saveEntryBtn").addEventListener("click",function(){
  var title=$("#entryTitle").value.trim();
  var text=$("#entryBody").value.trim();
  if(!title&&!text){
    $("#saveMsg").textContent="ခေါင်းစဉ် ဒါမှမဟုတ် မှတ်တမ်း တစ်ခုခု ရေးပါနော် 💖";
    $("#entryTitle").focus();
    return;
  }
  var now=new Date();
  var months=["ဇန်နဝါရီ","ဖေဖော်ဝါရီ","မတ်","ဧပြီ","မေ","ဇွန်","ဇူလိုင်","ဩဂုတ်","စက်တင်ဘာ","အောက်တိုဘာ","နိုဝင်ဘာ","ဒီဇင်ဘာ"];
  var item=document.createElement("article");
  item.className="t-item";
  item.innerHTML='<p class="t-date">💖 '+mm(now.getFullYear())+" "+months[now.getMonth()]+" "+mm(now.getDate())+" — "+PHASES[idx].badge+"</p>"+
    '<div class="t-card"><h3>'+escHtml(title||"ဒီနေ့ညရဲ့ မှတ်တမ်း 🌙")+"</h3>"+
    (text?"<p>"+escHtml(text).replace(/\n/g,"<br>")+"</p>":"")+
    (writeMood?'<span class="t-mood">'+escHtml(writeMood)+"</span>":"")+"</div>";
  var box=$("#savedEntries");
  box.insertBefore(item,box.firstChild);
  $("#entryTitle").value="";$("#entryBody").value="";
  writeMood="";
  document.querySelectorAll("#writeMoods button").forEach(function(b){b.classList.remove("picked")});
  $("#saveMsg").textContent="သိမ်းပြီးပြီ 💖 ဒိုင်ယာရီမှာ ကြည့်ပါ 🌙";
  playArpeggio();
  var r=this.getBoundingClientRect();
  confettiBurst(r.left+r.width/2,r.top+r.height/2);
  setTimeout(function(){showPage("diary")},650);
});

/* gentle music-box melody for the voice card */
var audioCtx=null,melodyTimer=null,playing=false;
function stopMelody(){
  playing=false;
  if(melodyTimer){clearInterval(melodyTimer);melodyTimer=null}
  var w=$("#voiceWave"),b=$("#playBtn");
  if(w)w.classList.remove("playing");
  if(b)b.textContent="▶ နားထောင်မယ်";
}
function toggleMelody(){
  if(playing){stopMelody();return}
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  if(!audioCtx)audioCtx=new AC();
  if(audioCtx.state==="suspended")audioCtx.resume();
  playing=true;
  var w=$("#voiceWave"),b=$("#playBtn");
  if(w)w.classList.add("playing");
  if(b)b.textContent="⏸ ရပ်မယ်";
  var notes=[523.25,587.33,659.25,783.99,659.25,587.33,523.25,440,523.25,659.25,783.99,880,783.99,659.25,587.33,523.25];
  var i=0;
  function playNote(){
    if(!playing)return;
    var t=audioCtx.currentTime;
    [notes[i%notes.length],notes[i%notes.length]*2].forEach(function(f,j){
      var o=audioCtx.createOscillator(),g=audioCtx.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(j?0.035:0.11,t);
      g.gain.exponentialRampToValueAtTime(0.0001,t+1.15);
      o.connect(g);g.connect(audioCtx.destination);
      o.start(t);o.stop(t+1.2);
    });
    i++;
  }
  playNote();
  melodyTimer=setInterval(playNote,620);
}

/* ---------- live effects: tap particles, ripple, chimes, confetti, shooting star ---------- */
var reducedMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var soundMuted=false;

function ensureAudio(){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return null;
  if(!audioCtx)audioCtx=new AC();
  if(audioCtx.state==="suspended")audioCtx.resume();
  return audioCtx;
}
function playTone(freq,delay,vol,dur){
  if(soundMuted)return;
  var ctx=ensureAudio();if(!ctx)return;
  var t=ctx.currentTime+(delay||0);
  [freq,freq*2].forEach(function(f,j){
    var o=ctx.createOscillator(),g=ctx.createGain();
    o.type="sine";o.frequency.value=f;
    var v=j?(vol||0.09)*0.35:(vol||0.09);
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(v,t+0.018);
    g.gain.exponentialRampToValueAtTime(0.0001,t+(dur||0.55));
    o.connect(g);g.connect(ctx.destination);
    o.start(t);o.stop(t+(dur||0.55)+0.05);
  });
}
function playPop(freq){
  if(soundMuted)return;
  var ctx=ensureAudio();if(!ctx)return;
  var t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
  o.type="sine";
  o.frequency.setValueAtTime(freq*1.35,t);
  o.frequency.exponentialRampToValueAtTime(freq,t+0.09);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(0.07,t+0.015);
  g.gain.exponentialRampToValueAtTime(0.0001,t+0.22);
  o.connect(g);g.connect(ctx.destination);
  o.start(t);o.stop(t+0.26);
}
function playArpeggio(){
  [783.99,987.77,1174.66,1567.98].forEach(function(f,i){playTone(f,i*0.11,0.09,0.8)});
}

/* gentle, different tone per card / nav / button */
var CARD_TONES={secret:880,star:1046.5,scratch:783.99,finger:987.77,capsule:659.25,voice:1174.66};
var NAV_TONES={home:783.99,diary:880,write:1174.66,memory:987.77,us:1046.5};
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("button"):null;
  if(!btn||btn.id==="soundToggle"||btn.id==="musicToggle"||btn.id==="fingerBtn")return;
  if(btn.hasAttribute("data-open"))playTone(CARD_TONES[btn.getAttribute("data-open")]||880,0,0.1,0.65);
  else if(btn.hasAttribute("data-nav"))playPop(NAV_TONES[btn.getAttribute("data-nav")]||784);
  else if(btn.id==="bellBtn")playTone(1318.5,0,0.09,0.9);
  else if(btn.id==="codeBtn")playPop(740);
  else if(btn.classList.contains("close")||btn.hasAttribute("data-back"))playPop(587.33);
  else playPop(659.25);
},true);

/* mute toggle */
var soundBtn=$("#soundToggle");
function syncSwitches(){
  var ss=$("#soundSwitch"),ms=$("#musicSwitch");
  if(ss)ss.setAttribute("aria-checked",soundMuted?"false":"true");
  if(ms)ms.setAttribute("aria-checked",bgPlaying?"true":"false");
}
function setSoundMuted(muted){
  soundMuted=muted;
  soundBtn.textContent=soundMuted?"🔇":"🔊";
  soundBtn.classList.toggle("muted",soundMuted);
  soundBtn.setAttribute("aria-pressed",soundMuted?"true":"false");
  soundBtn.title=soundMuted?"အသံပိတ်ထား 🔇":"အသံ 🔊";
  if(soundMuted){stopMelody();stopBgMusic()}else playTone(987.77,0,0.09,0.6);
  syncSwitches();
}
soundBtn.addEventListener("click",function(){setSoundMuted(!soundMuted)});
var soundSwitch=$("#soundSwitch");
if(soundSwitch)soundSwitch.addEventListener("click",function(){setSoundMuted(!soundMuted)});

/* floating hearts / sparkles / stars wherever you tap + press ripple */
var TAP_GLYPHS=["💖","✨","⭐","♡","✦","💛"];
document.addEventListener("pointerdown",function(e){
  if(e.button!==undefined&&e.button>0)return;
  /* ripple on buttons / cards / nav */
  var btn=e.target.closest?e.target.closest("button"):null;
  if(btn&&btn.id!=="fingerBtn"&&!reducedMotion){
    var r=btn.getBoundingClientRect(),size=Math.max(r.width,r.height)*2.1;
    var rip=document.createElement("span");
    rip.className="ripple";
    rip.style.width=size+"px";rip.style.height=size+"px";
    rip.style.left=(e.clientX-r.left)+"px";rip.style.top=(e.clientY-r.top)+"px";
    btn.appendChild(rip);
    (function(el){setTimeout(function(){el.remove()},700)})(rip);
  }
  if(reducedMotion)return;
  if(document.querySelectorAll(".tap-particle").length>54)return;
  var count=6;
  for(var i=0;i<count;i++){
    var p=document.createElement("span");
    p.className="tap-particle";
    p.textContent=TAP_GLYPHS[Math.floor(Math.random()*TAP_GLYPHS.length)];
    p.style.left=e.clientX+"px";p.style.top=e.clientY+"px";
    p.style.fontSize=(13+Math.random()*13).toFixed(0)+"px";
    p.style.setProperty("--dx",(Math.random()*110-55).toFixed(0)+"px");
    p.style.setProperty("--dy",(55+Math.random()*85).toFixed(0)+"px");
    p.style.setProperty("--rot",(Math.random()*80-40).toFixed(0)+"deg");
    p.style.animationDelay=(Math.random()*0.09).toFixed(2)+"s";
    document.body.appendChild(p);
    (function(el){setTimeout(function(){el.remove()},1350)})(p);
  }
},{passive:true});

/* heart confetti burst (secret-code success) */
function confettiBurst(x,y){
  burst(x,y);
  if(reducedMotion)return;
  var glyphs=["💖","💛","✨","⭐","♡","🩷"];
  for(var i=0;i<38;i++){
    var c=document.createElement("span");
    c.className="confetti-piece";
    c.textContent=glyphs[i%glyphs.length];
    c.style.left=x+"px";c.style.top=y+"px";
    c.style.fontSize=(12+Math.random()*16).toFixed(0)+"px";
    var angle=Math.random()*Math.PI*2,dist=70+Math.random()*190;
    c.style.setProperty("--dx",(Math.cos(angle)*dist).toFixed(0)+"px");
    c.style.setProperty("--dy",(Math.sin(angle)*dist*0.75+150).toFixed(0)+"px");
    c.style.setProperty("--rot",(Math.random()*540-270).toFixed(0)+"deg");
    c.style.animationDelay=(Math.random()*0.14).toFixed(2)+"s";
    document.body.appendChild(c);
    (function(el){setTimeout(function(){el.remove()},2200)})(c);
  }
}

/* occasional shooting star across the hero window */
function spawnShootingStar(){
  var win=document.querySelector(".hero-card");
  if(!win)return;
  var s=document.createElement("span");
  s.className="shooting-star";
  s.style.top=(7+Math.random()*30)+"%";
  s.style.left=(58+Math.random()*32)+"%";
  win.appendChild(s);
  setTimeout(function(){s.remove()},1600);
}
function scheduleShootingStar(first){
  setTimeout(function(){
    if(!reducedMotion&&!document.hidden&&!document.getElementById("page-home").hidden)spawnShootingStar();
    scheduleShootingStar(false);
  },first?2600:7000+Math.random()*8000);
}
scheduleShootingStar(true);

/* ---------- daily love letter (rotates by day of year) ---------- */
var DAILY_LETTERS=[
  "ဒီနေ့လည်း မင်းကို သတိရတယ်။ လကို ကြည့်တိုင်း မင်းမျက်နှာလေး မြင်ယောင်တယ် 💖",
  "မင်းရှိတဲ့ ညတိုင်းမှာ လဟာ ပိုလှတယ်။ ဒီနေ့ညလည်း အတူကြည့်ကြမယ်နော် 🌙",
  "အဝေးမှာရှိလည်း ကောင်းကင်က တစ်ခုတည်းပဲ။ တူညီတဲ့ လကို ကြည့်နေတယ် ✨",
  "မင်းရယ်သံလေး ကြားချင်တယ်။ ဒီနေ့ တစ်နေ့လုံး မင်းအကြောင်းပဲ စဉ်းစားနေမိတယ် 💛",
  "ကြယ်တွေရေတွက်ရင်း မင်းကို လွမ်းတယ်။ ကြယ်တစ်လုံးတိုင်းက ငါ့အချစ်ပဲ ⭐",
  "ဒီနေ့ ပင်ပန်းခဲ့လား။ ငါ့ရင်ခွင်ထဲမှာ အနားယူပါ — စိတ်နဲ့ပဲ ဖြစ်ဖြစ် 🤗💖",
  "မင်းက ငါ့ရဲ့ လပြည့်ညပဲ။ မှောင်မိုက်တဲ့ရက်တွေမှာတောင် မင်းကြောင့် လင်းတယ် 🌕",
  "ဘာမှမလိုဘူး၊ မင်းရှိရင် ပြည့်စုံပြီ။ ဒီနေ့လည်း ချစ်တယ် kALAY 💖",
  "လေညှင်းလေး တိုက်တိုင်း မင်းဆံပင်နံ့လေး သတိရတယ်။ လွမ်းတယ် အရမ်း 🌸",
  "ဒီနေ့ည အိပ်မက်ထဲမှာ တွေ့ကြမယ်။ လက သက်သေပဲ 🌙💤",
  "မင်းနဲ့ အတူရှိတဲ့ ရက်တွေက ငါ့ဘဝရဲ့ အလှဆုံးနေ့တွေပဲ။ ကျေးဇူးတင်တယ် 💖",
  "မိုးရွာရွာ နေပူပူ မင်းအပေါ် ငါ့အချစ်က မပြောင်းဘူး။ ထာဝရပဲ ♾️",
  "ဒီနေ့ မင်းပြုံးတာ မြင်ချင်တယ်။ ပြုံးလိုက်နော် — ငါကြည့်နေတယ် 😊💖",
  "နှစ်ယောက်ထဲ ကမ္ဘာလေးမှာ မင်းက ငါ့ရဲ့ တစ်ခုတည်းသော လပဲ 🌙💖"
];
(function(){
  var now=new Date();
  var dayOfYear=Math.floor((now-new Date(now.getFullYear(),0,0))/86400000);
  var months=["ဇန်နဝါရီ","ဖေဖော်ဝါရီ","မတ်","ဧပြီ","မေ","ဇွန်","ဇူလိုင်","ဩဂုတ်","စက်တင်ဘာ","အောက်တိုဘာ","နိုဝင်ဘာ","ဒီဇင်ဘာ"];
  $("#dailyDate").textContent=mm(now.getFullYear())+" "+months[now.getMonth()]+" "+mm(now.getDate());
  $("#dailyLetter").textContent=DAILY_LETTERS[dayOfYear%DAILY_LETTERS.length];
})();

/* ---------- background music (generated WebAudio loop, off by default) ---------- */
var bgPlaying=false,bgTimer=null,bgStep=0;
var BG_CHORDS=[
  [261.63,329.63,392,523.25,659.25,523.25,392,329.63],
  [220,261.63,329.63,440,523.25,440,329.63,261.63],
  [174.61,220,261.63,349.23,440,349.23,261.63,220],
  [196,246.94,293.66,392,493.88,392,293.66,246.94]
];
function bgNote(freq,vol,dur){
  var ctx=ensureAudio();if(!ctx)return;
  var t=ctx.currentTime;
  [freq,freq*2].forEach(function(f,j){
    var o=ctx.createOscillator(),g=ctx.createGain();
    o.type="sine";o.frequency.value=f;
    g.gain.setValueAtTime(0.0001,t);
    g.gain.exponentialRampToValueAtTime(j?vol*0.3:vol,t+0.03);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g);g.connect(ctx.destination);
    o.start(t);o.stop(t+dur+0.05);
  });
}
function bgTick(){
  if(!bgPlaying)return;
  var chord=BG_CHORDS[Math.floor(bgStep/8)%BG_CHORDS.length];
  var pos=bgStep%8;
  bgNote(chord[pos],0.055,1.5);
  if(pos===0)bgNote(chord[0]/2,0.045,3.2);
  if(pos===4)bgNote(chord[2]/2,0.032,2.2);
  bgStep++;
}
function stopBgMusic(){
  bgPlaying=false;
  if(bgTimer){clearInterval(bgTimer);bgTimer=null}
  var b=$("#musicToggle");
  if(b){b.classList.remove("playing");b.setAttribute("aria-pressed","false");b.title="နောက်ခံတေး 🎵"}
  if(typeof syncSwitches==="function")syncSwitches();
}
function toggleBgMusic(){
  if(bgPlaying){stopBgMusic();return}
  if(soundMuted){
    soundMuted=false;
    soundBtn.textContent="🔊";soundBtn.classList.remove("muted");
    soundBtn.setAttribute("aria-pressed","false");soundBtn.title="အသံ 🔊";
  }
  if(!ensureAudio())return;
  bgPlaying=true;bgStep=0;
  var b=$("#musicToggle");
  b.classList.add("playing");
  b.setAttribute("aria-pressed","true");b.title="နောက်ခံတေး ရပ်မယ် 🎶";
  bgTick();
  bgTimer=setInterval(bgTick,560);
  syncSwitches();
}
$("#musicToggle").addEventListener("click",toggleBgMusic);
var musicSwitch=$("#musicSwitch");
if(musicSwitch)musicSwitch.addEventListener("click",toggleBgMusic);

/* ---------- our photos (device picker, client-side preview only) ---------- */
var photoCount=0;
$("#photoPickBtn").addEventListener("click",function(){$("#photoInput").click()});
$("#photoInput").addEventListener("change",function(e){
  var files=Array.prototype.slice.call(e.target.files||[]);
  files.slice(0,Math.max(0,12-photoCount)).forEach(function(file){
    if(!/^image\//.test(file.type))return;
    var url=URL.createObjectURL(file);
    var item=document.createElement("div");item.className="photo-item";
    var img=document.createElement("img");
    img.src=url;img.alt="ငါတို့ပုံလေး 📸";
    img.addEventListener("click",function(){
      openSheet('<img class="photo-large" src="'+url+'" alt="">'+
        '<h3 id="sheetTitle">ငါတို့ပုံလေး 📸💖<span class="en-sub" lang="en">Our Photo</span></h3>'+
        "<p>တူညီတဲ့ လအောက်က အမှတ်တရ 🌙</p>");
    });
    var rm=document.createElement("button");
    rm.className="photo-remove";rm.textContent="✕";
    rm.setAttribute("aria-label","ပုံဖျက်ရန်");
    rm.addEventListener("click",function(ev){
      ev.stopPropagation();
      URL.revokeObjectURL(url);
      item.remove();photoCount--;
      $("#photoEmpty").style.display=photoCount?"none":"";
    });
    item.appendChild(img);item.appendChild(rm);
    $("#photoGrid").appendChild(item);
    photoCount++;
  });
  $("#photoEmpty").style.display=photoCount?"none":"";
  e.target.value="";
});
/* ---------- search filter + mood picker ---------- */
var searchInput=$("#searchInput");
if(searchInput){
  searchInput.addEventListener("input",function(){
    var q=searchInput.value.trim().toLowerCase(),visible=0;
    document.querySelectorAll("#page-home .searchable").forEach(function(el){
      var show=!q||el.textContent.toLowerCase().indexOf(q)>-1;
      el.style.display=show?"":"none";
      if(show)visible++;
    });
    var inTreasure=false;
    if(q)document.querySelectorAll("#page-memory .searchable").forEach(function(el){
      if(el.textContent.toLowerCase().indexOf(q)>-1)inTreasure=true;
    });
    var empty=$("#searchEmpty");
    empty.textContent=inTreasure?"🌙 အဲဒါ ရတနာသေတ္တာ page မှာ ရှိတယ် — အောက်က ရတနာသေတ္တာ ကိုနှိပ်ပါ ✨":"🌙 မတွေ့ဘူး — တခြားစာလုံးနဲ့ ရှာကြည့်ပါ";
    empty.hidden=visible>0;
  });
}
document.querySelectorAll("#moods button").forEach(function(btn){
  btn.addEventListener("click",function(){
    document.querySelectorAll("#moods button").forEach(function(b){b.classList.remove("picked")});
    btn.classList.add("picked");
    $("#moodMsg").textContent=btn.getAttribute("data-mood");
    var r=btn.getBoundingClientRect();
    burst(r.left+r.width/2,r.top);
  });
});

/* small API for features.js (account / chat / notifications …) */
window.MoonDiary={openSheet:openSheet,closeSheet:closeSheet,burst:burst,
  confettiBurst:confettiBurst,showPage:showPage,mm:mm,escHtml:escHtml};
})();


// ===== separated =====
/* ============================================================
   Moon Diary — features.js
   Six added features, one section each. Loaded after app.js.
   Everything here is session-only (in memory) until Firebase
   is connected — the UI says so wherever it matters.
   §1 two-account UI   §2 chat          §3 daily question + mood
   §4 anniversary      §5 photo album   §6 notification center
   ============================================================ */
(function(){
"use strict";
var MD=window.MoonDiary||{};
var $=function(s){return document.querySelector(s)};
var mm=MD.mm||function(n){return String(n)};
var esc=MD.escHtml||function(t){return t};
var MONTHS=["ဇန်နဝါရီ","ဖေဖော်ဝါရီ","မတ်","ဧပြီ","မေ","ဇွန်","ဇူလိုင်","ဩဂုတ်","စက်တင်ဘာ","အောက်တိုဘာ","နိုဝင်ဘာ","ဒီဇင်ဘာ"];
function pad(n){return (n<10?"0":"")+n}
function fmtDate(d){return mm(d.getFullYear())+" "+MONTHS[d.getMonth()]+" "+mm(d.getDate())}
function fmtTime(d){return mm(pad(d.getHours()))+":"+mm(pad(d.getMinutes()))}
function todayMidnight(){var d=new Date();d.setHours(0,0,0,0);return d}
function daysUntil(target){return Math.round((target-todayMidnight())/86400000)}

/* shared state (session only) */
var me="kALAY";                 /* who is using the app right now */
var paired=false;               /* invite-code pairing state */
var notifs=[];                  /* §6 notification center entries */
function other(){return me==="KOKO"?"kALAY":"KOKO"}

/* ============================================================
   §0  Animated login splash — stars, rising hearts, enter
       (account picks share §1's .account-pick handling)
   ============================================================ */
(function(){
  var splash=$("#loginSplash");
  if(!splash)return;
  /* twinkling stars */
  var stars=$("#loginStars"),html="";
  for(var i=0;i<70;i++){
    var s=(Math.random()*2.2+1).toFixed(1);
    html+='<i style="left:'+(Math.random()*100)+'%;top:'+(Math.random()*100)+
      '%;width:'+s+'px;height:'+s+'px;--d:'+(1.5+Math.random()*2.6).toFixed(2)+'s"></i>';
  }
  stars.innerHTML=html;
  /* hearts rising from the bottom */
  var hearts=$("#loginHearts"),glyphs=["💗","♡","💖","✨","🩷"];
  for(var j=0;j<16;j++){
    var el=document.createElement("span");
    el.textContent=glyphs[j%glyphs.length];
    el.style.left=(3+Math.random()*94)+"%";
    el.style.fontSize=(14+Math.random()*18).toFixed(0)+"px";
    el.style.setProperty("--t",(6.5+Math.random()*5).toFixed(2)+"s");
    el.style.setProperty("--dl",(-Math.random()*9).toFixed(2)+"s");
    el.style.setProperty("--sw",(Math.random()*70-35).toFixed(0)+"px");
    hearts.appendChild(el);
  }
  document.body.classList.add("login-open");

  function enterApp(){
    var code=$("#loginCode").value.trim();
    if(code&&!paired){
      var res=tryPair(code);
      if(!res.ok){
        $("#loginMsg").textContent=res.msg;
        var card=splash.querySelector(".login-card");
        card.classList.remove("shake");void card.offsetWidth;card.classList.add("shake");
        $("#loginCode").focus();
        return;
      }
    }
    splash.classList.add("leaving");
    document.body.classList.remove("login-open");
    notify("🌙","မင်္ဂလာပါ "+me+" 💗",
      paired?"နှစ်ယောက် ချိတ်မိထားတယ် — ဒီနေ့ည လကို အတူကြည့်ကြမယ် 💖"
            :"ဒီနေ့ည လကို ကြည့်ဖို့ မမေ့နဲ့နော် 💖",true);
    setTimeout(function(){
      splash.hidden=true;
      splash.classList.remove("leaving");
      if(MD.burst)MD.burst(window.innerWidth/2,window.innerHeight*0.32);
    },580);
  }
  $("#loginEnterBtn").addEventListener("click",enterApp);
  $("#loginCode").addEventListener("keydown",function(e){
    if(e.key==="Enter")enterApp();
  });
  document.addEventListener("keydown",function(e){
    if(e.key==="Escape"&&!splash.hidden)enterApp();
  });
  var reopen=$("#reopenLoginBtn");
  if(reopen)reopen.addEventListener("click",function(){
    $("#loginMsg").textContent="";
    splash.hidden=false;
    document.body.classList.add("login-open");
    splash.scrollTop=0;
  });
})();

/* ============================================================
   §1  Two-account UI — choose KOKO / kALAY, invite code, paired
   ============================================================ */
function genInviteCode(){
  var chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",code="";
  for(var i=0;i<6;i++)code+=chars[Math.floor(Math.random()*chars.length)];
  return "MOON-"+code;
}
var myInviteCode=genInviteCode();
$("#myInviteCode").textContent=myInviteCode;

function setMe(name,announce){
  me=name;
  document.querySelectorAll(".account-pick").forEach(function(b){
    var on=b.getAttribute("data-person")===name;
    b.classList.toggle("picked",on);
    b.setAttribute("aria-checked",on?"true":"false");
  });
  var greet=$("#greetName");if(greet)greet.textContent=name;
  document.querySelectorAll(".who-name").forEach(function(el){el.textContent=name});
  /* chat bubbles flip side when you switch account */
  document.querySelectorAll(".chat-row").forEach(function(row){
    var mine=row.getAttribute("data-sender")===name;
    row.classList.toggle("mine",mine);
    row.classList.toggle("theirs",!mine);
  });
  if(announce)notify("👥","အကောင့် ပြောင်းလိုက်ပြီ",name+" အနေနဲ့ သုံးနေတယ် 🌙",true);
}
document.querySelectorAll(".account-pick").forEach(function(btn){
  btn.addEventListener("click",function(){
    if(btn.getAttribute("data-person")===me)return;
    setMe(btn.getAttribute("data-person"),true);
    var r=btn.getBoundingClientRect();
    if(MD.burst)MD.burst(r.left+r.width/2,r.top+20);
  });
});

$("#copyInviteBtn").addEventListener("click",function(){
  var msg=$("#pairMsg");
  function done(){msg.textContent="Copy ပြီးပြီ 📋 "+other()+" ကို ပို့ပေးပါ 💖"}
  function fallback(){
    var ta=document.createElement("textarea");
    ta.value=myInviteCode;ta.style.position="fixed";ta.style.opacity="0";
    document.body.appendChild(ta);ta.select();
    try{document.execCommand("copy");done()}
    catch(e){msg.textContent="ကိုယ့် code က "+myInviteCode+" — လက်နဲ့ ကူးပို့ပါ 📋"}
    ta.remove();
  }
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(myInviteCode).then(done,fallback);
  }else fallback();
});
$("#newInviteBtn").addEventListener("click",function(){
  myInviteCode=genInviteCode();
  $("#myInviteCode").textContent=myInviteCode;
  $("#pairMsg").textContent="Invite code အသစ် ရပြီ 🔄 "+other()+" ကို အသစ် ပို့ပေးပါ";
});

/* shared by the profile card and the login splash (§0) */
function tryPair(rawCode){
  var code=(rawCode||"").trim().toUpperCase().replace(/\s+/g,"");
  if(/^[A-Z0-9]{6}$/.test(code))code="MOON-"+code;
  if(!/^MOON-[A-Z0-9]{6}$/.test(code)){
    return {ok:false,msg:"Code ပုံစံ မှားနေတယ် 🙈 MOON-XXXXXX ပုံစံ ရိုက်ပါ"};
  }
  if(code===myInviteCode){
    return {ok:false,msg:"ဒါ ကိုယ့် code ကြီး 🙈 "+other()+" ရဲ့ code ကို ရိုက်ပါ"};
  }
  paired=true;
  $("#pairedBanner").hidden=false;
  var chip=$("#pairChip");
  chip.textContent="ချိတ်မိပြီ 💖";chip.classList.add("ok");
  notify("💖","နှစ်ယောက် ချိတ်မိပြီ","KOKO ❤️ kALAY — invite code နဲ့ ချိတ်မိသွားပြီ 🌙");
  return {ok:true,msg:"ချိတ်မိပြီ 💖 KOKO ❤️ kALAY — အခု chat ပြောလို့ရပြီ 🌙"};
}
$("#pairBtn").addEventListener("click",function(){
  var input=$("#partnerCode"),msg=$("#pairMsg");
  var res=tryPair(input.value);
  msg.textContent=res.msg;
  if(!res.ok){input.focus();return}
  input.value="";
  var r=this.getBoundingClientRect();
  if(MD.confettiBurst)MD.confettiBurst(r.left+r.width/2,r.top+r.height/2);
});
$("#unpairBtn").addEventListener("click",function(){
  paired=false;
  $("#pairedBanner").hidden=true;
  var chip=$("#pairChip");
  chip.textContent="မချိတ်ရသေး";chip.classList.remove("ok");
  $("#pairMsg").textContent="ဖြုတ်လိုက်ပြီ — ပြန်ချိတ်ချင်ရင် invite code ပြန်ရိုက်ပါ 🌙";
  notify("🌙","ချိတ်ထားတာ ဖြုတ်လိုက်ပြီ","Invite code နဲ့ အချိန်မရွေး ပြန်ချိတ်လို့ရတယ်",true);
});

/* ============================================================
   §2  Chat — send as the chosen account, quick messages
   ============================================================ */
function sendChat(text){
  text=(text||"").trim();
  if(!text)return;
  var empty=$("#chatEmpty");if(empty)empty.remove();
  var row=document.createElement("div");
  row.className="chat-row mine";
  row.setAttribute("data-sender",me);
  var who=document.createElement("span");who.className="chat-who";who.textContent=me;
  var bubble=document.createElement("div");bubble.className="chat-bubble";bubble.textContent=text;
  var time=document.createElement("span");time.className="chat-time";time.textContent=fmtTime(new Date());
  row.appendChild(who);row.appendChild(bubble);row.appendChild(time);
  var log=$("#chatLog");
  log.appendChild(row);
  log.scrollTop=log.scrollHeight;
  notify("💬",me+" စာပို့လိုက်ပြီ","“"+(text.length>60?text.slice(0,60)+"…":text)+"”",true);
}
$("#chatForm").addEventListener("submit",function(e){
  e.preventDefault();
  var input=$("#chatInput");
  sendChat(input.value);
  input.value="";input.focus();
});
document.querySelectorAll("[data-quick]").forEach(function(btn){
  btn.addEventListener("click",function(){sendChat(btn.getAttribute("data-quick"))});
});

/* ============================================================
   §3  Daily question + mood for both people
   ============================================================ */
var DAILY_QUESTIONS=[
  "ဒီနေ့ ငါ့ကို အလွမ်းဆုံး အချိန်က ဘယ်အချိန်လဲ? 🥺",
  "ငါတို့ရဲ့ အမှတ်တရထဲမှာ အကြိုက်ဆုံးက ဘာလဲ? 💖",
  "ဒီနေ့ည လကို ကြည့်ရင် ဘာဆုတောင်းချင်လဲ? 🌙",
  "ငါ့ရဲ့ ဘယ်အချက်က မင်းကို အပျော်ဆုံး ဖြစ်စေလဲ? 😊",
  "နောက်တစ်ခါ တွေ့ရင် ဘာအရင် လုပ်ချင်လဲ? ✨",
  "ဒီနေ့ မင်းရဲ့ စိတ်ကို သီချင်းတစ်ပုဒ်နဲ့ ဖော်ပြရင် ဘာလဲ? 🎵",
  "ငါတို့ အတူသွားချင်တဲ့ နေရာက ဘယ်နေရာလဲ? 🗺️",
  "ဒီနေ့ ငါ့အတွက် စကားတစ်ခွန်း ပြောပါဆို ဘာပြောမလဲ? 💌",
  "မင်းပင်ပန်းတဲ့နေ့မှာ ငါ ဘာလုပ်ပေးရင် အကောင်းဆုံးလဲ? 🤗",
  "ငါတို့ရဲ့ နောက်ထပ် အိပ်မက်က ဘာလဲ? ⭐",
  "ဒီနေ့ မင်းကို ပြုံးစေခဲ့တဲ့ အရာက ဘာလဲ? 🌸",
  "လကြီးကို ကြည့်တိုင်း ငါ့ကို ဘာကြောင့် သတိရတာလဲ? 🌕",
  "ငါနဲ့ အတူ တစ်သက်လုံး လုပ်ချင်တဲ့ အရာက ဘာလဲ? ♾️",
  "ဒီနေ့အတွက် ကျေးဇူးတင်ချင်တဲ့ အရာတစ်ခုက ဘာလဲ? 💛"
];
var now3=new Date();
var dayOfYear=Math.floor((now3-new Date(now3.getFullYear(),0,0))/86400000);
var todayQuestion=DAILY_QUESTIONS[dayOfYear%DAILY_QUESTIONS.length];
$("#dailyQuestion").textContent=todayQuestion;
$("#dailyQDate").textContent=fmtDate(now3);

var dailyAnswers={KOKO:"",kALAY:""};
function renderDailyAnswers(){
  var box=$("#dailyAnswers"),html="";
  ["KOKO","kALAY"].forEach(function(name){
    if(dailyAnswers[name]){
      html+='<div class="answer-card"><small>'+name+" ရဲ့ အဖြေ 💖</small><p>"+
        esc(dailyAnswers[name]).replace(/\n/g,"<br>")+"</p></div>";
    }
  });
  box.innerHTML=html;
}
$("#dailySaveBtn").addEventListener("click",function(){
  var input=$("#dailyAnswer"),val=input.value.trim();
  if(!val){
    $("#dailyMsg").textContent="အဖြေလေး အရင် ရေးပါနော် 💖";
    input.focus();return;
  }
  dailyAnswers[me]=val;
  renderDailyAnswers();
  input.value="";
  $("#dailyMsg").textContent=me+" ရဲ့ အဖြေ သိမ်းပြီးပြီ 💖 "+other()+" ရဲ့ အဖြေလည်း စောင့်နေမယ် 🌙";
  notify("💬","နေ့တိုင်းမေးခွန်း အဖြေရပြီ",me+" က ဒီနေ့ရဲ့ မေးခွန်းကို ဖြေလိုက်ပြီ 💖");
  var r=this.getBoundingClientRect();
  if(MD.burst)MD.burst(r.left+r.width/2,r.top);
});

/* mood picks (diary + write pages) land on the chosen account */
var moods={KOKO:"",kALAY:""};
function renderMoods(){
  $("#moodKoko").textContent=moods.KOKO||"မရွေးရသေး 🌙";
  $("#moodKalay").textContent=moods.kALAY||"မရွေးရသေး 🌙";
}
document.querySelectorAll("#moods button,#writeMoods button").forEach(function(btn){
  btn.addEventListener("click",function(){
    moods[me]=btn.getAttribute("data-mood");
    renderMoods();
    notify("💗",me+" ရဲ့ mood",me+" — "+moods[me]);
  });
});

/* ============================================================
   §4  Anniversary countdowns (+ add your own, session only)
   ============================================================ */
var START=new Date(2022,3,12),CAPSULE=new Date(2027,3,12);
var customDays=[];   /* {label, month, day} — repeats every year */

function nextYearly(month,day){
  var t=todayMidnight();
  var cand=new Date(t.getFullYear(),month,day);
  if(cand<t)cand=new Date(t.getFullYear()+1,month,day);
  return cand;
}
function countItem(emoji,label,sub,target){
  var d=daysUntil(target);
  return {emoji:emoji,label:label,sub:sub+" • "+fmtDate(target),days:d};
}
var nextAnni=nextYearly(3,12);
function countdownItems(){
  var items=[];
  items.push(countItem("💖","နှစ်ပတ်လည် "+mm(nextAnni.getFullYear()-2022)+" နှစ်",
    "၂၀၂၂ ဧပြီ ၁၂ ကစပြီး",nextAnni));
  var together=Math.floor((todayMidnight()-new Date(2022,3,12))/86400000);
  var milestone=Math.ceil((together+1)/100)*100;
  var milestoneDate=new Date(2022,3,12+milestone);
  items.push(countItem("🌙","အတူရှိတာ "+mm(milestone)+" ရက် ပြည့်မယ့်နေ့",
    "အခု "+mm(together.toLocaleString("en-US"))+" ရက်",milestoneDate));
  items.push(countItem("⏳","အချိန်သေတ္တာ ပွင့်မယ့်နေ့","ရတနာသေတ္တာထဲက လျှို့ဝှက်ချက်",CAPSULE));
  customDays.forEach(function(c){
    items.push(countItem("🎂",c.label,"နှစ်တိုင်း အမှတ်တရနေ့",nextYearly(c.month,c.day)));
  });
  return items;
}
function renderCountdowns(){
  $("#countGrid").innerHTML=countdownItems().map(function(it){
    var right=it.days===0
      ? '<div class="c-days"><b>ဒီနေ့!</b><small>🎉 ပျော်ရွှင်ပါစေ</small></div>'
      : '<div class="c-days"><b>'+mm(it.days)+'</b><small>ရက် ကျန်သေးတယ်</small></div>';
    return '<div class="count-item'+(it.days===0?" today":"")+'">'+
      '<span class="c-emoji" aria-hidden="true">'+it.emoji+"</span>"+
      '<span class="c-txt"><b>'+esc(it.label)+"</b><small>"+esc(it.sub)+"</small></span>"+
      right+"</div>";
  }).join("");
}
renderCountdowns();
setInterval(renderCountdowns,60000);

$("#anniForm").addEventListener("submit",function(e){
  e.preventDefault();
  var label=$("#anniLabel").value.trim(),dateVal=$("#anniDate").value,msg=$("#anniMsg");
  if(!label||!dateVal){
    msg.textContent="နေ့နာမည်နဲ့ ရက်စွဲ နှစ်ခုလုံး ထည့်ပါနော် 💖";
    return;
  }
  var parts=dateVal.split("-");
  customDays.push({label:label,month:+parts[1]-1,day:+parts[2]});
  renderCountdowns();
  msg.textContent="“"+label+"” countdown ထည့်ပြီးပြီ 🎂💖";
  notify("🎂","အမှတ်တရနေ့ အသစ်","“"+label+"” countdown ထည့်လိုက်ပြီ ⏳");
  $("#anniLabel").value="";$("#anniDate").value="";
});

/* ============================================================
   §5  Photo album — count chip, clear all, activity note
       (picker + grid themselves live in app.js)
   ============================================================ */
function syncPhotoChip(){
  var n=document.querySelectorAll("#photoGrid .photo-item").length;
  $("#photoCountChip").textContent="ပုံ "+mm(n)+" ပုံ";
  $("#photoClearBtn").hidden=n===0;
}
if(window.MutationObserver){
  new MutationObserver(syncPhotoChip).observe($("#photoGrid"),{childList:true});
}
syncPhotoChip();
$("#photoClearBtn").addEventListener("click",function(){
  document.querySelectorAll("#photoGrid .photo-remove").forEach(function(b){b.click()});
  syncPhotoChip();
  notify("📸","Album ရှင်းလိုက်ပြီ","ပုံတွေ အကုန် ဖျက်လိုက်ပြီ 🌙",true);
});
/* capture phase: read the file count before app.js clears the input */
document.addEventListener("change",function(e){
  if(e.target&&e.target.id==="photoInput"&&e.target.files&&e.target.files.length){
    var n=0;
    Array.prototype.forEach.call(e.target.files,function(f){if(/^image\//.test(f.type))n++});
    if(n)notify("📸","Album ထဲ ပုံအသစ်",me+" က ပုံ "+mm(n)+" ပုံ ထည့်လိုက်ပြီ 💖");
  }
},true);

/* ============================================================
   §6  Notification center — bell badge, sheet, profile list
   ============================================================ */
function notify(emoji,title,body,alreadyRead){
  notifs.unshift({emoji:emoji,title:title,body:body,time:new Date(),read:!!alreadyRead});
  renderNotifs();
}
function notifListHTML(){
  if(!notifs.length){
    return '<div class="notif-empty">🌙 အသိပေးချက် မရှိသေးဘူး<br>တစ်ယောက်ယောက် ရေးရင် ဒီမှာ ပေါ်မယ် 💖</div>';
  }
  return notifs.map(function(n){
    return '<div class="notif-item'+(n.read?"":" unread")+'">'+
      '<span class="n-emoji" aria-hidden="true">'+n.emoji+"</span>"+
      '<span class="n-txt"><b>'+esc(n.title)+"</b><p>"+esc(n.body)+"</p></span>"+
      '<span class="n-time">'+fmtTime(n.time)+"</span></div>";
  }).join("");
}
function renderNotifs(){
  var list=$("#notifList");if(list)list.innerHTML=notifListHTML();
  var unread=notifs.filter(function(n){return !n.read}).length;
  var badge=$("#notifBadge");
  if(badge){badge.hidden=unread===0;badge.textContent=mm(unread)}
  var chip=$("#notifChip");
  if(chip)chip.textContent=!notifs.length?"မရှိသေးဘူး"
    :unread?("မဖတ်ရသေး "+mm(unread)+" ခု"):"အကုန် ဖတ်ပြီးပြီ ✓";
}
$("#notifReadAll").addEventListener("click",function(){
  notifs.forEach(function(n){n.read=true});
  renderNotifs();
});
$("#notifClear").addEventListener("click",function(){
  notifs.length=0;
  renderNotifs();
});

/* bell opens the notification center (replace app.js's static sheet) */
(function(){
  var bell=$("#bellBtn");
  if(!bell||!MD.openSheet)return;
  var fresh=bell.cloneNode(true);
  bell.parentNode.replaceChild(fresh,bell);
  fresh.addEventListener("click",function(){
    MD.openSheet('<h3 id="sheetTitle">🔔 အသိပေးချက်များ<span class="en-sub" lang="en">Notifications</span></h3>'+
      '<div class="notif-list">'+notifListHTML()+"</div>"+
      "<p>ညတိုင်း လကို ကြည့်ဖို့ မမေ့နဲ့နော် 🌙💖</p>"+
      '<button class="close" id="sheetNotifBtn" style="margin-top:6px">ပရိုဖိုင် page မှာ ကြည့်မယ် 💗</button>');
    notifs.forEach(function(n){n.read=true});
    renderNotifs();
    var go=$("#sheetNotifBtn");
    if(go)go.addEventListener("click",function(){
      MD.closeSheet();
      MD.showPage("profile");
      setTimeout(function(){
        var card=$("#notifCard");
        if(card)card.scrollIntoView({behavior:"smooth",block:"start"});
      },80);
    });
  });
})();

/* diary saves show up here too (capture before app.js clears the form) */
document.addEventListener("click",function(e){
  var btn=e.target.closest?e.target.closest("#saveEntryBtn"):null;
  if(!btn)return;
  var title=$("#entryTitle").value.trim(),text=$("#entryBody").value.trim();
  if(title||text){
    notify("📖",me+" မှတ်တမ်း အသစ် ရေးလိုက်ပြီ",
      "“"+(title||"ဒီနေ့ညရဲ့ မှတ်တမ်း 🌙")+"” — ဒိုင်ယာရီမှာ ကြည့်ပါ 💖");
  }
},true);

/* welcome notifications for this session */
notify("🎂","နှစ်ပတ်လည် နီးလာပြီ",
  "နှစ်ပတ်လည် "+mm(nextAnni.getFullYear()-2022)+" နှစ်ပြည့်ဖို့ "+mm(daysUntil(nextAnni))+" ရက်ပဲ ကျန်တော့တယ် 💖");
notify("💬","ဒီနေ့ရဲ့ မေးခွန်း ရပြီ","“"+todayQuestion+"”");
notify("🌙","ဒီနေ့ည","လကို ကြည့်ဖို့ မမေ့နဲ့နော် — တူညီတဲ့ လကို ကြည့်နေတယ် 💖");
renderNotifs();
setMe(me,false);

/* small API for updates.js (theme / calendar / quiz / playlist …) */
MD.notify=notify;
MD.me=function(){return me};
MD.other=other;
})();


// ===== separated =====
/* ============================================================
   Moon Diary — updates.js
   Six update features, one section each. Loaded after features.js.
   Session-only (in memory), same as features.js, until Firebase.
   §1 dark/light mode   §2 full moon calendar  §3 couple quiz
   §4 song playlist     §5 places list         §6 wish list
   ============================================================ */
(function(){
"use strict";
var MD=window.MoonDiary||{};
var $=function(s){return document.querySelector(s)};
var mm=MD.mm||function(n){return String(n)};
var esc=MD.escHtml||function(t){return t};
var MONTHS=["ဇန်နဝါရီ","ဖေဖော်ဝါရီ","မတ်","ဧပြီ","မေ","ဇွန်","ဇူလိုင်","ဩဂုတ်","စက်တင်ဘာ","အောက်တိုဘာ","နိုဝင်ဘာ","ဒီဇင်ဘာ"];
function notify(emoji,title,body){
  if(MD.notify)MD.notify(emoji,title,body,true);
}
function me(){return MD.me?MD.me():"kALAY"}

/* ============================================================
   §1  Dark / light mode — profile settings switch
   ============================================================ */
(function(){
  var sw=$("#themeSwitch"),label=$("#themeLabel"),meta=$("#themeColor");
  if(!sw)return;
  var dark=false;
  function apply(){
    document.documentElement.setAttribute("data-theme",dark?"dark":"light");
    sw.setAttribute("aria-checked",dark?"true":"false");
    if(label)label.textContent=dark?"☀️ အလင်း mode":"🌙 အမှောင် mode";
    if(meta)meta.setAttribute("content",dark?"#17102b":"#fdf0f4");
  }
  sw.addEventListener("click",function(){
    dark=!dark;
    apply();
    notify(dark?"🌙":"☀️",dark?"အမှောင် mode ဖွင့်လိုက်ပြီ":"အလင်း mode ပြန်ဖွင့်လိုက်ပြီ",
      dark?"ညဘက် မျက်စိသက်သာအောင် ✨":"ပန်းရောင်လေး ပြန်လာပြီ 🌸");
  });
  apply();
})();

/* ============================================================
   §2  Full-month moon calendar — every day's phase, tap a day
   ============================================================ */
(function(){
  var grid=$("#calGrid");if(!grid)return;
  var SYNODIC=29.53058867;
  var PHASE_NAMES=["လဆန်းဦး","လခြမ်းဆန်း","လဆန်းတစ်ဝက်","လပြည့်နီး",
                   "လပြည့်ဝန်း","လပြည့်ပြီး","လဆုတ်တစ်ဝက်","လခြမ်းဆုတ်"];
  function moonOf(date){
    var age=((date.getTime()-Date.UTC(2000,0,6,18,14))/86400000)%SYNODIC;
    if(age<0)age+=SYNODIC;
    var illum=(1-Math.cos(2*Math.PI*age/SYNODIC))/2;
    return {age:age,illum:illum,
      idx:Math.floor(((age/SYNODIC)*8)+0.5)%8,
      waxing:age<SYNODIC/2};
  }
  function clipOf(m){
    var hidden=Math.max(0,Math.min(100,Math.round((1-m.illum)*100)));
    return m.waxing?"inset(0 0 0 "+hidden+"%)":"inset(0 "+hidden+"% 0 0)";
  }
  var today=new Date();today.setHours(0,0,0,0);
  var view=new Date(today.getFullYear(),today.getMonth(),1);
  var picked=new Date(today);

  function eventMark(m){
    /* only the single day closest to the exact full / new moon */
    if(Math.abs(m.age-SYNODIC/2)<0.55)return "🌕";
    if(Math.min(m.age,SYNODIC-m.age)<0.55)return "🌑";
    return "";
  }
  function detail(date){
    var m=moonOf(new Date(date.getFullYear(),date.getMonth(),date.getDate(),12));
    var em=eventMark(m),mark=em?" "+em:"";
    $("#calDetail").textContent=
      mm(date.getFullYear())+" "+MONTHS[date.getMonth()]+" "+mm(date.getDate())+
      " — "+PHASE_NAMES[m.idx]+mark+
      " • လသက် "+mm(m.age.toFixed(1))+" ရက် • လင်းအား "+mm(Math.round(m.illum*100))+"%";
  }
  function render(){
    var y=view.getFullYear(),mo=view.getMonth();
    $("#calTitle").textContent=MONTHS[mo]+" "+mm(y);
    var firstDow=new Date(y,mo,1).getDay();
    var days=new Date(y,mo+1,0).getDate();
    var fullDay=0,newDay=0,html="";
    for(var b=0;b<firstDow;b++)html+='<span class="cal-day blank" aria-hidden="true"></span>';
    for(var d=1;d<=days;d++){
      var date=new Date(y,mo,d);
      var m=moonOf(new Date(y,mo,d,12));
      var mark=eventMark(m);
      if(mark==="🌕")fullDay=d;
      if(mark==="🌑")newDay=d;
      var cls="cal-day";
      if(date.getTime()===today.getTime())cls+=" today";
      if(date.getTime()===picked.getTime())cls+=" picked";
      html+='<button class="'+cls+'" data-day="'+d+'" aria-label="'+
        esc(MONTHS[mo]+" "+mm(d)+" — "+PHASE_NAMES[m.idx])+'">'+
        '<span class="cal-moon" aria-hidden="true"><i style="clip-path:'+clipOf(m)+'"></i></span>'+
        mm(d)+'<span class="cal-mark" aria-hidden="true">'+mark+"</span></button>";
    }
    grid.innerHTML=html;
    $("#calChip").textContent=
      "🌕 လပြည့် "+(fullDay?MONTHS[mo]+" "+mm(fullDay):"ဒီလ မရှိဘူး")+
      " • 🌑 လဆန်း "+(newDay?MONTHS[mo]+" "+mm(newDay):"ဒီလ မရှိဘူး");
    grid.querySelectorAll(".cal-day[data-day]").forEach(function(btn){
      btn.addEventListener("click",function(){
        picked=new Date(y,mo,+btn.getAttribute("data-day"));
        render();
        detail(picked);
      });
    });
  }
  $("#calPrev").addEventListener("click",function(){
    view=new Date(view.getFullYear(),view.getMonth()-1,1);render();
  });
  $("#calNext").addEventListener("click",function(){
    view=new Date(view.getFullYear(),view.getMonth()+1,1);render();
  });
  $("#calToday").addEventListener("click",function(){
    view=new Date(today.getFullYear(),today.getMonth(),1);
    picked=new Date(today);
    render();detail(picked);
  });
  render();detail(picked);
})();

/* ============================================================
   §3  Couple quiz — how well do you remember us?
   ============================================================ */
(function(){
  var box=$("#quizBox");if(!box)return;
  var QUESTIONS=[
    {q:"ငါတို့ စတွေ့တဲ့နေ့က ဘယ်နေ့လဲ? 🌙",
     opts:["၂၀၂၂ ဧပြီ ၁၂","၂၀၂၂ မေ ၁၂","၂၀၂၃ ဧပြီ ၁၂"],right:0},
    {q:"လျှို့ဝှက်စာ ဖွင့်တဲ့ ကုဒ်က ဘာလဲ? 🔐",
     opts:["၁၂၂၄","၁၂၀၄","၀၄၁၂"],right:1},
    {q:"ညတိုင်း ငါတို့ အတူကြည့်နေတာက ဘာလဲ? ✨",
     opts:["နေမင်း ☀️","ကြယ်တစ်လုံးထဲ ⭐","တူညီတဲ့ လ 🌙"],right:2},
    {q:"အချိန်သေတ္တာ ပွင့်မယ့်နေ့က ဘယ်နေ့လဲ? ⏳",
     opts:["၂၀၂၆ ဧပြီ ၁၂","၂၀၂၇ ဧပြီ ၁၂","၂၀၂၇ မေ ၁၂"],right:1},
    {q:"ဒီ diary လေးရဲ့ နာမည်က ဘာလဲ? 💗",
     opts:["လမင်း ဒိုင်ယာရီ 🌙","ကြယ် ဒိုင်ယာရီ ⭐","နေမင်း ဒိုင်ယာရီ ☀️"],right:0},
    {q:"KOKO ❤️ ဘယ်သူလဲ? 💖",
     opts:["လမင်း 🌙","kALAY 💗","ကြယ်လေး ⭐"],right:1}
  ];
  var step=0,score=0,answered=false;
  var nextBtn=$("#quizNextBtn"),restartBtn=$("#quizRestartBtn"),msg=$("#quizMsg");

  function syncHead(){
    $("#quizChip").textContent="အမှတ် "+mm(score)+" / "+mm(QUESTIONS.length);
    $("#quizBar").style.width=(step/QUESTIONS.length*100)+"%";
  }
  function renderQ(){
    answered=false;
    nextBtn.hidden=true;restartBtn.hidden=true;msg.textContent="";
    var item=QUESTIONS[step];
    box.innerHTML='<p class="quiz-q">'+mm(step+1)+". "+esc(item.q)+"</p>"+
      '<div class="quiz-opts">'+item.opts.map(function(o,i){
        return '<button class="quiz-opt" data-i="'+i+'">'+esc(o)+"</button>";
      }).join("")+"</div>";
    box.querySelectorAll(".quiz-opt").forEach(function(btn){
      btn.addEventListener("click",function(){answer(+btn.getAttribute("data-i"),btn)});
    });
    syncHead();
  }
  function answer(i,btn){
    if(answered)return;
    answered=true;
    var item=QUESTIONS[step],ok=i===item.right;
    if(ok)score++;
    box.querySelectorAll(".quiz-opt").forEach(function(b,j){
      b.disabled=true;
      if(j===item.right)b.classList.add("right");
      else if(j===i)b.classList.add("wrong");
    });
    msg.textContent=ok?"မှန်တယ် 💖 တော်လိုက်တာ!":"မှားသွားတယ် 🙈 အဖြေမှန်က အစိမ်းရောင်လေး";
    if(ok&&MD.burst){
      var r=btn.getBoundingClientRect();
      MD.burst(r.left+r.width/2,r.top);
    }
    nextBtn.textContent=step===QUESTIONS.length-1?"ရလဒ် ကြည့်မယ် 🎉":"နောက်မေးခွန်း →";
    nextBtn.hidden=false;
    syncHead();
  }
  function renderResult(){
    var total=QUESTIONS.length;
    var emoji=score===total?"🏆":(score>=total-2?"💖":(score>=3?"🌙":"🥺"));
    var line=score===total?"အကုန် မှန်တယ် — ငါတို့ကို အကုန်မှတ်မိတယ် 💖":
      score>=total-2?"နီးပါး အကုန်မှန်တယ် — တော်တယ် 💖":
      score>=3?"ကောင်းတယ် — နောက်တစ်ခါ အကုန်မှန်အောင် ကြိုးစားပါ 🌙":
      "ရပါတယ် — ငါတို့ အမှတ်တရတွေ ပြန်ဖတ်ပြီး ထပ်ဆော့ပါ 💖";
    box.innerHTML='<div class="quiz-result"><div class="big">'+emoji+"</div>"+
      "<h4>"+esc(me())+" ရဲ့ အမှတ် — "+mm(score)+" / "+mm(total)+"</h4>"+
      "<p>"+esc(line)+"</p></div>";
    msg.textContent="";
    nextBtn.hidden=true;restartBtn.hidden=false;
    $("#quizBar").style.width="100%";
    syncHead();$("#quizBar").style.width="100%";
    notify("🎮","မေးခွန်းဂိမ်း ပြီးပြီ",me()+" က "+mm(score)+" / "+mm(total)+" မှတ် ရတယ် "+emoji);
    if(score>=total-2&&MD.confettiBurst){
      var r=box.getBoundingClientRect();
      MD.confettiBurst(r.left+r.width/2,r.top+60);
    }
  }
  nextBtn.addEventListener("click",function(){
    step++;
    if(step>=QUESTIONS.length)renderResult();
    else renderQ();
  });
  restartBtn.addEventListener("click",function(){
    step=0;score=0;renderQ();
  });
  renderQ();
})();

/* ============================================================
   §4  Song playlist — generated music-box melodies (WebAudio)
   ============================================================ */
(function(){
  var list=$("#trackList");if(!list)return;
  /* note frequencies; each track has its own melody + tempo */
  var TRACKS=[
    {emoji:"🌙",title:"လရောင်တေး",sub:"အေးအေးချမ်းချမ်း လရောင်လေး · Moonlight Melody",
     tempo:620,notes:[523.25,587.33,659.25,783.99,659.25,587.33,523.25,440,
                      523.25,659.25,783.99,880,783.99,659.25,587.33,523.25]},
    {emoji:"⭐",title:"ကြယ်လေးများ",sub:"ကြယ်တွေ လက်နေတဲ့ည · Little Stars",
     tempo:480,notes:[783.99,659.25,523.25,659.25,783.99,880,783.99,659.25,
                      587.33,659.25,783.99,659.25,523.25,587.33,523.25,392]},
    {emoji:"🥺",title:"လွမ်းတေး",sub:"လွမ်းတဲ့အခါ နားထောင်ပါ · Missing You",
     tempo:720,notes:[440,523.25,493.88,440,392,440,349.23,392,
                      440,523.25,587.33,523.25,493.88,440,392,440]},
    {emoji:"✨",title:"ညချမ်းတေး",sub:"အိပ်ရာဝင်ခါနီး တေးလေး · Good Night",
     tempo:800,notes:[392,440,523.25,440,392,329.63,392,440,
                      392,349.23,329.63,293.66,329.63,392,440,392]},
    {emoji:"💖",title:"နှလုံးသားတေး",sub:"KOKO ❤️ kALAY အတွက် · Heart Song",
     tempo:540,notes:[659.25,783.99,880,783.99,659.25,587.33,659.25,783.99,
                      880,987.77,880,783.99,659.25,587.33,523.25,659.25]}
  ];
  var ctx=null,timer=null,playing=-1,step=0;
  var msg=$("#playlistMsg"),chip=$("#playlistChip");

  list.innerHTML=TRACKS.map(function(t,i){
    return '<div class="track" data-track="'+i+'">'+
      '<button class="track-play" data-play="'+i+'" aria-label="'+esc(t.title)+' ဖွင့်ရန်">▶</button>'+
      '<span class="track-txt"><b>'+t.emoji+" "+esc(t.title)+"</b><small>"+esc(t.sub)+
      " • တေးသံ "+mm(t.notes.length)+" လုံး</small></span>"+
      '<span class="track-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>'+
      "</div>";
  }).join("");

  function ensureCtx(){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return null;
    if(!ctx)ctx=new AC();
    if(ctx.state==="suspended")ctx.resume();
    return ctx;
  }
  function note(freq){
    var c=ensureCtx();if(!c)return;
    var t=c.currentTime;
    [freq,freq*2].forEach(function(f,j){
      var o=c.createOscillator(),g=c.createGain();
      o.type="sine";o.frequency.value=f;
      g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(j?0.035:0.11,t+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t+1.15);
      o.connect(g);g.connect(c.destination);
      o.start(t);o.stop(t+1.2);
    });
  }
  function syncUI(){
    list.querySelectorAll(".track").forEach(function(row,i){
      var on=i===playing;
      row.classList.toggle("playing",on);
      var btn=row.querySelector(".track-play");
      btn.textContent=on?"⏸":"▶";
      btn.setAttribute("aria-label",TRACKS[i].title+(on?" ရပ်ရန်":" ဖွင့်ရန်"));
    });
    chip.textContent=playing>=0?"♪ "+TRACKS[playing].title:"တေး "+mm(TRACKS.length)+" ပုဒ်";
  }
  function stop(finished){
    if(timer){clearInterval(timer);timer=null}
    var was=playing;
    playing=-1;step=0;
    syncUI();
    if(finished&&was>=0){
      msg.textContent="♪ "+TRACKS[was].title+" ပြီးသွားပြီ 🌙 နောက်တစ်ပုဒ် ရွေးပါ";
    }
  }
  function tick(){
    if(playing<0)return;
    var track=TRACKS[playing];
    if(step>=track.notes.length){stop(true);return}
    note(track.notes[step]);
    msg.textContent="♪ "+track.title+" — "+mm(step+1)+" / "+mm(track.notes.length);
    step++;
  }
  function play(i){
    if(playing===i){stop(false);msg.textContent="⏸ ရပ်ထားတယ် — ပြန်နှိပ်ရင် အစက ပြန်ဖွင့်မယ်";return}
    if(!ensureCtx()){msg.textContent="ဒီ browser မှာ အသံ ဖွင့်လို့မရဘူး 🙈";return}
    if(timer)clearInterval(timer);
    playing=i;step=0;
    syncUI();
    tick();
    timer=setInterval(tick,TRACKS[i].tempo);
    notify("🎵","သီချင်း ဖွင့်လိုက်ပြီ","♪ "+TRACKS[i].title+" "+TRACKS[i].emoji);
  }
  list.querySelectorAll("[data-play]").forEach(function(btn){
    btn.addEventListener("click",function(){play(+btn.getAttribute("data-play"))});
  });
  syncUI();
})();

/* ============================================================
   §5  Places list — add a place, open it on a map
   ============================================================ */
(function(){
  var list=$("#placeList");if(!list)return;
  var places=[
    {name:"တူညီတဲ့ လအောက် 🌙",note:"၂၀၂၂ ဧပြီ ၁၂ — ပထမဆုံးည 💖"}
  ];
  function render(){
    $("#placeChip").textContent="နေရာ "+mm(places.length)+" ခု";
    if(!places.length){
      list.innerHTML='<div class="list-empty">🌙 နေရာ မထည့်ရသေးဘူး<br>အတူသွားခဲ့တဲ့နေရာလေး ထည့်ပါ 📍</div>';
      return;
    }
    list.innerHTML=places.map(function(p,i){
      var mapUrl="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.name);
      return '<div class="place-item">'+
        '<span class="place-pin" aria-hidden="true">📍</span>'+
        '<span class="place-txt"><b>'+esc(p.name)+"</b>"+
        (p.note?"<small>"+esc(p.note)+"</small>":"")+"</span>"+
        '<a class="place-map" href="'+mapUrl+'" target="_blank" rel="noopener" '+
        'aria-label="'+esc(p.name)+' ကို မြေပုံမှာ ကြည့်ရန်">🗺️</a>'+
        '<button class="item-del" data-del-place="'+i+'" aria-label="'+esc(p.name)+' ဖျက်ရန်">✕</button>'+
        "</div>";
    }).join("");
    list.querySelectorAll("[data-del-place]").forEach(function(btn){
      btn.addEventListener("click",function(){
        var gone=places.splice(+btn.getAttribute("data-del-place"),1)[0];
        render();
        $("#placeMsg").textContent="“"+gone.name+"” ဖျက်လိုက်ပြီ 🌙";
      });
    });
  }
  $("#placeForm").addEventListener("submit",function(e){
    e.preventDefault();
    var name=$("#placeName").value.trim(),note=$("#placeNote").value.trim();
    if(!name){
      $("#placeMsg").textContent="နေရာနာမည် အရင် ရေးပါနော် 📍";
      $("#placeName").focus();return;
    }
    places.push({name:name,note:note});
    render();
    $("#placeName").value="";$("#placeNote").value="";
    $("#placeMsg").textContent="“"+name+"” ထည့်ပြီးပြီ 📍💖";
    notify("📍","နေရာအသစ် ထည့်လိုက်ပြီ","“"+name+"”"+(note?" — "+note:""));
  });
  render();
})();

/* ============================================================
   §6  Wish list — add wishes, check them off together
   ============================================================ */
(function(){
  var list=$("#wishList");if(!list)return;
  var wishes=[
    {text:"လပြည့်ည အတူကြည့်မယ် 🌕",done:false},
    {text:"နေဝင်ချိန် အတူကြည့်မယ် 🌅",done:false},
    {text:"ဓာတ်ပုံ album အတူ ဖြည့်မယ် 📸",done:false}
  ];
  function render(){
    var done=wishes.filter(function(w){return w.done}).length;
    $("#wishChip").textContent="ပြီးပြီ "+mm(done)+" / "+mm(wishes.length);
    $("#wishBar").style.width=(wishes.length?done/wishes.length*100:0)+"%";
    if(!wishes.length){
      list.innerHTML='<div class="list-empty">✨ ဆုတောင်း မရှိသေးဘူး<br>အတူလုပ်ချင်တာလေး ထည့်ပါ 💖</div>';
      return;
    }
    list.innerHTML=wishes.map(function(w,i){
      return '<div class="wish-item'+(w.done?" done":"")+'">'+
        '<button class="wish-check" data-check="'+i+'" aria-pressed="'+(w.done?"true":"false")+
        '" aria-label="'+esc(w.text)+(w.done?" — မပြီးသေးဘူးလို့ ပြန်မှတ်ရန်":" — ပြီးပြီလို့ မှတ်ရန်")+'">✓</button>'+
        '<span class="wish-txt">'+esc(w.text)+"</span>"+
        '<button class="item-del" data-del-wish="'+i+'" aria-label="'+esc(w.text)+' ဖျက်ရန်">✕</button>'+
        "</div>";
    }).join("");
    list.querySelectorAll("[data-check]").forEach(function(btn){
      btn.addEventListener("click",function(){
        var w=wishes[+btn.getAttribute("data-check")];
        w.done=!w.done;
        render();
        $("#wishMsg").textContent=w.done
          ?"ပြီးသွားပြီ 🎉 “"+w.text+"” 💖"
          :"ပြန်ဖွင့်လိုက်ပြီ 🌙 “"+w.text+"”";
        if(w.done){
          notify("✨","ဆုတောင်း တစ်ခု ပြီးသွားပြီ","“"+w.text+"” 🎉");
          if(MD.burst){
            var r=btn.getBoundingClientRect();
            MD.burst(r.left+r.width/2,r.top);
          }
        }
      });
    });
    list.querySelectorAll("[data-del-wish]").forEach(function(btn){
      btn.addEventListener("click",function(){
        var gone=wishes.splice(+btn.getAttribute("data-del-wish"),1)[0];
        render();
        $("#wishMsg").textContent="“"+gone.text+"” ဖျက်လိုက်ပြီ 🌙";
      });
    });
  }
  $("#wishForm").addEventListener("submit",function(e){
    e.preventDefault();
    var text=$("#wishText").value.trim();
    if(!text){
      $("#wishMsg").textContent="ဆုတောင်းလေး အရင် ရေးပါနော် ✨";
      $("#wishText").focus();return;
    }
    wishes.push({text:text,done:false});
    render();
    $("#wishText").value="";
    $("#wishMsg").textContent="“"+text+"” ထည့်ပြီးပြီ ✨💖";
    notify("✨","ဆုတောင်းအသစ်","“"+text+"”");
  });
  render();
})();
})();
