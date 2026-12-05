/* هوية اورفكس (Orvix). الأيقونات والـ manifest اتولّدوا بنفس الألوان. */
window.MK_BRAND={
  "name": "اورفكس Orvix",
  "short": "اورفكس Orvix",
  "primary": "#1e2380",
  "accent": "#22d3ee",
  "letter": "O",
  "logo": "logo.png?v=70",
  "logoSm": "logo_sm.png?v=70"
};

(function(){var s=document.createElement('style');s.id='orvix-theme';s.textContent=':root{--cream:#f4f6fc;--ink:#12142b;--mut:#666c8c;--line:#e2e5f2}body{background-color:#f4f6fc}';var a=function(){(document.head||document.documentElement).appendChild(s)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',a);else a()})();
(function(){if(!/^\/(admin|manager|cashier|accountant|storekeeper|orderclerk|rep)(\/|$)/.test(location.pathname))return;var s=document.createElement('style');s.id='orvix-hdr';s.textContent='.app .hero .brand small:first-child::before,.app .top .brand small::before{content:"";display:inline-block;width:17px;height:17px;margin-inline-end:6px;vertical-align:-3px;background:url(logo_sm.png) center/contain no-repeat;border-radius:5px}';var a=function(){(document.head||document.documentElement).appendChild(s)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',a);else a()})();
(function(){var s=document.createElement('style');s.id='orvix-auth';s.textContent='.lgb{display:none!important}.auth .brand small::before{display:none!important}';var a=function(){(document.head||document.documentElement).appendChild(s)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',a);else a()})();

window.ORVIX_FULL={ar:'اورفكس للتكنولوجيا والأنظمة الإلكترونية الحديثة',en:'Orvix Technology & Modern Electronic Systems'};
window.orvixCard=function(){return '<div style="text-align:center;padding:6px 0 12px"><img src="logo_sm.png" alt="" width="64" height="64" style="border-radius:16px;box-shadow:0 8px 22px rgba(30,35,128,.35)"><div style="font-weight:800;font-size:18px;margin-top:10px;line-height:1.6">'+ORVIX_FULL.ar+'</div><div dir="ltr" style="font-weight:700;font-size:13px;letter-spacing:.04em;color:#1e2380;margin-top:2px">'+ORVIX_FULL.en+'</div></div>'};
(function(){var s=document.createElement('style');s.id='orvix-design';s.textContent=
'.hero{background:radial-gradient(circle at 88% -10%,rgba(34,211,238,.38),transparent 46%),radial-gradient(circle at 0% 110%,rgba(139,139,255,.30),transparent 52%),radial-gradient(rgba(255,255,255,.07) 1px,transparent 1.5px) 0 0/16px 16px,linear-gradient(135deg,#0a0c26,#1a1f78 72%,#2a33c0)!important}'+
'.btn:not(.ghost):not(.am){background:linear-gradient(135deg,#1e2380,#3b43e0)!important;box-shadow:0 8px 22px rgba(43,52,192,.30)!important}'+
'.box{border:1px solid #e6e9f7;box-shadow:0 6px 24px rgba(30,35,128,.07)}'+
'.brand b .ox{font-family:system-ui,"Segoe UI",Roboto,Arial,sans-serif;font-weight:800;font-size:.72em;letter-spacing:.16em;text-transform:uppercase;color:#22d3ee;margin-inline-start:8px;padding:2px 7px;border:1px solid rgba(34,211,238,.55);border-radius:999px;vertical-align:.12em;white-space:nowrap}'+
'.hero .brand small{opacity:.9}';
var a=function(){(document.head||document.documentElement).appendChild(s)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',a);else a()})();
(function(){function wrap(){var L=document.querySelectorAll('.brand b');for(var i=0;i<L.length;i++){var e=L[i];if(e.children.length===0&&/اورفكس\s+Orvix/.test(e.textContent)){e.innerHTML=e.textContent.replace(/(اورفكس)\s+Orvix/,'$1<span class="ox">Orvix</span>')}}}
var t=0;function sch(){if(t)return;t=setTimeout(function(){t=0;wrap()},30)}
function go(){wrap();new MutationObserver(sch).observe(document.documentElement,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();

window.ovHead=function(name,sub,e){e=e||function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')};var m=/^(اورفكس)\s+(?!Orvix$)(.+)$/.exec(String(name||'').trim());if(!m)return '<b>'+e(name||'اورفكس Orvix')+'</b><small>'+sub+'</small>';return '<b>اورفكس Orvix</b><small style="display:block;font-size:11px;line-height:1.5">'+e(m[2])+'</small><small style="display:block;font-size:11px;opacity:.8">'+sub+'</small>'};

/* usage ping: unique devices per link (additive, silent on any error) */
(function(){try{var P=location.pathname,r='customer',m=P.match(/\/(admin|manager|accountant|storekeeper|cashier|orderclerk)(\/|\.html$)/);if(m)r=m[1];else if(/\/rep\.html$/.test(P))r='rep';
var d=localStorage.getItem('mk_dev');if(!d){d=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():(Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2));localStorage.setItem('mk_dev',d)}
var lk='mk_ping_'+r,l=+localStorage.getItem(lk)||0;if(Date.now()-l<300000)return;localStorage.setItem(lk,String(Date.now()));
var U='https://zoexikmlibhtibyngwcy.supabase.co',K='sb_publishable_HGKljCD25kQ69RBeL2Le4w_bbc8WqJ6';
fetch(U+'/rest/v1/rpc/ping_device',{method:'POST',keepalive:true,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json'},body:JSON.stringify({p_device:d,p_role:r})}).catch(function(){})}catch(e){}})();

/* Orvix 1 assistant voice (admin app only, free): server Arabic voice (Gemini TTS via the orvix-1-ai Worker) and a quiet always-open mic
   with silence detection, barge-in and Gemini transcription. No native recognition, so no mic beeps.
   Only the AI assistant's own answers and fixed phrases are sent for speech; data answers (customers, invoices, balances) are never sent.
   Kill switch: localStorage.orvix_native_stt='1' brings back the browser's own recognition. */
(function(){
if(!/\/admin(\/|\.html)/.test(location.pathname))return;
var W='https://orvix-1-ai.mokhterkhaled930.workers.dev',nat=null,NU=window.SpeechSynthesisUtterance;
try{nat=window.speechSynthesis||null}catch(e){}
var FAKE={lang:'ar-EG',name:'Orvix Arabic',voiceURI:'orvix-server',localService:false,default:false};
function norm(s){return String(s==null?'':s).replace(/[^\u0621-\u064Aa-zA-Z]/g,'')}
var answers=[];
var SAFE=['أيوه سامعك. اتكلم.','الصوت شغال','أنا مساعد أورفكس: بساعدك في المبيعات والمخزون والحسابات والأصناف بالكلام.','العفو. تحت أمرك.','تمام. قول عايز إيه.','أيوه فهمت.'].map(norm);
var of=window.fetch;
if(of){window.fetch=function(u){var p=of.apply(this,arguments);try{var us=String(u&&u.url||u);if(us.indexOf('orvix-1-ai')>=0&&us.indexOf('/api/ai')>=0){p.then(function(r){return r.clone().json()}).then(function(j){if(j&&j.answer){answers.push(norm(j.answer));if(answers.length>8)answers.shift()}}).catch(function(){})}}catch(e){}return p}}
function allowed(t){var n=norm(t);if(n.length<2)return false;if(SAFE.indexOf(n)>=0)return true;for(var i=0;i<answers.length;i++){if(answers[i].indexOf(n)>=0)return true}return false}
/* ---------- speech out ---------- */
var seq=0,aud=null,ctl=null,busy=false,onvc=null,curU=null;
function stopSrv(){seq++;busy=false;try{ctl&&ctl.abort()}catch(e){}ctl=null;try{if(aud){aud.onended=null;aud.onerror=null;aud.pause();aud=null}}catch(e){}}
function fire(u,n){try{var f=u&&u[n];if(typeof f==='function')f.call(u,{})}catch(e){}}
function natSpeak(u){try{if(nat&&nat.getVoices().some(function(v){return /^ar/i.test(v.lang||'')})){nat.cancel();nat.speak(u);return}}catch(e){}setTimeout(function(){fire(u,'onend')},0)}
function chunks(t){t=String(t||'').slice(0,500);if(t.length<120)return [t];var m=t.slice(25).search(/[.!؟?،,:;…]/);if(m<0||m+26>=t.length-10)return [t];var k=25+m+1;return [t.slice(0,k).trim(),t.slice(k).trim()].filter(Boolean)}
var ttsDown=0;try{ttsDown=+localStorage.getItem('orvix_tts_down')||0}catch(e){}
var lastNote=0;
function notice(){var n=Date.now();if(n-lastNote<60000)return;lastNote=n;var m='الصوت واقف دلوقتي (حد الاستخدام المجاني خلص). الردود بتظهر مكتوبة، والصوت هيرجع لوحده.';try{var e=document.getElementById('mkas-st');if(e)e.textContent=m;var t=document.getElementById('mk-tts-note');if(!t){t=document.createElement('div');t.id='mk-tts-note';t.style.cssText='position:fixed;left:12px;right:12px;bottom:90px;z-index:2147483000;background:#7c2d12;color:#fff;padding:10px 12px;border-radius:12px;font:700 14px Tahoma,sans-serif;direction:rtl;text-align:center';(document.body||document.documentElement).appendChild(t)}t.textContent=m;t.style.display='block';setTimeout(function(){t.style.display='none'},7000)}catch(e){}}
function markDown(){ttsDown=Date.now()+600000;try{localStorage.setItem('orvix_tts_down',String(ttsDown))}catch(e){}notice()}
var amem={};function getAudio(tx,sig){if(amem[tx])return Promise.resolve(amem[tx]);return getAudio0(tx,sig).then(function(s){try{if(Object.keys(amem).length>30)amem={};amem[tx]=s}catch(e){}return s})}
function getAudio0(tx,sig){return of.call(window,W+'/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:tx}),signal:sig}).then(function(r){return r.json().then(function(j){if(r.status===429||(j&&j.quota))markDown();return j})}).then(function(j){if(!j||!j.audio)throw 0;return 'data:'+(j.mime||'audio/wav')+';base64,'+j.audio})}
function srvSpeak(u){if(Date.now()<ttsDown){stopSrv();notice();natSpeak(u);return}stopSrv();var my=seq;busy=true;curU=u;var tm=null,done=false;
 try{ctl=new AbortController()}catch(e){ctl=null}
 var sig=ctl?ctl.signal:undefined,parts=chunks(u.text);
 function fail(){if(my!==seq)return;busy=false;curU=null;if(done)return;done=true;natSpeak(u)}
 function fin(){if(my!==seq)return;busy=false;curU=null;aud=null;if(done)return;done=true;fire(u,'onend')}
 tm=setTimeout(function(){try{ctl&&ctl.abort()}catch(e){}},25000);
 var ps=parts.map(function(p){return getAudio(p,sig)});
 function play(i){if(my!==seq)return;if(i>=ps.length){clearTimeout(tm);fin();return}
  ps[i].then(function(src){if(my!==seq)return;clearTimeout(tm);var a=new Audio(src);aud=a;try{a.addEventListener('playing',mkMeterSpk,{once:true})}catch(e){}a.onended=function(){play(i+1)};a.onerror=function(){i===0?fail():fin()};var pr=a.play();if(pr&&pr.catch)pr.catch(function(){i===0?fail():fin()})},function(){if(i===0)fail();else fin()})}
 play(0)}
var shim={
 getVoices:function(){var l=[];try{l=nat?nat.getVoices():[]}catch(e){}return [FAKE].concat(l)},
 speak:function(u){var t=u&&u.text;if(allowed(t))srvSpeak(u);else natSpeak(u)},
 cancel:function(){stopSrv();curU=null;try{nat&&nat.cancel()}catch(e){}},
 pause:function(){try{aud&&aud.pause()}catch(e){}},
 resume:function(){try{aud&&aud.play()}catch(e){}},
 addEventListener:function(){},removeEventListener:function(){},
 get speaking(){return busy},get pending(){return false},get paused(){return false},
 get onvoiceschanged(){return onvc},set onvoiceschanged(f){onvc=f;if(typeof f==='function')setTimeout(function(){try{f.call(shim,{})}catch(e){}},0)}
};
try{Object.defineProperty(window,'speechSynthesis',{value:shim,configurable:true,writable:true})}catch(e){}
function interrupt(){var u=curU;stopSrv();curU=null;if(u)fire(u,'onend')}
/* ---------- mic in: one open stream, silence detection, barge-in ---------- */
var AC=window.AudioContext||window.webkitAudioContext,md=navigator.mediaDevices;
var noStt=false;try{noStt=localStorage.getItem('orvix_native_stt')==='1'}catch(e){}
var E={stream:null,ctx:null,src:null,proc:null,rate:48000,floor:0.004,sp:false,hot:0,seg:[],pre:[],segMs:0,silMs:0,active:null,pending:null,idle:null,starting:null,busyTx:0};
function ensure(){if(E.stream&&E.stream.active)return Promise.resolve();if(E.starting)return E.starting;
 E.starting=md.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}}).then(function(s){
  E.stream=s;E.ctx=new AC();E.rate=E.ctx.sampleRate;E.src=E.ctx.createMediaStreamSource(s);E.proc=E.ctx.createScriptProcessor(4096,1,1);
  E.proc.onaudioprocess=frame;E.src.connect(E.proc);E.proc.connect(E.ctx.destination);try{E.ctx.resume()}catch(e){}
  E.sp=false;E.hot=0;E.seg=[];E.pre=[];E.starting=null;idleTick()},function(e){E.starting=null;throw e});
 return E.starting}
function release(){try{E.proc&&(E.proc.onaudioprocess=null,E.proc.disconnect())}catch(e){}try{E.src&&E.src.disconnect()}catch(e){}try{E.stream&&E.stream.getTracks().forEach(function(t){t.stop()})}catch(e){}try{E.ctx&&E.ctx.close()}catch(e){}E.stream=null;E.ctx=null;E.src=null;E.proc=null;E.sp=false;E.seg=[];E.pre=[]}
function idleTick(){clearTimeout(E.idle);E.idle=setTimeout(function(){if(E.active||busy||E.sp||E.busyTx||E.pending){idleTick();return}release()},8000)}
function frame(e){var d=e.inputBuffer.getChannelData(0),c=new Float32Array(d),s=0,i;for(i=0;i<c.length;i+=2)s+=c[i]*c[i];var rms=Math.sqrt(s/(c.length/2)),ms=c.length/E.rate*1000,play0=busy;if(play0)E.last=Date.now();var play=play0||Date.now()-(E.last||0)<500;
 if(!E.sp){E.pre.push(c);if(E.pre.length>8)E.pre.shift();
  if(!play&&rms<E.floor*3+0.01)E.floor=E.floor*0.95+rms*0.05;
  var thr=play?Math.max(0.05,E.floor*5):Math.max(0.018,E.floor*3.5);
  if(rms>thr)E.hot++;else E.hot=0;
  if(E.hot>=(play?3:2)){E.sp=true;E.seg=E.pre.slice();E.pre=[];E.segMs=0;E.silMs=0;E.hot=0;if(play)interrupt()}}
 else{E.seg.push(c);E.segMs+=ms;var th2=Math.max(0.012,E.floor*2.5);if(rms>th2)E.silMs=0;else E.silMs+=ms;
  if(E.silMs>=1000||E.segMs>20000)endSeg()}}
/* timing meter (measure only, no behavior change) */
var MM=null,MOBS=null;
function mkSec(a,b){return (a&&b)?((b-a)/1000).toFixed(1):'-'}
function mkMeterPaint(){try{if(localStorage.getItem('mk_meter_off')==='1')return;var d=document.getElementById('mkas');if(!d||!MM)return;var el=document.getElementById('mk-meter');if(!el){el=document.createElement('div');el.id='mk-meter';el.style.cssText='margin-top:6px;font:11px Tahoma,sans-serif;opacity:.6;direction:rtl;text-align:center;line-height:1.7;color:#cfe3ff';d.appendChild(el)}
 var m=MM,end=m.tSpk||m.tRep||m.tTxt;el.innerHTML='⏱ سكوت '+mkSec(m.tLast,m.tEnd)+' • تجهيز '+mkSec(m.tEnd,m.tSend)+' • تحويل الصوت '+mkSec(m.tSend,m.tTxt)+' • الرد '+mkSec(m.tTxt,m.tRep)+' • بدء الصوت '+mkSec(m.tRep,m.tSpk)+' • <b>الإجمالي '+mkSec(m.tLast,end)+'ث</b> <button type="button" id="mk-meter-x" style="border:0;border-radius:8px;background:#ffffff22;color:#fff;font:11px Tahoma;padding:2px 8px;margin-right:6px">إخفاء</button>';
 var b=document.getElementById('mk-meter-x');if(b)b.onclick=function(){try{localStorage.setItem('mk_meter_off','1')}catch(e){}el.style.display='none'}}catch(e){}}
function mkMeterStart(sil){var n=Date.now();MM={tLast:n-sil,tEnd:n};return MM}
function mkMeterTxt(m){try{m.tTxt=Date.now();MM=m;mkMeterPaint();try{if(MOBS)MOBS.disconnect()}catch(e){}var lg=document.getElementById('mkas-log');if(!lg||!window.MutationObserver)return;MOBS=new MutationObserver(function(){try{var l=lg.lastElementChild;if(!l||m.tRep)return;if(/بدور/.test(l.textContent||''))return;m.tRep=Date.now();mkMeterPaint();MOBS.disconnect()}catch(e){}});MOBS.observe(lg,{childList:true,subtree:true,characterData:true})}catch(e){}}
function mkMeterSpk(){try{if(MM&&!MM.tSpk&&MM.tTxt){MM.tSpk=Date.now();mkMeterPaint()}}catch(e){}}
function endSeg(){var fr=E.seg,sil=E.silMs,tot=E.segMs;E.sp=false;E.seg=[];E.silMs=0;E.segMs=0;if(tot-sil<350)return;
 var n=0,i;for(i=0;i<fr.length;i++)n+=fr[i].length;var all=new Float32Array(n),o=0;for(i=0;i<fr.length;i++){all.set(fr[i],o);o+=fr[i].length}
 var trim=Math.max(0,Math.floor((sil-300)/1000*E.rate));if(trim>0&&trim<all.length)all=all.subarray(0,all.length-trim);
 var M0=null;try{M0=mkMeterStart(sil)}catch(e){}var wav=toWav16(all,E.rate);E.busyTx++;try{M0.tSend=Date.now()}catch(e){}
 of.call(window,W+'/api/stt',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({audio:wav})}).then(function(r){return r.json()}).then(function(j){E.busyTx--;var t=j&&j.text?String(j.text).trim():'';if(t){try{mkMeterTxt(M0)}catch(e){}deliver(t)}},function(){E.busyTx--})}
function toWav16(f,rate){var r=16000,len=Math.floor(f.length*r/rate),pcm=new Int16Array(len),k=rate/r,i,j,a,b,v;
 for(i=0;i<len;i++){a=Math.floor(i*k);b=Math.min(f.length,Math.floor((i+1)*k));v=0;for(j=a;j<b;j++)v+=f[j];v=b>a?v/(b-a):f[a]||0;v=Math.max(-1,Math.min(1,v));pcm[i]=v<0?v*32768:v*32767}
 var buf=new ArrayBuffer(44+pcm.length*2),dv=new DataView(buf);function w(p,t){for(var q=0;q<t.length;q++)dv.setUint8(p+q,t.charCodeAt(q))}
 w(0,'RIFF');dv.setUint32(4,36+pcm.length*2,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,r,true);dv.setUint32(28,r*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,pcm.length*2,true);
 new Int16Array(buf,44).set(pcm);var u8=new Uint8Array(buf),s='',x;for(x=0;x<u8.length;x+=8192)s+=String.fromCharCode.apply(null,u8.subarray(x,x+8192));return btoa(s)}
function deliver(t){if(E.active&&E.active._on)E.active._emit(t);else{E.pending={text:t,t:Date.now()};setTimeout(function(){if(E.pending&&Date.now()-E.pending.t>=5900)E.pending=null},6000)}}

/* Orvix 1 assistant: tidy spoken/typed phrasing so the local intents catch it */
function mkNorm(t){var s=String(t||'').trim();if(!s)return s;
 s=s.replace(/[؟?!.,،]+$/g,'').replace(/^(يا\s+)?(أورفكس|اورفكس)\s+/,'');
 s=s.replace(/^(لو سمحت|ممكن|من فضلك)\s+/,'');
 s=s.replace(/^(عايز|عاوز|عايزه|محتاج|نفسي|عاوزه)\s+(أعرف|اعرف|أشوف|اشوف|أسأل عن|اسأل عن)\s+/,'');
 s=s.replace(/^(قولي|قوللي|قول لي|فهمني|عرفني)\s+/,'');
 if(/^(إزاي|ازاي|كيف)\s+(أ|ا)(ضيف|زود|سجل|عمل)\s+(صنف|منتج)/.test(s))s='صنف جديد';
 if(/(فين|إيه|ايه|كام|قد ايه|قد إيه)\s+(ال)?(أرصدة|ارصدة|رصيد|مديونيات|ديون)\s+(ال)?(عملاء|زبائن|العملا)/.test(s)||/^(ال)?(أرصدة|ارصدة|مديونيات|ديون)\s+(ال)?(عملاء|زبائن)$/.test(s))s='مديونيات العملاء';
 else if(/(ال)?(خزنة|خزنه|خزينة|خزينه).*(كام|فيها|رصيد|قد ايه|قد إيه)|(رصيد|كام|قد ايه)\s+(ال)?(خزنة|خزنه|خزينة|خزينه)/.test(s)&&!window.__mkCash)s='افتح الخزنة';
 return s}
try{window.__mkNorm=mkNorm;
 document.addEventListener('keydown',function(ev){var t=ev.target;if(ev.key==='Enter'&&t&&t.id==='mkas-in'){var v=mkNorm(t.value);if(v!==t.value)t.value=v}},true);
 document.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest&&ev.target.closest('#mkas-go');if(b){var i=document.getElementById('mkas-in');if(i){var v=mkNorm(i.value);if(v!==i.value)i.value=v}}},true)}catch(e){}
function Rec(){this.lang='ar-EG';this.continuous=false;this.interimResults=false;this.maxAlternatives=1;this.onresult=null;this.onerror=null;this.onend=null;this.onstart=null;this._on=false}
Rec.prototype.start=function(){var me=this;if(me._on)return;me._on=true;E.active=me;
 ensure().then(function(){if(!me._on)return;idleTick();try{me.onstart&&me.onstart({})}catch(e){}
  if(E.pending&&Date.now()-E.pending.t<6000){var p=E.pending;E.pending=null;me._emit(p.text)}},function(err){me._on=false;if(E.active===me)E.active=null;var n=err&&err.name;try{me.onerror&&me.onerror({error:(n==='NotAllowedError'||n==='SecurityError')?'not-allowed':'audio-capture'})}catch(e){}try{me.onend&&me.onend({})}catch(e){}})};
Rec.prototype._emit=function(t){if(!this._on)return;t=mkNorm(t);if(!t)return;var r0=[{transcript:t,confidence:0.9}];r0.isFinal=true;try{this.onresult&&this.onresult({resultIndex:0,results:[r0]})}catch(e){}
 if(!this.continuous){this._off()}};
Rec.prototype._off=function(){var me=this;if(!me._on)return;me._on=false;if(E.active===me)E.active=null;idleTick();setTimeout(function(){try{me.onend&&me.onend({})}catch(e){}},0)};
Rec.prototype.stop=Rec.prototype.abort=function(){this._off()};
if(!noStt&&AC&&md&&md.getUserMedia&&of){try{window.SpeechRecognition=Rec;window.webkitSpeechRecognition=Rec}catch(e){}}
try{window.__orvixTTS={allowed:allowed,answers:function(){return answers.length},eng:E,Rec:Rec,wav:toWav16}}catch(e){}
})();
