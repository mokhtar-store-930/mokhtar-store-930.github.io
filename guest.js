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
function fmtExp(v){if(!v)return '';var s=String(v).slice(0,7).split('-');return s.length>1?(s[1]+'/'+s[0]):''}
function daysTo(v){if(!v)return null;var d=new Date(String(v).slice(0,10)+'T00:00:00');if(isNaN(d))return null;var t=new Date();t.setHours(0,0,0,0);return Math.round((d-t)/86400000)}
function monthName(m){return ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][m-1]||''}
function prodOf(id){var ps=(W.ST&&W.ST.prods)||[];for(var i=0;i<ps.length;i++){if(String(ps[i].id)===String(id))return ps[i]}return null}
function qtyTxt(p,q){try{if(W.__WHOL201&&p)return W.__WHOL201(p,q)}catch(e){}return nf(Math.round(Number(q)*1000)/1000)+' قطعة'}

/* ---------- 1) purchase line ---------- */
function lineHtml(l,i){
 var uc='';try{uc=(typeof W.unitsChips95==='function')?W.unitsChips95(l,'nb',i):''}catch(e){}
 var p=prodOf(l.pid)||{};
 if(l.sp===undefined)l.sp=l.u==='c'?Number(p.carton_price)||0:Number(p.piece_price)||0;
 var applied=l._spApplied===l.u+':'+Number(l.sp),admin=(W.ST&&W.ST.role==='admin');
 var btn=(l._spBusy?'جاري التحديث…':applied?'اتحدّث ✓':admin?'تحديث السعر':(l.upd?'يتحدث مع الحفظ ✓':'تحديث مع الحفظ'));
 return '<div class="box" data-exp-line="1" data-i="'+i+'" style="padding:10px 12px">'
  +'<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap">'
  +'<b class="sp" style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(l.name)+'</b>'
  +'<span class="mut" style="font-size:11px;white-space:nowrap">الصلاحية</span>'
  +'<input data-ex="'+i+'" value="'+esc(fmtExp(l.exp))+'" placeholder="شهر/سنة" inputmode="numeric" dir="ltr" style="width:86px;text-align:center;padding:8px 6px;border-radius:12px">'
  +'<button type="button" class="pill" data-exp-pick="'+i+'" style="background:#eceef8;border:0;padding:8px 10px">📅</button>'
  +'<button class="pill" style="background:#fde1df;color:#a12622;border:0" data-a="xrm" data-k="nb" data-i="'+i+'">حذف</button>'
  +'</div>'
  +'<div class="row" style="margin-top:6px;gap:8px;align-items:center;flex-wrap:nowrap">'
  +'<div class="seg" style="margin:0">'+uc+'</div>'
  +'<input style="width:58px" inputmode="numeric" data-ch="nb:'+i+':q" value="'+l.q+'">'
  +'<input style="width:86px" inputmode="decimal" data-ch="nb:'+i+':price" value="'+l.price+'">'
  +'<b style="white-space:nowrap;font-size:13px">'+nf(l.q*l.price)+' ج</b>'
  +'<span class="sp"></span>'
  +'<span class="mut" style="font-size:11px;white-space:nowrap">سعر البيع/كرتونة</span>'
  +'<input style="width:86px" inputmode="decimal" data-ch="nb:'+i+':sp" value="'+l.sp+'">'
  +'<button class="chip '+(applied||l.upd?'on':'')+'" data-a="xupd" data-i="'+i+'" '+(l._spBusy||applied?'disabled':'')+'>'+btn+'</button>'
  +'</div></div>';
}
function patchBuyLines(){
 try{
  if(!(W.X&&W.X.bsub==='new'&&W.X.nb&&W.X.nb.items))return;
  var items=W.X.nb.items;
  for(var i=0;i<items.length;i++){
   var q=D.querySelector('[data-ch="nb:'+i+':q"]');
   if(!q)continue;
   var box=q.closest?q.closest('.box'):null;
   if(!box||box.getAttribute('data-exp-line')==='1')continue;
   var wrap=D.createElement('div');wrap.innerHTML=lineHtml(items[i],i);
   var card=wrap.firstChild;
   box.parentNode.replaceChild(card,box);
  }
 }catch(e){}
}
function redrawLine(i){
 try{
  var el=D.querySelector('[data-exp-line="1"][data-i="'+i+'"]');
  if(!el)return false;
  var l=W.X.nb.items[i];if(!l)return false;
  var w=D.createElement('div');w.innerHTML=lineHtml(l,i);
  el.parentNode.replaceChild(w.firstChild,el);return true;
 }catch(e){return false}
}
var _xper=W.A&&W.A.xper;
if(_xper)W.A.xper=function(d){
 try{if(W.X&&W.X.nb&&W.X.bsub==='new'&&d&&d.i!=null){W.X.nb.items[+d.i].u=d.v;if(redrawLine(+d.i))return}}
 catch(e){}
 return _xper.apply(this,arguments);
};

