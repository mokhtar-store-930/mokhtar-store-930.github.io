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

/* ================= Orvix OCR reader v131 (name + quantity only) ================= */
(function(){
 try{var st=document.createElement('style');st.id='ocr-v131';st.textContent='#ocrEntry{display:none!important;visibility:hidden!important}';var ap=function(){(document.head||document.documentElement).appendChild(st)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ap);else ap()}catch(e){}
 var done=false;
 function install(){
  if(done)return;
  try{
   if(typeof window.vOcr!=='function')return;
   if(typeof window.OCRFile!=='function')return;
   if(!window.__MK_A)return;
   done=true;
   CORE();
  }catch(e){}
 }
 function CORE(){

 try{
  var W=window;
  function STS(){return W.__MK_ST||(W.__MK&&W.__MK.ST)||{}}
  function XS(){return (W.__MK&&W.__MK.X)||{}}
  function SO(){return W.OCRS||(W.__MK&&W.__MK.OCRS)||{}}
  function R(){try{((W.__MK||{}).render||function(){})()}catch(e){}}
  var esc=(W.__MK&&W.__MK.esc)||function(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
  var nf=(W.__MK&&W.__MK.n)||function(v){return Number(v||0).toLocaleString('ar-EG')};
  function toast(m){try{((W.__MK||{}).toast||function(){})(m)}catch(e){}}
  function role(){var r=STS().role;return r==='admin'||r==='manager'}

  /* ================= 1) hide the old floating button ================= */
  var st=document.createElement('style');
  st.textContent='#ocrEntry{display:none!important;visibility:hidden!important}';
  (document.head||document.documentElement).appendChild(st);

  /* ================= 2) arabic normalisation + matching ================= */
  function norm(s){
   return String(s||'')
    .replace(/[\u0617-\u061A\u064B-\u0652\u0670\u0640]/g,'')
    .replace(/[\u0623\u0625\u0622\u0671]/g,'\u0627')
    .replace(/\u0649/g,'\u064A').replace(/\u0626/g,'\u064A').replace(/\u0624/g,'\u0648')
    .replace(/\u0629/g,'\u0647')
    .replace(/[^\u0600-\u06FF0-9a-zA-Z ]/g,' ')
    .replace(/\s+/g,' ').trim().toLowerCase();
  }
  function toks(s){return norm(s).split(' ').filter(function(w){return w.length>1})}
  function stripAl(w){return w.replace(/^\u0627\u0644/,'')}
  function score(a,b){
   var na=norm(a),nb=norm(b);
   if(!na||!nb)return 0;
   if(na===nb)return 1;
   var A=toks(a),B=toks(b);
   if(!A.length||!B.length)return 0;
   var hit=0;
   A.forEach(function(x){var sx=stripAl(x);B.forEach(function(y){if(x===y||sx===stripAl(y))hit++})});
   var sc=hit/Math.max(A.length,B.length);
   var ca=na.split(' ').map(stripAl).join(''),cb=nb.split(' ').map(stripAl).join('');
   if(ca&&cb&&(ca.indexOf(cb)>=0||cb.indexOf(ca)>=0))sc=Math.max(sc,0.8);
   return Math.min(1,sc);
  }
  function nearest(name,k){
   var prods=STS().prods||[],out=[];
   for(var i=0;i<prods.length;i++){var p=prods[i];if(!p||!p.name)continue;var s=score(name,p.name);if(s>0.2)out.push({p:p,s:s})}
   out.sort(function(a,b){return b.s-a.s});
   return out.slice(0,k||15);
  }
  function bestMatch(name){var l=nearest(name,1);return l.length?l[0]:{p:null,s:0}}

  /* ================= 3) line parsing: name + quantity only ================= */
  function toNum(t){
   var t2=String(t||'').replace(/[\u0660-\u0669]/g,function(d){return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d)})
     .replace(/[\u06F0-\u06F9]/g,function(d){return '\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9'.indexOf(d)});
   t2=t2.replace(/[OoQ]/g,'0').replace(/[lI|!]/g,'1').replace(/[Ss]/g,'5').replace(/[Bb]/g,'8');
   var clean=t2.replace(/[^0-9.,]/g,'').replace(/,/g,'.');
   if(!/[0-9]/.test(clean))return null;
   var v=parseFloat(clean);
   return isFinite(v)?v:null;
  }
  function intish(v){return v!=null&&Math.abs(v-Math.round(v))<0.001}
  function near(a,b){return Math.abs(a-b)<=Math.max(1,Math.abs(b)*0.06)}

  function parseLine(cells){
   var names=[],nums=[];
   (cells||[]).forEach(function(txt,idx){
    var t=String(txt||'').trim();if(!t)return;
    var ar=(t.match(/[\u0600-\u06FF]/g)||[]).length;
    if(idx===0&&ar>0){names.push(t);return}
    if(ar>=2){
     var kept=[];
     t.split(/\s+/).forEach(function(p){
      if(/[\u0600-\u06FF]/.test(p))kept.push(p);
      else{var v=toNum(p);if(v!=null)nums.push(v)}
     });
     if(kept.length)names.push(kept.join(' '));
     return;
    }
    var v2=toNum(t);
    if(v2!=null)nums.push(v2);
   });
   var name=names.join(' ').replace(/\s+/g,' ').trim();
   var qty=null;
   if(nums.length>=3&&near(nums[0]*nums[1],nums[2]))qty=nums[0];
   else if(nums.length>=2)qty=intish(nums[0])&&nums[0]>0&&nums[0]<=500?nums[0]:(intish(nums[1])&&nums[1]>0&&nums[1]<=500?nums[1]:null);
   else if(nums.length===1&&intish(nums[0])&&nums[0]>0&&nums[0]<=500)qty=nums[0];
   if(qty!=null)qty=Math.round(qty*1000)/1000;
   return {name:name,qty:qty};
  }

  /* ================= 4) header / supplier noise filter ================= */
  var HEAD=/(\u0641\u0627\u062A\u0648\u0631|\u0645\u0648\u0631\u062F|\u062A\u0627\u0631\u064A\u062E|\u0636\u0631\u064A\u0628|\u0627\u062C\u0645\u0627\u0644|\u0645\u062C\u0645\u0644|\u062E\u0635\u0645|\u0635\u0641\u062D|\u062A\u0648\u0642\u064A\u0639|\u062A\u0644\u064A\u0641\u0648\u0646|\u0647\u0627\u062A\u0641|\u0645\u0648\u0628\u0627\u064A\u0644|\u0639\u0646\u0648\u0627\u0646|\u0633\u062C\u0644 \u062A\u062C\u0627\u0631|\u0628\u0627\u0631\u0643\u0648\u062F|\u0634\u0631\u0643\u0647|\u0645\u0624\u0633\u0633|\u0628\u0637\u0627\u0642|\u062A\u0648\u0631\u064A\u062F|\u062A\u0633\u0644\u064A\u0645|\u0645\u0646\u062F\u0648\u0628|\u0645\u0644\u0627\u062D\u0638|\u0628\u064A\u0627\u0646|\u0635\u0627\u0641\u064A|\u0645\u0628\u0644\u063A|\u0646\u0642\u062F\u0627|\u0643\u0627\u0634\u064A\u0631)/;
  function sups(){var l=XS().sups||STS().sups||[];return l.map(function(s){return s&&s.name}).filter(Boolean)}
  function badName(name,sl){
   var nn=norm(name);
   var letters=nn.replace(/[^a-z\u0600-\u06FF]/g,'');
   if(letters.length<3)return true;
   if(HEAD.test(nn))return true;
   var tk=nn.split(' ');
   if(tk.length<=2&&/^(\u0631\u0642\u0645|\u0643\u0648\u062F|\u0627\u0633\u0645|\u0635\u0646\u0641|\u0643\u0645\u064A\u0647|\u0633\u0639\u0631)$/.test(tk[0]))return true;
   for(var i=0;i<sl.length;i++){if(score(name,sl[i])>=0.78)return true}
   return false;
  }

  /* ================= 5) rows builder ================= */
  function buildRows(cellLines){
   var S=SO(),sl=sups(),out=[];
   (cellLines||[]).forEach(function(cells){
    var r=parseLine(cells);
    if(!r||!r.name)return;
    if(r.qty==null||!(r.qty>0))return;
    if(badName(r.name,sl))return;
    var b=bestMatch(r.name);
    var row={name:r.name,qty:r.qty,price:null,pid:null,mname:'',cost:0,score:b.s,sug:null,sugname:'',sugcost:0};
    if(b.p&&b.s>=0.62){
     row.pid=b.p.id;row.mname=b.p.name;row.cost=Number(b.p.cost)||0;
     row.price=row.cost>0?row.cost:null;row.cat=b.p.cat||'\u0639\u0627\u0645';
    }else{
     var nn=nearest(r.name,15);
     if(nn.length){row.sug=nn[0].p.id;row.sugname=nn[0].p.name;row.sugcost=Number(nn[0].p.cost)||0}
     row.suglist=nn.map(function(x){return {id:x.p.id,name:x.p.name,cost:Number(x.p.cost)||0}});
    }
    out.push(row);
   });
   S.rows=out.slice(0,30);
   if(!S.rows.length)S.err='\u0645\u0642\u062F\u0631\u062A\u0634 \u0623\u0637\u0644\u0639 \u0623\u0635\u0646\u0627\u0641 \u0645\u0646 \u0627\u0644\u0635\u0648\u0631\u0629. \u062C\u0631\u0651\u0628 \u0635\u0648\u0631\u0629 \u0623\u0648\u0636\u062D \u0623\u0648 \u0625\u0636\u0627\u0621\u0629 \u0623\u062D\u0633\u0646.';
  }

  W.__ocrRows=function(lines){buildRows(lines);R()};

  /* ================= 6) bitmap 1280 ================= */
  if(typeof W.ocrBitmap==='function'){
   var _bm=W.ocrBitmap;
   W.ocrBitmap=function(file){
    return _bm.apply(W,arguments).then(function(c){
     var max=1280;
     if(!c||Math.max(c.width,c.height)<=max)return c;
     var k=max/Math.max(c.width,c.height);
     var d=document.createElement('canvas');
     d.width=Math.round(c.width*k);d.height=Math.round(c.height*k);
     d.getContext('2d').drawImage(c,0,0,d.width,d.height);
     return d;
    });
   };
  }

  /* ================= 7) the reader: 30 lines max, name+qty ================= */
  W.OCRFile=function(inp){
   var f=inp&&inp.files&&inp.files[0];if(!f)return;
   var S=SO();
   S.err='';S.rows=[];S.busy=true;S.prog='\u062A\u062D\u0636\u064A\u0631 \u0627\u0644\u0635\u0648\u0631\u0629\u2026';S.__pruned=true;S.__prune5=true;R();
   var bm=W.ocrBitmap,md=W.ocrModels,dt=W.ocrDetect,bx=W.ocrBoxes,rc=W.ocrRecOne;
   if(!bm||!md||!dt||!bx||!rc){S.busy=false;S.err='\u0645\u062D\u0631\u0643 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u0645\u0634 \u0645\u0648\u062C\u0648\u062F \u0641\u064A \u0627\u0644\u0646\u0633\u062E\u0629 \u062F\u064A';R();return}
   bm(f).then(function(c){
    try{S.thumb=c.toDataURL('image/jpeg',0.6)}catch(e){}
    return md(function(p){if(typeof p==='string'){S.prog=p;R()}}).then(function(){return dt(c)}).then(function(det){
     var bands=bx(det).slice(0,30);
     S.prog='\u0642\u0631\u0627\u0621\u0629 '+bands.length+' \u0633\u0637\u0631\u2026';R();
     var lines=[],chain=Promise.resolve();
     bands.forEach(function(cells){
      chain=chain.then(function(){
       var ordered=cells.slice().sort(function(a,b){return b.x0-a.x0}),texts=[],ch2=Promise.resolve();
       ordered.forEach(function(b2){ch2=ch2.then(function(){return rc(c,b2,det)}).then(function(t){texts.push(t)})});
       return ch2.then(function(){lines.push(texts)});
      });
     });
     return chain.then(function(){return lines});
    });
   }).then(function(lines){
    buildRows(lines);
    S.busy=false;S.prog='';R();
   }).catch(function(e){
    S.busy=false;S.err='\u062D\u0635\u0644 \u062E\u0637\u0623 \u0641\u064A \u0627\u0644\u0642\u0631\u0627\u0621\u0629: '+(e&&e.message||e);R();
   });
  };

  /* ================= 8) the sheet ================= */
  W.__ocrSet=function(k,i,v){
   var S=SO(),r=(S.rows||[])[+i];if(!r)return;
   var num=toNum(v);
   if(k==='q')r.qty=(num==null?null:num);
   else r.price=(num==null?null:num);
  };
  W.__ocrPick=function(pid,i){
   var S=SO(),r=(S.rows||[])[+i];if(!r)return;
   pid=String(pid||'');
   if(!pid){r.pid=null;r.mname='';return R()}
   var p=(STS().prods||[]).filter(function(x){return String(x.id)===pid})[0];
   if(!p)return;
   r.pid=p.id;r.mname=p.name;r.cat=p.cat||'\u0639\u0627\u0645';r.cost=Number(p.cost)||0;
   r.price=r.cost>0?r.cost:null;r.score=1;
   R();
  };

  W.vOcr=function(){
   var S=SO();
   var h='<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="ocrclose">\u0631\u062C\u0648\u0639</button><h2>\u0642\u0631\u0627\u0621\u0629 \u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0634\u0631\u0627\u0621</h2>';
   if(S.err)h+='<div class="err">'+esc(S.err)+'</div>';
   if(!(S.rows||[]).length){
    h+='<div class="box"><div class="mut">\u0635\u0648\u0651\u0631 \u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629 \u0623\u0648 \u0627\u062E\u062A\u0627\u0631 \u0635\u0648\u0631\u0629. \u0627\u0644\u0642\u0631\u0627\u0621\u0629 \u062C\u0648\u0647 \u0627\u0644\u0645\u062A\u0635\u0641\u062D \u2014 \u0645\u0641\u064A\u0634 \u062D\u0627\u062C\u0629 \u0628\u062A\u0637\u0644\u0639 \u0644\u0623\u064A \u0633\u064A\u0631\u0641\u0631.</div>'+
      '<label class="btn am" for="ocrf" style="margin-top:12px;display:block;text-align:center">\uD83D\uDCF7 \u0635\u0648\u0651\u0631 / \u0627\u062E\u062A\u0627\u0631 \u0635\u0648\u0631\u0629 \u0627\u0644\u0641\u0627\u062A\u0648\u0631\u0629</label>'+
      '<input id="ocrf" type="file" accept="image/*" capture="environment" style="display:none" onchange="OCRFile(this)">'+
      '<div class="mut" style="margin-top:8px;font-size:12px">\u0628\u064A\u0642\u0631\u0627 \u0627\u0633\u0645 \u0627\u0644\u0635\u0646\u0641 \u0648\u0627\u0644\u0643\u0645\u064A\u0629 \u0628\u0633. \u0623\u0648\u0644 \u0645\u0631\u0629 \u0628\u064A\u062A\u062D\u0645\u0651\u0644 \u0645\u0648\u062F\u064A\u0644 \u0627\u0644\u0642\u0631\u0627\u0621\u0629 (\u0661\u0662 \u0645\u064A\u062C\u0627) \u0648\u0628\u064A\u062A\u062E\u0632\u0646 \u0628\u0639\u062F\u0647\u0627.</div></div>';
    if(S.busy)h+='<div class="box"><div class="row"><span class="sp">'+esc(S.prog||'\u062C\u0627\u0631\u064A \u0627\u0644\u062A\u062D\u0636\u064A\u0631\u2026')+'</span></div></div>';
    if(S.thumb)h+='<div class="box"><img src="'+S.thumb+'" style="width:100%;border-radius:12px"></div>';
    return h+'</div>';
   }
   var ok=0,unk=0;
   var rows=(S.rows||[]).map(function(r,i){
    var known=!!r.pid;if(known)ok++;else unk++;
    var badge=known
      ?'<span class="st s-approved">\u2713 '+esc(r.mname||'')+'</span>'
      :'<span class="st s-new" style="background:#b3261e;color:#fff">\u0635\u0646\u0641 \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641</span>';
    var sel='';
    if(!known){
     var opts=(r.suglist||[]).map(function(x){return '<option value="'+esc(String(x.id))+'">'+esc(x.name)+'</option>'}).join('');
     sel='<select onchange="__ocrPick(this.value,'+i+')" style="margin-top:8px"><option value="">\u0627\u062E\u062A\u0627\u0631 \u0627\u0644\u0635\u0646\u0641 \u0627\u0644\u0635\u062D \u0623\u0648 \u0627\u0633\u062A\u0628\u0639\u062F \u0627\u0644\u0633\u0637\u0631</option>'+opts+'</select>';
    }
    return '<div class="box"><div class="row"><b class="sp">'+(i+1)+'. '+esc(r.name||'(\u0645\u0634 \u0645\u0642\u0631\u0648\u0621)')+'</b>'+badge+'</div>'+
      '<div class="row" style="gap:8px;margin-top:8px"><div class="sp"><div class="mut" style="font-size:11px">\u0627\u0644\u0643\u0645\u064A\u0629</div><input inputmode="decimal" value="'+(r.qty==null?'':r.qty)+'" oninput="__ocrSet(\'q\','+i+',this.value)"></div>'+
      '<div class="sp"><div class="mut" style="font-size:11px">\u0633\u0639\u0631 \u0627\u0644\u0634\u0631\u0627\u0621</div><input inputmode="decimal" value="'+(r.price==null?'':r.price)+'" '+(known?'':'disabled')+' oninput="__ocrSet(\'p\','+i+',this.value)"></div></div>'+
      sel+
      '<button class="btn ghost" style="margin-top:8px" data-a="ocrdel" data-v="'+i+'">\u0627\u0633\u062A\u0628\u0639\u0627\u062F \u0627\u0644\u0633\u0637\u0631</button></div>';
   }).join('');
   h+='<div class="box"><div class="row"><span class="sp mut">'+S.rows.length+' \u0633\u0637\u0631 \u2014 '+ok+' \u0645\u0637\u0627\u0628\u0642\u060C '+unk+' \u063A\u064A\u0631 \u0645\u0639\u0631\u0648\u0641</span></div>'+
     '<div class="mut" style="font-size:12px;margin-top:6px">\u0633\u0639\u0631 \u0627\u0644\u0634\u0631\u0627\u0621 \u0628\u064A\u062A\u062D\u0637 \u0645\u0646 \u0622\u062E\u0631 \u062A\u0643\u0644\u0641\u0629 \u0645\u0633\u062C\u0644\u0629 \u0644\u0644\u0635\u0646\u0641 \u2014 \u0639\u062F\u0651\u0644\u0647 \u0644\u0648 \u0645\u062E\u062A\u0644\u0641. \u0627\u0644\u0633\u0637\u0648\u0631 \u063A\u064A\u0631 \u0627\u0644\u0645\u0639\u0631\u0648\u0641\u0629 \u0645\u0634 \u0647\u062A\u062A\u0636\u0627\u0641 \u0648\u0645\u0641\u064A\u0634 \u0635\u0646\u0641 \u062C\u062F\u064A\u062F \u0628\u064A\u062A\u0639\u0645\u0644 \u0645\u0646 \u0627\u0644\u0642\u0631\u0627\u0621\u0629.</div></div>'+
     rows+
     '<button class="btn am" data-a="ocrsave" '+(ok?'':'disabled')+'>\u0636\u064A\u0641 '+ok+' \u0633\u0637\u0631 \u0644\u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0634\u0631\u0627\u0621</button><div style="height:10px"></div><button class="btn ghost" data-a="ocrreset">\u0635\u0648\u0631\u0629 \u062A\u0627\u0646\u064A\u0629</button>';
   return h+'</div>';
  };

  /* ================= 9) save: matched rows only, never creates items ================= */
  var A=W.__MK_A||(W.__MK&&W.__MK.A)||{};
  A.ocrsave=function(){
   var S=SO();
   var rows=(S.rows||[]).filter(function(r){return r.pid&&Number(r.qty)>0});
   if(!rows.length){S.err='\u0645\u0641\u064A\u0634 \u0633\u0637\u0648\u0631 \u0645\u0637\u0627\u0628\u0642\u0629 \u0644\u0623\u0635\u0646\u0627\u0641 \u0645\u0648\u062C\u0648\u062F\u0629';R();return}
   var X=XS();
   if(!X.nb)X.nb={sup:'',items:[],pay:'cash',paid:0,disc:0};
   if(!X.nb.items)X.nb.items=[];
   rows.forEach(function(r){
    var price=Number(r.price)||0;
    var ex=X.nb.items.filter(function(l){return String(l.pid)===String(r.pid)})[0];
    if(ex){ex.q=Number(ex.q||0)+Number(r.qty);if(price>0)ex.price=price}
    else X.nb.items.push({pid:r.pid,name:r.mname||r.name,u:'p',q:Number(r.qty),price:price,exp:''});
   });
   S.rows=[];S.thumb='';S.err='';S.open=false;
   X.bsub='new';
   toast('\u0627\u062A\u0636\u0627\u0641 '+rows.length+' \u0633\u0637\u0631 \u0644\u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0634\u0631\u0627\u0621');
   R();
  };

  /* ================= 10) top button next to print ================= */
  function openOcr(){
   if(!role()){toast('\u0642\u0631\u0627\u0621\u0629 \u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0634\u0631\u0627\u0621 \u0644\u0644\u0623\u062F\u0645\u0646 \u0648\u0627\u0644\u0645\u062F\u064A\u0631 \u0641\u0642\u0637');return}
   var A2=W.__MK_A||{};try{if(A2.ocropen)A2.ocropen()}catch(e){}
   var h='';try{h=W.vOcr?W.vOcr():''}catch(e){h=''}
   if(!h)return;
   var pg=document.querySelector('.page');
   if(pg)pg.outerHTML=h;else document.body.insertAdjacentHTML('beforeend',h);
  }
  function addTop(){
   var old=document.getElementById('ocrTop');
   var pg=document.querySelector('.page');
   var S=SO();
   var show=false,pr=null;
   if(pg&&role()&&!S.open){
    var t=pg.innerText||'';
    if(t.indexOf('\u0641\u0627\u062A\u0648\u0631\u0629 \u0645\u0634\u062A\u0631\u064A\u0627\u062A')>=0||t.indexOf('\u0641\u0627\u062A\u0648\u0631\u0629 \u0634\u0631\u0627\u0621')>=0){
     pr=pg.querySelector('[data-a="pgprint"]');
     show=!!pr;
    }
   }
   if(!show){if(old&&old.parentNode)old.parentNode.removeChild(old);var r0=document.getElementById('ocrTopRow');if(r0&&r0.parentNode&&!(r0.children&&r0.children.length))r0.parentNode.removeChild(r0);return}
   if(old&&old.parentNode&&old.parentNode.id==='ocrTopRow'&&document.body.contains(old)&&old.parentNode.contains(pr))return;
   if(old&&old.parentNode)old.parentNode.removeChild(old);
   var b=document.createElement('button');
   b.id='ocrTop';b.type='button';b.className='btn';
   b.style.cssText='width:auto;padding:10px 16px;margin:0 0 10px 8px;border:0;border-radius:12px;box-shadow:0 4px 12px #0003;font-weight:800';
   b.style.setProperty('background','#1e2380','important');b.style.setProperty('background-color','#1e2380','important');b.style.setProperty('background-image','none','important');b.style.setProperty('color','#fff','important');
   b.textContent='\uD83D\uDCF7 \u0642\u0631\u0627\u0621\u0629 \u0641\u0627\u062A\u0648\u0631\u0629 \u0627\u0644\u0634\u0631\u0627\u0621';
   b.onclick=openOcr;
   var row=document.getElementById('ocrTopRow');
   if(!row||!row.parentNode){row=document.createElement('div');row.id='ocrTopRow';row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 10px';pr.parentNode.insertBefore(row,pr)}
   pr.style.margin='0';
   row.appendChild(pr);row.appendChild(b);
  }
  try{new MutationObserver(function(){setTimeout(addTop,120)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
  document.addEventListener('click',function(){setTimeout(addTop,150)},true);
  setInterval(function(){
   try{var S=SO();S.__prune5=true;S.__pruned=true}catch(e){}
   try{var oe=document.getElementById('ocrEntry');if(oe&&oe.parentNode)oe.parentNode.removeChild(oe)}catch(e){}
   addTop();
  },600);
  setTimeout(addTop,1200);
 }catch(e){}

 }
 var t=setInterval(install,250);
 setTimeout(function(){clearInterval(t)},180000);
 install();
})();
