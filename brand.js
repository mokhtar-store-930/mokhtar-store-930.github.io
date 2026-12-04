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

/* Orvix 1 assistant: Arabic server voice (free, Gemini TTS via the orvix-1-ai Worker). Admin app only.
   Only the AI assistant's own answers and a few fixed phrases are sent to the voice service, never data answers (customers, invoices, balances). */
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
var seq=0,aud=null,ctl=null,busy=false,onvc=null;
function stopSrv(){seq++;busy=false;try{ctl&&ctl.abort()}catch(e){}ctl=null;try{if(aud){aud.onended=null;aud.onerror=null;aud.pause();aud=null}}catch(e){}}
function fire(u,n){try{var f=u&&u[n];if(typeof f==='function')f.call(u,{})}catch(e){}}
function natSpeak(u){try{if(nat&&nat.getVoices().some(function(v){return /^ar/i.test(v.lang||'')})){nat.cancel();nat.speak(u);return}}catch(e){}setTimeout(function(){fire(u,'onend')},0)}
function srvSpeak(u){stopSrv();var my=seq;busy=true;var tm=null;
 try{ctl=new AbortController()}catch(e){ctl=null}
 var tx=String(u.text||'').slice(0,500);
 function fail(){if(my!==seq)return;busy=false;natSpeak(u)}
 tm=setTimeout(function(){try{ctl&&ctl.abort()}catch(e){}},25000);
 of.call(window,W+'/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:tx}),signal:ctl?ctl.signal:undefined})
 .then(function(r){return r.json()}).then(function(j){clearTimeout(tm);if(my!==seq)return;if(!j||!j.audio)throw 0;
  var a=new Audio('data:'+(j.mime||'audio/wav')+';base64,'+j.audio);aud=a;
  a.onended=function(){if(my!==seq)return;busy=false;aud=null;fire(u,'onend')};
  a.onerror=fail;var pr=a.play();if(pr&&pr.catch)pr.catch(fail)}).catch(function(){clearTimeout(tm);fail()})}
var shim={
 getVoices:function(){var l=[];try{l=nat?nat.getVoices():[]}catch(e){}return [FAKE].concat(l)},
 speak:function(u){var t=u&&u.text;if(allowed(t))srvSpeak(u);else natSpeak(u)},
 cancel:function(){stopSrv();try{nat&&nat.cancel()}catch(e){}},
 pause:function(){try{aud&&aud.pause()}catch(e){}},
 resume:function(){try{aud&&aud.play()}catch(e){}},
 addEventListener:function(){},removeEventListener:function(){},
 get speaking(){return busy},get pending(){return false},get paused(){return false},
 get onvoiceschanged(){return onvc},set onvoiceschanged(f){onvc=f;if(typeof f==='function')setTimeout(function(){try{f.call(shim,{})}catch(e){}},0)}
};
try{Object.defineProperty(window,'speechSynthesis',{value:shim,configurable:true,writable:true})}catch(e){}
try{window.__orvixTTS={allowed:allowed,answers:function(){return answers.length}}}catch(e){}
})();
