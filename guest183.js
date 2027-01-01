/* phone marker: set synchronously, before anything renders. screen size cannot lie about the device the way a layout viewport can. */
(function(){try{var w=Math.min(Number(screen.width)||0,Number(screen.height)||0);if(w>0&&w<=720)document.documentElement.classList.add('ovx-phone')}catch(e){}})();
/* Orvix: guest (no-login) mode was removed on 6 Dec 2026. Every user signs in with their own role account. */

/* ==== Orvix 1: batch expiry + FEFO, runtime patch (expiry-rt) ==== */
(function(){
if(window.__EXPRT)return;window.__EXPRT=1;
var W=window,D=document;
var E=W.__EXPSTATE={pick:null,rng:'m',from:'',to:'',rows:null,loaded:false,err:'',busy:false};
function pad(x){return (x<10?'0':'')+x}
function ld(y,m){return new Date(y,m,0).getDate()}
function ds(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function nf(x){try{return W.n?W.n(x):String(x)}catch(e){return String(x)}}
function esc(s){try{return W.esc?W.esc(s):String(s==null?'':s)}catch(e){return String(s==null?'':s)}}
function rd(){try{W.render()}catch(e){}}
function tok(s){try{W.toast(s)}catch(e){}}
function parseExp(v){v=String(v==null?'':v).trim();if(!v)return '';
 var m=v.match(/^(\d{1,2})\s*[\/\-\.]\s*(\d{4})$/);
 if(m){var mo=+m[1],y=+m[2];if(mo<1||mo>12)return '';return y+'-'+pad(mo)+'-'+pad(ld(y,mo))}
 m=v.match(/^(\d{4})\s*[\/\-\.]\s*(\d{1,2})$/);
 if(m){var y2=+m[1],mo2=+m[2];if(mo2<1||mo2>12)return '';return y2+'-'+pad(mo2)+'-'+pad(ld(y2,mo2))}
 if(/^\d{4}-\d{2}-\d{2}$/.test(v))return v;
 return ''}
function fmtExp(v){if(!v)return '';var s=String(v).slice(0,10).split('-');return s.length>2?(s[2]+'/'+s[1]+'/'+s[0]):(s.length>1?(s[1]+'/'+s[0]):'')}
function daysTo(v){if(!v)return null;var d=new Date(String(v).slice(0,10)+'T00:00:00');if(isNaN(d))return null;var t=new Date();t.setHours(0,0,0,0);return Math.round((d-t)/86400000)}
function monthName(m){return ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][m-1]||''}
function prodOf(id){var ps=(W.ST&&W.ST.prods)||[];for(var i=0;i<ps.length;i++){if(String(ps[i].id)===String(id))return ps[i]}return null}
function qtyTxt(p,q){try{if(W.__WHOL201&&p)return W.__WHOL201(p,q)}catch(e){}return nf(Math.round(Number(q)*1000)/1000)+' قطعة'}

function install(){
var A=W.A;
/* ---------- 1) invoice lines: labelled aligned columns ---------- */
var CSS=''
 +'[data-exp-line]{display:grid !important;gap:8px !important;align-items:center !important;background:#fff !important;border:1px solid #e3e6f5 !important;border-radius:14px !important;padding:9px 12px !important}'
 +'[data-exp-line="1"]{grid-template-columns:minmax(0,1fr) 104px 64px 86px 92px 132px 112px 40px !important}'
 +'[data-exp-line="nv"]{grid-template-columns:minmax(0,1fr) 118px 74px 98px 98px 40px !important}'
 +'[data-exp-line] .exnm{font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}'
 +'[data-exp-line] .exseg{display:inline-flex;background:#e1e3f2;border-radius:10px;padding:2px;width:100%}'
 +'[data-exp-line] .exseg button{border:0;background:transparent;padding:5px 0;border-radius:8px;font:inherit;font-size:11px;cursor:pointer;flex:1 1 0}'
 +'[data-exp-line] .exseg button.on{background:#0a0c26;color:#fff}'
 +'[data-exp-line] input{width:100%;text-align:center;padding:7px 4px;border:1.5px solid #dfe3f2;border-radius:10px;font:inherit;font-size:12.5px;background:#fff}'
 +'[data-exp-line] input.exempty{border-style:dashed;background:#f7f8fd;color:#7b8199}'
 +'[data-exp-line] .extot{font-weight:700;white-space:nowrap;text-align:center;font-size:13px}'
 +'[data-exp-line] .exw{display:flex;align-items:center;gap:4px}'
 +'[data-exp-line] .exw button{border:0;background:#eceef8;border-radius:9px;padding:6px 7px;cursor:pointer}'
 +'[data-exp-line] .exsp{display:flex;align-items:center;gap:4px}'
 +'[data-exp-line] .exsp button{border:0;background:#1e2380;color:#fff;border-radius:9px;padding:6px 6px;font-size:10.5px;cursor:pointer;white-space:nowrap}'
 +'[data-exp-line] .exdel{border:0;background:#fde1df;color:#a12622;border-radius:9px;padding:6px 8px;font-size:11px;cursor:pointer}'
 +'[data-exp-hd]{display:grid !important;gap:8px !important;padding:0 12px !important;font-size:11.5px;color:#7b8199}'
 +'[data-exp-hd="1"]{grid-template-columns:minmax(0,1fr) 104px 64px 86px 92px 132px 112px 40px !important}'
 +'[data-exp-hd="nv"]{grid-template-columns:minmax(0,1fr) 118px 74px 98px 98px 40px !important}'
 +'[data-exp-hd]>span{text-align:center}[data-exp-hd]>span:first-child{text-align:right}'
 +'@media(max-width:560px){'
 +'[data-exp-line="1"]{grid-template-columns:minmax(0,1fr) 84px 52px 72px 80px 100px !important;grid-template-areas:"n n n n n n" "u q p t e s" "d d d d d d" !important;row-gap:6px !important}'
 +'[data-exp-line="nv"]{grid-template-columns:minmax(0,1fr) 88px 54px 74px 74px 36px !important}'
 +'[data-exp-hd]{display:none !important}'
 +'}';
function injectCss(){
 try{if(D.getElementById('exp-rt-css'))return;var st=D.createElement('style');st.id='exp-rt-css';st.textContent=CSS;D.head.appendChild(st)}catch(e){}
}
function headHtml(kind){
 var cols=kind==='1'?[['الصنف',''],['الوحدة','104'],['الكمية','64'],['السعر','86'],['الإجمالي','92'],['الصلاحية','132'],['سعر البيع','112'],['','40']]
                        :[['الصنف',''],['الوحدة','118'],['الكمية','74'],['السعر','98'],['الإجمالي','98'],['','40']];
 return '<div data-exp-hd="'+kind+'" style="display:flex !important;gap:8px !important;align-items:center !important;padding:0 12px 4px !important;font-size:11.5px;color:#7b8199">'
  +cols.map(function(c){return '<span style="'+(c[1]?'flex:0 0 '+c[1]+'px':'flex:1 1 auto')+' !important;text-align:center">'+c[0]+'</span>'}).join('')+'</div>';
}
function rowHtml(l,kind,i){
 var uc='';try{uc=(typeof W.unitsChips95==='function')?W.unitsChips95(l,kind,i):''}catch(e){}
 var W1=kind==='1';
 var wUnit=W1?'104':'118',wQ=W1?'64':'74',wP=W1?'86':'98',wT=W1?'92':'98';
 var del='<button data-a="xrm" data-k="'+kind+'" data-i="'+i+'" style="flex:0 0 40px !important;border:0 !important;background:#fde1df !important;color:#a12622 !important;border-radius:9px !important;padding:6px 0 !important;font-size:11px !important;cursor:pointer">حذف</button>';
 var base='<span style="flex:1 1 auto !important;min-width:0 !important;font-weight:700;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right">'+esc(l.name)+'</span>'
  +'<span style="flex:0 0 '+wUnit+'px !important"><span class="seg" style="display:inline-flex !important;width:100% !important;margin:0 !important">'+uc+'</span></span>'
  +'<span style="flex:0 0 '+wQ+'px !important"><input inputmode="numeric" data-ch="'+kind+':'+i+':q" value="'+l.q+'" style="width:100% !important;text-align:center !important;padding:7px 4px !important;border:1.5px solid #dfe3f2 !important;border-radius:10px !important;font:inherit;font-size:12.5px !important"></span>'
  +'<span style="flex:0 0 '+wP+'px !important"><input inputmode="decimal" data-ch="'+kind+':'+i+':price" value="'+l.price+'" style="width:100% !important;text-align:center !important;padding:7px 4px !important;border:1.5px solid #dfe3f2 !important;border-radius:10px !important;font:inherit;font-size:12.5px !important"></span>'
  +'<span style="flex:0 0 '+wT+'px !important;text-align:center !important;font-weight:700;font-size:13px;white-space:nowrap">'+nf(l.q*l.price)+' ج</span>';
 var style='display:flex !important;flex-wrap:nowrap !important;gap:8px !important;align-items:center !important;padding:8px 12px !important;background:#fff !important;border:1px solid #e3e6f5 !important;border-radius:14px !important';
 if(!W1)return '<div data-exp-line="nv" data-i="'+i+'" style="'+style+'">'+base+del+'</div>';
 var p=prodOf(l.pid)||{};
 if(l.sp===undefined)l.sp=l.u==='c'?Number(p.carton_price)||0:Number(p.piece_price)||0;
 var applied=l._spApplied===l.u+':'+Number(l.sp),admin=(W.ST&&W.ST.role==='admin');
 var btn=(l._spBusy?'…':applied?'اتحدّث ✓':admin?'تحديث السعر':(l.upd?'مع الحفظ ✓':'مع الحفظ'));
 return '<div data-exp-line="1" data-i="'+i+'" style="'+style+'">'+base
  +'<span style="flex:0 0 132px !important;display:flex !important;align-items:center !important;gap:4px !important">'
  +'<input data-ex="'+i+'" value="'+esc(fmtExp(l.exp))+'" placeholder="يوم/شهر/سنة" dir="ltr" style="flex:1 1 auto !important;width:100% !important;text-align:center !important;padding:7px 4px !important;border:1.5px solid '+(l.exp?'#dfe3f2':'#c9cee0')+' !important;border-style:'+(l.exp?'solid':'dashed')+' !important;background:'+(l.exp?'#fff':'#f7f8fd')+' !important;border-radius:10px !important;font:inherit;font-size:12.5px !important">'
  +'<button type="button" data-exp-pick="'+i+'" style="flex:0 0 auto !important;border:0 !important;background:#eceef8 !important;border-radius:9px !important;padding:6px 7px !important;cursor:pointer">📅</button></span>'
  +'<span style="flex:0 0 112px !important;display:flex !important;align-items:center !important;gap:4px !important">'
  +'<input inputmode="decimal" data-ch="'+kind+':'+i+':sp" value="'+l.sp+'" style="flex:1 1 auto !important;width:100% !important;text-align:center !important;padding:7px 4px !important;border:1.5px solid #dfe3f2 !important;border-radius:10px !important;font:inherit;font-size:12.5px !important">'
  +'<button data-a="xupd" data-i="'+i+'" '+(l._spBusy||applied?'disabled':'')+' style="flex:0 0 auto !important;border:0 !important;background:'+(applied||l.upd?'#0f9d6b':'#1e2380')+' !important;color:#fff !important;border-radius:9px !important;padding:6px 6px !important;font-size:10.5px !important;cursor:pointer;white-space:nowrap">'+btn+'</button></span>'
  +del+'</div>';
}
function applyCardStyle(card,kind){
 try{
  if(!card||!card.style)return;
  var PH=document.documentElement.classList.contains('ovx-phone');var tpl=PH?'repeat(4,minmax(0,1fr))':((kind==='1')?'minmax(0,1fr) 104px 64px 86px 92px 132px 112px 40px':'minmax(0,1fr) 118px 74px 98px 98px 40px');
  card.style.setProperty('display','grid','important');
  card.style.setProperty('grid-template-columns',tpl,'important');
  card.style.setProperty('gap','8px','important');
  card.style.setProperty('align-items','center','important');
  card.style.setProperty('padding','8px 12px','important');
  card.style.setProperty('background','#fff','important');
  card.style.setProperty('border','1px solid #e3e6f5','important');
  card.style.setProperty('border-radius','14px','important');
  card.style.setProperty('height','auto','important');
  card.style.setProperty('max-height','none','important');
  var kids=card.children;
  for(var i=0;i<kids.length;i++){
   var k=kids[i];
   k.style.setProperty('display','flex','important');
   k.style.setProperty('align-items','center','important');
   k.style.setProperty('gap','4px','important');
   k.style.setProperty('min-width','0','important');
   k.style.setProperty('margin','0','important');
  }
  if(PH){
   card.style.setProperty('gap','6px','important');
   card.style.setProperty('padding','8px','important');
   var K=kids;
   if(K[0]){K[0].style.setProperty('grid-column','1/4','important');K[0].style.setProperty('grid-row','1','important');K[0].style.setProperty('white-space','normal','important');K[0].style.setProperty('overflow','visible','important');K[0].style.setProperty('text-overflow','clip','important');K[0].style.setProperty('font-weight','800','important');K[0].style.setProperty('text-align','right','important');K[0].style.setProperty('display','block','important');K[0].style.setProperty('height','auto','important')}
   if(K[1]){K[1].style.setProperty('grid-column','1','important');K[1].style.setProperty('grid-row','2','important');K[1].style.setProperty('display','block','important');K[1].style.setProperty('width','100%','important')}
   if(K[2]){K[2].style.setProperty('grid-column','2','important');K[2].style.setProperty('grid-row','2','important')}
   if(K[3]){K[3].style.setProperty('grid-column','3','important');K[3].style.setProperty('grid-row','2','important')}
   if(K[4]){K[4].style.setProperty('grid-column','4','important');K[4].style.setProperty('grid-row','2','important')}
   if(K[5]){K[5].style.setProperty('grid-column','4','important');K[5].style.setProperty('grid-row','1','important');K[5].style.setProperty('justify-self','end','important');K[5].style.setProperty('align-self','start','important');K[5].style.setProperty('display','block','important')}
   var sg=K[1]&&K[1].firstElementChild;
   if(sg&&sg.style){
    sg.style.setProperty('display','flex','important');sg.style.setProperty('width','100%','important');sg.style.setProperty('justify-content','center','important');sg.style.setProperty('gap','2px','important');sg.style.setProperty('height','32px','important');sg.style.setProperty('padding','2px','important');sg.style.setProperty('border-radius','10px','important');sg.style.setProperty('background','#e1e3f2','important');sg.style.setProperty('box-sizing','border-box','important');sg.style.setProperty('overflow','hidden','important');
    for(var j=0;j<sg.children.length;j++){var bb=sg.children[j];bb.style.setProperty('flex','1 1 0','important');bb.style.setProperty('min-width','0','important');bb.style.setProperty('padding','2px 1px','important');bb.style.setProperty('font-size','9.5px','important');bb.style.setProperty('border','0','important');bb.style.setProperty('border-radius','7px','important');bb.style.setProperty('white-space','nowrap','important')}
   }
  }
 }catch(e){}
}
function patchLines(){
 try{
  injectCss();
  var kinds=[['nb','1'],['nv','nv']];
  for(var k=0;k<kinds.length;k++){
   var key=kinds[k][0],kind=kinds[k][1];
   var items=(key==='nb')?(W.X&&W.X.nb&&W.X.nb.items):(W.X&&W.X.nv&&W.X.nv.items);
   if(!items||!items.length)continue;
   var firstCard=null;
   for(var i=0;i<items.length;i++){
    var q=D.querySelector('[data-ch="'+key+':'+i+':q"]');
    if(!q)continue;
    var box=q.closest?q.closest('.box'):null;
    if(!box)continue;
    if(!box.getAttribute('data-exp-line')){
     var wrap=D.createElement('div');wrap.innerHTML=rowHtml(items[i],kind,i);
     box.parentNode.replaceChild(wrap.firstChild,box);
    }
    if(!firstCard){var c=D.querySelector('[data-exp-line="'+kind+'"]');if(c)firstCard=c}
   }
   [].slice.call(D.querySelectorAll('[data-exp-line="'+kind+'"]')).forEach(function(c){applyCardStyle(c,kind)});
   if(!firstCard)continue;
   var par=firstCard.closest?firstCard.closest('.mkitems'):null;
   if(!par)par=firstCard.parentNode;
   if(!par)continue;
   var old=par.querySelector('[data-exp-hd]');if(old&&old.parentNode)old.parentNode.removeChild(old);
   var appHead=par.querySelector('.mktblhead');if(appHead)appHead.style.setProperty('display','none','important');
   var hd=D.createElement('div');hd.innerHTML=headHtml(kind);
   par.insertBefore(hd.firstChild,par.firstChild);
  }
 }catch(e){}
}
function redrawLine(i){
 try{
  var el=D.querySelector('[data-exp-line="1"][data-i="'+i+'"]');
  if(!el)return false;
  var l=W.X.nb.items[i];if(!l)return false;
  var w=D.createElement('div');w.innerHTML=rowHtml(l,'1',i);
  el.parentNode.replaceChild(w.firstChild,el);return true;
 }catch(e){return false}
}
function patchBuyLines(){patchLines()}
var _xper=W.A&&W.A.xper;
if(_xper)W.A.xper=function(d){
 try{if(W.X&&W.X.nb&&W.X.bsub==='new'&&d&&d.i!=null){W.X.nb.items[+d.i].u=d.v;if(redrawLine(+d.i))return}}
 catch(e){}
 return _xper.apply(this,arguments);
};


/* ---------- compact invoice window ---------- */
function compactWin(){
 try{
  var inp=null,ins=D.querySelectorAll('input');
  for(var i=0;i<ins.length;i++){var ph=ins[i].getAttribute('placeholder')||'';if(ph.indexOf('باركود أو اسم الصنف')>=0||ph.indexOf('اسم الصنف')>=0){inp=ins[i];break}}
  if(!inp)return;
  var root=inp,hops=0;
  while(root&&hops<8){var r=root.getBoundingClientRect();if(r.height>320)break;root=root.parentElement;hops++}
  if(!root)return;
  var kids=root.children;
  for(var j=0;j<kids.length;j++){
   var c=kids[j];if(!c.getBoundingClientRect)continue;
   var cr=c.getBoundingClientRect();
   var hasText=(c.textContent||'').replace(/\s+/g,'').length>0;
   var hasField=c.querySelector&&c.querySelector('input,select,textarea,button');
   if(!hasText&&!hasField&&cr.height>24){c.style.setProperty('display','none','important');continue}
   c.style.setProperty('margin-top','0','important');
   c.style.setProperty('margin-bottom','4px','important');
  }
  /* the search row sits right under the buttons */
  var row=inp;for(var k=0;k<3&&row;k++){if(row.parentElement&&row.parentElement.getBoundingClientRect().height<90)row=row.parentElement;else break}
  if(row){row.style.setProperty('margin-top','2px','important');row.style.setProperty('margin-bottom','4px','important')}
 }catch(e){}
}

/* ---------- 2) picker ---------- */
function closePick(){var o=D.getElementById('exp-pick');if(o&&o.parentNode)o.parentNode.removeChild(o)}
function openPick(i){
 closePick();
 var it=(W.X&&W.X.nb&&W.X.nb.items||[])[i]||{};
 var cur=parseExp(it.exp)||'',y,m,d;
 if(cur){y=+cur.slice(0,4);m=+cur.slice(5,7);d=+cur.slice(8,10)}
 else{var nd=new Date();nd.setMonth(nd.getMonth()+6);y=nd.getFullYear();m=nd.getMonth()+1;d=Math.min(nd.getDate(),ld(y,m))}
 E.pick={i:i,m:m,y:y,d:d};
 var o=D.createElement('div');
 o.id='exp-pick';
 o.style.cssText='position:fixed;inset:0;background:rgba(10,12,38,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
 D.body.appendChild(o);
 function render(){
  var p=E.pick;
  var maxd=ld(p.y,p.m);
  if(p.d>maxd)p.d=maxd;
  var ms=[1,2,3,4,5,6,7,8,9,10,11,12].map(function(x){
   return '<button type="button" data-pm="'+x+'" style="margin:2px;padding:7px 9px;border-radius:9px;border:1.5px solid '+(x===p.m?'#0a0c26':'#dfe3f2')+';background:'+(x===p.m?'#0a0c26':'#fff')+';color:'+(x===p.m?'#fff':'#0a0c26')+';font:inherit;font-size:11.5px;cursor:pointer">'+monthName(x)+'</button>';
  }).join('');
  var days='';
  for(var dd=1;dd<=maxd;dd++){
   days+='<button type="button" data-pd="'+dd+'" style="margin:2px;width:34px;padding:6px 0;border-radius:8px;border:1.5px solid '+(dd===p.d?'#0a0c26':'#e3e6f5')+';background:'+(dd===p.d?'#0a0c26':'#fff')+';color:'+(dd===p.d?'#fff':'#0a0c26')+';font:inherit;font-size:11.5px;cursor:pointer">'+dd+'</button>';
  }
  o.innerHTML='<div style="background:#fff;border-radius:20px;padding:14px;max-width:430px;width:100%;max-height:90vh;overflow:auto">'
   +'<h3 style="margin:0 0 8px">تاريخ انتهاء الدفعة</h3>'
   +'<div style="background:#eef1fb;border-radius:12px;padding:8px;text-align:center;margin-bottom:8px;font-weight:800;font-size:16px" dir="ltr">'+p.d+' / '+pad(p.m)+' / '+p.y+'</div>'
   +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">'
   +'<button type="button" data-py="-1" style="width:44px;padding:7px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">−</button>'
   +'<b style="flex:1;text-align:center;font-size:18px" dir="ltr">'+p.y+'</b>'
   +'<button type="button" data-py="1" style="width:44px;padding:7px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">+</button></div>'
   +'<div style="text-align:center">'+ms+'</div>'
   +'<div style="margin-top:8px;text-align:center;max-height:150px;overflow:auto">'+days+'</div>'
   +'<button type="button" data-pok="1" style="width:100%;margin-top:12px;padding:11px;border-radius:14px;border:0;background:#1e2380;color:#fff;font:inherit;font-weight:700;cursor:pointer">تم</button>'
   +'<div style="display:flex;gap:8px;margin-top:8px"><button type="button" data-pclr="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">بدون تاريخ</button>'
   +'<button type="button" data-px="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">إلغاء</button></div></div>';
 }
 render();
 o.addEventListener('click',function(ev){
  var t=ev.target;if(t===o){closePick();return}
  var a=t.getAttribute&&t.getAttribute('data-pm');
  if(a){E.pick.m=+a;render();return}
  var dy=t.getAttribute&&t.getAttribute('data-py');
  if(dy){E.pick.y=E.pick.y+Number(dy);render();return}
  var dd=t.getAttribute&&t.getAttribute('data-pd');
  if(dd){E.pick.d=+dd;render();return}
  if(t.getAttribute&&t.getAttribute('data-pok')){
   var pp=E.pick,it2=W.X.nb.items[pp.i];
   if(it2)it2.exp=pp.y+'-'+pad(pp.m)+'-'+pad(pp.d);
   closePick();redrawLine(pp.i);return;
  }
  if(t.getAttribute&&t.getAttribute('data-pclr')){
   var pc=E.pick,it3=W.X.nb.items[pc.i];if(it3)it3.exp='';closePick();redrawLine(pc.i);return;
  }
  if(t.getAttribute&&t.getAttribute('data-px')){closePick();return}
 },true);
}
D.addEventListener('click',function(ev){
 var t=ev.target;
 if(!t||!t.getAttribute)return;
 var dk=t.getAttribute('data-exp-del');
 if(dk){
  ev.preventDefault();ev.stopPropagation();
  var idx=+t.getAttribute('data-i');
  var arr=(dk==='nb')?W.X.nb.items:W.X.nv.items;
  if(arr){arr.splice(idx,1)}
  rd();return;
 }
 var i=t.getAttribute('data-exp-pick');
 if(i!==null){ev.preventDefault();ev.stopPropagation();openPick(+i);}
},true);
D.addEventListener('change',function(e){
 var el=e.target;if(!el||!el.getAttribute||el.getAttribute('data-ex')===null)return;
 var i=+el.getAttribute('data-ex');var it=(W.X&&W.X.nb&&W.X.nb.items||[])[i];if(!it)return;
 var v=String(el.value||'').trim();
 if(!v){it.exp='';el.value='';return}
 var p=parseExp(v);
 if(!p){tok('اكتب التاريخ كده: 05/02/2027');el.value=fmtExp(it.exp);return}
 it.exp=p;el.value=fmtExp(p);
},true);

/* ---------- 3) post_purchase carries exp ---------- */
var _rpc=W.rpc;
if(typeof _rpc==='function'){
 W.rpc=function(name,args){
  try{
   if(name==='post_purchase'&&args&&Array.isArray(args.items)&&W.X&&W.X.nb&&Array.isArray(W.X.nb.items)){
    var src=W.X.nb.items;
    for(var i=0;i<args.items.length;i++){
     if(args.items[i]&&src[i]&&src[i].exp!==undefined&&args.items[i].exp===undefined)args.items[i].exp=String(src[i].exp||'');
    }
   }
  }catch(e){}
  return _rpc.apply(this,arguments);
 };
}

/* ---------- 4) item form: reminder days + visibility ---------- */
function itemFields(){
 try{
  if(!W.ST||W.ST.tab!=='prod'||!W.ST.edit)return;
  var e=D.getElementById('e_exp');if(!e||D.getElementById('e_lead'))return;
  var p=W.ST.edit||{};
  var lead=(p.exp_lead_days===0||p.exp_lead_days)?p.exp_lead_days:20;
  var trk=(p.exp_track===false)?'':'checked';
  var lbl=e.previousElementSibling;
  if(lbl&&/تاريخ الصلاحية/.test(lbl.textContent||''))lbl.style.display='none';
  try{e.type='hidden'}catch(x){}
  var box=D.createElement('div');
  box.innerHTML='<label class="lbl">مدة التذكير قبل الانتهاء (أيام)</label>'
   +'<input id="e_lead" inputmode="numeric" value="'+esc(String(lead))+'">'
   +'<label class="lbl" style="display:flex;align-items:center;gap:8px;margin-top:8px"><input type="checkbox" id="e_track" style="width:auto" '+trk+'> يظهر في سجل الصلاحية</label>';
  e.parentNode.insertBefore(box,e.nextSibling);
 }catch(x){}
}
var _saveprod=W.A&&W.A.saveprod;
if(_saveprod)W.A.saveprod=function(){
 var st=W.ST||{},ed=st.edit||{},pid=ed.id;
 var le=parseInt((D.getElementById('e_lead')||{}).value,10);
 var tb=D.getElementById('e_track');
 var r=_saveprod.apply(this,arguments);
 try{
  if(pid&&isFinite(le)&&le>=0&&typeof W.api==='function'){
   Promise.resolve(r).then(function(){
    return W.api('/rest/v1/products?id=eq.'+pid,{method:'PATCH',body:{exp_lead_days:le,exp_track:tb?!!tb.checked:true}});
   }).catch(function(){});
  }
 }catch(x){}
 return r;
};

/* ---------- 5) report ---------- */
function rangeOf(){
 var d=new Date(),y=d.getFullYear(),m=d.getMonth();
 if(E.rng==='nm'){return [ds(new Date(y,m+1,1)),ds(new Date(y,m+2,0))]}
 if(E.rng==='y'){return [y+'-01-01',y+'-12-31']}
 if(E.rng==='c'){return [E.from||'',E.to||'']}
 return [ds(new Date(y,m,1)),ds(new Date(y,m+1,0))]
}
function expLoad(){
 if(E.busy&&(Date.now()-(E.t0||0))<12000)return;
 E.busy=true;E.t0=Date.now();E.err='';
 var q='/rest/v1/product_batches?select=id,product_id,warehouse_id,expiry,qty,buy_id&qty=gt.0&order=expiry.asc.nullslast&limit=5000';
 /* never call api() outside the promise chain: if it throws (or does not exist yet)
    the old code left E.busy=true for good and the table sat on «جاري التحميل…» forever */
 Promise.resolve()
 .then(function(){
  if(typeof W.api!=='function')throw new Error('api not ready');
  return Promise.race([
   Promise.resolve(W.api(q)),
   new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'))},15000)})
  ]);
 })
 .then(function(r){E.rows=r||[];E.loaded=true;E.busy=false;rd()})
 .catch(function(e){
  E.busy=false;E.loaded=true;
  var m=String(e&&e.message||e);
  if(m==='api not ready'){E.busy=false;setTimeout(function(){try{expLoad()}catch(x){}},500);return}
  E.err='تعذر تحميل سجل الصلاحية: '+m;rd();
 });
}
function reportHtml(){
 var r=rangeOf(),f=r[0],t=r[1];
 var all=E.rows||[],rows=[],nodate=[];
 all.forEach(function(x){
  var p=prodOf(x.product_id)||{};
  if(p.exp_track===false)return;
  if(!x.expiry){nodate.push(x);return}
  var e=String(x.expiry).slice(0,10);
  if(f&&e<f)return;
  if(t&&e>t)return;
  rows.push(x);
 });
 var totQty=0,soon=0,past=0;
 rows.forEach(function(x){
  totQty+=Number(x.qty||0);
  var dl=daysTo(x.expiry);var p=prodOf(x.product_id)||{};var lead=(p.exp_lead_days==null?20:Number(p.exp_lead_days));
  if(dl===null)return;
  if(dl<0)past++;else if(dl<=lead)soon++;
 });
 var chips=[['m','الشهر ده'],['nm','الشهر الجاي'],['y','السنة'],['c','فترة من-لـ']].map(function(c){
  return '<button class="chip '+(E.rng===c[0]?'on':'')+'" data-exrng="'+c[0]+'">'+c[1]+'</button>';
 }).join('');
 var o=[];
 o.push('<div class="page"><div class="row"><h2 class="sp" style="margin:0">سجل الصلاحية</h2><button class="pill" data-exreload="1" style="background:#1e2380;border:0">تحديث</button></div>');
 o.push('<div class="chips" style="padding:0 0 8px">'+chips+'</div>');
 if(E.rng==='c'){
  o.push('<div class="box"><div class="row" style="gap:8px"><div class="sp"><div class="mut" style="font-size:11px">من</div><input type="date" value="'+esc(E.from)+'" data-exf="from"></div><div class="sp"><div class="mut" style="font-size:11px">إلى</div><input type="date" value="'+esc(E.to)+'" data-exf="to"></div></div></div>');
 }
 if(E.err)o.push('<div class="err">'+esc(E.err)+'</div>');
 o.push('<div class="box"><div class="row"><span class="sp">دفعات في المدى</span><b>'+nf(rows.length)+'</b></div>'
  +'<div class="row"><span class="sp">إجمالي الكمية الباقية</span><b>'+nf(Math.round(totQty*1000)/1000)+'</b></div>'
  +'<div class="row"><span class="sp">داخل مدة التذكير</span><b style="color:#b45309">'+nf(soon)+'</b></div>'
  +'<div class="row"><span class="sp">منتهي</span><b style="color:#b91c1c">'+nf(past)+'</b></div></div>');
 if(!E.loaded)o.push('<div class="empty">جاري التحميل…</div>');
 o.push('<div class="box" style="padding:9px 12px"><div class="row mut" style="font-size:12px"><span class="sp" style="text-align:right">الصنف</span><span style="width:90px;text-align:center">الباقي</span><span style="width:80px;text-align:center">الانتهاء</span><span style="width:76px;text-align:center">الأيام</span></div></div>');
 if(E.loaded&&!rows.length)o.push('<div class="empty">مفيش دفعات في المدى ده</div>');
 rows.forEach(function(x){
  var p=prodOf(x.product_id)||{name:'صنف #'+x.product_id};
  var dl=daysTo(x.expiry);
  var lead=(p.exp_lead_days==null?20:Number(p.exp_lead_days));
  var col=dl<0?'#b91c1c':(dl<=lead?'#b45309':'#1e2380');
  var dtxt=dl<0?('متأخر '+nf(-dl)):nf(dl)+' يوم';
  o.push('<div class="box" style="padding:9px 12px"><div class="row" style="font-size:13px;gap:6px">'
   +'<span class="sp" style="text-align:right;font-weight:700">'+esc(p.name)+'</span>'
   +'<span style="width:90px;text-align:center">'+esc(qtyTxt(p,x.qty))+'</span>'
   +'<span style="width:80px;text-align:center" dir="ltr">'+esc(fmtExp(x.expiry))+'</span>'
   +'<span style="width:76px;text-align:center;color:'+col+';font-weight:700">'+esc(dtxt)+'</span></div></div>');
 });
 if(nodate.length){
  o.push('<div class="box" style="margin-top:10px"><b>بدون تاريخ صلاحية</b><div class="mut" style="font-size:12px;margin-top:4px">'+nf(nodate.length)+' دفعة — بتتخصم أخيراً بعد كل الدفعات اللي ليها تاريخ</div>');
  nodate.slice(0,60).forEach(function(x){
   var p=prodOf(x.product_id)||{name:'صنف #'+x.product_id};
   o.push('<div class="row mut" style="font-size:13px"><span class="sp" style="text-align:right">'+esc(p.name)+'</span><span style="width:90px;text-align:center">'+esc(qtyTxt(p,x.qty))+'</span><span style="width:80px;text-align:center">غير محدد</span><span style="width:76px"></span></div>');
  });
  o.push('</div>');
 }
 o.push('</div>');
 return o.join('');
}
function injectReport(){
 try{
  if(!(W.RR&&W.RR.sub==='exp'))return;
  if(!(W.ST&&W.ST.tab==='rpt'))return;
  var host=D.querySelector('#app')||D.body;
  var pg=host.querySelector('.page');
  if(!pg)return;
  var html=reportHtml();
  /* re-render whenever the view's own html changed (loading -> rows, range switch, reload);
     the old guard skipped every later render, so the table stayed on «جاري التحميل…» */
  if(injectReport.sig===html&&pg.getAttribute('data-exprep')==='1')return;
  var w=D.createElement('div');w.innerHTML=html;
  var newPage=w.firstChild;
  newPage.setAttribute('data-exprep','1');
  injectReport.sig=html;
  pg.parentNode.replaceChild(newPage,pg);
 }catch(e){}
}
D.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.getAttribute)return;
 var g=t.getAttribute('data-exrng');
 if(g){ev.preventDefault();E.rng=g;if(g==='c'){var r=rangeOf();if(!E.from)E.from=r[0];if(!E.to)E.to=ds(new Date())}rd();return}
 if(t.getAttribute('data-exreload')){ev.preventDefault();E.loaded=false;E.rows=null;expLoad();rd();return}
},true);
D.addEventListener('change',function(e){
 var el=e.target;if(!el||!el.getAttribute)return;
 var k=el.getAttribute('data-exf');if(!k)return;
 if(k==='from')E.from=String(el.value||'');else E.to=String(el.value||'');
 rd();
},true);
(function(){
 var done=false;
 function wrapIt(){
  if(done)return true;
  var MK=W.__MK;
  if(!MK||typeof MK.rrHead!=='function')return false;
  done=true;
  var _rrHead=MK.rrHead;
  MK.rrHead=function(){
  var h=_rrHead.apply(this,arguments);
  var chip='<button class="chip '+(W.RR&&W.RR.sub==='exp'?'on':'')+'" data-exsub="1">سجل الصلاحية</button>';
  var i=h.indexOf('</div>');
  if(i<0)return h+chip;
  return h.slice(0,i)+chip+h.slice(i);
  };
  return true;
 }
 if(wrapIt())return;
 var tries=0;
 var iv=setInterval(function(){ if(wrapIt()||++tries>600)clearInterval(iv); },300);
})();
function injectExpChip(){
 try{
  if(!W.RR)return;
  if(!(W.ST&&W.ST.tab==='rpt'))return;
  var wrap=null;
  var cands=D.querySelectorAll('.page .chips');
  for(var ci=0;ci<cands.length;ci++){ if(cands[ci].querySelector('[data-rsub],[data-rrsub]')||cands[ci].children.length>2){wrap=cands[ci];break} }
  if(!wrap)return;
  if(wrap.querySelector('[data-exsub]'))return;
  var b=D.createElement('button');
  b.className='chip'+(W.RR&&W.RR.sub==='exp'?' on':'');
  b.setAttribute('data-exsub','1');
  b.textContent='سجل الصلاحية';
  wrap.appendChild(b);
 }catch(e){}
}
D.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.getAttribute)return;
 if(!t.getAttribute('data-exsub'))return;
 ev.preventDefault();
 W.RR.sub='exp';
 if(!E.loaded)expLoad();
 rd();
},true);