/* ---------- 2) picker ---------- */
function closePick(){var o=D.getElementById('exp-pick');if(o&&o.parentNode)o.parentNode.removeChild(o)}
function openPick(i){
 closePick();
 var it=(W.X&&W.X.nb&&W.X.nb.items||[])[i]||{};
 var cur=parseExp(it.exp)||'',y,m;
 if(cur){y=+cur.slice(0,4);m=+cur.slice(5,7)}else{var nd=new Date();nd.setMonth(nd.getMonth()+6);y=nd.getFullYear();m=nd.getMonth()+1}
 E.pick={i:i,m:m,y:y};
 var ms=[1,2,3,4,5,6,7,8,9,10,11,12].map(function(x){
  return '<button type="button" data-pm="'+x+'" style="margin:3px;padding:8px 12px;border-radius:10px;border:1.5px solid '+(x===m?'#0a0c26':'#dfe3f2')+';background:'+(x===m?'#0a0c26':'#fff')+';color:'+(x===m?'#fff':'#0a0c26')+';font:inherit;font-size:12px;cursor:pointer">'+monthName(x)+'</button>';
 }).join('');
 var o=D.createElement('div');
 o.id='exp-pick';
 o.style.cssText='position:fixed;inset:0;background:rgba(10,12,38,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
 o.innerHTML='<div style="background:#fff;border-radius:20px;padding:16px;max-width:420px;width:100%">'
  +'<h3 style="margin:0 0 10px">تاريخ انتهاء الدفعة</h3>'
  +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">'
  +'<button type="button" data-py="-1" style="width:46px;padding:8px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">−</button>'
  +'<b style="flex:1;text-align:center;font-size:20px" dir="ltr">'+y+'</b>'
  +'<button type="button" data-py="1" style="width:46px;padding:8px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">+</button>'
  +'</div><div style="text-align:center">'+ms+'</div>'
  +'<button type="button" data-pok="1" style="width:100%;margin-top:12px;padding:11px;border-radius:14px;border:0;background:#1e2380;color:#fff;font:inherit;font-weight:700;cursor:pointer">تم</button>'
  +'<div style="display:flex;gap:8px;margin-top:8px"><button type="button" data-pclr="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">بدون تاريخ</button>'
  +'<button type="button" data-px="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">إلغاء</button></div></div>';
 D.body.appendChild(o);
 o.addEventListener('click',function(ev){
  var t=ev.target;if(t===o){closePick();return}
  var a=t.getAttribute&&t.getAttribute('data-pm');
  if(a){E.pick.m=+a;var p=E.pick;closePick();openPick(p.i);E.pick.m=+a;return}
  var dy=t.getAttribute&&t.getAttribute('data-py');
  if(dy){E.pick.y=E.pick.y+Number(dy);var p2=E.pick;closePick();openPick(p2.i);E.pick.y=p2.y;return}
  if(t.getAttribute&&t.getAttribute('data-pok')){
   var pp=E.pick,it2=W.X.nb.items[pp.i];
   if(it2)it2.exp=pp.y+'-'+pad(pp.m)+'-'+pad(ld(pp.y,pp.m));
   closePick();redrawLine(pp.i);return;
  }
  if(t.getAttribute&&t.getAttribute('data-pclr')){
   var pc=E.pick,it3=W.X.nb.items[pc.i];if(it3)it3.exp='';closePick();redrawLine(pc.i);return;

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
function fmtExp(v){if(!v)return '';var s=String(v).slice(0,7).split('-');return s.length>1?(s[1]+'/'+s[0]):''}
function daysTo(v){if(!v)return null;var d=new Date(String(v).slice(0,10)+'T00:00:00');if(isNaN(d))return null;var t=new Date();t.setHours(0,0,0,0);return Math.round((d-t)/86400000)}
function monthName(m){return ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'][m-1]||''}
function prodOf(id){var ps=(W.ST&&W.ST.prods)||[];for(var i=0;i<ps.length;i++){if(String(ps[i].id)===String(id))return ps[i]}return null}
function qtyTxt(p,q){try{if(W.__WHOL201&&p)return W.__WHOL201(p,q)}catch(e){}return nf(Math.round(Number(q)*1000)/1000)+' قطعة'}

function install(){
var A=W.A;
/* ---------- 1) purchase line ---------- */
function lineHtml(l,i){
 var uc='';try{uc=(typeof W.unitsChips95==='function')?W.unitsChips95(l,'nb',i):''}catch(e){}
 var p=prodOf(l.pid)||{};
 if(l.sp===undefined)l.sp=l.u==='c'?Number(p.carton_price)||0:Number(p.piece_price)||0;
 var applied=l._spApplied===l.u+':'+Number(l.sp),admin=(W.ST&&W.ST.role==='admin');
 var btn=(l._spBusy?'جاري التحديث…':applied?'اتحدّث ✓':admin?'تحديث السعر':(l.upd?'يتحدث مع الحفظ ✓':'تحديث مع الحفظ'));
 return '<div class="box" data-exp-line="1" data-i="'+i+'" style="padding:10px 12px">'
  +'<div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap">'
  +'<b class="sp" style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(l.name)+'</b>'
  +'<span class="mut" style="font-size:11px;white-space:nowrap">الصلاحية</span>'
  +'<input data-ex="'+i+'" value="'+esc(fmtExp(l.exp))+'" placeholder="شهر/سنة" inputmode="numeric" dir="ltr" style="width:86px;text-align:center;padding:8px 6px;border-radius:12px">'
  +'<button type="button" class="pill" data-exp-pick="'+i+'" style="background:#eceef8;border:0;padding:8px 10px">📅</button>'
  +'<button class="pill" style="background:#fde1df;color:#a12622;border:0" data-a="xrm" data-k="nb" data-i="'+i+'">حذف</button>'
  +'</div>'
  +'<div class="row" style="margin-top:6px;gap:8px;align-items:center;flex-wrap:nowrap">'
  +'<div class="seg" style="margin:0">'+uc+'</div>'
  +'<input style="width:58px" inputmode="numeric" data-ch="nb:'+i+':q" value="'+l.q+'">'
  +'<input style="width:86px" inputmode="decimal" data-ch="nb:'+i+':price" value="'+l.price+'">'
  +'<b style="white-space:nowrap;font-size:13px">'+nf(l.q*l.price)+' ج</b>'
  +'<span class="sp"></span>'
  +'<span class="mut" style="font-size:11px;white-space:nowrap">سعر البيع/كرتونة</span>'
  +'<input style="width:86px" inputmode="decimal" data-ch="nb:'+i+':sp" value="'+l.sp+'">'
  +'<button class="chip '+(applied||l.upd?'on':'')+'" data-a="xupd" data-i="'+i+'" '+(l._spBusy||applied?'disabled':'')+'>'+btn+'</button>'
  +'</div></div>';
}
function patchBuyLines(){
 try{
  if(!(W.X&&W.X.bsub==='new'&&W.X.nb&&W.X.nb.items))return;
  var items=W.X.nb.items;
  for(var i=0;i<items.length;i++){
   var q=D.querySelector('[data-ch="nb:'+i+':q"]');
   if(!q)continue;
   var box=q.closest?q.closest('.box'):null;
   if(!box||box.getAttribute('data-exp-line')==='1')continue;
   var wrap=D.createElement('div');wrap.innerHTML=lineHtml(items[i],i);
   var card=wrap.firstChild;
   box.parentNode.replaceChild(card,box);
  }
 }catch(e){}
}
function redrawLine(i){
 try{
  var el=D.querySelector('[data-exp-line="1"][data-i="'+i+'"]');
  if(!el)return false;
  var l=W.X.nb.items[i];if(!l)return false;
  var w=D.createElement('div');w.innerHTML=lineHtml(l,i);
  el.parentNode.replaceChild(w.firstChild,el);return true;
 }catch(e){return false}
}
var _xper=W.A&&W.A.xper;
if(_xper)W.A.xper=function(d){
 try{if(W.X&&W.X.nb&&W.X.bsub==='new'&&d&&d.i!=null){W.X.nb.items[+d.i].u=d.v;if(redrawLine(+d.i))return}}
 catch(e){}
 return _xper.apply(this,arguments);
};

/* ---------- 2) picker ---------- */
function closePick(){var o=D.getElementById('exp-pick');if(o&&o.parentNode)o.parentNode.removeChild(o)}
function openPick(i){
 closePick();
 var it=(W.X&&W.X.nb&&W.X.nb.items||[])[i]||{};
 var cur=parseExp(it.exp)||'',y,m;
 if(cur){y=+cur.slice(0,4);m=+cur.slice(5,7)}else{var nd=new Date();nd.setMonth(nd.getMonth()+6);y=nd.getFullYear();m=nd.getMonth()+1}
 E.pick={i:i,m:m,y:y};
 var ms=[1,2,3,4,5,6,7,8,9,10,11,12].map(function(x){
  return '<button type="button" data-pm="'+x+'" style="margin:3px;padding:8px 12px;border-radius:10px;border:1.5px solid '+(x===m?'#0a0c26':'#dfe3f2')+';background:'+(x===m?'#0a0c26':'#fff')+';color:'+(x===m?'#fff':'#0a0c26')+';font:inherit;font-size:12px;cursor:pointer">'+monthName(x)+'</button>';
 }).join('');
 var o=D.createElement('div');
 o.id='exp-pick';
 o.style.cssText='position:fixed;inset:0;background:rgba(10,12,38,.45);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px';
 o.innerHTML='<div style="background:#fff;border-radius:20px;padding:16px;max-width:420px;width:100%">'
  +'<h3 style="margin:0 0 10px">تاريخ انتهاء الدفعة</h3>'
  +'<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">'
  +'<button type="button" data-py="-1" style="width:46px;padding:8px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">−</button>'
  +'<b style="flex:1;text-align:center;font-size:20px" dir="ltr">'+y+'</b>'
  +'<button type="button" data-py="1" style="width:46px;padding:8px 0;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">+</button>'
  +'</div><div style="text-align:center">'+ms+'</div>'
  +'<button type="button" data-pok="1" style="width:100%;margin-top:12px;padding:11px;border-radius:14px;border:0;background:#1e2380;color:#fff;font:inherit;font-weight:700;cursor:pointer">تم</button>'
  +'<div style="display:flex;gap:8px;margin-top:8px"><button type="button" data-pclr="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">بدون تاريخ</button>'
  +'<button type="button" data-px="1" style="flex:1;padding:10px;border-radius:12px;border:1.5px solid #dfe3f2;background:#fff;font:inherit;cursor:pointer">إلغاء</button></div></div>';
 D.body.appendChild(o);
 o.addEventListener('click',function(ev){
  var t=ev.target;if(t===o){closePick();return}
  var a=t.getAttribute&&t.getAttribute('data-pm');
  if(a){E.pick.m=+a;var p=E.pick;closePick();openPick(p.i);E.pick.m=+a;return}
  var dy=t.getAttribute&&t.getAttribute('data-py');
  if(dy){E.pick.y=E.pick.y+Number(dy);var p2=E.pick;closePick();openPick(p2.i);E.pick.y=p2.y;return}
  if(t.getAttribute&&t.getAttribute('data-pok')){
   var pp=E.pick,it2=W.X.nb.items[pp.i];
   if(it2)it2.exp=pp.y+'-'+pad(pp.m)+'-'+pad(ld(pp.y,pp.m));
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
 var i=t.getAttribute('data-exp-pick');
 if(i!==null){ev.preventDefault();ev.stopPropagation();openPick(+i);}
},true);
D.addEventListener('change',function(e){
 var el=e.target;if(!el||!el.getAttribute||el.getAttribute('data-ex')===null)return;
 var i=+el.getAttribute('data-ex');var it=(W.X&&W.X.nb&&W.X.nb.items||[])[i];if(!it)return;
 var v=String(el.value||'').trim();
 if(!v){it.exp='';el.value='';return}
 var p=parseExp(v);
 if(!p){tok('اكتب التاريخ كده: 02/2027');el.value=fmtExp(it.exp);return}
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
 if(E.busy)return;E.busy=true;E.err='';
 var q='/rest/v1/product_batches?select=id,product_id,warehouse_id,expiry,qty,buy_id&qty=gt.0&order=expiry.asc.nullslast&limit=5000';
 Promise.resolve(W.api(q)).then(function(r){E.rows=r||[];E.loaded=true;E.busy=false;rd()})
 .catch(function(e){E.busy=false;E.loaded=true;E.err='تعذر تحميل سجل الصلاحية: '+String(e&&e.message||e);rd()});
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
  var host=D.querySelector('#app')||D.body;
  var pg=host.querySelector('.page');
  if(!pg)return;
  var w=D.createElement('div');w.innerHTML=reportHtml();
  var newPage=w.firstChild;
  if(pg.getAttribute('data-exprep')==='1')return;
  newPage.setAttribute('data-exprep','1');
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
var _rrHead=W.rrHead;
if(typeof _rrHead==='function'){
 W.rrHead=function(){
  var h=_rrHead.apply(this,arguments);
  var chip='<button class="chip '+(W.RR&&W.RR.sub==='exp'?'on':'')+'" data-exsub="1">سجل الصلاحية</button>';
  var i=h.indexOf('</div>');
  if(i<0)return h+chip;
  return h.slice(0,i)+chip+h.slice(i);
 };
}
D.addEventListener('click',function(ev){
 var t=ev.target;if(!t||!t.getAttribute)return;
 if(!t.getAttribute('data-exsub'))return;
 ev.preventDefault();
 W.RR.sub='exp';
 if(!E.loaded)expLoad();
 rd();
},true);

/* ---------- 6) hook render ---------- */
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