setInterval(function(){
 try{
  if(!W.RR||W.RR.sub!=='exp')return;
  if(E.loaded&&E.rows)return;
  if(E.busy&&(Date.now()-(E.t0||0))<12000)return;
  expLoad();
 }catch(e){}
},2000);

/* ---------- 6) hook render ---------- */
var moBusy=false;
function pump(){try{patchBuyLines()}catch(e){};try{itemFields()}catch(e){};try{injectReport()}catch(e){};try{injectExpChip()}catch(e){}}
try{
 var mo=new MutationObserver(function(){
  if(moBusy)return;moBusy=true;
  setTimeout(function(){moBusy=false;pump()},50);
 });
 mo.observe(document.body,{childList:true,subtree:true});
}catch(e){}
var _render=W.render;
if(typeof _render==='function'){
 W.render=function(){
  var se=document.scrollingElement||document.documentElement;
  var sy=se?se.scrollTop:0;
  var r=_render.apply(this,arguments);
  try{if(se)se.scrollTop=sy}catch(e){}
  try{patchBuyLines()}catch(e){}
  try{itemFields()}catch(e){}
  try{injectReport()}catch(e){}
  return r;
 };
}
setTimeout(function(){try{patchBuyLines()}catch(e){};try{itemFields()}catch(e){}},1200);

}

function boot(){
 var n=0;
 var iv=setInterval(function(){
  n++;
  try{
   if(W.render&&W.A&&W.rpc&&W.RR){clearInterval(iv);install()}
  }catch(e){}
  if(n>150)clearInterval(iv);
 },200);
}
if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',boot)}else{boot()}
})();

/* ================= Orvix 1 — phone invoice lines (dense) =================
   One tight line per item: name, unit buttons, quantity, price, total.
   Purchases add a thin second line: expiry and sale price, no labels.
   Sales stay five columns. Uses the app's own handlers (data-ch, xu, xrm, data-ex).
   ========================================================================= */
(function () {
  if (window.__INVLINES && window.__INVL_V) return;
  window.__INVLINES = 1;
  window.__INVL_V = 'v17-css-only-safe';
  var D = document, W = window;

  var st = D.createElement('style');
  st.id = 'invlines-css';
  st.textContent = [
    '.mkwin .mkitems{padding:4px 6px 6px!important;min-height:34vh!important;overflow-y:auto!important;overflow-x:hidden!important}',
    '.page.mkwin{overflow-y:auto!important}',
    '.invl-row{border:1px solid #e6e9f7;border-radius:9px;padding:4px 6px;margin:2px 0;background:#fff;box-sizing:border-box;width:100%;max-width:100%;overflow:hidden}',
    '.invl-l1{display:flex;align-items:center;gap:4px;min-width:0;overflow:hidden;flex-wrap:nowrap}',
    '.invl-name{flex:1 1 auto;min-width:0;font-weight:700;font-size:13px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.invl-l1 .seg{display:flex;gap:3px;margin:0;flex:0 1 auto;min-width:0;overflow:hidden}',
    '.invl-l1 .seg button{min-height:30px;padding:0 5px;font-size:11.5px;border-radius:8px}',
    '.invl-l1 input{width:38px;min-width:0;text-align:center;font-size:12.5px;padding:5px 1px;border-radius:8px;border:1px solid #dfe3f2;min-height:30px}',
    '.invl-l1 input[data-ch$=":price"]{width:56px}',
    '.invl-tot{font-weight:800;font-size:12px;white-space:nowrap;min-width:44px;text-align:left}',
    '.invl-del{border:0;border-radius:8px;background:#fde1df;color:#a12622;font-weight:700;padding:5px 5px;font-size:12px;min-height:30px;line-height:1}',
    '.invl-l2{display:flex;align-items:center;gap:4px;margin-top:2px;min-width:0}',
    '.invl-cal{flex:0 0 auto;border:0;background:#eceef8;border-radius:7px;min-height:24px;padding:0 6px;font-size:11px}',
    '.invl-l2 input{width:56px;text-align:center;font-size:11px;padding:2px;border-radius:7px;border:1px solid #e6e9f7;min-height:24px;color:#555;background:#fbfbfe}',
    /* ---- header compaction: title tight, buttons beside it, controls in two tight rows ---- */
    '.page.mkwin .mkwinhead{height:auto!important;min-height:0!important;padding:2px 8px!important;margin:0!important;border-bottom:1px solid #e6e9f7!important;align-items:center!important}',
    '.page.mkwin .mkwinhead .mkwintitle{font-size:15px!important;margin:0!important;padding:0!important;line-height:1.15!important}',
    '.page.mkwin .mkwinhead .mkbtn{width:30px!important;height:30px!important;min-height:30px!important;line-height:1!important;padding:0!important}',
    '.page.mkwin .mkmeta{display:flex!important;flex-wrap:wrap!important;gap:4px!important;height:auto!important;max-height:none!important;padding:4px 6px!important;overflow:visible!important;align-items:center!important}',
    '.page.mkwin .mkmeta>.mkcust{flex:1 1 46%!important;min-width:0!important;height:auto!important}',
    '.page.mkwin .mkmeta>.mkwh{flex:1 1 46%!important;min-width:0!important;height:auto!important}',
    '.page.mkwin .mkmeta>.mkdt{flex:1 1 46%!important;min-width:0!important;height:auto!important}',
    '.page.mkwin .mkmeta>.mkdt .mkdtv{font-size:11px!important;line-height:1.1!important}',
    '.page.mkwin .mkmeta>.mktot,.page.mkwin .mkmeta>.mklv{display:none!important}',
    '.page.mkwin .mkmeta>.mkpay{flex:1 1 100%!important;height:auto!important}',
    '.page.mkwin .mkmeta>.mkpay>*{min-height:34px!important;height:34px!important;line-height:34px!important}',
    '.page.mkwin .box.mkentry{padding:2px 4px!important;margin:2px 0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;min-height:0!important;height:auto!important}',
    '.page.mkwin .box.mkentry>.lbl{display:none!important}',
    '.page.mkwin .box.mkentry>input{height:36px!important;min-height:36px!important;border-radius:8px!important;font-size:14px!important}',
    '.page.mkwin .box.mkentry>.row{margin-top:2px!important;gap:4px!important}',
    '.page.mkwin .box.mkentry>.row>.btn{min-height:28px!important;height:28px!important;line-height:28px!important;font-size:12px!important;padding:0 10px!important}',
    '.page.mkwin .mkitems{flex:1 1 auto!important}',
    '.page.mkwin .mkwinfoot{position:sticky!important;bottom:0!important;z-index:5!important}',

    '@media (max-width:520px){',
    ' [data-invl-hd]{display:none!important}',
    ' .page.mkwin{display:flex!important;flex-direction:column!important;max-height:calc(100vh - 10px)!important}',
    ' .invl-l1{gap:3px}',
    ' .invl-l1 .seg button{min-height:30px;padding:0 4px;font-size:11px}',
    ' .invl-l1 input{width:34px;font-size:12px;padding:4px 1px}',
    ' .invl-l1 input[data-ch$=":price"]{width:48px}',
    ' .invl-tot{min-width:36px;font-size:11px}',
    ' .invl-del{padding:5px 4px;min-height:30px}',
    ' .invl-name{font-size:12px}',
    ' .box.mkentry{overflow:visible!important}',
    ' .box.mkentry>.row{overflow:visible!important}',
    '}'
  ].join('\n');
  (D.head || D.documentElement).appendChild(st);

  function esc(x) { try { return W.esc ? W.esc(x) : String(x == null ? '' : x); } catch (e) { return String(x == null ? '' : x); } }
  function num(x) { try { return W.n ? W.n(x) : String(x); } catch (e) { return String(x); } }
  function X() { return W.X || {}; }
  function fmtExp(v) {
    try { if (W.fmtExp) return W.fmtExp(v); } catch (e) {}
    if (!v) return '';
    var s = String(v).slice(0, 7).split('-');
    return s.length > 1 ? (s[1] + '/' + s[0]) : '';
  }

  function row(l, i, kind) {
    var chips = '';
    try { chips = (typeof W.unitsChips95 === 'function') ? W.unitsChips95(l, kind, i) : ''; } catch (e) {}
    var total = (Number(l.q) || 0) * (Number(l.price) || 0);
    var h = '<div class="invl-row" data-invl="1" data-i="' + i + '">' +
      '<div class="invl-l1">' +
      '<b class="invl-name">' + esc(l.name) + '</b>' +
      '<div class="seg">' + chips + '</div>' +
      '<input inputmode="numeric" data-ch="' + kind + ':' + i + ':q" value="' + (l.q == null ? '' : l.q) + '">' +
      '<input inputmode="decimal" data-ch="' + kind + ':' + i + ':price" value="' + (l.price == null ? '' : l.price) + '">' +
      '<b class="invl-tot">' + num(total) + '</b>' +
      '<button type="button" class="invl-del" data-a="xrm" data-k="' + kind + '" data-i="' + i + '">✕</button>' +
      '</div>';
    if (kind === 'nb') {
      h += '<div class="invl-l2">' +
        '<input data-ex="' + i + '" value="' + esc(fmtExp(l.exp)) + '" placeholder="شهر/سنة" inputmode="numeric" dir="ltr">' +
        '<button type="button" class="invl-cal" data-exp-pick="' + i + '">📅</button>' +
        '<input inputmode="decimal" data-ch="nb:' + i + ':sp" value="' + (l.sp == null ? '' : l.sp) + '" placeholder="سعر البيع">' +
        '</div>';
    }
    return h + '</div>';
  }


  function imp(el, prop, val) { try { el.style.setProperty(prop, val, 'important'); } catch (e) {} }
  /* the app pins the invoice header with !important rules, so set it inline */
  function compactHeader(win) {
    try {
      var head = win.querySelector('.mkwinhead');
      if (head) {
        imp(head, 'height', 'auto'); imp(head, 'min-height', '0'); imp(head, 'padding', '2px 8px');
        imp(head, 'border-bottom', '1px solid #e6e9f7'); imp(head, 'align-items', 'center');
        var t = head.querySelector('.mkwintitle'); if (t) { imp(t, 'font-size', '15px'); imp(t, 'margin', '0'); imp(t, 'line-height', '1.15'); }
        [].slice.call(head.querySelectorAll('.mkbtn')).forEach(function (b) { imp(b, 'width', '30px'); imp(b, 'height', '30px'); imp(b, 'min-height', '30px'); imp(b, 'padding', '0'); });
      }
      var sb = win.querySelector('.mksavebar');
      if (sb) { imp(sb, 'padding', '3px 6px'); imp(sb, 'margin', '0'); imp(sb, 'min-height', '0'); imp(sb, 'height', 'auto'); imp(sb, 'gap', '4px'); }
      var meta = win.querySelector('.mkmeta');
      var wide = win.getBoundingClientRect().width > 520;
      if (meta && wide) {
        var PROPS = ['flex', 'flex-basis', 'flex-grow', 'flex-shrink', 'width', 'max-width', 'min-width', 'grid-area', 'grid-column', 'grid-row', 'grid-template-columns', 'grid-template-areas', 'gap', 'padding', 'height', 'max-height', 'min-height', 'display', 'overflow', 'white-space', 'text-overflow', 'font-size', 'line-height', 'box-sizing', 'border-bottom', 'align-items', 'position', 'bottom', 'z-index'];
        [meta].concat([].slice.call(meta.querySelectorAll('*'))).forEach(function (e) {
          if (!e.style) return;
          for (var pi = 0; pi < PROPS.length; pi++) e.style.removeProperty(PROPS[pi]);
        });
      }
      if (meta && !wide) {
        imp(meta, 'display', 'flex'); imp(meta, 'flex-direction', 'column'); imp(meta, 'flex-wrap', 'nowrap');
        imp(meta, 'grid-template-columns', 'none'); imp(meta, 'grid-template-areas', 'none');
        imp(meta, 'gap', '4px'); imp(meta, 'padding', '3px 6px'); imp(meta, 'height', 'auto');
        imp(meta, 'max-height', 'none'); imp(meta, 'overflow', 'visible'); imp(meta, 'align-items', 'stretch');
        [].slice.call(meta.children).forEach(function (c) { imp(c, 'min-width', '0'); imp(c, 'max-width', '100%'); });
        var l1 = meta.querySelector('.mkrow1'), l3 = meta.querySelector('.mkrow3');
        if (!l1) { l1 = D.createElement('div'); l1.className = 'mkrow1'; meta.insertBefore(l1, meta.firstChild); }
        if (!l3) { l3 = D.createElement('div'); l3.className = 'mkrow3'; meta.appendChild(l3); }
        imp(l1, 'display', 'flex'); imp(l1, 'gap', '6px'); imp(l1, 'align-items', 'center');
        imp(l1, 'width', '100%'); imp(l1, 'flex-wrap', 'nowrap'); imp(l1, 'order', '1');
        imp(l3, 'display', 'flex'); imp(l3, 'gap', '6px'); imp(l3, 'align-items', 'stretch');
        imp(l3, 'width', '100%'); imp(l3, 'flex-wrap', 'nowrap'); imp(l3, 'order', '3');
        var put = function (row, el, flex) {
          if (!el) return;
          if (el.parentNode !== row) row.appendChild(el);
          imp(el, 'display', 'flex'); imp(el, 'flex', flex); imp(el, 'min-width', '0'); imp(el, 'width', 'auto');
          imp(el, 'grid-column', 'auto'); imp(el, 'grid-row', 'auto'); imp(el, 'height', 'auto'); imp(el, 'max-height', 'none');
        };
        var cust = meta.querySelector('.mkcust'), tot = meta.querySelector('.mktot'),
            lv = meta.querySelector('.mklv'), pay = meta.querySelector('.mkpay');
        put(l1, cust, '1 1 auto');
        if (cust) { imp(cust, 'align-items', 'center'); imp(cust, 'gap', '6px'); }
        put(l3, tot, '1 1 0'); put(l3, lv, '1 1 0'); put(l3, pay, '1 1 0');
        [tot, lv, pay].forEach(function (el) { if (!el) return; imp(el, 'color', '#0a0c26'); [].slice.call(el.querySelectorAll('*')).forEach(function (c) { imp(c, 'color', '#0a0c26'); }); });
        if (cust) { var pb = cust.querySelector('.mkncbtn'); if (pb) { imp(pb, 'display', 'block'); imp(pb, 'visibility', 'visible'); } }
        [tot, lv, pay].forEach(function (el) {
          if (!el) return;
          imp(el, 'display', 'flex'); imp(el, 'align-items', 'center'); imp(el, 'justify-content', 'center');
          imp(el, 'border', '1px solid #e3e7f3'); imp(el, 'border-radius', '10px'); imp(el, 'background', '#fff');
          imp(el, 'min-height', '34px'); imp(el, 'padding', '2px 4px'); imp(el, 'overflow', 'hidden');
          imp(el, 'box-shadow', 'none'); imp(el, 'position', 'static');
        });
        [tot, lv, pay].forEach(function (el) {
          if (!el) return;
          [].slice.call(el.querySelectorAll('*')).forEach(function (c) { imp(c, 'font-size', '11px'); imp(c, 'white-space', 'nowrap'); });
          [].slice.call(el.querySelectorAll('button,.pill')).forEach(function (b) { imp(b, 'flex', '1 1 0'); imp(b, 'min-width', '0'); imp(b, 'padding', '0 2px'); imp(b, 'height', '30px'); imp(b, 'min-height', '0'); });
        });
var dtv = meta.querySelector('.mkdtv');
        if (dtv) {
          imp(dtv, 'font-size', '11px'); imp(dtv, 'line-height', '1.1');
          imp(dtv, 'white-space', 'nowrap'); imp(dtv, 'overflow', 'hidden'); imp(dtv, 'text-overflow', 'ellipsis');
          if (win.getBoundingClientRect().width <= 520) {
            [].slice.call(meta.querySelectorAll('.mkdt > span')).forEach(function (sp) { if (!sp.classList.contains('mkdtv')) imp(sp, 'display', 'none'); });
            imp(dtv, 'display', 'inline');
            var dtCell = dtv.parentNode; if (dtCell) { imp(dtCell, 'padding', '2px 4px'); }
            var dtIn = meta.querySelector('#mkdate');
            var raw = dtIn && dtIn.value ? String(dtIn.value) : '';
            var mm = raw.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
            if (!mm) {
              var tm = (dtv.textContent || '').match(/(\d{1,2})\s+(\S+)\s+(\d{4})\s*[•\u2022]?\s*(\d{2}):(\d{2})/);
              var MN = { 'يناير': '01', 'فبراير': '02', 'مارس': '03', 'أبريل': '04', 'ابريل': '04', 'مايو': '05', 'يونيو': '06', 'يوليو': '07', 'أغسطس': '08', 'اغسطس': '08', 'سبتمبر': '09', 'أكتوبر': '10', 'اكتوبر': '10', 'نوفمبر': '11', 'ديسمبر': '12' };
              if (tm && MN[tm[2]]) mm = [0, tm[3], MN[tm[2]], tm[1], tm[4], tm[5]];
            }
            if (mm) {
              var short = mm[3] + '/' + mm[2] + ' ' + mm[4] + ':' + mm[5];
              if ((dtv.textContent || '').trim() !== short) dtv.textContent = short;
              imp(dtv, 'font-size', '10px');
            }
          }
        }
        /* put the date in the same row as the warehouse, whatever grid areas the app assigns */
        try {
          var row2 = meta.querySelector('.mkrow2');
          var whEl = meta.querySelector('.mkwh'), dtEl = meta.querySelector('.mkdt');
          if (whEl && dtEl) {
            if (!row2) {
              row2 = D.createElement('div');
              row2.className = 'mkrow2';
              imp(row2, 'display', 'flex'); imp(row2, 'gap', '4px'); imp(row2, 'align-items', 'center');
              imp(row2, 'grid-column', '1 / -1'); imp(row2, 'grid-row', 'auto'); imp(row2, 'width', '100%'); imp(row2, 'flex-wrap', 'nowrap');
              whEl.parentNode.insertBefore(row2, whEl);
            }
            if (whEl.parentNode !== row2) row2.appendChild(whEl);
            if (dtEl.parentNode !== row2) row2.appendChild(dtEl);
            imp(whEl, 'flex', '1 1 auto'); imp(whEl, 'width', 'auto'); imp(whEl, 'min-width', '0');
            imp(dtEl, 'flex', '0 0 104px'); imp(dtEl, 'width', '104px'); imp(dtEl, 'min-width', '0');
          }
        } catch (e) {}
      }
      var en = win.querySelector('.box.mkentry');
      if (en) {
        imp(en, 'padding', '2px 4px'); imp(en, 'margin', '2px 0'); imp(en, 'border', '0');
        imp(en, 'border-radius', '0'); imp(en, 'box-shadow', 'none'); imp(en, 'background', 'transparent');
        imp(en, 'min-height', '0'); imp(en, 'height', 'auto');
        var lbl = en.querySelector('.lbl'); if (lbl) imp(lbl, 'display', 'none');
        var ip = en.querySelector('input'); if (ip) { imp(ip, 'height', '36px'); imp(ip, 'min-height', '36px'); imp(ip, 'border-radius', '8px'); }
        var rw = en.querySelector('.row'); if (rw) { imp(rw, 'margin-top', '2px'); imp(rw, 'gap', '4px'); }
      }
      var foot = win.querySelector('.mkwinfoot');
      if (foot) { imp(foot, 'position', 'sticky'); imp(foot, 'bottom', '0'); imp(foot, 'z-index', '5'); }
    } catch (e) {}
  }



  /* keyboard order in the add panel: unit -> quantity -> price -> record.
     The app moves Enter from the unit strip to #bp_qty62, which is hidden, and it
     records the line straight from the quantity field. Listen on window capture
     (before the app's document handler) so the caret walks the real fields. */
  function wireKeys() {
    if (wireKeys.done) return;
    wireKeys.done = true;
    /* Enter in a quantity field must not submit the form and record straight away:
       block the implicit submit so the caret can reach the price field first. */
    W.addEventListener('submit', function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest || !t.closest('.page.mkwin')) return;
        if (D.querySelector('[data-puqwrap^="bp:"]') && D.activeElement && D.activeElement.closest && D.activeElement.closest('[data-puqwrap^="bp:"]')) {
          e.preventDefault(); e.stopImmediatePropagation();
          var pr = D.querySelector('#bp_price62');
          if (pr) { pr.focus(); try { pr.select(); } catch (x) {} }
        }
      } catch (x) {}
    }, true);
    W.addEventListener('keydown', function (e) {
      try {
        if (e.key !== 'Enter') return;
        var t = e.target;
        if (!t || !t.closest || !t.closest('.page.mkwin')) return;
        if (t.closest('#bp_unit62')) {
          e.preventDefault(); e.stopImmediatePropagation();
          var q = D.querySelector('[data-puqwrap^="bp:"] input');
          if (q) { q.focus(); try { q.select(); } catch (x) {} }
          return;
        }
        if (t.closest('[data-puqwrap^="bp:"]')) {
          e.preventDefault(); e.stopImmediatePropagation();
          var pr = D.querySelector('#bp_price62');
          if (pr) { pr.focus(); try { pr.select(); } catch (x) {} }
          return;
        }
      } catch (x) {}
    }, true);
  }

  /* the add-item panel: keep every control inside the viewport and the add row visible */
  function fixPanel() {
    try {
      var u = D.querySelector('#bp_unit62');
      if (!u) return;
      var panel = u.closest('.box') || u.parentNode;
      imp(panel, 'width', '100%'); imp(panel, 'max-width', '100%');
      imp(panel, 'box-sizing', 'border-box'); imp(panel, 'overflow', 'visible'); imp(panel, 'height', 'auto');
      imp(panel, 'max-height', 'none');
      [].slice.call(panel.querySelectorAll('.row')).forEach(function (r) {
        imp(r, 'flex-wrap', 'wrap'); imp(r, 'gap', '6px'); imp(r, 'min-width', '0');
      });
      [].slice.call(panel.querySelectorAll('.sp')).forEach(function (sp) {
        imp(sp, 'flex', '1 1 46%'); imp(sp, 'min-width', '0'); imp(sp, 'max-width', '100%');
      });
      [].slice.call(panel.querySelectorAll('input,select,button')).forEach(function (el) {
        imp(el, 'max-width', '100%'); imp(el, 'box-sizing', 'border-box');
      });
      imp(u, 'border', '0'); imp(u, 'display', 'flex'); imp(u, 'flex-wrap', 'wrap'); imp(u, 'gap', '6px');
      var vw = W.innerWidth;
      [].slice.call(panel.querySelectorAll('*')).forEach(function (el) {
        var b = el.getBoundingClientRect();
        if (b.width && (b.left < 0 || b.right > vw)) {
          imp(el, 'max-width', '100%'); imp(el, 'min-width', '0'); imp(el, 'flex-wrap', 'wrap');
        }
      });
      var n = panel.parentNode;
      while (n && n !== D.body) {
        var cs = getComputedStyle(n);
        if (cs.overflowY === 'hidden' || cs.overflowY === 'auto' || cs.overflowX === 'hidden') {
          imp(n, 'overflow', 'visible'); imp(n, 'max-height', 'none');
        }
        n = n.parentNode;
      }
    } catch (e) {}
  }

  function ensure() {
    try {
      var win = D.querySelector('.page.mkwin');
      if (!win) return;
      var S = null; try { S = (typeof X === 'function') ? X() : null; } catch (e) { S = null; }
      var nb = S && S.nb, nv = S && S.nv;
      var nbN = (nb && nb.items && nb.items.length) || 0, nvN = (nv && nv.items && nv.items.length) || 0;
      var kind = nbN && !nvN ? 'nb' : nvN && !nbN ? 'nv'
        : (win.querySelector('#b_sup') || /مشتريات|شراء/.test(win.textContent || '')) ? 'nb' : 'nv';
      try { hookRender(); } catch (e) {}
      try { compactHeader(win); } catch (e) {}
      try { fixPanel(); } catch (e) {}
      try { wireKeys(); } catch (e) {}
      /* CSS-only containment: the app's own row is the only row. No dense copies. */
      return;
      var bag = kind === 'nb' ? nb : nv;
      if (!bag || !bag.items || !bag.items.length) return;
      /* when the app draws its own line rows (desktop), they win: never two rows for one item */
      var appOwn = 0, phone = win.getBoundingClientRect().width <= 520;
      var anyIn = win.querySelectorAll('input[data-ch]');
      for (var ai = 0; ai < anyIn.length; ai++) {
        var el = anyIn[ai];
        if (el.closest('[data-invl]') || el.getBoundingClientRect().height <= 0) continue;
        appOwn++;
        if (phone) {
          /* one row only on a phone: the app's own wide row steps aside */
          var holder = el.closest('.row') || el.parentNode;
          for (var up = 0; up < 4 && holder && holder !== win; up++) {
            if (holder.querySelectorAll('input[data-ch]').length > 0 && !holder.querySelector('[data-invl]')) {
              imp(holder, 'display', 'none');
              break;
            }
            holder = holder.parentNode;
          }
        }
      }
      var mineNow = win.querySelectorAll('[data-invl]').length;
      if (appOwn && win.getBoundingClientRect().width > 520) { if (mineNow) { [].slice.call(win.querySelectorAll('[data-invl]')).forEach(function (x) { x.remove(); }); } return; }
      var host = win.querySelector('.mkitems');
      if (!host) {
        host = D.createElement('div');
        host.className = 'mkitems';
        var before = win.querySelector('.mkmorebtn') || win.querySelector('.mkwinfoot');
        if (before && before.parentNode) before.parentNode.insertBefore(host, before);
        else win.appendChild(host);
      }
      try {
        host.style.setProperty('min-height', '34vh', 'important');
        host.style.setProperty('overflow-y', 'auto', 'important');
      } catch (e) {}
      try {
        var par = host.parentNode;
        [].slice.call(par.children).forEach(function (el) {
          if (el === host) return;
          var t = (el.textContent || '');
          if (t.indexOf('الصنف') > -1 && t.indexOf('الوحدة') > -1 && el.children.length < 14) {
            el.setAttribute('data-invl-hd', '1');
            if (win.getBoundingClientRect().width < 521) el.style.setProperty('display', 'none', 'important');
          }
        });
      } catch (e) {}
      var want = bag.items.map(function (l, i) { return row(l, i, kind); }).join('');
      if (host.getAttribute('data-invl-sig') !== want || !host.querySelector('[data-invl]')) {
        host.innerHTML = want;
        host.setAttribute('data-invl-sig', want);
      }
    } catch (e) {}
  }

  /* the app re-renders the window on its own schedule and drops the list container;
     draw our rows right after every render so the list is never blank */
  function hookRender() {
    try {
      if (hookRender.done || typeof W.render !== 'function') return;
      hookRender.done = true;
      var R = W.render;
      W.render = function () {
        var out = R.apply(this, arguments);
        try { ensure(); } catch (e) {}
        try { if (typeof loop === 'function') loop(); } catch (e) {}
        return out;
      };
    } catch (e) {}
  }

  D.addEventListener('click', function () { setTimeout(ensure, 60); }, true);
  /* one pass per render: the render hook above calls ensure() once, nothing on a timer */
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', ensure); else ensure();
  window.__INVLINES_API = { ensure: ensure };


  /* ---- CSS-only containment for the app's own line row + label row hide ---- */
  (function () {

  
  var D = document;
  function isPhone() { return window.innerWidth <= 520; }
  function rowsOf(win) {
    var out = [], all = win.querySelectorAll('div');
    for (var i = 0; i < all.length; i++) {
      var d = all[i];
      if (!d.querySelector('input[data-ch]')) continue;
      var st = d.getAttribute('style') || '';
      if (st.indexOf('grid-template-columns') < 0 && st.indexOf('display:flex') < 0) continue;
      if (d.children.length < 5) continue;
      out.push(d);
    }
    return out;
  }
  function apply(row) {
    var ch = [].slice.call(row.children), n = ch.length;
    if (n < 5) return;
    var s = row.style;
    if (s.getPropertyValue('display').indexOf('flex') < 0) {
      s.setProperty('display', 'flex', 'important');
      s.setProperty('flex-wrap', 'wrap', 'important');
      s.setProperty('grid-template-columns', 'none', 'important');
      s.setProperty('gap', '6px', 'important');
      s.setProperty('padding', '6px 8px', 'important');
      s.setProperty('align-items', 'center', 'important');
      s.setProperty('box-sizing', 'border-box', 'important');
      s.setProperty('width', '100%', 'important');
      s.setProperty('max-width', '100%', 'important');
      s.setProperty('min-width', '0', 'important');
      s.setProperty('overflow-x', 'hidden', 'important');
      s.setProperty('height', 'auto', 'important');
      s.setProperty('max-height', 'none', 'important');
    }
    var basis = [];
    basis[0] = '100%';
    basis[1] = '46%';
    for (var i = 2; i <= n - 2; i++) basis[i] = (i === n - 2 ? '54%' : (i === 3 ? '34%' : '26%'));
    basis[n - 1] = '34px';
    for (var k = 0; k < n; k++) {
      var e = ch[k].style;
      var b = basis[k] || '24%';
      if (e.getPropertyValue('flex-basis') !== b) {
        e.setProperty('flex', '0 0 ' + b, 'important');
        e.setProperty('order', String(k), 'important');
        e.setProperty('min-width', '0', 'important');
        e.setProperty('max-width', b, 'important');
        e.setProperty('margin', '0', 'important');
        e.setProperty('box-sizing', 'border-box', 'important');
        e.setProperty('overflow', 'hidden', 'important');
      }
    }
    [].slice.call(row.querySelectorAll('input')).forEach(function (inp) {
      var e = inp.style;
      if (e.getPropertyValue('width') !== '100%') {
        e.setProperty('width', '100%', 'important');
        e.setProperty('max-width', '100%', 'important');
        e.setProperty('min-width', '0', 'important');
        e.setProperty('box-sizing', 'border-box', 'important');
        e.setProperty('font-size', '12px', 'important');
        e.setProperty('padding', '3px 5px', 'important');
        e.setProperty('margin', '0', 'important');
      }
    });
    [].slice.call(row.querySelectorAll('button')).forEach(function (b) {
      b.style.setProperty('font-size', '11px', 'important');
      b.style.setProperty('padding', '3px 4px', 'important');
      b.style.setProperty('min-width', '0', 'important');
    });
  }
  var seen = new WeakSet ? new WeakSet() : null;
  function watch(row) {
    if (row.__invw) return;
    row.__invw = 1;
    try {
      var mo = new MutationObserver(function () { try { if (isPhone()) apply(row); } catch (e) {} });
      mo.observe(row, { attributes: true, attributeFilter: ['style'] });
      row.__invm = mo;
    } catch (e) {}
  }
  function hideHeads() {
    var wins = D.querySelectorAll('.mkwin');
    for (var k = 0; k < wins.length; k++) {
      var els = wins[k].querySelectorAll('div,span');
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.__invh || e.querySelector('input')) continue;
        var t = e.textContent || '';
        if (t.indexOf('الصنف') > -1 && t.indexOf('الوحدة') > -1 && e.children.length < 14 && e.getBoundingClientRect().width > 150) {
          e.__invh = 1;
          if (isPhone()) e.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }
  function scan() {
    var wins = D.querySelectorAll('.mkwin');
    for (var k = 0; k < wins.length; k++) {
      var rs = rowsOf(wins[k]);
      for (var i = 0; i < rs.length; i++) {
        if (!isPhone()) continue;
        watch(rs[i]);
        apply(rs[i]);
      }
    }
  }
  function loop() { try { scan(); } catch (e) {} try { hideHeads(); } catch (e) {} }
  D.addEventListener('click', function () { setTimeout(loop, 100); setTimeout(loop, 500); }, true);
  D.addEventListener('input', function () { setTimeout(loop, 90); }, true);
  D.addEventListener('change', function () { setTimeout(loop, 120); }, true);
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', loop); else loop();
  window.__INVROW_API = { scan: loop };
  try { loop(); } catch (e) {}
  try { hideHeads(); } catch (e) {}

  })();
})();
