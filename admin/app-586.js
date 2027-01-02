(function(){
var SB='https://zoexikmlibhtibyngwcy.supabase.co',KEY='sb_publishable_HGKljCD25kQ69RBeL2Le4w_bbc8WqJ6';
try{window.SB=SB;window.KEY=KEY}catch(e){}  /* v583: the proof-image links in later patches read window.SB, which was undefined -> the href fell back to the GitHub Pages origin and 404'd */
var R=window.__MKROOT||document,$=function(s){return R.querySelector(s)};
var mem={};var KM={admin:{mk_rem:'mk_arem',mk_remoff:'mk_aremoff'},rep:{mk_asess:'mk_rsess',mk_aat:'mk_rat',mk_rem:'mk_rrem',mk_remoff:'mk_rremoff'}};function kk(k){if(window.MK_ROLE_PWA&&/^mk_(asess|aat|rem|remoff)$/.test(k))return 'mk_role_'+window.MK_ROLE_PWA.role+'_'+k;var m=KM[window.__MKMODE||'admin'];return (m&&m[k])||k}var store={get:function(k){k=kk(k);try{return localStorage.getItem(k)}catch(e){return mem[k]||null}},set:function(k,v){k=kk(k);try{localStorage.setItem(k,v)}catch(e){mem[k]=v}},del:function(k){k=kk(k);try{localStorage.removeItem(k)}catch(e){delete mem[k]}}};
var MODE=window.__MKMODE||'admin';var PERMS={orders:'الطلبات',products:'المنتجات',banners:'البنرات',customers:'حسابات العملاء',accounts:'الحسابات والتحصيل',inventory:'المشتريات والمخزون'};
var ST=window.__MK_ST={ebn:null,ecu:null,cacc:[],banners:[],tab:'home',sess:null,role:null,prof:null,adminExists:true,orders:[],prods:[],reps:[],custs:[],cacc:[],filt:(window.__MKMODE==='rep'?'assigned':'all'),err:'',msg:'',busy:false,edit:null,q:''};
try{ST.sess=JSON.parse(store.get('mk_asess')||'null')}catch(e){}
var LBL={new:'قيد المراجعة',approved:'تم الاعتماد',assigned:'مع المندوب',in_transit:'في الطريق',delivered:'تم التسليم',cancelled:'ملغي'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

/* 363: محلل أرقام واحد لكل النظام — الفاصلة العربية والفاصلة الإنجليزية والآلاف */
window.__NUMP=function(v){
 var t=String(v==null?'':v).trim();
 t=t.replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-1632)});
 t=t.replace(/[\u06F0-\u06F9]/g,function(c){return String(c.charCodeAt(0)-1776)});
 t=t.replace(/\u066B/g,'.').replace(/\u066C/g,'').replace(/\u060C/g,',');
 if(t.indexOf(',')>=0&&t.indexOf('.')>=0)t=t.replace(/,/g,'');
 else t=t.replace(/,/g,'.');
 t=t.replace(/[^\d.\-]/g,'');
 var n=Number(t);if(!isFinite(n))n=0;
 return Math.round(n*1000)/1000;
};
function n(x){var v=Number(x||0);if(!isFinite(v))v=0;if(v===0)v=0;return v.toLocaleString('ar-EG-u-nu-latn',{maximumFractionDigits:2})}
function mkCairoDate(d){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date())}catch(e){var x=d||new Date();return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)}}
function mkCairoDT(ts){if(!ts)return '';try{return new Date(ts).toLocaleString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',dateStyle:'short',timeStyle:'short'})}catch(e){return ''}}
window.__MKDATE=mkCairoDate;window.__MKDT=mkCairoDT;
function api(path,o){o=o||{};var h={apikey:KEY,'Content-Type':'application/json','Authorization':'Bearer '+((ST.sess&&!o.anon)?ST.sess.access_token:KEY)};if(o.prefer)h.Prefer=o.prefer;
 return fetch(SB+path,{method:o.method||'GET',headers:h,body:o.body?JSON.stringify(o.body):undefined}).then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}if(!r.ok){var e=new Error((j&&(j.message||j.msg||j.error_description||j.error||j.code))||('HTTP '+r.status));e.status=r.status;e.code=j&&j.code;throw e}return j})})}
function tr(m){m=String(m||'');if(/invalid_grant|invalid login credentials/i.test(m))return 'الإيميل أو كلمة السر غلط';if(/barcode_taken/i.test(m))return 'الباركود ده مستخدم في صنف تاني — اكتب باركود مختلف';if(/duplicate key|already exists|phone_taken|duplicate_phone|customers_phone/i.test(m))return 'الموبايل ده مسجل بالفعل لعميل تاني. اكتب رقم تاني أو افتح ملف العميل ده.';if(/Invalid login/i.test(m))return 'الإيميل أو كلمة السر غلط';if(/Failed to fetch|Load failed/i.test(m))return 'مفيش اتصال';if(/not allowed/i.test(m))return 'مش مسموح لك بالعملية دي';if(/stock would go negative/.test(m))return 'المخزون مش هيكفي';if(/user_has_movements/.test(m))return 'المستخدم مرتبط بحركات مالية — أوقفه بدل ما تمسحه';if(/sale_has_live_stock/.test(m))return 'الفاتورة ليها حركة مخزون لسه مؤثرة — مش هينفع تتمسح';if(/rep_required/.test(m))return 'اختار مندوب';if(/no user with/.test(m))return 'مفيش مستخدم بالإيميل ده. أنشئه من Authentication > Users الأول';if(/^bad amount$/.test(m))return 'اكتب مبلغ رصيد صحيح (مش صفر)';if(/^bad qty$/.test(m))return 'اكتب كمية افتتاحية صحيحة بالقطعة';if(/^unknown customer$/.test(m))return 'العميل ده مش موجود';if(/^unknown supplier$/.test(m))return 'المورد ده مش موجود';if(/^unknown product$/.test(m))return 'الصنف ده مش موجود';if(/^bad name$/.test(m))return 'اكتب الاسم الأول';if(/warehouse_not_allowed/i.test(m))return 'حسابك مش مربوط بمخزن — كلم الإدارة';if(/permission denied|row-level security|violates row-level/i.test(m))return 'مش مسموح لك بالعملية دي';if(/does not exist|schema cache|Could not find|PGRST/i.test(m))return 'الخدمة دي مش متاحة دلوقتي، كلم الإدارة';try{console.warn('[orvix]',m)}catch(x){};var _det=String(m||'').replace(/\s+/g,' ').slice(0,120);return 'حصل خطأ، جرّب تاني. لو استمر كلم الإدارة'+(_det?' — السبب: '+_det:'')}
function saveSess(s){ST.sess=s;if(s)store.set('mk_asess',JSON.stringify(s));else store.del('mk_asess')}
function toast(t){var d=document.createElement('div');d.className='toast';d.textContent=t;try{(document.body||$('.app')).appendChild(d)}catch(e){$('.app').appendChild(d)}setTimeout(function(){try{d.remove()}catch(e){}},2600)}
function rpc(f,b){if(f==='report80'&&b&&b.p_from&&b.p_to&&String(b.p_from)>String(b.p_to)){try{RR.rng='التاريخ «من» بعد التاريخ «إلى» — عدّل المدى الأول عشان يظهر التقرير.';RR.error80=''}catch(e){}return Promise.reject(new Error('التاريخ «من» بعد التاريخ «إلى» — عدّل المدى الأول عشان يظهر التقرير.'))}if(/^(post_(sale|return|purchase)|edit_(sale|purchase))$/.test(f))b={p:b};return api('/rest/v1/rpc/'+f,{method:'POST',body:b||{}})}
function loadRole0(){return api('/rest/v1/profiles?select=*&id=eq.'+ST.sess.user.id).then(function(r){ST.prof=r&&r[0]||null;ST.role=ST.prof?ST.prof.role:null;ST.needProf=!(r&&r[0])&&!!ST.sess;try{if(ST.role)localStorage.setItem('ov_role',ST.role)}catch(e){}})}
setInterval(function(){try{if(!window.ST||!ST.role||document.hidden||window.__STBUSY||ST.edit)return;var ae=document.activeElement;if(ae&&/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName))return;if(!document.querySelector('[data-a="st"],[data-a="assign"],[data-a="unrep"]'))return;api('/rest/v1/orders?select=id,status,rep_id,updated_at&order=created_at.desc&limit=1000').then(function(r){if(!Array.isArray(r))return;var sig=r.map(function(o){return o.id+':'+o.status+':'+(o.rep_id||'')+':'+o.updated_at}).join('|');if(window.__ORDSIG===sig)return;var first=(window.__ORDSIG===undefined);window.__ORDSIG=sig;if(first)return;window.__LIGHT=0;loadAll().then(function(){render()}).catch(function(){})}).catch(function(){})}catch(e){}},45000);
function loadAll(){var p=[];function M(n){try{window.T253&&window.T253(n)}catch(e){}}
 M('loadAll:start');
 if(!window.__LIGHT&&(ST.role==='rep'||has('orders'))){M('loadAll:orders:in');p.push(api('/rest/v1/orders?select=id,created_at,updated_at,name,phone,addr,pay,status,rep_id,items,total,invoice_no,note,customer_id,discount,problem,wh_received_at,delivery_slot,pay_method,pay_to,pay_proof,pay_confirmed,collected,delivery_fee,warehouse_id&order=created_at.desc&limit=1000').then(function(r){M('loadAll:orders:out');ST.orders=r||[];ST.ordersReady=true;M('loadAll:orders:done')}))}
 if(ST.role!=='rep'){
  if(has('products')||has('inventory')||has('orders')){M('loadAll:products:in');p.push(api('/rest/v1/products?select=*&order=cat,name').then(function(r){M('loadAll:products:out');ST.prods=Array.isArray(r)?r:[];M('loadAll:products:done')}))}
  if(!window.__LIGHT){  M('loadAll:reps:in');p.push(api('/rest/v1/profiles?select=*&role=in.(rep,manager,accountant,storekeeper,cashier,orderclerk)').then(function(r){M('loadAll:reps:out');ST.reps=r||[];M('loadAll:reps:done')}));}
  if(has('customers')||has('accounts')){M('loadAll:balances:in');p.push(api('/rest/v1/customer_balances?select=*&order=name').then(function(r){M('loadAll:balances:out');ST.custs=r||[];M('loadAll:balances:filter');ST.custsOpen=(r||[]).filter(function(c){return c.blocked!==true});M('loadAll:balances:done')}),api('/rest/v1/customer_profiles?select=*&order=created_at.desc').then(function(r){M('loadAll:profiles:out');ST.cacc=r||[];M('loadAll:profiles:done')}))}
  if(has('accounts')||has('inventory')){M('loadAll:ext:in');p.push(loadExt().then(function(){M('loadAll:ext:done')}).catch(function(x){M('loadAll:ext:err');ST.err=tr(x.message)}))}
  if(!window.__LIGHT&&has('banners')){M('loadAll:banners:in');p.push(api('/rest/v1/banners?select=*&order=sort,id').then(function(r){ST.banners=r||[];M('loadAll:banners:done')}))}
  if(!window.__LIGHT&&has('orders')){M('loadAll:slots:in');p.push(api('/rest/v1/delivery_slots?select=*&order=sort,id').then(function(r){ST.slots=r||[];M('loadAll:slots:done')}).catch(function(){ST.slots=[];M('loadAll:slots:err')}))}
 }
 M('loadAll:wait:'+p.length);
 return Promise.all(p).then(function(){M('loadAll:all');return null}).then(function(){M('loadAll:done')}).catch(function(e){M('loadAll:catch');ST.err=tr(e.message)})
}
function boot(){return api('/rest/v1/rpc/admin_exists',{method:'POST',body:{},anon:true}).then(function(r){ST.adminExists=!!r}).catch(function(e){ST.err=tr(e.message)}).then(function(){if(!ST.sess)return;return loadRole().then(loadAll).catch(function(e){if(e.status===401){saveSess(null)}else ST.err=tr(e.message)})})}
function badge(s){return '<span class="st s-'+s+'">'+LBL[s]+'</span>'}
function logo(){return '<svg class="logo" viewBox="0 0 64 64"><path d="M32 3l25 14v30L32 61 7 47V17z" fill="#fff" fill-opacity=".1" stroke="#22d3ee" stroke-width="3"/><text x="32" y="43" text-anchor="middle" font-size="30" font-weight="800" fill="#22d3ee" font-family="Arial">م</text></svg>'}
function head(t){return '<div class="hero" style="padding-bottom:26px"><div class="top">'+logo()+'<div class="brand"><b>اورفكس Orvix</b><small>'+t+'</small></div><span class="sp"></span>'+(ST.sess?'<button class="pill" data-a="logout">خروج</button>':'')+'</div></div>'}


function vClaim(){return head('تفعيل المدير')+'<div class="page"><div class="box"><p>الحساب ده لسه مش مدير ولا مندوب.</p>'+(!ST.adminExists?'<button class="btn am" data-a="claim">تفعيل كمدير</button>':'<p class="mut">اطلب من المدير يضيفك كمندوب بالإيميل ده.</p>')+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'</div></div>'}
function oCard0(o){try{window.T253&&window.T253('oCard0')}catch(e){}var items=(o.items||[]).map(function(i){return '<div class="row mut"><span class="sp">'+esc(i.name)+' × '+n(i.q)+' '+(window.__UL(i.u))+'</span><span>'+n(i.price*i.q)+'</span></div>'}).join('');
 var rep=ST.reps.filter(function(r){return r.id===o.rep_id})[0];var act='';
 if(ST.role!=='rep'){
  if(o.status==='new')act='<select id="slot_'+o.id+'" style="margin-bottom:8px"><option value="">معاد التوصيل (اختياري)</option>'+(ST.slots||[]).filter(function(s){return s.active}).map(function(s){return '<option value="'+esc(s.label)+'">'+esc(s.label)+'</option>'}).join('')+'</select><button class="btn" data-a="st" data-id="'+o.id+'" data-v="approved">اعتماد</button> <button class="btn ghost" style="margin-top:8px" data-a="st" data-id="'+o.id+'" data-v="cancelled">رفض</button>';
  if(o.status==='approved')act='<select id="rep_'+o.id+'"><option value="">اختر مندوب</option>'+ST.reps.filter(function(r){return r.active!==false&&r.role==='rep'}).map(function(r){return '<option value="'+r.id+'">'+esc(r.name)+(r.available===false?' (مش متاح)':'')+'</option>'}).join('')+'</select><button class="btn am" style="margin-top:8px" data-a="assign" data-id="'+o.id+'">تعيين للمندوب</button> <button class="btn ghost" style="margin-top:8px" data-a="xordinv18" data-id="'+o.id+'">تحويل لفاتورة</button> <button class="btn ghost" style="margin-top:8px" data-a="st" data-id="'+o.id+'" data-v="cancelled">إلغاء الطلب</button>';
  if(o.status==='assigned'){var _raA=ST.reps.filter(function(r){return r.active!==false&&r.role==='rep'});act=(_raA.length?'<select id="chrep_'+o.id+'" style="margin-bottom:8px">'+_raA.map(function(r){return '<option value="'+r.id+'" '+(r.id===o.rep_id?'selected':'')+'>'+esc(r.name)+(r.available===false?' (مش متاح)':'')+'</option>'}).join('')+'</select><button class="btn ghost" style="margin-top:8px" data-a="chrep" data-id="'+o.id+'">تغيير المندوب</button>':'<div class="mut" style="margin-bottom:8px;font-weight:bold">مفيش مناديب — ضيف مندوب من الفريق</div>')+'<button class="btn ghost" style="margin-top:8px" data-a="unrep" data-id="'+o.id+'">إلغاء الإسناد</button>'+((o.wh_received_at||o.invoice_no)?'<button class="btn" style="margin-top:8px" data-a="st" data-id="'+o.id+'" data-v="delivered">تم التسليم</button>':'<div class="mut" style="margin-top:8px;color:#b45309;font-size:12px;line-height:1.7">الطلب لسه مااتستلمش من المخزن. استلمه الأول عشان تتسجل الفاتورة والمخزون، وبعدها «تم التسليم» بيظهر.</div><button class="btn ghost" style="margin-top:8px" data-a="st" data-id="'+o.id+'" data-v="whrecv">استلام من المخزن</button>')+''}}
 else if(o.status==='assigned'||o.status==='in_transit')act='<button class="btn" data-a="deliver" data-id="'+o.id+'">تم التسليم للعميل</button>';
 return '<div class="box"><div class="row"><b class="sp">'+esc(o.id)+' - '+esc(o.name)+'</b>'+badge(o.status)+'</div><div class="dlv166line" data-dlv="'+esc(o.id)+'" style="display:none;color:#166534;font-weight:700;margin-top:4px"></div><div class="mut">'+esc(o.phone)+' • '+esc(o.addr)+'</div><div class="mut">'+(o.pay==='credit'?'آجل':'كاش')+(rep?' • المندوب: '+esc(rep.name):'')+' • '+window.__MKDT(o.created_at)+'</div>'+(o.delivery_slot?'<div style="color:#1e2380;font-weight:700;margin-top:4px">🕒 معاد التوصيل: '+esc(o.delivery_slot)+'</div>':'')+'<div class="hr"></div>'+items+'<div class="row" style="margin:8px 0"><span class="sp">الإجمالي</span><b class="total" style="font-size:18px">'+n(o.total)+' ج</b></div>'+act+'</div>'}
function vOrd0(){try{window.T253&&window.T253('vOrd0')}catch(e){}var f=['new','approved','assigned','in_transit','delivered','cancelled'];var cnt={};ST.orders.forEach(function(o){cnt[o.status]=(cnt[o.status]||0)+1});
 var KN15=['new','approved','assigned','in_transit','delivered','cancelled'];var f15=String(ST.filt||'all');if(f15!=='all'&&KN15.indexOf(f15)<0){ST.filt='all';f15='all'}
 var l=ST.orders.filter(function(o){return f15==='all'||o.status===f15});
 return '<div class="chips"><button class="chip '+(ST.filt==='all'?'on':'')+'" data-a="filt" data-v="all">الكل</button>'+f.map(function(s){return '<button class="chip '+(ST.filt===s?'on':'')+'" data-a="filt" data-v="'+s+'">'+LBL[s]+(cnt[s]?' ('+cnt[s]+')':'')+'</button>'}).join('')+'</div><div class="page">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+(l.map(function(o){try{return oCard(o)}catch(e){return ''}}).join('')||(ST.ordersReady?'<div class="empty">مفيش طلبات</div>':'<div class="box mut" style="text-align:center;padding:22px">جاري تحميل الطلبات…</div>'))+'</div>'}
function vProd(){try{if(window.__PWS&&!__PWS.rows)__PWS.loadAll()}catch(e){}var q=ST.q.trim();var pf=ST.pf||'';var _seen={};var l=ST.prods.filter(function(p){var _k=String(p.id);if(_seen[_k])return false;_seen[_k]=1;return(!q||srch(p.name,q)||(p.barcode&&String(p.barcode).indexOf(q)>=0))&&pfOK(p,pf)});
 var MARG=(function(){var _s={};return ST.prods.filter(function(p){var k=String(p.id);if(_s[k])return false;_s[k]=1;return true})})().reduce(function(a,p){var st=Number(p.stock)||0,c=Number(p.cost)||0,pp=Number(p.piece_price)||0,cp=Number(p.carton_price)||0,per=Number(p.per)||1;var sp=pp>0?pp:(cp>0&&per>0?cp/per:0);a.val+=c*st;if(sp>0)a.sv+=sp*st;else if(st)a.nop++;if(sp>0&&c>0&&sp<c){a.below.n++;a.below.gap+=(c-sp)*st}return a},{val:0,sv:0,nop:0,below:{n:0,gap:0}});
 var val=MARG.val,sv=MARG.sv;
 var form=ST.edit?(function(p){return '<div class="sheet" data-a="closeedit"><div><h2 style="margin-top:0">'+(p.id?'تعديل صنف':'صنف جديد')+'</h2>'+(p.id?('<div class="box" style="margin:8px 0;border:1px solid '+(p.active===false?'#f0c9c9':'#cfe8d8')+';background:'+(p.active===false?'#fdf3f3':'#f4fbf7')+'"><div class="row"><b class="sp">'+(p.active===false?'الصنف موقوف':'الصنف شغال')+'</b><button type="button" class="btn '+(p.active===false?'am':'ghost')+'" style="width:auto;padding:8px 14px;white-space:nowrap" data-a="ptoggle" data-id="'+p.id+'">'+(p.active===false?'تشغيل الصنف':'إيقاف الصنف')+'</button></div><div class="mut" style="font-size:12px;margin-top:4px">'+(p.active===false?'مش ظاهر في المتجر ولا في البيع، ولسه في التقارير.':'ظاهر في المتجر والبيع. الإيقاف بيخفيه من الاتنين ويسيبه في التقارير.')+'</div></div>'):'')+'<label class="lbl" style="margin-top:0">الاسم</label><input id="e_name" value="'+esc(p.name)+'"><label class="lbl">القسم</label>'+(function(){var cats=[];(ST.prods||[]).forEach(function(x){if(x.cat&&cats.indexOf(x.cat)<0)cats.push(x.cat)});if(p.cat&&cats.indexOf(p.cat)<0)cats.push(p.cat);var nw=p._catsel==='__new';return '<select id="e_cat_sel" data-ch="ecatpick" style="margin-bottom:6px">'+cats.map(function(c){return '<option value="'+esc(c)+'" '+(!nw&&String(p.cat)===String(c)?'selected':'')+'>'+esc(c)+'</option>'}).join('')+'<option value="__new"'+(nw?' selected':'')+'>+ قسم جديد</option></select><input id="e_cat" value="'+esc(nw?'':p.cat)+'" placeholder="اكتب اسم القسم الجديد"'+(nw?'':' style="display:none"')+'>'})()+'<label class="lbl">وصف الصنف (اختياري - يظهر للعميل في صفحة الصنف)</label><textarea id="e_desc" rows="3">'+esc(p.description||'')+'</textarea><input type="hidden" id="e_pp" value="'+(p.piece_price||'')+'"><input type="hidden" id="e_cp" value="'+(p.carton_price||'')+'">'+(typeof WPBLOCK==='function'?WPBLOCK(p):'')+'<div class="row"><div class="sp"><label class="lbl">تكلفة القطعة</label><input id="e_cost" inputmode="decimal" value="'+(p.cost||'')+'"></div><input type="hidden" id="e_per" value="'+(p.per||1)+'"></div><label class="lbl">الباركود (اختياري)</label><div class="row" style="gap:6px"><input id="e_bc" dir="ltr" inputmode="numeric" data-ch="ebc" value="'+esc(p.barcode||'')+'"><button type="button" class="btn ghost" style="width:52px;padding:0" data-a="scan" data-t="e_bc" aria-label="مسح باركود">📷</button></div><div id="bcsug"></div><label class="lbl">صورة المنتج</label>'+upBlock('e_img','products',p.image_url||'')+'<label class="lbl"><input type="checkbox" id="e_feat" style="width:auto" '+(p.featured?'checked':'')+'> منتج مميز (يظهر في الرئيسية)</label><label class="lbl">حد الطلب (تنبيه نقص)</label><input id="e_min" inputmode="numeric" value="'+(p.min_stock||0)+'"><label class="lbl">تاريخ الصلاحية</label><input id="e_exp" type="date" value="'+esc(p.exp||'')+'">'+(p.id?'<label class="lbl">تعديل المخزون بالقطعة (+ أو -)</label><input id="e_adj" inputmode="decimal" placeholder="مثال: 24 أو -5 أو 0.4"><div class="mut">المخزون الحالي: '+((window.__WHOL201&&window.__WHOL201(p,p.stock))||(n(Math.round(Number(p.stock)||0))+' قطعة'))+'</div>'+(typeof WHBAL==='function'?WHBAL(p):'')+(typeof UNITSBLOCK==='function'?UNITSBLOCK(p):'')+'<label class="lbl">إضافة رصيد افتتاحي للمخزون (بالقطعة)</label><div class="row" style="gap:6px"><input id="e_ostock" class="sp" inputmode="decimal" placeholder="مثال: 24 أو 0.4"><button type="button" class="btn ghost" style="width:auto;padding:8px 14px" data-a="setostock" data-id="'+p.id+'">إضافة</button></div><div class="mut">بتتسجل في سجل حركات المخزون كرصيد افتتاحي وممكن تتكرر.</div>':'<label class="lbl">رصيد افتتاحي للمخزون بالقطعة</label><input id="e_stock" inputmode="numeric" value="'+(p.stock_open!=null?esc(String(p.stock_open)):'0')+'">'+(function(){try{var ws=((window.__WH||{}).list)||[];if(ws.length<2||typeof window.__WHOPTS!=='function')return '';return '<div class="row" style="gap:6px;margin-top:6px"><span class="mut" style="font-size:12px;white-space:nowrap">المخزن</span><select id="e_stock_wh" style="margin:0;flex:1">'+window.__WHOPTS(p.stock_wh)+'</select></div>'}catch(e){return ''}})()+(typeof UNITSBLOCK==='function'?UNITSBLOCK(p):''))+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="saveprod">حفظ</button></div></div>'})(ST.edit):'';
 return '<div class="page">'+(window.__UCM370?window.__UCM370():'')+'<div class="box"><div class="row"><span class="sp">قيمة المخزون بالتكلفة</span><b>'+n(val)+' ج</b></div><div class="row"><span class="sp">قيمته بسعر البيع</span><b>'+n(sv)+' ج</b></div><div class="row"><span class="sp">فرق تقييم المخزون (سعر البيع − التكلفة)'+(MARG.nop?' (من غير '+MARG.nop+' صنف مش متسعر)':'')+'</span><b>'+n(sv-val)+' ج</b></div><div class="row mut"><span class="sp">منها أصناف سعر بيعها أقل من التكلفة</span><b>'+n(MARG.below.n)+' صنف • '+n(MARG.below.gap)+' ج</b></div></div><div class="row" style="margin-bottom:12px"><input id="pq" placeholder="بحث بالاسم أو الباركود" value="'+esc(ST.q)+'"><button type="button" class="btn ghost" style="width:52px;padding:0" data-a="scan" data-t="pq" aria-label="مسح باركود">📷</button><button class="btn am" style="width:130px" data-a="newprod">+ صنف</button></div>'+pfChips()+
 productPage78(l).map(function(p){var low=p.stock<=p.min_stock;return '<div class="box" data-a="editprod" data-id="'+p.id+'"><div class="row"><b class="sp">'+esc(p.name)+'</b>'+(p.active===false?'<span class="st s-cancelled" style="margin-inline-start:6px">موقوف</span>':'')+'<span class="st '+(p.stock<=0?'s-cancelled':low?'s-new':'s-delivered')+'">'+((window.__WHOL201&&window.__WHOL201(p,p.stock))||(n(Math.round(Number(p.stock)||0))+' قطعة'))+'</span><button class="pill" style="background:#1e2380;border:0" data-a="xcard" data-id="'+p.id+'">📄 كارت</button></div>'+(typeof WPLINE==='function'?WPLINE(p):'')+'<div class="mut">'+esc(p.cat)+' • قطعة '+n(p.piece_price)+' • كرتونة '+n(p.carton_price)+' • تكلفة '+n(p.cost)+'</div>'+(window.__UC84?window.__UC84.warn(p).map(function(w){return '<div style="color:#b45309;font-size:11.5px;font-weight:700;margin-top:4px">⚠️ '+esc(w)+'</div>'}).join(''):'')+'</div>'+((typeof can53==='function'&&can53('stock.adjust'))?'<div class="row" style="gap:6px;margin:-4px 0 12px"><input class="sp" inputmode="numeric" placeholder="الكمية الفعلية (قطعة)" data-adjq="'+p.id+'"><button class="btn ghost" style="width:auto;padding:8px 14px" data-a="xadjprod" data-id="'+p.id+'">تسوية</button>'+((typeof can53==='function'&&can53('products.manage'))?'<button class="pill" style="background:#fee2e2;border:0;color:#b91c1c" data-a="xdelprod" data-id="'+p.id+'">حذف الصنف</button>':'')+'</div>':'')}).join('')+(l.length?'':'<div class="empty">مفيش أصناف مطابقة</div>')+productMore78(l)+form+((typeof LOSSPICK!=='undefined'&&LOSSPICK)?vLossSheet():'')+'</div>'}
function ledger(c){return ST.custs.filter(function(x){return x.id===c.ledger_id})[0]}
function vCust(){try{window.T253&&window.T253('vCust')}catch(e){}var q=(ST.cuq||'').trim().toLowerCase();var debt=ST.custs.reduce(function(t,c){return t+Number(c.balance||0)},0);var e=ST.ecu;
 var unl=ST.cacc.filter(function(c){return !c.ledger_id});
 var rows=ST.custs.map(function(c){return{lid:c.id,name:c.name,phone:c.phone,email:c.email||'',addr:c.addr||'',credit_limit:c.credit_limit,credit_allowed:c.credit_allowed,blocked:c.blocked,notes:c.notes||'',balance:Number(c.balance||0),claimed:c.claimed}}).concat(unl.map(function(c){return{pid:c.id,name:c.name,phone:c.phone,email:'',addr:c.addr||'',credit_limit:c.credit_limit,credit_allowed:c.credit_allowed,blocked:c.blocked,notes:c.notes||'',balance:0,claimed:true}}));
 /* فحص ٢٢: القائمة تعرض كل العملاء — التنبيه على تكرار الموبايل بيحصل وقت الإضافة */
 var l=rows.filter(function(r){return!q||srch(r.name,q)||dmatch(r.phone,q)||dmatch(String(r.lid||''),q)});
 var form=e?'<div class="sheet" data-a="closecu"><div><h2 style="margin-top:0">'+(e.lid||e.pid?'بيانات العميل':'عميل جديد')+'</h2>'+custInfo(e)+'<label class="lbl" style="margin-top:0">الاسم</label><input id="u_name" value="'+esc(e.name)+'"><label class="lbl">الموبايل</label><input id="u_phone" inputmode="tel" value="'+esc(e.phone)+'"><label class="lbl">الإيميل (اختياري - لربط حسابه لما يسجل)</label><input id="u_email" dir="ltr" value="'+esc(e.email)+'"><label class="lbl">العنوان</label><input id="u_addr" value="'+esc(e.addr)+'"><label class="lbl"><input type="checkbox" id="u_allow" style="width:auto" '+(e.credit_allowed?'checked':'')+'> السماح بالشراء الآجل</label><label class="lbl">حد الآجل (جنيه)</label><input id="u_lim" inputmode="decimal" value="'+(e.credit_limit||0)+'"><label class="lbl">ملاحظات</label><input id="u_notes" value="'+esc(e.notes||'')+'"><label class="lbl">رصيد افتتاحي جديد (اختياري)</label><input id="u_open" inputmode="decimal" placeholder="موجب = على العميل • سالب = لصالحه"><div class="mut" style="margin-top:-4px">'+(e.ob!=null?'إجمالي الافتتاحي الحالي: '+n(e.ob)+' ج • ':'')+'كل إضافة بتتسجل لوحدها وبتتجمع على الإجمالي.</div><label class="lbl"><input type="checkbox" id="u_blk" style="width:auto" '+(e.blocked?'checked':'')+'> إيقاف الحساب (منع الطلبات)</label>'+(e.lid||e.pid?'':'<div class="mut" style="margin-top:6px">لو العميل سجّل لاحقًا بنفس الموبايل أو الإيميل، حسابه هيتربط تلقائي بالرصيد ده.</div>')+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="savecu">حفظ</button><button class="btn ghost" style="margin-top:8px" data-a="closecu">إلغاء</button>'+(e.pid&&!e.lid?'<div class="hr"></div><button class="btn ghost" style="margin-top:8px" data-a="linkled77">ربط بحساب الدفتر</button><div id="linkled77box"></div>':'')+(e.lid&&(ST.cacc||[]).some(function(c){return c&&!c.ledger_id})?'<div class="hr"></div><button class="btn ghost" style="margin-top:8px" data-a="linkapp78">ربط بحساب التطبيق</button><div id="linkled77box"></div>':'')+(e.lid?'<br><button class="btn ghost" style="margin-top:8px" data-a="cudel30" data-id="'+e.lid+'">حذف العميل</button>':'')+(has('accounts')&&(e.lid||e.pid)?'<div class="hr"></div><label class="lbl" style="margin-top:0">تسجيل دفعة مستلمة من العميل</label><input id="u_pay" inputmode="decimal" placeholder="المبلغ"><br><br><button class="btn am" data-a="collect">تسجيل الدفعة</button>':'')+'</div></div>':'';
 return '<div class="page"><div class="box cuDebt482" style="width:100%;padding:8px 12px;margin:0 0 8px;display:flex;flex-wrap:nowrap;align-items:center;justify-content:space-between;gap:10px;min-height:0"><small class="mut" style="margin:0;line-height:1.2;white-space:nowrap;font-size:12px">إجمالي ديون العملاء</small><div class="total" style="font-size:18px;line-height:1.2;white-space:nowrap">'+n(debt)+' ج</div></div><div class="cuBtns483" style="display:flex;gap:6px;margin:0 0 8px;width:100%"><div data-a="cuprint" style="flex:1 1 0;min-width:0;height:38px;line-height:38px;text-align:center;border-radius:12px;border:1.5px solid #1e2380;background:#fff;color:#1e2380;font-weight:800;font-size:12.5px;overflow:hidden;white-space:nowrap;cursor:pointer">🖨️ طباعة القائمة</div><div data-a="dupopen" style="flex:1 1 0;min-width:0;height:38px;line-height:38px;text-align:center;border-radius:12px;border:1.5px solid #1e2380;background:#fff;color:#1e2380;font-weight:800;font-size:12.5px;overflow:hidden;white-space:nowrap;cursor:pointer">🧩 دمج المكررين</div><div data-a="newcu" style="flex:1 1 0;min-width:0;height:38px;line-height:38px;text-align:center;border-radius:12px;background:linear-gradient(135deg,#f59e0b,#b45309);color:#3a2600;font-weight:800;font-size:12.5px;overflow:hidden;white-space:nowrap;cursor:pointer">+ عميل</div></div><input id="cuq" placeholder="ابحث بالاسم أو الموبايل" value="'+esc(ST.cuq||'')+'" style="margin:12px 0"><h2>العملاء ('+l.length+')</h2>'+(((function(){var _a=(ST.custs||[]).concat(unl||[]),_k={},_d=0;_a.forEach(function(c){var _p=String(c.phone||'').replace(/\D/g,'');var _n2=String(c.name||'').trim().toLowerCase();var _kk=_p?('p:'+_p):('n:'+_n2);if(_k[_kk]){_d++}else{_k[_kk]=1}});window.__CUPDUP={rows:_a.length,dup:_d};return _d>0})())?'<div class="mut" style="font-size:12px;margin:-4px 0 8px">'+n((window.__CUPDUP||{}).rows||0)+' صف في القاعدة، فيهم '+n((window.__CUPDUP||{}).dup||0)+' مكرر بنفس الموبايل أو الاسم — بيتحسبوا عميل واحد</div>':'')+(l.map(function(c){return '<div class="box" data-a="editcu" data-lid="'+(c.lid||'')+'" data-pid="'+(c.pid||'')+'"><div class="row"><b class="sp">'+esc(c.name||'بدون اسم')+'</b>'+(c.blocked?'<span class="st s-cancelled">موقوف</span>':'')+'<b style="color:'+(c.balance>0?'#b91c1c':'#1e2380')+'">'+n(c.balance)+' ج</b></div><div class="mut">'+esc(c.phone)+(c.addr?' • '+esc(c.addr):'')+'</div><div style="margin-top:6px">'+(c.claimed?'<span class="st s-delivered">مسجل بالتطبيق</span> ':'<span class="st s-new">مضاف يدويًا</span> ')+(c.credit_allowed&&c.credit_limit>0?'<span class="st s-approved">آجل حتى '+n(c.credit_limit)+'</span>':'<span class="st s-cancelled">كاش فقط</span>')+(c.lid?' <button class="pill" style="background:#1e2380;border:0" data-a="xstm" data-k="c" data-id="'+c.lid+'">📒 كشف حساب</button>':'')+'</div></div>'}).join('')||('<div class="empty">'+((String(ST.cuq||'').trim())?'مفيش نتائج مطابقة للبحث':'لسه مفيش عملاء')+'</div>'))+(window.__vDupPanel?window.__vDupPanel():'')+form+'</div>'}
function vBan(){var e=ST.ebn;var form=e?'<div class="sheet" data-a="closeban"><div><h2 style="margin-top:0">'+(e.id?'تعديل بانر':'بانر جديد')+'</h2><label class="lbl" style="margin-top:0">العنوان</label><input id="b_title" value="'+esc(e.title)+'"><label class="lbl">سطر فرعي</label><input id="b_sub" value="'+esc(e.sub)+'"><label class="lbl">صورة البانر (اختياري)</label>'+upBlock('b_img','banners',e.image_url||'')+'<label class="lbl">لون الخلفية (لو مفيش صورة)</label><input id="b_color" dir="ltr" value="'+esc(e.color)+'"><label class="lbl">يفتح قسم (اسم القسم)</label><input id="b_cat" value="'+esc(e.link_cat)+'"><label class="lbl">أو يفتح رابط</label><input id="b_url" dir="ltr" value="'+esc(e.link_url)+'"><label class="lbl">الترتيب</label><input id="b_sort" inputmode="numeric" value="'+(e.sort||0)+'"><label class="lbl"><input type="checkbox" id="b_act" style="width:auto" '+(e.active?'checked':'')+'> ظاهر للعملاء</label>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="saveban">حفظ</button>'+(e.id?'<br><button class="btn ghost" data-a="delban">حذف</button>':'')+'</div></div>':'';
 return '<div class="page"><button class="btn am" data-a="newban">+ بانر جديد</button><br>'+(ST.banners.map(function(b){return '<div class="box" data-a="editban" data-id="'+b.id+'"><div class="row"><div style="width:54px;height:36px;border-radius:9px;background:'+(b.image_url?'url('+esc(b.image_url)+') center/cover':esc(b.color))+'"></div><b class="sp">'+esc(b.title)+'</b>'+(b.active?'':'<span class="st s-cancelled">مخفي</span>')+'</div><div class="mut">'+esc(b.sub)+'</div></div>'}).join('')||'<div class="empty">مفيش بانرات. البانر بيظهر أعلى صفحة العميل.</div>')+form+'</div>'}
function vRep0(){return '<div class="page"><h2>الفريق</h2><div class="box"><div class="mut">أنشئ حساب الموظف من هنا. كلمة السر بتتبعت بأمان للسيرفر ومش بتتخزن على الجهاز. اختر الوظيفة قبل ملء البيانات.</div><label class="lbl">الإيميل</label><input id="r_email" type="email" dir="ltr" autocomplete="off"><label class="lbl">كلمة سر الموظف (8 أحرف على الأقل)</label><input id="r_password" type="password" dir="ltr" autocomplete="new-password"><label class="lbl">الاسم</label><input id="r_name"><label class="lbl">الموبايل</label><input id="r_phone" inputmode="tel"><label class="lbl">الوظيفة</label><div class="opts" style="flex-wrap:wrap">'+JOBS.map(function(j){return '<button data-a="rjob" data-v="'+j[0]+'" class="'+((ST.rjob||'rep')===j[0]?'on':'')+'">'+j[1]+'</button>'}).join('')+'</div><div class="mut" style="font-size:12px;margin:2px 0 8px">'+JOBS.filter(function(j){return j[0]===(ST.rjob||'rep')})[0][2]+'</div>'+((ST.rjob||'rep')==='rep'?'<label class="lbl">نسبة العمولة %</label><input id="r_comm" inputmode="decimal" value="0">':'<label class="lbl">الصلاحيات</label>'+Object.keys(PERMS).map(function(k){return '<label style="display:block;margin:6px 0"><input type="checkbox" class="pm" value="'+k+'"'+(JOBPERMS[ST.rjob||'rep'].indexOf(k)>=0?' checked':'')+' style="width:auto"> '+PERMS[k]+'</label>'}).join(''))+(ST.okmsg?'<div class="box" style="background:#e8f5e9;color:#166534;font-weight:700;border-color:#166534">'+esc(ST.okmsg)+'</div>':'')+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="addrep">إضافة</button></div>'+ST.reps.map(function(r){var d=ST.orders.filter(function(o){return o.rep_id===r.id&&o.status==='delivered'});var tot=d.reduce(function(t,o){return t+Number(o.total)},0);return '<div class="box"><div class="row"><b class="sp">'+esc(r.name)+'</b><span class="st '+(r.active?'s-delivered':'s-cancelled')+'">'+roleLbl(r.role)+(r.active?'':' (موقوف)')+'</span></div><div class="mut">'+esc(r.phone)+'</div>'+(r.role==='rep'?'<div class="mut">سلّم '+d.length+' طلب بإجمالي '+n(tot)+' ج • عمولة '+n(tot*r.commission/100)+' ج</div>':'<div class="mut">'+(r.perms||[]).map(function(k){return PERMS[k]}).join('، ')+'</div>')+'<button class="btn ghost" style="margin-top:8px" data-a="tgl" data-id="'+r.id+'" data-v="'+(r.active?'0':'1')+'">'+(r.active?'إيقاف الحساب':'تفعيل الحساب')+'</button></div>'}).join('')+'<div class="box mut">لينك دخول المناديب: rep.html في نفس موقعك.</div></div>'}

var JOBS=[['owner','مالك','كل حاجة: كل الصلاحيات + إدارة الفريق والإعدادات والنسخ الاحتياطي'],['manager','مدير','كل صلاحيات التشغيل (طلبات ومنتجات ومخزون وحسابات) من غير إدارة الفريق والإعدادات'],['accountant','محاسب','الحسابات والعملاء والخزينة والتقارير بس'],['storekeeper','أمين مخزن','المنتجات والمخزون والمشتريات والجرد بس'],['cashier','كاشير','فواتير البيع والتحصيل والعملاء بس'],['orderclerk','موظف طلبات','استقبال الطلبات واعتمادها وتعيينها للمناديب بس'],['rep','مندوب توصيل','تطبيق المندوب: استلام وتسليم الطلبات بس'],['price','قارئ الأسعار','شاشة استعلام الأسعار بالباركود بس']];
var JOBPERMS={owner:['orders','products','banners','customers','accounts','inventory'],manager:['orders','products','banners','customers','accounts','inventory'],accountant:['accounts','customers'],storekeeper:['products','inventory'],cashier:['accounts','customers'],orderclerk:['orders','customers'],rep:[],price:[]};

function custListPrintHtml(){var q=(ST.cuq||'').trim().toLowerCase();var unl=ST.cacc.filter(function(c){return !c.ledger_id});
 var rows=ST.custs.map(function(c){return{name:c.name,phone:c.phone,addr:c.addr||'',balance:Number(c.balance||0)}}).concat(unl.map(function(c){return{name:c.name,phone:c.phone,addr:c.addr||'',balance:0}}));
 var l=rows.filter(function(r){return!q||srch(r.name,q)||dmatch(r.phone,q)||dmatch(String(r.lid||''),q)});
 l.sort(function(a,b){return (b.balance)-(a.balance)});
 var tot=l.reduce(function(t,r){return t+Math.max(0,r.balance)},0);
 var trs=l.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td>'+esc(r.name||'')+'</td><td dir="ltr">'+esc(r.phone||'')+'</td><td>'+esc(r.addr||'-')+'</td><td style="color:'+(r.balance>0?'#b91c1c':'#1e2380')+';font-weight:bold">'+n(r.balance)+' ج</td></tr>'}).join('');
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كشف العملاء</title><style>body{font-family:Tahoma,Arial;padding:18px;color:#111}h1{margin:0;color:#0a0c26;font-size:22px}.mut{color:#666;font-size:13px}table{width:100%;border-collapse:collapse;margin:14px 0}td,th{border:1px solid #ccc;padding:7px 8px;text-align:right;font-size:13px}th{background:#0a0c26;color:#fff}tfoot td{font-weight:bold;background:#e8e9f3}@page{size:A4;margin:12mm}</style></head><body><h1>اورفكس Orvix</h1><div class="mut">كشف العملاء - '+new Date().toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'})+' - عدد العملاء: '+l.length+'</div><table><thead><tr><th>#</th><th>الاسم</th><th>الموبايل</th><th>العنوان</th><th>الرصيد (عليه)</th></tr></thead><tbody>'+trs+'</tbody><tfoot><tr><td colspan="4">إجمالي ديون العملاء</td><td>'+n(tot)+' ج</td></tr></tfoot></table></body></html>'}

function vSum(){var t=dsr(new Date());
 var sl=X.sales||[];
 var tS=sl.filter(function(x){return x.d===t&&!x.cancelled});
 var onl=tS.filter(function(x){return x.order_id}),csh=tS.filter(function(x){return !x.order_id});
 var sum=function(l){return l.reduce(function(a,x){return a+Number(x.total)},0)};
 var tOrd=ST.orders.filter(function(o){try{return mkCairoDate(new Date(o.created_at))===t}catch(e){return false}});
 var ops=tS.length+tOrd.length;
 var basket=tS.length?sum(tS)/tS.length:0;
 var wait=(ST.cacc||[]).filter(function(c){return !c.ledger_id}).length;
 var days=[],i;for(i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);days.push(dsr(d))}
 var byD={};sl.forEach(function(x){if(!x.cancelled)byD[x.d]=(byD[x.d]||0)+Number(x.total)});
 var mx=Math.max.apply(null,days.map(function(d){return byD[d]||0}).concat([1]));
 var bars=days.map(function(d){var v=byD[d]||0;var h=Math.max(4,Math.round(v/mx*72));return '<div style="flex:1;text-align:center"><div style="height:80px;display:flex;align-items:flex-end;justify-content:center"><div style="width:70%;height:'+h+'px;background:#1e2380;border-radius:6px 6px 0 0"></div></div><div class="mut" style="font-size:10px">'+d.slice(5)+'</div><div style="font-size:10px;font-weight:700">'+(v?n(v):'')+'</div></div>'}).join('');
 var latest=ST.orders.slice(0,6).map(function(o){return '<div class="row" style="padding:7px 0;border-bottom:1px solid #eee"><div class="sp"><b>'+esc(o.name)+'</b><div class="mut" style="font-size:11px">'+esc(o.id)+' • '+(function(){try{return mkCairoDate(new Date(o.created_at))}catch(e){return String(o.created_at||'').slice(0,10)}})()+'</div></div><b>'+n(o.total)+' ج</b><span class="st s-'+o.status+'">'+LBL[o.status]+'</span></div>'}).join('');
 var card=function(t,v,sub){return '<div class="box" style="text-align:center"><small class="mut">'+t+'</small><div class="total">'+v+'</div>'+(sub?'<div class="mut" style="font-size:11px">'+sub+'</div>':'')+'</div>'};
 return '<div class="page"><h2>ملخص التطبيق</h2>'
 +'<div class="row" style="gap:8px">'+card('عمليات اليوم',ops,'طلبات + فواتير')+'</div>'
 +'<div class="box"><b>مبيعات اليوم</b><div class="hr"></div><div class="row"><span class="sp">أونلاين (من التطبيق)</span><b>'+n(sum(onl))+' ج</b></div><div class="row"><span class="sp">كاشير (من المحل)</span><b>'+n(sum(csh))+' ج</b></div><div class="row" style="border-top:1px solid #eee;padding-top:6px"><span class="sp">الإجمالي</span><b>'+n(sum(tS))+' ج</b></div><div class="row"><span class="sp">متوسط السلة</span><b>'+n(Math.round(basket))+' ج</b></div></div>'
 +'<div class="box"><b>مبيعات آخر 7 أيام</b><div class="hr"></div><div style="display:flex;gap:4px;direction:ltr">'+bars+'</div></div>'
 +'<div class="box"><b>أحدث الطلبات</b><div class="hr"></div>'+(latest||(ST.ordersReady?'<div class="mut">مفيش طلبات لسه</div>':'<div class="mut">جاري تحميل الطلبات…</div>'))+'</div></div>'}
function vRpt0(){var d=ST.orders.filter(function(o){return o.status==='delivered'});var tot=d.reduce(function(t,o){return t+Number(o.total)},0);var cr=d.filter(function(o){return o.pay==='credit'}).reduce(function(t,o){return t+Number(o.total)},0);var by={};d.forEach(function(o){(o.items||[]).forEach(function(i){var k=i.pid||('n:'+i.name);var x=by[k]||(by[k]={pid:i.pid,name:i.name,rev:0});x.rev+=Number(i.price)*Number(i.q)})});
 var top=Object.keys(by).map(function(k){return by[k]}).sort(function(a,b){return b.rev-a.rev}).slice(0,8);var low=ST.prods.filter(function(p){return p.active!==false&&Number(p.min_stock)>0&&Number(p.stock)<=Number(p.min_stock)});
 return '<div class="page"><h2>التقارير</h2><div class="box"><div class="row"><span class="sp">طلبات مسلّمة</span><b>'+d.length+'</b></div><div class="row"><span class="sp">إجمالي المبيعات المسلّمة</span><b>'+n(tot)+' ج</b></div><div class="row"><span class="sp">منها آجل</span><b>'+n(cr)+' ج</b></div></div><div class="box"><b>الأكثر مبيعاً</b><div class="hr"></div>'+(top.map(function(x){return '<div class="row"'+(x.pid?' data-a="xcard" data-id="'+x.pid+'" style="cursor:pointer"':'')+'><span class="sp">'+esc(x.name)+'</span><span>'+n(x.rev)+' ج</span></div>'}).join('')||'<span class="mut">لسه مفيش بيانات</span>')+'</div><div class="box"><b>أصناف قربت تخلص</b><div class="hr"></div>'+(low.map(function(p){return '<div class="row" data-a="xcard" data-id="'+p.id+'" style="cursor:pointer"><span class="sp">'+esc(p.name)+'</span><span>'+__WH201(p,p.stock)+'</span></div>'}).join('')||'<span class="mut">كله تمام</span>')+'</div></div>'}







function __mkCards(w){
 try{
  if(!w)return;
  try{ var _hd=(w.querySelectorAll?w.querySelectorAll('.mktblhead'):[]); for(var _q=0;_q<_hd.length;_q++){ _hd[_q].style.setProperty('display','none','important'); } }catch(e){}
  var rows=w.querySelectorAll('.mkitems > .box');
  for(var i=0;i<rows.length;i++){
   var r=rows[i];
   try{ r.classList.remove('box'); }catch(e){}
   if(!r.classList.contains('mkline'))r.classList.add('mkline');
   if(!r.classList.contains('mk4row'))r.classList.add('mk4row');
   try{ r.style.removeProperty('display'); r.style.removeProperty('height'); r.style.removeProperty('max-height'); r.style.removeProperty('padding'); }catch(e){}
   var ks=r.children;
   for(var k=0;k<ks.length;k++){
    var c=ks[k];
    if(c.classList&&c.classList.contains('row')){
     c.style.setProperty('display','contents','important');
    }
   }
  }
 }catch(e){}
}
function __mkMount(root,h){
 var reuse=(window.__MK_REUSE!==false);
 var keep=null;
 try{ keep=document.querySelector('.page.mkwin')||document.querySelector('.mkwin'); }catch(e){}
 root.innerHTML=h;
 try{
  if(reuse&&keep&&keep.querySelector('.mkwinhead')){
   var np=root.querySelector('.page');
   if(np&&np!==keep&&(np.querySelector('.mkentry')||np.querySelector('#pos_scan')||np.querySelector('.mkitems'))){
    var s2=keep.querySelector('.mkitems'), top2=s2?s2.scrollTop:0, wy=window.scrollY;
    keep.innerHTML=np.innerHTML;
    keep.className=np.className;
    if(np.parentNode)np.parentNode.replaceChild(keep,np);
    var s3=keep.querySelector('.mkitems'); if(s3&&top2)s3.scrollTop=top2;
    if(wy)window.scrollTo(0,wy);
    window.__mkMountHeal=(window.__mkMountHeal||0)+1;
   }
  }
 }catch(e){ window.__mkMountErr2=String(e&&e.message||e); }
 try{ var _mkIt=document.querySelector('.mkitems')||document.querySelector('.app .mkitems'); __mkCards(_mkIt||document.querySelector('.page.mkwin')||document.querySelector('.mkwin')); }catch(e){} try{ window.__mkWh271&&window.__mkWh271(); window.__mkWh272&&window.__mkWh272(); window.__mkKillInlineUnit&&window.__mkKillInlineUnit(); window.__mkWh273&&window.__mkWh273(); window.__mkWh274&&window.__mkWh274(); window.__mkWh275&&window.__mkWh275(); window.__mkWh276&&window.__mkWh276(); }catch(e){}
}
function render(){try{window.T253&&window.T253('render:top')}catch(e){}try{if(window.__G92busy&&window.__G92busy()){try{if(window.__G92pend)window.__G92pend()}catch(e){}return}}catch(e){}try{window.__XCH=xchange;window.__VCNT=vCount}catch(e){}var root=$('.app');var fid=R.activeElement&&R.activeElement.id,pos=null;try{pos=R.activeElement.selectionStart}catch(e){}var h;
 if(!ST.sess)h=(ST.needProf&&window.__vNoProf)?window.__vNoProf():vLogin();else if(!ST.role)h=(ST.needProf&&window.__vNoProf)?window.__vNoProf():((MODE!=='rep'&&!ST.adminExists)?vClaim():vSplash());else if(window.__ROLE_FILE_LOCK&&String(ST.role)!==String(window.__ROLE_FILE_LOCK)){h='<div class="page"><h2>الملف ده مش لحسابك</h2><div class="mut">الملف ده مخصص لدور '+({cashier:'الكاشير',manager:'المدير',storekeeper:'أمين المخزن',accountant:'المحاسب',orderclerk:'مسؤول الطلبات'}[window.__ROLE_FILE_LOCK]||window.__ROLE_FILE_LOCK)+'. سجّل خروج وادخل بالحساب الصح.</div><br><button class="btn" data-a="logout">خروج</button></div>'}
  else if(MODE==='rep'?ST.role!=='rep':['admin','manager','accountant','storekeeper','cashier','orderclerk'].indexOf(ST.role)<0){saveSess(null);ST.role=null;ST.prof=null;h=vLogin()}else{var tabs=ST.role==='rep'?[['ord','الطلبات'],['day','حساب اليوم'],['set','الإعدادات']]:[(has('accounts')||has('inventory'))&&ST.role!=='orderclerk'?['home','الرئيسية']:0,ST.role==='admin'?['sum','ملخص التطبيق']:0,has('orders')?['ord','الطلبات']:0,(has('accounts')&&(can53('sales.create')||can53('sales.history')))?['sale','المبيعات']:0,(has('inventory')&&ST.role!=='cashier')?['buy','المشتريات']:0,has('accounts') &&can53('treasury.view')?['money','الخزينة']:0,has('accounts') &&can53('treasury.view')?['budget','الميزانية العامة']:0,has('inventory')?['whadm','إدارة المخازن']:0,(ST.role==='admin'||ST.role==='manager')?['dsc','سجل التلاعب']:0,has('inventory')?['units94','إدارة الوحدات']:0,has('products')||has('inventory')?['prod','المنتجات']:0,has('inventory')?['count','الجرد']:0,has('customers')||has('accounts')?['cust','العملاء']:0,has('banners')?['ban','البنرات']:0,has('banners')?['coup','الكوبونات']:0,has('banners')?['ofr','العروض']:0,ST.role==='admin'?['rep','الفريق']:0,ST.role==='admin'?['users','المستخدمين']:0,ST.role==='admin'?['faq','الأسئلة الشائعة']:0,ST.role==='admin'?['bak','النسخ الاحتياطي']:0,ST.role==='admin'?['ctl','لوحة التحكم']:0,ST.role==='admin'?['push','إرسال تنبيهات']:0,has('orders')||has('accounts')?['rpt','التقارير']:0].filter(Boolean);
  if(!tabs.some(function(t){return t[0]===ST.tab}))ST.tab=tabs[0]?tabs[0][0]:'ord';
  var body=ST.role==='rep'?vRepAny():ST.tab==='dsc'?(window.__vDsc?window.__vDsc():''):ST.tab==='whadm'?(typeof vWhAdm90==='function'?vWhAdm90():vProd()):ST.tab==='units94'?(typeof unitsTab94==='function'?unitsTab94():''):ST.tab==='sum'?vSum():ST.tab==='faq'?vFaq():ST.tab==='bak'?vBak():ST.tab==='prod'?vProd():ST.tab==='cust'?vCust():ST.tab==='ban'?vBan():ST.tab==='rep'?vRep():ST.tab==='users'?vUsers():ST.tab==='ofr'?vOfr():ST.tab==='coup'?vCoup():ST.tab==='rpt'?vRpt():ST.tab==='ctl'?vCtl():ST.tab==='home'?vHome():ST.tab==='sale'?vSale():ST.tab==='buy'?(ST.role==='cashier'?(typeof __noBuy157==='function'?__noBuy157():'<div class="page"><h2>المشتريات</h2><div class="empty">الشاشة دي مش متاحة لحساب الكاشير.</div></div>'):vBuy()):ST.tab==='money'?vMoney():ST.tab==='budget'?vBudget():ST.tab==='count'?vCount():ST.tab==='push'?(typeof vPushAnn==='function'?vPushAnn():''):vOrd();
  var ttl=(tabs.filter(function(t){return t[0]===ST.tab})[0]||['',''])[1];
  var G=[['الرئيسية',['home','sum','ord']],['المبيعات',['sale','cust']],['المشتريات',['buy']],['الخزينة',['money','budget']],['المخزون',['whadm','units94','prod','count']],['التقارير',['rpt','dsc']],['الإعدادات',['ctl','ban','coup','ofr','rep','users','faq','bak']]];
  var drawer=X.menu?'<div class="dov" data-a="xmenu"><div class="drw" data-stop="1"><div class="dh">'+logo()+'<div><b>اورفكس Orvix</b><small>'+(ST.prof&&ST.prof.name?esc(ST.prof.name)+' • ':'')+roleLbl(ST.role)+'</small></div></div><button class="di" data-a="shiftgo54" style="font-weight:bold;background:#eceef8;border-radius:12px">ورديات الكاشير</button>'+G.map(function(g){var its=g[1].map(function(k){return tabs.filter(function(t){return t[0]===k})[0]}).filter(Boolean);if(!its.length)return '';return '<div class="dg">'+g[0]+'</div>'+its.map(function(t){return '<button class="di '+(ST.tab===t[0]?'on':'')+'" data-a="xgo" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')}).join('')+'<button class="di" data-a="reload">تحديث البيانات من السيرفر (من غير نسخة احتياطية)</button><button class="di" data-a="logout">تسجيل خروج</button></div></div>':'';
  if(ST.role==='rep')h=repShell(body);
  else h='<div class="hero" style="padding-bottom:18px"><div class="top"><button class="pill" data-a="xmenu" style="font-size:18px;padding:6px 12px">☰</button><div class="brand"><b>'+ttl+'</b><small>اورفكس Orvix</small></div><span class="sp"></span><button class="pill" data-a="xhelp">؟ مساعدة</button> <button class="pill" data-a="reload">تحديث</button></div></div>'+body+drawer+hpSheet()}
 root.style.paddingBottom='20px';__mkMount(root,h);if(fid){var e=$('#'+fid);if(e){e.focus();try{e.setSelectionRange(pos,pos)}catch(x){}}}}
function val(id){var e=$('#'+id);return e?e.value.trim():''}
function done(msg){ST.err='';render();if(msg)toast(msg);window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()}).catch(function(){window.__LIGHT=0;toast('اتحفظ، لكن تحديث الشاشة فشل — متكررش الحفظ');render()})}
function fail(x){ST.err=tr(x.message);ST.busy=false;window.__STBUSY=0;render()}
function has(p){var _d={storekeeper:['orders.view','orders.manage','customers.view']};return ST.role==='admin'||(['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(ST.role)>=0&&((ST.prof&&(ST.prof.perms||[]).indexOf(p)>=0)||((_d[ST.role]||[]).indexOf(p)>=0)))}
var A=window.__MK_A={tab:function(d){if(d.v==='users')loadUsers();if(d.v==='coup')loadCoup();if(d.v==='ofr')loadOfr();if(d.v==='rep')loadInv();ST.tab=d.v;ST.err='';ST.edit=null;render()},filt:function(d){ST.filt=d.v;render()},reload:function(){window.__LIGHT=0;loadAll().then(function(){render();toast('تم التحديث')})},
 logout:function(){saveSess(null);ST.role=null;render()},
 login:function(){var e=val('a_email'),p=$('#a_pass').value;ST.err='';var _keep=function(){try{var a=document.getElementById('a_email');if(a&&!a.value&&e)a.value=e;var b=document.getElementById('a_pass');if(b&&!b.value&&p)b.value=p;}catch(x){}};api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:e,password:p},anon:true}).then(function(s){saveSess(s);return loadRole().then(loadAll)}).then(render).catch(function(er){fail(er);setTimeout(_keep,0);setTimeout(_keep,120)})},
 claim:function(){rpc('claim_admin').then(function(ok){if(!ok){ST.adminExists=true;ST.err='فيه مدير بالفعل'}return loadRole().then(loadAll)}).then(render).catch(fail)},
 st:function(d){if(window.__STBUSY)return;if(d.v==='cancelled'){var _o0=ST.orders.filter(function(x){return x.id===d.id})[0];var _rs=prompt('سبب الرفض / الإلغاء؟ (إلزامي — بيتسجل في سجل التلاعب)','');if(_rs===null)return;_rs=String(_rs||'').trim();if(_rs.length<3){ST.err='اكتب سبب الإلغاء (3 حروف على الأقل)';return render()}if(!confirm('إلغاء الطلب '+(d.id||'')+'؟ مش هينفع ترجعه.'))return;window.__STBUSY=1;if(typeof voidLog==='function'){try{voidLog('order_cancelled',{order_id:d.id,reason:String(_rs||''),total:(_o0&&_o0.total)||0,status:(_o0&&_o0.status)||''})}catch(e){}}}var b={p_id:d.id,p_status:d.v};if(d.v==='approved'){var sl=val('slot_'+d.id);if(sl)b.p_slot=sl}var _o=ST.orders.filter(function(x){return x.id===d.id})[0];if(_o){_o.status=d.v;if(b.p_slot)_o.delivery_slot=b.p_slot;render()}__ORD(d.id,{status:d.v,slot:(b&&b.p_slot)||null}).then(function(){window.__STBUSY=0;return done('تم')}).catch(function(_e9){window.__STBUSY=0;try{api('/rest/v1/orders?id=eq.'+d.id+'&select=status').then(function(_r9){var _s9=(_r9&&_r9[0]&&_r9[0].status)||'';if(String(_s9)===String(d.v)){done('تم')}else{fail(_e9)}}).catch(function(){fail(_e9)})}catch(_x9){window.__STBUSY=0;fail(_e9)}})},
 assign:function(d){var r=val('rep_'+d.id);if(!r){ST.err='اختار مندوب';return render()}if(window.__ASG77)return window.__ASG77(d.id,r,false);var _o=ST.orders.filter(function(x){return x.id===d.id})[0];if(_o){_o.status='assigned';_o.rep_id=r;var _rp=ST.reps.filter(function(x){return x.id===r})[0];if(_rp)_o.rep=_rp.name;render()}__ORD(d.id,{status:'assigned',rep:r}).then(function(){return done('تم التعيين')}).catch(function(e){fail(e);try{loadAll().then(function(){render()}).catch(function(){})}catch(x){}})},
chrep:function(d){var r=val('chrep_'+d.id);if(!r){ST.err='اختار مندوب';return render()}if(window.__ASG77)return window.__ASG77(d.id,r,true);var o=ST.orders.filter(function(x){return x.id===d.id})[0];if(o&&o.rep_id===r){toast('الطلب مع المندوب ده بالفعل');return}if(o){o.status='assigned';o.rep_id=r;var _rp2=ST.reps.filter(function(x){return x.id===r})[0];if(_rp2)o.rep=_rp2.name;render()}__ORD(d.id,{status:'assigned',rep:r}).then(function(){return done('تم تغيير المندوب')}).catch(function(e){fail(e);try{loadAll().then(function(){render()}).catch(function(){})}catch(x){}})},
 unrep:function(d){var o=ST.orders.filter(function(x){return x.id===d.id})[0];if(!confirm('إلغاء إسناد الطلب؟ هيرجع «معتمد» من غير مندوب.'))return;api('/rest/v1/orders?id=eq.'+d.id,{method:'PATCH',body:{status:'approved',rep_id:null}}).catch(function(e){return rpc('rep_set_status',{p_id:d.id,p_status:'approved'})}).then(function(){return done('تم إلغاء الإسناد')}).catch(fail)},
 deliver:function(d){rpc('rep_set_status',{p_id:d.id,p_status:'delivered'}).then(function(){return done('تم التسليم')}).catch(fail)},
 newprod:function(){ST.edit={name:'',cat:'عام',piece_price:'',carton_price:'',per:1,cost:'',min_stock:0};ST.err='';render()},
 xadjprod:function(d){var p=ST.prods.filter(function(x){return String(x.id)===String(d.id)})[0];if(!p)return;var el=document.querySelector('[data-adjq="'+d.id+'"]');var raw=el?String(el.value||'').trim():'';if(raw===''){ST.err='اكتب الكمية الفعلية الأول';return render()}var q=Number(raw);if(!isFinite(q)||q<0){ST.err='اكتب كمية صحيحة (صفر أو أكتر)';return render()}var __wv=(typeof WHSTK==='function'?WHSTK(p):null);if(__wv==null&&!(typeof __WHSOK==='function'&&__WHSOK())){ST.err='رصيد المخزن مش متاح دلوقتي — اضغط تحديث وجرّب تاني';return render()}if(__wv==null)__wv=0;var cur=Number(__wv)||0;var dq=q-cur;if(dq===0){toast('مفيش فرق في الصنف ده');return}if(!confirm('تسوية «'+p.name+'» من '+n(cur)+' لـ '+n(q)+' قطعة في مخزن «'+(typeof WHNM==='function'?WHNM():'—')+'»؟'))return;ST.busy=true;ST.err='';render();rpc('stock_adjust',{p_pid:+p.id,p_delta:dq,p_type:'adjustment',p_note:'تسوية مخزون'}).then(function(){ST.busy=false;return done('تمت تسوية المخزون')}).catch(function(e){ST.busy=false;ST.err=/42501|permission|not allowed|row-level security/i.test(String((e&&e.message)||e))?'مش مسموح لك تسوّي المخزون':'تعذّرت تسوية المخزون، جرّب تاني';render()})},
 xdelprod:function(d){var p=ST.prods.filter(function(x){return String(x.id)===String(d.id)})[0];if(!p)return;if(!confirm('حذف الصنف «'+p.name+'» نهائي؟ مش هيرجع تاني.'))return;ST.busy=true;ST.err='';render();api('/rest/v1/products?id=eq.'+p.id,{method:'DELETE',prefer:'return=representation'}).then(function(r){ST.busy=false;if(!r||!r.length){ST.err='الصنف ماحصلش حذفه — الصلاحية أو الصنف مرتبط بحركات';render();return}ST.prods=(ST.prods||[]).filter(function(x){return String(x.id)!==String(p.id)});ST.err='';render();toast('تم حذف الصنف')}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e);ST.err=/23503|foreign key|violates/i.test(m)?'الصنف ده متسجل في فواتير أو حركات، مش بينفع يتحذف — تقدر توقفه من التعديل.':'تعذّر حذف الصنف، جرّب تاني';render()})},
 editprod:function(d){ST.edit=ST.prods.filter(function(p){return String(p.id)===d.id})[0];ST.err='';render()},
 closeedit:function(d,ev){if(ev.target.getAttribute('data-a')==='closeedit'){ST.edit=null;render()}},
 saveprod:function(){var p=ST.edit,b={name:val('e_name'),cat:val('e_cat')||'عام',piece_price:__NUMP(val('e_pp')),carton_price:__NUMP(val('e_cp')),per:Math.max(1,Math.round(__NUMP(val('e_per')))||1),cost:__NUMP(val('e_cost')),min_stock:Math.round(__NUMP(val('e_min')))||0,exp:val('e_exp')||null,image_url:val('e_img'),barcode:val('e_bc').trim()||genBc(),featured:!!$('#e_feat').checked,description:val('e_desc')};if(!b.name){ST.err='اكتب اسم الصنف';return render()}
  var go=p.id?api('/rest/v1/products?id=eq.'+p.id,{method:'PATCH',body:b}).then(function(){var adj=__NUMP(val('e_adj'));if(!isFinite(adj))adj=0;adj=Math.round(adj*1000)/1000;return adj?rpc('stock_adjust',{p_pid:p.id,p_delta:adj,p_type:'adjustment',p_note:'تعديل يدوي'}):0}):(function(){var os=Math.round((__NUMP(val('e_stock'))||0)*1000)/1000;window.__OPEN_STK=os;return api('/rest/v1/products?select=id',{method:'POST',prefer:'return=representation',body:Object.assign(b,{stock:0})}).then(function(rr){window.__OPEN_ID=(rr&&rr[0]&&rr[0].id)||null;try{if(window.__U3&&__U3.pending)__U3.applyTo((rr&&rr[0]&&rr[0].id)||null)}catch(e){}return rr})})();
  go.then(function(){var os=p.id?0:(window.__OPEN_STK||0);window.__OPEN_STK=0;if(!(os>0))return;var _oid=window.__OPEN_ID;window.__OPEN_ID=null;var _f=_oid?Promise.resolve([{id:_oid}]):(b.barcode?api('/rest/v1/products?barcode=eq.'+encodeURIComponent(b.barcode)+'&select=id'):Promise.resolve([]));return _f.then(function(r){var id=_oid||(r&&r[0]&&r[0].id);if(!id)throw new Error('no_product_id');var _wh=(val('e_stock_wh')||((window.__WH||{}).id)||null);return (_wh?rpc('stock_adjust_wh',{p_pid:id,p_delta:os,p_type:'adjustment',p_note:'رصيد افتتاحي',p_wh:_wh}):rpc('stock_adjust',{p_pid:id,p_delta:os,p_type:'adjustment',p_note:'رصيد افتتاحي'})).then(function(rs){if(rs&&rs.error)throw new Error('adjust_failed');return rs})}).catch(function(){ST.err='الصنف اتحفظ لكن الرصيد الافتتاحي ('+os+' قطعة) ما اتسجلش. افتح الصنف واضغط إضافة رصيد افتتاحي.';try{render()}catch(e){}})}).then(function(){return window.__wprAfter?window.__wprAfter(p,b.barcode):null}).then(function(pr){ST.edit=null;if(window.__WPR){window.__WPR.pid=null;window.__WPR.rows=null}return done(pr&&pr.fail?'الصنف اتحفظ لكن الأسعار ما اتحفظتش. افتح الصنف وجرّب تاني':'تم الحفظ')}).catch(function(e){var m=String(e&&e.message||e);ST.busy=false;ST.err=/not_allowed|permission|42501|403/i.test(m)?'الحساب ده مش مسموح له بحفظ الصنف':/use_stock_adjust/.test(m)?'الرصيد الافتتاحي بيتسجل بعد حفظ الصنف. جرّب تاني':/duplicate|23505|barcode/i.test(m)?'الباركود ده مستخدم في صنف تاني':tr(m);render()})},
 setostock:function(d){if(window.__OS40)return;var q=__NUMP(val('e_ostock'));if(!isFinite(q))q=0;q=Math.round(q*1000)/1000;if(!(q>0)){ST.err='اكتب كمية افتتاحية صحيحة بالقطعة';render();return}window.__OS40=1;var _t40=setTimeout(function(){window.__OS40=0},8000);var _rel40=function(){try{clearTimeout(_t40)}catch(e){}window.__OS40=0};var _rf40=function(){try{var P=window.__WHP;if(P){P.rows=null;P.busy=false;if(P.loadAll)P.loadAll()}}catch(e){}try{var C=window.__CNT;if(C){C.wh=null;C.map=null;if(window.__CNTLOAD)window.__CNTLOAD()}}catch(e){}};rpc('stock_adjust',{p_pid:+d.id,p_delta:q,p_type:'adjustment',p_note:'رصيد افتتاحي'}).then(function(){return api('/rest/v1/products?id=eq.'+d.id+'&select=stock').then(function(x){return {stock:(x&&x[0]&&x[0].stock)||0}}).catch(function(e){window.__LOADERR='اتسجل الرصيد الافتتاحي، بس مش قادر أقرا المخزون الجديد ('+String((e&&e.message)||e||'')+') — اضغط تحديث';return null})}).then(function(r){var pr=(ST.prods||[]).filter(function(x){return String(x.id)===String(d.id)})[0];if(r){if(pr)pr.stock=r.stock;if(ST.edit&&String(ST.edit.id)===String(d.id))ST.edit.stock=r.stock}_rf40();return done(r?('اتسجل الرصيد الافتتاحي. المخزون الحالي: '+n(r.stock)+' قطعة'):'اتسجل الرصيد الافتتاحي — اضغط تحديث عشان تشوف المخزون')}).catch(function(e){_rel40();return fail(e)}).then(_rel40,_rel40)},
 rrole:function(d){ST.rrole=d.v;render()},
 rjob:function(d){var g18=function(id){var e=document.getElementById(id);return e?e.value:''};var k18={email:g18('r_email'),pw:g18('r_password'),name:g18('r_name'),phone:g18('r_phone'),comm:g18('r_comm')};ST.rjob=d.v;render();var s18=function(id,v){var e=document.getElementById(id);if(e&&v)e.value=v};s18('r_email',k18.email);s18('r_password',k18.pw);s18('r_name',k18.name);s18('r_phone',k18.phone);s18('r_comm',k18.comm)},
 tgl:function(d){rpc('admin_set_staff_active',{p_id:d.id,p_active:d.v==='1'}).then(function(){return done('تم')}).catch(fail)},
 newban:function(){ST.ebn={title:'',sub:'',image_url:'',color:'#1e2380',link_cat:'',link_url:'',sort:0,active:true};ST.err='';render()},editban:function(d){ST.ebn=ST.banners.filter(function(b){return String(b.id)===d.id})[0];ST.err='';render()},closeban:function(d,ev){if(ev.target.getAttribute('data-a')==='closeban'){ST.ebn=null;render()}},
 saveban:function(){var b=ST.ebn,v={title:val('b_title'),sub:val('b_sub'),image_url:val('b_img'),color:val('b_color')||'#1e2380',link_cat:val('b_cat'),link_url:val('b_url'),sort:parseInt(val('b_sort'))||0,active:!!$('#b_act').checked};if(!v.title){ST.err='اكتب عنوان';return render()}(b.id?api('/rest/v1/banners?id=eq.'+b.id,{method:'PATCH',body:v}):api('/rest/v1/banners',{method:'POST',body:v})).then(function(){ST.ebn=null;return done('تم الحفظ')}).catch(fail)},
 delban:function(){if(!confirm('حذف البانر ده نهائيًا؟'))return;api('/rest/v1/banners?id=eq.'+ST.ebn.id,{method:'DELETE'}).then(function(){ST.ebn=null;return done('تم الحذف')}).catch(fail)},
 newcu:function(){ST.ecu={name:'',phone:'',email:'',addr:'',credit_limit:0,credit_allowed:false,blocked:false,notes:''};ST.err='';render()},
 editcu:function(d){var c=d.lid?ST.custs.filter(function(x){return String(x.id)===d.lid})[0]:ST.cacc.filter(function(x){return x.id===d.pid})[0];ST.ecu=d.lid?{lid:c.id,name:c.name,phone:c.phone,email:c.email||'',addr:c.addr||'',credit_limit:c.credit_limit,credit_allowed:c.credit_allowed,blocked:c.blocked,notes:c.notes||''}:{pid:c.id,name:c.name,phone:c.phone,email:'',addr:c.addr||'',credit_limit:c.credit_limit,credit_allowed:c.credit_allowed,blocked:c.blocked,notes:c.notes||''};ST.err='';render();if(ST.ecu.lid){ST.ecu.ob=null;rpc('get_opening',{p_kind:'c',p_party:ST.ecu.lid}).then(function(o){if(ST.ecu&&ST.ecu.lid){ST.ecu.ob=o?+o.amount:0;render()}}).catch(function(e){window.__LOADERR='الرصيد الافتتاحي مش متاح ('+String((e&&e.message)||e||'')+') — الكشف ناقص'})}},
 closecu:function(d,ev){if(ev.target.getAttribute('data-a')==='closecu'){ST.ecu=null;render()}},
 savecu:function(){var e=ST.ecu,nm=val('u_name');try{var _p0=String(val('u_phone')||'').replace(/[^0-9]/g,'');var _o0=String((e&&(e.lid||e.pid))||'');if(_p0.length>=6&&e&&!e.__c82&&!e.__c82skip){e.__c82=1;return api('/rest/v1/customers?select=id,name,phone&phone=eq.'+encodeURIComponent(val('u_phone'))).then(function(r){e.__c82=0;var _h=(r||[]).filter(function(c){return String(c.id)!==_o0})[0];if(_h){ST.err='الموبايل ده مسجل بالفعل للعميل «'+String(_h.name||'')+'». اكتب رقم تاني أو افتح ملف العميل ده.';try{render()}catch(_e2){};return}e.__c82skip=1;return (window.__SAVECU_BASE||A.savecu)()}).catch(function(){e.__c82=0;e.__c82skip=1;return (window.__SAVECU_BASE||A.savecu)()})}}catch(_e3){}if(!nm){ST.err='اكتب اسم العميل';return render()}var lim=__NUMP(val('u_lim')),al=!!$('#u_allow').checked,bl=!!$('#u_blk').checked;var opraw=(val('u_open')||'').trim(),opn=opraw===''?null:+opraw;if(opn!==null&&!isFinite(opn)){ST.err='الرصيد الافتتاحي: اكتب رقم صحيح أو سيبه فاضي';return render()}if(opn===0)opn=null;var p,msg='تم الحفظ';
  var _ph=val('u_phone'),_em=val('u_email'),_ad=val('u_addr'),_nt=val('u_notes');
  var _cb={name:nm,phone:_ph,addr:_ad,credit_limit:lim,credit_allowed:al,blocked:bl,notes:_nt};
  function _is403(er){return /not_allowed|not allowed|permission|42501|403/i.test(String(er&&er.message||er))}
  function _direct(){return api('/rest/v1/customers',{method:'POST',body:_cb,prefer:'return=representation'}).then(function(r){var id=r&&r[0]&&r[0].id;if(!id||!_em)return;return api('/rest/v1/customers?id=eq.'+id,{method:'PATCH',body:{email:_em}}).then(function(){window.__DIRECT_EMAIL_FAIL=0}).catch(function(e){window.__DIRECT_EMAIL_FAIL=1;window.__LOADERR='العميل اتحفظ بس الإيميل ماتسجلش ('+String((e&&e.message)||e||'')+') — الإيميل مطلوب لدخول تطبيق العميل';try{toast('تحذير: إيميل العميل ماتسجلش')}catch(x){}})})}
  if(e.lid)p=api('/rest/v1/customers?id=eq.'+e.lid,{method:'PATCH',body:_cb}).catch(function(er){if(_is403(er))return rpc('admin_edit_customer',{p_lid:e.lid,p_name:nm,p_phone:_ph,p_email:_em,p_addr:_ad,p_limit:lim,p_allowed:al,p_blocked:bl,p_notes:_nt,p_opening:opn});throw er});
  else if(e.pid)p=rpc('admin_set_customer',{p_id:e.pid,p_blocked:bl,p_limit:lim,p_name:nm,p_phone:_ph,p_addr:_ad,p_notes:_nt,p_allowed:al,p_opening:opn}).catch(function(er){if(_is403(er))return api('/rest/v1/customer_profiles?id=eq.'+encodeURIComponent(e.pid),{method:'PATCH',body:{name:nm,phone:_ph,addr:_ad,credit_limit:lim,blocked:bl,notes:_nt}});throw er});
  else if(opn===null)p=_direct().catch(function(er){if(_is403(er))return rpc('admin_add_customer',{p_name:nm,p_phone:_ph,p_email:_em,p_addr:_ad,p_limit:lim,p_allowed:al,p_notes:_nt,p_opening:null});throw er});
  else p=rpc('admin_add_customer',{p_name:nm,p_phone:_ph,p_email:_em,p_addr:_ad,p_limit:lim,p_allowed:al,p_notes:_nt,p_opening:opn}).catch(function(er){if(!_is403(er))throw er;return _direct().then(function(){msg='العميل اتحفظ، لكن الرصيد الافتتاحي ما اتسجلش. محتاج صلاحية الإدارة'})});
  p.then(function(){ST.ecu=null;return done(msg)}).catch(fail)},
 collect:function(){if(window.__COLBUSY)return;if(typeof can53==='function'&&!can53('receipts.create')){ST.err='مش مسموح لك بالتحصيل';return render()}var a=__NUMP(val('u_pay'));a=Math.round(a*100)/100;if(!(a>0)){ST.err='اكتب مبلغ';return render()}window.__COLBUSY=1;(ST.ecu.lid?rpc('add_receipt',{p_customer:ST.ecu.lid,p_amount:a,p_note:'تحصيل'}):rpc('admin_collect',{p_id:ST.ecu.pid,p_amount:a,p_note:'',p_req:((window.crypto&&crypto.randomUUID)?crypto.randomUUID():(String(Date.now())+'-'+Math.random().toString(16).slice(2)))})).then(function(){window.__COLBUSY=0;ST.ecu=null;return done('تم تسجيل الدفعة')}).catch(function(e){window.__COLBUSY=0;fail(e)})},
 addrep:function(){if(ST.busy){toast('استنى لحظة، فيه طلب شغال');return}var role=ST.rjob||'rep';if(role==='owner')role='admin';
 var email=val('r_email').trim(),name=val('r_name').trim(),phone=val('r_phone').trim(),pw=document.getElementById('r_password');
 if(!email){var _ef=document.querySelector('#r_email')||document.querySelector('input[type="email"][dir="ltr"]');if(_ef&&_ef.value)email=String(_ef.value).trim()}if(!email){toast('\u0627\u0643\u062a\u0628 \u0625\u064a\u0645\u064a\u0644 \u0627\u0644\u0645\u0648\u0638\u0641');return}if(!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email)){toast('\u0627\u0644\u0625\u064a\u0645\u064a\u0644 \u0645\u0634 \u0645\u0638\u0628\u0648\u0637\u060c \u0645\u062b\u0627\u0644: name@domain.com');return}if(!name){toast('اكتب اسم الموظف');return}if(!pw||pw.value.length<8){toast('كلمة السر لازم تكون 8 أحرف على الأقل');return}
 var perms=(ST.rjob==='owner'||role==='rep')?[]:[].slice.call(R.querySelectorAll('.pm')).filter(function(x){return x.checked}).map(function(x){return x.value});if(ST.rjob==='owner')perms=JOBPERMS.owner;
 var payload={action:'create_employee',email:email,password:pw.value,name:name,phone:phone,role:role,commission:role==='rep'?__NUMP(val('r_comm')):0,perms:perms};pw.value='';ST.busy=true;
 var request=fetch(SB+'/functions/v1/staff-code-login',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY,Authorization:'Bearer '+(ST.sess?ST.sess.access_token:'')},body:JSON.stringify(payload)});payload.password='';
 return request.then(function(r){return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(x){}if(!r.ok){var e2=new Error((j&&(j.error||j.message))||('HTTP '+r.status));e2.status=r.status;throw e2}if(!j||typeof j!=='object')throw new Error('رد غير متوقع من السيرفر (HTTP '+r.status+')');if(j.error)throw new Error(j.error);return j})}).then(function(r){ST.busy=false;ST.rjob='rep';return done('تم إنشاء حساب الموظف ('+roleLbl(role)+')')}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e||'');var t=m==='email_exists'?'الإيميل ده مسجل بالفعل. استخدم إيميل جديد أو عدّل الحساب الموجود من الحسابات.':m==='admin_required'?'إضافة الموظفين للمدير فقط. سجّل دخول بحساب المدير.':m==='weak_password'?'كلمة السر ضعيفة. اختار كلمة أقوى.':m==='invalid_employee_fields'?'راجع الإيميل والاسم وكلمة السر والوظيفة.':m==='employee_setup_incomplete'?'الحساب اتعمل لكن إضافة الوظيفة فشلت. وقف المحاولة وراجع Authentication قبل إعادة المحاولة.':m==='employee_role_failed'?'إضافة الوظيفة فشلت واتلغى الحساب الجديد — جرّب تاني، ولو اتكرر كلّم الدعم.':('تعذر إنشاء الموظف: '+m);ST.err=t;toast(t);render()})}};
/* ===== ERP extension ===== */
var X={sales:[],buys:[],rets:[],pays:[],exps:[],sups:[],sbal:[],sub:'list',sq:'',per:'m',typ:'all',nv:null,cq:'',isq:'',nb:null,sv:null,rt:null,menu:false,cnt:{},bsub:'list',bper:'m',bq:'',soff:0,sdone:true,boff:0,bdone:true,sloading:false,bloading:false};
var PN={t:'النهاردة',w:'آخر 7 أيام',m:'الشهر ده',pm:'الشهر اللي فات',y:'السنة دي',a:'الكل'};
function dsr(d){try{if(window.__MKDATE)return window.__MKDATE(d||new Date())}catch(e){}var m=d.getMonth()+1,k=d.getDate();return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(k<10?'0':'')+k}
function inPer(ds,p){var now=new Date(),t=dsr(now);if(p==='a')return true;if(p==='t')return ds===t;if(p==='w'){var x=new Date(now);x.setDate(x.getDate()-6);return ds>=dsr(x)&&ds<=t}
 if(p==='m')return ds.slice(0,7)===t.slice(0,7);if(p==='pm'){var y=new Date(now.getFullYear(),now.getMonth()-1,1);return ds.slice(0,7)===dsr(y).slice(0,7)}if(p==='y')return ds.slice(0,4)===t.slice(0,4);return true}
function perRange(p){var now=new Date(),t=dsr(now);if(p==='t')return [t,t];if(p==='w'){var x=new Date(now);x.setDate(x.getDate()-6);return [dsr(x),t]}if(p==='m')return [t.slice(0,7)+'-01',t];if(p==='pm'){var f=new Date(now.getFullYear(),now.getMonth()-1,1),l=new Date(now.getFullYear(),now.getMonth(),0);return [dsr(f),dsr(l)]}if(p==='y')return [t.slice(0,4)+'-01-01',t];return ['','']}
function __n484(s){return String(s==null?'':s).replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660)}).replace(/[\u06F0-\u06F9]/g,function(d){return String(d.charCodeAt(0)-0x06F0)});}
function salesUrl(off){var u='sales?select=id,no,d,customer_id,sub,disc,total,pay,paid,due,note,order_id,cancelled,created_at,channel&order=created_at.desc,id.desc&limit=500&offset='+(off||0);
 var q=__n484(X.sq).trim();var r=perRange(X.per);if(r[0]&&!q)u+='&d=gte.'+r[0]+'&d=lte.'+r[1];
 if(q){var o='no.ilike.*'+encodeURIComponent(q)+'*';var __isC=/^[A-Za-z\u0600-\u06FF]{1,4}-?\d{1,7}$/.test(q);var ids=__isC?[]:(ST.custs||[]).filter(function(c){return srch(c.name,q)||dmatch(c.phone,q)}).map(function(c){return c.id}).concat((ST.cacc||[]).filter(function(c){return c.ledger_id&&(srch(c.name,q)||dmatch(c.phone,q))}).map(function(c){return c.ledger_id})).filter(function(v,i,a){return a.indexOf(v)===i});if(ids.length)o+=',customer_id.in.('+ids.join(',')+')';u+='&or=('+o+')'}
 return u}
function buysUrl(off){var u='buys?select=id,no,d,supplier_id,sub,disc,total,pay,paid,due,note,cancelled,created_at&order=created_at.desc,id.desc&limit=500&offset='+(off||0);
 var q=__n484(X.bq).trim();var r=perRange(X.bper);if(r[0]&&!q)u+='&d=gte.'+r[0]+'&d=lte.'+r[1];
 if(q){var o='no.ilike.*'+encodeURIComponent(q)+'*';var __isCb=/^[A-Za-z\u0600-\u06FF]{1,4}-?\d{1,7}$/.test(q);var ids=__isCb?[]:(X.sups||[]).filter(function(c){return srch(c.name,q)||dmatch(c.phone,q)}).map(function(c){return c.id});if(ids.length)o+=',supplier_id.in.('+ids.join(',')+')';u+='&or=('+o+')'}
 return u}
function refreshBal40(){try{var p=[];p.push(api('/rest/v1/customer_balances?select=*&order=name').then(function(r){ST.custsAll=r||[];ST.custs=r||[];ST.custsOpen=(r||[]).filter(function(c){return c.blocked!==true});if(window.__LOADERR&&/مديونيات/.test(window.__LOADERR))window.__LOADERR=''}).catch(function(e){ST.balErr=1;window.__LOADERR='مديونيات العملاء مش متاحة ('+String((e&&e.message)||e||'')+')'}));p.push(api('/rest/v1/supplier_balances?select=*&order=name').then(function(r){X.sbal=r||[];ST.balErr=0}).catch(function(e){ST.balErr=1;window.__LOADERR='مديونيات الموردين مش متاحة ('+String((e&&e.message)||e||'')+')'}));return Promise.all(p)}catch(e){return Promise.resolve()}}
window.__REFRESH_BAL40=refreshBal40;
function loadSalesPage(reset){if(reset){X.sales=[];X.soff=0;X.sdone=false}
 X.sloading=true;var _st=Date.now();X.sloadTok=_st;setTimeout(function(){try{if(X.sloadTok===_st&&X.sloading){X.sloading=false;render()}}catch(e){}},25000);render();
 api('/rest/v1/'+salesUrl(X.soff||0)).then(function(r){r=r||[];X.sales=reset?r:X.sales.concat(r);X.soff=X.sales.length;X.sdone=r.length<500;X.sloading=false;render()}).catch(function(e){X.sloading=false;ST.err=tr(e.message);render();toast('خطأ في تحميل الفواتير: '+tr(e.message))})}
function loadBuysPage(reset){if(reset){X.buys=[];X.boff=0;X.bdone=false}
 X.bloading=true;var _bt=Date.now();X.bloadTok=_bt;setTimeout(function(){try{if(X.bloadTok===_bt&&X.bloading){X.bloading=false;render()}}catch(e){}},25000);render();
 api('/rest/v1/'+buysUrl(X.boff||0)).then(function(r){r=r||[];X.buys=reset?r:X.buys.concat(r);X.boff=X.buys.length;X.bdone=r.length<500;X.bloading=false;render()}).catch(function(e){X.bloading=false;ST.err=tr(e.message);render();toast('خطأ في تحميل الفواتير: '+tr(e.message))})}
function lazyItems(k,id){var t=k==='b'?'buys':'sales';var row=docOf(k,id);if(row&&row.items===undefined)api('/rest/v1/'+t+'?select=id,items&id=eq.'+id).then(function(r){if(r&&r[0]){row.items=r[0].items;if(X.sv&&String(X.sv.id)===String(id)&&X.sv.t===k){X.sv.items=r[0].items;render()}}}).catch(function(){})}
function loadExt(){
 var g=function(q,k){return api('/rest/v1/'+q).then(function(r){X[k]=r||[]}).catch(function(e){X[k]=[];window.__LOADERR='تعذّر تحميل '+k+' ('+String((e&&e.message)||e||'')+')';return []})};
 var _cust=function(){return api('/rest/v1/customer_balances?select=*&order=name').then(function(r){ST.custs=r||[];ST.custsOpen=(r||[]).filter(function(c){return c.blocked!==true})})};
 var core=[g(salesUrl(0),'sales'),g(buysUrl(0),'buys'),g('suppliers?select=*&order=name','sups'),_cust()];
 var p=Promise.all(core);
 p.then(function(){X.soff=X.sales.length;X.sdone=X.sales.length<500;X.boff=X.buys.length;X.bdone=X.buys.length<500});
 /* v566: the heavy ledger tables are not needed for the first screen — load them after the first paint */
 setTimeout(function(){
  var w=[g('returns?select=*&order=created_at.desc&limit=300','rets'),g('payments?select=*&order=created_at.desc&limit=300','pays'),g('supplier_balances?select=*&order=name','sbal')];
  if(!window.__LIGHT)w.push(g('expenses?select=*&order=created_at.desc&limit=300','exps'));
  Promise.all(w).then(function(){try{render()}catch(e){}});
 },1500);
 return p}

function mergeItems(k){try{window.T253&&window.T253('mergeItems:'+k)}catch(e){}
 var _mp='/rest/v1/'+k+'?select=id,items&order=created_at.desc';
 var _fallback=function(){return api(_mp+'&limit=500').then(function(r){if((r||[]).length>=500)window.__LOADERR='أصناف الفواتير: بنقرا أحدث 500 فاتورة بس — الفواتير الأقدم ممكن تبان من غير أصناف';return r})};
 var _read=(typeof allPages80==='function')?allPages80(_mp,{}).catch(function(){return _fallback()}):_fallback();
 _read.then(function(r){try{window.T253&&window.T253('mergeItems:in:'+k)}catch(e){}var by={};(r||[]).forEach(function(x){by[x.id]=x.items});(X[k]||[]).forEach(function(x){if(by[x.id]!==undefined)x.items=by[x.id]});render()}).catch(function(e){window.__LOADERR='أصناف الفواتير مش متاحة ('+String((e&&e.message)||e||'')+')'})}
function anorm(s){return String(s||'').toLowerCase().replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[ً-ْٰـ]/g,'').replace(/(.)\1+/g,'$1').replace(/\s+/g,' ').trim()}
function dmatch(hay,q){var d=String(hay||'').replace(/\D/g,''),t=String(q||'').replace(/\D/g,'');if(t.length<3||!d)return false;return d.indexOf(t)>=0||d.replace(/^(0020|20|0)/,'').indexOf(t.replace(/^(0020|20|0)/,''))>=0}
function lev1(a,b){var m=a.length,n=b.length;if(Math.abs(m-n)>3)return 9;var prev=new Array(n+1),cur=new Array(n+1),i,j;for(j=0;j<=n;j++)prev[j]=j;for(i=1;i<=m;i++){cur[0]=i;for(j=1;j<=n;j++){var c=a.charCodeAt(i-1)===b.charCodeAt(j-1)?0:1;var v=prev[j-1]+c;if(prev[j]+1<v)v=prev[j]+1;if(cur[j-1]+1<v)v=cur[j-1]+1;cur[j]=v}var t2=prev;prev=cur;cur=t2}return prev[n]}
var __NC={},__NCN=0;
function an1(x){var k=String(x==null?'':x);var v=__NC[k];if(v!==undefined)return v;if(__NCN>4000){__NC={};__NCN=0}var r=anorm(k);__NC[k]=r;__NCN++;return r}
function sscore(hay,q){var h=an1(hay),t=an1(q);if(!t)return 1;if(!h)return 0;if(h===t)return 120;if(h.indexOf(t)===0)return 100;if(h.indexOf(t)>=0)return 80;var hc=h.replace(/\s+/g,''),tc=t.replace(/\s+/g,'');if(tc&&hc.indexOf(tc)>=0)return 70;var ws=t.split(' ').filter(Boolean);if(ws.length>1&&ws.every(function(w){return h.indexOf(w)>=0}))return 60;var hw=h.split(' '),best=0;for(var k=0;k<ws.length;k++){var w=ws[k];if(w.length<3)continue;var lim=w.length<=4?1:(w.length<=7?2:3);for(var i=0;i<hw.length;i++){var d=lev1(w,hw[i]);if(d<=lim){var sc=45-d*10;if(sc>best)best=sc}}}return best}
function srch(hay,q){if(!String(q==null?'':q).trim())return true;if(sscore(hay,q)>0)return true;return dmatch(hay,q)}
function cphone(id){var c=ST.custs.filter(function(x){return x.id===id})[0];if(c)return c.phone||'';var a=(ST.cacc||[]).filter(function(x){return x.id===id||x.ledger_id===id})[0];return a?(a.phone||''):''}
function cname(id){var c=ST.custs.filter(function(x){return x.id===id})[0];if(c)return c.name;var a=(ST.cacc||[]).filter(function(x){return x.id===id||x.ledger_id===id})[0];return a?a.name:'عميل نقدي'}
function sname(id){var c=X.sups.filter(function(x){return x.id===id})[0];return c?c.name:'-'}
function pchips(k,cur){return '<div class="chips" style="padding:6px 0">'+Object.keys(PN).map(function(p){return '<button class="chip '+(cur===p?'on':'')+'" data-a="xper" data-k="'+k+'" data-v="'+p+'">'+PN[p]+'</button>'}).join('')+'</div>'}
function f2(p){try{if(p==null||p==='')return '';var v=Number(p);if(!isFinite(v))return String(p);var s=v.toFixed(2);if(s.slice(-3)==='.00')s=s.slice(0,-3);return s}catch(e){return String(p==null?'':p)}} function lineRows(kind,items){return items.map(function(l,i){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(l.name)+'</b><button class="pill" style="background:#fde1df;color:#a12622;border:0" data-a="xrm" data-k="'+kind+'" data-i="'+i+'">حذف</button></div><div class="row" style="margin-top:8px"></div><div class="row" style="margin:6px 0"><div class="seg" style="margin:0;width:100%;flex-wrap:wrap">'+unitsChips95(l,kind,i)+'</div></div><div class="row" style="margin-top:6px"><input style="width:70px" inputmode="numeric" data-ch="'+kind+':'+i+':q" value="'+l.q+'"><input class="sp" inputmode="decimal" data-ch="'+kind+':'+i+':price" value="'+f2(l.price)+'"></div><div class="row mut" style="margin-top:6px"><span class="sp">الإجمالي</span><b>'+n(l.q*l.price)+'<span class="mkcursym"> ج</span></b></div>'+(kind==='nv'?costNote(l):'')+(kind==='nb'?spNote(l,i):'')+(kind==='nv'?whLine29(l):'')+'</div>'}).join('')}
function sum(items){return items.reduce(function(t,l){return t+l.q*l.price},0)}
function prodPick(kind){X.isk=kind;var q=X.isq.trim();var l=q?ST.prods.filter(function(p){return p.name.indexOf(q)>=0||(p.barcode&&p.barcode.indexOf(q)>=0)}).slice(0,6):[];
 return '<div class="row" style="gap:6px"><input id="is" placeholder="ضيف صنف: الاسم أو الباركود" value="'+esc(X.isq)+'"><button type="button" class="btn ghost" style="width:52px;padding:0" data-a="scan" data-t="is:'+kind+'" aria-label="مسح باركود">📷</button></div>'+l.map(function(p){return '<div class="box" style="padding:10px;margin:6px 0" data-a="xadd" data-k="'+kind+'" data-id="'+p.id+'"><div class="row"><b class="sp">'+esc(p.name)+'</b>'+(ST.role==='cashier'&&kind==='nv'&&!window.__FULL?'':'<span class="mut">مخزون '+__WH201(p,p.stock)+'</span>')+'</div><div class="mut" style="font-size:11px;margin-top:2px">قطعة '+n(typeof WP==='function'?WP(p,'p'):p.piece_price)+' ج • كرتونة '+n(typeof WP==='function'?WP(p,'c'):p.carton_price)+' ج</div></div>'}).join('')}
function vSale(){var s=X.sub;if(s==='new')return vNewSale();if(s==='view')return vInv('s');if(s==='ret')return vRet();
 var q=__n484(X.sq).trim();var __isCq=/^[A-Za-z\u0600-\u06FF]{1,4}-?\d{1,7}$/.test(q);var __srcIds=__isCq?X.sales.filter(function(z){return srch(z.no,q)}).map(function(z){return String(z.id)}):[];var all=X.sales.map(function(x){return Object.assign({t:'s'},x)}).concat(X.rets.filter(function(r){return r.kind==='s'}).map(function(x){return Object.assign({t:'r'},x)}));
 var l=all.filter(function(x){return (q||inPer(String(x.d||'').slice(0,10)||dsr(new Date(x.created_at||x.at||Date.now())),X.per))&&(X.typ==='all'||x.t===X.typ)&&(!q||(__isCq?(srch(x.no,q)||(x.source_sale_id!=null&&__srcIds.indexOf(String(x.source_sale_id))>=0)):(srch(cname(x.customer_id||x.party_id),q)||srch(x.no,q)||dmatch(cphone(x.customer_id||x.party_id),q))))}).sort(function(a,b){return a.created_at<b.created_at?1:-1});
 var tot=l.filter(function(x){return x.t==='s'&&!x.cancelled}).reduce(function(t,x){return t+Number(x.total)},0)-l.filter(function(x){return x.t==='r'&&!x.cancelled&&!x.cancelled_at&&!x.__c27}).reduce(function(t,x){return t+Number(x.total)},0);
 return '<div class="page"><div class="row"><h2 class="sp" style="margin:0">فواتير البيع</h2><button class="btn ghost" style="width:auto;padding:12px 16px" data-a="qrscan">📷 مسح QR فاتورة</button><button class="btn am" style="width:auto;padding:12px 16px" data-a="xnew">+ فاتورة</button></div>'+pchips('per',X.per)+'<div class="opts" style="margin:6px 0"><button class="'+(X.typ==='all'?'on':'')+'" data-a="xtyp" data-v="all">الكل</button><button class="'+(X.typ==='s'?'on':'')+'" data-a="xtyp" data-v="s">بيع</button><button class="'+(X.typ==='r'?'on':'')+'" data-a="xtyp" data-v="r">مرتجع</button></div><input id="sq" placeholder="فلتر بالاسم أو رقم الفاتورة" value="'+esc(X.sq)+'"><div class="box" style="margin-top:10px"><div class="row"><span class="sp">'+l.length+' فاتورة</span><b class="total" style="font-size:18px">'+n(tot)+' ج</b></div></div>'+
 (l.slice(0,(window.__SPLIM||50)).map(function(x){return '<div class="box" data-a="xview" data-t="'+x.t+'" data-id="'+x.id+'"><div class="row"><b class="sp">'+(x.t==='r'?'مرتجع ':'')+esc(x.no)+' • '+esc(cname(x.customer_id||x.party_id))+'</b><b>'+n(x.total)+' ج</b></div><div class="mut">'+esc(x.d)+(x.t==='s'?' • '+(x.pay==='credit'?'آجل':'كاش'):'')+((x.cancelled||x.__c27)?' • <span style="color:#b91c1c">'+(x.t==='r'?'ملغي':'ملغية')+'</span>':'')+'</div>'+((x.t==='s'&&!x.cancelled&&!x.__c27)?'<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button type="button" class="pill" style="background:#1e2380;border:0" data-a="xrow80" data-k="view" data-id="'+x.id+'">عرض الفاتورة</button><button type="button" class="pill" style="background:#00695c;border:0" data-a="xrow80" data-k="print" data-id="'+x.id+'">طباعة</button><button type="button" class="pill" style="background:#b71c1c;border:0" data-a="xrow80" data-k="cancel" data-id="'+x.id+'">إلغاء فاتورة</button></div>':'')+'</div>'}).join('')||(__n484(X.sq).trim()?'<div class="empty">مفيش نتائج للبحث «'+esc(__n484(X.sq).trim())+'» في أي فترة</div>':'<div class="empty">مفيش فواتير في الفترة دي</div>'))+(X.sdone?'':'<button class="btn ghost" data-a="xmore">'+(X.sloading?'جاري التحميل...':'تحميل فواتير أقدم')+'</button>')+'</div>'}
function custPick(){var nv=X.nv;if(!nv)return '';if(nv.cust)return '<div class="row"><b class="sp">'+esc(nv.cust.name)+'</b><span class="mut">رصيد '+n(nv.cust.balance)+' ج</span><button class="pill" style="background:#1e2380;border:0" data-a="xcc">تغيير</button></div>';
 var q=X.cq.trim();var l=q?(ST.custsOpen||ST.custs).filter(function(c){return srch(c.name,q)||dmatch(c.phone,q)}).slice(0,5):[];
 return '<input id="cq" placeholder="العميل: اسم أو موبايل (فاضي = نقدي)" value="'+esc(X.cq)+'">'+l.map(function(c){return '<div class="box" style="padding:10px;margin:6px 0" data-a="xcs" data-id="'+c.id+'"><b>'+esc(c.name)+'</b> <span class="mut">'+esc(c.phone)+' • رصيد '+n(c.balance)+'</span></div>'}).join('')+'<div class="row" style="margin-top:6px"><input id="ncn" placeholder="اسم عميل جديد" class="sp"><input id="ncp" placeholder="موبايل" inputmode="tel" style="width:120px"><button class="pill" style="background:#1e2380;border:0" data-a="xnc">+</button></div>'}
function vNewSaleB(){if(!X.nv)X.nv={cust:null,items:[],pay:'cash',paid:0,disc:0,note:'',level:'w'};var nv=X.nv,t=sum(nv.items),net=Math.max(0,t-nv.disc);
 return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xback">رجوع</button><h2>فاتورة بيع جديدة</h2>'+(typeof whSel95==='function'?whSel95():'')+'<div class="box">'+custPick()+'<label class="lbl">مستوى السعر</label><div class="opts"><button class="'+(nv.level==='w'?'on':'')+'" data-a="xlvl" data-v="w">جملة (كرتونة)</button><button class="'+(nv.level==='r'?'on':'')+'" data-a="xlvl" data-v="r">قطاعي (قطعة)</button></div></div><div class="box">'+prodPick('nv')+'</div>'+(lineRows('nv',nv.items)||'<div class="empty">لسه مفيش أصناف</div>')+
 '<div class="box"><label class="lbl" style="margin-top:0">الدفع</label><div class="opts"><button class="'+(nv.pay==='cash'?'on':'')+'" data-a="xpay" data-v="cash">كاش</button><button class="'+(nv.pay==='credit'?'on':'')+'" data-a="xpay" data-v="credit">آجل</button></div>'+(nv.pay==='credit'?'<label class="lbl">المدفوع مقدماً</label><input inputmode="decimal" data-ch="nvf:paid" value="'+nv.paid+'">':'')+'<label class="lbl">خصم على الفاتورة</label><input inputmode="decimal" data-ch="nvf:disc" value="'+nv.disc+'"><label class="lbl">ملاحظة</label><input data-ch="nvf:note" value="'+esc(nv.note)+'"><div class="hr"></div><div class="row mut"><span class="sp">قبل الخصم</span><span>'+n(t)+' ج</span></div><div class="row"><span class="sp">الإجمالي</span><b class="total">'+n(net)+' ج</b></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xsave" data-m="print">حفظ وطباعة</button><div class="row" style="margin-top:8px"><button class="btn ghost" data-a="xsave" data-m="save">حفظ بس</button><button class="btn ghost" data-a="xsave" data-m="new">حفظ وجديدة</button></div></div></div>'}
function docOf(k,id){return (k==='b'?X.buys:X.sales).filter(function(x){return String(x.id)===String(id)})[0]}
function vInvB(k){var d=X.sv;var isR=d.t==='r';var items=d.items||[];
 return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xback">رجوع</button><div class="box"><div class="row"><h2 class="sp" style="margin:0">'+(isR?'مرتجع ':k==='b'?'فاتورة شراء ':'فاتورة بيع ')+esc(d.no)+'</h2>'+(d.cancelled?'<span class="st s-cancelled">ملغية</span>':'')+'</div><div class="mut">'+esc(d.d)+'</div><div class="hr"></div><div class="row"><span class="sp mut">'+(k==='b'?'المورد':'العميل')+'</span><b>'+esc(k==='b'?sname(d.supplier_id):cname(d.customer_id||d.party_id))+'</b></div>'+(isR?'<div class="row"><span class="sp mut">طريقة الاسترداد</span><b>'+(d.refund==='cash'?'كاش':'خصم من حساب '+(k==='b'?'المورد':'العميل'))+'</b></div>':'<div class="row"><span class="sp mut">الدفع</span><b>'+(d.pay==='credit'?'آجل':'كاش')+' • مدفوع '+n(d.paid)+'</b></div>')+'<div class="hr"></div>'+items.map(function(l){return '<div class="row"><span class="sp">'+esc(l.name)+'<div class="mut">'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+' × '+n(l.price)+'</div></span><b>'+n(l.q*l.price)+'</b></div>'}).join('')+'<div class="hr"></div>'+(Number(d.disc)>0?'<div class="row mut"><span class="sp">خصم</span><span>'+n(d.disc)+'</span></div>':'')+'<div class="row"><span class="sp">الإجمالي</span><b class="total">'+n(d.total)+' ج</b></div></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<button class="btn" data-a="xprint" data-k="'+k+'">طباعة / حفظ PDF</button><br>'+(!d.cancelled&&!isR&&k==='s'?'<button class="btn am" data-a="xret">عمل مرتجع</button><br>':'')+(!d.cancelled&&!isR?'<button class="btn ghost" data-a="xcancel" data-k="'+k+'">إلغاء الفاتورة</button>':'')+'</div>'}
function whName97(id){try{var L=(window.ST&&ST.whs)||[];for(var i=0;i<L.length;i++){if(String(L[i].id)===String(id))return String(L[i].name||'')}}catch(e){}try{var L2=(window.__WH&&__WH.list)||[];for(var j=0;j<L2.length;j++){if(L2[j]&&String(L2[j].id)===String(id))return String(L2[j].name||'')}}catch(e){}try{var m=window.__WH&&__WH.map;if(m&&m[id])return String(m[id].name||'')}catch(e){}return ''}
function whOfSale97(d){try{var w=(d&&(d.warehouse_id||d.wh_id||d.default_warehouse_id||d.cust_warehouse_id))||'';return w}catch(e){return ''}}
function vRet(){var r=X.rt,d=r.sale;return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xview" data-t="s" data-id="'+d.id+'">رجوع</button><h2>مرتجع على فاتورة '+esc(d.no)+'</h2><div class="mut">اكتب الكمية المرتجعة لكل صنف</div>'+(function(){
  var _w=whOfSale97(d);
  if(!_w){ try{ var _ls=((String(d.t||'')==='b'||String(d.kind||'')==='b')?X.buys:X.sales)||[]; var _m=_ls.filter(function(x){return String(x.id)===String(d.id)})[0]; if(_m)_w=whOfSale97(_m); }catch(e){} }
  var _nm=_w?whName97(_w):'';
  var _txt=_nm||(_w?'مخزن الفاتورة':'حسب مخزن الفاتورة');
  var _note=(!_w||!_nm)?'<div class="mut" style="font-size:11px;margin-top:4px">المخزن بيتحدد من الفاتورة الأصلية وقت الحفظ</div>':'';
  return '<div class="box" style="padding:10px;margin:8px 0"><div class="mut" style="font-size:12px">المخزن اللي هيرجع عليه</div><b>'+esc(_txt)+'</b>'+_note+'</div>'})()+d.items.map(function(l,i){return '<div class="box"><b>'+esc(l.name)+'</b><div class="row mut"><span class="sp">'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+' × '+n(l.price)+'</span><input style="width:90px" inputmode="numeric" data-ch="rt:'+i+':q" value="'+(r.q[i]||0)+'"></div></div>'}).join('')+'<div class="box"><label class="lbl" style="margin-top:0">رد المبلغ</label><div class="opts"><button class="'+(r.refund==='credit'?'on':'')+'" data-a="xrf" data-v="credit">'+((d&&(String(d.t||'')==='b'||String(d.kind||'')==='b'))?'خصم من حساب المورد':'خصم من حساب العميل')+'</button><button class="'+(r.refund==='cash'?'on':'')+'" data-a="xrf" data-v="cash">كاش</button></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xsaveret"'+(ST.busy?' disabled style="opacity:.55"':'')+'>'+(ST.busy?'جاري الحفظ…':'حفظ المرتجع')+'</button></div></div>'}
function vBuy(){try{window.T253&&window.T253('vBuy')}catch(e){}var s=X.bsub;if(s==='new')return vNewBuy();if(s==='view')return vInv('b');if(s==='sup')return vSup();
 var q=__n484(X.bq).trim();var l=X.buys;var tot=l.filter(function(x){return!x.cancelled}).reduce(function(t,x){return t+Number(x.total)},0);
 return '<div class="page"><div class="row"><h2 class="sp" style="margin:0">فواتير الشراء</h2><button class="btn am" style="width:auto;padding:12px 16px" data-a="xnewb">+ شراء</button></div><div class="opts" style="margin:8px 0"><button class="on">الفواتير</button><button data-a="xbsub" data-v="sup">الموردين</button></div>'+pchips('bper',X.bper)+'<input id="bq" placeholder="فلتر بالمورد أو الرقم" value="'+esc(X.bq)+'"><div class="box" style="margin-top:10px"><div class="row"><span class="sp">'+l.length+' فاتورة</span><b class="total" style="font-size:18px">'+n(tot)+' ج</b></div></div>'+(l.map(function(x){return '<div class="box" data-a="xviewb" data-id="'+x.id+'"><div class="row"><b class="sp">'+esc(x.no)+' • '+esc(sname(x.supplier_id))+'</b><b>'+n(x.total)+' ج</b></div><div class="mut">'+esc(x.d)+' • '+(x.pay==='credit'?'آجل':'كاش')+(x.cancelled?' • ملغية':'')+'</div></div>'}).join('')||(X.bq&&__n484(X.bq).trim()?'<div class="empty">مفيش نتائج للبحث «'+esc(__n484(X.bq).trim())+'» في أي فترة</div>':'<div class="empty">مفيش فواتير شراء</div>'))+(X.bdone?'':'<button class="btn ghost" data-a="xbmore">'+(X.bloading?'جاري التحميل...':'تحميل فواتير أقدم')+'</button>')+'</div>'}
function vSup(){return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xbsub" data-v="list">رجوع</button><h2>الموردين</h2><div class="box"><div class="row"><input id="nsn" placeholder="اسم المورد" class="sp"><input id="nsp" placeholder="موبايل" inputmode="tel" style="width:120px"></div><div class="row" style="margin-top:6px"><input id="nso" class="sp" inputmode="decimal" placeholder="رصيد افتتاحي اختياري (موجب = علينا للمورد)"></div><br><button class="btn" data-a="xnsup">إضافة مورد</button></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+X.sbal.map(function(s){return '<div class="box"><div class="row"><b class="sp">'+esc(s.name)+'</b><b style="color:'+(s.balance>0?'#b91c1c':'#1e2380')+'">'+n(s.balance)+' ج</b></div><div class="mut">'+esc(s.phone)+' • المستحق للمورد</div><div style="margin-top:6px"><button class="pill" style="background:#1e2380;border:0" data-a="xstm" data-k="s" data-id="'+s.id+'">📒 كشف حساب</button><button class="pill" style="background:#eef0ff;border:0;color:#1e2380;margin-inline-start:6px" data-a="supedit159" data-id="'+s.id+'">تعديل</button><button class="pill" style="background:#fee2e2;border:0;color:#b91c1c;margin-inline-start:6px" data-a="supdel159" data-id="'+s.id+'">حذف</button></div><div class="row" style="margin-top:8px;gap:6px"><input id="sop_'+s.id+'" class="sp" inputmode="decimal" placeholder="إضافة رصيد افتتاحي (+/-)"><button class="btn ghost" style="width:auto;padding:8px 12px" data-a="xsupopen" data-id="'+s.id+'">إضافة</button></div></div>'}).join('')+'</div>'}
function vNewBuyB(){if(!X.nb)X.nb={sup:null,items:[],pay:'cash',paid:0,disc:0,note:''};var nb=X.nb,t=sum(nb.items),net=Math.max(0,t-nb.disc);var q=X.cq.trim();
 return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xbsub" data-v="list">رجوع</button><h2>فاتورة شراء جديدة</h2>'+(typeof whSel95==='function'?whSel95():'')+'<div class="box"><label class="lbl" style="margin-top:0">المورد</label><select id="b_sup" data-ch="nbf:sup"><option value="">اختر المورد</option>'+X.sups.map(function(s){return '<option value="'+s.id+'" '+(String(nb.sup)===String(s.id)?'selected':'')+'>'+esc(s.name)+'</option>'}).join('')+'</select></div><div class="box">'+prodPick('nb')+'</div>'+(lineRows('nb',nb.items)||'<div class="empty">لسه مفيش أصناف</div>')+'<div class="box"><label class="lbl" style="margin-top:0">الدفع</label><div class="opts"><button class="'+(nb.pay==='cash'?'on':'')+'" data-a="xbpay" data-v="cash">كاش</button><button class="'+(nb.pay==='credit'?'on':'')+'" data-a="xbpay" data-v="credit">آجل</button></div>'+(nb.pay==='credit'?'<label class="lbl">المدفوع مقدماً</label><input inputmode="decimal" data-ch="nbf:paid" value="'+nb.paid+'">':'')+'<label class="lbl">خصم</label><input inputmode="decimal" data-ch="nbf:disc" value="'+nb.disc+'"><div class="hr"></div><div class="row"><span class="sp">الإجمالي</span><b class="total">'+n(net)+' ج</b></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xsaveb">حفظ فاتورة الشراء</button><div class="mut" style="margin-top:8px">التكلفة بتتحدث تلقائياً بمتوسط التكلفة.</div></div></div>'}
function cashFlow(p){var f=function(a,t){return a.filter(function(x){return inPer(x.d,p)&&!x.cancelled&&!x.cancelled_at&&!x.__c27}).reduce(function(s,x){return s+Number(t(x))},0)};
 var inS=f(X.sales,function(x){return x.paid}),inC=f(X.pays.filter(function(x){return x.kind==='c'}),function(x){return x.amount});
 var outB=f(X.buys,function(x){return x.paid}),outS=f(X.pays.filter(function(x){return x.kind==='s'}),function(x){return x.amount}),outE=f(X.exps,function(x){return x.amount}),outR=f(X.rets.filter(function(x){return x.kind==='s'&&x.refund==='cash'}),function(x){return x.total});
 var rev=f(X.sales,function(x){return x.total})-f(X.rets.filter(function(x){return x.kind==='s'}),function(x){return x.total});
 var cogs=X.sales.filter(function(x){return inPer(x.d,p)&&!x.cancelled}).reduce(function(s,x){return s+(x.items||[]).reduce(function(a,l){return a+(window.__COGS329?window.__COGS329(l):0)},0)},0);
 var cogsRet=f(X.rets.filter(function(x){return x.kind==='s'}),function(x){return (x.items||[]).reduce(function(a,l){return a+(window.__COGS329?window.__COGS329(l):0)},0)});
 return{inn:inS+inC,out:outB+outS+outE+outR,rev:rev,cogs:cogs,cogsRet:cogsRet,exp:outE,profit:rev-(cogs-cogsRet)-outE,inS:inS,inC:inC,outB:outB,outS:outS,outE:outE,outR:outR}}


function vProfit(){var c=cashFlow(X.per);return '<div class="page" style="padding-top:0"><div class="box"><b>الأرباح</b>'+pchips('per',X.per)+'<div class="row"><span class="sp">صافي المبيعات</span><b>'+n(c.rev)+'</b></div><div class="row mut"><span class="sp">تكلفة البضاعة المباعة</span><span>'+n(c.cogs)+'</span></div><div class="row mut"><span class="sp">مصروفات</span><span>'+n(c.exp)+'</span></div><div class="hr"></div><div class="row"><span class="sp">صافي الربح</span><b class="total" style="color:'+(c.profit<0?'#b91c1c':'#1e2380')+'">'+n(c.profit)+' ج</b></div></div></div>'}
function printHtml(k,d){var items=d.items||[];var party=k==='b'?sname(d.supplier_id):cname(d.customer_id||d.party_id);
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(d.no)+'</title><style>body{font-family:Tahoma,Arial;padding:18px;color:#111}h1{margin:0;color:#0a0c26}table{width:100%;border-collapse:collapse;margin:14px 0}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:right}.t{font-size:20px;font-weight:bold}</style></head><body><h1>اورفكس Orvix</h1><div>'+(k==='b'?'فاتورة شراء':d.t==='r'?'مرتجع':'فاتورة بيع')+' رقم '+esc(d.no)+' • '+esc(d.d)+'</div><div>'+(k==='b'?'المورد':'العميل')+': '+esc(party)+'</div><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>'+items.map(function(l){return '<tr><td>'+esc(l.name)+'</td><td>'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+'</td><td>'+n(l.price)+'</td><td>'+n(l.q*l.price)+'</td></tr>'}).join('')+'</table>'+(Number(d.disc)>0?'<div>خصم: '+n(d.disc)+'</div>':'')+'<div class="t">الإجمالي: '+n(d.total)+' ج</div>'+(d.paid!==undefined?'<div>المدفوع: '+n(d.paid)+' • المتبقي: '+n(d.total-d.paid)+'</div>':'')+'<script>setTimeout(function(){window.print()},300)<\/script></body></html>'}
function nvLine(p,level){var u=level==='w'?'c':'p';return{pid:p.id,name:p.name,u:u,q:1,price:Number(typeof WP==='function'?WP(p,u):(u==='c'?p.carton_price:p.piece_price))}}
function nbLine(p){return{pid:p.id,name:p.name,u:'c',q:1,price:Math.round(Number(p.cost)*Number(p.per||1)*100)/100,sp:Number(p.carton_price)||0,upd:false}}
function pcsFix(l){var o={pid:l.pid,u:l.u,q:Number(l.q),price:Number(l.price)};if(l.pid==null)o.name=l.name;if(l.upd&&Number(l.sp)>0){o.upd=true;o.sp=Number(l.sp)}return o}
function viewDoc(k,id,t){X.sv=Object.assign({t:t||'s'},k==='r'?X.rets.filter(function(x){return String(x.id)===String(id)})[0]:docOf(k,id));return X.sv}
var XA={
 xper:function(d){X[d.k]=d.v;if(d.k==='per')loadSalesPage(true);else if(d.k==='bper')loadBuysPage(true);else render()},xtyp:function(d){X.typ=d.v;render()},xback:function(){X.sub='list';X.nv=null;X.sv=null;ST.err='';render()},xmore:function(){loadSalesPage(false)},xbmore:function(){loadBuysPage(false)},
 xnew:function(){X.sub='new';X.nv={cust:null,items:[],pay:'cash',paid:0,disc:0,note:'',level:'w'};X.cq='';X.isq='';ST.err='';render()},
 xcc:function(){X.nv.cust=null;render()},xcs:function(d){X.nv.cust=ST.custs.filter(function(c){return String(c.id)===d.id})[0];X.cq='';render()},
 xnc:function(){var nm=val('ncn');if(!nm)return;api('/rest/v1/customers',{method:'POST',body:{name:nm,phone:val('ncp')},prefer:'return=representation'}).then(function(r){var row=r&&r[0];if(!row||!row.id)throw new Error('العميل ماتحفظش');X.nv.cust={id:row.id,name:row.name,phone:row.phone,balance:0,credit_limit:row.credit_limit,credit_allowed:row.credit_allowed,blocked:row.blocked};render();return api('/rest/v1/customer_balances?select=*&order=name').then(function(c){ST.custs=c||[];ST.custsOpen=(c||[]).filter(function(c){return c.blocked!==true});var f=ST.custs.filter(function(x){return String(x.id)===String(row.id)})[0];if(f)X.nv.cust=f;render()}).catch(function(){})}).catch(fail)},
 xlvl:function(d){X.nv.level=d.v;X.nv.items.forEach(function(l){var p=ST.prods.filter(function(x){return x.id===l.pid})[0];if(p){l.u=d.v==='w'?'c':'p';l.price=Number(typeof WP==='function'?WP(p,l.u):(l.u==='c'?p.carton_price:p.piece_price))}});render()},
 xpay:function(d){X.nv.pay=d.v;try{var _ps=document.querySelectorAll('.mkwin [data-a="xpay"]');for(var _i=0;_i<_ps.length;_i++){var _b=_ps[_i];if(_b.getAttribute('data-v')===d.v)_b.classList.add('on');else _b.classList.remove('on');}return;}catch(_e){}render()},xbpay:function(d){X.nb.pay=d.v;render()},
 xadd:function(d){var p=ST.prods.filter(function(x){return String(x.id)===d.id})[0];if(!p)return;var nl=d.k==='nv'?nvLine(p,X.nv.level):nbLine(p);var items=d.k==='nv'?X.nv.items:X.nb.items;var ex=items.filter(function(l){return String(l.pid)===String(nl.pid)&&l.u===nl.u})[0];if(ex)ex.q=Number(ex.q)+1;else items.push(nl);X.isq='';render()},
 xrm:function(d){var o=(d.k==='nv'?X.nv:X.nb);var ln=o.items[+d.i];if(d.k==='nv'&&ln&&!o.eid&&typeof voidLog==='function'){try{voidLog('item_removed',{payload:{line:{pid:ln.pid,name:ln.name,q:Number(ln.q)||0,price:Number(ln.price)||0},items:o.items.map(function(l){return{pid:l.pid,name:l.name,u:l.u,q:l.q,price:l.price}}),total:o.items.reduce(function(t,l){return t+Number(l.q||0)*Number(l.price||0)},0)}})}catch(e){}}o.items.splice(+d.i,1);render()},
 xu:function(d){var o=d.k==='nv'?X.nv:X.nb,l=o.items[+d.i],p=ST.prods.filter(function(x){return x.id===l.pid})[0];var _ou=l.u,_op=Number(l.price)||0,_pc=function(u){var q=0;try{q=Number(typeof posPcs95==='function'?(posPcs95(p,u)||0):0)}catch(e){q=0}return q>0?q:(u==='c'?Number(p.per||1):1)};l.u=d.u;if(d.k==='nb'){var _cv=_op>0?_op/_pc(_ou)*_pc(d.u):0;l.price=_cv>0?Math.round(_cv*100)/100:Math.round(Number(p.cost||0)*_pc(d.u)*100)/100}else{l.price=Number(typeof posPrice95==='function'?posPrice95(p,d.u):(typeof WP==='function'?WP(p,d.u):(d.u==='c'?p.carton_price:p.piece_price)))};if(d.k==='nb')l.sp=Number(typeof posPrice95==='function'?posPrice95(p,d.u):(d.u==='c'?p.carton_price:p.piece_price))||0;render()},
 xsave:function(d){var nv=X.nv;if(!nv.items.length){ST.err='ضيف صنف الأول';return render()}if(nv.pay==='credit'&&!nv.cust){ST.err='الآجل لازم له عميل';return render()}var _bad89=(nv.items||[]).filter(function(l){return !(Number(l.q)>0)})[0];if(_bad89){ST.err='الكمية لازم تكون أكبر من صفر — '+_bad89.name;return render()}
  (function(){var _pl={customer_id:nv.cust?nv.cust.id:'',items:mkApplyOffers(nv.items).map(pcsFix),disc:Number(nv.disc)||0,pay:nv.pay,paid:Number(nv.paid)||0,note:nv.note,d:window.__MKDATE(),req:(nv.__req||(nv.__req=((window.crypto&&crypto.randomUUID)?crypto.randomUUID():(String(Date.now())+'-'+Math.random().toString(16).slice(2))))) };var _wh=(window.__WH&&window.__WH.id)||null;return api('/rest/v1/rpc/post_sale_v3',{method:'POST',body:{p:_pl,p_wh:_wh}}).catch(function(e){var m=String((e&&e.message)||e||'');if(/PGRST202|Could not find the function|schema cache/i.test(m))return api('/rest/v1/rpc/post_sale',{method:'POST',body:{p:_pl}});throw e})})().then(function(r){if(!r||!r.no){ST.err='الفاتورة ماتحفظتش على السيرفر. جرّب تاني، ولو اتكرر ابعت الرسالة دي للمدير: '+(r&&(r.error||r.message)||'no_invoice_number');try{toast(ST.err)}catch(x){}render();return}ST.err='';window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);var m=d.m;toast('تم حفظ الفاتورة '+(r&&r.no||''));if(m==='new'){XA.xnew()}else{X.sub='list';X.nv=null;render()}if(m==='print'&&r){return loadAll().then(function(){window.__LIGHT=0;var s=X.sales.filter(function(x){return x.no===r.no})[0];if(s)XA.xprint({k:'s'},Object.assign({t:'s'},s))})}return loadAll().then(function(){window.__LIGHT=0;render()},function(e){window.__LIGHT=0;throw e})}).catch(fail)},
 xview:function(d){var v=viewDoc(d.t==='r'?'r':'s',d.id,d.t);X.sub='view';ST.err='';render();if(d.t!=='r')lazyItems('s',d.id)},xviewb:function(d){viewDoc('b',d.id,'b');X.bsub='view';ST.err='';render();lazyItems('b',d.id)},
 xprint:function(d,doc){var v=doc||X.sv;var w=inlineWindow69();if(w){w.document.write(printHtml(d.k,v));w.document.close()}else{ST.err='المتصفح منع نافذة الطباعة';render()}},
 xrow80:function(d){var k=String(d.k||''),id=d.id;if(!id)return;if(k==='view'){viewDoc('s',id,'s');X.sub='view';ST.err='';render();lazyItems('s',id);return}var v=viewDoc('s',id,'s');if(k==='print'){api('/rest/v1/sales?select=id,items&id=eq.'+encodeURIComponent(id)).then(function(r){var v2=Object.assign({},v);if(r&&r[0]&&r[0].items)v2.items=r[0].items;A.xprint({k:'s'},v2)}).catch(fail);return}if(k==='cancel'){if(!v||v.cancelled)return;if(!confirm('إلغاء الفاتورة '+v.no+'؟ المخزون هيرجع.'))return;if(typeof voidLog==='function'){try{voidLog('sale_cancelled',{sale_id:v.id,sale_no:v.no,total:v.total,items_count:(v.items||[]).length,payload:{sale:v}})}catch(e){}}rpc('cancel_sale',{p_id:v.id}).then(function(){X.sub='list';return done('تم إلغاء الفاتورة')}).catch(fail)}},
 xcancel:function(d){var v=X.sv;if(ST.busy)return;if(!confirm('إلغاء الفاتورة '+v.no+'؟ المخزون هيرجع.'))return;var why=null;try{why=window.prompt('سبب إلغاء الفاتورة '+v.no+'؟ (مطلوب — بيتسجل في سجل التلاعب)','')}catch(e){why=null}if(why===null||why===undefined)return;why=String(why||'').trim();if(!why){toast('لازم تكتب سبب الإلغاء — الفاتورة متلغيتش');return}if(typeof voidLog==='function'){try{if(d.k==='b')voidLog('purchase_cancelled',{buy_id:v.id,sale_no:v.no,total:v.total,items_count:(v.items||[]).length,payload:{buy:v,reason:why}});else voidLog('sale_cancelled',{sale_id:v.id,sale_no:v.no,total:v.total,items_count:(v.items||[]).length,payload:{sale:v,reason:why}})}catch(e){}}ST.busy=true;rpc(d.k==='b'?'cancel_purchase':'cancel_sale',{p_id:v.id}).then(function(){ST.busy=false;X.sub='list';X.bsub='list';return done('تم الإلغاء')}).catch(fail)},
 xret:function(){X.rt={sale:X.sv,q:{},refund:((X.sv&&X.sv.customer_id)?'credit':'cash')};X.sub='ret';ST.err='';render();try{whPrefetch103('s',X.rt.sale&&X.rt.sale.id)}catch(e){} },xrf:function(d){if(d.v==='credit'&&!(X.rt&&X.rt.sale&&X.rt.sale.customer_id)){ST.err='الفاتورة دي ملهاش عميل — رد المبلغ لازم يكون «كاش»';render();return}X.rt.refund=d.v;ST.err='';render()},
 xsaveret:function(){var r=X.rt,it=[],tot=0;r.sale.items.forEach(function(l,i){var q=Number(r.q[i])||0;if(q>0){if(q>l.q){ST.err='ما ينفعش ترجّع الكمية دي — المتاح '+n(l.q)+' '+(l.name||'')}it.push({pid:l.pid,u:l.u,q:q,price:l.price,source_line:i});tot+=q*Number(l.price||0)}});if(ST.err&&/ما ينفعش/.test(ST.err))return render();if(!it.length){ST.err='ما ينفعش ترجّع صفر — اكتب كمية أكبر من صفر';return render()}if(r.refund==='credit'&&!r.sale.customer_id){ST.err='الفاتورة دي ملهاش عميل — اختار «كاش» لرد المبلغ';render();return}if(ST.busy){try{toast('جاري الحفظ — استنى لحظة')}catch(e){}return}ST.busy=true;
  var _rb=null;try{_rb=document.querySelector('[data-a="xsaveret"]');if(_rb){_rb.disabled=true;_rb.textContent='جاري الحفظ…'}}catch(e){}
  var _rel=function(){ST.busy=false;try{if(_rb){_rb.disabled=false;_rb.textContent='حفظ المرتجع'}}catch(e){}};
  var _p=postRet103({kind:'s',party_id:r.sale.customer_id,items:it,refund:r.refund,note:'مرتجع '+r.sale.no,source_invoice_id:r.sale.id},whOfSale97(r.sale));
  var _to=new Promise(function(_,rej){setTimeout(function(){rej({message:'ماحصلش حفظ، جرّب تاني'})},5000)});
  return Promise.race([_p,_to]).then(function(res){_rel();ST.err='';X.sub='list';X.rt=null;return Promise.resolve().then(function(){return refreshBal40()}).catch(function(){return null}).then(function(){try{return done('تم حفظ المرتجع رقم '+((res&&res.no)||'')+' بإجمالي '+n(tot)+' ج')}catch(e){return null}})},function(e){_rel();return fail(e)})},
 xnewb:function(){X.bsub='new';X.nb={sup:'',items:[],pay:'cash',paid:0,disc:0};X.isq='';ST.err='';render()},xbsub:function(d){X.bsub=d.v;ST.err='';render()},
 xsaveb:function(){var nb=X.nb;if(!nb.sup){ST.err='اختار المورد';return render()}if(!nb.items.length){ST.err='ضيف صنف الأول';return render()}rpc('post_purchase',{supplier_id:Number(nb.sup),items:nb.items.map(pcsFix),disc:Number(nb.disc)||0,pay:nb.pay,paid:Number(nb.paid)||0}).then(function(r){if(!r||!r.no){ST.err='فاتورة الشراء ماتحفظتش على السيرفر. جرّب تاني، ولو اتكرر ابعت الرسالة دي للمدير: '+(r&&(r.error||r.message)||'no_invoice_number');try{toast(ST.err)}catch(x){}render();return}ST.err='';X.bsub='list';X.nb=null;var m='تم حفظ فاتورة الشراء';if(r&&r.upd)m+=' • اتحدّث سعر البيع لـ '+r.upd+' صنف';return done(m)}).catch(fail)},
 xnsup:function(){var nm=val('nsn');if(!nm){ST.err='اكتب اسم المورد';render();return}try{var _p159=String(val('nsp')||'').replace(/[^0-9]/g,'');if(_p159){var _l159=(X.sups||[]).concat(X.sbal||[]);var _d159=_l159.filter(function(x){return String(x.phone||'').replace(/[^0-9]/g,'')===_p159})[0];if(_d159){ST.err='المورد مسجل بالفعل: '+_d159.name;toast(ST.err);render();return}}}catch(e){}var oraw=(val('nso')||'').trim(),opn=oraw===''?null:+oraw;if(opn!==null&&!isFinite(opn)){ST.err='اكتب رصيد افتتاحي صحيح';render();return}if(opn===0)opn=null;rpc('admin_add_supplier',{p_name:nm,p_phone:val('nsp'),p_opening:opn}).then(function(){return loadExt().catch(function(){}).then(function(){return done('تمت إضافة المورد')})}).catch(fail)},
 xsupopen:function(d){var raw=(val('sop_'+d.id)||'').trim(),opn=raw===''?null:+raw;if(opn===null||!isFinite(opn)||opn===0){ST.err='اكتب مبلغ الرصيد الافتتاحي الأول';render();return}__OPEN('s',+d.id,opn,'').then(function(r){return done('اتسجل. إجمالي الرصيد الافتتاحي: '+n(r.total)+' ج')}).catch(fail)},
 xpayc:function(){if(window.__PAYBUSY)return;var a=__NUMP(val('m_ca'));a=Math.round(a*100)/100;if(!(a>0)){ST.err='اكتب مبلغ';return render()}window.__PAYBUSY=1;api('/rest/v1/payments',{method:'POST',body:{kind:'c',party_id:+$('#m_c').value,amount:a,note:'تحصيل'}}).then(function(){window.__PAYBUSY=0;return done('تم تسجيل التحصيل')}).catch(function(e){window.__PAYBUSY=0;fail(e)})},
 xpays:function(){if(window.__PAYBUSY)return;var a=__NUMP(val('m_sa'));a=Math.round(a*100)/100;if(!(a>0)){ST.err='اكتب مبلغ';return render()}window.__PAYBUSY=1;api('/rest/v1/payments',{method:'POST',body:{kind:'s',party_id:+$('#m_s').value,amount:a,note:'دفع لمورد'}}).then(function(){window.__PAYBUSY=0;return done('تم تسجيل الدفع')}).catch(function(e){window.__PAYBUSY=0;fail(e)})},
 xexp:function(){if(window.__PAYBUSY)return;var a=__NUMP(val('m_ea'));a=Math.round(a*100)/100;var c=val('m_ec');if(!c||!(a>0)){ST.err='اكتب البند والمبلغ';return render()}window.__PAYBUSY=1;api('/rest/v1/expenses',{method:'POST',body:{cat:c,amount:a}}).then(function(){window.__PAYBUSY=0;return done('تم تسجيل المصروف')}).catch(function(e){window.__PAYBUSY=0;fail(e)})},
 xapply:function(){var c=Object.keys(X.cnt).filter(function(k){return X.cnt[k]!==''&&X.cnt[k]!==undefined}).map(function(k){return{pid:+k,counted:Math.round(Number(X.cnt[k])*1000)/1000}});if(!c.length){ST.err='اكتب كميات الأول';return render()}if(typeof WHSTK==='function'&&c.some(function(x){try{return WHSTK({id:x.pid})===null}catch(e){return false}})){ST.err='الرصيد لسه ماجاش — استنى تحميل أرصدة المخزن الأول ومتحفظش جرد على صفر';return render()}if(!confirm('تعديل المخزون حسب الجرد؟'))return;rpc('apply_count',{p_counts:c}).then(function(r){X.cnt={};return done('تم الجرد')}).catch(function(e){var m=String((e&&e.message)||e||'');ST.err=/bad_counted/.test(m)?'الجرد بيقبل أعداد صحيحة بس دلوقتي — شيل الكسر (مثال: 92 بدل 92.8)':(/not_allowed|not_authenticated/.test(m)?'الحساب ده مش مسموح له بالجرد':(/would go negative/.test(m)?'الكمية أكبر من المخزون المتاح':'الجرد ماتحفظش: '+tr(m)));ST.busy=false;render()})},
 xmenu:function(){X.menu=!X.menu;render()},xgo:function(d){if(d.v==='users')loadUsers();if(d.v==='coup')loadCoup();if(d.v==='ofr')loadOfr();if(d.v==='rep')loadInv();X.menu=false;X.sub='list';X.bsub='list';ST.tab=d.v;ST.err='';render()}};
Object.keys(XA).forEach(function(k){A[k]=XA[k]});
function xchange(el){try{window.__XCH=xchange}catch(e){}var c=el.getAttribute('data-ch');if(!c)return;var p=c.split(':'),v=el.value;
 if(p[0]==='nv'||p[0]==='nb'){var o=p[0]==='nv'?X.nv:X.nb;var _q89=(window.__NUMP?window.__NUMP(v):(Number(v)||0));if(p[2]==='q'&&_q89<0){_q89=0;try{el.value='0'}catch(e){}}if((p[2]==='price'||p[2]==='sp')&&_q89<0){_q89=0;try{el.value='0'}catch(e){};try{toast('السعر مينفعش يكون سالب')}catch(e){}}o.items[+p[1]][p[2]]=_q89;if(p[0]==='nb'&&p[2]==='sp'){var box=el.closest('.row'),bt=box&&box.querySelector('[data-a="xupd"]');if(bt){var line=o.items[+p[1]],ok=line._spApplied===line.u+':'+Number(line.sp);bt.disabled=!!line._spBusy||ok;bt.textContent=ok?'اتحدّث ✓':ST.role==='admin'?'تحديث السعر':'تحديث مع الحفظ'}return}}
 else if(p[0]==='ebc'){bcLookup(v);return}
 else if(p[0]==='ecatpick'){var ci=document.getElementById('e_cat');if(ci){ci.style.display=v==='__new'?'':'none';ci.value=v==='__new'?'':v;if(v==='__new')ci.focus()}if(ST.edit){ST.edit._catsel=v==='__new'?'__new':'';ST.edit.cat=v==='__new'?'':v}return}
 else if(p[0]==='nvf'){if(p[1]==='note'){X.nv.note=v}else{var _nv0=(window.__NUMP?window.__NUMP(v):(Number(v)||0));if(_nv0<0){_nv0=0;try{el.value='0'}catch(e){};try{toast(p[1]==='disc'?'الخصم مينفعش يكون سالب':'المدفوع مينفعش يكون سالب')}catch(e){}}X.nv[p[1]]=_nv0}}else if(p[0]==='nbf')X.nb[p[1]]=(p[1]==='sup'||p[1]==='note')?v:(window.__NUMP?window.__NUMP(v):(Number(v)||0));
 else if(p[0]==='rt')X.rt.q[p[1]]=v;else if(p[0]==='cnt'){var _c0=(v===null||v==='')?'':String(v);if(String(X.cnt[p[1]]===undefined?'':X.cnt[p[1]])!==_c0){X.cnt[p[1]]=_c0;cntPaint(p[1])}return}
 else if(p[0]==='cntc'||p[0]==='cntp'){var pr=ST.prods.filter(function(x){return String(x.id)===p[1]})[0];var pe=pr?(Number(pr.per)||1):1;var cur=X.cnt[p[1]];var cc=p[0]==='cntc'?v:(cur===undefined||cur===''?'':String(Math.floor(Number(cur)/pe)));var pp=p[0]==='cntp'?v:(cur===undefined||cur===''?'':String(Number(cur)%pe));if(cc===''&&pp==='')X.cnt[p[1]]='';else X.cnt[p[1]]=String((Number(cc)||0)*pe+(Number(pp)||0))}if(p[0]==='cntc'||p[0]==='cntp')cntPaint(p[1]);
 else if(String(p[0]).indexOf('cnt')!==0){
  if((p[0]==='nv'||p[0]==='nb')&&(p[2]==='q'||p[2]==='price')){
   try{
    var _ln=(p[0]==='nv'?X.nv:X.nb),_it=_ln.items[+p[1]],_tt=(Number(_it.q)||0)*(Number(_it.price)||0);
    var _rw=(el.closest&&el.closest('.box'))||null,_tb=_rw?_rw.querySelector('.row.mut b'):null;
    if(_tb)_tb.innerHTML=n(_tt)+'<span class="mkcursym"> ج</span>';
    var _g=0;(_ln.items||[]).forEach(function(l){_g+=(Number(l.q)||0)*(Number(l.price)||0)});
    if(_ln.disc)_g=Math.max(0,_g-Number(_ln.disc||0));
    var _s=n(_g)+' ج';
    var _f=document.querySelector('.mkwin .mkwtot b');if(_f)_f.textContent=_s;
    var _m=document.querySelector('.mkwin .mktot b');if(_m)_m.textContent=_s;
    return;
   }catch(_e){}
  }
  render()
 }
}

/* ===== Dashboard ===== */
function vHome(){try{window.T253&&window.T253('vHome')}catch(e){}var t=cashFlow('t'),m=cashFlow('m');var rec=0,recOK=false,pay=0,payOK=false;try{(ST.custs||[]).forEach(function(c){var b=c&&c.balance;if(b!==null&&b!==undefined&&isFinite(Number(b))){rec+=Number(b);recOK=true}})}catch(e){}try{(X.sbal||[]).forEach(function(c){var b=c&&c.balance;if(b!==null&&b!==undefined&&isFinite(Number(b))){pay+=Math.max(0,Number(b));payOK=true}})}catch(e){}
 var low=(ST.prods||[]).filter(function(p){return p.active!==false&&Number(p.min_stock)>0&&Number(p.stock)<=Number(p.min_stock)}),outZero=(ST.prods||[]).filter(function(p){return p.active!==false&&Number(p.stock)<=0}),newO=(ST.orders||[]).filter(function(o){return o.status==='new'}).length;
 var stockVal=(ST.prods||[]).filter(function(p){return p.active!==false}).reduce(function(s,p){return s+p.stock*Number(p.cost||0)},0);
 var days=[],mx=1;for(var i=6;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);var k=dsr(d);var v=(X.sales||[]).filter(function(s){return s.d===k&&!s.cancelled}).reduce(function(a,s){return a+Number(s.total)},0);days.push({k:k,v:v,l:['ح','ن','ث','ر','خ','ج','س'][d.getDay()]});if(v>mx)mx=v}
 var bars=days.map(function(d,i){var h=Math.round(d.v/mx*90);return '<g><rect x="'+(i*42+8)+'" y="'+(100-h)+'" width="28" height="'+Math.max(h,2)+'" rx="7" fill="'+(i===6?'#22d3ee':'#1e2380')+'"/><text x="'+(i*42+22)+'" y="116" text-anchor="middle" font-size="11" fill="#666c8c">'+d.l+'</text></g>'}).join('');
 var top={};(X.sales||[]).filter(function(s){return inPer(s.d,'m')&&!s.cancelled}).forEach(function(s){(s.items||[]).forEach(function(l){if(l&&l.pid!=null)top[l.name]=(top[l.name]||0)+l.q*l.price})});
 var tl=Object.keys(top).map(function(k){return[k,top[k]]}).sort(function(a,b){return b[1]-a[1]}).slice(0,5),tm=tl.length?tl[0][1]:1;
 var dc=(ST.custs||[]).filter(function(c){return c.balance>0}).sort(function(a,b){return b.balance-a.balance}).slice(0,4);
 var _ic0=(window.OVI&&OVI.ic)?OVI.ic:function(){return ''};
 function ic(x,s){try{return _ic0(x,s)}catch(e){return ''}}
 function m2(v){return '<span class="amt">'+n(v)+'</span><small>\u062c</small>'}
 function card(cls,icon,t,v){return '<div class="c '+cls+'"><div class="t"><i>'+ic(icon,17)+'</i>'+t+'</div><div class="v">'+v+'</div></div>'}
 var waitO=(ST.orders||[]).filter(function(o){return o.status!=='delivered'&&o.status!=='cancelled'}).length;
 /* v571: read the home card from the report80 'home' payloads (the 'flow' keys were never loaded on this screen, so both cards stayed «—») */
 var mOK=false,tOK=false,mRev=null,tRev=null,mProf=null;
 try{
  var _td0=dsr(new Date()),_mf0=_td0.slice(0,7)+'-01';
  var _hk0=reportKey80('home',_mf0,_td0),_dk0=reportKey80('home',_td0,_td0);
  /* v572: the two home cards no longer wait for can80(). The report80 RPC enforces access
     on the server, so calling it directly is safe. One attempt per key per 20s and never
     after a recorded error, so this can never become a retry loop. */
  try{
   window.__HK572=window.__HK572||{};
   var _want=[[_hk0,_mf0],[_dk0,_td0]];
   for(var _i0=0;_i0<_want.length;_i0++){
    var _k0=_want[_i0][0];
    if(AG80.data[_k0]||AG80.busy[_k0]||AG80.errors[_k0])continue;
    var _t0=window.__HK572[_k0]||0;
    if(Date.now()-_t0<20000)continue;
    window.__HK572[_k0]=Date.now();
    try{fetchReport80('home',_want[_i0][1],_td0).catch(function(){})}catch(e){}
   }
  }catch(e){}
  var _rh0=AG80.data[_hk0];
  var _dh0=AG80.data[_dk0];
  if(_rh0&&_rh0.rev!=null){mOK=true;mRev=_rh0.rev;mProf=_rh0.profit}
 var hDebt582=null,hPay582=null,hStock582=null;
 try{if(_rh0){if(_rh0.customer_debt!=null)hDebt582=Number(_rh0.customer_debt);if(_rh0.supplier_debt!=null)hPay582=Number(_rh0.supplier_debt);if(_rh0.stock_value!=null)hStock582=Number(_rh0.stock_value)}}catch(e){}
  if(_dh0&&_dh0.rev!=null){tOK=true;tRev=_dh0.rev}
  if(!tOK&&_rh0){var _l0=(_rh0.days||[]).filter(function(x){return String(x.d).slice(0,10)===_td0})[0];if(_l0){tOK=true;tRev=Number(_l0.total||0)}}
 }catch(e){}
 function kp(ic,lb,v,cl,go){return '<div class="kpi" style="background:'+cl+'" '+(go?'data-a="xgo" data-v="'+go+'"':'')+'><span class="ki">'+ic+'</span><small>'+lb+'</small><b>'+v+'</b></div>'}
 function tile(ic,lb,go,act){return '<button class="tile" data-a="'+(act||'xgo')+'" data-v="'+go+'"><span>'+ic+'</span>'+lb+'</button>'}
 return '<div class="page"><h2>\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629</h2><div class="ovk">'
 +'<div class="c hero2"><div class="t"><i>'+ic('trend',17)+'</i>\u0635\u0627\u0641\u064a \u0645\u0628\u064a\u0639\u0627\u062a \u0627\u0644\u064a\u0648\u0645</div><div class="v">'+(tOK?m2(tRev):'\u2014')+'</div></div>'
 +card('','trend','\u0631\u0628\u062d \u0627\u0644\u0634\u0647\u0631',(mOK?m2(mProf):'\u2014'))
 +card('','receipt','\u0645\u0628\u064a\u0639\u0627\u062a \u0627\u0644\u0634\u0647\u0631 (\u0635\u0627\u0641\u064a)',(mOK?m2(mRev):'\u2014'))
 +card('','truck','\u0645\u0633\u062a\u062d\u0642 \u0644\u0644\u0645\u0648\u0631\u062f\u064a\u0646',(hPay582!=null?m2(hPay582):((((window.COMPLETE80||{}).supplier_balances===true)&&payOK)?m2(pay):'\u2014')))
 +card('neg','users','\u062f\u064a\u0648\u0646 \u0627\u0644\u0639\u0645\u0644\u0627\u0621',(hDebt582!=null?m2(hDebt582):((((window.COMPLETE80||{}).customer_balances===true)&&recOK)?m2(rec):'\u2014')))
 +'<div class="c" style="grid-column:1/-1"><div class="t"><i>'+ic('pack',17)+'</i>\u0642\u064a\u0645\u0629 \u0627\u0644\u0645\u062e\u0632\u0648\u0646 \u0628\u0627\u0644\u062a\u0643\u0644\u0641\u0629</div><div class="v">'+(hStock582!=null?m2(hStock582):(((window.COMPLETE80||{}).products===true)?m2(stockVal):'\u2014'))+'</div></div></div>'
 +'<div class="ovs"><span class="'+(low.length?'w':'')+'"><b>'+n(low.length)+'</b>\u0623\u0635\u0646\u0627\u0641 \u0646\u0627\u0642\u0635\u0629</span><span><b>'+n(waitO)+'</b>\u0644\u0645 \u062a\u0633\u0644\u0645</span><span><b>'+n(newO)+'</b>\u0637\u0644\u0628\u0627\u062a \u062c\u062f\u064a\u062f\u0629</span></div>'
 +'</div>'
 +'<div class="box dashwide"><div class="row"><b class="sp">\u0645\u0628\u064a\u0639\u0627\u062a \u0622\u062e\u0631 7 \u0623\u064a\u0627\u0645</b><span class="mut">'+n(days.reduce(function(a,d){return a+d.v},0))+' \u062c</span></div><svg viewBox="0 0 300 124" style="width:100%;margin-top:8px">'+bars+'</svg></div>'
 +(dc.length?'<div class="box dashwide"><b>\u0623\u0639\u0644\u0649 \u0645\u062f\u064a\u0648\u0646\u064a\u0627\u062a</b>'+dc.map(function(c){return '<div class="row" style="margin-top:8px"><span class="sp">'+esc(c.name)+'</span><b style="color:#c0262d">'+n(c.balance)+' \u062c</b></div>'}).join('')+'</div>':'')
 +''}
A.xnewgo=function(){X.sub='new';ST.tab='sale';X.nv={cust:null,items:[],pay:'cash',paid:0,disc:0,note:'',level:'w'};X.cq='';X.isq='';ST.err='';render()};
A.xnewbgo=function(){ST.tab='buy';A.xnewb&&A.xnewb({})};

/* ===== patch3: rep activation by QR + users control ===== */
var ACT=null;try{var mm=String(location.hash||'').match(/act=([0-9a-f]{16,64})/);if(mm){ACT=mm[1];store.set('mk_act',ACT)}else ACT=store.get('mk_act')}catch(e){}
function loadRole(){return loadRole0().then(function(){if(MODE==='rep'&&!ST.role&&ACT&&ST.sess){return rpc('activate_rep',{p_token:ACT}).then(function(){ACT=null;store.del('mk_act');return loadRole0()}).catch(function(e){ST.err=/invalid_code/.test(e.message)?'كود التفعيل غير صالح أو منتهي أو مستخدم. اطلب كود جديد من الإدارة.':tr(e.message);ACT=null;store.del('mk_act')})}})}
function vLogin0(){var up=MODE==='rep'&&ST.rup&&ACT;
 return head(MODE==='rep'?(up?'حساب مندوب جديد':'دخول المندوب'):(ROLELINK?'دخول '+roleLbl(ROLELINK):'لوحة الإدارة'))+'<div style="text-align:center;margin:14px 0 -4px"><span class="lgb">'+pnLogo()+'</span></div>'+'<div class="auth"><div class="box" style="margin-top:14px">'+(MODE==='rep'&&ACT?'<div class="st s-delivered" style="display:inline-block;margin-bottom:8px">✓ كود تفعيل المندوب موجود</div>':'')+(up?'<label class="lbl" style="margin-top:0">الاسم</label><input id="a_name"><label class="lbl">الموبايل</label><input id="a_ph" inputmode="tel">':'')+'<label class="lbl" '+(up?'':'style="margin-top:0"')+'>الإيميل</label><input id="a_email" type="email" dir="ltr"><label class="lbl">كلمة السر</label><input id="a_pass" type="password" dir="ltr">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="'+(up?'rsignup':'login')+'">'+(up?'إنشاء الحساب وتفعيله':'دخول')+'</button>'+(MODE==='rep'&&ACT?'<br><button class="btn ghost" data-a="rtoggle">'+(up?'عندي حساب بالفعل':'مندوب جديد؟ أنشئ حساب')+'</button>':'')+'</div>'+(MODE==='rep'&&!ACT?'<div class="box mut">حساب المندوب بيتفعّل بالـ QR اللي بتديهولك الإدارة. افتح الرابط من الـ QR أول مرة.</div>':'')+(MODE!=='rep'&&!ST.adminExists?'<div class="box mut">لسه مفيش مدير. أنشئ مستخدم من Supabase (Authentication > Users > Add user)، سجّل دخول بيه هنا، وبعدين اضغط "تفعيل كمدير".</div>':'')+'</div>'}
var ROLELINK=window.MK_ROLE_PWA?window.MK_ROLE_PWA.role:(new URLSearchParams(location.search)).get('role')||'';
if(['admin','manager','accountant','storekeeper','cashier','orderclerk'].indexOf(ROLELINK)<0)ROLELINK='';
function staffBase(role){return new URL(role==='price'?'price.html':role+'/',document.baseURI).href}
function roleGate(){var ok=MODE==='rep'?ST.role==='rep':(!ST.role?!ST.adminExists:['admin','manager','accountant','storekeeper','cashier','orderclerk'].indexOf(ST.role)>=0);if(ok&&MODE!=='rep'&&ROLELINK&&ST.role)ok=ST.role===ROLELINK||(window.MK_GUEST&&ROLELINK==='admin'&&ST.role==='manager');if(!ok){var _rsg=function(){try{var _rl=ROLELINK||'';var _lb={manager:'\u0645\u062f\u064a\u0631',cashier:'\u0643\u0627\u0634\u064a\u0631',accountant:'\u0645\u062d\u0627\u0633\u0628',storekeeper:'\u0645\u062e\u0632\u0646',orderclerk:'\u0637\u0644\u0628\u0627\u062a',rep:'\u0645\u0646\u062f\u0648\u0628'};if(ST.role){if(_rl&&_rl!=='admin'){ST.err='\u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0647 \u0645\u0634 \u062d\u0633\u0627\u0628 '+(_lb[_rl]||_rl)+'. \u0627\u062f\u062e\u0644 \u0628\u062d\u0633\u0627\u0628 '+(_lb[_rl]||_rl)+' \u0645\u0646 \u0631\u0627\u0628\u0637\u0647.'}else{ST.err='\u0627\u0644\u062d\u0633\u0627\u0628 \u062f\u0647 \u0645\u0634 \u062d\u0633\u0627\u0628 \u0645\u062f\u064a\u0631. \u0627\u062f\u062e\u0644 \u0628\u062d\u0633\u0627\u0628 \u0645\u062f\u064a\u0631.'}}}catch(e){}};if(ST.needProf&&ST.sess){_rsg();ST.role=null;ST.prof=null;return}_rsg();saveSess(null);ST.role=null;ST.prof=null}}
var loadRoleG=loadRole;loadRole=function(){return loadRoleG().then(roleGate)};
function vSplash(){return '<div class="page" style="min-height:70vh;display:flex;align-items:center;justify-content:center"><div class="spl">'+pnLogo()+'<div class="mut" style="margin-top:8px;font-weight:700">اورفكس Orvix</div></div></div>'}
function vWrong(){return head('غير مسموح')+'<div class="page"><div class="box"><p>'+(MODE==='rep'?(ST.err?esc(ST.err):'حسابك مش مفعّل كمندوب. لازم تفتح رابط الـ QR الخاص بالتفعيل من الإدارة أول مرة.'):'حساب المندوب بيفتح من رابط المندوب فقط.')+'</p><button class="btn ghost" data-a="logout">تسجيل الخروج</button></div></div>'}
function repBase(){return store.get('mk_repurl')||new URL('rep.html',document.baseURI).href}
function qrSvg(t){try{var q=qrcode(0,'M');q.addData(t);q.make();return q.createSvgTag({cellSize:6,margin:3,scalable:true})}catch(e){return '<div class="err">تعذر إنشاء الـ QR</div>'}}
function vRep0x(){return vRep0()}
function vRep(){try{window.T253&&window.T253('vRep')}catch(e){}var iv=ST.inv||[];var s=ST.qr;
 var sheet=s?'<div class="sheet" data-a="closeqr"><div data-stop="1" style="text-align:center"><h2 style="margin-top:0">كود تفعيل مندوب</h2><div class="mut">'+(s.name?esc(s.name)+' • ':'')+'الكود يُستخدم مرة واحدة وينتهي بعد 7 أيام</div><div style="background:#fff;border-radius:18px;padding:10px;margin:12px auto;max-width:270px">'+qrSvg(repBase()+'#act='+s.token)+'</div><div class="mut" style="font-size:12px;word-break:break-all" dir="ltr">'+esc(repBase()+'#act='+s.token)+'</div><br><button class="btn" data-a="qrshare">مشاركة الرابط</button><br><button class="btn ghost" data-a="qrcopy">نسخ الرابط</button><br><label class="lbl">رابط صفحة المندوب (لو مختلف)</label><input id="repurl" dir="ltr" value="'+esc(repBase())+'"><br><button class="btn ghost" data-a="qrurl">حفظ الرابط وتحديث الـ QR</button></div></div>':'';
 return '<div class="page"><div class="box"><h2 style="margin-top:0">إضافة مندوب بكود QR</h2><div class="mut">المندوب يمسح الـ QR، يسجل بإيميله، ويتفعّل تلقائي كمندوب. بدون الكود مفيش صلاحيات.</div><label class="lbl">اسم المندوب</label><input id="q_name"><label class="lbl">الموبايل</label><input id="q_phone" inputmode="tel"><label class="lbl">نسبة العمولة %</label><input id="q_comm" inputmode="decimal" value="0">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="qrnew">إنشاء QR تفعيل</button></div>'+(iv.length?'<div class="box"><b>أكواد لسه مستخدمتش ('+iv.length+')</b>'+iv.map(function(i){return '<div class="row" style="margin-top:10px"><div class="sp"><b>'+esc(i.name||'مندوب')+'</b><div class="mut">ينتهي '+new Date(i.expires_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'})+'</div></div><button class="pill" style="background:#1e2380" data-a="qrshow" data-t="'+i.token+'">عرض QR</button><button class="pill" style="background:#c0262d" data-a="qrrev" data-t="'+i.token+'">إلغاء</button></div>'}).join('')+'</div>':'')+vRep0()+sheet+'</div>'}
function roleLbl(r){return{admin:'مدير',owner:'مالك',manager:'مدير بصلاحيات',accountant:'محاسب',storekeeper:'أمين مخزن',cashier:'كاشير',orderclerk:'موظف طلبات',rep:'مندوب',customer:'عميل',price:'قارئ الأسعار'}[r]||r}
function uBanned(u){return !!u&&(u.blocked===true||u.banned===true||u.active===false)}
function vUsers(){var q=(ST.uq||'').trim().toLowerCase(),f=ST.uf||'all';if(f!=='all'&&!(ST.users||[]).some(function(u){return roleLbl(u.role)===roleLbl(f)})){f='all';ST.uf='all'}var l=(ST.users||[]).filter(function(u){return(f==='all'||roleLbl(u.role)===roleLbl(f))&&(!q||((u.name||'')+(u.email||'')+(u.phone||'')).toLowerCase().indexOf(q)>=0)});var e=ST.eu;
 var form=e?'<div class="sheet" data-a="closeu"><div data-stop="1"><h2 style="margin-top:0">'+esc(e.name||e.email)+' <span class="st s-approved">'+roleLbl(e.role)+'</span></h2><div class="mut" dir="ltr" style="text-align:right">'+esc(e.email||'')+'</div><label class="lbl">الاسم</label><input id="x_name" value="'+esc(e.name)+'"><label class="lbl">الموبايل</label><input id="x_phone" inputmode="tel" value="'+esc(e.phone)+'">'+(['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(e.role)>=0?'<label class="lbl">الوظيفة</label><select id="x_role">'+[['manager','مدير بصلاحيات'],['accountant','محاسب'],['storekeeper','أمين مخزن'],['cashier','كاشير'],['orderclerk','موظف طلبات']].map(function(j){return '<option value="'+j[0]+'"'+(e.role===j[0]?' selected':'')+'>'+j[1]+'</option>'}).join('')+'</select>':'')+(e.role==='rep'?'<label class="lbl">نسبة العمولة %</label><input id="x_comm" inputmode="decimal" value="'+(e.commission||0)+'">':'')+(['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(e.role)>=0?'<label class="lbl">الصلاحيات</label>'+Object.keys(PERMS).map(function(k){return '<label style="display:block;margin:6px 0"><input type="checkbox" class="xp" value="'+k+'" style="width:auto" '+((e.perms||[]).indexOf(k)>=0?'checked':'')+'> '+PERMS[k]+'</label>'}).join(''):'')+(e.role==='customer'?(e.shop||e.gov||e.activity?'<div class="box" style="padding:10px;margin:10px 0 0"><div class="row"><span class="sp mut">المنشأة</span><b>'+esc(e.shop||'-')+'</b></div><div class="row"><span class="sp mut">النشاط</span><b>'+esc(e.activity||'-')+'</b></div><div class="row"><span class="sp mut">المحافظة / المنطقة</span><b>'+esc((e.gov||'-')+' / '+(e.area||'-'))+'</b></div></div>':'')+locBox(e.id)+'<label class="lbl">العنوان الرئيسي (عنوان التوصيل الافتراضي)</label><textarea id="x_addr" rows="2">'+esc(e.addr||'')+'</textarea>'+((e.addrs||[]).length?'<div class="mut" style="margin-top:8px">عناوين العميل المحفوظة:</div>'+(e.addrs||[]).map(function(x){return '<div class="box" style="padding:10px;margin:6px 0"><div class="row"><b class="sp">'+esc(x.label||'عنوان')+'</b>'+(x.def?'<span class="st s-approved">الافتراضي</span>':'')+'</div><div class="mut">'+esc(x.addr||'')+(x.phone?' • '+esc(x.phone):'')+'</div></div>'}).join(''):'<div class="mut" style="margin-top:6px">مفيش عناوين محفوظة.</div>')+'<div class="mut" style="margin-top:8px">الآجل وحد الائتمان من شاشة العملاء.</div>':'')+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+((ST.euFk&&e&&!uBanned(e))?'<button class="btn am" data-a="ublk" style="margin-top:8px">حظر المستخدم بدل الحذف</button><br>':'')+'<br><button class="btn" data-a="usave">حفظ البيانات</button>'+repQrBox(e)+'<div class="hr"></div><label class="lbl" style="margin-top:0">كلمة سر جديدة للمستخدم</label><input id="x_pw" type="text" dir="ltr" placeholder="6 حروف على الأقل"><br><br><button class="btn am" data-a="upw">تغيير كلمة السر</button><div class="hr"></div><button class="btn ghost" data-a="ublk" style="'+((uBanned(e))?'':'color:#b45309')+'">'+((uBanned(e))?'إلغاء الحظر':'حظر المستخدم')+'</button><br><button class="btn ghost" data-a="udel" style="color:#c0262d;border-color:#c0262d">حذف المستخدم نهائيًا</button></div></div>':'';
 return '<div class="page"><h2>المستخدمين ('+l.length+')</h2><input id="uq" placeholder="ابحث بالاسم أو الإيميل أو الموبايل" value="'+esc(ST.uq||'')+'"><div class="chips" style="padding:8px 0">'+(function(){var all=ST.users||[],ord=['admin','manager','accountant','storekeeper','cashier','orderclerk','rep','customer'],seen={},o=[['all','الكل']];ord.forEach(function(r){var c=all.filter(function(u){return String(u.role)===r}).length;if(c){seen[r]=1;o.push([r,roleLbl(r)+' ('+n(c)+')'])}});all.forEach(function(u){var r=String(u.role||'');if(!r||seen[r])return;seen[r]=1;o.push([r,roleLbl(r)])});return o.map(function(c){return '<button class="chip '+(f===c[0]?'on':'')+'" data-a="uf" data-v="'+c[0]+'">'+c[1]+'</button>'}).join('')})()+'</div>'+(!ST.users?'<div class="empty">جاري التحميل...</div>':l.map(function(u){return '<div class="box" data-a="uedit" data-id="'+u.id+'"><div class="row"><b class="sp">'+esc(u.name||'بدون اسم')+'</b><span class="st s-approved">'+roleLbl(u.role)+'</span>'+((uBanned(u))?'<span class="st s-cancelled">محظور</span>':'')+'</div><div class="mut" dir="ltr" style="text-align:right">'+esc(u.email||'')+'</div><div class="mut">'+esc(u.phone||'')+(u.last_sign_in?' • آخر دخول '+new Date(u.last_sign_in).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'}):'')+'</div></div>'}).join('')||'<div class="empty">مفيش نتائج</div>')+form+'</div>'}
function loadUsers(){var had=Array.isArray(ST.users)&&ST.users.length>0;ST.usersLoading=!had;ST.usersError='';render();var settled=false;var tm=setTimeout(function(){if(settled)return;settled=true;ST.usersLoading=false;if(!had){ST.usersError='خد وقت أطول من المتوقع. اضغط إعادة التحميل.'}render()},12000);var fin=function(fn){return function(v){if(settled)return;settled=true;clearTimeout(tm);return fn(v)}};try{return rpc('admin_users_list').then(function(r){if(!Array.isArray(r))throw Error('invalid_users_response');return r}).catch(function(e){return api('/rest/v1/profiles?select=*&order=id.asc').then(function(r){if(!Array.isArray(r)||!r.length)throw e;return r})}).then(fin(function(r){ST.users=r;ST.usersLoading=false;render()})).catch(fin(function(e){ST.usersLoading=false;ST.usersError=tr(e.message);render()}))}catch(e){if(!settled){settled=true;clearTimeout(tm);ST.usersLoading=false;ST.usersError=tr(String((e&&e.message)||e));render()}return Promise.resolve()}}
function loadInv(){return rpc('admin_list_invites').then(function(r){ST.inv=r||[];render()}).catch(function(){})}
var XB={rtoggle:function(){ST.rup=!ST.rup;ST.err='';render()},
 rsignup:function(){var e=val('a_email'),p=$('#a_pass').value;if(!e||p.length<6){ST.err='اكتب الإيميل وكلمة سر 6 حروف على الأقل';return render()}ST.err='';api('/auth/v1/signup',{method:'POST',body:{email:e,password:p,data:{name:val('a_name'),phone:val('a_ph')}},anon:true}).then(function(s){if(s&&s.access_token){saveSess(s);return loadRole().then(loadAll)}ST.err='لازم تأكد الإيميل الأول (فعّل التسجيل بدون تأكيد من Supabase) ثم سجّل دخول.';ST.rup=false}).then(render).catch(fail)},
 qrnew:function(){rpc('admin_create_rep_invite',{p_name:val('q_name'),p_phone:val('q_phone'),p_commission:__NUMP(val('q_comm'))}).then(function(t){ST.qr={token:t,name:val('q_name')};return loadInv()}).catch(fail)},
 qrshow:function(d){var i=ST.inv.filter(function(x){return x.token===d.t})[0];ST.qr={token:d.t,name:i&&i.name};render()},
 qrrev:function(d){if(!confirm('إلغاء الكود؟'))return;rpc('admin_revoke_invite',{p_token:d.t}).then(loadInv).catch(fail)},
 closeqr:function(d,ev){if(ev.target.getAttribute('data-a')==='closeqr'){ST.qr=null;render()}},
 qrcopy:function(){var u=repBase()+'#act='+ST.qr.token;try{navigator.clipboard.writeText(u);toast('تم نسخ الرابط')}catch(e){toast('انسخ الرابط يدويًا')}},
 qrshare:function(){var u=repBase()+'#act='+ST.qr.token;if(navigator.share)navigator.share({title:'تفعيل مندوب',text:'افتح الرابط وسجل كمندوب: '+u}).catch(function(){});else A.qrcopy()},
 qrurl:function(){var v=val('repurl');if(v)store.set('mk_repurl',v);render()},
 uf:function(d){ST.uf=d.v;render()},
 uedit:function(d){ST.eu=ST.users.filter(function(u){return u.id===d.id})[0];ST.d53=null;ST.err='';ST.euFk=false;render()},
 closeu:function(d,ev){if(ev.target.getAttribute('data-a')==='closeu'){ST.eu=null;ST.d53=null;render()}},
 usave:function(){var e=ST.eu;var perms=[].slice.call(R.querySelectorAll('.xp')).filter(function(x){return x.checked}).map(function(x){return x.value});var b={p_id:e.id,p_name:val('x_name'),p_phone:val('x_phone')};if(e.role==='rep')b.p_commission=__NUMP(val('x_comm'));if(['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(e.role)>=0){b.p_perms=perms;b.p_role=val('x_role')||e.role;try{var _F2C={"sales.create":"accounts","sales.history":"accounts","sales.return":"accounts","sales.return_invoice":"accounts","sales.edit":"accounts","sales.cancel":"accounts","purchases.create":"inventory","purchases.history":"inventory","purchases.return":"inventory","purchases.return_invoice":"inventory","purchases.edit":"inventory","purchases.cancel":"inventory","suppliers.manage":"inventory","treasury.view":"accounts","expenses.manage":"accounts","receipts.create":"accounts","payments.create":"accounts","custody.manage":"accounts","products.view":"inventory","products.manage":"inventory","stock.adjust":"inventory","stock.count":"inventory","stock.history":"inventory","customers.view":"customers","customers.manage":"customers","statements.view":"customers","orders.view":"orders","orders.manage":"orders"};var _ar={};Object.keys(_F2C).forEach(function(k){_ar[k]=perms.indexOf(_F2C[k])>=0});b.p_access_rules=_ar}catch(x){}}rpc('admin_user_update',b).then(function(){ST.eu=null;toast('تم الحفظ');return loadUsers()}).catch(fail)},
 upw:function(){var p=val('x_pw');if(p.length<6){ST.err='كلمة السر 6 حروف على الأقل';return render()}rpc('admin_user_set_password',{p_id:ST.eu.id,p_pass:p}).then(function(){ST.err='';ST.eu=null;toast('تم تغيير كلمة السر');render()}).catch(fail)},
 ublk:function(){var e=ST.eu,ban=!uBanned(e),id=e.id;
  var msg=ban?'تم حظر المستخدم':'تم إلغاء الحظر';
  var settle=function(){return loadUsers().then(function(){
    var row=(ST.users||[]).filter(function(x){return String(x.id)===String(id)})[0];
    if(row&&uBanned(row)!==ban)return api('/rest/v1/profiles?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{active:!ban}}).then(function(){return loadUsers()}).catch(function(e){window.__LOADERR='الحظر اتسجل بس البروفايل ماتحدثش ('+String((e&&e.message)||e||'')+')';try{toast('تحذير: حالة المستخدم في البروفايل ماتحدثتش')}catch(x){}});
  })};
  rpc('admin_user_set_blocked',{p_id:id,p_blocked:ban}).then(function(){ST.eu=null;toast(msg);return settle()})
   .catch(function(err){return api('/rest/v1/profiles?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{active:!ban}}).then(function(){ST.eu=null;toast(msg);return loadUsers()}).catch(function(){ST.err=tr(err&&err.message||err);render()})})},
 udel:function(){var e=ST.eu;if(!confirm('حذف '+(e.name||e.email)+' نهائيًا؟ مش هينفع يرجع.'))return;rpc('admin_user_delete',{p_id:e.id}).then(function(){ST.eu=null;ST.euFk=false;toast('تم الحذف');return loadUsers()}).catch(function(x){var m=String((x&&x.message)||x||'');if(/23503|foreign key|violates|referenced from table|cashier_shift|shift54|has_shift|user_has|مرتبط/i.test(m)){ST.busy=false;ST.euFk=true;ST.err='الموظف عليه ورديات، مينفعش يتحذف، اعمل له حظر بدل الحذف';render();return}fail(x)})}};
Object.keys(XB).forEach(function(k){A[k]=XB[k]});

/* ===== coupons admin ===== */
function vCoup(){var l=ST.coupons||[],e=ST.ecp;
 var form=e?'<div class="sheet" data-a="closecp"><div data-stop="1"><h2 style="margin-top:0">'+(e.id?'تعديل كوبون':'كوبون جديد')+'</h2><label class="lbl" style="margin-top:0">الكود</label><input id="k_code" dir="ltr" value="'+esc(e.code)+'" '+(e.id?'readonly':'')+'><label class="lbl">نوع الخصم</label><div class="opts"><button data-a="kkind" data-v="pct" class="'+(e.kind==='pct'?'on':'')+'">نسبة %</button><button data-a="kkind" data-v="fixed" class="'+(e.kind==='fixed'?'on':'')+'">مبلغ ثابت</button></div><label class="lbl">القيمة ('+(e.kind==='pct'?'%':'جنيه')+')</label><input id="k_val" inputmode="decimal" value="'+(e.value||'')+'"><label class="lbl">أقل قيمة للطلب</label><input id="k_min" inputmode="decimal" value="'+(e.min_order||0)+'"><label class="lbl">أقصى عدد استخدامات (فاضي = بلا حد)</label><input id="k_max" inputmode="numeric" value="'+(e.max_uses==null?'':e.max_uses)+'"><label class="lbl">ينتهي في (اختياري)</label><input id="k_exp" type="date" value="'+(e.expires_at?window.__MKDATE(new Date(e.expires_at)):'')+'"><label class="lbl"><input type="checkbox" id="k_once" style="width:auto" '+(e.once_per_customer?'checked':'')+'> مرة واحدة لكل عميل</label><label class="lbl"><input type="checkbox" id="k_act" style="width:auto" '+(e.active?'checked':'')+'> مفعّل</label>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="kcsave">حفظ</button>'+(e.id?'<br><button class="btn ghost" style="color:#c0262d;border-color:#c0262d" data-a="kcdel">حذف</button>':'')+'</div></div>':'';
 return '<div class="page"><div class="row"><h2 class="sp" style="margin:0">الكوبونات</h2><button class="btn am" style="width:auto;padding:12px 16px" data-a="kcnew">+ كوبون</button></div><div style="height:10px"></div>'+(l.map(function(c){return '<div class="box" data-a="kcedit" data-id="'+c.id+'"><div class="row"><b class="sp" dir="ltr" style="text-align:right">'+esc(c.code)+'</b>'+(c.active?'':'<span class="st s-cancelled">متوقف</span>')+'<b>'+(c.kind==='pct'?n(c.value)+'%':n(c.value)+' ج')+'</b></div><div class="mut">استُخدم '+n(c.used_count)+(c.max_uses!=null?' من '+n(c.max_uses):'')+(c.min_order>0?' • أقل طلب '+n(c.min_order):'')+(c.expires_at?' • ينتهي '+new Date(c.expires_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'}):'')+'</div></div>'}).join('')||'<div class="empty">مفيش كوبونات. اعمل كود زي WELCOME10 يخصم 10٪.</div>')+form+'</div>'}
function loadCoup(){return api('/rest/v1/coupons?select=*&order=created_at.desc').then(function(r){ST.coupons=r||[];render()}).catch(function(e){ST.coupons=[];ST.err=tr(e.message);render()})}
var XC={kcnew:function(){ST.ecp={code:'',kind:'pct',value:'',min_order:0,max_uses:null,once_per_customer:true,active:true};ST.err='';render()},
 kcedit:function(d){ST.ecp=Object.assign({},ST.coupons.filter(function(c){return String(c.id)===d.id})[0]);ST.err='';render()},
 closecp:function(d,ev){if(ev.target.getAttribute('data-a')==='closecp'){ST.ecp=null;render()}},
 kkind:function(d){var e=ST.ecp;e.code=val('k_code')||e.code;e.value=val('k_val');e.min_order=val('k_min');e.kind=d.v;render()},
 kcsave:function(){var e=ST.ecp;try{e.code=val('k_code')||e.code;e.value=val('k_val');e.min_order=val('k_min');e.max_uses=val('k_max');}catch(x){}var code=String(val('k_code')||'').toUpperCase().replace(/\s+/g,''),v=__NUMP(val('k_val'));if(!code||!(v>0)){ST.err='اكتب الكود والقيمة';return render()}if(e.kind==='pct'&&v>100){ST.err='النسبة لا تزيد عن 100';return render()}
  var _mxRaw=String(val('k_max')==null?'':val('k_max')).trim();if(_mxRaw!==''){var _mxN=Number(_mxRaw);if(!isFinite(_mxN)||_mxN<1||_mxN!==Math.floor(_mxN)){ST.err='حد الاستخدام لازم يكون رقم صحيح 1 أو أكتر — أو سيب الخانة فاضية لعدد غير محدود';return render()}}
  var b={code:code,kind:e.kind,value:v,min_order:__NUMP(val('k_min')),max_uses:_mxRaw===''?null:Math.round(__NUMP(_mxRaw)),expires_at:val('k_exp')?new Date(val('k_exp')+'T23:59:59').toISOString():null,once_per_customer:!!$('#k_once').checked,active:!!$('#k_act').checked};
  (e.id?api('/rest/v1/coupons?id=eq.'+e.id,{method:'PATCH',body:b}):api('/rest/v1/coupons',{method:'POST',body:b})).then(function(){ST.ecp=null;toast('تم الحفظ');return loadCoup()}).catch(function(x){ST.err=/duplicate|unique/i.test(x.message)?'الكود ده موجود قبل كده':tr(x.message);render()})},
 kcdel:function(){if(!confirm('حذف الكوبون؟'))return;api('/rest/v1/coupons?id=eq.'+ST.ecp.id,{method:'DELETE'}).then(function(){ST.ecp=null;return loadCoup()}).catch(fail)}};
Object.keys(XC).forEach(function(k){A[k]=XC[k]});

/* ===== stocktake v2 + reports hub ===== */
X.cc='الكل';X.cnq='';X.csub='new';X.clog=[];X.cll=[];X.clopen=null;
var RR={sub:'ov',from:'',to:'',rep:'',q:'',orders:[],sales:[],buys:[],loaded:false,cq:'',pid:null,card:null};
(function(){var t=new Date(),f=new Date(t.getFullYear(),t.getMonth(),1);RR.from=dsr(f);RR.to=dsr(t)})();
function pcats(){var s={};ST.prods.forEach(function(p){s[p.cat||'عام']=1});return ['الكل'].concat(Object.keys(s))}
function cntPaint(pid){try{
 var p=ST.prods.filter(function(x){return String(x.id)===String(pid)})[0];if(!p)return;
 var v=X.cnt[p.id],has_=!(v===undefined||v===''||v===null||!isFinite(Number(v))),_stk0=WHSTK(p),d=(has_&&_stk0!==null)?Number(v)-_stk0:null;
 var row=document.querySelector('[data-cntrow="'+p.id+'"]');
 if(row){var b=row.querySelector('[data-cntdiff]');
  if(b){var tx=((!has_||d===null)?'\u2014':(d>0?'+':'')+n(d));if(b.textContent!==tx)b.textContent=tx;
   var col=((!has_||d===null)?'#9aa7a0':d<0?'#b91c1c':d>0?'#1e2380':'#6b7a73');if(b.style.color!==col)b.style.color=col}}
 var filled=0,dn=0,tot=0;
 Object.keys(X.cnt).forEach(function(k){var vv=X.cnt[k];if(vv===''||vv===undefined||vv===null||!isFinite(Number(vv)))return;
  var q=ST.prods.filter(function(x){return x.id==k})[0];if(!q)return;filled++;
  var _s=WHSTK(q);if(_s===null)return;
  var dd=Number(vv)-_s;if(dd!==0)dn++;tot+=dd*Number(q.cost||0)});
 var bar=document.querySelector('[data-cntsum]');
 if(bar){var e1=bar.querySelector('[data-cntsum-fill]');if(e1){var t1=n(filled);if(e1.textContent!==t1)e1.textContent=t1}
  var e2=bar.querySelector('[data-cntsum-dn]');if(e2){var t2=n(dn);if(e2.textContent!==t2)e2.textContent=t2}
  var e3=bar.querySelector('[data-cntsum-tot]');if(e3){var t3=n(tot)+' \u062c';if(e3.textContent!==t3)e3.textContent=t3;
   var c3=tot<0?'#b91c1c':'#1e2380';if(e3.style.color!==c3)e3.style.color=c3}
  var bt=bar.querySelector('[data-a="xapply"]');if(bt){var dis=!!(ST.busy||!filled);if(bt.disabled!==dis)bt.disabled=dis}}
}catch(e){}}
function vCount(){try{window.T253&&window.T253('vCount')}catch(e){}if(X.csub==='log')return vCountLog();
 /* v569: while the warehouse stock map is loading, do not build the full product list on every render */
 var _cwh0=((window.__WH||{}).id)||'';
 if(_cwh0&&window.__WHSOK&&!window.__WHSOK()){
  var _C0=window.__CNT||{};
  var _m0=_C0.err?('أرصدة المخزن مش متاحة — '+String(window.__LOADERR||'جرّب تحديث الصفحة')):'جاري تحميل الأرصدة…';
  return '<div class="page"><h2>جرد المخزون</h2><div class="mut" style="margin-bottom:8px">المخزن: <b>'+esc(WHNM())+'</b></div><div class="box"><div class="mut" style="padding:16px 0;text-align:center">'+esc(_m0)+'</div></div></div>';
 }
 var _cwh=((window.__WH||{}).id)||'';if(X.cntWh!==_cwh){X.cnt={};X.cntWh=_cwh}
 var q=X.cnq.trim().toLowerCase();var l=ST.prods.filter(function(p){return(X.cc==='الكل'||(p.cat||'عام')===X.cc)&&(!q||(p.name||'').toLowerCase().indexOf(q)>=0||(p.barcode&&String(p.barcode).toLowerCase().indexOf(q)>=0))});
 var filled=Object.keys(X.cnt).filter(function(k){return X.cnt[k]!==''&&X.cnt[k]!==undefined&&X.cnt[k]!==null&&isFinite(Number(X.cnt[k]))}).length;
 var tot=0,dn=0;Object.keys(X.cnt).forEach(function(k){if(X.cnt[k]===''||X.cnt[k]===undefined||X.cnt[k]===null||!isFinite(Number(X.cnt[k])))return;var p=ST.prods.filter(function(x){return x.id==k})[0];if(!p)return;var d=Number(X.cnt[k])-WHSTK(p);if(d!==0)dn++;tot+=d*Number(p.cost||0)});
 return '<div class="page"><h2>جرد المخزون</h2><div class="mut" style="margin-bottom:8px">المخزن: <b>'+esc(WHNM())+'</b> — الفرق بيتطبق على نفس المخزن.</div><div class="chips" style="padding:0 0 8px"><button class="chip on" data-a="xcsub" data-v="new">جرد جديد</button><button class="chip" data-a="xcsub" data-v="log">سجل الجرد</button></div>'+
 '<div class="chips" style="padding:0 0 8px">'+pcats().map(function(c){return '<button class="chip '+(X.cc===c?'on':'')+'" data-a="xccat" data-v="'+esc(c)+'">'+esc(c)+'</button>'}).join('')+'</div>'+
 '<div class="row" style="gap:6px;margin-bottom:8px"><input data-ch="cnq:" placeholder="ابحث بالاسم أو الباركود" value="'+esc(X.cnq)+'"><button type="button" class="btn ghost" style="width:52px;padding:0" data-a="scan" data-t="cnq" aria-label="مسح باركود">📷</button></div><div class="mut" style="margin-bottom:8px">الكمية اللي في السيستم قدام كل صنف. اكتب الكمية الفعلية (بالكرتونة والقطعة) للأصناف اللي عدّيتها بس، وسيب الباقي فاضي. بعد الاعتماد المخزون بيتعدّل تلقائي وبيتسجل الفرق.</div>'+
 l.map(function(p){var v=X.cnt[p.id];var has_=!(v===undefined||v===''||v===null||!isFinite(Number(v)));var _stk0=WHSTK(p);var d=(has_&&_stk0!==null)?Number(v)-_stk0:null;var per=Number(p.per)||1;
 var sysT=(_stk0===null)?'<span style="color:#b45309;font-weight:700">الرصيد لسه ماجاش</span>':((window.__WHOL201&&window.__WHOL201(p,_stk0))||(n(Math.round(Number(_stk0)||0))+' قطعة'));
 var vc=has_?Math.floor(Number(v)/per):'',vp=has_?(Number(v)%per):'';
 var inp=per>1?'<div style="width:78px"><div class="mut" style="font-size:11px">كرتونة</div><input inputmode="numeric" data-ch="cntc:'+p.id+'" value="'+vc+'" placeholder="—"></div><div style="width:78px"><div class="mut" style="font-size:11px">قطعة</div><input inputmode="numeric" data-ch="cntp:'+p.id+'" value="'+vp+'" placeholder="—"></div>':'<div style="width:110px"><div class="mut" style="font-size:11px">الفعلي (قطعة)</div><input inputmode="numeric" data-ch="cnt:'+p.id+'" value="'+(v===undefined?'':esc(v))+'" placeholder="—"></div>';
 return '<div class="box" data-cntrow="'+p.id+'" style="padding:12px"><div class="row"><b class="sp">'+esc(p.name)+'</b><span class="mut">'+esc(p.cat||'')+'</span></div><div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><div class="sp"><div class="mut" style="font-size:11px">بالسيستم</div><b style="font-size:17px">'+sysT+'</b>'+(per>1?'<div class="mut" style="font-size:10px">الكرتونة = '+n(per)+' قطعة</div>':'')+'</div>'+inp+'<div style="width:70px;text-align:center"><div class="mut" style="font-size:11px">الفرق (قطعة)</div><b data-cntdiff="'+p.id+'" style="font-size:17px;color:'+((!has_||d===null)?'#9aa7a0':d<0?'#b91c1c':d>0?'#1e2380':'#6b7a73')+'">'+((!has_||d===null)?'—':(d>0?'+':'')+n(d))+'</b></div></div></div>'}).join('')+(l.length?'':'<div class="empty">مفيش أصناف</div>')+
 '<div class="box" data-cntsum="1" style="position:sticky;bottom:70px;box-shadow:0 -4px 18px rgba(0,0,0,.12)"><div class="row"><span class="sp">اتعدّ: <b data-cntsum-fill="1">'+n(filled)+'</b> • فيه فرق: <b data-cntsum-dn="1">'+n(dn)+'</b></span><span>قيمة الفرق <b data-cntsum-tot="1" style="color:'+(tot<0?'#b91c1c':'#1e2380')+'">'+n(tot)+' ج</b></span></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<button class="btn am" style="margin-top:8px" data-a="xapply" '+(ST.busy||!filled?'disabled':'')+'>اعتماد الجرد وتسوية المخزون ('+n(filled)+' صنف)</button></div></div>'}
function vCountLog(){var o=X.clopen;
 return '<div class="page"><h2>سجل الجرد</h2><div class="chips" style="padding:0 0 8px"><button class="chip" data-a="xcsub" data-v="new">جرد جديد</button><button class="chip on" data-a="xcsub" data-v="log">سجل الجرد</button></div>'+
 (X.clog.map(function(c){var ls=X.cll.filter(function(x){return x.count_id===c.id});var op=o===c.id;return '<div class="box"><div class="row" data-a="xclopen" data-id="'+c.id+'"><b class="sp">جرد #'+c.id+(c.cat&&c.cat!=='الكل'?' • '+esc(c.cat):'')+'</b><span class="mut">'+new Date(c.created_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',dateStyle:'medium'})+'</span></div><div class="mut">'+n(c.lines)+' صنف اتعدّ • '+esc(c.note||'')+' • قيمة الفرق '+n(c.value_diff)+' ج</div>'+(op?'<div class="hr"></div>'+(ls.map(function(x){return '<div class="row" style="margin:4px 0"><span class="sp">'+esc(x.product_name)+'</span><span class="mut">'+n(x.expected)+' ← '+n(x.counted)+'</span><b style="width:54px;text-align:left;color:'+(x.diff<0?'#b91c1c':x.diff>0?'#1e2380':'#6b7a73')+'">'+(x.diff>0?'+':'')+n(x.diff)+'</b></div>'}).join('')||'<div class="mut">لا توجد تفاصيل</div>'):'<div class="mut" style="margin-top:4px">اضغط لعرض الفروقات</div>')+'</div>'}).join('')||'<div class="empty">مفيش جرد متسجل لسه</div>')+'</div>'}
function loadCountLog(){return Promise.all([api('/rest/v1/stock_counts?select=*&order=created_at.desc&limit=50').then(function(r){X.clog=r||[]}),api('/rest/v1/stock_count_lines?select=*&order=created_at.desc,id.desc&limit=5000').then(function(r){X.cll=r||[]})]).then(render).catch(function(e){ST.err=/42501|permission denied|not allowed|row-level security/i.test(String(e&&e.message||''))?'مش مسموح لك تعمل جرد':(/does not exist|schema cache|PGRST205|Could not find/i.test(String(e&&e.message||''))?'خدمة الجرد مش متاحة دلوقتي، كلم الإدارة':'تعذّر تحميل سجل الجرد، جرّب تاني');render()})}
/* ---- reports ---- */
function dEnd(s){var d=new Date(s+'T00:00:00');d.setDate(d.getDate()+1);return dsr(d)}
function loadRR(){RR.loaded=false;render();var f=RR.from,t=RR.to;
 var g=function(u,k){return api('/rest/v1/'+u).then(function(r){RR[k]=r||[]})};
 return Promise.all([g('orders?select=id,name,rep_id,total,pay,items,updated_at,created_at&status=eq.delivered&updated_at=gte.'+f+'&updated_at=lt.'+dEnd(t)+'&order=updated_at.desc&limit=5000','orders'),
  has('accounts')?g('sales?select=no,d,customer_id,items,total,paid,pay&cancelled=eq.false&d=gte.'+f+'&d=lte.'+t+'&limit=5000','sales'):Promise.resolve(RR.sales=[]),
  has('inventory')?g('buys?select=no,d,supplier_id,total,paid,pay&cancelled=eq.false&d=gte.'+f+'&d=lte.'+t+'&limit=5000','buys'):Promise.resolve(RR.buys=[])]).then(function(){RR.loaded=true;render()}).catch(function(e){RR.loaded=true;ST.err=tr(e.message);render()})}
function rrHead(dates){return '<div class="chips" style="padding:0 0 8px">'+[['ov','الأرباح'],['rep','مبيعات المناديب'],['debt','مديونيات العملاء'],['sup','الموردين'],['best','أصناف رائجة'],['slow','أصناف راكدة'],['cust','أفضل العملاء'],['inv','تقييم المخزون'],['items','فلاتر الأصناف']].concat((ST.role==='admin'||ST.role==='manager')?[['void','سجل التلاعب']]:[]).concat((typeof lossCan==='function'&&lossCan())?[['loss','خريطة الفاقد']]:[]).concat([['price','أسعار البيع']]).concat([['card','كارت صنف']]).map(function(x){return '<button class="chip '+(RR.sub===x[0]?'on':'')+'" data-a="xrsub" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'+
 (dates?'<div class="box"><div class="row" style="gap:8px"><div class="sp"><div class="mut" style="font-size:11px">من</div><input type="date" id="rr_f" data-ch="rrf:" value="'+RR.from+'"></div><div class="sp"><div class="mut" style="font-size:11px">إلى</div><input type="date" id="rr_t" data-ch="rrt:" value="'+RR.to+'"></div></div></div>':'')+(RR.rng?'<div class="err" style="margin:6px 0 8px">'+RR.rng+'</div>':'')}
function pcsOf(i){return Number(i.pcs)||Number(i.q)||0}
function rrRets26(){var f=RR.from,t=RR.to;return (RR.rets||[]).filter(function(r){if(!r)return false;if(typeof retCancelled27==='function'&&retCancelled27(r))return false;var d=String(r.d||window.__MKDATE(new Date(r.created_at)));return d>=String(f||'')&&d<=String(t||'')})}
function itemAgg(){var m={};var _s=window.__ITEMS515;var _k=String(RR.from)+'|'+String(RR.to);if(_s&&_s.k===_k&&_s.rows){_s.rows.forEach(function(r){var q=String(r.pid);m[q]={pid:r.pid,name:r.name,pcs:Number(r.pcs),rev:Number(r.rev)}})}else{RR.sales.forEach(function(s){(s.items||[]).forEach(function(i){var k=i.pid||i.name;var o=m[k]||(m[k]={pid:i.pid,name:i.name,pcs:0,rev:0});o.pcs+=pcsOf(i);o.rev+=Number(i.price||0)*Number(i.q||0)})})}rrRets26().filter(function(r){return String(r.kind||'s')!=='b'}).forEach(function(r){(r.items||[]).forEach(function(i){var k=i.pid||i.name;var o=m[k];if(!o)return;o.pcs-=pcsOf(i);o.rev-=Number(i.price||0)*Number(i.q||0)})});return m}
function vRpt(){var h=rrHead(RR.sub!=='debt'&&RR.sub!=='inv'&&RR.sub!=='ov'&&RR.sub!=='items'&&RR.sub!=='card');var b='';
 if(RR.sub==='buy'&&typeof vBuyOrder==='function')return vBuyOrder();
 if(RR.sub==='void'&&typeof vVoid==='function'&&(ST.role==='admin'||ST.role==='manager'))return vVoid();
 if(RR.sub==='price'&&typeof vPriceList==='function')return vPriceList();
 if(RR.sub==='loss'&&typeof vLoss==='function')return vLoss();
 if(RR.sub==='ov')return '<div class="page" style="padding-bottom:0"><h2>التقارير</h2>'+rrHead(false)+'</div>'+vRpt0()+(has('accounts')?vProfit():'');
 if(RR.sub==='debt'){var l=ST.custs.filter(function(c){return Number(c.balance)>0}).sort(function(a,b){return b.balance-a.balance});var tot=l.reduce(function(t,c){return t+Number(c.balance)},0);
  b='<div class="box"><div class="row"><span class="sp">إجمالي مديونيات العملاء</span><b class="total" style="color:#b91c1c">'+n(tot)+' ج</b></div><div class="mut">'+n(l.length)+' عميل عليهم رصيد</div></div>'+l.map(function(c){var ov=Number(c.credit_limit)>0&&c.balance>c.credit_limit;return '<div class="box"><div class="row"><b class="sp">'+esc(c.name)+'</b><b style="color:#b91c1c">'+n(c.balance)+' ج</b></div><div class="row mut"><span class="sp" dir="ltr" style="text-align:right">'+esc(c.phone||'')+'</span><span>الحد '+n(c.credit_limit)+(ov?' • <b style="color:#b91c1c">تجاوز الحد</b>':'')+'</span></div>'+(c.phone?'<div class="row" style="gap:8px;margin-top:8px"><a class="btn ghost" style="flex:1;text-align:center" href="tel:'+esc(c.phone)+'">📞 اتصال</a><a class="btn ghost" style="flex:1;text-align:center" target="_blank" href="https://wa.me/'+esc(String(c.phone).replace(/^0/,'20').replace(/\D/g,''))+'">واتساب</a></div>':'')+'</div>'}).join('')||'<div class="empty">مفيش مديونيات 👌</div>'}
 else if(RR.sub==='items')b=vItemFilters();
 else if(RR.sub==='card')b=vItemCard();
 else if(!RR.loaded)b='<div class="empty">جاري التحميل…</div>';
 else if(RR.sub==='rep'){var reps=ST.reps.filter(function(r){return r.role==='rep'});var sel=RR.rep;var by={};RR.orders.forEach(function(o){if(!o.rep_id)return;var x=by[o.rep_id]||(by[o.rep_id]={n:0,tot:0,cr:0});x.n++;x.tot+=Number(o.total);if(o.pay==='credit')x.cr+=Number(o.total)});
  var one=sel?reps.filter(function(r){return r.id===sel})[0]:null;
  b='<div class="box"><label class="lbl" style="margin-top:0">المندوب</label><select data-ch="rrrep:" id="rr_rep"><option value="">كل المناديب</option>'+reps.map(function(r){return '<option value="'+r.id+'" '+(sel===r.id?'selected':'')+'>'+esc(r.name||'مندوب')+'</option>'}).join('')+'</select></div>';
  if(one){var x=by[one.id]||{n:0,tot:0,cr:0};var os=RR.orders.filter(function(o){return o.rep_id===one.id});b+='<div class="box"><b>'+esc(one.name)+'</b><div class="hr"></div><div class="row"><span class="sp">طلبات مسلّمة</span><b>'+n(x.n)+'</b></div><div class="row"><span class="sp">إجمالي المبيعات</span><b class="total">'+n(x.tot)+' ج</b></div><div class="row"><span class="sp">منها آجل</span><span>'+n(x.cr)+' ج</span></div><div class="row"><span class="sp">كاش</span><span>'+n(x.tot-x.cr)+' ج</span></div><div class="row"><span class="sp">عمولة ('+n(one.commission||0)+'٪)</span><b>'+n(Math.round(x.tot*Number(one.commission||0)/100*100)/100)+' ج</b></div></div>'+os.map(function(o){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(o.id)+' • '+esc(o.name)+'</b><b>'+n(o.total)+' ج</b></div><div class="mut">'+new Date(o.updated_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',dateStyle:'medium'})+' • '+(o.pay==='credit'?'آجل':'كاش')+'</div></div>'}).join('')}
  else{var ks=reps.slice().sort(function(a,c){return ((by[c.id]||{}).tot||0)-((by[a.id]||{}).tot||0)});b+=ks.map(function(r,i){var x=by[r.id]||{n:0,tot:0};return '<div class="box" data-a="xrrep" data-id="'+r.id+'"><div class="row"><b class="sp">'+(i+1)+'. '+esc(r.name||'مندوب')+'</b><b>'+n(x.tot)+' ج</b></div><div class="mut">'+n(x.n)+' طلب مسلّم</div></div>'}).join('')||'<div class="empty">مفيش مناديب</div>'}}
 else if(RR.sub==='sup'){var m={};RR.buys.forEach(function(x){var o=m[x.supplier_id]||(m[x.supplier_id]={n:0,tot:0});o.n++;o.tot+=Number(x.total)});var owe=X.sbal.reduce(function(t,s){return t+Math.max(0,Number(s.balance))},0);
  b='<div class="box"><div class="row"><span class="sp">إجمالي المستحق للموردين</span><b class="total" style="color:#b91c1c">'+n(owe)+' ج</b></div></div>'+X.sbal.slice().sort(function(a,c){return c.balance-a.balance}).map(function(s){var o=m[s.id]||{n:0,tot:0};return '<div class="box"><div class="row"><b class="sp">'+esc(s.name)+'</b><b style="color:'+(s.balance>0?'#b91c1c':'#1e2380')+'">'+n(s.balance)+' ج</b></div><div class="mut">مشتريات الفترة: '+n(o.tot)+' ج ('+n(o.n)+' فاتورة)</div></div>'}).join('')||'<div class="empty">مفيش موردين</div>'}
 else if(RR.sub==='best'){var m=itemAgg();var l=Object.keys(m).map(function(k){return m[k]}).sort(function(a,c){return c.pcs-a.pcs}).slice(0,30);b=l.map(function(x,i){return '<div class="box" style="padding:12px'+(x.pid?';cursor:pointer':'')+'"'+(x.pid?' data-a="xcard" data-id="'+x.pid+'"':'')+'><div class="row"><b class="sp">'+(i+1)+'. '+esc(x.name)+'</b><b>'+n(x.rev)+' ج</b></div><div class="mut">'+n(x.pcs)+' قطعة اتباعت'+(x.pid?' • اضغط لكارت الصنف':'')+'</div></div>'}).join('')||'<div class="empty">مفيش مبيعات في الفترة دي</div>'}
 else if(RR.sub==='slow'){var m=itemAgg();var l=ST.prods.filter(function(p){return p.stock>0}).map(function(p){var s=m[p.id];return{p:p,sold:s?s.pcs:0}}).sort(function(a,c){return a.sold-c.sold||(c.p.stock*c.p.cost-a.p.stock*a.p.cost)}).slice(0,40);var dead=l.reduce(function(t,x){return t+x.p.stock*Number(x.p.cost||0)},0);var deadZero=l.filter(function(x){return x.sold===0}).reduce(function(t,x){return t+x.p.stock*Number(x.p.cost||0)},0);
  b='<div class="box"><div class="mut">أصناف مخزونها موجود وبيعها في الفترة المختارة قليل أو صفر.</div><div class="row"><span class="sp">قيمة المخزون الراكد (كل الأصناف في القائمة)</span><b>'+n(dead)+' ج</b><div class="mut" style="font-size:11px">منها صفر مبيعات: '+n(deadZero)+' ج</div></div></div>'+l.map(function(x){return '<div class="box" style="padding:12px;cursor:pointer" data-a="xcard" data-id="'+x.p.id+'"><div class="row"><b class="sp">'+esc(x.p.name)+'</b><b style="color:'+(x.sold===0?'#b91c1c':'#b45309')+'">'+(x.sold===0?'ماتباعش':n(x.sold)+' قطعة')+'</b></div><div class="mut">مخزون '+__WH201(x.p,x.p.stock)+' • قيمته '+n(x.p.stock*Number(x.p.cost||0))+' ج</div></div>'}).join('')}
 else if(RR.sub==='cust'){var m={};RR.sales.forEach(function(s){var o=m[s.customer_id||0]||(m[s.customer_id||0]={n:0,tot:0});o.n++;o.tot+=Number(s.total)});rrRets26().filter(function(r){return String(r.kind||'s')!=='b'}).forEach(function(r){var o=m[r.party_id||r.customer_id||0];if(!o)return;o.tot-=Number(r.total||0)});b=Object.keys(m).map(function(k){return{id:+k,v:m[k]}}).sort(function(a,c){return c.v.tot-a.v.tot}).slice(0,30).map(function(x,i){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+(i+1)+'. '+esc(cname(x.id))+'</b><b>'+n(x.v.tot)+' ج <small class="mut" style="font-size:10px;font-weight:400">صافي</small></b></div><div class="mut">'+n(x.v.n)+' فاتورة</div></div>'}).join('')||'<div class="empty">مفيش مبيعات في الفترة دي</div>'}
 else if(RR.sub==='inv'){var by={},tot=0,ret=0;ST.prods.forEach(function(p){var v=p.stock*Number(p.cost||0),r=p.stock*Number(p.piece_price||0);var k=p.cat||'عام';by[k]=(by[k]||0)+v;tot+=v;ret+=r});
  b='<div class="box"><div class="row"><span class="sp">قيمة المخزون بالتكلفة</span><b class="total">'+n(tot)+' ج</b></div><div class="row mut"><span class="sp">بسعر البيع تقريباً</span><span>'+n(ret)+' ج</span></div></div>'+Object.keys(by).sort(function(a,c){return by[c]-by[a]}).map(function(k){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(k)+'</b><b>'+n(by[k])+' ج</b></div></div>'}).join('')}
 return '<div class="page"><h2>التقارير</h2>'+h+(ST.err&&RR.sub!=='ov'?'<div class="err">'+esc(ST.err)+'</div>':'')+b+'</div>'}
var XB={xcsub:function(d){X.csub=d.v;ST.err='';if(d.v==='log')loadCountLog();else render()},xccat:function(d){X.cc=d.v;render()},xclopen:function(d){X.clopen=X.clopen===+d.id?null:+d.id;render()},
 xrsub:function(d){RR.sub=d.v;ST.err='';if(d.v==='debt'||d.v==='inv'||d.v==='ov'||d.v==='items'||d.v==='card'||d.v==='void'||d.v==='loss'||d.v==='price'){render()}else loadRR()},xrrep:function(d){RR.rep=d.id;render()},
 xapply:function(){var c=[];try{c=(window.__CNT79_payload?window.__CNT79_payload():[])}catch(e){c=[]}if(!c.length){ST.err='اكتب كميات الأول';return render()}if(c.some(function(x){return x.counted<0})){ST.err='الكمية لا يمكن أن تكون سالبة';return render()}if(typeof WHSTK==='function'&&c.some(function(x){try{return WHSTK({id:x.pid})===null}catch(e){return false}})){ST.err='الرصيد لسه ماجاش — استنى تحميل أرصدة المخزن الأول ومتحفظش جرد على صفر';return render()}
  var dn=c.filter(function(x){var p=ST.prods.filter(function(z){return z.id===x.pid})[0];return p&&p.stock!==x.counted}).length;if(!confirm('اعتماد جرد '+c.length+' صنف في مخزن «'+(typeof WHNM==='function'?WHNM():'—')+'»؟ هيتعدّل المخزون في '+dn+' صنف.'))return;ST.busy=true;ST.err='';render();
  rpc('apply_count',{p_counts:c,p_cat:X.cc}).then(function(r){X.cnt={};try{if(window.__CNT79_reset)window.__CNT79_reset()}catch(e){}try{var _C92=window.__CNT;if(_C92){_C92.map=null;_C92.wh=null}if(window.__CNTLOAD)window.__CNTLOAD()}catch(e){}ST.busy=false;return Promise.resolve(loadAll()).then(function(){return done('تم الجرد • '+(r&&r.lines||0)+' فروقات')},function(){return done('تم الجرد • '+(r&&r.lines||0)+' فروقات')})}).catch(function(e){ST.busy=false;ST.err=/42501|permission denied|not allowed|row-level security/i.test(String(e.message||''))?'مش مسموح لك تعمل جرد':(/apply_count|does not exist|schema cache|PGRST|Could not find the function/i.test(String(e.message||''))?'خدمة الجرد مش متاحة دلوقتي، كلم الإدارة':'تعذّر ترحيل الجرد، جرّب تاني');render()})}};
Object.keys(XB).forEach(function(k){A[k]=XB[k]});
(function(){var old=xchange;xchange=function(el){var c=el.getAttribute('data-ch');if(c&&c.indexOf('rr')===0){var p=c.split(':');if(p[0]==='rrf'){RR.from=el.value;return loadRR()}if(p[0]==='rrt'){RR.to=el.value;return loadRR()}if(p[0]==='rrrep'){RR.rep=el.value;return render()}}if(c&&c.indexOf('cnq:')===0){X.cnq=el.value;return render()}return old(el)}})();

/* ===== rep login by code / QR ===== */
var LC=null;try{var lm=String(location.hash||'').match(/lc=([0-9A-Za-z]{8,32})/);if(lm){LC=lm[1];history.replaceState(null,'',location.href.split('#')[0])}}catch(e){}
ST.lm='pw';ST.rc=null;
function lcErr(m){m=String(m||'');return /invalid_code/.test(m)?'الكود غلط أو انتهت صلاحيته. اطلب كود جديد من الإدارة':/too_many/.test(m)?'محاولات كتير. استنى دقائق وجرّب تاني':/account_disabled/.test(m)?'الحساب موقوف أو مش مندوب':/function|schema cache/i.test(m)?'الميزة دي مش متاحة دلوقتي — كلّم الدعم.':tr(m)}
function lcLogin(code){ST.err='';ST.busy=true;render();
 return rpc('rep_login_redeem',{p_code:code}).then(function(r){return api('/auth/v1/verify',{method:'POST',body:{type:'recovery',token_hash:r.token_hash},anon:true}).catch(function(){return rpc('rep_login_redeem',{p_code:code,p_fallback:true}).then(function(f){return api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:f.email,password:f.password},anon:true})})})})
 .then(function(s){if(!s||!s.access_token)throw new Error('invalid_code');saveSess(s);ST.busy=false;return loadRole().then(loadAll)}).then(render).catch(function(e){ST.busy=false;ST.err=lcErr(e.message);render()})}
function lcBoot(){if(MODE==='rep'&&LC){var c=LC;LC=null;ST.sess=null;store.del('mk_asess');return lcLogin(c)}}
function vLogin0b(){return ''}
var vLogin1=vLogin0;
function vLogin(){if(MODE!=='rep'||(ST.rup&&ACT))return vLogin1();
 var m=ST.lm,tabs='<div class="chips" style="padding:0 0 10px"><button class="chip '+(m==='pw'?'on':'')+'" data-a="lmode" data-v="pw">إيميل وكلمة سر</button><button class="chip '+(m==='code'?'on':'')+'" data-a="lmode" data-v="code">كود / QR</button></div>';
 if(m==='pw')return vLogin1().replace('<div class="box" style="margin-top:14px">','<div class="box" style="margin-top:14px">'+tabs);
 return head('دخول المندوب')+'<div class="auth"><div class="box" style="margin-top:14px">'+tabs+'<div class="mut">امسح الـ QR من الإدارة بكاميرا الموبايل، أو اكتب الكود اللي تحت الـ QR.</div><label class="lbl">كود الدخول</label><input id="lc_code" dir="ltr" autocapitalize="characters" autocomplete="off" placeholder="XXXXXXXXXX" style="letter-spacing:3px;text-align:center;font-weight:700">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="scanqr" style="margin-bottom:8px">📷 امسح QR بالكاميرا</button><button class="btn" data-a="lcgo" '+(ST.busy?'disabled':'')+'>دخول بالكود</button><div class="mut" style="margin-top:8px">الكود بيتغيّر كل 10 دقائق ويشتغل مرة واحدة.</div></div></div>'}
/* admin: QR box in the user sheet */
function repQrBox(e){if(e&&['admin','manager','accountant','storekeeper','cashier','orderclerk','price'].indexOf(e.role)>=0)return '<div class="hr"></div><label class="lbl">رابط دخول '+esc(roleLbl(e.role))+'</label><a href="'+esc(staffBase(e.role))+'" target="_blank" rel="noopener" style="display:block;direction:ltr;overflow-wrap:anywhere;font-size:12px">'+esc(staffBase(e.role))+'</a><div class="mut" style="font-size:11px;margin-top:6px">الرابط يقبل حساب بنفس الوظيفة فقط.</div>';if(!e||e.role!=='rep')return '';var c=ST.rc&&ST.rc.id===e.id?ST.rc:null;
 return '<div class="hr"></div><label class="lbl" style="margin-top:0">دخول المندوب بالـ QR</label>'+(c?'<div style="text-align:center"><div style="width:190px;margin:8px auto;background:#fff;padding:6px;border-radius:12px">'+qrSvg(repBase()+'#lc='+c.code)+'</div><div dir="ltr" style="font-weight:800;font-size:22px;letter-spacing:4px">'+esc(c.code)+'</div><div class="mut">ينتهي بعد <b id="rc_cd">'+rcFmt(c)+'</b> • بيتجدد تلقائي كل 10 دقائق • يشتغل مرة واحدة</div></div><button class="btn ghost" style="margin-top:8px" data-a="rcnew">كود جديد الآن</button>':'<div class="mut">'+(ST.rcerr?esc(ST.rcerr):'جاري إنشاء الكود…')+'</div>')}
function rcSecs(c){return Math.max(0,Math.round((c.until-Date.now())/1000))}
function rcFmt(c){var s=rcSecs(c);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function loadRepCode(force){var e=ST.eu;if(!e||e.role!=='rep')return;ST.rcerr='';return rpc('admin_rep_login_code',{p_rep:e.id,p_force:!!force}).then(function(r){ST.rc={id:e.id,code:r.code,until:Date.now()+r.seconds_left*1000};if(ST.eu&&ST.eu.id===e.id)render()}).catch(function(x){ST.rc=null;ST.rcerr=/function|schema cache/i.test(x.message)?'الميزة مش متاحة دلوقتي — كلّم الدعم.':tr(x.message);render()})}
setInterval(function(){if(!ST.eu||ST.eu.role!=='rep')return;var c=ST.rc;if(!c||c.id!==ST.eu.id)return;var el=document.getElementById('rc_cd');if(el)el.textContent=rcFmt(c);if(rcSecs(c)<=0&&!c.busy){c.busy=true;loadRepCode(false)}},1000);
var XC={lmode:function(d){ST.lm=d.v;ST.err='';render()},lcgo:function(){var c=($('#lc_code')||{}).value||'';if(c.replace(/[^A-Za-z0-9]/g,'').length<8){ST.err='اكتب الكود كامل';return render()}lcLogin(c)},rcnew:function(){ST.rc=null;render();loadRepCode(true)}};
Object.keys(XC).forEach(function(k){A[k]=XC[k]});
(function(){var o=A.uedit;A.uedit=function(d){o(d);ST.rc=null;ST.rcerr='';loadRepCode(false)}})();

/* Staff alternative login uses the deployed Edge Function, not auth table writes. */
function staffRole(r){return ['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(r)>=0}
var loginStaffBase=vLogin;
vLogin=function(){if(MODE==='rep'||!staffRole(ROLELINK))return loginStaffBase();
 var tabs='<div class="chips"><button class="chip '+(ST.lm!=='code'?'on':'')+'" data-a="lmode" data-v="pw">الإيميل وكلمة السر</button><button class="chip '+(ST.lm==='code'?'on':'')+'" data-a="lmode" data-v="code">كود / QR</button></div>';
 if(ST.lm!=='code')return loginStaffBase().replace('<div class="box" style="margin-top:14px">','<div class="box" style="margin-top:14px">'+tabs);
 return head('دخول '+roleLbl(ROLELINK))+'<div style="text-align:center;margin:14px"><span class="lgb">'+pnLogo()+'</span></div><div class="auth"><div class="box">'+tabs+'<p class="mut">اكتب كود الموظف الظاهر عند الإدارة، أو امسح QR. دي طريقة بديلة لكلمة السر.</p><label class="lbl">كود الدخول</label><input id="staff_code" dir="ltr" autocapitalize="characters" autocomplete="off" style="text-align:center;font-weight:700;letter-spacing:2px">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn ghost" data-a="staffscan">امسح QR</button><br><button class="btn" data-a="staffgo" '+(ST.busy?'disabled':'')+'>دخول بالكود</button><div class="mut" style="margin-top:10px">صالح 10 دقائق ولمرة واحدة. متشاركوش مع حد.</div></div></div>'};
function staffLogin(code){if(!staffRole(ROLELINK))return;ST.busy=true;ST.err='';render();
 return fetch(SB+'/functions/v1/staff-code-login',{method:'POST',headers:{'Content-Type':'application/json',apikey:KEY},body:JSON.stringify({code:String(code||'').trim(),role:ROLELINK})}).then(function(r){return r.json()}).then(function(r){if(r.error)throw new Error(r.error);if(!r.session||!r.session.access_token)throw new Error('invalid_code');saveSess(r.session);return loadRole().then(function(){if(!ST.role)throw new Error('wrong_role');return loadAll()})}).then(function(){ST.busy=false;render()}).catch(function(e){ST.busy=false;var m=e.message;ST.err=/too_many/.test(m)?'محاولات كتير. استنى 5 دقائق.':/wrong_role/.test(m)?'الكود ده لوظيفة مختلفة. افتح رابط الوظيفة الصحيح.':/invalid_code/.test(m)?'الكود غلط أو انتهى أو اتستخدم. اطلب كود جديد من الإدارة.':'الدخول بالكود مش متاح دلوقتي. جرّب الإيميل وكلمة السر أو اطلب كود جديد.';render()})}
A.staffgo=function(){staffLogin((document.getElementById('staff_code')||{}).value||'')};
A.staffscan=function(){window.MKScan.open(function(text){var m=String(text).match(/sc=([0-9A-Fa-f]{20})/);staffLogin(m?m[1]:text)})};
var staffQrOriginal=repQrBox;
repQrBox=function(e){var base=staffQrOriginal(e);if(!e||!staffRole(e.role))return base;var c=ST.staffCode&&ST.staffCode.id===e.id?ST.staffCode:null;
 return base+'<div class="hr"></div><label class="lbl">'+esc(e.name||'')+' • '+esc(roleLbl(e.role))+' • كود / QR</label>'+(c?'<div style="text-align:center"><div style="width:190px;margin:auto;background:white;padding:6px">'+qrSvg(staffBase(e.role)+'#sc='+c.code)+'</div><div dir="ltr" style="font-size:20px;font-weight:700;overflow-wrap:anywhere">'+esc(c.code)+'</div><div class="mut">ينتهي خلال <b id="staff_cd">'+rcFmt(c)+'</b> • مرة واحدة</div></div>':'<div class="mut">'+esc(ST.staffCodeErr||'اضغط لإظهار كود الدخول')+'</div>')+'<button class="btn ghost" data-a="staffnew">'+(c?'كود جديد الآن':'إظهار كود الدخول')+'</button>'};
function loadStaffCode(force){var e=ST.eu;if(!e||!staffRole(e.role))return;ST.staffCodeErr='';return rpc('admin_staff_login_code',{p_uid:e.id,p_force:!!force}).then(function(r){ST.staffCode={id:e.id,code:r.code,until:Date.now()+r.seconds_left*1000};if(ST.eu&&ST.eu.id===e.id)render()}).catch(function(){ST.staffCodeErr='تعذر إنشاء الكود — جرّب تاني، ولو اتكرر كلّم الدعم.';render()})}
A.staffnew=function(){loadStaffCode(true)};
setInterval(function(){var c=ST.staffCode;if(!ST.eu||!c||ST.eu.id!==c.id)return;var el=document.getElementById('staff_cd');if(el)el.textContent=rcFmt(c);if(rcSecs(c)<=0&&!c.busy){c.busy=true;loadStaffCode(false)}},1000);
var staffEditOriginal=A.uedit;A.uedit=function(d){ST.staffCode=null;ST.staffCodeErr='';staffEditOriginal(d)};
var staffBootOriginal=lcBoot;lcBoot=function(){var m=String(location.hash||'').match(/sc=([0-9A-Fa-f]{20})/);if(m&&staffRole(ROLELINK)){history.replaceState(null,'',location.href.split('#')[0]);return staffLogin(m[1])}return staffBootOriginal()};

/* ===== edit invoices (sales / purchases) ===== */
X.ied=[];
function ieLabel(e){var b=e.before||{},a=e.after||{},k=e.kind,ch=[];
 var pn=function(id){return k==='b'?sname(id):cname(id)};
 var pb=k==='b'?b.supplier_id:b.customer_id,pa=k==='b'?a.supplier_id:a.customer_id;
 if(String(pb||'')!==String(pa||''))ch.push((k==='b'?'المورد: ':'العميل: ')+(pb?pn(pb):'نقدي')+' ← '+(pa?pn(pa):'نقدي'));
 if(Number(b.total)!==Number(a.total))ch.push('الإجمالي: '+n(b.total)+' ← '+n(a.total));
 if(b.pay!==a.pay)ch.push('الدفع: '+(b.pay==='credit'?'آجل':'كاش')+' ← '+(a.pay==='credit'?'آجل':'كاش'));
 else if(Number(b.paid)!==Number(a.paid))ch.push('المدفوع: '+n(b.paid)+' ← '+n(a.paid));
 if(JSON.stringify((b.items||[]).map(function(i){return[i.pid,i.u,i.q,i.price]}))!==JSON.stringify((a.items||[]).map(function(i){return[i.pid,i.u,i.q,i.price]})))ch.push('الأصناف اتعدلت');
 return ch.join(' • ')||'تعديل بيانات'}
function loadEdits(k,id){X.ied=[];return api('/rest/v1/invoice_edits?select=*&kind=eq.'+k+'&invoice_id=eq.'+id+'&order=edited_at.desc&limit=20').then(function(r){X.ied=r||[];X.iedErr=0;render()}).catch(function(e){X.ied=[];X.iedErr=1;window.__LOADERR='سجل تعديلات الفاتورة مش متاح ('+String((e&&e.message)||e||'')+')';render()})}

function vInv(k){try{window.T253&&window.T253('vInv')}catch(e){}var h=vInvB(k),d=X.sv;if(!d||d.t==='r'||d.cancelled)return h;
 var box=X.ied.length?'<div class="box"><b>سجل التعديلات</b><div class="hr"></div>'+X.ied.map(function(e){return '<div style="margin:6px 0"><div class="mut" style="font-size:12px">'+new Date(e.edited_at).toLocaleString('ar-EG-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})+'</div><div>'+esc(ieLabel(e))+'</div></div>'}).join('')+'</div>':'';
 h=h.replace('<button class="btn" data-a="xprint"',box+'<button class="btn" data-a="xprint"');
 return h.replace('<button class="btn ghost" data-a="xcancel"','<button class="btn am" data-a="xedit" data-k="'+k+'">✏️ تعديل الفاتورة</button><br><button class="btn ghost" data-a="xcancel"')}

function vNewSale(){try{window.T253&&window.T253('vNewSale')}catch(e){}var h=vNewSaleB();if(!X.nv||!X.nv.eid)return h;
 h=h.replace('فاتورة بيع جديدة','تعديل فاتورة بيع '+esc(X.nv.eno));
 h=h.replace(/<br><button class="btn am" data-a="xsave" data-m="print">[\s\S]*$/,'<div class="mut" style="margin-top:8px">لو غيّرت العميل الفاتورة بتتشال من حسابه القديم بالكامل وتتسجل على الجديد، والمخزون بيتظبط تلقائي.</div><br><button class="btn am" data-a="xsaveedit" data-k="s" '+(ST.busy?'disabled':'')+'>حفظ التعديلات</button></div></div>');return h}

function vNewBuy(){var h=vNewBuyB();if(!X.nb||!X.nb.eid)return h;
 h=h.replace('فاتورة شراء جديدة','تعديل فاتورة شراء '+esc(X.nb.eno));
 h=h.replace(/<br><button class="btn am" data-a="xsaveb">[\s\S]*$/,'<div class="mut" style="margin-top:8px">لو غيّرت المورد الفاتورة بتتشال من حسابه القديم بالكامل وتتسجل على الجديد. المخزون ومتوسط التكلفة بيتظبطوا تلقائي.</div><br><button class="btn am" data-a="xsaveedit" data-k="b" '+(ST.busy?'disabled':'')+'>حفظ التعديلات</button></div></div>');return h}
function eErr(m){m=String(m||'');return /has_returns/.test(m)?'الفاتورة عليها مرتجع. تقدر تغيّر الطرف والدفع والملاحظة بس، مش الأصناف أو الكميات':/insufficient stock/.test(m)?'المخزون مش كفاية: '+m.split(':').pop():/part already sold/.test(m)?'مينفعش: جزء من الشراء ده اتباع '+m.replace(/.*\(|\).*/g,''):/credit_limit_exceeded/.test(m)?'العميل هيتخطى حد الائتمان':/not found or cancelled/.test(m)?'الفاتورة غير موجودة أو ملغية':/edit_(sale|purchase)|schema cache/i.test(m)?'الميزة مش متاحة دلوقتي — كلّم الدعم.':tr(m)}
var XE={xedit:function(d){var v=X.sv;if(!v)return;
  if(d.k==='b'){X.nb={sup:v.supplier_id,items:(v.items||[]).map(function(l){return{pid:l.pid,name:l.name,u:l.u,q:l.q,price:l.price,exp:l.exp||''}}),pay:v.pay,paid:Number(v.paid)||0,disc:Number(v.disc)||0,eid:v.id,eno:v.no,d:v.d,note:v.note};X.bsub='new'}
  else{var c=v.customer_id?(ST.custs.filter(function(x){return x.id===v.customer_id})[0]||{id:v.customer_id,name:cname(v.customer_id),balance:0}):null;X.nv={cust:c,items:(v.items||[]).map(function(l){return{pid:l.pid,name:l.name,u:l.u,q:l.q,price:l.price}}),pay:v.pay,paid:Number(v.paid)||0,disc:Number(v.disc)||0,note:v.note||'',level:'w',eid:v.id,eno:v.no,d:v.d,due:v.due};X.sub='new'}
  X.cq='';X.isq='';ST.err='';render()},
 xsaveedit:function(d,over){var b=d.k==='b'?X.nb:X.nv;if(!b.items.length){ST.err='ضيف صنف الأول';return render()}
  var body,fn;var _net=Math.max(0,sum(b.items)-Number(b.disc||0));var _paid=(b.pay==='cash')?_net:Math.min(Number(b.paid)||0,_net);if(d.k==='b'){if(!b.sup){ST.err='اختار المورد';return render()}fn='edit_purchase';body={id:b.eid,supplier_id:Number(b.sup),items:b.items.map(function(l){var o=pcsFix(l);if(l.exp)o.exp=l.exp;return o}),disc:Number(b.disc)||0,pay:b.pay,paid:_paid,d:b.d,note:b.note||''}}
  else{if(b.pay==='credit'&&!b.cust){ST.err='الآجل لازم له عميل';return render()}fn='edit_sale';body={id:b.eid,customer_id:b.cust?b.cust.id:'',items:b.items.map(pcsFix),disc:Number(b.disc)||0,pay:b.pay,paid:_paid,d:b.d,note:b.note||''};if(b.due)body.due=b.due;if(over===true)body.override_limit=true}
  if(!confirm('حفظ التعديلات على الفاتورة '+b.eno+'؟'))return;ST.busy=true;ST.err='';render();
  rpc(fn,body).then(function(r){ST.busy=false;var kind=d.k;X.sub='list';X.bsub='list';X.nv=null;X.nb=null;X.sv=null;render();toast('تم تعديل الفاتورة '+(r&&r.no||'')+((r&&r.upd)?' • اتحدّث سعر البيع لـ '+r.upd+' صنف':''));window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;if(/credit_limit_exceeded/.test(e.message)&&d.k==='s'&&ST.role==='admin'&&confirm('العميل هيتخطى حد الائتمان. تكمل برضو؟'))return XE.xsaveedit(d,true);ST.err=eErr(e.message);render()})}};
Object.keys(XE).forEach(function(k){A[k]=XE[k]});
(function(){var v=A.xview,vb=A.xviewb;A.xview=function(d,ev){v(d,ev);if(d.t!=='r'){var s=X.sv;X.ied=[];if(s)loadEdits('s',s.id)}};A.xviewb=function(d,ev){vb(d,ev);var s=X.sv;X.ied=[];if(s)loadEdits('b',s.id)}})();

/* ===== treasury: separate screens, expense categories, vouchers, control panel ===== */
X.ms='tr';X.tr={from:'',to:'',d:null,err:''};X.ex={from:'',to:'',cat:'',cats:[],rows:[],loaded:false};X.set=null;X.cu={loaded:false,reps:[],cols:[],hands:[],err:''};
(function(){var t=new Date(),f=new Date(t.getFullYear(),t.getMonth(),1);X.tr.from=X.ex.from=dsr(f);X.tr.to=X.ex.to=dsr(t)})();
var KL={sale:['بيع كاش','🧾','in'],deposit:['توريد عهدة من مندوب','🏦','in'],receipt:['سند قبض','📥','in'],bret:['مرتجع شراء (كاش)','↩️','in'],buy:['شراء كاش','🛒','out'],pay:['سند صرف','📤','out'],expense:['مصروف','💸','out'],sret:['مرتجع بيع (كاش)','↩️','out']};
function msChips(){return '<div class="chips" style="padding:0 0 8px">'+[['tr','الخزنة'],['ex','المصروفات'],['pv','سند صرف'],['rc','سند قبض'],['cu','عهدة المناديب']].map(function(x){return '<button class="chip '+(X.ms===x[0]?'on':'')+'" data-a="xms" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
function arD98(x){try{var d=new Date(String(x||'')+'T00:00:00');if(isNaN(d.getTime()))return String(x||'—');return d.toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',day:'numeric',month:'numeric',year:'numeric'})}catch(e){return String(x||'—')}}
function dateRow(pre,o){return '<div class="box"><div class="row" style="gap:8px"><div class="sp"><div class="mut" style="font-size:11px">من</div><input type="date" data-ch="'+pre+'f:" value="'+o.from+'"></div><div class="sp"><div class="mut" style="font-size:11px">إلى</div><input type="date" data-ch="'+pre+'t:" value="'+o.to+'"></div></div><div class="mut" style="font-size:11px;margin-top:6px;text-align:center">الفترة: من '+esc(arD98(o.from))+' إلى '+esc(arD98(o.to))+'</div></div>'}
function loadCust(){try{window.__MKCU=loadCust}catch(e){}X.cu.err='';return rpc('admin_rep_custody',{}).then(function(r){X.cu.loaded=true;X.cu.reps=(r&&r.reps)||[];var _c76=(r&&r.collections)||[],_rp77=(r&&r.reps)||[],_keep77=[],_un77=0,_unrows77=[];(function(){var by={};_c76.forEach(function(c){if(!c){_un77++;return}var k=(c.rep_id==null||String(c.rep_id)==='')?'':String(c.rep_id);if(!k){_un77++;return}(by[k]=by[k]||[]).push(c)});Object.keys(by).forEach(function(k){var rows=by[k].slice(),rp=(_rp77.filter(function(x){return String(x.id)===k})[0])||{},C=Number(rp.custody||0),used=0;rows.sort(function(a,b){return String((b&&b.d)||'').localeCompare(String((a&&a.d)||''))});rows.forEach(function(c){var fl=null;if(typeof c.in_custody!=='undefined')fl=!!c.in_custody;else if(typeof c.held!=='undefined')fl=!!c.held;else if(typeof c.counted!=='undefined')fl=!!c.counted;if(c.settled||fl===true){_keep77.push(c);return}var amt=Number(c.amount||0);if(C>0&&used+amt<=C+0.01){used+=amt;_keep77.push(c);return}_un77++;_unrows77.push(c)});});})();window.__CUUN76=_un77;window.__CUUNROWS76=_unrows77;X.cu.cols=_keep77;X.cu.hands=(r&&r.handins)||[];render()}).catch(function(e){X.cu.loaded=true;X.cu.reps=[];X.cu.cols=[];X.cu.hands=[];X.cu.err=/admin_rep_custody|schema cache|404/i.test(e.message)?'الحفط مش متاح دلوقتي — جرّب تاني، ولو اتكرر كلّم الدعم.':tr(e.message);render()})}
function loadTr(){try{window.__MKTRLOAD=loadTr}catch(e){}
 if(window.__TRBUSY)return;
 if(window.__TRCOOL&&Date.now()<window.__TRCOOL)return;
 window.__TRBUSY=1;
 var _to582=function(e){var m=String((e&&e.message)||e||'');if(/57014|statement timeout|canceling statement/i.test(m)){window.__TRCOOL=Date.now()+60000;return true}return false};
 X.tr.err='';
 window.__TROPEN().then(function(v){X.tr.ko=+v||0;X.tr.koErr=0;render()}).catch(function(e){X.tr.ko=null;X.tr.koErr=1;_to582(e);window.__LOADERR='رصيد الخزنة الافتتاحي مش متاح ('+String((e&&e.message)||e||'')+')';render()});
 return window.__TRLED(X.tr.from,X.tr.to,500).then(function(r){X.tr.d=r;X.tr.err='';X.tr.staleAt=0;window.__TRBUSY=0;render()}).catch(function(e){_to582(e);X.tr.err=tr(String(e&&e.message||e));if(X.tr.d&&!X.tr.staleAt)X.tr.staleAt=Date.now();window.__TRBUSY=0;render()})}
function loadEx(){return Promise.all([api('/rest/v1/expense_cats?select=*&order=name'),api('/rest/v1/expenses?select=*&d=gte.'+X.ex.from+'&d=lte.'+X.ex.to+'&order=d.desc,created_at.desc&limit=2000')]).then(function(r){X.ex.cats=r[0]||[];X.ex.rows=r[1]||[];X.ex.loaded=true;render()}).catch(function(e){X.ex.loaded=true;X.ex.err=/expense_cats|schema cache/i.test(e.message)?'الشاشة دي مش متاحة دلوقتي — كلّم الدعم.':tr(e.message);render()})}
function vMoney(){if(!can53('treasury.view'))return '<div class="page"><h2>الخزنة</h2><div class="empty">الخزنة مش من صلاحيات حسابك.</div></div>';var b='';
 if(X.ms==='tr'){var d=X.tr.d;
  b=dateRow('tr',X.tr)+(X.tr.err?(d?'<div class="mut" style="font-size:12px;margin:2px 2px 6px">بيانات محفوظة'+(X.tr.staleAt?' من '+hmts582(X.tr.staleAt):'')+' — تعذّر التحديث</div>':'<div class="err">'+esc(X.tr.err)+'</div>'):'')+(!d?(X.tr.err?'':'<div class="empty">جاري التحميل…</div>'):
  '<div class="box" style="background:linear-gradient(135deg,#0a0c26,#1e2380);color:#fff"><div class="mut" style="color:#bfe9d8">رصيد الخزنة الحالي (الإجمالي)</div><div class="total" style="color:#22d3ee;font-size:30px">'+n(d.balance_all)+' ج</div></div>'+
  '<div class="box"><div class="row"><span class="sp mut">رصيد أول الفترة <button class="chip" style="font-size:11px;padding:2px 8px;margin-right:4px" data-a="xob100" data-v="'+esc(d.obD||'')+'" title="'+esc(d.obD||'')+'">'+n(d.obN||0)+' قيد</button></span><b>'+n(d.opening)+'</b></div><div class="row"><span class="sp">داخل</span><b style="color:#1e2380"><bdi dir="ltr" style="unicode-bidi:isolate">+'+n(d.total_in)+'</bdi></b></div><div class="row"><span class="sp">خارج</span><b style="color:#b91c1c"><bdi dir="ltr" style="unicode-bidi:isolate">−'+n(d.total_out)+'</bdi></b></div><div class="hr"></div><div class="row"><span class="sp">رصيد آخر الفترة</span><b class="total">'+n(d.closing)+' ج</b></div></div>'+(can53('receipts.create')||can53('payments.create')?'<div class="box"><b>رصيد افتتاحي للخزنة</b><div class="mut" style="font-size:12px;margin:4px 0">الإجمالي الحالي: '+n(X.tr.ko||0)+' ج • كل إضافة بتتسجل لوحدها وبتتجمع عليه.</div><div class="row" style="gap:6px"><input id="tr_open" class="sp" inputmode="decimal" placeholder="المبلغ (+ أو -)"><input id="tr_open_note" class="sp" placeholder="ملاحظة (اختياري)"><button class="btn ghost" style="width:auto;padding:8px 14px" data-a="xko">إضافة</button></div></div>':'')+
  '<h3 style="margin:14px 4px 6px">كشف الخزنة</h3>'+(d.rows.map(function(r){var k=KL[r.kind]||[r.kind,'•','in'];var pos=Number(r.amt)>0;return '<div class="box" style="padding:12px"><div class="row"><span style="font-size:18px">'+k[1]+'</span><div class="sp"><b>'+k[0]+'</b>'+(r.ref?' <span class="mut">'+esc(r.ref)+'</span>':'')+'<div class="mut" style="font-size:12px">'+esc(r.party||'')+' • '+esc(r.d)+'</div></div><div style="text-align:left"><b style="color:'+(pos?'#1e2380':'#b91c1c')+'">'+'<bdi dir="ltr" style="unicode-bidi:isolate">'+(pos?'+':'−')+n(Math.abs(r.amt))+'</bdi>'+'</b><div class="mut" style="font-size:11px">الرصيد '+n(r.bal)+'</div></div></div></div>'}).join('')||'<div class="empty">مفيش حركات في الفترة دي</div>'))}
 else if(X.ms==='ex'){var ex=X.ex,rows=ex.rows.filter(function(r){return !ex.cat||String(r.cat_id)===String(ex.cat)||(!r.cat_id&&ex.cat==='_')});var by={},tot=0;rows.forEach(function(r){var k=r.cat||'-';by[k]=(by[k]||0)+Number(r.amount);tot+=Number(r.amount)});
  b='<div class="box"><b>مصروف جديد</b><label class="lbl">التصنيف</label><select id="e_cat">'+ex.cats.filter(function(c){return c.active}).map(function(c){return '<option value="'+c.id+'">'+esc(c.name)+'</option>'}).join('')+'</select><label class="lbl">المبلغ</label><input id="e_amt" inputmode="decimal" placeholder="0"><label class="lbl">التاريخ</label><input id="e_d" type="date" value="'+dsr(new Date())+'"><label class="lbl">ملاحظة</label><input id="e_note"><br><br><button class="btn am" data-a="xaddexp" '+(ST.busy?'disabled':'')+'>تسجيل المصروف</button></div>'+
  '<div class="box"><b>تصنيفات المصروفات</b><div class="chips" style="padding:8px 0 0;flex-wrap:wrap">'+ex.cats.map(function(c){return '<span class="chip" style="display:inline-flex;gap:6px;align-items:center;'+(c.active?'':'opacity:.5')+'">'+esc(c.name)+'<span data-a="xcatdel" data-id="'+c.id+'" style="color:#b91c1c;cursor:pointer">✕</span></span>'}).join('')+'</div><div class="row" style="margin-top:8px;gap:8px"><input id="e_newcat" class="sp" placeholder="تصنيف جديد (إيجار، مرتبات، هالك...)"><button class="btn" style="width:auto;padding:12px 16px" data-a="xaddcat">إضافة</button></div></div>'+
  '<h3 style="margin:14px 4px 6px">تقرير المصروفات</h3>'+dateRow('ex',ex)+'<div class="chips" style="padding:0 0 8px"><button class="chip '+(!ex.cat?'on':'')+'" data-a="xexcat" data-v="">الكل</button>'+ex.cats.map(function(c){return '<button class="chip '+(String(ex.cat)===String(c.id)?'on':'')+'" data-a="xexcat" data-v="'+c.id+'">'+esc(c.name)+'</button>'}).join('')+'</div>'+
  '<div class="box"><div class="row"><span class="sp">إجمالي المصروفات'+(ex.cat?' (التصنيف المختار)':'')+'</span><b class="total" style="color:#b91c1c">'+n(tot)+' ج</b></div>'+(!ex.cat?'<div class="hr"></div>'+Object.keys(by).sort(function(a,c){return by[c]-by[a]}).map(function(k){return '<div class="row"><span class="sp">'+esc(k)+'</span><b>'+n(by[k])+'</b></div>'}).join(''):'')+'</div>'+
  (ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+(ex.err?'<div class="err">'+esc(ex.err)+'</div>':'')+(rows.map(function(r){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(r.cat)+(r.no?' <span class="mut">'+esc(r.no)+'</span>':'')+'</b><b>'+n(r.amount)+' ج</b><span data-a="xdelexp" data-id="'+r.id+'" style="color:#b91c1c;margin-right:10px;cursor:pointer">🗑</span></div><div class="mut">'+esc(r.d)+(r.note?' • '+esc(r.note):'')+'</div></div>'}).join('')||(ex.loaded?'<div class="empty">مفيش مصروفات في الفترة دي</div>':'<div class="empty">جاري التحميل…</div>'))}
 else if(X.ms==='cu'){var cu=X.cu||{};cu.reps=cu.reps||[];cu.cols=cu.cols||[];cu.hands=cu.hands||[];if(!cu.loaded&&!cu.err){if(!window.__cuAsk){window.__cuAsk=1;try{loadCust()}catch(e){}setTimeout(function(){window.__cuAsk=0},12000)}b='<div class="box mut">جاري تحميل عهدة المناديب…</div>'}else 
  b=(cu.err?'<div class="err">'+esc(cu.err)+'</div>':'')+(cu.msg?'<div class="box" style="background:#e8f5e9;color:#166534;font-weight:700;border-color:#166534">'+esc(cu.msg)+'</div>':'')+
  '<div class="box"><b>تسجيل توريد عهدة</b><div class="mut" style="font-size:12px;margin:4px 0 8px">التوريد معناه إن المندوب سلّم الفلوس للخزنة فعليًا — مبيضيفش حركة جديدة في كشف الخزنة لأن الفلوس اتحسبت فيها وقت التحصيل.</div>'+(cu.reps.length?'<label class="lbl">المندوب</label><select id="cu_rep">'+cu.reps.map(function(r){return '<option value="'+r.id+'">'+esc(r.name)+' (معاه '+n(r.custody)+' ج)</option>'}).join('')+'</select><label class="lbl">المبلغ</label><input id="cu_amt" inputmode="decimal" placeholder="0"><label class="lbl">ملاحظة</label><input id="cu_note" placeholder="مثال: توريد يوم الخميس">'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xcusave" '+(ST.busy?'disabled':'')+'>تسجيل التوريد</button>':'<div class="mut" style="padding:10px 0;font-weight:bold">مفيش مناديب — ضيف مندوب من الفريق</div>')+'</div>'+
  '<h3 style="margin:14px 4px 6px">عهدة كل مندوب</h3>'+(cu.reps.map(function(r){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(r.name)+'</b><b class="total" style="color:'+(Number(r.custody)>0?'#b91c1c':'#1e2380')+'">'+n(r.custody)+' ج</b></div><div class="mut" style="font-size:12px">حصّل '+n(r.collected)+' • ورّد '+n(r.handed)+'</div></div>'}).join('')||(cu.loaded?'<div class="empty">مفيش مناديب</div>':'<div class="empty">جاري التحميل…</div>'))+
  '<h3 style="margin:14px 4px 6px">تفاصيل التحصيل (فاتورة فاتورة)</h3>'+(window.__CUUN76?'<div class="mut" style="font-size:12px;margin:0 4px 8px">'+n(window.__CUUN76)+' تحصيل مش مسند لمندوب — مش داخل في عهدة حد:</div>'+(window.__CUUNROWS76||[]).map(function(c){return '<div class="box" style="padding:12px"><div class="row"><div class="sp"><b>'+(c.sale_no?'فاتورة '+esc(c.sale_no):'دفعة')+'</b> <span class="mut">'+(c.kind==='credit_payment'?'دفعة من آجل':'فاتورة كاش')+'</span><div class="mut" style="font-size:12px">'+esc(c.cust||c.customer||c.name||c.cname||'')+(c.d?' • '+esc(c.d):'')+'</div></div><div style="text-align:left"><b>'+n(c.amount)+' ج</b><div class="mut" style="font-size:11px">غير مسند</div></div></div></div>'}).join(''):'')+(cu.cols.map(function(c){var rn=(cu.reps.filter(function(x){return x.id===c.rep_id})[0]||{}).name||'';return '<div class="box" style="padding:12px"><div class="row"><div class="sp"><b>'+esc(rn)+'</b> <span class="mut">'+(c.kind==='credit_payment'?'دفعة من آجل':'فاتورة كاش')+(c.sale_no?' • '+esc(c.sale_no):'')+'</span><div class="mut" style="font-size:12px">'+esc(c.d||'')+'</div></div><div style="text-align:left"><b>'+n(c.amount)+' ج</b><div class="mut" style="font-size:11px">'+(c.settled?'اتورّدت':'لسه معاه')+'</div></div></div></div>'}).join('')||'<div class="empty">مفيش تحصيلات لسه</div>')+
  '<h3 style="margin:14px 4px 6px">التوريدات السابقة</h3>'+(cu.hands.map(function(h){var rn=(cu.reps.filter(function(x){return x.id===h.rep_id})[0]||{}).name||'';return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(rn)+'</b><b style="color:#1e2380">'+n(h.amount)+' ج</b></div><div class="mut" style="font-size:12px">'+esc((function(){try{return mkCairoDate(new Date(h.created_at))}catch(e){return String(h.created_at||'').slice(0,10)}})())+(h.note?' • '+esc(h.note):'')+'</div>'+(ST.role==='admin'?'<div style="margin-top:8px"><button class="pill" style="background:#fee2e2;border:0;color:#b91c1c" data-a="curev" data-id="'+h.id+'">عكس التوريد</button></div>':'')+'</div>'}).join('')||'<div class="empty">مفيش توريدات لسه</div>')}
 else{var sup=X.ms==='pv';var list=sup?X.sbal:(ST.custsOpen||ST.custs);var kind=sup?'s':'c';var lim=(X.vlim&&X.vlim[kind])||25;
  var q=((X.vq||{})[kind]||'').trim();
  var allp=X.pays.filter(function(p){return p.kind===kind});
  if(q){var ql=q.toLowerCase();allp=allp.filter(function(p){return String(p.no||'').toLowerCase().indexOf(ql)>=0||String(p.note||'').toLowerCase().indexOf(ql)>=0||String(p.d||'').indexOf(q)>=0})}
  var rec=allp.slice(0,lim);
  b='<div class="box"><b>'+(sup?'سند صرف لمورد':'سند قبض من عميل')+'</b><label class="lbl">'+(sup?'المورد':'العميل')+'</label><select id="v_p">'+list.map(function(x){return '<option value="'+x.id+'"'+(String(((X.vd||{}).p)||'')===String(x.id)?' selected':'')+'>'+esc(x.name)+(x.phone?' • '+esc(x.phone):'')+' ('+n(x.balance)+')</option>'}).join('')+'</select><label class="lbl">المبلغ</label><input id="v_amt" inputmode="decimal" placeholder="0" value="'+esc(((X.vd||{}).amt)||'')+'"><label class="lbl">التاريخ</label><input id="v_d" type="date" value="'+((X.vd||{}).d||dsr(new Date()))+'"><label class="lbl">ملاحظة</label><input id="v_note" value="'+esc(((X.vd||{}).note)||'')+'"><div class="mut" style="margin-top:8px">'+(sup?'بينقص من الخزنة وبيقلّل المستحق للمورد.':'بيزوّد الخزنة وبيقلّل مديونية العميل.')+'</div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xvoucher" '+(ST.busy?'disabled':'')+'>'+(sup?'تسجيل سند الصرف':'تسجيل سند القبض')+'</button></div><h3 style="margin:14px 4px 6px">'+(q?'نتايج البحث في ':'آخر ')+(sup?'سندات الصرف':'سندات القبض')+'</h3>'+
  '<div class="box" style="padding:10px"><div class="row" style="gap:6px"><input id="vq" class="sp" value="'+esc(q)+'" placeholder="ابحث برقم السند أو التاريخ أو الملاحظة"><button class="btn ghost" style="width:auto;padding:10px 14px" data-a="xvq">بحث</button></div>'+(q?'<div class="row" style="margin-top:6px;gap:8px"><span class="sp mut" style="font-size:12px">'+allp.length+' سند مطابق</span><button class="btn ghost" style="width:auto;padding:8px 12px" data-a="xvqclear">مسح البحث</button></div>':'')+'</div>'+(rec.map(function(p){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+esc(p.no||'—')+' • '+esc(sup?sname(p.party_id):cname(p.party_id))+'</b><b style="color:'+(sup?'#b91c1c':'#1e2380')+'">'+n(p.amount)+' ج</b></div><div class="mut">'+esc(p.d)+(p.note?' • '+esc(p.note):'')+(p.cancelled?' • <b style="color:#b71c1c">ملغي</b>'+(p.cancel_reason?' — '+esc(p.cancel_reason):''):'')+'</div>'+(p.id?'<div class="row" style="gap:6px;margin-top:6px"><button class="pill" style="background:#1e2380;border:0" data-a="xvedit" data-id="'+p.id+'">تعديل</button>'+(p.cancelled?'':'<button class="pill" style="background:#b71c1c;border:0" data-a="xvcxl" data-id="'+p.id+'">إلغاء</button>')+'</div>':'')+'</div>'}).join('')||'<div class="empty">'+(q?'مفيش سندات مطابقة':'لا توجد سندات')+'</div>')+((allp.length>rec.length)?'<button class="btn ghost" style="margin:10px 0;width:100%" data-a="xvmore">عرض المزيد (فاضل '+(allp.length-rec.length)+' سند)</button>':'')+(q?'<div class="mut" style="font-size:12px;margin:0 4px 10px">البحث بيشمل السندات القديمة كمان. جرّب رقم السند، أو اكتب التاريخ كامل زي <bdi dir="ltr" style="unicode-bidi:isolate">2026-12-08</bdi>.</div>':'')}
 return '<div class="page"><h2>الخزينة</h2>'+msChips()+((X.vedit&&typeof X.veBox==='function')?X.veBox():'')+b+'</div>'}
X.veBox=function(){var v=X.vedit||{};var p=(X.pays||[]).filter(function(x){return String(x.id)===String(v.id)})[0]||{};
 return '<div class="box" style="background:#f6f7fb"><div class="row"><b class="sp">تعديل '+(p.kind==='s'?'سند صرف':'سند قبض')+' '+esc(p.no||'')+'</b></div>'
  +'<label class="lbl">المبلغ</label><input id="ve_amt" inputmode="decimal" value="'+esc(String(p.amount==null?'':p.amount))+'">'
  +'<label class="lbl">التاريخ</label><input id="ve_d" type="date" value="'+esc(String(p.d||'').slice(0,10))+'">'
  +'<label class="lbl">ملاحظة</label><input id="ve_note" value="'+esc(p.note||'')+'">'
  +(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')
  +'<div class="row" style="gap:6px;margin-top:8px"><button class="btn am" data-a="xvsave" data-id="'+esc(String(p.id||''))+'" '+(ST.busy?'disabled':'')+'>حفظ التعديل</button><button class="btn ghost" data-a="xvcancel">رجوع</button></div></div>';
};
var XM={xvedit:function(d){X.vedit={id:d.id};ST.err='';render()},
 xvcxl:function(d){var id=+d.id;if(!id)return;
  var why=null;
  try{why=window.prompt('سبب إلغاء السند؟ (مطلوب — بيتسجل في سجل التلاعب)','')}catch(e){why=null}
  if(why===null||why===undefined){ST.err='لازم تكتب سبب الإلغاء — اضغط «إلغاء السند» تاني واكتب السبب (3 حروف على الأقل)';return render()}
  why=String(why||'').trim();
  if(why.length<3){ST.err='اكتب سبب الإلغاء';return render()}
  ST.busy=true;ST.err='';render();
  var vE=function(e){e=String(e||'');if(/already_cancelled/.test(e))return 'السند ملغي بالفعل';if(/not_found/.test(e))return 'السند مش موجود، اضغط تحديث وجرّب تاني';if(/linked_to_sale/.test(e))return 'السند مربوط بفاتورة بيع، الغي الفاتورة الأول';if(/not_allowed|permission/.test(e))return 'مش مسموح لك تلغي السند ده';return 'تعذّر إلغاء السند'};
  rpc('cancel_payment',{p_id:id,p_reason:why}).then(function(r){ST.busy=false;if(r&&r.ok===false){ST.err=vE(r.error);return render()}X.vedit=null;toast('تم إلغاء السند');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e||'');ST.err=/does not exist|schema cache|PGRST202|Could not find/i.test(m)?'خدمة إلغاء السندات مش متاحة على القاعدة لسه':vE(m);render()})},
 xvcancel:function(){X.vedit=null;ST.err='';render()},
 xvmore:function(){var kind=(X.ms==='pv')?'s':'c';if(!X.vlim)X.vlim={c:25,s:25};X.vlim[kind]=(X.vlim[kind]||25)+25;render()},
 xvq:function(){var kind=(X.ms==='pv')?'s':'c';var q=(val('vq')||'').trim();if(!X.vq)X.vq={c:'',s:''};X.vq[kind]=q;if(!X.vlim)X.vlim={c:25,s:25};
  if(!q){X.vlim[kind]=25;render();return}
  var url='/rest/v1/payments?select=*&kind=eq.'+kind+'&order=created_at.desc&limit=200';
  if(/^\d{4}-\d{2}-\d{2}$/.test(q))url+='&d=eq.'+encodeURIComponent(q);
  else url+='&or=(no.ilike.*'+encodeURIComponent(q)+'*,note.ilike.*'+encodeURIComponent(q)+'*)';
  ST.busy=true;render();
  api(url).then(function(rows){ST.busy=false;var ids={};(X.pays||[]).forEach(function(p){ids[String(p.id)]=1});(rows||[]).forEach(function(p){if(!ids[String(p.id)]){X.pays.push(p);ids[String(p.id)]=1}});if(!X.vlim)X.vlim={c:25,s:25};X.vlim[kind]=200;render()}).catch(function(e){ST.busy=false;ST.err=tr(e&&e.message||e);render()})},
 xvqclear:function(){var kind=(X.ms==='pv')?'s':'c';if(!X.vq)X.vq={c:'',s:''};X.vq[kind]='';if(!X.vlim)X.vlim={c:25,s:25};X.vlim[kind]=25;render()},
 xvsave:function(d){var id=+d.id,a=Number(String(val('ve_amt')||'').replace(/[^0-9.\-]/g,'')),nt=val('ve_note')||'',dt=val('ve_d')||null;
  if(!(a>0)){ST.err='اكتب مبلغ صحيح';return render()}
  ST.busy=true;ST.err='';render();
  var vE=function(e){e=String(e||'');if(e==='not_allowed')return 'مش مسموح لك تعدّل السند ده';if(e==='not_found')return 'السند مش موجود، اضغط تحديث وجرّب تاني';if(e==='bad_amount')return 'المبلغ غير صحيح';if(e==='receipt_linked')return 'السند مرتبط بحركة تانية، مينفعش يتعدّل';if(e==='nothing_to_change')return 'مفيش تغيير في السند';return e||'تعذّر تعديل السند'};
  rpc('edit_receipt',{p_id:id,p_amount:a,p_note:nt,p_date:dt}).then(function(r){ST.busy=false;if(r&&r.ok===false){ST.err=vE(r.error);return render()}X.vedit=null;toast('تم تعديل السند');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e||'');ST.err=/does not exist|schema cache|PGRST202|Could not find/i.test(m)?'خدمة تعديل السندات مش متاحة على القاعدة لسه':vE(m);render()})},
 xvdel:function(d){var id=+d.id;if(!confirm('حذف السند نهائي؟ الخزنة والميزانية هيتحدّثوا بعد الحذف.'))return;
  ST.busy=true;ST.err='';render();
  var vE=function(e){e=String(e||'');if(e==='not_allowed')return 'مش مسموح لك تحذف السند ده';if(e==='not_found')return 'السند مش موجود، اضغط تحديث وجرّب تاني';if(e==='receipt_linked')return 'السند مرتبط بحركة تانية، مينفعش يتحذف';return e||'تعذّر حذف السند'};
  rpc('delete_receipt',{p_id:id}).then(function(r){ST.busy=false;if(r&&r.ok===false){ST.err=vE(r.error);return render()}X.vedit=null;toast('تم حذف السند');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e||'');ST.err=/does not exist|schema cache|PGRST202|Could not find/i.test(m)?'خدمة حذف السندات مش متاحة على القاعدة لسه':vE(m);render()})},
 xob100:function(d){var v=String(d.v||'').trim();toast(v?('قيود أول المدة: ‎'+v):'مفيش قيود أول مدة مسجلة')},
 xms:function(d){X.ms=d.v;ST.err='';if(d.v==='tr')loadTr();else if(d.v==='ex')loadEx();else if(d.v==='cu')loadCust();else render()},
 xko:function(){if(window.__KO222){return}var raw=(val('tr_open')||'').trim(),opn=raw===''?null:+raw;if(opn===null||!isFinite(opn)||opn===0){ST.err='اكتب مبلغ الرصيد الافتتاحي الأول';render();return}window.__KO222=1;setTimeout(function(){window.__KO222=0},4000);__OPEN('k',0,opn,val('tr_open_note')).then(function(r){toast('اتسجل. إجمالي الرصيد الافتتاحي للخزنة: '+n(r.total)+' ج');return loadTr()}).catch(fail)},
 xexcat:function(d){X.ex.cat=d.v;render()},
 xaddcat:function(){var nm=val('e_newcat');if(!nm)return;api('/rest/v1/expense_cats',{method:'POST',body:{name:nm}}).then(function(){return loadEx()}).catch(function(e){ST.err=/duplicate|unique/i.test(e.message)?'التصنيف موجود':tr(e.message);render()})},
 xcatdel:function(d){var c=X.ex.cats.filter(function(x){return String(x.id)===d.id})[0];if(!c||!confirm('حذف التصنيف '+c.name+'؟ المصروفات القديمة هتفضل محفوظة لكن من غير تصنيف.'))return;api('/rest/v1/expense_cats?id=eq.'+d.id,{method:'DELETE'}).then(loadEx).catch(function(e){ST.err=tr(e.message);render()})},
 xaddexp:function(){if(X.__ok157&&Date.now()-X.__ok157<1500)return;var a=Math.round((__NUMP(val('e_amt')))*100)/100,c=+$('#e_cat').value;if(!c){ST.err='اختار تصنيف';return render()}if(!(a>0)){ST.err='اكتب مبلغ صحيح';return render()}ST.busy=true;ST.err='';var __sg='e'+c+'|'+a+'|'+(val('e_d')||'');if(X.__last157&&X.__last157.k===__sg&&Date.now()-X.__last157.t<10000)return;X.__last157={k:__sg,t:Date.now()};var __bt=document.querySelector('[data-a="xaddexp"]');if(__bt)__bt.disabled=true;
  rpc('add_expense',{p_cat_id:c,p_amount:a,p_d:val('e_d')||null,p_note:val('e_note')}).then(function(r){ST.busy=false;X.__ok157=Date.now();try{var __cn=(X.ex.cats||[]).filter(function(x){return +x.id===c})[0];X.ex.rows=X.ex.rows||[];X.ex.rows.unshift({id:'tmp157'+Date.now(),cat:(__cn&&__cn.name)||'',no:(r&&r.no)||'',amount:a,d:val('e_d')||'',note:val('e_note')||''});}catch(e){}toast('تم تسجيل المصروف '+(r&&r.no||''));render();return loadEx().then(function(){return loadAll()})}).catch(function(e){ST.busy=false;ST.err=/add_expense|schema cache/i.test(e.message)?'الشاشة دي مش متاحة دلوقتي — كلّم الدعم.':tr(e.message);render()})},
 xdelexp:function(d){var ex=((X.ex&&X.ex.rows)||[]).filter(function(x){return String(x.id)===String(d.id)})[0]||{};var msg='حذف المصروف'+(ex.amount!=null?' بمبلغ '+n(ex.amount)+' ج':'')+(ex.d?' بتاريخ '+ex.d:'')+'؟ هيتشال من الخزنة ومش هينفع ترجعه.';
   if(!confirm(msg))return;
   var body={expense_id:d.id,amount:(ex.amount!=null?Number(ex.amount):null),d:ex.d||null,cat:ex.cat||null,note:ex.note||null};
   api('/rest/v1/expenses?id=eq.'+d.id,{method:'DELETE'}).then(function(){
    try{if(typeof voidLog==='function')voidLog('expense_deleted',body)}catch(e){}
    toast('تم الحذف');render();return loadEx().then(loadAll)}).catch(function(e){ST.err=tr(e.message);render()})},
 xvoucher:function(){if(X.__ok157&&Date.now()-X.__ok157<1500)return;var sup=X.ms==='pv',__va=document.querySelector('#v_amt'),__vp=document.querySelector('#v_p'),a=+(__va?__va.value:(((X.vd||{}).amt)||0)),p=+(__vp?__vp.value:(((X.vd||{}).p)||0));if(!p){ST.err=sup?'اختار المورد':'اختار العميل';return render()}if(!(a>0)){ST.err='اكتب مبلغ صحيح';return render()}if(ST.busy){try{toast('جاري التسجيل — استنى لحظة')}catch(e){}return}ST.busy=true;ST.err='';var __bt=document.querySelector('[data-a="xvoucher"]'),__bt0=__bt?__bt.textContent:'';if(__bt){__bt.disabled=true;__bt.textContent='جاري التسجيل…'}var __rel=function(){ST.busy=false;try{if(__bt){__bt.disabled=false;__bt.textContent=__bt0||'حفظ'}}catch(e){}};
  var __vd=val('v_d')||((X.vd||{}).d||''),__vn=val('v_note')||((X.vd||{}).note||'');var o=sup?{p_supplier:p,p_amount:a,p_d:__vd||null,p_note:__vn}:{p_customer:p,p_amount:a,p_d:__vd||null,p_note:__vn};
  var __p=rpc(sup?'add_supplier_payment':'add_receipt',o);var __to=new Promise(function(_,rej){setTimeout(function(){rej({message:'ماحصلش تسجيل، جرّب تاني'})},5000)});return Promise.race([__p,__to]).then(function(r){__rel();X.__ok157=Date.now();try{X.pays=X.pays||[];X.pays.unshift({no:(r&&r.no)||'',party_id:p,amount:a,d:__vd,note:__vn,kind:sup?'s':'c'});}catch(e){}try{X.vd={};}catch(e){}render();toast((sup?'تم تسجيل سند الصرف رقم ':'تم تسجيل سند القبض رقم ')+((r&&r.no)||'')+' بمبلغ '+n(a)+' ج');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})},function(e){__rel();ST.err=/add_receipt|add_supplier|schema cache/i.test(e.message)?'الشاشة دي مش متاحة دلوقتي — كلّم الدعم.':tr(e.message);render()})},
 xcusave:function(){if(X.__ok157&&Date.now()-X.__ok157<1500)return;var r=val('cu_rep'),a=__NUMP(val('cu_amt'));if(!r){ST.err='اختار المندوب';return render()}if(!(a>0)){ST.err='اكتب مبلغ صحيح';return render()}ST.busy=true;ST.err='';var __sg='c'+r+'|'+a;if(X.__last157&&X.__last157.k===__sg&&Date.now()-X.__last157.t<10000)return;X.__last157={k:__sg,t:Date.now()};var __bt=document.querySelector('[data-a="xcusave"]');if(__bt)__bt.disabled=true;
  rpc('admin_settle_rep',{p_rep:r,p_amount:a,p_note:val('cu_note')}).then(function(){ST.busy=false;X.__ok157=Date.now();try{var __rr=(X.cu.reps||[]).filter(function(x){return String(x.id)===String(r)})[0];if(__rr){__rr.custody=Number(__rr.custody||0)-a;__rr.handed=Number(__rr.handed||0)+a;}X.cu.hands=X.cu.hands||[];X.cu.hands.unshift({rep_id:r,amount:a,created_at:new Date().toISOString(),note:val('cu_note')||''});render();}catch(e){}toast('تم تسجيل التوريد');return loadCust()}).catch(function(e){ST.busy=false;ST.err=/admin_settle_rep|schema cache|404/i.test(e.message)?'الحفط مش متاح دلوقتي — جرّب تاني، ولو اتكرر كلّم الدعم.':/unknown_rep/.test(e.message)?'المندوب غير موجود':/bad_amount/.test(e.message)?'المبلغ غير صحيح':tr(e.message);render()})}};
Object.keys(XM).forEach(function(k){A[k]=XM[k]});
(function(){var t0=A.tab;A.tab=function(d){t0(d);if(d.v==='money'){X.ms='tr';loadTr()}if(d.v==='ctl')loadCtl()};var g=A.xgo;A.xgo=function(d){g(d);if(d.v==='money'){X.ms='tr';loadTr()}if(d.v==='ctl')loadCtl()}})();
(function(){var old=xchange;xchange=function(el){var c=el.getAttribute('data-ch');if(c){var p=c.split(':');if(p[0]==='trf'){X.tr.from=el.value;return loadTr()}if(p[0]==='trt'){X.tr.to=el.value;return loadTr()}if(p[0]==='exf'){X.ex.from=el.value;return loadEx()}if(p[0]==='ext'){X.ex.to=el.value;return loadEx()}}return old(el)}})();
/* ---- control panel ---- */
function loadCtl(){try{var _m=window.__MK;if(_m&&_m.rpc){_m.rpc('dunning_config',{}).catch(function(){});_m.rpc('admin_list_warehouses',{}).catch(function(){})}}catch(e){}return api('/rest/v1/settings?select=*&id=eq.1').then(function(r){X.set=r&&r[0]||{};render()}).catch(function(e){X.set={};ST.err=tr(e.message);render()})}
function swt(a,on,t,sub){return '<div class="row" style="padding:10px 0"><div class="sp"><b>'+t+'</b><div class="mut" style="font-size:12px">'+sub+'</div></div><button data-a="'+a+'" style="width:56px;height:32px;border-radius:20px;border:0;background:'+(on?'#1e2380':'#cfd6d1')+';position:relative"><span style="position:absolute;top:4px;'+(on?'right':'left')+':4px;width:24px;height:24px;border-radius:50%;background:#fff"></span></button></div>'}
function vCtl(){var s=X.set,p=ST.prof||{};if(!s)return '<div class="page"><h2>لوحة التحكم</h2><div class="empty">جاري التحميل…</div></div>';
 var openO=s.orders_open!==false,mt=!!s.maint;
 return '<div class="page"><h2>لوحة تحكم التطبيق</h2><div class="box"><b>تطبيق العملاء</b><div class="hr"></div>'+swt('xtogo',openO,'استقبال الطلبات',openO?'شغّال: العملاء يقدروا يطلبوا':'متوقف: العملاء مايقدروش يبعتوا أو يعدّلوا طلبات')+'<label class="lbl">رسالة إيقاف الطلبات</label><textarea id="c_om" rows="2">'+esc(s.orders_msg||'')+'</textarea><div class="hr"></div>'+swt('xtogm',mt,'وضع الصيانة',mt?'شغّال: العملاء بيشوفوا شاشة صيانة بس':'مقفول: التطبيق شغّال عادي')+'<div class="hr"></div>'+swt('xtogv',s.allow_old!==true,'التحديث إجباري',s.allow_old===true?'متوقف: العميل يقدر يفضل على النسخة القديمة':'شغّال: أي حد يفتح التطبيق يتحدث لآخر نسخة لوحده')+'<label class="lbl">رسالة الصيانة</label><textarea id="c_mm" rows="2">'+esc(s.maint_msg||'')+'</textarea><div class="mut" style="margin-top:6px">صفحة الإدارة والمندوب بتشتغل عادي في الحالتين.</div><label class="lbl">رقم خدمة العملاء (بيظهر في تطبيق العملاء)</label><input id="c_ph" inputmode="tel" dir="ltr" value="'+esc(s.phone||'')+'"><label class="lbl">رقم واتساب الطلبات</label><input id="c_wa" inputmode="tel" dir="ltr" value="'+esc(s.wa||'')+'"><label class="lbl">نص زرار/شريط الطلب في تطبيق العملاء</label><input id="c_cta" maxlength="80" placeholder="اطلب الآن وهنأكد معاك على واتساب" value="'+esc(s.cta_text||'')+'"><div class="mut" style="font-size:12px;margin-top:4px">سيبه فاضي علشان يرجع للنص الأصلي.</div><label class="lbl">مواعيد العمل (بتظهر في صفحة الدعم)</label><input id="c_hr" placeholder="يوميًا من 9 ص إلى 10 م" value="'+esc(s.hours||'')+'"><div class="hr"></div><b>مميزات المتجر</b><div class="mut" style="font-size:12px;margin:4px 0">3 سطور قصيرة بتظهر في تطبيق العملاء تحت البانرات (زي: توصيل سريع - أسعار جملة - دفع عند الاستلام)</div><input id="c_f1" placeholder="الميزة الأولى" value="'+esc(s.feat1||'')+'" maxlength="60"><input id="c_f2" placeholder="الميزة التانية" value="'+esc(s.feat2||'')+'" maxlength="60"><input id="c_f3" placeholder="الميزة التالتة" value="'+esc(s.feat3||'')+'" maxlength="60"><div class="hr"></div><b>قواعد الطلبات</b><div class="mut" style="font-size:12px;margin:4px 0">سيب أي خانة صفر أو فاضية لو مش عايزها.</div><label class="lbl">الحد الأدنى للطلب (قيمة بالجنيه - مش كمية)</label><input id="c_min" inputmode="decimal" placeholder="مثال: 100" value="'+(Number(s.min_order)||'')+'"><label class="lbl">رسوم توصيل للطلبات الصغيرة (بالجنيه)</label><input id="c_fa" inputmode="decimal" placeholder="مثال: 25" value="'+(Number(s.fee_amount)||'')+'"><label class="lbl">الرسوم دي بتتطبق على الطلبات الأقل من (بالجنيه)</label><input id="c_fb" inputmode="decimal" placeholder="مثال: 500" value="'+(Number(s.fee_below)||'')+'">'+(ST.err&&X.ctlerr!=='me'?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xctlsave">حفظ الإعدادات</button></div>'+
 '<div class="box"><b>مواعيد التوصيل</b><div class="mut" style="font-size:12px;margin:4px 0">المواعيد دي بتظهر لك عند اعتماد أي طلب جديد، والعميل بيشوفها في صفحة طلبه.</div>'+((ST.slots||[]).map(function(s){var bk=ST.orders.filter(function(o){return o.delivery_slot===s.label&&(o.status==='approved'||o.status==='assigned')}).length;return '<div class="row" style="margin-top:8px"><span class="sp">'+esc(s.label)+' <small class="mut">(محجوز '+n(bk)+' / '+n(s.capacity)+')</small></span><button class="pill" data-a="xslottgl" data-id="'+s.id+'" data-v="'+(s.active?0:1)+'" style="border:0;background:'+(s.active?'#1e2380':'#9ca3af')+'">'+(s.active?'شغّال':'موقوف')+'</button><button class="pill" data-a="xslotdel" data-id="'+s.id+'" style="border:0;background:#b91c1c;margin-right:6px">حذف</button></div>'}).join('')||'<div class="mut">مفيش مواعيد لسه</div>')+'<div class="hr"></div><label class="lbl" style="margin-top:0">معاد جديد</label><input id="sl_lbl" placeholder="مثال: النهاردة من 4 لـ 7 مساءً"><label class="lbl">السعة (عدد الطلبات)</label><input id="sl_cap" inputmode="numeric" value="20"><br><button class="btn am" data-a="xslotadd">+ إضافة المعاد</button></div>'+
 '<div class="box"><b>حسابي</b><div class="mut" dir="ltr" style="text-align:right">'+esc((ST.sess&&ST.sess.user&&ST.sess.user.email)||'')+'</div><label class="lbl">الاسم</label><input id="m_name" value="'+esc(p.name||'')+'"><label class="lbl">الموبايل</label><input id="m_ph" inputmode="tel" value="'+esc(p.phone||'')+'"><br><br><button class="btn" data-a="xmesave">حفظ بياناتي</button><div class="hr"></div><label class="lbl" style="margin-top:0">كلمة سر جديدة</label><input id="m_pw" type="password" dir="ltr" placeholder="6 حروف على الأقل" autocomplete="new-password"><label class="lbl">تأكيد كلمة السر</label><input id="m_pw2" type="password" dir="ltr" autocomplete="new-password">'+(ST.err&&X.ctlerr==='me'?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn am" data-a="xmepw">تغيير كلمة السر</button></div></div>'}
function ctlSave(over){var s=X.set;var o=Object.assign({p_orders_open:s.orders_open!==false,p_maint:!!s.maint,p_maint_msg:val('c_mm')||s.maint_msg,p_orders_msg:val('c_om')||s.orders_msg,p_phone:val('c_ph'),p_wa:val('c_wa'),p_hours:val('c_hr'),p_feat1:val('c_f1'),p_feat2:val('c_f2'),p_feat3:val('c_f3'),p_min_order:__NUMP(val('c_min')),p_fee_amount:__NUMP(val('c_fa')),p_fee_below:__NUMP(val('c_fb')),p_allow_old:s.allow_old===true,p_credit_enabled:s.credit_enabled!==false},over||{});X.ctlerr='';ST.err='';
 return rpc('admin_save_app_settings',o).then(function(){X.set=Object.assign({},s,{orders_open:o.p_orders_open,maint:o.p_maint,maint_msg:o.p_maint_msg,orders_msg:o.p_orders_msg,phone:o.p_phone,wa:o.p_wa,hours:o.p_hours,feat1:o.p_feat1,feat2:o.p_feat2,feat3:o.p_feat3,allow_old:o.p_allow_old,min_order:o.p_min_order,fee_amount:o.p_fee_amount,fee_below:o.p_fee_below,credit_enabled:o.p_credit_enabled});render();toast('تم الحفظ')}).catch(function(e){ST.err=/admin_save_app|schema cache/i.test(e.message)?'الطلبات مش متاحة دلوقتي — حدّث الصفحة، ولو اتكرر كلّم الدعم.':tr(e.message);render()})}
var XC2={xtogv:function(){var s=X.set;ctlSave({p_allow_old:!(s.allow_old===true)})},xtogo:function(){var s=X.set;var on=!(s.orders_open!==false);if(!confirm(on?'إيقاف استقبال الطلبات؟ العملاء مش هيقدروا يبعتوا طلبات جديدة.':'تشغيل استقبال الطلبات؟ العملاء هيقدروا يطلبوا تاني.'))return;ctlSave({p_orders_open:on})},xtogm:function(){var s=X.set;var on=!s.maint;if(!confirm(on?'تفعيل وضع الصيانة؟ العملاء مش هيقدروا يستخدموا التطبيق.':'إيقاف وضع الصيانة؟ التطبيق هيرجع يشتغل للعملاء.'))return;ctlSave({p_maint:on})},xctlsave:function(){var s=X.set||{},v=(val('c_cta')||'').trim();if(v!==String(s.cta_text||'').trim()){rpc('admin_set_cta_text',{p_text:v}).then(function(){X.set=Object.assign({},X.set,{cta_text:v});ctlSave()}).catch(function(e){ST.err=/admin_set_cta|schema cache/i.test(e.message)?'الحفط مش متاح دلوقتي — جرّب تاني.':tr(e.message);render()})}else ctlSave()},
 xmesave:function(){var id=ST.sess.user.id;X.ctlerr='me';api('/rest/v1/profiles?id=eq.'+id,{method:'PATCH',body:{name:val('m_name'),phone:val('m_ph')},prefer:'return=representation'}).then(function(r){if(r&&r[0])ST.prof=r[0];ST.err='';render();toast('تم حفظ بياناتك')}).catch(function(e){ST.err=tr(e.message);render()})},
 xmepw:function(){var a=$('#m_pw').value,b=$('#m_pw2').value;X.ctlerr='me';if(a.length<6){ST.err='كلمة السر 6 حروف على الأقل';return render()}if(a!==b){ST.err='كلمتا السر مش متطابقتين';return render()}
  api('/auth/v1/user',{method:'PUT',body:{password:a}}).then(function(){ST.err='';render();toast('تم تغيير كلمة السر')}).catch(function(e){ST.err=/same|different/i.test(e.message)?'كلمة السر لازم تختلف عن القديمة':tr(e.message);render()})}};
Object.keys(XC2).forEach(function(k){A[k]=XC2[k]});

/* ===== patch26: offers + delivery slots ===== */
function loadSlots(){return api('/rest/v1/delivery_slots?select=*&order=sort,id').then(function(r){ST.slots=r||[];ST.slotsErr=0;render()}).catch(function(e){ST.slots=[];ST.slotsErr=1;window.__LOADERR='مواعيد التوصيل مش متاحة ('+String((e&&e.message)||e||'')+')';render()})}
function dtl(ts){if(!ts)return '';var d=new Date(ts);function p(x){return String(x).padStart(2,'0')}return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes())}
function loadOfr(){ST.oerr='';return Promise.all([api('/rest/v1/offers?select=*&order=created_at.desc').catch(function(e){ST.oerr=tr(e.message);return[]}),ST.prods&&ST.prods.length?Promise.resolve(null):api('/rest/v1/products?select=*&order=cat,name').catch(function(e){ST.oerr=ST.oerr||tr(e.message);return[]})]).then(function(r){ST.offers=r[0]||[];if(r[1])ST.prods=Array.isArray(r&&r[1])?r[1]:[];ST.otime=new Date().toLocaleTimeString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'});render()})}
function vOfr(){var l=ST.offers||[],e=ST.eofr;
 var form=e?'<div class="sheet" data-a="closeofr"><div><h2 style="margin-top:0">'+(e.id?'تعديل عرض':'عرض جديد')+'</h2><label class="lbl" style="margin-top:0">المنتج</label><div id="o_picked" class="box" style="padding:10px;margin:0 0 8px">'+ofPicked()+'</div><input id="o_pq" placeholder="اكتب جزء من اسم الصنف... مثال: جهينة" value="'+esc(e.pq||'')+'" autocomplete="off"><div id="o_plist">'+ofList()+'</div>'+'<div id="o_pboxes">'+ofPriceBoxes()+'</div>'+'<div class="row"><div class="sp"><label class="lbl">أقصى كمية للعميل في الطلب (اختياري)</label><input id="o_max" inputmode="numeric" value="'+(e.max_qty||'')+'"></div><div class="sp"><label class="lbl">الكمية الكلية للعرض (اختياري)</label><input id="o_total" inputmode="numeric" value="'+(e.total_qty||'')+'"></div></div><div class="row"><div class="sp"><label class="lbl">يبدأ (اختياري)</label><input id="o_st" type="datetime-local" dir="ltr" value="'+dtl(e.starts_at)+'"></div><div class="sp"><label class="lbl">ينتهي (اختياري)</label><input id="o_en" type="datetime-local" dir="ltr" value="'+dtl(e.ends_at)+'"></div></div><label class="lbl">يظهر لمين</label><select id="o_aud"><option value="both"'+(e.audience==='both'?' selected':'')+'>الكل</option><option value="shops"'+(e.audience==='shops'?' selected':'')+'>المحلات فقط</option><option value="homes"'+(e.audience==='homes'?' selected':'')+'>البيوت فقط</option></select><label class="lbl"><input type="checkbox" id="o_top" style="width:auto" '+(e.show_top?'checked':'')+'> يظهر في أول التطبيق زي البانر</label><label class="lbl"><input type="checkbox" id="o_act" style="width:auto" '+(e.active?'checked':'')+'> العرض شغّال</label>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<br><button class="btn" data-a="saveofr">حفظ</button>'+(e.id?'<br><button class="btn ghost" data-a="delofr">حذف</button>':'')+'</div></div>':'';
 return '<div class="page"><button class="btn am" data-a="newofr">+ عرض جديد</button><br>'+(ST.otime?'<div class="mut" style="margin:8px 2px 0">آخر تحميل '+esc(ST.otime)+' • عدد العروض: '+l.length+'</div>':'')+(l.map(function(o){var p=ST.prods.filter(function(x){return x.id===o.product_id})[0]||{};return '<div class="box" data-a="editofr" data-id="'+o.id+'"><div class="row"><b class="sp">'+esc(p.name||('منتج '+o.product_id))+'</b><span class="st '+(o.active?'s-delivered':'s-cancelled')+'">'+(o.active?'شغّال':'موقوف')+'</span></div><div class="mut">سعر العرض: '+(o.price!=null?n(o.price)+' ج/قطعة <span style="text-decoration:line-through;color:#9ca3af">'+n(p.piece_price||0)+'</span>':'')+(o.price!=null&&o.price_c!=null?' • ':'')+(o.price_c!=null?n(o.price_c)+' ج/كرتونة <span style="text-decoration:line-through;color:#9ca3af">'+n(p.carton_price||0)+'</span>':'')+(o.max_qty?' • حد العميل: '+n(o.max_qty):'')+(o.total_qty?' • الكمية: '+n(o.sold_qty)+'/'+n(o.total_qty):'')+(o.show_top?' • في أول التطبيق':'')+'</div><div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><button class="pill" style="background:#1e2380" data-a="editofr" data-id="'+o.id+'">تعديل</button><button class="pill" style="background:#b45309" data-a="oftgl" data-id="'+o.id+'">'+(o.active?'إيقاف':'تشغيل')+'</button><button class="pill" style="background:#1e2380" data-a="ofext" data-id="'+o.id+'">تمديد أسبوع</button><button class="pill" style="background:#c0262d" data-a="ofdel" data-id="'+o.id+'">حذف</button></div></div>'}).join('')||(ST.oerr?'<div class="err">مشكلة في تحميل العروض: '+esc(ST.oerr)+'</div><button class="btn ghost" data-a="ofreload">إعادة المحاولة</button>':'<div class="empty">مفيش عروض. العرض بيظهر في قسم العروض في تطبيق العميل، وسعره بيتطبق بس لما العميل يضيفه من قسم العروض.</div>'))+form+'</div>'}
function ofSel(){var e=ST.eofr||{};return (ST.prods||[]).filter(function(p){return String(p.id)===String(e.product_id)})[0]}
function ofPicked(){var p=ofSel();return p?'<div class="row"><b class="sp">'+esc(p.name)+'</b><button type="button" class="pill" data-a="ofclear">تغيير</button></div>':'<div class="mut">لسه مختارتش صنف - ابحث واختار من القايمة تحت</div>'}
function ofList(){var e=ST.eofr||{},q=String(e.pq||'').trim();if(!q)return '<div class="mut" style="margin-top:6px">اكتب حروف من اسم الصنف وهيظهر كل الأصناف اللي فيها الكلمة دي</div>';var l=(ST.prods||[]).filter(function(p){return String(p.name||'').indexOf(q)>=0});if(!l.length)return '<div class="mut" style="margin-top:6px">مفيش صنف بالاسم ده</div>';return l.slice(0,20).map(function(p){return '<div class="row" style="margin-top:6px"><span class="sp">'+esc(p.name)+'</span><button type="button" class="pill" style="background:#1e2380" data-a="ofpick" data-id="'+p.id+'">اختيار</button></div>'}).join('')+(l.length>20?'<div class="mut" style="margin-top:6px">+ '+(l.length-20)+' صنف تاني - كمّل كتابة عشان تضيّق البحث</div>':'')}
function ofPaint(){var pl=document.getElementById('o_plist');if(pl)pl.innerHTML=ofList();var pk=document.getElementById('o_picked');if(pk)pk.innerHTML=ofPicked();var bx=document.getElementById('o_pboxes');if(bx)bx.innerHTML=ofPriceBoxes()}
function ofPriceBoxes(){var e=ST.eofr||{},p=ofSel();if(!p)return '<div class="mut" style="margin:4px 0">اختار الصنف من البحث الأول وبعدها هتظهر أسعار العرض (قطعة و/أو كرتونة).</div>';
 var hasC=Number(p.per)>1;
 return '<label class="lbl">سعر القطعة في العرض (العادي '+n(p.piece_price||0)+' ج)'+(hasC?' — سيبه فاضي لو العرض كرتونة بس':'')+'</label><input id="o_price" inputmode="decimal" value="'+esc(e.price!=null?e.price:'')+'">'
 +(hasC?'<label class="lbl">سعر الكرتونة في العرض (العادي '+n(p.carton_price||0)+' ج) — اختياري</label><input id="o_price_c" inputmode="decimal" value="'+esc(e.price_c!=null?e.price_c:'')+'">':'')
 +'<div class="mut" style="margin:4px 0">لو مليت الاتنين، العرض هيشتغل على القطعة والكرتونة مع بعض بأسعار مختلفة.</div>'}
function ofBody(o,over){var b={p_id:o.id,p_product:o.product_id,p_price:o.price!=null?Number(o.price):null,p_price_c:o.price_c!=null?Number(o.price_c):null,p_max_qty:(o.max_qty===''||o.max_qty==null)?null:Number(o.max_qty),p_total_qty:(o.total_qty===''||o.total_qty==null)?null:Number(o.total_qty),p_starts:o.starts_at||'',p_ends:o.ends_at||'',p_audience:o.audience||'both',p_show_top:!!o.show_top,p_active:!!o.active,p_unit:o.unit||'p'};return Object.assign(b,over||{})}
document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='o_pq'&&ST.eofr){ST.eofr.pq=ev.target.value;ofPaint()}});
var XC3={xslotadd:function(){var lbl=val('sl_lbl'),cap=parseInt(val('sl_cap'))||20;if(!lbl){ST.err='اكتب المعاد';return render()}__SLSAVE({p_id:null,p_label:lbl,p_capacity:cap,p_active:true,p_sort:(ST.slots||[]).length+1}).then(function(){return loadSlots()}).then(function(){toast('تمت الإضافة')}).catch(fail)},
 xslottgl:function(d){var s=(ST.slots||[]).filter(function(x){return String(x.id)===d.id})[0];if(!s)return;__SLSAVE({p_id:s.id,p_label:s.label,p_capacity:s.capacity,p_active:d.v==='1',p_sort:s.sort}).then(function(){return loadSlots()}).catch(fail)},
 xslotdel:function(d){if(!confirm('حذف المعاد ده؟'))return;__SLDEL(Number(d.id)).then(function(){return loadSlots()}).catch(fail)},
 newofr:function(){ST.eofr={product_id:null,pq:'',unit:'p',price:'',max_qty:'',total_qty:'',starts_at:'',ends_at:'',audience:'both',show_top:false,active:true};ST.err='';render()},
 editofr:function(d){var o=ST.offers.filter(function(x){return String(x.id)===d.id})[0];if(!o)return;ST.eofr=Object.assign({},o,{pq:''});ST.err='';render()},
 closeofr:function(d,ev){if(ev.target.getAttribute('data-a')==='closeofr'){ST.eofr=null;render()}},
 saveofr:function(){var e=ST.eofr,s1=val('o_st'),s2=val('o_en');var pr=(val('o_price')||'').trim(),prc=(val('o_price_c')||'').trim();var b={p_id:e.id||null,p_product:Number(e.product_id)||0,p_price:pr?Number(pr):null,p_price_c:prc?Number(prc):null,p_max_qty:(String(val('o_max')||'').trim()===''?null:parseInt(val('o_max'))),p_total_qty:(String(val('o_total')||'').trim()===''?null:parseInt(val('o_total'))),p_starts:s1||'',p_ends:s2||'',p_audience:val('o_aud')||'both',p_show_top:!!$('#o_top').checked,p_active:!!$('#o_act').checked,p_unit:e.unit||'p'};if(!b.p_product){ST.err='اختار الصنف من البحث الأول';return render()}if(!b.p_price&&!b.p_price_c){ST.err='اكتب سعر العرض للقطعة أو الكرتونة على الأقل';return render()}__OFSAVE(b).then(function(){ST.eofr=null;return loadOfr()}).then(function(){toast('تم الحفظ')}).catch(fail)},
 delofr:function(){__OFDEL(ST.eofr.id).then(function(){ST.eofr=null;return loadOfr()}).then(function(){toast('تم الحذف')}).catch(fail)},
 ofreload:function(){loadOfr()},
 ofpick:function(d){if(!ST.eofr)return;ST.eofr.product_id=Number(d.id);ST.eofr.pq='';ST.eofr.unit='p';var i=document.getElementById('o_pq');if(i)i.value='';ofPaint()},
 ofclear:function(){if(!ST.eofr)return;ST.eofr.product_id=null;ofPaint()},
 ofunit:function(d){if(!ST.eofr)return;ST.eofr.unit=d.v;render()},
 oftgl:function(d){var o=(ST.offers||[]).filter(function(x){return String(x.id)===d.id})[0];if(!o)return;__OFSAVE(ofBody(o,{p_active:!o.active})).then(function(){return loadOfr()}).then(function(){toast(o.active?'اتوقف العرض':'العرض شغّال تاني')}).catch(fail)},
 ofext:function(d){var o=(ST.offers||[]).filter(function(x){return String(x.id)===d.id})[0];if(!o)return;var base=Math.max(Date.now(),o.ends_at?+new Date(o.ends_at):0);__OFSAVE(ofBody(o,{p_ends:new Date(base+7*864e5).toISOString()})).then(function(){return loadOfr()}).then(function(){toast('اتمدد أسبوع')}).catch(fail)},
 ofdel:function(d){var o=(ST.offers||[]).filter(function(x){return String(x.id)===d.id})[0];if(!o)return;if(!confirm('حذف العرض ده نهائيًا؟'))return;__OFDEL(o.id).then(function(){return loadOfr()}).then(function(){toast('تم الحذف')}).catch(fail)}};
Object.keys(XC3).forEach(function(k){A[k]=XC3[k]});

/* ===== rep: scan login QR with the camera ===== */
var SC={stream:null,raf:0,on:false,det:null};
function scStop(){SC.on=false;if(SC.raf)cancelAnimationFrame(SC.raf);SC.raf=0;if(SC.stream){SC.stream.getTracks().forEach(function(t){try{t.stop()}catch(e){}});SC.stream=null}var o=document.getElementById('sc_ov');if(o)o.parentNode.removeChild(o)}
function scCode(txt){var m=String(txt||'').match(/lc=([0-9A-Za-z]{8,32})/);if(m)return m[1];var t=String(txt||'').trim();return /^[0-9A-Za-z]{8,32}$/.test(t)?t:null}
function scMsg(t){var e=document.getElementById('sc_msg');if(e)e.textContent=t}
function scFail(t){scStop();ST.err=t;ST.lm='code';render()}
A.scanqr=function(){
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){return scFail(window.isSecureContext===false?'الكاميرا بتشتغل بس على رابط آمن (https). اكتب الكود يدويًا.':'المتصفح ده مش بيدعم الكاميرا. اكتب الكود يدويًا.')}
 scStop();var o=document.createElement('div');o.id='sc_ov';o.style.cssText='position:fixed;inset:0;z-index:9999;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center';
 o.innerHTML='<video id="sc_v" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover;position:absolute;inset:0"></video><div style="position:absolute;top:50%;left:50%;width:240px;height:240px;margin:-120px 0 0 -120px;border:3px solid #22d3ee;border-radius:20px;box-shadow:0 0 0 2000px rgba(0,0,0,.45)"></div><div id="sc_msg" style="position:absolute;bottom:110px;left:16px;right:16px;text-align:center;color:#fff;font-weight:700;font-size:15px">وجّه الكاميرا على الـ QR</div><button id="sc_x" style="position:absolute;bottom:40px;padding:14px 34px;border-radius:30px;border:0;background:#fff;font-weight:800;font-size:16px;font-family:inherit">إغلاق</button>';
 document.body.appendChild(o);document.getElementById('sc_x').onclick=scStop;SC.on=true;
 navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false}).then(function(s){
  if(!SC.on){s.getTracks().forEach(function(t){t.stop()});return}
  SC.stream=s;var v=document.getElementById('sc_v');v.srcObject=s;var pl=v.play();if(pl&&pl.catch)pl.catch(function(){});
  var det=null;try{if('BarcodeDetector' in window)det=new BarcodeDetector({formats:['qr_code']})}catch(e){det=null}
  var cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true}),busy=false,last=0;
  function done(txt){var c=scCode(txt);if(!c){scMsg('ده مش كود دخول صالح، جرّب تاني');return false}scStop();lcLogin(c);return true}
  function tick(ts){if(!SC.on)return;SC.raf=requestAnimationFrame(tick);if(busy||ts-last<150||v.readyState<2||!v.videoWidth)return;last=ts;busy=true;
   if(det){det.detect(v).then(function(r){busy=false;if(r&&r.length)done(r[0].rawValue)}).catch(function(){busy=false;det=null})}
   else if(typeof jsQR==='function'){var w=v.videoWidth,h=v.videoHeight,k=Math.min(1,640/Math.max(w,h));cv.width=Math.round(w*k);cv.height=Math.round(h*k);cx.drawImage(v,0,0,cv.width,cv.height);var im=cx.getImageData(0,0,cv.width,cv.height);var q=jsQR(im.data,cv.width,cv.height,{inversionAttempts:'dontInvert'});busy=false;if(q&&q.data)done(q.data)}
   else{busy=false;scFail('مفيش قارئ QR متاح. اكتب الكود يدويًا.')}}
  SC.raf=requestAnimationFrame(tick)
 }).catch(function(e){var n=e&&e.name||'';scFail(n==='NotAllowedError'||n==='SecurityError'?'مسموحش بالكاميرا. فعّل إذن الكاميرا من إعدادات المتصفح أو اكتب الكود يدويًا.':n==='NotFoundError'||n==='OverconstrainedError'?'مفيش كاميرا على الجهاز ده. اكتب الكود يدويًا.':'تعذّر تشغيل الكاميرا. اكتب الكود يدويًا.')})};

/* ===== admin: edit customer-app orders before delivery ===== */
X.oe=null;
function oeEditable(o){if(ST.role==='rep')return false;if(ST.role==='orderclerk'&&(o.status==='approved'||o.status==='assigned'))return false;return has('orders')&&(o.status==='new'||o.status==='approved'||o.status==='assigned')&&!o.invoice_no}
function oCard(o){var h=oCard0(o);if(o.problem){h=h.replace('<div class="hr"></div>','<div class="err" style="margin:6px 0">⚠ مشكلة توصيل من المندوب: '+esc(o.problem)+'</div><div class="hr"></div>')}var cp=o.customer_id?ST.cacc.filter(function(x){return x.id===o.customer_id})[0]:null;if(cp&&(cp.shop||cp.activity)){var ln='<div class="mut">🏪 '+esc(cp.shop||'')+(cp.activity?' • '+esc(cp.activity):'')+((cp.gov||cp.area)?' • '+esc([cp.gov,cp.area].filter(Boolean).join(' - ')):'')+'</div>';h=h.replace('<div class="hr"></div>',ln+'<div class="hr"></div>')}if(!oeEditable(o))return h;var i=h.lastIndexOf('</div>');return h.slice(0,i)+'<button class="btn ghost" style="margin-top:8px" data-a="oeopen" data-id="'+o.id+'">✏️ تعديل الأصناف والأسعار والدفع</button>'+h.slice(i)}
function oeSub(){var s=0;X.oe.items.forEach(function(i){s+=Number(i.q||0)*Number(i.price||0)});return s}
function oeSheet(){var e=X.oe;if(!e)return '';var sub=oeSub(),dc=Math.min(sub,Math.max(0,Number(e.disc)||0)),tot=sub-dc;
 var rows=e.items.map(function(i,k){return '<div class="box" style="padding:10px;margin:0 0 8px"><div class="row"><b class="sp">'+esc(i.name)+'</b><span data-a="oedel" data-k="'+k+'" style="color:#b91c1c;cursor:pointer;padding:4px 8px">🗑</span></div><div class="row" style="gap:6px;margin-top:6px"><div class="sp"><div class="mut" style="font-size:11px">الكمية</div><input data-ch="oeq:'+k+'" inputmode="numeric" value="'+i.q+'"></div><div class="sp"><div class="mut" style="font-size:11px">الوحدة</div><select data-ch="oeu:'+k+'"><option value="c"'+(i.u==='c'?' selected':'')+'>كرتونة</option><option value="p"'+(i.u==='p'?' selected':'')+'>قطعة</option></select></div><div class="sp"><div class="mut" style="font-size:11px">السعر</div><input data-ch="oep:'+k+'" inputmode="decimal" value="'+i.price+'"></div></div><div class="mut" style="text-align:left;margin-top:4px">'+n(i.q*i.price)+' ج</div></div>'}).join('');
 var q=(e.pq||'').trim(),opts=ST.prods.filter(function(p){return p.active!==false&&(!q||p.name.indexOf(q)>=0)}).slice(0,60).map(function(p){return '<option value="'+p.id+'">'+esc(p.name)+' ('+__WH201(p,p.stock)+')</option>'}).join('');
 var c=e.cust;var _crOK=!!(c&&c.credit_allowed&&Number(c.credit_limit)>0);var _crMsg=(!saleCan66('sales.credit'))?'البيع الآجل غير مسموح لحسابك':(e.guest?'عميل بدون حساب — الآجل غير متاح':(!_crOK?'الآجل غير مفعّل للعميل ده':''));var cinfo=c?'<div class="mut">العميل: '+esc(c.name)+' • مديونيته '+n(c.balance)+' ج'+(c.credit_allowed?' • حد الآجل '+n(c.credit_limit):' • الآجل غير مفعّل')+'</div>':(e.guest?'<div class="mut">عميل بدون حساب (الآجل غير متاح)</div>':'');
 return '<div class="sheet" data-a="closeoe"><div data-stop="1"><h2 style="margin-top:0">تعديل الطلب '+esc(e.id)+'</h2>'+cinfo+'<div style="margin-top:10px">'+rows+'</div><div class="row" style="gap:6px"><input class="sp" id="oe_pq" data-ch="oepq:" placeholder="ابحث عن صنف" value="'+esc(e.pq||'')+'"></div><div class="row" style="gap:6px;margin-top:6px"><select id="oe_add" class="sp">'+opts+'</select><button class="btn" style="width:auto;padding:12px 16px" data-a="oeadd">+ إضافة</button></div>'+
 '<label class="lbl">طريقة الدفع</label><div class="opts"><button class="'+(e.pay==='cash'?'on':'')+'" data-a="oepay" data-v="cash">كاش</button><button class="'+(e.pay==='credit'?'on':'')+'" data-a="oepay" data-v="credit"'+(saleCan66('sales.credit')&&_crOK?'':' disabled title="'+esc(_crMsg)+'"')+'>آجل</button></div>'+(_crMsg?'<div class="mut">'+esc(_crMsg)+'</div>':'')+
 '<label class="lbl">خصم (ج)</label><input data-ch="oed:" inputmode="decimal" value="'+(e.disc||0)+'"'+(saleCan66('sales.discount')?'':' readonly title="الخصم غير مسموح لحسابك"')+'>'+(saleCan66('sales.discount')?'':'<div class="mut">الخصم غير مسموح لحسابك</div>')+'<label class="lbl">ملاحظة</label><input data-ch="oen:" value="'+esc(e.note||'')+'">'+
 '<div class="box" style="margin:12px 0 0"><div class="row"><span class="sp">الإجمالي قبل الخصم</span><b>'+n(sub)+'</b></div><div class="row"><span class="sp">الإجمالي النهائي</span><b class="total">'+n(tot)+' ج</b></div></div>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+
 '<br><button class="btn am" data-a="oesave" '+(ST.busy?'disabled':'')+'>حفظ التعديل</button><button class="btn ghost" style="margin-top:8px" data-a="closeoe">إلغاء</button></div></div>'}
function vOrd(){return vOrd0()+oeSheet()}
function oeSend(ov){var e=X.oe;ST.busy=true;ST.err='';render();
 return rpc('admin_edit_order',{p_id:e.id,p_items:e.items.map(function(i){return{pid:i.pid,u:i.u,q:Number(i.q),price:Math.round(Number(i.price)*100)/100}}),p_pay:e.pay,p_discount:Math.min(oeSub(),Math.max(0,Math.round((Number(e.disc)||0)*100)/100)),p_note:e.note||'',p_override:!!ov}).then(function(r){ST.busy=false;X.oe=null;ST.edit=null;return done('تم تعديل الطلب • الإجمالي '+n(r&&r.total)+' ج')}).catch(function(x){ST.busy=false;var m=String(x.message||'');
  if(/credit_not_allowed|credit_limit_exceeded/.test(m)){if(ST.role==='admin'&&confirm((/limit/.test(m)?'الطلب هيتخطى حد الآجل للعميل.':'الآجل غير مفعّل للعميل ده.')+'\nتجاوز وتسجيل الطلب آجل رغم كده؟ (هيتسجل في سجل التعديلات)'))return oeSend(true);ST.err=/limit/.test(m)?'الطلب يتخطى حد الآجل للعميل':'الآجل غير مفعّل للعميل ده';return render()}
  ST.err=/admin_edit_order|schema cache/i.test(m)?'العميل مش متاح دلوقتي — حدّث الصفحة وجرّب تاني.':/out_of_stock/.test(m)?'مخزون غير كافي: '+m.split(':').slice(1).join(':'):/order_locked/.test(m)?'الطلب اتسلّم أو اتلغى ومبقاش ينفع تعديله':/guest_credit/.test(m)?'العميل ده بدون حساب، الآجل غير متاح':/bad_price/.test(m)?'سعر غير صحيح':tr(m);render()})}
var XO={oeopen:function(d){var o=ST.orders.filter(function(x){return x.id===d.id})[0];if(!o)return;var c=o.customer_id?ST.cacc.filter(function(x){return x.id===o.customer_id})[0]:null;var led=c&&c.ledger_id?ST.custs.filter(function(x){return x.id===c.ledger_id})[0]:null;
  X.oe={id:o.id,items:(o.items||[]).map(function(i){return{pid:i.pid,name:i.name,u:i.u,q:i.q,price:i.price}}),pay:o.pay,disc:Number(o.discount)||0,note:o.note||'',pq:'',guest:!o.customer_id,cust:c?{name:c.name||o.name,balance:led?led.balance:0,credit_allowed:c.credit_allowed,credit_limit:c.credit_limit}:null};ST.edit={oe:1};ST.err='';render()},
 closeoe:function(){X.oe=null;ST.edit=null;ST.err='';render()},
 oedel:function(d){if(X.oe.items.length<2){ST.err='لازم يفضل صنف واحد على الأقل';return render()}X.oe.items.splice(+d.k,1);ST.err='';render()},
 oepay:function(d){if(d&&d.v==='credit'){var _e=X.oe||{},_c=_e.cust;var _ok=!!(_c&&_c.credit_allowed&&Number(_c.credit_limit)>0);if(!saleCan66('sales.credit')||_e.guest||!_ok){var _m=(!saleCan66('sales.credit'))?'البيع الآجل غير مسموح لحسابك':(_e.guest?'عميل بدون حساب — الآجل غير متاح':'الآجل غير مفعّل للعميل ده');try{toast(_m)}catch(e){};return}}X.oe.pay=d.v;render()},
 oeadd:function(){var id=+($('#oe_add')||{}).value,p=ST.prods.filter(function(x){return x.id===id})[0];if(!p)return;var ex=X.oe.items.filter(function(i){return i.pid===id&&i.u==='c'})[0];if(ex)ex.q=Number(ex.q)+1;else X.oe.items.push({pid:p.id,name:p.name,u:'c',q:1,price:p.carton_price});render()},
 oesave:function(){var e=X.oe;
 if(Number(e.disc)!==0&&!saleCan66('sales.discount')){ST.err='الإدارة قافلة صلاحية الخصم لحسابك. عدّل الخصم لصفر أو ارجع للإدارة.';return render()}
 if(e.pay==='credit'&&!saleCan66('sales.credit')){ST.err='الإدارة قافلة البيع الآجل لحسابك. اختار كاش أو ارجع للإدارة.';return render()}for(var i=0;i<e.items.length;i++){var it=e.items[i];if(!(Number(it.q)>=1)||Math.floor(it.q)!==Number(it.q)){ST.err='الكمية لازم رقم صحيح 1 أو أكتر';return render()}if(!(Number(it.price)>=0)||it.price===''){ST.err='اكتب سعر صحيح';return render()}}oeSend(false)}};
Object.keys(XO).forEach(function(k){A[k]=XO[k]});
(function(){var old=xchange;xchange=function(el){var c=el.getAttribute('data-ch');if(c&&/^oe/.test(c)&&X.oe){var p=c.split(':'),it=X.oe.items[+p[1]],v=el.value;
 if(p[0]==='oeq'){it.q=v===''?'':Number(v)}else if(p[0]==='oeu'){var pr=ST.prods.filter(function(x){return x.id===it.pid})[0];it.u=v;if(pr&&confirm('تغيير السعر لسعر '+(v==='c'?'الكرتونة':'القطعة')+' من الكتالوج؟'))it.price=v==='c'?pr.carton_price:pr.piece_price}
 else if(p[0]==='oep')it.price=v===''?'':Number(v);else if(p[0]==='oed'){X.oe.disc=Number(v)||0;(function(){try{var s=oeSub();var dc=Math.min(s,Math.max(0,Number(X.oe.disc)||0));var t=Math.max(0,s-dc);var el=document.querySelector('.sheet .total');if(el)el.textContent=n(t)+' ج'}catch(e){}})()}else if(p[0]==='oen')X.oe.note=v;else if(p[0]==='oepq')X.oe.pq=v;
 return render()}return old(el)}})();

/* ===== account statements (customers + suppliers), cash invoices shown as debit + immediate payment ===== */
X.st=null;


function stSheet(){var s=X.st;if(!s)return '';var d=s.loading?null:stBuild(),sup=s.k==='s';
 var body=s.loading?'<div class="empty">جاري التحميل…</div>':(s.err?'<div class="err">'+esc(s.err)+'</div>':
 '<div class="box"><div class="row"><span class="sp mut">الرصيد الحالي '+(sup?'(المستحق للمورد)':'(عليه)')+'</span><b class="total" style="color:'+(d.all>0?'#b91c1c':'#1e2380')+'">'+n(d.all)+' ج</b></div></div><div class="box"><div class="row"><span class="sp mut">رصيد أول المدة</span><b>'+n(d.open)+'</b></div></div>'+
 d.rows.map(function(e){return '<div class="box" style="padding:12px"><div class="row"><div class="sp"><b>'+esc(e.lbl)+'</b>'+(e.cash?' <span style="background:#e1e4f4;color:#7a4b00;border-radius:8px;padding:1px 7px;font-size:11px">كاش</span>':'')+'<div class="mut" style="font-size:12px">'+esc(e.d)+'</div></div><div style="text-align:left"><b style="color:'+(e.eff>0?'#b91c1c':'#1e2380')+'">'+(e.eff>0?'+':'−')+n(Math.abs(e.eff))+'</b><div class="mut" style="font-size:11px">الرصيد '+n(e.bal)+'</div></div></div></div>'}).join('')+(d.rows.length?'':'<div class="empty">مفيش حركات في الفترة دي</div>')+'<div class="box"><div class="row"><span class="sp mut">رصيد آخر المدة</span><b>'+n(d.close)+'</b></div></div>');
 return '<div class="sheet" data-a="closest"><div data-stop="1"><h2 style="margin-top:0">كشف حساب: '+esc(s.name)+'</h2><div class="row" style="gap:8px"><div class="sp"><div class="mut" style="font-size:11px">من</div><input type="date" data-ch="stf:" value="'+(s.from||'')+'"></div><div class="sp"><div class="mut" style="font-size:11px">إلى</div><input type="date" data-ch="stt:" value="'+(s.to||'')+'"></div></div><div style="margin-top:10px">'+body+'</div><div class="row" style="gap:8px;margin-top:10px"><button class="btn am sp" data-a="stprint">🖨️ طباعة</button><button class="btn ghost sp" data-a="closest">إغلاق</button></div></div></div>'}
function stPrintHtml(){var s=X.st,d=stBuild();return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>كشف حساب</title><style>body{font-family:Tahoma,Arial;padding:18px;color:#111}h2{margin:0 0 4px;color:#0a0c26}table{width:100%;border-collapse:collapse;margin-top:12px;font-size:13px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:right}th{background:#0a0c26;color:#fff}.m{color:#666;font-size:12px}tr.t td{font-weight:bold;background:#f4f6fc}</style></head><body><h2>اورفكس Orvix</h2><div>كشف حساب '+(s.k==='s'?'مورد':'عميل')+': <b>'+esc(s.name)+'</b></div><div class="m">الفترة: '+esc(s.from||'من البداية')+' إلى '+esc(s.to||'اليوم')+' • طُبع: '+new Date().toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo'})+'</div><table><tr><th>التاريخ</th><th>البيان</th><th>مدين</th><th>دائن</th><th>الرصيد</th></tr><tr class="t"><td></td><td>رصيد أول المدة</td><td></td><td></td><td>'+n(d.open)+'</td></tr>'+d.rows.map(function(e){return '<tr><td>'+esc(e.d)+'</td><td>'+esc(e.lbl)+(e.cash?' (كاش)':'')+'</td><td>'+(e.eff>0?n(e.eff):'')+'</td><td>'+(e.eff<0?n(-e.eff):'')+'</td><td>'+n(e.bal)+'</td></tr>'}).join('')+'<tr class="t"><td></td><td>رصيد آخر المدة</td><td></td><td></td><td>'+n(d.close)+'</td></tr></table><script>setTimeout(function(){window.print()},300)<\/script></body></html>'}
function stLoad(){var s=X.st,sup=s.k==='s',id=s.id;s.loading=true;s.err='';render();
 var g=function(q){return api('/rest/v1/'+q)};
 return Promise.all([g(sup?'buys?select=*&supplier_id=eq.'+id+'&limit=5000':'sales?select=*&customer_id=eq.'+id+'&limit=5000'),g('payments?select=*&kind=eq.'+(sup?'s':'c')+'&party_id=eq.'+id+'&limit=5000'),g('returns?select=*&kind=eq.'+(sup?'b':'s')+'&party_id=eq.'+id+'&limit=5000')]).then(function(r){s.buys=s.sales=r[0]||[];s.pays=(r[1]||[]).filter(function(x){return !x.cancelled});s.rets=r[2]||[];s.loading=false;render()}).catch(function(e){s.loading=false;s.err=tr(e.message);render()})}
var XS={xstm:function(d){var nm=d.k==='s'?sname(+d.id):cname(+d.id);X.st={k:d.k,id:d.id,name:nm,from:'',to:'',loading:true,sales:[],buys:[],pays:[],rets:[]};ST.edit={st:1};stLoad()},
 closest:function(){X.st=null;ST.edit=null;render()},
 stprint:function(){var w=inlineWindow69();if(w){w.document.write(stPrintHtml());w.document.close()}else toast('المتصفح منع نافذة الطباعة')}};
Object.keys(XS).forEach(function(k){A[k]=XS[k]});
A.cuprint=function(){var w=inlineWindow69();if(w){w.document.write(custListPrintHtml());w.document.close()}else toast('المتصفح منع نافذة الطباعة')};
(function(){var old=xchange;xchange=function(el){var c=el.getAttribute('data-ch');if(c&&X.st&&(c==='stf:'||c==='stt:')){if(c==='stf:')X.st.from=el.value;else X.st.to=el.value;return render()}return old(el)}})();
(function(){var a=vCust;vCust=function(){return a()+stSheet()};var b=vSup;vSup=function(){return b()+stSheet()}})();


/* admin: customer main address from the users sheet */
(function(){var old=A.usave;A.usave=function(d,ev){var e=ST.eu;if(e&&e.role==='customer'&&$('#x_addr')){var ad=val('x_addr');if(ad!==String(e.addr||'').trim()){if(ad.length<5){ST.err='اكتب عنوان صحيح (5 حروف على الأقل)';return render()}return rpc('admin_set_customer_address',{p_id:e.id,p_addr:ad}).then(function(){return old(d,ev)}).catch(function(x){ST.err=/admin_set_customer_address|schema cache/i.test(x.message)?'الشاشة دي مش متاحة دلوقتي — كلّم الدعم.':tr(x.message);render()})}}return old(d,ev)}})();

function custInfo(e){var c=e&&(e.pid?ST.cacc.filter(function(x){return x.id===e.pid})[0]:e.lid?ST.cacc.filter(function(x){return x.ledger_id===e.lid})[0]:null);if(!c)return '';if(!(c.shop||c.gov||c.activity))return locBox(c.id);return locBox(c.id)+'<div class="box" style="padding:10px;margin:0 0 6px"><div class="row"><span class="sp mut">المنشأة</span><b>'+esc(c.shop||'-')+'</b></div><div class="row"><span class="sp mut">النشاط</span><b>'+esc(c.activity||'-')+'</b></div><div class="row"><span class="sp mut">المحافظة / المنطقة</span><b>'+esc((c.gov||'-')+' / '+(c.area||'-'))+'</b></div></div>'}

/* ===== image upload + barcode scan (patch13) ===== */
function upBlock(id,folder,url){return '<div class="upb" data-up-box="'+id+'"><div class="row" style="gap:10px;align-items:center"><div id="'+id+'_pv" style="width:84px;height:84px;border-radius:14px;background:#dfe1f2 center/cover no-repeat;border:1px dashed #c9bfa5;flex:none;'+(url?'background-image:url(\''+esc(url)+'\');border-style:solid':'')+'"></div><div class="sp" style="display:flex;flex-direction:column;gap:6px"><div class="row" style="gap:6px"><label class="btn ghost" style="margin:0;text-align:center;cursor:pointer;flex:1;padding:8px 4px">🖼 المعرض<input type="file" accept="image/*" data-up="'+id+'" data-f="'+folder+'" style="display:none"></label><label class="btn ghost" style="margin:0;text-align:center;cursor:pointer;flex:1;padding:8px 4px">📷 كاميرا<input type="file" accept="image/*" capture="environment" data-up="'+id+'" data-f="'+folder+'" style="display:none"></label></div><button type="button" class="btn ghost" data-a="upclear" data-t="'+id+'" style="padding:6px">حذف الصورة</button></div></div><div class="mut" id="'+id+'_st"></div><input id="'+id+'" dir="ltr" placeholder="أو الصق رابط صورة" value="'+esc(url)+'" style="margin-top:6px"></div>'}
function imgCompress(file,max){return new Promise(function(ok,no){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var w=im.naturalWidth,h=im.naturalHeight,s=Math.min(1,max/Math.max(w,h));var c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(function(b){b?ok(b):no(new Error('compress'))},'image/jpeg',0.82)};im.onerror=function(){URL.revokeObjectURL(u);no(new Error('badimg'))};im.src=u})}
function upSet(id,url){var i=document.getElementById(id);if(i)i.value=url||'';var pv=document.getElementById(id+'_pv');if(pv){pv.style.backgroundImage=url?'url("'+url+'")':'none';pv.style.borderStyle=url?'solid':'dashed'}}
function upStatus(id,t,bad){var s=document.getElementById(id+'_st');if(s){s.textContent=t||'';s.style.color=bad?'#b42318':''}}
function upDiag(id,st,raw){var j={};try{j=JSON.parse(raw)}catch(e){}var msg=String(j.message||j.error||raw||'').slice(0,160),code=String(j.statusCode||st);var tok=(ST.sess&&ST.sess.access_token)||KEY;
 var why=/bucket not found/i.test(msg)||code==='404'?'رفع الصور مش متاح دلوقتي — كلّم الدعم.':/row-level security|violates|unauthorized|not allowed/i.test(msg)||code==='403'?'مش مسموح لك بالعملية دي — كلّم مدير النظام يظبط صلاحياتك.':/jwt|expired|invalid.*token/i.test(msg)||code==='401'?'الجلسة منتهية. سجّل خروج وادخل تاني.':/too large|payload|size|413/i.test(msg+code)?'حجم الصورة أكبر من الحد المسموح (3 ميجا).':/mime|type/i.test(msg)?'نوع الملف غير مسموح (مسموح JPG وPNG وWEBP).':'سبب غير معروف.';
 fetch(SB+'/storage/v1/bucket/media',{headers:{apikey:KEY,Authorization:'Bearer '+tok}}).then(function(r){return r.text().then(function(t){return {s:r.status,t:t}})}).then(function(b){var ex=b.s===200?'الـ bucket موجود':'الـ bucket مش موجود أو مش متاح ('+b.s+')';upStatus(id,'تعذر رفع الصورة، جرّب تاني',1)}).catch(function(){upStatus(id,'تعذر رفع الصورة، جرّب تاني',1)})}
function doUpload(inp){var f=inp.files&&inp.files[0],id=inp.getAttribute('data-up'),folder=inp.getAttribute('data-f');if(!f)return;inp.value='';
 if(!/^image\//.test(f.type)){return upStatus(id,'اختار ملف صورة',1)}
 upStatus(id,'جاري تجهيز الصورة...');
 imgCompress(f,1000).then(function(b){upStatus(id,'جاري الرفع...');var path=folder+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.jpg';
  var tok=(ST.sess&&ST.sess.access_token)||KEY;
  return fetch(SB+'/storage/v1/object/media/'+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+tok,'Content-Type':'image/jpeg','x-upsert':'false','cache-control':'max-age=31536000'},body:b}).then(function(r){if(!r.ok)return r.text().then(function(t){upDiag(id,r.status,t)});upSet(id,SB+'/storage/v1/object/public/media/'+path);upStatus(id,'تم رفع الصورة ('+Math.round(b.size/1024)+' ك.ب). اضغط حفظ.')})
 }).catch(function(e){upStatus(id,'تعذر رفع الصورة: '+String((e&&e.message)||e).slice(0,120),1)})}
document.addEventListener('change',function(ev){var t=ev.target;if(t&&t.getAttribute&&t.getAttribute('data-up'))doUpload(t)});
A.upclear=function(d){upSet(d.t,'');upStatus(d.t,'اتحذفت الصورة. اضغط حفظ.')};
function scanDo(code,t){if(t==='invqr'){try{if(window.__INVQR)return window.__INVQR(code)}catch(e){}return}
 if(t==='pq'){ST.q=code;render();return}
 if(t==='cnq'){X.cnq=code;render();return}
 if(t==='e_bc'){var i=document.getElementById('e_bc');if(i)i.value=code;bcLookup(code);return}
 if(t.indexOf('is:')===0){var kind=t.slice(3),m=ST.prods.filter(function(p){return p.barcode&&String(p.barcode)===code});
  if(m.length===1){A.xadd({k:kind,id:String(m[0].id)});toast('تمت إضافة: '+m[0].name)}
  else{X.isq=code;render();toast(m.length?'أكتر من صنف بنفس الباركود':'مفيش صنف بالباركود ده')}}}
A.scan=function(d){window.MKScan.open(function(code){scanDo(code,d.t)})};
var BCSUG=null;
var BCCATS=[["مشروبات","beverage|juice|drink|cola|soda|water|عصير"],["ألبان","milk|yogurt|yoghurt|dairy|لبن|زبادي"],["أجبان","cheese|جبن"],["بسكويت","biscuit|cookie|wafer"],["سناكس","chips|snack|crisps"],["شوكولاتة","chocolate|candy|sweet"],["منظفات","detergent|soap|cleaning"],["زيوت","oil"],["مكرونة","pasta|macaroni|noodle"],["أرز","rice"],["سكر","sugar"],["شاي","tea"],["قهوة","coffee"],["معلبات","canned"],["مجمدات","frozen"]];
function bcNorm(t){return String(t||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[٠-٩]/g,function(c){return '٠١٢٣٤٥٦٧٨٩'.indexOf(c)}).replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim()}
function bcSize(t){var m=bcNorm(t).match(/(\d+(?:[.,]\d+)?)\s*(kg|كجم|كغ|جم|جرام|g|ml|مل|لتر|litre|liter|l)(?=\s|$|\d)/i);if(!m)return null;var v=Number(m[1].replace(',','.')),u=m[2];return{n:v*(/^(kg|كجم|كغ|l|لتر|litre|liter)$/.test(u)?1000:1),u:/^(ml|مل|l|لتر|litre|liter)$/.test(u)?'ml':'g'}}
function bcMedian(a){a=a.filter(function(v){return Number.isFinite(v)&&v>0}).sort(function(a,b){return a-b});if(!a.length)return null;var n=a.length;return n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2}
function bcPrepare(p,src,code){
 var name=p.product_name_ar||p.product_name||'',brands=String(p.brands||'').split(',').map(function(x){return x.trim()}).filter(Boolean),qty=String(p.quantity||'').trim(),text=[p.categories,name].join(' '),norm=bcNorm(text),brand=brands.filter(function(x){return /[\u0600-\u06ff]/.test(x)})[0]||brands[0]||'';
 if(brand&&bcNorm(name).indexOf(bcNorm(brand))<0)name=brand+' '+name;if(qty&&bcNorm(name).indexOf(bcNorm(qty))<0)name+=' '+qty;
 var category='',proposed='',all=ST.prods||[],catCounts={},brandRows=all.filter(function(x){return brands.some(function(b){return b.length>2&&bcNorm(x.name).indexOf(bcNorm(b))>=0})});
 brandRows.forEach(function(x){if(x.cat)catCounts[x.cat]=(catCounts[x.cat]||0)+1});
 var tags=BCCATS.filter(function(c){return new RegExp(c[1],'i').test(text)});
 var existing=Array.from(new Set(all.map(function(x){return x.cat}).filter(Boolean)));
 if(tags.length){category=existing.filter(function(c){return tags.some(function(t){return bcNorm(c)===bcNorm(t[0])})})[0]||'';proposed=tags[0][0]}
 if(!category&&brandRows.length){category=Object.keys(catCounts).sort(function(a,b){return catCounts[b]-catCounts[a]})[0]||''}
 if(!category)category=existing.filter(function(c){return bcNorm(text).indexOf(bcNorm(c))>=0})[0]||'';
 if(!category)category=proposed||'عام';var isNew=existing.indexOf(category)<0;
 var size=bcSize(qty)||bcSize(name),pool=all.filter(function(x){return bcNorm(x.cat)===bcNorm(category)}),basis='نفس القسم';
 var sameBrand=pool.filter(function(x){return brands.some(function(b){return b.length>2&&bcNorm(x.name).indexOf(bcNorm(b))>=0})});if(sameBrand.length){pool=sameBrand;basis='نفس الماركة والقسم'}
 if(size){var sameSize=pool.filter(function(x){var z=bcSize(x.name);return z&&z.u===size.u&&Math.abs(z.n-size.n)/size.n<=0.25});if(sameSize.length){pool=sameSize;basis+=' وحجم قريب (±25٪)'}}
 var values={},labels={piece_price:'سعر القطعة',carton_price:'سعر الكرتونة',per:'قطع في الكرتونة',cost:'تكلفة القطعة'};
 ['piece_price','carton_price','per','cost'].forEach(function(k){var v=bcMedian(pool.map(function(x){return Number(x[k])}));if(v!==null)values[k]=k==='per'?Math.max(1,Math.round(v)):Math.round(v*100)/100});
 var ingredients=p.ingredients_text_ar||p.ingredients_text||'',desc=[brand,p.product_name_ar||p.product_name||'',qty].filter(Boolean).join(' • ');if(p.categories)desc+='\nالنوع حسب المصدر: '+p.categories;if(ingredients)desc+='\nالمكونات حسب المصدر: '+ingredients;
 return{state:'found',code:code,name:name,cat:category,isNew:isNew,img:p.image_front_url||p.image_url||'',description:desc,src:src,values:values,labels:labels,basis:basis,count:pool.length,sizeKnown:!!size,examples:pool.slice(0,3).map(function(x){return x.name})};
}
function bcMark(id,label){var e=document.getElementById(id);if(!e)return;e.style.backgroundColor='#e9ebf7';e.style.borderColor='#f59e0b';var old=document.getElementById(id+'_bc_note');if(old)old.remove();var n=document.createElement('div');n.id=id+'_bc_note';n.style.cssText='font-size:11px;color:#92400e;margin:4px 0 6px';n.textContent=label;e.insertAdjacentElement('afterend',n)}
function bcBox(){var b=document.getElementById('bcsug');if(!b)return;var c=BCSUG;if(!c){b.innerHTML='';return}
 if(c.state==='loading'||c.state==='error'||c.state==='miss'){b.innerHTML='<div class="mut" style="font-size:12px;margin:6px">'+(c.state==='loading'?'بيدوّر على بيانات الباركود…':c.state==='error'?'البحث على الإنترنت مش متاح دلوقتي. جرّب بعد شوية.':'الباركود مش موجود في القواعد المجانية. كمّل يدويًا.')+'</div>';return}
 var estimates=Object.keys(c.values).map(function(k){return c.labels[k]+': '+c.values[k]}).join(' • ');
 b.innerHTML='<div class="box" style="padding:10px;margin:6px 0;border:1px solid #f59e0b;background:#edeef8;font-size:12px"><b>'+esc(c.name)+'</b><div>من الإنترنت - راجعه: الاسم والوصف'+(c.img?' والصورة':'')+' • '+esc(c.src)+'</div><div>القسم المقترح: '+esc(c.cat)+(c.isNew?' (قسم جديد)':'')+'</div><div style="margin-top:6px"><b>تقدير من أصنافك - راجعه</b>: '+esc(estimates||'مفيش أصناف مناسبة للتقدير')+'</div><div class="mut">'+esc(c.basis)+' • '+c.count+' صنف'+(!c.sizeKnown?' • الوزن من المصدر بدون وحدة واضحة، مش مستخدم في مطابقة الحجم':'')+'</div>'+(!('cost' in c.values)?'<div>التكلفة غير متاحة، راجعها يدويًا.</div>':'')+'<div>الأسعار والتكلفة والعدد تقديرات مستقلة، مش تسعيرة من الإنترنت ولا عبوة مضمونة. راجعهم مع بعض. مفيش حفظ غير بزر حفظ.</div>'+(c.state==='found'?'<button type="button" class="btn ghost" style="margin-top:7px" data-a="bcfill">تعبئة الكل للمراجعة</button><button type="button" class="pill" data-a="bcskip">تجاهل</button>':'<b>اتعبّت للمراجعة، لسه متحفظتش.</b>')+'</div>'}
function bcLookup(code){code=String(code||'').trim();if(!/^\d{8,14}$/.test(code)){BCSUG=null;bcBox();return}if(!(ST.role==='admin'&&ST.edit&&!ST.edit.id))return;var owner=ST.edit;BCSUG={state:'loading',code:code};bcBox();
 var F='fields=status,product_name,product_name_ar,brands,quantity,categories,ingredients_text,ingredients_text_ar,image_front_url,image_url';
 function get(url){var ac=new AbortController(),t=setTimeout(function(){ac.abort()},12000);return fetch(url,{signal:ac.signal}).then(function(r){clearTimeout(t);if(r.status===429)throw Error('rate');return r.json()},function(e){clearTimeout(t);throw e})}
 function current(){return ST.edit===owner&&BCSUG&&BCSUG.code===code}
 function found(j,src){if(!j||j.status!==1||!(j.product.product_name_ar||j.product.product_name))return false;if(current()){BCSUG=bcPrepare(j.product,src,code);bcBox()}return true}
 get('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?'+F).then(function(j){if(found(j,'Open Food Facts'))return;return get('https://world.openproductsfacts.org/api/v2/product/'+code+'.json?'+F).then(function(j){if(found(j,'Open Products Facts'))return;if(current()){BCSUG={state:'miss'};bcBox()}})}).catch(function(){if(current()){BCSUG={state:'error'};bcBox()}})}
A.bcfill=function(){var c=BCSUG;if(!c||c.state!=='found'||ST.role!=='admin'||!ST.edit||ST.edit.id)return;
 function fill(id,key,v,note){var e=document.getElementById(id);if(e){e.value=v;bcMark(id,note);ST.edit[key]=v}}
 fill('e_name','name',c.name,'من الإنترنت - راجعه');fill('e_desc','description',c.description,'من الإنترنت - راجعه');
 var sel=document.getElementById('e_cat_sel'),ci=document.getElementById('e_cat');if(sel){if(!c.isNew&&!Array.from(sel.options).some(function(o){return o.value===c.cat})){var op=document.createElement('option');op.value=c.cat;op.textContent=c.cat;sel.appendChild(op)}sel.value=c.isNew?'__new':c.cat;bcMark('e_cat_sel','اختيار مقترح من بيانات الإنترنت - راجعه')}if(ci){ci.style.display=c.isNew?'':'none';ci.value=c.cat;if(c.isNew)bcMark('e_cat','قسم جديد مقترح - راجعه')}ST.edit.cat=c.cat;ST.edit._catsel=c.isNew?'__new':'';
 var ids={piece_price:'e_pp',carton_price:'e_cp',per:'e_per',cost:'e_cost'};Object.keys(c.values).forEach(function(k){fill(ids[k],k,c.values[k],'تقدير من أصنافك - راجعه')});
 if(c.img&&/^https:\/\//.test(c.img)){fill('e_img','image_url',c.img,'من الإنترنت - راجعه');var pv=document.getElementById('e_img_pv');if(pv){pv.style.backgroundImage='url('+JSON.stringify(c.img)+')';pv.style.borderStyle='solid'}}
 c.state='filled';bcBox();toast('اتعبّت بيانات الإنترنت والتقديرات للمراجعة، لسه متحفظتش')};
A.bcskip=function(){BCSUG=null;bcBox()};

/* ===== ext15: rep app v2 ===== */
var RP={sub:'cur',off:0,oid:null,geo:{},sheet:null,why:'',note:'',loaded:false};
var RIC={ph:'<path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/>',
 wa:'<path d="M4 4h16v12H8l-4 4z"/><path d="M8 8h8M8 12h5" stroke="#fff" stroke-width="1.6" fill="none"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zm0 2.2 6 2v9.6l-6-2z"/>',
 nav:'<path d="M21 3 3 10.5l7 2.5 2.5 7z"/>',
 ok:'<path d="M9.5 16.2 5.3 12l-1.4 1.4 5.6 5.6L20.6 7.9 19.2 6.5z"/>',
 bike:'<path d="M5 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 8h5l3 6h-2.5l-2-4H8z"/>',
 wal:'<path d="M3 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0-2 14-1v3H3zm14 9a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/>',
 clk:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm1 5v4.6l3.2 1.9-.8 1.3L11 13.4V8z"/>',
 gear:'<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.5 4.8-1.8 1 .2 2.1-2 .9-1.4-1.5-2 .6-1-1.9h-2l-1 1.9-2-.6-1.4 1.5-2-.9.2-2.1-1.8-1 .3-2.1-1.7-1.3 1-1.8 2 .6 1.3-1.7-.5-2.1 2-.9 1.6 1.3 2-.5.9-1.9h2l.9 1.9 2 .5 1.6-1.3 2 .9-.5 2.1 1.3 1.7 2-.6 1 1.8-1.7 1.3z"/>',
 rec:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zm3 5h6v1.6H9zm0 4h6v1.6H9z"/>',
 back:'<path d="m9 5 7 7-7 7-1.4-1.4L13.2 12 7.6 6.4z"/>',
 pin:'<path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
 warn:'<path d="M12 3 1.5 21h21zm-1 7h2v5h-2zm0 6.5h2v2h-2z"/>',
 box:'<path d="M3 7l9-4 9 4v10l-9 4-9-4zm9 2.2L6 6.6M12 9v11"/>',
 out:'<path d="M10 4H5v16h5v-2H7V6h3zm5.5 3.5L14 9l2 2H9v2h7l-2 2 1.5 1.5L20 12z"/>',
 usr:'<path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"/>',
 cp:'<path d="M8 3h11v13h-2V5H8zM5 7h10v14H5z"/>'};
function ic(k,s,c){return '<svg viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="'+(c||'currentColor')+'" aria-hidden="true">'+(RIC[k]||'')+'</svg>'}
function rNorm(p){p=String(p||'').replace(/[^\d+]/g,'');if(p.indexOf('+')===0)return p.slice(1);if(p.indexOf('00')===0)return p.slice(2);if(/^0\d{10}$/.test(p))return '2'+p;return p}
function rMap(o,go){var g=RP.geo[o.id];if(g&&g.lat!=null&&g.lng!=null)return go?'https://www.google.com/maps/dir/?api=1&destination='+g.lat+','+g.lng+'&travelmode=driving':'https://www.google.com/maps/search/?api=1&query='+g.lat+','+g.lng;var q=encodeURIComponent(String(o.addr||''));return go?'https://www.google.com/maps/dir/?api=1&destination='+q:'https://www.google.com/maps/search/?api=1&query='+q}
function rArea(o){var a=String(o.addr||'').split(' - ');return (a.length>=3?a[1]:(a[0]||'').slice(0,26))||'-'}
function rAddr(o){var a=String(o.addr||'').split(' - ');return a.length>=3?a.slice(2).join(' - '):(o.addr||'')}
function rCash(o){return o.pay==='credit'?0:Number(o.total)||0}
function rDay(d){var x=new Date(d);return x.getFullYear()+'-'+(x.getMonth()+1)+'-'+x.getDate()}
function rAgo(o){var h=(o.history||[]).filter(function(x){return x.st==='assigned'})[0];var t=new Date(h?h.ts:o.created_at).getTime(),m=Math.max(1,Math.round((Date.now()-t)/60000));return m<60?'من '+n(m)+' دقيقة':m<1440?'من '+n(Math.round(m/60))+' ساعات':'من '+n(Math.round(m/1440))+' يوم'}
function rTime(d){return new Date(d).toLocaleTimeString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',hour:'numeric',minute:'2-digit'})}
function rCur(){return ST.orders.filter(function(o){return o.status==='assigned'})}
function rDone(){return ST.orders.filter(function(o){return o.status==='delivered'})}
function rFirst(){return String((ST.prof&&ST.prof.name)||'').split(' ')[0]||'يا بطل'}
function rHead(){var h=new Date().getHours();var av=ST.prof&&ST.prof.available!==false;
 return '<div class="rtop"><div class="rlogo">'+(typeof logo==='function'?logo():'')+'</div><div class="rbrand"><b>اورفكس Orvix</b><small>لوحة المندوب</small></div><button type="button" class="rhp" data-a="xhelp">؟ مساعدة</button></div>'}
function rNav(){var c=rCur().length;var t=[['ord','الطلبات','rec'],['day','حساب اليوم','wal'],['set','الإعدادات','gear']];
 return '<div class="rnav">'+t.map(function(x){return '<button class="'+(ST.tab===x[0]?'on':'')+'" data-a="rtab" data-v="'+x[0]+'">'+(x[0]==='ord'&&c?'<i class="rbd">'+n(c)+'</i>':'')+ic(x[2],24)+'<span>'+x[1]+'</span></button>'}).join('')+'</div>'}
function repShell(body){var o=RP.oid&&ST.orders.filter(function(x){return x.id===RP.oid})[0];if(o&&ST.tab==='ord')return rDetail(o)+rSheet();return '<div class="rep2">'+rHead()+body+'</div>'+rNav()+rSheet()+hpSheet()}
function rActs(o){return '<div class="racts"><a class="rb" href="tel:'+esc(o.phone)+'" aria-label="اتصال">'+ic('ph',22)+'</a><a class="rb g" target="_blank" rel="noopener" href="https://wa.me/'+rNorm(o.phone)+'" aria-label="واتساب">'+ic('wa',22)+'</a><a class="rb" target="_blank" rel="noopener" href="'+rMap(o,1)+'" aria-label="توجيه">'+ic('nav',22)+'</a></div>'}
function rCard(o,prev){var np=(o.items||[]).length;var amt=prev?n(o.total):n(rCash(o));
 return '<div class="rcard '+(prev?'done':'')+'"><div class="rc1" data-a="ropen" data-id="'+o.id+'"><div class="rci">'+ic(prev?'ok':'bike',26)+'</div><div class="rct"><b>'+esc(rArea(o))+'</b><div class="mut rs">'+esc(rAddr(o))+'</div><div class="mut rs">'+ic('usr',13)+' '+esc(o.name)+' · '+n(np)+' منتج</div></div><div class="rca"><b>'+amt+' ج.م</b><small>'+(prev?(o.pay==='credit'?'آجل':'اللي حصّلته'):(o.pay==='credit'?'آجل (بدون تحصيل)':'المطلوب تحصيله'))+'</small></div></div>'+
 '<div class="rchips">'+(prev?'<span class="chp ok">اتسلّم</span>':'<span class="chp bl">في الطريق</span>')+'<span class="chp gr"># '+esc(o.invoice_no||o.id)+'</span>'+(o.problem&&!prev?'<span class="chp rd">'+ic('warn',13)+' مشكلة مبلغ عنها</span>':'')+'<span class="chp '+(prev?'ok':'gr')+'">'+(prev?rTime(o.updated_at)+' · '+new Date(o.updated_at).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',day:'numeric',month:'short'}):ic('clk',13)+' '+rAgo(o))+'</span></div>'+
 (prev?'':'<div class="rfoot">'+rActs(o)+'<button class="ropen" data-a="ropen" data-id="'+o.id+'">افتح الطلب '+ic('back',16)+'</button></div>')+'</div>'}
function vRepHome(){var cur=rCur(),dn=rDone();var av=!ST.prof||ST.prof.available!==false;var hr=new Date().getHours();
 var tot=cur.reduce(function(t,o){return t+rCash(o)},0);
 var hero='<div class="rhero"><div class="rg"><div><small>'+(hr<12?'صباح الخير':'مساء الخير')+' يا '+esc(rFirst())+'</small><b>'+(av?'متاح':'مش متاح')+'</b></div><button class="rtg '+(av?'on':'')+'" data-a="ravail" aria-label="التوفر"><i></i></button></div><div class="rst"><div><small>'+ic('bike',16)+' طلبات معاك</small><b>'+n(cur.length)+'</b></div><div><small>'+ic('wal',16)+' هتحصّلهم</small><b>'+n(tot)+' ج.م</b></div></div></div>';
 var tabs='<div class="rtabs"><button class="'+(RP.sub==='cur'?'on':'')+'" data-a="rsub" data-v="cur">'+ic('bike',18)+' الحالية <i>'+n(cur.length)+'</i></button><button class="'+(RP.sub==='prev'?'on':'')+'" data-a="rsub" data-v="prev">'+ic('clk',18)+' السابقة</button></div>';
 var l=RP.sub==='cur'?cur:dn.slice(0,60);
 var body=l.length?l.map(function(o){return rCard(o,RP.sub==='prev')}).join(''):'<div class="rempty">'+ic('box',44)+'<b>'+(RP.sub==='cur'?'مفيش طلبات معاك دلوقتي':'لسه ماسلمتش طلبات')+'</b><small>'+(RP.sub==='cur'?'أول ما الإدارة تعيّنلك طلب هيظهر هنا':'')+'</small></div>';
 return hero+tabs+(ST.err?'<div class="err" style="margin:10px 14px">'+esc(ST.err)+'</div>':'')+body}
function rSteps(o){var d=o.status==='delivered';return '<div class="rsteps"><div class="rs1 rk"><i>'+ic('ok',20)+'</i><span>استلام من المحل</span></div><u class="rk"></u><div class="rs1 '+(d?'rk':'cur')+'"><i>'+ic(d?'ok':'bike',20)+'</i><span>في الطريق للزبون</span></div><u class="'+(d?'rk':'')+'"></u><div class="rs1 '+(d?'rk':'')+'"><i>'+ic(d?'ok':'pin',20)+'</i><span>اتسلّم للزبون</span></div></div>'}
function rDetail(o){var g=RP.geo[o.id];var asg=(o.history||[]).filter(function(x){return x.st==='assigned'})[0];var as=o.status==='assigned'||o.status==='in_transit';
 var items=(o.items||[]).map(function(i){return '<div class="rit"><span>'+esc(i.name)+' × '+n(i.q)+' '+(window.__UL(i.u))+'</span><b>'+n(i.price*i.q)+'</b></div>'}).join('');
 return '<div class="rep2 det"><div class="rbar"><button class="rbk" data-a="rback" aria-label="رجوع">'+ic('back',22)+'</button><b>طلب '+esc(o.invoice_no||o.id)+'</b></div>'+
 '<div class="rhero amt"><small>'+ic('wal',16)+' '+(o.status==='delivered'?'اللي اتحصّل':'المطلوب تحصيله')+'</small><b>'+n(o.status==='delivered'?o.total:rCash(o))+' ج.م</b><div class="rchips"><span class="chp bl">'+(as?'في الطريق':o.status==='delivered'?'اتسلّم':'تم')+'</span><span class="chp gl">'+(o.pay==='credit'?'آجل (بدون تحصيل)':'تحصيل عند التسليم')+'</span></div></div>'+
 '<div class="rsec">'+rSteps(o)+(asg?'<div class="mut rs" style="margin-top:8px">'+ic('clk',14)+' اتسند لك: '+new Date(asg.ts).toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',weekday:'long'})+' '+rTime(asg.ts)+'</div>':'')+'</div>'+
 (o.problem?'<div class="rsec rprob">'+ic('warn',18)+' <div><b>أبلغت الإدارة بمشكلة</b><div class="mut rs">'+esc(o.problem)+'</div></div></div>':'')+
 '<div class="rsec"><div class="rcu"><div class="rav">'+esc(String(o.name||'؟').charAt(0))+'</div><div class="sp"><small class="mut">الزبون</small><b>'+esc(o.name)+'</b><div dir="ltr" class="mut" style="text-align:right">'+esc(o.phone)+'</div></div><button class="rcp" data-a="rcopy" data-t="'+esc(o.phone)+'" aria-label="نسخ">'+ic('cp',20)+'</button></div>'+
 '<div class="rtri"><a class="rt" href="tel:'+esc(o.phone)+'">'+ic('ph',22)+'<span>اتصال</span></a><a class="rt g" target="_blank" rel="noopener" href="https://wa.me/'+rNorm(o.phone)+'">'+ic('wa',22)+'<span>واتساب</span></a><a class="rt" target="_blank" rel="noopener" href="'+rMap(o,0)+'">'+ic('map',22)+'<span>الخريطة</span></a></div></div>'+
 '<div class="rsec rad"><div class="rai">'+ic('pin',22)+'</div><div class="sp"><small class="mut">العنوان</small><b>'+esc(rAddr(o)||rArea(o))+'</b><div class="mut rs">'+esc(rArea(o))+(g&&g.lat!=null?' · 📍 موقع محدد على الخريطة':(g?' · العميل ما حددش موقع على الخريطة':''))+'</div></div><a class="rnv" target="_blank" rel="noopener" href="'+rMap(o,1)+'" aria-label="ابدأ التوجيه">'+ic('nav',24)+'</a></div>'+
 (g&&g.shop?'<div class="rsec"><small class="mut">المحل</small><b>'+esc(g.shop)+'</b>'+(g.activity?'<span class="mut"> · '+esc(g.activity)+'</span>':'')+'</div>':'')+
 '<div class="rsec"><small class="mut">الأصناف ('+n((o.items||[]).length)+')</small>'+items+'<div class="rit tot"><span>الإجمالي</span><b>'+n(o.total)+' ج.م</b></div></div>'+
 (as?'<div class="rbot"><div class="rsl" id="rsl"><span class="rslt">اسحب لو سلّمت الطلب</span><div class="rsk" id="rsk" data-id="'+o.id+'">'+ic('ok',26)+'</div></div><button class="rpb" data-a="rprob" data-id="'+o.id+'">'+ic('warn',16)+' مشكلة في التوصيل</button></div>':'')+'</div>'}
function rSheet(){if(RP.sheet!=='prob')return '';var W=['العميل مش بيرد','العميل مش موجود','رقم أو عنوان غلط','العميل رفض الاستلام','العميل عايز يأجل','مشكلة تانية'];
 return '<div class="sheet" data-a="rclose"><div data-stop="1"><h3 style="margin:0 0 10px">إيه المشكلة؟</h3>'+W.map(function(w){return '<button class="rwhy '+(RP.why===w?'on':'')+'" data-a="rwhy" data-v="'+w+'">'+w+'</button>'}).join('')+'<textarea id="r_note" rows="2" placeholder="ملاحظة للإدارة (اختياري)">'+esc(RP.note)+'</textarea>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'<button class="btn" data-a="rsend" data-id="'+RP.pid+'">إبلاغ الإدارة</button></div></div>'}
function vRepDay(){var d=new Date();d.setDate(d.getDate()-RP.off);var key=rDay(d);var l=rDone().filter(function(o){return rDay(o.updated_at)===key});
 var tot=l.reduce(function(t,o){return t+rCash(o)},0);var lab=RP.off===0?'النهارده':RP.off===1?'امبارح':d.toLocaleDateString('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',weekday:'long',day:'numeric',month:'numeric'});
 return '<div class="rdn"><button data-a="rdoff" data-v="1" aria-label="اليوم السابق">'+ic('back',18)+'</button><div><small>حساب اليوم</small><b>'+lab+'</b></div><button data-a="rdoff" data-v="-1" '+(RP.off===0?'disabled':'')+' style="transform:scaleX(-1)" aria-label="اليوم التالي">'+ic('back',18)+'</button></div>'+
 '<div class="rhero"><div class="rg"><div><small>فلوس حصّلتها</small><b style="font-size:34px">'+n(tot)+' ج.م</b></div></div><div class="rst"><div><small>طلبات اتسلّمت</small><b>'+n(l.length)+'</b></div><div><small>متوسط الطلب</small><b>'+n(l.length?Math.round(l.reduce(function(t,o){return t+Number(o.total)},0)/l.length*100)/100:0)+' ج.م</b></div></div></div>'+
 '<div class="rlist">'+(l.length?l.map(function(o){return '<div class="rrow" data-a="ropen" data-id="'+o.id+'" data-from="day"><i>'+ic('ok',18)+'</i><div class="sp"><b>'+esc(o.invoice_no||o.id)+'</b><small class="mut">'+rTime(o.updated_at)+' · '+esc(o.name)+'</small></div><div style="text-align:left"><b>'+n(o.total)+' ج.م</b>'+(o.pay==='credit'?'<small class="mut" style="display:block">آجل</small>':'')+'</div></div>'}).join(''):'<div class="rempty"><small>مفيش طلبات اتسلّمت في اليوم ده</small></div>')+'</div>'}
function vRepSet(){var av=!ST.prof||ST.prof.available!==false;var s=ST.rset||{};
 return '<h2 class="rh2">الإعدادات</h2><div class="rhero prof"><div class="rav big">'+esc(String((ST.prof&&ST.prof.name)||'؟').charAt(0))+'</div><div><small>اسم المندوب</small><b>'+esc((ST.prof&&ST.prof.name)||'')+'</b><div dir="ltr" style="text-align:right;opacity:.8">'+esc((ST.prof&&ST.prof.phone)||'')+'</div></div></div>'+
 '<div class="rsec rav2"><div class="rai '+(av?'gr':'')+'">'+ic('bike',22)+'</div><div class="sp"><b style="color:'+(av?'#1e2380':'#b42318')+'">'+(av?'متاح':'مش متاح')+'</b><div class="mut rs">'+(av?'الإدارة شايفاك متاح لتوصيل الطلبات':'الإدارة شايفاك مش متاح')+'</div></div><button class="rtg '+(av?'on':'')+'" data-a="ravail" aria-label="التوفر"><i></i></button></div>'+
 (s.phone||s.wa?'<small class="rlbl">رقم المحل</small><div class="rsec rad"><div class="rai">'+ic('ph',22)+'</div><div class="sp"><b dir="ltr" style="text-align:right;display:block">'+esc(s.phone||s.wa)+'</b></div><a class="rnv" href="tel:'+esc(s.phone||s.wa)+'" aria-label="اتصال">'+ic('ph',22)+'</a></div>':'')+
 '<button class="rlogout" data-a="logout">'+ic('out',20)+' تسجيل خروج</button>'}
function rStart(){if(RP.loaded)return;RP.loaded=true;api('/rest/v1/settings_public?select=*',{anon:true}).then(function(r){ST.rset=r&&r[0]||{};render()}).catch(function(){})}
function rGeo(id){if(RP.geo[id]!==undefined)return;RP.geo[id]=null;rpc('rep_order_geo',{p_id:id}).then(function(g){RP.geo[id]=g||{lat:null,lng:null};render()}).catch(function(){RP.geo[id]={lat:null,lng:null,err:1}})}
A.rtab=function(d){ST.tab=d.v;RP.oid=null;render()};
A.rsub=function(d){RP.sub=d.v;render()};
A.ropen=function(d){RP.oid=d.id;ST.tab='ord';rGeo(d.id);render();window.scrollTo(0,0)};
A.rback=function(){RP.oid=null;render()};
A.rdoff=function(d){RP.off=Math.max(0,RP.off+Number(d.v));render()};
A.rcopy=function(d){try{navigator.clipboard.writeText(d.t);toast('تم نسخ الرقم')}catch(e){toast('انسخ الرقم يدويًا')}};
A.ravail=function(){var on=!(ST.prof&&ST.prof.available!==false);if(ST.prof)ST.prof.available=on;render();rpc('rep_set_available',{p_on:on}).catch(function(e){if(ST.prof)ST.prof.available=!on;ST.err=/function|schema|patch/i.test(e.message||'')?'الحفط مش متاح دلوقتي — جرّب تاني.':tr(e.message);render();toast(ST.err)})};
A.rprob=function(d){RP.sheet='prob';RP.pid=d.id;RP.why='';RP.note='';ST.err='';ST.edit=true;render()};
A.rclose=function(d,ev){if(ev&&ev.target&&ev.target.getAttribute('data-a')==='rclose'){RP.sheet=null;ST.edit=null;render()}};
A.rwhy=function(d){RP.note=val('r_note');RP.why=d.v;render()};
A.rsend=function(d){var t=RP.why;if(!t){ST.err='اختار المشكلة';return render()}var note=val('r_note');RP.note=note;rpc('rep_report_problem',{p_id:d.id,p_note:t+(note?' - '+note:'')}).then(function(){RP.sheet=null;ST.edit=null;ST.err='';return done('تم إبلاغ الإدارة')}).catch(function(e){ST.err=/function|schema/i.test(e.message||'')?'الحفط مش متاح دلوقتي — جرّب تاني.':tr(e.message);render()})};
function rSlide(){var k=document.getElementById('rsk'),tr=document.getElementById('rsl');if(!k||!tr||k.__b)return;k.__b=1;var x0=0,dx=0,mx=0,on=false;
 k.addEventListener('pointerdown',function(e){on=true;x0=e.clientX;dx=0;mx=tr.clientWidth-k.offsetWidth-8;ST.edit=true;k.style.transition='none';try{k.setPointerCapture(e.pointerId)}catch(x){}});
 k.addEventListener('pointermove',function(e){if(!on)return;dx=Math.max(0,Math.min(mx,x0-e.clientX));k.style.transform='translateX('+(-dx)+'px)';var t=tr.querySelector('.rslt');if(t)t.style.opacity=String(1-dx/mx)});
 var end=function(){if(!on)return;on=false;if(dx>=mx*0.85){k.style.transform='translateX('+(-mx)+'px)';var id=k.getAttribute('data-id');tr.classList.add('ok');rpc('rep_set_status',{p_id:id,p_status:'delivered'}).then(function(){ST.edit=null;RP.oid=null;return done('تم تسليم الطلب')}).catch(function(e){ST.edit=null;fail(e)})}else{k.style.transition='transform .2s';k.style.transform='';var t=tr.querySelector('.rslt');if(t)t.style.opacity='1';ST.edit=null}};
 k.addEventListener('pointerup',end);k.addEventListener('pointercancel',end)}
(function(){var ro=new MutationObserver(function(){rSlide()});var app=document.querySelector('.app');if(app)ro.observe(app,{childList:true,subtree:true});setInterval(function(){if(MODE==='rep'&&ST.role==='rep')rStart()},1500)})();
(function(){var a=vOrd;vOrd=function(){if(ST.role==='rep')return vRepHome();return a()}})();
function vRepAny(){return ST.tab==='day'?vRepDay():ST.tab==='set'?vRepSet():vRepHome()}

/* ===== MKHelp: searchable FAQ (shared by customer/admin/rep builds). Uses A, esc, api, render, toast from the host app ===== */
var HP={q:'',open:null,rows:null,tried:false,DEF:[{"aud": "customer", "q": "إزاي أعمل حساب جديد؟", "steps": "افتح التطبيق واضغط على أيقونة الحساب أو «تسجيل الدخول».\nاختار تبويب «حساب جديد».\nاكتب اسمك واسم المحل، واختار المحافظة ثم المنطقة.\nاكتب العنوان بالتفصيل (الشارع وعلامة مميزة). العنوان مطلوب.\nاختار نشاط المحل (سوبر ماركت، بقالة، مطعم...).\nاختياري: اضغط «حدد موقع المحل على الخريطة» وحرّك الخريطة لحد ما الدبوس يبقى على محلك، وبعدين «تأكيد الموقع».\nاكتب رقم موبايلك وكلمة سر 6 أحرف على الأقل، واضغط «إنشاء الحساب والمتابعة».\nملحوظة: التسجيل للمحلات فقط حاليًا.", "sort": 1}, {"aud": "customer", "q": "إزاي أسجّل دخول؟", "steps": "اضغط «تسجيل الدخول».\nاكتب رقم موبايلك اللي سجلت بيه وكلمة السر.\nاضغط «تسجيل الدخول».\nتقدر تضغط على أيقونة العين عشان تشوف كلمة السر وأنت بتكتبها.", "sort": 2}, {"aud": "customer", "q": "نسيت كلمة السر، أعمل إيه؟", "steps": "في شاشة الدخول اضغط «نسيت كلمة المرور؟».\nهيفتحلك واتساب برسالة جاهزة لخدمة العملاء (أو اتصال لو واتساب مش متاح).\nابعت الرسالة، والإدارة هتعيّنلك كلمة سر جديدة وتبلغك بيها.\nبعد ما تدخل غيّرها من «حسابي» لكلمة تفتكرها.", "sort": 3}, {"aud": "customer", "q": "إزاي أدور على منتج؟", "steps": "من الرئيسية اكتب اسم المنتج في خانة البحث فوق.\nتقدر تكتب جزء من الاسم أو رقم الباركود.\nأو اضغط على أيقونة الكاميرا جنب خانة البحث ووجّه الكاميرا ناحية باركود المنتج وهيظهرلك.\nتقدر كمان تتصفح من «الأقسام» وتختار القسم.", "sort": 4}, {"aud": "customer", "q": "إزاي أضيف منتج للسلة؟", "steps": "افتح المنتج أو اضغط زر الإضافة على كارت المنتج.\nاختار تشتري «قطعة» ولا «كرتونة» (سعر الجملة بيختلف).\nحدد الكمية بالزر + و −.\nاضغط «أضف للسلة»، وهيظهر عدد الأصناف على أيقونة السلة.", "sort": 5}, {"aud": "customer", "q": "إزاي أكمل الطلب؟", "steps": "اضغط على أيقونة «السلة» وراجع الأصناف والكميات والإجمالي.\nلو عندك كوبون خصم اكتبه واضغط تطبيق.\nراجع عنوان التوصيل (بيتحط تلقائي العنوان الرئيسي اللي سجلته).\nاختار طريقة الدفع (كاش أو آجل لو حسابك مسموحله).\nاضغط «تأكيد الطلب». هتلاقي رقم الطلب وهتقدر تتابعه من «طلباتي».", "sort": 6}, {"aud": "customer", "q": "إزاي أضيف أو أغيّر عنواني؟", "steps": "ادخل «المزيد» ثم «عناويني».\nلإضافة عنوان جديد اضغط «إضافة عنوان» واكتب التفاصيل.\nلتغيير العنوان الأساسي اختار العنوان واضغط «تعيين كعنوان افتراضي».\nالعنوان الافتراضي هو اللي بيتحط تلقائي في كل طلب جديد.", "sort": 7}, {"aud": "customer", "q": "إزاي أتابع طلبي؟", "steps": "اضغط على «طلباتي».\nهتلاقي كل طلب وحالته: قيد المراجعة، تم الاعتماد، في الطريق، تم التسليم.\nاضغط على الطلب عشان تشوف الأصناف والإجمالي.\nلو الطلب اتأخر كلمنا من صفحة «المساعدة».", "sort": 8}, {"aud": "customer", "q": "إزاي أعدّل أو ألغي طلبي؟", "steps": "ادخل «طلباتي» واختار الطلب.\nلو لسه «قيد المراجعة» هيظهرلك زر «تعديل» وزر «إلغاء».\nفي التعديل تقدر تغيّر الكميات أو تضيف وتشيل أصناف، وبعدين تحفظ.\nبعد ما الإدارة تعتمد الطلب مش هتقدر تعدّله من التطبيق. كلمنا واتساب ونساعدك.", "sort": 9}, {"aud": "customer", "q": "إزاي أستخدم كوبون خصم؟", "steps": "جهّز سلتك واضغط على «السلة».\nاكتب كود الكوبون في خانة الكوبون واضغط تطبيق.\nلو الكوبون صالح هيظهر الخصم في الإجمالي.\nبعض الكوبونات ليها حد أدنى للطلب أو تاريخ انتهاء أو مرة واحدة لكل عميل.", "sort": 10}, {"aud": "customer", "q": "إزاي أشوف كشف حسابي والفلوس اللي عليا؟", "steps": "ادخل «المزيد» ثم «كشف الحساب».\nهتشوف الرصيد الحالي (اللي عليك أو ليك) وكل الحركات: فواتير ودفعات ومرتجعات.\nاختار الفترة اللي عايزها لو عايز تشوف شهر معين.\nالدفعة الكاش اللي اتدفعت مع الفاتورة بتظهر لوحدها بعنوان «دفعة كاش مع الفاتورة».", "sort": 11}, {"aud": "customer", "q": "إزاي أشوف فواتيري؟", "steps": "ادخل «المزيد» ثم «فواتيري».\nاضغط على الفاتورة عشان تشوف الأصناف والأسعار والمدفوع والباقي.", "sort": 12}, {"aud": "customer", "q": "إزاي أضيف منتجات للمفضلة؟", "steps": "اضغط على القلب في كارت المنتج.\nكل المنتجات المفضلة هتلاقيها في تبويب «المفضلة» عشان تطلبها بسرعة.", "sort": 13}, {"aud": "customer", "q": "مواعيد العمل وإزاي أكلّم خدمة العملاء؟", "steps": "من «المساعدة والدعم» هتلاقي مواعيد العمل وأرقام التواصل.\nاضغط «واتساب» عشان تبعت رسالة، أو «اتصال هاتفي» عشان تكلمنا مباشرة.\nلو الطلبات واقفة مؤقتًا هيظهرلك تنبيه في أعلى التطبيق.", "sort": 14}, {"aud": "customer", "q": "إزاي أنزّل التطبيق على موبايلي؟", "steps": "افتح الموقع من المتصفح (كروم للأندرويد أو سفاري للآيفون).\nأندرويد: اضغط القائمة ⋮ ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».\nآيفون: اضغط زر المشاركة ثم «إضافة إلى الشاشة الرئيسية».\nهتلاقي أيقونة اورفكس على شاشتك وتفتح زي أي تطبيق.", "sort": 15}, {"aud": "admin", "q": "إزاي أضيف صنف جديد؟", "steps": "من القائمة ☰ اختار «المنتجات» ثم «+ صنف».\nاكتب الاسم والقسم وسعر القطعة وسعر الكرتونة وعدد القطع في الكرتونة وتكلفة القطعة.\nاكتب الباركود أو اضغط أيقونة الكاميرا وامسحه.\nارفع صورة من المعرض أو الكاميرا (بتتصغر لوحدها) أو الصق رابط.\nاكتب المخزون الابتدائي واضغط «حفظ».", "sort": 1}, {"aud": "admin", "q": "إزاي أرفع صورة لمنتج أو بانر؟", "steps": "افتح نموذج الصنف أو البانر.\nاضغط «المعرض» أو «كاميرا».\nانتظر رسالة «تم رفع الصورة» ثم اضغط «حفظ».\nلو ظهرت رسالة رفض شغّل patch13 في Supabase وتأكد إن صلاحياتك تسمح.", "sort": 2}, {"aud": "admin", "q": "إزاي أبحث بالباركود؟", "steps": "اضغط أيقونة الكاميرا 📷 جنب خانة البحث في المنتجات أو الجرد أو فاتورة البيع والشراء.\nوجّه الكاميرا للباركود. في الفواتير الصنف بيتضاف للفاتورة تلقائي.\nلو الكاميرا مش شغالة اكتب رقم الباركود يدويًا في نافذة المسح.", "sort": 3}, {"aud": "admin", "q": "إزاي أعمل فاتورة بيع؟", "steps": "من القائمة اختار «المبيعات» ثم «فاتورة جديدة».\nاختار العميل (أو نقدي).\nأضف الأصناف بالبحث أو الباركود، وعدّل الكمية والسعر لو لزم.\nاختار طريقة الدفع وحدد المدفوع (كاش أو جزء أو آجل).\nاضغط حفظ. المخزون والحساب بيتحدثوا تلقائي.", "sort": 4}, {"aud": "admin", "q": "إزاي أسجّل فاتورة شراء من مورد؟", "steps": "من «المشتريات» اضغط فاتورة جديدة.\nاختار المورد وأضف الأصناف بالكمية والتكلفة.\nحدد المدفوع للمورد واضغط حفظ. المخزون بيزيد والمدفوع بيخصم من الخزينة.", "sort": 5}, {"aud": "admin", "q": "إزاي أستقبل طلب عميل وأعيّنه لمندوب؟", "steps": "من «الطلبات» افتح تبويب «جديد».\nراجع الطلب واضغط «اعتماد» (أو «رفض / إلغاء»).\nفي تبويب «معتمد» اختار المندوب واضغط «تعيين للمندوب».\nالمندوب هيشوف الطلب في تطبيقه، وبعد التسليم بيتفوتر الطلب تلقائي.\nلو المندوب أبلغ عن مشكلة هتظهر على كارت الطلب باللون الأحمر.", "sort": 6}, {"aud": "admin", "q": "إزاي أعدّل طلب عميل قبل التسليم؟", "steps": "افتح الطلب من «الطلبات» واضغط «تعديل».\nغيّر الكميات أو أضف وامسح أصناف.\nاحفظ. التعديل مسموح والطلب لسه جديد أو معتمد أو معيّن لمندوب.", "sort": 7}, {"aud": "admin", "q": "إزاي أشوف عنوان وموقع العميل؟", "steps": "من «العملاء» أو «المستخدمين» افتح العميل.\nهتشوف المحل والنشاط والمحافظة والمنطقة والعنوان الرئيسي والعناوين المحفوظة.\nلو العميل حدد موقعه على الخريطة هيظهر زر «فتح في الخرائط».\nتقدر تعدّل العنوان الأساسي وتحفظه.", "sort": 8}, {"aud": "admin", "q": "إزاي أضيف عميل أو أغيّر كلمة سر عميل؟", "steps": "العملاء بيسجلوا بنفسهم من التطبيق.\nمن «المستخدمين» افتح العميل واضغط «تغيير كلمة السر» وحط كلمة جديدة وابلغه بيها (مفيش إيميل استرجاع).\nمن «العملاء» تقدر تحدد حد الائتمان وتوقف الحساب.", "sort": 9}, {"aud": "admin", "q": "إزاي أضيف مندوب جديد؟", "steps": "من «الفريق» اضغط إنشاء مندوب واكتب الاسم والتليفون والعمولة.\nهيظهر QR وكود تفعيل. ابعت الرابط للمندوب أو خليه يمسح الـ QR.\nالمندوب بيعمل حسابه ويدخل على تطبيق المندوب.\nتقدر تطلب كود دخول سريع من نفس الشاشة.", "sort": 10}, {"aud": "admin", "q": "إزاي أسجل مصروف أو سند قبض أو دفع؟", "steps": "من «الخزينة» اختار «مصروف» أو «سند».\nاكتب المبلغ والبند والخزينة (كاش أو بنك أو محفظة).\nاحفظ. الرصيد في الصفحة الرئيسية بيتحدث.", "sort": 11}, {"aud": "admin", "q": "إزاي أعمل جرد للمخزون؟", "steps": "من «الجرد» ابحث عن الصنف بالاسم أو الباركود.\nاكتب الكمية الفعلية اللي عندك قدام كل صنف.\nاضغط حفظ الجرد وهيتعمل تسوية للفرق.", "sort": 12}, {"aud": "admin", "q": "إزاي أطلع كشف حساب عميل أو مورد؟", "steps": "افتح العميل من «العملاء» أو المورد من «المشتريات ثم الموردين».\nاضغط «كشف الحساب» واختار الفترة.\nتقدر تشاركه أو تطبعه.", "sort": 13}, {"aud": "admin", "q": "إزاي أوقف الطلبات أو أعمل وضع صيانة؟", "steps": "من «لوحة التحكم» فعّل «إيقاف الطلبات» أو «وضع الصيانة» واكتب الرسالة اللي هتظهر للعملاء.\nاحفظ. العملاء هيشوفوا التنبيه فورًا.", "sort": 14}, {"aud": "admin", "q": "إزاي أضيف سؤال أو شرح في المساعدة؟", "steps": "من القائمة اختار «الأسئلة الشائعة».\nاضغط «+ سؤال» واكتب السؤال والخطوات (كل خطوة في سطر).\nاختار مين هيشوفه: الكل، العملاء، الإدارة، أو المندوبين.\nاحفظ وهيظهر فورًا في صفحة المساعدة.", "sort": 15}, {"aud": "rep", "q": "إزاي أفتح تفاصيل الطلب؟", "steps": "من تبويب «الطلبات» اضغط على كارت الطلب أو «افتح الطلب».\nهتشوف المبلغ المطلوب تحصيله وحالة الطلب وبيانات العميل والعنوان والأصناف.", "sort": 1}, {"aud": "rep", "q": "إزاي أتصل بالعميل أو أبعتله واتساب؟", "steps": "في كارت الطلب أو صفحة التفاصيل اضغط زر الاتصال 📞 أو زر الواتساب.\nتقدر تنسخ رقم العميل بزر النسخ.", "sort": 2}, {"aud": "rep", "q": "إزاي أروح لعنوان العميل؟", "steps": "اضغط زر التوجيه (السهم) أو «الخريطة».\nلو العميل محدد موقعه على الخريطة هيفتح الموقع بالظبط في خرائط جوجل، وإلا هيبحث بالعنوان المكتوب.", "sort": 3}, {"aud": "rep", "q": "إزاي أأكد إني سلّمت الطلب؟", "steps": "افتح الطلب.\nاسحب الزر الأخضر «اسحب لو سلّمت الطلب» لآخر الشريط.\nالطلب بيتحول «اتسلّم» وبيتسجل في حسابك.", "sort": 4}, {"aud": "rep", "q": "إزاي أبلّغ عن مشكلة في التوصيل؟", "steps": "افتح الطلب واضغط «مشكلة في التوصيل».\nاختار السبب (العميل مش بيرد، مش موجود، عنوان غلط...) واكتب ملاحظة لو عايز.\nاضغط «إبلاغ الإدارة». الإدارة هتشوف المشكلة على الطلب.", "sort": 5}, {"aud": "rep", "q": "إزاي أغيّر حالتي متاح / مش متاح؟", "steps": "من الرئيسية أو «الإعدادات» اضغط على المفتاح.\nلما تكون «متاح» الإدارة بتعرف إنك تقدر تستلم طلبات.", "sort": 6}, {"aud": "rep", "q": "فين أشوف فلوسي اللي حصّلتها؟", "steps": "من «حساب اليوم» هتشوف إجمالي اللي حصّلته وعدد الطلبات المتسلّمة ومتوسط الطلب.\nاستخدم الأسهم عشان تشوف الأيام اللي فاتت.\nالطلبات الآجلة مش بتتحسب في التحصيل.", "sort": 7}, {"aud": "rep", "q": "فين الطلبات اللي سلّمتها؟", "steps": "في «الطلبات» اضغط تبويب «السابقة».", "sort": 8}, {"aud": "rep", "q": "إزاي أدخل بحساب المندوب؟", "steps": "افتح رابط التفعيل أو امسح QR اللي الإدارة بعتته.\nأو اطلب من الإدارة كود دخول سريع واكتبه في شاشة الدخول.\nلو فضل المشكلة كلم رقم المحل من «الإعدادات».", "sort": 9}]};
function hpNorm(s){return String(s||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[؟?،,.!:]/g,' ')}
function hpItems(aud){var src=(HP.rows&&HP.rows.length)?HP.rows:HP.DEF;return src.filter(function(r){return r.aud==='all'||r.aud===aud}).sort(function(a,b){return (a.sort||0)-(b.sort||0)})}
function hpLoad(){if(HP.tried)return;HP.tried=true;try{api('/rest/v1/help_faq?select=*&active=eq.true&order=sort,id',{anon:true}).then(function(r){if(Array.isArray(r)&&r.length){HP.rows=r;hpPaint()}}).catch(function(){})}catch(e){}}
function hpList(aud){var q=hpNorm(HP.q).trim().split(/\s+/).filter(Boolean);var l=hpItems(aud).filter(function(r){if(!q.length)return true;var t=hpNorm(r.q+' '+r.steps);return q.every(function(w){return t.indexOf(w)>=0})});
 if(!l.length)return '<div class="hpn">مفيش سؤال بالاسم ده. جرّب كلمة تانية أو كلمنا مباشرة من تحت.</div>';
 return l.map(function(r,i){var id=String(r.id||('d'+i)+r.q.length);var op=HP.open===id||(q.length&&l.length===1);var st=String(r.steps||'').split(/\n+/).filter(Boolean);
  return '<div class="hpi'+(op?' on':'')+'"><button type="button" class="hpq" data-a="hpopen" data-id="'+esc(id)+'"><span>'+esc(r.q)+'</span><i>'+(op?'−':'+')+'</i></button>'+(op?'<ol class="hps">'+st.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>':'')+'</div>'}).join('')}
function hpPaint(){var el=document.getElementById('hplist');if(el)el.innerHTML=hpList(HPA)}
var HPA='customer';
function hpHtml(aud){HPA=aud;hpLoad();return '<div class="hpw"><div class="hph"><b>أسئلة شائعة وشرح خطوة بخطوة</b><small>اكتب كلمة من سؤالك وهتلاقي الإجابة</small></div><input id="hpq" type="search" placeholder="ابحث: مثال «كوبون» أو «أتابع طلبي»" value="'+esc(HP.q)+'" autocomplete="off"><div id="hplist">'+hpList(aud)+'</div></div>'}
A.hpopen=function(d){HP.open=HP.open===d.id?null:d.id;hpPaint()};
document.addEventListener('input',function(ev){if(ev.target&&ev.target.id==='hpq'){HP.q=ev.target.value;hpPaint()}});

/* ===== ext16: help, FAQ manager, customer location, backups, session guard ===== */
function hpSheet(){if(!X.help)return '';var aud=ST.role==='rep'?'rep':'admin';var s=ST.rset||{};var ph=String(s.phone||'').replace(/[^0-9+]/g,''),wa=String(s.wa||'').replace(/[^0-9]/g,'');if(/^0\d{10}$/.test(wa))wa='2'+wa;
 return '<div class="sheet" data-a="xhelpclose"><div data-stop="1"><div class="row" style="align-items:center"><h2 class="sp" style="margin:0">المساعدة</h2><button class="pill" style="background:#1e2380;border:0" data-a="xhelpclose" data-x="1">إغلاق</button></div>'+hpHtml(aud)+
 (ph||wa?'<div class="row" style="gap:8px;margin-top:10px">'+(ph?'<a class="btn am" style="text-align:center;text-decoration:none" href="tel:'+esc(ph)+'">📞 اتصال</a>':'')+(wa?'<a class="btn" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/'+wa+'">💬 واتساب</a>':'')+'</div>':'')+'</div></div>'}
A.xhelp=function(){X.help=true;ST.edit=true;if(!ST.rset)api('/rest/v1/settings_public?select=*',{anon:true}).then(function(r){ST.rset=r&&r[0]||{};render()}).catch(function(){});render()};
A.xhelpclose=function(d,ev){if(d.x||(ev&&ev.target&&ev.target.getAttribute('data-a')==='xhelpclose')){X.help=false;ST.edit=null;render()}};
/* FAQ manager */
var FQ={rows:null,e:null,err:'',miss:false};
function loadFaq(){return api('/rest/v1/help_faq?select=*&order=sort,id').then(function(r){FQ.rows=r||[];FQ.miss=false;render()}).catch(function(e){FQ.rows=[];FQ.miss=true;render()})}
var AUDL={all:'الكل',customer:'العملاء',admin:'الإدارة',rep:'المندوبين'};
function vFaq(){if(FQ.rows===null)loadFaq();var e=FQ.e;var form=e?'<div class="sheet" data-a="faqclose"><div data-stop="1"><h2 style="margin-top:0">'+(e.id?'تعديل سؤال':'سؤال جديد')+'</h2><label class="lbl" style="margin-top:0">مين يشوفه؟</label><select id="f_aud">'+Object.keys(AUDL).map(function(k){return '<option value="'+k+'"'+(e.aud===k?' selected':'')+'>'+AUDL[k]+'</option>'}).join('')+'</select><label class="lbl">السؤال</label><input id="f_q" value="'+esc(e.q||'')+'"><label class="lbl">الخطوات (كل خطوة في سطر)</label><textarea id="f_steps" rows="7">'+esc(e.steps||'')+'</textarea><div class="row"><div class="sp"><label class="lbl">الترتيب</label><input id="f_sort" inputmode="numeric" value="'+(e.sort||0)+'"></div><label class="lbl sp" style="margin-top:34px"><input type="checkbox" id="f_act" style="width:auto" '+(e.active===false?'':'checked')+'> ظاهر</label></div>'+(FQ.err?'<div class="err">'+esc(FQ.err)+'</div>':'')+'<br><button class="btn" data-a="faqsave">حفظ</button>'+(e.id?'<button class="btn ghost" style="margin-top:8px;color:#b42318" data-a="faqdel">حذف السؤال</button>':'')+'</div></div>':'';
 var l=FQ.rows||[];var _empty=!FQ.miss&&!l.length;
 var src=FQ.miss?HP.DEF.map(function(r,i){return Object.assign({id:'d'+i,active:true},r)}):(_empty?HP.DEF.filter(function(r){return r.aud==='all'||r.aud==='customer'}).map(function(r,i){return Object.assign({id:'d'+i,active:true},r)}):l);
 return '<div class="page"><div class="row"><h2 class="sp" style="margin:0">الأسئلة الشائعة</h2>'+(FQ.miss?'':'<button class="btn am" style="width:auto;padding:12px 16px" data-a="faqnew">+ سؤال</button>')+'</div>'+(FQ.miss?'<div class="box" style="background:#e9eaf6;color:#7a4b00">الجدول لسه مش موجود. شغّل patch16 في Supabase عشان تقدر تضيف وتعدّل الأسئلة. دي الأسئلة الجاهزة اللي ظاهرة للمستخدمين دلوقتي.</div>':'<div class="mut" style="margin:6px 2px 10px">الأسئلة دي بتظهر في صفحة المساعدة. اضغط على سؤال عشان تعدّله.</div>')+
 (_empty?'<div class="box" style="background:#eef1ff"><div class="row"><b class="sp">الجدول فاضي — دي الأسئلة الـ'+n(src.length)+' اللي العميل بيشوفها دلوقتي من كود المتجر</b></div><div class="mut" style="font-size:12px;margin-top:4px">اضغط على أي سؤال لتعديله، وأول حفظ بيتكتب في الجدول ويبقى تحت إيدك. أو أضفهم كلهم مرة واحدة.</div><button class="btn am" style="margin-top:8px" data-a="faqseedall">أضف كل الأسئلة الافتراضية ('+n(src.length)+')</button></div>':'')+src.map(function(r){return '<div class="box" '+(FQ.miss?'':(_empty?'data-a="faqseed" data-i="'+String(r.id).replace('d','')+'"':'data-a="faqedit" data-id="'+r.id+'"'))+' style="padding:12px;'+(r.active===false?'opacity:.55':'')+'"><div class="row"><b class="sp">'+esc(r.q)+'</b><span class="st s-approved">'+AUDL[r.aud]+'</span></div><div class="mut" style="font-size:12px">'+n(String(r.steps||'').split(/\n+/).filter(Boolean).length)+' خطوات'+(r.active===false?' • مخفي':'')+'</div></div>'}).join('')+form+'</div>'}
A.faqnew=function(){FQ.e={aud:'customer',q:'',steps:'',sort:(FQ.rows||[]).length+1,active:true};FQ.err='';ST.edit=true;render()};
A.faqedit=function(d){FQ.e=(FQ.rows||[]).filter(function(r){return String(r.id)===d.id})[0];FQ.err='';ST.edit=true;render()};
A.faqclose=function(d,ev){if(ev&&ev.target&&ev.target.getAttribute('data-a')==='faqclose'){FQ.e=null;ST.edit=null;render()}};
function faqAfter(){FQ.e=null;ST.edit=null;HP.tried=false;HP.rows=null;return loadFaq()}
A.faqsave=function(){var e=FQ.e,b={aud:val('f_aud'),q:val('f_q'),steps:($('#f_steps')||{}).value||'',sort:parseInt(val('f_sort'))||0,active:!!$('#f_act').checked};if(!b.q){FQ.err='اكتب السؤال';return render()}if(!b.steps.trim()){FQ.err='اكتب الخطوات';return render()}
 (e.id?api('/rest/v1/help_faq?id=eq.'+e.id,{method:'PATCH',body:b}):api('/rest/v1/help_faq',{method:'POST',body:b})).then(function(){toast('تم الحفظ');return faqAfter()}).catch(function(x){FQ.err=tr(x.message);render()})};
A.faqdel=function(){if(!confirm('حذف السؤال ده؟'))return;api('/rest/v1/help_faq?id=eq.'+FQ.e.id,{method:'DELETE'}).then(function(){toast('تم الحذف');return faqAfter()}).catch(function(x){FQ.err=tr(x.message);render()})};
/* customer location */
function locUrl(la,ln,dir){return dir?'https://www.google.com/maps/dir/?api=1&destination='+la+','+ln:'https://www.google.com/maps/search/?api=1&query='+la+','+ln}
function locBox(id){var c=(ST.cacc||[]).filter(function(x){return x.id===id})[0];if(!c)return '';if(c.lat==null||c.lng==null)return '<div class="mut" style="margin:8px 0">📍 العميل لم يحدد موقعه على الخريطة</div>';return '<div class="box" style="padding:10px;margin:10px 0 0"><div class="row"><span class="sp mut">📍 موقع المحل على الخريطة</span><b dir="ltr">'+Number(c.lat).toFixed(5)+', '+Number(c.lng).toFixed(5)+'</b></div><div class="row" style="gap:8px;margin-top:8px"><a class="btn am" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="'+locUrl(c.lat,c.lng,0)+'">فتح في الخرائط</a><a class="btn" style="text-align:center;text-decoration:none" target="_blank" rel="noopener" href="'+locUrl(c.lat,c.lng,1)+'">ابدأ التوجيه</a></div></div>'}
/* home: undelivered orders */
(function(){var h=vHome;vHome=function(){var s=h();var l=(ST.orders||[]).filter(function(o){return o.status==='new'||o.status==='approved'||o.status==='assigned'});var tot=l.reduce(function(t,o){return t+Number(o.total||0)},0);var pr=(ST.orders||[]).filter(function(o){return o.problem&&o.status==='assigned'}).length;
 return s.replace(/<\/div>\s*$/,'<div class="box" data-a="xgo" data-v="ord" style="margin:0 14px 14px"><div class="row"><b class="sp">طلبات لسه متسلمتش</b><b>'+n(l.length)+' طلب</b></div><div class="mut">بقيمة '+n(tot)+' ج'+(pr?' • <span style="color:#b42318">'+n(pr)+' فيها مشكلة توصيل</span>':'')+'</div></div></div>')}})();
/* backups */
var BK={list:null,busy:'',msg:'',err:'',miss:false,auto:false};
function bkLoad(){return rpc('admin_list_backups',{}).then(function(r){BK.list=r||[];BK.miss=false;render()}).catch(function(e){BK.list=[];BK.miss=true;BK.err='';render()})}
function bkSize(b){return b>1048576?(b/1048576).toFixed(1)+' م.ب':Math.max(1,Math.round(b/1024))+' ك.ب'}
function vBak(){if(BK.list===null)bkLoad();var l=BK.list||[];
 return '<div class="page"><h2>النسخ الاحتياطي</h2><div class="box" style="line-height:1.9;font-size:14px"><b>إيه اللي بيتحفظ؟</b><div class="mut">كل جداول النظام (المنتجات، العملاء، الطلبات، الفواتير، الخزينة، المصروفات، الإعدادات...) وعدادات أرقام الفواتير. بتتعمل نسخة تلقائي كل ما تسجل دخول (بحد أقصى مرة كل 10 دقايق، وبنحتفظ بآخر 14 نسخة، ونسخ تقفيل الفترة بتفضل محفوظة).<br><b style="color:#b45309">مش بتشمل:</b> حسابات الدخول وكلمات السر (دي في Supabase Auth). الصور ليها تنزيل منفصل تحت. ولحماية كاملة على مستوى قاعدة البيانات فعّل النسخ الاحتياطي بتاع Supabase نفسه من لوحته.</div></div>'+
 (BK.miss?'العملية ماحصلتش — جرّب تاني، ولو اتكرر كلّم الدعم.':'')+
 '<div class="row" style="gap:8px;margin:10px 0"><button class="btn" data-a="bknow" '+(BK.busy?'disabled':'')+'>'+(BK.busy==='now'?'جاري...':'نسخة احتياطية دلوقتي')+'</button><button class="btn am" data-a="bkdl" '+(BK.busy?'disabled':'')+'>'+(BK.busy==='dl'?'جاري...':'تنزيل نسخة كاملة')+'</button></div>'+
 '<div class="box"><b>استعادة من ملف</b><div class="mut" style="margin:4px 0 8px">بترجّع الصفوف الناقصة بس (مش بتمسح ولا بتغيّر الموجود). مناسبة لو الجداول اتمسحت أو اتبوظت.</div><label class="btn ghost" style="display:block;text-align:center;cursor:pointer">اختار ملف نسخة (JSON)<input type="file" accept="application/json,.json" data-bkfile="1" style="display:none"></label></div>'+
 (BK.err?'<div class="err">'+esc(BK.err)+'</div>':'')+(BK.msg?'<div class="box" style="background:#e2e4f4;color:#1a1f78;white-space:pre-line">'+esc(BK.msg)+'</div>':'')+
 '<h3 style="margin:14px 2px 6px">النسخ المحفوظة</h3>'+(l.length?l.map(function(b){return '<div class="box" style="padding:12px"><div class="row"><b class="sp">'+new Date(b.created_at).toLocaleString('ar-EG-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})+'</b><span class="st s-approved">'+(b.kind==='login'?'تسجيل دخول':b.kind==='manual'?'يدوي':esc(b.kind))+'</span></div><div class="mut" style="font-size:12px">'+n(b.tables)+' جدول • '+n(b.rows)+' صف • '+bkSize(b.size)+'</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn ghost" style="padding:8px" data-a="bkget" data-id="'+b.id+'">تنزيل</button><button class="btn ghost" style="padding:8px;color:#b42318" data-a="bkrest" data-id="'+b.id+'">استعادة</button><button class="btn ghost" style="padding:8px;color:#c0262d;border-color:#c0262d" data-a="bkdel" data-id="'+b.id+'">حذف</button></div></div>'}).join(''):'<div class="mut" style="text-align:center;padding:14px">'+(BK.miss?'':'لا توجد نسخ بعد')+'</div>')+'</div>'}
function bkSave(d,name){var blob=new Blob([JSON.stringify(d)],{type:'application/json'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},1500)}
function bkRun(id,onp){var P=function(){return rpc('backup_status',{p_run_id:id}).then(function(st){var rem=(st&&st.remaining)||[];if(onp)try{onp(st)}catch(e){}if(!rem.length)return rpc('backup_finish',{p_run_id:id});var x=rem[0];return rpc('backup_build_part',{p_run_id:id,p_table:x.table,p_part:x.part}).then(P)})};return P()}
function bkAssemble(id,onp){var h=null,tabs={},list=null,i=0;return rpc('backup_header',{p_run_id:(id||null)}).then(function(x){if(!x||x.error||!x.plan)throw new Error((x&&x.error)||'no_complete_backup');h=x;return rpc('backup_parts_list',{p_run_id:x.id})}).then(function(l){list=l||[];var step=function(){if(i>=list.length){h.tables=tabs;return h}var p=list[i++];return rpc('backup_get_part',{p_run_id:h.id,p_table:p.table,p_part:p.part}).then(function(a){tabs[p.table]=(tabs[p.table]||[]).concat(a||[]);if(onp)try{onp(i,list.length)}catch(e){}return step()})};return step()})}
function bkErr(e){BK.busy='';BK.err=/function|schema|not allowed|42501|404/i.test(e.message||'')?'النسخ الاحتياطي مش متاح دلوقتي — كلّم الدعم.':tr(e.message);render()}
A.bknow=function(){var _lm=0;try{_lm=Number(localStorage.getItem('mk_bk_man')||0)}catch(e){};if(_lm&&Date.now()-_lm<600000){var _mn=Math.max(1,Math.ceil((600000-(Date.now()-_lm))/60000));BK.err='النسخة اليدوية مرة كل 10 دقايق — استنى '+_mn+' دقيقة';BK.msg='';render();return}try{localStorage.setItem('mk_bk_man',String(Date.now()))}catch(e){};BK.busy='now';BK.err='';BK.msg='';render();rpc('admin_backup_now',{p_kind:'manual',p_keep:3}).then(function(r){if(r&&r.skipped){BK.busy='';BK.msg='آخر نسخة اتعملت قبل أقل من 10 دقايق — دي أحدث نسخة موجودة';return bkLoad()}BK.msg='جاري بناء النسخة: 0 من '+n(r.tables)+' جدول';render();return bkRun(r.id,function(st){BK.msg='جاري بناء النسخة: '+n(st.tables_done)+' من '+n(st.tables_total)+' جدول ('+n(st.rows)+' صف)';render()}).then(function(f){BK.busy='';BK.msg='تم عمل النسخة الكاملة ('+n(r.tables)+' جدول، '+n(r.rows)+' صف)'+((f&&f.ok)?' — متحققة':' — فيها جداول ناقصة');return bkLoad()})}).catch(bkErr)};
A.bkdl=function(){BK.busy='dl';BK.err='';render();var okNow=false;
 rpc('admin_backup_now',{p_kind:'manual',p_keep:3}).then(function(r){okNow=true;if(r&&r.skipped)return null;return bkRun(r.id)}).then(function(){return bkAssemble(null)}).then(function(d){
  bkSave(d,'almokhtar-backup-'+new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')+'.json');
  BK.busy='';BK.msg='تم تنزيل نسخة جديدة'+(okNow?'':' (نسخة قديمة — النسخة الجديدة ماعملتش)');return bkLoad()
 }).catch(function(e){
  BK.busy='';BK.err='النسخة الجديدة ماعملتش ('+tr(String((e&&e.message)||e||''))+') — مفيش تنزيل. جرّب تاني.';
  try{toast(BK.err)}catch(x){}
 })};
A.bkget=function(d){bkAssemble(Number(d.id)).then(function(x){if(!x)throw new Error('not found');bkSave(x,'almokhtar-backup-'+d.id+'.json')}).catch(bkErr)};
function bkRestore(data){if(!confirm('هتتعمل استعادة للصفوف الناقصة من النسخة دي. الموجود مش هيتمسح ولا يتغير. تكمّل؟'))return;BK.busy='rs';BK.err='';BK.msg='جاري الاستعادة...';render();
 rpc('admin_restore_backup',{p_data:data}).then(function(r){var ok=Object.keys(r.restored||{}),bad=Object.keys(r.failed||{});var tot=ok.reduce(function(s,k){return s+Number(r.restored[k]||0)},0);BK.busy='';var i312=0,k312=[];if(r&&r.inserted)Object.keys(r.inserted).forEach(function(k){var v=Number(r.inserted[k]||0);if(v>0){i312+=v;k312.push(k)}});var u312=Math.max(0,tot-i312);BK.msg='تمت الاستعادة: '+n(i312)+' صف جديد رجع'+(k312.length?' في '+n(k312.length)+' جدول ('+k312.join('، ')+')':'')+'.'+(u312?' اتحدّث '+n(u312)+' صف في جداول المخزون والأسعار.':'')+(bad.length?'\nجداول فشلت: '+bad.join('، '):'')+((r&&r.missing&&r.missing.length)?'\nناقص في الملف: '+r.missing.join('، '):'');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){BK.msg='';bkErr(e)})}
A.bkdel=function(d){var id=Number(d.id),it=(BK.list||[]).filter(function(x){return x.id===id})[0];if(!it||document.getElementById('bkdelwin'))return;var when=new Date(it.created_at).toLocaleString('ar-EG-u-nu-latn',{dateStyle:'medium',timeStyle:'short'});
 var w=document.createElement('div');w.id='bkdelwin';w.style.cssText='position:fixed;inset:0;z-index:200;background:rgba(10,12,40,.55);display:flex;align-items:center;justify-content:center;padding:18px';
 w.innerHTML='<div class="box" style="max-width:360px;width:100%;margin:0;background:#fff"><b>حذف النسخة</b><div class="mut" style="margin:8px 0 4px">نسخة '+esc(when)+' (رقم '+n(id)+')</div><div style="margin-bottom:12px">متأكد؟ الحذف مفيش رجوع فيه.</div><div class="row" style="gap:8px"><button class="btn ghost" style="flex:1;color:#c0262d;border-color:#c0262d" id="bkdelyes">حذف</button><button class="btn ghost" style="flex:1" id="bkdelno">إلغاء</button></div></div>';
 document.body.appendChild(w);
 function cl(){w.remove()}
 w.querySelector('#bkdelno').onclick=cl;w.onclick=function(e){if(e.target===w)cl()};
 w.querySelector('#bkdelyes').onclick=function(){var bt=this;bt.disabled=true;rpc('admin_delete_backup',{p_id:id}).then(function(){cl();BK.list=(BK.list||[]).filter(function(x){return x.id!==id});BK.err='';BK.msg='تم حذف النسخة';render();return bkLoad()}).catch(function(e){cl();BK.msg='';BK.err=/admin_delete_backup|function|not_allowed|permission/i.test(String(e&&e.message))?'الحذف لسه مش متفعّل على السيرفر. محتاج تجهيز من قاعدة البيانات.':'تعذّر حذف النسخة. جرّب تاني';render()})}};
A.bkrest=function(d){BK.busy='rs';render();bkAssemble(Number(d.id)).then(function(x){BK.busy='';bkRestore(x)}).catch(bkErr)};
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.getAttribute||!t.getAttribute('data-bkfile'))return;var f=t.files&&t.files[0];t.value='';if(!f)return;var r=new FileReader();r.onload=function(){var j;try{j=JSON.parse(r.result)}catch(e){if(/^PK/.test(r.result))return zRestoreFile(f);BK.err='الملف مش JSON سليم';return render()}if(!j||!j.tables||j.app!=='almokhtar'){BK.err='الملف ده مش نسخة احتياطية من النظام';return render()}bkRestore(j)};r.readAsText(f)});
/* auto backup on admin login (once per page load, silent) */
setInterval(function(){if(BK.auto||MODE!=='admin'||ST.role!=='admin'||!ST.sess)return;var _bl=0;try{_bl=Number(localStorage.getItem('mk_bk_last')||0)}catch(e){};if(_bl&&Date.now()-_bl<600000){BK.auto=true;return}BK.auto=true;try{localStorage.setItem('mk_bk_last',String(Date.now()))}catch(e){};rpc('admin_backup_now',{p_kind:'login',p_keep:14}).then(function(r){BK.autoOk=Date.now();BK.autoErr=0;if(r&&!r.skipped)toast('تم حفظ نسخة احتياطية تلقائي');if(BK.list)bkLoad()}).catch(function(e){BK.autoErr=1;BK.autoErrMsg=String((e&&e.message)||e||'');window.__LOADERR='النسخة الاحتياطية التلقائية فشلت — اعمل نسخة يدوية من شاشة النسخ ('+BK.autoErrMsg+')'})},2500);
/* session guard: 1 hour from password sign-in, then a renew-or-logout prompt (no forced logout) */
var SG={ms:3600000,shown:false};
(function(){var ss=saveSess;saveSess=function(s){ss(s);if(s&&s.access_token)store.set('mk_aat',String(Date.now()))};})();
function sgExp(){if(!ST.sess)return Infinity;var aat=Number(store.get('mk_aat')||0),exp=Infinity;try{var p=JSON.parse(atob(String(ST.sess.access_token).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(p.exp)exp=p.exp*1000}catch(e){}if(!aat){aat=Date.now();store.set('mk_aat',String(aat))}return Math.min(exp,aat+SG.ms)}
function sgShow(){if(SG.shown||MODE!=='admin'||!ST.sess)return;SG.shown=true;var o=document.createElement('div');o.id='sgov';o.setAttribute('style','position:fixed;inset:0;z-index:100000;background:rgba(6,19,13,.72);display:flex;align-items:center;justify-content:center;padding:18px;direction:rtl;font-family:inherit');
 o.innerHTML='<div style="background:#f8f9fd;border-radius:24px;padding:22px;width:100%;max-width:380px;box-shadow:0 20px 60px #0008"><div style="font-size:34px;text-align:center">🔒</div><h3 style="margin:6px 0;text-align:center">انتهت الجلسة</h3><div class="mut" style="text-align:center;margin-bottom:12px;line-height:1.7">عشان أمان حسابك الجلسة بتنتهي كل ساعة. اكتب رقمك وكلمة السر لتجديدها وكمّل شغلك من مكانك.</div><input id="sg_id" type="text" inputmode="email" autocomplete="username" placeholder="رقم الموبايل أو الإيميل" style="width:100%;box-sizing:border-box;padding:13px;border-radius:14px;border:1.5px solid #e6dfc9;font:inherit;margin-bottom:8px"><input id="sg_pw" type="password" placeholder="كلمة السر" autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:13px;border-radius:14px;border:1.5px solid #e6dfc9;font:inherit"><div id="sg_err" class="err" style="display:none;margin-top:8px"></div><button id="sg_ok" class="btn" style="margin-top:12px;width:100%;background:#1e2380;color:#fff;border:0;border-radius:14px;padding:14px;font:inherit;font-weight:800">تجديد الجلسة</button><button id="sg_out" class="btn ghost" style="margin-top:8px;width:100%;background:#fff;color:#12142b;border:1.5px solid #e6dfc9;border-radius:14px;padding:13px;font:inherit;font-weight:700">تسجيل خروج</button></div>';
 document.body.appendChild(o);var pw=o.querySelector('#sg_pw');try{var su=(ST.sess&&ST.sess.user)||{};var se=String(su.email||'');var si=o.querySelector('#sg_id');if(si){if(se){si.value=se.indexOf('@phone.almokhtar.app')>0?se.split('@')[0]:se}else if(su.phone){si.value=String(su.phone)}}}catch(e){}setTimeout(function(){pw.focus()},50);
 var go=function(){var p=pw.value;if(!p)return;var b=o.querySelector('#sg_ok');b.disabled=true;b.textContent='جاري التجديد...';var idEl=o.querySelector('#sg_id');var raw=idEl?String(idEl.value||'').trim():'';var em='';if(raw){if(raw.indexOf('@')>0){em=raw.toLowerCase()}else{var ph15=lgPhone(raw);em=ph15?ph15+'@phone.almokhtar.app':''}}else{em=String((ST.sess&&ST.sess.user&&ST.sess.user.email)||'')}if(!em){b.disabled=false;b.textContent='تجديد الجلسة';var er0=o.querySelector('#sg_err');er0.style.display='block';er0.textContent='اكتب رقم الموبايل أو الإيميل';return}
  api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:em,password:p},anon:true}).then(function(s){saveSess(s);return (typeof loadRole==='function'?loadRole():Promise.resolve()).then(loadAll)}).then(function(){SG.shown=false;o.remove();render();toast('تم تجديد الجلسة')}).catch(function(e){b.disabled=false;b.textContent='تجديد الجلسة';var er=o.querySelector('#sg_err');er.style.display='block';er.textContent=/Invalid login/i.test(e.message||'')?'كلمة السر غلط':tr(e.message)})};
 o.querySelector('#sg_ok').onclick=go;pw.onkeydown=function(e){if(e.key==='Enter')go()};var idIn=o.querySelector('#sg_id');if(idIn)idIn.onkeydown=function(e){if(e.key==='Enter')go()};o.querySelector('#sg_out').onclick=function(){SG.shown=false;o.remove();A.logout({},{})}}
var SGB=false;function sgTry(){if(SGB||SG.shown)return;var rt=ST.sess&&ST.sess.refresh_token;if(!rt){sgShow();return}SGB=true;api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:rt},anon:true}).then(function(s){saveSess(s);SGB=false}).catch(function(){SGB=false;sgShow()})}
setInterval(function(){if(MODE==='admin'&&ST.sess&&Date.now()>=sgExp()-120000)sgTry()},10000);
(function(){var of=window.fetch;window.fetch=function(u,o){return of(u,o).then(function(r){if(r&&r.status===401&&ST.sess&&MODE==='admin'&&String(u).indexOf('/auth/v1/token')<0){try{r.clone().text().then(function(t){if(/JWT|expired/i.test(t))sgTry()})}catch(e){}}return r})}})();
/* ===== login: email OR phone, remember identifier (never the password), browser password manager ===== */
function lgPhone(x){var d=String(x||'').replace(/[^0-9]/g,'');if(d.indexOf('0020')===0)d='0'+d.slice(4);else if(d.indexOf('20')===0&&d.length===12)d='0'+d.slice(2);else if(d.length===10&&d.charAt(0)==='1')d='0'+d;return /^01[0125][0-9]{8}$/.test(d)?d:''}
(function(){var vl=vLogin;vLogin=function(){var h=vl();if(h.indexOf('id="a_email"')<0)return h;var rem=store.get('mk_rem')||'';
 h=h.replace(/<label class="lbl"([^>]*)>الإيميل<\/label><input id="a_email" type="email" dir="ltr">/,'<label class="lbl"$1>البريد الإلكتروني (للموظف) أو رقم الموبايل (للعميل)</label><input id="a_email" placeholder="الإيميل أو رقم الموبايل" name="username" type="text" inputmode="email" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" value="'+esc(rem)+'">');
 h=h.replace('<input id="a_pass" type="password" dir="ltr">','<input id="a_pass" name="password" type="password" autocomplete="current-password" dir="ltr"><label class="lbl" style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="a_rem" style="width:auto" '+(rem||!store.get('mk_remoff')?'checked':'')+'> تذكرني (حفظ الإيميل / الرقم)</label>');
 h=h.replace('<div class="box" style="margin-top:14px">','<div class="box" style="margin-top:14px"><form id="lf" onsubmit="return false" autocomplete="on">');
 h=h.replace(/(<button class="btn" data-a="(?:login|rsignup)">[^<]*<\/button>)/,'</form>$1');return h}})();
document.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&ev.target&&(ev.target.id==='a_email'||ev.target.id==='a_pass')&&ev.target.form&&ev.target.form.id==='lf'){var b=document.querySelector('[data-a=login]');if(b)b.click()}});
A.login=function(){var raw=val('a_email'),p=($('#a_pass')||{}).value||'';ST.err='';var rem=!!($('#a_rem')&&$('#a_rem').checked);var em=raw.indexOf('@')>0?raw.toLowerCase():'';
 if(!em){var ph=lgPhone(raw);if(!ph){ST.err='اكتب إيميل صحيح أو رقم موبايل (مثال: 01012345678)';return render()}em=ph+'@phone.almokhtar.app'}
 if(!p){ST.err='اكتب كلمة السر';return render()}
 api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:em,password:p},anon:true}).then(function(s){saveSess(s);if(rem){store.set('mk_rem',raw);store.del('mk_remoff')}else{store.del('mk_rem');store.set('mk_remoff','1')}
  try{if(window.PasswordCredential&&navigator.credentials&&navigator.credentials.store)navigator.credentials.store(new PasswordCredential({id:raw,password:p,name:raw}))}catch(e){}
  return loadRole().then(loadAll)}).then(render).catch(fail)};

/* ===== ext17: image backup (zip), image restore, auth users list ===== */
var MZ=(function(){var T=[];for(var i=0;i<256;i++){var c=i;for(var k=0;k<8;k++)c=c&1?(0xEDB88320^(c>>>1)):(c>>>1);T[i]=c>>>0}
 function crc(u){var c=0xFFFFFFFF;for(var i=0;i<u.length;i++)c=T[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
 function enc(s){return new TextEncoder().encode(s)}
 function u16(v,x){v.push(x&255,(x>>8)&255)}function u32(v,x){v.push(x&255,(x>>>8)&255,(x>>>16)&255,(x>>>24)&255)}
 function build(files){var parts=[],cen=[],off=0;files.forEach(function(f){var nm=enc(f.name),cr=crc(f.data),h=[];u32(h,0x04034b50);u16(h,20);u16(h,0x0800);u16(h,0);u16(h,0);u16(h,0x21);u32(h,cr);u32(h,f.data.length);u32(h,f.data.length);u16(h,nm.length);u16(h,0);
  parts.push(new Uint8Array(h),nm,f.data);var c=[];u32(c,0x02014b50);u16(c,20);u16(c,20);u16(c,0x0800);u16(c,0);u16(c,0);u16(c,0x21);u32(c,cr);u32(c,f.data.length);u32(c,f.data.length);u16(c,nm.length);u16(c,0);u16(c,0);u16(c,0);u16(c,0);u32(c,0);u32(c,off);cen.push(new Uint8Array(c),nm);off+=h.length+nm.length+f.data.length});
  var cs=0;cen.forEach(function(p){cs+=p.length});var e=[];u32(e,0x06054b50);u16(e,0);u16(e,0);u16(e,files.length);u16(e,files.length);u32(e,cs);u32(e,off);u16(e,0);
  return new Blob(parts.concat(cen,[new Uint8Array(e)]),{type:'application/zip'})}
 function rd(buf){var u=new Uint8Array(buf),dv=new DataView(buf),i=u.length-22;while(i>=0&&dv.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw new Error('zip');var cnt=dv.getUint16(i+10,true),p=dv.getUint32(i+16,true),out=[];
  for(var k=0;k<cnt;k++){if(dv.getUint32(p,true)!==0x02014b50)throw new Error('zip');var meth=dv.getUint16(p+10,true),cs=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lo=dv.getUint32(p+42,true),name=new TextDecoder().decode(u.subarray(p+46,p+46+nl));
   var ln=dv.getUint16(lo+26,true),le=dv.getUint16(lo+28,true),ds=lo+30+ln+le;out.push({name:name,meth:meth,raw:u.subarray(ds,ds+cs)});p+=46+nl+el+cl}return out}
 function body(e){if(e.meth===0)return Promise.resolve(e.raw);if(e.meth===8&&window.DecompressionStream){var s=new Blob([e.raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Response(s).arrayBuffer().then(function(b){return new Uint8Array(b)})}return Promise.reject(new Error('zipmethod'))}
 return {build:build,read:rd,body:body,enc:enc}})();
function stTok(){return (ST.sess&&ST.sess.access_token)||KEY}
function stList(prefix){var all=[];function page(off){return fetch(SB+'/storage/v1/object/list/media',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+stTok(),'Content-Type':'application/json'},body:JSON.stringify({prefix:prefix,limit:100,offset:off,sortBy:{column:'name',order:'asc'}})}).then(function(r){if(!r.ok)return r.text().then(function(t){throw new Error('storage '+r.status+' '+t.slice(0,120))});return r.json()}).then(function(a){var subs=[];a.forEach(function(x){var p=prefix?prefix+'/'+x.name:x.name;if(x.id===null||x.id===undefined)subs.push(p);else all.push(p)});
  return subs.reduce(function(pr,s){return pr.then(function(){return stList(s).then(function(l){all=all.concat(l)})})},Promise.resolve()).then(function(){return a.length>=100?page(off+100):all})})}return page(0)}
function stFetchAll(onp){return stList('').then(function(paths){var files=[],i=0,fail=0;function nx(){if(i>=paths.length)return Promise.resolve({files:files,fail:fail});var p=paths[i++];onp(i,paths.length);return fetch(SB+'/storage/v1/object/public/media/'+p.split('/').map(encodeURIComponent).join('/')).then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){files.push({name:'media/'+p,data:new Uint8Array(b)})}).catch(function(){fail++}).then(nx)}return nx()})}
function zSave(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(u)},3000)}
function stamp(){return new Date().toISOString().slice(0,16).replace(/[:T]/g,'-')}
function mime(p){return /\.png$/i.test(p)?'image/png':/\.webp$/i.test(p)?'image/webp':'image/jpeg'}
function prog(m){BK.msg=m;var el=document.querySelector('[data-bkmsg]');if(el)el.textContent=m;else render()}
A.bkimg=function(){if(BK.busy)return;BK.busy='img';BK.err='';prog('جاري قراءة قائمة الصور...');render();stFetchAll(function(i,t){prog('تحميل الصور '+i+' من '+t)}).then(function(r){if(!r.files.length){BK.busy='';BK.msg='';BK.err='مفيش صور في الـ bucket.';return render()}zSave(MZ.build(r.files),'almokhtar-images-'+stamp()+'.zip');BK.busy='';BK.msg='تم تنزيل '+n(r.files.length)+' صورة'+(r.fail?' (فشل '+n(r.fail)+')':'');render()}).catch(function(e){BK.busy='';BK.msg='';BK.err='تعذر تحميل الصور: '+String(e.message||e).slice(0,160);render()})};
function fullBuild(onp){var data,au=null;return bkAssemble(null).then(function(d){data=d;return rpc('admin_export_auth_users',{}).then(function(x){au=x}).catch(function(){au=null})}).then(function(){return stFetchAll(onp)}).then(function(r){var fl=[{name:'data.json',data:MZ.enc(JSON.stringify(data))}];if(au)fl.push({name:'auth_users.json',data:MZ.enc(JSON.stringify(au))});fl=fl.concat(r.files);return{blob:MZ.build(fl),name:'almokhtar-full-'+stamp()+'.zip',imgs:r.files.length,fail:r.fail,au:!!au}})}
function fullMsg(r){return 'بيانات + '+n(r.imgs)+' صورة'+(r.au?' + قائمة المستخدمين':'')+(r.fail?' (فشل '+n(r.fail)+' صورة)':'')}
A.bkfull=function(){if(BK.busy)return;BK.busy='full';BK.err='';prog('جاري أخذ نسخة البيانات...');render();fullBuild(function(i,t){prog('تحميل الصور '+i+' من '+t)}).then(function(r){zSave(r.blob,r.name);window.__lastFull=r;BK.busy='';BK.msg='تم تنزيل النسخة الكاملة '+r.name+': '+fullMsg(r);render()}).catch(function(e){BK.busy='';BK.msg='';bkErr(e)})};
/* automatic full backup: once a day per device, after admin login. Downloads the zip like a normal download (the browser decides where it goes). */
function afOn(){return localStorage.getItem('mk_autofull')!=='0'}
function afBanner(html){var e=document.getElementById('afbn');if(!e){e=document.createElement('div');e.id='afbn';e.style.cssText='position:fixed;left:10px;right:10px;bottom:12px;z-index:99999;background:#0a0c26;color:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.35);font-size:14px;line-height:1.8;direction:rtl';document.body.appendChild(e)}e.innerHTML=html}
A.afclose=function(){var e=document.getElementById('afbn');if(e)e.remove()};
A.afretry=function(){var r=window.__lastFull;if(r){zSave(r.blob,r.name);afBanner('<b>تم إعادة تنزيل '+esc(r.name)+'</b><div style="margin-top:6px"><button class="btn am" style="padding:8px 14px" data-af="close">تمام</button></div>')}};
A.aftog=function(){localStorage.setItem('mk_autofull',afOn()?'0':'1');render()};
var AFRUN=false;function autoFull(force){if(AFRUN||BK.busy)return;var day=(typeof mkCairoDate==='function')?mkCairoDate():new Date().toISOString().slice(0,10);if(!force&&(!afOn()||localStorage.getItem('mk_fullbk_day')===day))return;AFRUN=true;
 afBanner('<b>جاري تجهيز النسخة الكاملة (بيانات + صور)...</b><div id="afp" style="font-size:12px;opacity:.85"></div>');
 fullBuild(function(i,t){var p=document.getElementById('afp');if(p)p.textContent='الصور '+i+' من '+t}).then(function(r){window.__lastFull=r;localStorage.setItem('mk_fullbk_day',day);localStorage.setItem('mk_fullbk_ts',String(Date.now()));zSave(r.blob,r.name);AFRUN=false;
  afBanner('<b>✅ نسخة كاملة اتجهزت:</b> <span dir="ltr" style="display:inline-block">'+esc(r.name)+'</span><div style="font-size:12px;opacity:.9">'+fullMsg(r)+'. المتصفح بينزلها في ملفات التنزيلات. لو مظهرتش (أو المتصفح سأل/منع) اضغط تنزيل تاني.</div><div class="row" style="gap:8px;margin-top:8px"><button style="flex:1;padding:10px;border:0;border-radius:12px;font:inherit;font-weight:bold;background:#22d3ee;color:#3b2a00" data-af="retry">تنزيل تاني</button><button style="flex:1;padding:10px;border-radius:12px;font:inherit;font-weight:bold;background:transparent;color:#fff;border:1px solid #fff" data-af="close">إغلاق</button></div>')}).catch(function(e){AFRUN=false;if(/no_complete_backup|not_found/.test(String((e&&e.message)||e))){try{localStorage.setItem('mk_fullbk_day',day)}catch(x){}A.afclose();return}afBanner('<b>تعذر عمل النسخة الكاملة التلقائية</b><div style="font-size:12px">'+esc(String((e&&e.message)||e).slice(0,120))+'</div><div class="row" style="gap:8px;margin-top:8px"><button style="flex:1;padding:10px;border:0;border-radius:12px;font:inherit;font-weight:bold;background:#22d3ee;color:#3b2a00" data-af="run">جرّب تاني</button><button style="flex:1;padding:10px;border-radius:12px;font:inherit;font-weight:bold;background:transparent;color:#fff;border:1px solid #fff" data-af="close">إغلاق</button></div>')})}
A.afrun=function(){autoFull(true)};
setInterval(function(){if(window.__afdone||MODE!=='admin'||ST.role!=='admin'||!ST.sess||!BK.auto)return;window.__afdone=true;if(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)||(window.matchMedia&&window.matchMedia('(max-width:820px)').matches))return;setTimeout(function(){var go=function(){if(document.hidden){setTimeout(go,30000);return}autoFull(false)};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:60000});else go()},30000)},1500);
function zRestore(buf){var ents;try{ents=MZ.read(buf)}catch(e){BK.err='الملف مش zip سليم';return render()}
 var dj=ents.filter(function(e){return e.name==='data.json'})[0],im=ents.filter(function(e){return /^media\/.+\.(jpe?g|png|webp)$/i.test(e.name)});
 if(!dj&&!im.length){BK.err='الملف ده مش نسخة من النظام';return render()}
 if(!confirm('هيتم رفع الصور الناقصة ('+im.length+' ملف'+') '+(dj?'واستعادة الصفوف الناقصة من البيانات. ':'')+'الموجود مش هيتغير. تكمّل؟'))return;
 BK.busy='rs';BK.err='';prog('جاري الاستعادة...');render();var up=0,ex=0,bad=0,i=0,lastErr='';
 function nx(){if(i>=im.length)return Promise.resolve();var e=im[i++],p=e.name.slice(6);prog('رفع الصور '+i+' من '+im.length);
  return MZ.body(e).then(function(b){return fetch(SB+'/storage/v1/object/media/'+p.split('/').map(encodeURIComponent).join('/'),{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+stTok(),'Content-Type':mime(p),'x-upsert':'false'},body:b})}).then(function(r){if(r.ok)up++;else return r.text().then(function(t){if(r.status===409||/already exists|Duplicate/i.test(t))ex++;else{bad++;lastErr=r.status+' '+t.slice(0,80)}})}).catch(function(x){bad++;lastErr=String(x.message||x)}).then(nx)}
 nx().then(function(){var imsg='الصور: '+n(up)+' اترفعت'+(ex?'، '+n(ex)+' موجودة':'')+(bad?'، '+n(bad)+' فشلت ('+lastErr+')':'');if(!dj){BK.busy='';BK.msg=imsg;return render()}
  return MZ.body(dj).then(function(b){var j=JSON.parse(new TextDecoder().decode(b));return rpc('admin_restore_backup',{p_data:j})}).then(function(r){var ok=Object.keys(r.restored||{}),bd=Object.keys(r.failed||{});var tot=ok.reduce(function(s,k){return s+Number(r.restored[k]||0)},0);BK.busy='';var i312b=0,k312b=[];if(r&&r.inserted)Object.keys(r.inserted).forEach(function(k){var v=Number(r.inserted[k]||0);if(v>0){i312b+=v;k312b.push(k)}});var u312b=Math.max(0,tot-i312b);BK.msg=imsg+'\nالبيانات: '+n(i312b)+' صف جديد رجع'+(k312b.length?' في '+n(k312b.length)+' جدول ('+k312b.join('، ')+')':'')+'.'+(u312b?' اتحدّث '+n(u312b)+' صف في جداول المخزون والأسعار.':'')+(bd.length?'\nجداول فشلت: '+bd.join('، '):'')+((r&&r.missing&&r.missing.length)?'\nناقص في الملف: '+r.missing.join('، '):'');window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})})}).catch(function(e){BK.msg='';bkErr(e)})}
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!t.getAttribute||!t.getAttribute('data-bkzip'))return;var f=t.files&&t.files[0];t.value='';if(!f)return;var r=new FileReader();r.onload=function(){zAny(r.result)};r.readAsArrayBuffer(f)});
function zAny(buf){var u=new Uint8Array(buf.slice(0,4)),tx=new TextDecoder().decode(new Uint8Array(buf.slice(0,64))).replace(/^\uFEFF/,'').trim();
 if(u[0]===0x50&&u[1]===0x4b)return zRestore(buf);
 if(tx.charAt(0)==='{'){var j;try{j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf)).replace(/^\uFEFF/,''))}catch(e){BK.err='ملف JSON مش سليم';return render()}if(!j||!j.tables||j.app!=='almokhtar'){BK.err='الملف ده مش نسخة احتياطية من النظام';return render()}return bkRestore(j)}
 BK.err='الملف مش zip ولا JSON نسخة من النظام. لو نزلته من واتساب تأكد إنه مش اتحوّل لـ txt.';render()}
function zRestoreFile(f){var r=new FileReader();r.onload=function(){zAny(r.result)};r.readAsArrayBuffer(f)}
(function(){var o=vBak;vBak=function(){var s=o(),k='<h3 style="margin:14px 2px 6px">النسخ المحفوظة';var bx='<div class="box"><b>الصور (ملفات المنتجات والبنرات)</b><div class="mut" style="margin:4px 0 8px;line-height:1.8">نسخ Supabase اليومية بتحفظ قاعدة البيانات بس، مش الصور. نزّل الصور هنا بنفسك من وقت للتاني.</div><div class="row" style="gap:8px"><button class="btn" data-a="bkimg" '+(BK.busy?'disabled':'')+'>'+(BK.busy==='img'?'جاري...':'تنزيل كل الصور (zip)')+'</button><button class="btn am" data-a="bkfull" '+(BK.busy?'disabled':'')+'>'+(BK.busy==='full'?'جاري...':'بيانات العمل + صور (ZIP)')+'</button></div><label class="btn ghost" style="display:block;text-align:center;cursor:pointer;margin-top:8px">استعادة من ملف (zip أو JSON)<input type="file" accept=".zip,.json,application/zip,application/json" data-bkzip="1" style="display:none"></label><div class="mut" style="font-size:12px;margin-top:6px">الاستعادة بترفع الصور الناقصة بس وترجّع الصفوف الناقصة. حسابات الدخول (Auth) بتتصدّر كقائمة تعريف فقط ومبتترجعش من هنا.</div><div class="row" style="margin-top:10px;gap:10px"><span class="sp" style="font-size:13px"><b>تنزيل نسخة كاملة تلقائي</b><br><span class="mut">أول مرة تدخل فيها كل يوم على الجهاز ده. آخر مرة: '+(localStorage.getItem('mk_fullbk_ts')?new Date(Number(localStorage.getItem('mk_fullbk_ts'))).toLocaleString('ar-EG-u-nu-latn',{dateStyle:'medium',timeStyle:'short'}):'لسه')+'</span></span><button class="btn '+(afOn()?'':'ghost')+'" style="padding:8px 14px" data-a="aftog">'+(afOn()?'مفعّل':'متوقف')+'</button></div><div class="mut" style="font-size:12px;margin-top:6px">التنزيل بيروح لفولدر التنزيلات في الجهاز (المتصفح هو اللي يحدد المكان). على موبايل/متصفحات معينة ممكن يسأل أو يمنع التنزيل التلقائي، ولو حصل بيظهرلك زرار تنزيل تاني.</div><div data-bkmsg style="display:none"></div></div>';
 var i=s.indexOf(k);return i<0?s:s.slice(0,i)+bx+s.slice(i)}})();
window.MZ=MZ;window.zRestore=zRestore;
window.zAny=zAny;
document.addEventListener('click',function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest('[data-af]');if(!t)return;var k=t.getAttribute('data-af');if(k==='close')A.afclose();else if(k==='retry')A.afretry();else if(k==='run')A.afrun()});
/* one-time cleanup of the old shared session key (mk_asess was used by both admin and rep before) */
(function(){var lr=loadRole;
 if(MODE==='rep'&&!ST.sess){try{var old=localStorage.getItem('mk_asess');if(old&&!localStorage.getItem('mk_rmig')){ST.sess=JSON.parse(old);ST.legacy=1}}catch(e){}}
 loadRole=function(){return lr().then(function(){
  if(MODE==='admin'&&ST.sess&&ST.role==='rep'){try{if(!localStorage.getItem('mk_rsess'))localStorage.setItem('mk_rsess',JSON.stringify(ST.sess))}catch(e){}saveSess(null);ST.prof=null;ST.role=null;ST.err=''}
  else if(MODE==='rep'&&ST.legacy){ST.legacy=0;try{localStorage.setItem('mk_rmig','1')}catch(e){}if(ST.role==='rep')saveSess(ST.sess);else{ST.sess=null;ST.prof=null;ST.role=null;ST.err=''}}})}})();

/* ===== ext18: invoice print with logo, customer details, debt before/after, address, disclaimer ===== */
function pnLogo(){return '<svg class="logo" data-full="1" viewBox="0 0 64 64" width="64" height="64"><path d="M32 3l25 14v30L32 61 7 47V17z" fill="#1e2380" stroke="#22d3ee" stroke-width="3"/><text x="32" y="43" text-anchor="middle" font-size="30" font-weight="800" fill="#22d3ee" font-family="Arial">م</text></svg>'}
function pnDebt(k,d,cid){var sup=k==='b',id=cid;if(!id)return Promise.resolve(null);var g=function(q){return api('/rest/v1/'+q)};
 return Promise.all([g(sup?'buys?select=*&supplier_id=eq.'+id+'&limit=5000':'sales?select=*&customer_id=eq.'+id+'&limit=5000'),g('payments?select=*&kind=eq.'+(sup?'s':'c')+'&party_id=eq.'+id+'&limit=5000'),g('returns?select=*&kind=eq.'+(sup?'b':'s')+'&party_id=eq.'+id+'&limit=5000')]).then(function(r){
  var ev=[],isRet=d.t==='r',key=(isRet?'r':'s')+d.no;
  (r[0]||[]).forEach(function(x){if(x.cancelled)return;ev.push({d:x.d,ts:x.created_at,eff:Number(x.total),o:0,key:'s'+x.no});if(Number(x.paid)>0)ev.push({d:x.d,ts:x.created_at,eff:-Number(x.paid),o:1,key:'s'+x.no})});
  (r[1]||[]).forEach(function(p){if(p.cancelled)return;ev.push({d:p.d,ts:p.created_at,eff:-Number(p.amount),o:0,key:'p'})});
  (r[2]||[]).forEach(function(x){ev.push({d:x.d,ts:x.created_at,eff:-Number(x.total),o:0,key:'r'+x.no});if(x.refund!=='credit')ev.push({d:x.d,ts:x.created_at,eff:Number(x.total),o:1,key:'r'+x.no})});
  ev.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.ts<b.ts?-1:a.ts>b.ts?1:a.o-b.o)});
  var run=0,before=null,after=null;ev.forEach(function(e){if(e.key===key&&before===null)before=run;run+=e.eff;if(e.key===key)after=run});
  return before===null?null:{before:before,after:after,now:run}}).catch(function(){return null})}
function pnHtml(k,d,ctx){try{if(window.__INVHTML)return window.__INVHTML(k,d,ctx,'a4');}catch(e){}var items=d.items||[],sup=k==='b',isRet=d.t==='r',c=ctx.cust||{},s=ctx.set||{},db=ctx.debt;
 var title=sup?'فاتورة شراء':isRet?'مرتجع مبيعات':'فاتورة بيع';var party=sup?sname(d.supplier_id):cname(d.customer_id||d.party_id);
 var sub=0;items.forEach(function(l){sub+=l.q*l.price});var tot=Number(d.total!==undefined?d.total:sub);
 var css='@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;margin:0;padding:18px;color:#111;font-size:14px}.hd{display:flex;align-items:center;gap:14px;border-bottom:3px solid #1e2380;padding-bottom:12px}.hd .nm{flex:1}.hd h1{margin:0;color:#0a0c26;font-size:24px}.hd .ph{color:#555;margin-top:4px;font-size:13px}.ttl{background:#1e2380;color:#fff;border-radius:10px;padding:10px 14px;margin:14px 0;display:flex;justify-content:space-between;font-weight:bold}.cu{border:1px solid #d6d6d6;border-radius:10px;padding:8px 12px;line-height:1.6}.cu b{color:#0a0c26}.dbt{color:#b42318;font-weight:bold}table{width:100%;border-collapse:collapse;margin:14px 0}th{background:#e1e3f2;color:#0a0c26}td,th{border-bottom:1px solid #ddd;padding:8px;text-align:right}.tt{margin-right:auto;width:60%;margin-left:0}.tt div{display:flex;justify-content:space-between;padding:5px 0}.grand{font-size:20px;font-weight:bold;border-top:2px solid #1e2380;margin-top:4px;padding-top:8px!important}.after{background:#e1e4f4;border:1px solid #22d3ee;border-radius:8px;padding:8px 10px!important;margin-top:8px;font-weight:bold}.nt{margin-top:24px;display:flex;gap:12px;align-items:flex-start;background:#ebedf8;border:1px solid #ead9a8;border-right:6px solid #22d3ee;border-radius:10px;padding:12px 14px;page-break-inside:avoid}.nt b{color:#0a0c26;font-size:15px}.nt p{margin:4px 0 6px;line-height:1.9;font-size:13px;color:#333}.thx{font-size:12px;color:#1e2380;font-weight:bold}.sg{display:flex;justify-content:space-between;margin-top:26px;font-size:13px;color:#555}';
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(d.no)+'</title><style>'+css+'</style></head><body>'+
 '<div class="hd">'+pnLogo()+'<div class="nm"><h1>'+esc(s.name||'اورفكس Orvix')+'</h1>'+(s.phone?'<div class="ph">تليفون: '+esc(s.phone)+'</div>':'')+(s.addr?'<div class="ph">'+esc(s.addr)+'</div>':'')+'</div></div>'+
 '<div class="ttl"><span>'+title+' رقم '+esc(d.no)+'</span><span>التاريخ: '+esc(window.__D202?window.__D202(d.d):d.d)+'</span></div>'+
 '<div class="cu"><div><b>'+(sup?'المورد':'العميل')+':</b> '+esc(party)+'</div>'+(c.phone?'<div><b>تليفون العميل:</b> <span dir="ltr">'+esc(c.phone)+'</span></div>':'')+(c.addr?'<div><b>عنوان التسليم:</b> '+esc(c.addr)+'</div>':'')+(db?'<div><b>المديونية قبل الفاتورة:</b> <span class="dbt">'+n(db.before)+' ج</span></div>':'')+'</div>'+
 '<table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>'+items.map(function(l){return '<tr><td>'+esc(l.name)+'</td><td>'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+'</td><td>'+n(l.price)+'</td><td>'+n(l.q*l.price)+'</td></tr>'}).join('')+'</table>'+
 '<div class="tt">'+(Number(d.disc)>0?'<div><span>الخصم</span><span>'+n(d.disc)+' ج</span></div>':'')+'<div class="grand"><span>الإجمالي</span><span>'+n(tot)+' ج</span></div>'+(d.paid!==undefined&&!isRet?'<div><span>المدفوع</span><span>'+n(d.paid)+' ج</span></div><div><span>المتبقي من الفاتورة</span><span>'+n(tot-d.paid)+' ج</span></div>':'')+(db?'<div class="after"><span>المديونية بعد الفاتورة</span><span>'+n(db.after)+' ج</span></div>':'')+'</div>'+
 (sup?'':'<div class="nt"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="#1e2380"/><path d="M8 12l3 3 5-6" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><div><b>إقرار الاستلام</b><p>نرجو مراجعة البضاعة وعدّها بحضور المندوب لحظة التسليم. باستلام الأصناف تنتقل مسؤولية حفظها ونقلها وتخزينها إلى المستلم، ولا تتحمل الشركة أي تلف أو كسر يحدث بعد التسليم.</p><div class="thx">نشكر لكم ثقتكم في اورفكس Orvix</div></div></div><div class="sg"><span>توقيع المستلم: ..........................</span><span>توقيع المندوب: ..........................</span></div>')+
 '<script>setTimeout(function(){window.print()},500)<\/script></body></html>'}
A.xprint=function(d,doc){var v=(doc&&doc.items)?doc:X.sv,k=d.k,w=inlineWindow69();if(!w){ST.err='المتصفح منع نافذة الطباعة';return render()}
 w.document.write('<!doctype html><meta charset="utf-8"><body dir="rtl" style="font-family:Tahoma;padding:30px">جاري تجهيز الفاتورة...</body>');
 var cid=k==='b'?null:(v.customer_id||v.party_id),cu=cid?(ST.custs||[]).filter(function(x){return String(x.id)===String(cid)})[0]:null,cust={};
 if(cu){cust.phone=cu.phone;cust.addr=cu.addr;var cp=(ST.cacc||[]).filter(function(x){return String(x.ledger_id)===String(cu.id)})[0];if(cp){cust.addr=cust.addr||cp.addr||(cp.addrs&&cp.addrs[0]&&(cp.addrs[0].addr||cp.addrs[0].text||cp.addrs[0]))||'';cust.phone=cust.phone||cp.phone}}
 var sp=(X.set&&X.set.name!==undefined)?Promise.resolve(X.set):api('/rest/v1/settings?select=*&id=eq.1').then(function(r){return r&&r[0]||{}}).catch(function(){return {}});
 Promise.all([sp,pnDebt(k,v,cid)]).then(function(r){var h;try{h=pnHtml(k,v,{set:r[0],cust:cust,debt:r[1]})}catch(e){h='<body>'+esc(String(e))}w.document.open();w.document.write(h);w.document.close()})};
window.pnHtml=pnHtml;

/* ===== ext19: period closing (تقفيل الفترة): opening rows in statements/treasury, closing screen, restore guard ===== */
KL.opening=['رصيد أول المدة','🏁','in'];
function dt60(v){var s=String(v==null?'':v).trim();var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s);if(m)return m[3]+'/'+m[2]+'/'+m[1];m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(s);if(m){var a=+m[1],b=+m[2],d1,m1;if(a>12){d1=a;m1=b}else{d1=b;m1=a}return ('0'+d1).slice(-2)+'/'+('0'+m1).slice(-2)+'/'+m[3]}return s}
function stBuild(){var s=X.st,ev=[],sup=s.k==='s';
 (sup?s.buys:s.sales).forEach(function(r){if(r.cancelled)return;ev.push({d:r.d,ts:r.created_at,eff:Number(r.total),lbl:(sup?'فاتورة شراء رقم ':'فاتورة مبيعات رقم ')+r.no,cash:Number(r.paid)>=Number(r.total)&&Number(r.total)>0,o:0});if(Number(r.paid)>0)ev.push({d:r.d,ts:r.created_at,eff:-Number(r.paid),lbl:'دفعة كاش مع الفاتورة '+r.no,cash:true,o:1})});
 s.pays.forEach(function(p){ev.push({d:p.d,ts:p.created_at,eff:-Number(p.amount),lbl:(sup?'سند صرف':'سند قبض')+(p.no?' '+p.no:'')+(p.note?' - '+p.note:''),o:0})});
 s.rets.forEach(function(r){if(r.cancelled||r.cancelled_at)return;ev.push({d:r.d,ts:r.created_at,eff:-Number(r.total),lbl:(sup?'مرتجع مشتريات رقم ':'مرتجع مبيعات رقم ')+r.no,o:0});if(r.refund!=='credit')ev.push({d:r.d,ts:r.created_at,eff:Number(r.total),lbl:'رد نقدي لمرتجع '+r.no,cash:true,o:1})});
 if(s.ob&&Number(s.ob.amount)!==0)ev.push({d:s.ob.d,ts:'0',eff:Number(s.ob.amount),lbl:'رصيد افتتاحي (تقفيل '+s.ob.d+')',o:-1});
 ev.sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:(a.ts<b.ts?-1:a.ts>b.ts?1:a.o-b.o)});
 var open=0,run=0,rows=[];ev.forEach(function(e){if(s.from&&e.d<s.from){open+=e.eff}});run=open;
 ev.forEach(function(e){if(s.from&&e.d<s.from)return;if(s.to&&e.d>s.to)return;run+=e.eff;e.bal=run;rows.push(e)});
 return{open:open,rows:rows.map(function(x){try{x.d=dt60(x.d)}catch(e){};return x}),close:run,all:ev.reduce(function(t,e){return t+e.eff},0)}}
(function(){var oL=stLoad;stLoad=function(){var s=X.st;if(s)s.ob=null;var p=oL();if(s)rpc('get_opening',{p_kind:s.k==='s'?'s':'c',p_party:+s.id}).then(function(o){s.ob=o||null;s.obErr=0;render()}).catch(function(e){s.ob=null;s.obErr=1;window.__LOADERR='الرصيد الافتتاحي مش متاح ('+String((e&&e.message)||e||'')+')';render()});return p}})();
/* restoring a backup that is older than the latest closing needs an explicit yes */
(function(){var oR=rpc;rpc=function(nm,b){var p=oR(nm,b);if(nm!=='admin_restore_backup'||(b&&b.p_force))return p;return p.catch(function(e){if(/backup_before_closing/.test(String(e&&e.message))){if(confirm('النسخة دي أقدم من آخر تقفيل. لو كملت، التقفيل الأحدث هيتلغي والفواتير القديمة هترجع، وكل اللي اتسجل بعد النسخة وبعد التقفيل هيفضل زي ما هو. تكمّل؟'))return oR(nm,{p_data:b.p_data,p_force:true});throw new Error('تم إلغاء الاستعادة')}throw e})}})();
/* patch312: the restore screen tells the truth about the file before and after */
(function(){var oR=rpc,M312=null;
 function meta312(){return oR('admin_backup_meta',{}).then(function(m){M312=m;return m})}
 function j312(a){return (a||[]).join('، ')}
 rpc=function(nm,b){if(nm!=='admin_restore_backup')return oR(nm,b);
  return meta312().then(function(m){
   var tabs=(b&&b.p_data&&b.p_data.tables)||{},have=Object.keys(tabs),exp=(m&&m.tables)||[],cnt=(m&&m.counts)||{};
   var miss=exp.filter(function(t){return have.indexOf(t)<0});
   var gone=have.filter(function(t){return !(tabs[t]&&tabs[t].length)&&Number(cnt[t]||0)>0});
   var msg='الجداول في الملف: '+have.length+' من '+exp.length+'.';
   if(miss.length)msg+='\nناقص في الملف: '+j312(miss);
   if(gone.length)msg+='\nفاضي في الملف وفيه بيانات عندك: '+gone.map(function(t){return t+' ('+n(cnt[t])+')'}).join('، ');
   msg+='\n\nالموجود مش هيتمسح. اللي هيتغيّر: كميات المخزون وأسعار المخازن هترجع لقيم النسخة ('+j312(m&&m.overwrite)+').';
   msg+='\n\nتكمّل؟';
   if(!confirm(msg))throw new Error('تم إلغاء الاستعادة');
   return oR(nm,b);
  });
 }})();

var CL={last:'',pend:false,open:false,date:'',pre:null,err:'',busy:'',msg:'',bid:0,dl:'',done:null,list:null,note:''};
function clCairo(add){var d=new Date(Date.now()+add*864e5);try{return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}catch(e){return d.toISOString().slice(0,10)}}
function clMax(){return clCairo(-1)}
function clMin(){if(!CL.last)return '2018-01-01';var d=new Date(CL.last+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10)}
function clOk(v){return /^\d{4}-\d{2}-\d{2}$/.test(v||'')&&v>=clMin()&&v<=clMax()}
var CLMN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
function clP(v){var a=(v||'').split('-');return{y:+a[0],m:+a[1],d:+a[2]}}
function clPad(x){return ('0'+x).slice(-2)}
function clDim(y,m){return new Date(y,m,0).getDate()}
function clSel(){var mn=clP(clMin()),mx=clP(clMax()),c=clP(CL.date);if(!clOk(CL.date))c=mx;
 var y0=mn.y,y1=mx.y,m0=c.y===mn.y?mn.m:1,m1=c.y===mx.y?mx.m:12,d0=(c.y===mn.y&&c.m===mn.m)?mn.d:1,d1=(c.y===mx.y&&c.m===mx.m)?mx.d:clDim(c.y,c.m),o=function(a,b,sel,f){var h='';for(var i=a;i<=b;i++)h+='<option value="'+i+'"'+(i===sel?' selected':'')+'>'+f(i)+'</option>';return h};
 var ys='';for(var y=y1;y>=y0;y--)ys+='<option value="'+y+'"'+(y===c.y?' selected':'')+'>'+y+'</option>';
 return '<div class="row" style="gap:8px"><div class="sp"><div class="mut" style="font-size:11px">السنة</div><select id="cl_y">'+ys+'</select></div><div class="sp"><div class="mut" style="font-size:11px">الشهر</div><select id="cl_m">'+o(m0,m1,c.m,function(i){return i+' - '+CLMN[i-1]})+'</select></div><div class="sp"><div class="mut" style="font-size:11px">اليوم</div><select id="cl_d">'+o(d0,d1,Math.min(Math.max(c.d,d0),d1),function(i){return i})+'</select></div></div>'}
function clDef(){var d=new Date(),x=new Date(d.getFullYear(),d.getMonth(),0);return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2)}
function clErr(e){var m=String((e&&e.message)||e||'');var t=/date_not_past/.test(m)?'تاريخ التقفيل لازم يكون قبل النهارده':/date_before_last_close:?(\S*)/.test(m)?'فيه تقفيل قبل كده لحد '+(m.match(/date_before_last_close:?\s*([0-9-]+)/)||[])[1]+'. اختار تاريخ بعده':/bad_confirmation/.test(m)?'الجملة المكتوبة مش مطابقة':/backup_required/.test(m)?'لازم تنزّل النسخة الكاملة الأول (ممكن تكون عدّت 3 ساعات، نزّلها تاني)':/close_mismatch/.test(m)?'الأرصدة اتغيّرت في الحساب فالتقفيل اتلغى ومفيش حاجة اتمسحت. ابعت لي الرسالة دي':/not allowed|42501/.test(m)?'التقفيل للأدمن بس':/function|schema|404/i.test(m)?'الشاشة دي مش متاحة دلوقتي — كلّم الدعم.':tr(m);return t}
function clBlock(){if(!CL.open)return '';var p=CL.pre,c=p&&p.carry,dl=p&&p.delete,k=p&&p.keep,ok=!!(CL.bid&&CL.dl&&p);var want='تقفيل '+CL.date;
 var row=function(a,b){return '<div class="row"><span class="sp">'+a+'</span><b>'+b+'</b></div>'};
 var body='<div class="box"><div class="mut" style="line-height:1.9">التقفيل بيرحّل الأرصدة بس (عملاء، موردين، خزنة، مخزون) كرصيد افتتاحي، وبيمسح الفواتير والحركات لحد التاريخ ده. <b>مفيش رجوع غير باستعادة النسخة اللي هتتنزّل.</b></div></div>'+
 '<div class="box"><label class="lbl">تاريخ التقفيل (آخر يوم في الفترة)</label>'+clSel()+'<div class="mut" style="font-size:12px;margin-top:6px">التاريخ المختار: <b dir="ltr">'+esc(CL.date)+'</b><br>المسموح: من '+clMin()+' إلى '+clMax()+(CL.last?' (آخر تقفيل '+esc(CL.last)+')':'')+'. تقدر ترجع لأي شهر أو سنة سابقة.</div><button class="btn am" style="margin-top:8px" data-a="xclpre" '+(CL.busy?'disabled':'')+'>معاينة</button></div>'+(CL.err?'<div class="err">'+esc(CL.err)+(CL.err2?'<div style="font-size:11px;opacity:.8;margin-top:4px;direction:ltr;text-align:left">'+esc(CL.err2)+'</div>':'')+'</div>':'');
 if(p&&!CL.done){body+='<div class="box"><b>اللي هيتساب كرصيد افتتاحي (يوم '+esc(p.date)+')</b><div class="hr"></div>'+
  row('مديونية عملاء ('+n(c.customers_debit_n)+' عميل)',n(c.customers_debit)+' ج')+(c.customers_credit_n?row('أرصدة دائنة للعملاء ('+n(c.customers_credit_n)+')',n(c.customers_credit)+' ج'):'')+
  row('مستحق لموردين ('+n(c.suppliers_owed_n)+' مورد)',n(c.suppliers_owed)+' ج')+(Number(c.suppliers_prepaid)?row('مدفوع مقدم لموردين',n(c.suppliers_prepaid)+' ج'):'')+
  row('رصيد الخزنة',n(c.cash)+' ج')+row('المخزون ('+n(c.products)+' صنف)',n(c.units)+' قطعة • '+n(c.stock_value)+' ج بالتكلفة')+
  (c.top_customers&&c.top_customers.length?'<div class="hr"></div><div class="mut" style="font-size:12px">أعلى أرصدة عملاء: '+c.top_customers.map(function(x){return esc(x.name)+' '+n(x.amt)}).join(' • ')+'</div>':'')+'</div>'+
  '<div class="box"><b style="color:#b91c1c">اللي هيتمسح (لحد '+esc(p.date)+')</b><div class="hr"></div>'+
  row('فواتير بيع',n(dl.sales)+' (إجمالي '+n(dl.sales_total)+' ج)')+row('فواتير شراء',n(dl.buys)+' (إجمالي '+n(dl.buys_total)+' ج)')+row('مرتجعات',n(dl.returns))+row('سندات قبض وصرف',n(dl.payments))+row('مصروفات',n(dl.expenses))+row('طلبات مكتملة/ملغية',n(dl.orders))+row('حركات مخزون وجرد',n(dl.stock_moves)+' / '+n(dl.stock_counts))+'</div>'+
  '<div class="box"><b>هيفضل زي ما هو</b><div class="hr"></div>'+row('طلبات لسه مفتوحة',n(k.open_orders))+row('فواتير بعد التاريخ',n(Number(k.sales_after)+Number(k.buys_after)))+row('سندات بعد التاريخ',n(k.payments_after))+
  '<div class="mut" style="font-size:12px;margin-top:6px;line-height:1.8">المناديب: مفيش رصيد مخزّن للمندوب في النظام، وتقارير المناديب بتبدأ من الصفر بعد التقفيل. اتأكد إن عمولات المناديب اتصفّت قبل التقفيل'+(p.reps&&p.reps.length?': '+p.reps.map(function(r){return esc(r.name)+' '+n(r.orders)+' طلب'}).join(' • '):'')+'.</div></div>'+
  '<div class="box"><b>1) نسخة كاملة (إجباري)</b><div class="mut" style="margin:4px 0 8px;font-size:13px">بتتنزّل على جهازك قبل أي مسح. التقفيل مش هيشتغل من غيرها.</div><button class="btn am" data-a="xclbk" '+(CL.busy?'disabled':'')+'>'+(CL.busy==='bk'?'جاري...':CL.dl?'نزّل نسخة تاني':'نزّل النسخة الكاملة')+'</button>'+(CL.dl?'<div style="color:#1e2380;margin-top:6px;font-size:13px">✓ اتنزّلت: '+esc(CL.dl)+' (راجع إنها موجودة في التنزيلات)</div>':'')+'<div class="mut" data-clmsg="1" style="font-size:12px;margin-top:4px">'+esc(CL.msg)+'</div></div>'+
  '<div class="box"><b>2) تنفيذ</b><div class="mut" style="margin:4px 0 6px;font-size:13px">النسخة الكاملة بتتنزّل تلقائي قبل التقفيل لو مش موجودة.</div><input id="cl_note" placeholder="ملاحظة (اختياري)" style="margin-top:6px" value="'+esc(CL.note)+'"><button class="btn" id="cl_go" data-a="xclgo" style="margin-top:8px;background:#b91c1c" '+(CL.busy?'disabled':'')+'>نفّذ التقفيل</button>'+'</div>'}
 if(CL.done){var d=CL.done;body+='<div class="box" style="background:#e9eaf6"><b>✓ تم التقفيل لحد '+esc(d.date)+'</b><div class="mut" style="line-height:1.9;margin-top:6px">اتمسح: '+n(d.deleted.sales)+' فاتورة بيع، '+n(d.deleted.buys)+' شراء، '+n(d.deleted.payments)+' سند، '+n(d.deleted.expenses)+' مصروف. الأرصدة والخزنة والمخزون اتراجعت قبل الحفظ وطلعت متطابقة.</div></div>'}
 if(CL.list&&CL.list.length)body+='<div class="box"><b>تقفيلات سابقة</b>'+CL.list.map(function(x){return '<div class="mut" style="margin-top:6px">'+esc(x.close_date)+' • خزنة '+n(x.summary&&x.summary.cash)+' ج'+(x.note?' • '+esc(x.note):'')+'</div>'}).join('')+'</div>';
 return '<div class="sheet" data-a="closecl"><div data-stop="1"><h2 style="margin-top:0">تقفيل الفترة</h2>'+body+'<button class="btn ghost" style="margin-top:8px" data-a="closecl">إغلاق</button></div></div>'}
(function(){var o=vBak;vBak=function(){var s=o(),card='<div class="box"><b>تقفيل الفترة (شهري / سنوي)</b><div class="mut" style="margin:4px 0 8px;line-height:1.8">بيرحّل الأرصدة كرصيد افتتاحي ويمسح الفواتير القديمة. بيطلب نسخة كاملة الأول.</div><button class="btn" data-a="xclo">فتح شاشة التقفيل</button></div>',k='<h3 style="margin:14px 2px 6px">النسخ المحفوظة',i=s.indexOf(k);return (i<0?s+card:s.slice(0,i)+card+s.slice(i))+clBlock()}})();
A.xclo=function(){CL.open=true;CL.date=CL.date||clDef();if(!clOk(CL.date))CL.date=clMax();CL.pre=null;CL.err='';CL.done=null;CL.bid=0;CL.dl='';CL.msg='';api('/rest/v1/period_closings?select=*&order=close_date.desc').then(function(l){CL.list=l;CL.last=l&&l.length?l[0].close_date:'';CL.err2=0;if(!clOk(CL.date))CL.date=clMax();render()}).catch(function(e){CL.list=null;CL.err2=1;window.__LOADERR='فترات التقفيل مش متاحة ('+String((e&&e.message)||e||'')+')';render()});render()};
A.closecl=function(){CL.open=false;render()};
A.xclpre=function(){var e=document.getElementById('cl_date');if(e&&e.value)CL.date=e.value;CL.err='';CL.err2='';if(!clOk(CL.date)){CL.err='اختار تاريخ من '+clMin()+' إلى '+clMax();return render()}CL.pre=null;CL.bid=0;CL.dl='';CL.busy='pre';render();rpc('admin_close_preview',{p_date:CL.date}).then(function(r){CL.pre=r;CL.busy='';render()}).catch(function(e){CL.busy='';CL.err=clErr(e);render()})};
A.xclbk=function(){if(CL.busy)return;CL.busy='bk';CL.err='';CL.err2='';CL.msg='جاري أخذ النسخة...';render();rpc('admin_backup_now',{p_kind:'close',p_keep:3}).then(function(b){if(!b||!b.id)throw new Error('backup');CL.bid=b.id;return bkRun(b.id,function(st){CL.msg='بناء النسخة: '+n(st.tables_done)+' من '+n(st.tables_total)+' جدول';var el=document.querySelector('[data-clmsg]');if(el)el.textContent=CL.msg})}).then(function(){return fullBuild(function(i,t){CL.msg='تحميل الصور '+i+' من '+t;var el=document.querySelector('[data-clmsg]');if(el)el.textContent=CL.msg})}).then(function(r){zSave(r.blob,r.name);window.__lastFull=r;CL.dl=r.name;CL.busy='';CL.msg=fullMsg(r);render()}).catch(function(e){CL.busy='';CL.bid=0;CL.dl='';CL.msg='';var _m=String((e&&e.message)||e||'');CL.err=/DELETE requires a WHERE clause/i.test(_m)?'تنظيف النسخ القديمة محتاج تصليح على السيرفر، والنسخة ما اتنزلتش. متكملش تقفيل قبل ما تتحل.':/close_mismatch/.test(_m)?'الأرصدة اتغيرت أثناء الحساب، جرّب معاينة تاني.':'تعذر أخذ النسخة الكاملة.';CL.err2=_m;render()})};
A.xclgo=function(){if(CL.busy==='go')return;var nt=document.getElementById('cl_note');CL.note=nt?nt.value:'';var txt='تقفيل '+CL.date;CL.busy='go';CL.err='';render();
 rpc('admin_close_period',{p_date:CL.date,p_confirm:txt,p_backup_id:CL.bid,p_note:CL.note}).then(function(r){CL.busy='';CL.done=r;CL.pre=null;CL.bid=0;try{A.xclbk()}catch(e){}return api('/rest/v1/period_closings?select=*&order=close_date.desc').then(function(l){CL.list=l}).catch(function(){})}).then(function(){return loadAll()}).then(function(){render()}).catch(function(e){CL.busy='';CL.err=clErr(e);render()})};
document.addEventListener('input',function(ev){var t=ev.target;if(!t||t.id!=='cl_conf')return;var b=document.getElementById('cl_go'),w='تقفيل '+CL.date,v=t.value.trim().replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)});if(b)b.style.opacity=v===w?'1':'.55'});
document.addEventListener('change',function(ev){var t=ev.target;if(!t||!/^cl_[ymd]$/.test(t.id||''))return;var g=function(k){var e=document.getElementById(k);return e?+e.value:0},y=g('cl_y'),m=g('cl_m'),d=g('cl_d'),mn=clP(clMin()),mx=clP(clMax());
 if(y===mn.y&&m<mn.m)m=mn.m;if(y===mx.y&&m>mx.m)m=mx.m;var dm=clDim(y,m);if(d>dm)d=dm;if(d<1)d=1;var v=y+'-'+clPad(m)+'-'+clPad(d);if(v<clMin())v=clMin();if(v>clMax())v=clMax();
 CL.date=v;CL.pre=null;CL.bid=0;CL.dl='';CL.err='';CL.pend=false;render()});
/* never re-render while the date picker is open (a render would close it and put the old value back) */
/* ===== ext20: طباعة كل الشاشات + بطاقات المستخدمين + تفاصيل قيمة المخزون بالقسم + إعلانات البوب-أب ===== */
function prnBtn(t){return '<button type="button" class="btn ghost" style="width:auto;padding:10px 16px;margin:0 0 10px" data-a="pgprint" data-t="'+t+'">🖨️ طباعة</button>'}
function pgPrintHtml(title){var _all=document.querySelectorAll('.page'),pgs=[];for(var _i=0;_i<_all.length;_i++){var _e=_all[_i],_skip=false;try{if(_e.closest&&_e.closest('#whtr,#supf163,.dov,.sheet'))_skip=true}catch(_q){}if(!_skip){try{for(var _p=_e;_p&&_p.nodeType===1;_p=_p.parentElement){var _cs=getComputedStyle(_p);if(!_cs||_cs.display==='none'||_cs.visibility==='hidden'){_skip=true;break}}}catch(_w){}}if(!_skip)pgs.push(_e)}if(!pgs.length)return '';
 var body='';pgs.forEach(function(pg){var c=pg.cloneNode(true);
  c.querySelectorAll('button,.chips,.err,.sheet,script,.pwap,#pwabar,.stepper').forEach(function(x){x.remove()});
  c.querySelectorAll('input,textarea').forEach(function(x){var s=document.createElement('div');s.style.cssText='font-weight:700;padding:2px 0';s.textContent=x.value||'';x.replaceWith(s)});
  c.querySelectorAll('select').forEach(function(x){var s=document.createElement('div');s.style.cssText='font-weight:700;padding:2px 0';s.textContent=(x.options&&x.selectedIndex>=0)?x.options[x.selectedIndex].text:'';x.replaceWith(s)});
  body+=c.innerHTML});
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>'+esc(title)+'</title><style>body{font-family:Tahoma,Arial;padding:18px;color:#111}h1{margin:0 0 2px;color:#0a0c26;font-size:20px}h2{font-size:17px;margin:10px 0 6px}h3{font-size:14px;margin:12px 0 6px}.box{border:1px solid #ddd;border-radius:8px;padding:10px;margin:8px 0;page-break-inside:avoid}.row{display:flex;justify-content:space-between;gap:8px;padding:3px 0;flex-wrap:wrap}.sp{flex:1}.mut{color:#666;font-size:12px}.total{font-size:20px;font-weight:700}.hr{border-top:1px solid #ddd;margin:6px 0}.st{border:1px solid #999;border-radius:10px;padding:1px 6px;font-size:11px}img{max-width:70px;max-height:70px}.empty{color:#666}</style></head><body><h1>اورفكس Orvix</h1><div class="mut">'+esc(title)+' • طُبع: '+new Date().toLocaleString('ar-EG-u-nu-latn')+'</div>'+body+'<script>setTimeout(function(){window.print()},300)<\/script></body></html>'}
A.pgprint=function(d){var t=d.t||'';if(!t){var h=document.querySelector('.page h2');t=h?h.textContent:'طباعة'}var w=inlineWindow69();if(w){w.document.write(pgPrintHtml(t));w.document.close()}else toast('المتصفح منع نافذة الطباعة')};
function addPrn(fn,title){return function(){var h=fn.apply(null,arguments);var i=h.indexOf('<div class="page">');if(i<0)return h;return h.slice(0,i+18)+prnBtn(title)+h.slice(i+18)}}
vSum=addPrn(vSum,'ملخص التطبيق');
vProd=addPrn(vProd,'المنتجات والمخزون');
vCount=addPrn(vCount,'جرد المخزون');
vOrd0=addPrn(vOrd0,'الطلبات');
vSale=addPrn(vSale,'فواتير البيع');
vBuy=addPrn(vBuy,'فواتير الشراء');
vSup=addPrn(vSup,'الموردين');
(function(){var vMoneyP=vMoney;vMoney=function(){var t={tr:'كشف الخزنة',ex:'تقرير المصروفات',pv:'سندات الصرف',rc:'سندات القبض'}[X.ms]||'الخزينة';return addPrn(vMoneyP,t)()}})();
(function(){var rrHeadP=rrHead;rrHead=function(dates){return rrHeadP(dates)+prnBtn('التقارير')}})();
/* بطاقة حساب مستخدم */
function userCardHtml(u,pw){function row(k,v,cls){return '<div class="row"><span class="sp mut">'+k+'</span><b'+(cls?' class="'+cls+'"':'')+'>'+esc(v||'—')+'</b></div>'}
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>بطاقة حساب</title><style>body{font-family:Tahoma,Arial;padding:24px;color:#111;max-width:430px;margin:auto}h1{margin:0 0 2px;color:#0a0c26;font-size:22px}.card{border:2px solid #0a0c26;border-radius:14px;padding:16px;margin-top:14px}.row{display:flex;justify-content:space-between;gap:10px;padding:9px 0;border-bottom:1px dashed #ddd}.mut{color:#666;font-size:13px}.pw{font-size:20px;letter-spacing:1px}.foot{margin-top:14px;font-size:12px;color:#666;line-height:1.9}</style></head><body><h1>اورفكس Orvix</h1><div class="mut">بطاقة حساب مستخدم • طُبعت: '+new Date().toLocaleString('ar-EG-u-nu-latn')+'</div><div class="card">'+row('الاسم',u.name)+row('الوظيفة',roleLbl(u.role))+row('اسم المستخدم / الإيميل',u.email)+row('الموبايل',u.phone)+row('العنوان',u.addr)+'<div class="row"><span class="sp mut">كلمة السر</span><b class="pw">'+esc(pw||'—')+'</b></div></div><div class="foot">'+(pw?'سلّم البطاقة دي للمستخدم ومتسيبهاش مفتوحة قدام حد.':'كلمة السر مش بتتخزن مقروءة — بتظهر في البطاقة وقت تعيينها أو تغييرها بس.')+'</div><script>setTimeout(function(){window.print()},300)<\/script></body></html>'}
function pwkBox(){var k=ST.pwk;if(!k)return '';return '<div class="box" style="background:#e9eaf6;border:1px solid #f2c94c"><b>✓ اتغيرت كلمة سر '+esc(k.name||k.email)+'</b><div class="mut" style="margin-top:4px">اطبع بطاقة الحساب بكلمة السر الجديدة دلوقتي — مش هتظهر تاني بعد ما تقفل ده.</div><div class="row" style="gap:8px;margin-top:8px"><button class="btn am sp" data-a="upwcard">🖨️ طباعة البطاقة بكلمة السر</button><button class="btn ghost" data-a="upwdone" style="width:auto;padding:12px 16px">تمام</button></div></div>'}
(function(){var vUsersP=vUsers;vUsers=function(){var h=vUsersP();var i=h.indexOf('<div class="page">');if(i>=0)h=h.slice(0,i+18)+pwkBox()+prnBtn('قائمة المستخدمين')+h.slice(i+18);
 return h.replace('<button class="btn" data-a="usave">حفظ البيانات</button>','<button class="btn" data-a="usave">حفظ البيانات</button><button class="btn ghost" style="margin-top:8px" data-a="ucard">🖨️ طباعة بطاقة الحساب</button>')}})();
A.ucard=function(){var u=ST.eu;if(!u)return;var w=inlineWindow69();if(w){w.document.write(userCardHtml(u,null));w.document.close()}else toast('المتصفح منع نافذة الطباعة')};
A.upwcard=function(){var k=ST.pwk;if(!k)return;var w=inlineWindow69();if(w){w.document.write(userCardHtml(k,k.pw));w.document.close()}else toast('المتصفح منع نافذة الطباعة')};
A.upwdone=function(){ST.pwk=null;render()};
A.upw=function(){var p=val('x_pw');if(p.length<6){ST.err='كلمة السر 6 حروف على الأقل';return render()}var u=ST.eu;rpc('admin_user_set_password',{p_id:u.id,p_pass:p}).then(function(){ST.err='';ST.eu=null;ST.pwk={name:u.name,email:u.email,phone:u.phone,role:u.role,addr:u.addr||'',pw:p};toast('تم تغيير كلمة السر');render()}).catch(fail)};
/* تفاصيل قيمة المخزون بالقسم */
function vInvRpt(){var h=rrHead(false);
 if(RR.cat){var l=ST.prods.filter(function(p){return (p.cat||'عام')===RR.cat});var tot=0;
  var rows=l.map(function(p){var line=p.stock*Number(p.cost||0);tot+=line;return '<div class="box" style="padding:12px;cursor:pointer" data-a="xcard" data-id="'+p.id+'"><div class="row"><b class="sp">'+esc(p.name)+'</b><b>'+n(line)+' ج</b></div><div class="mut">المتاح: '+__WH201(p,p.stock)+' • سعر الشراء: '+n(p.cost||0)+' ج • سعر البيع: '+n(p.piece_price||0)+' ج</div></div>'}).join('');
  return '<div class="page"><h2>التقارير</h2>'+h+'<button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xrcat" data-c="">‹ رجوع لكل الأقسام</button><h3 style="margin:6px 4px">قسم: '+esc(RR.cat)+' ('+l.length+' صنف)</h3>'+(rows||'<div class="empty">مفيش أصناف في القسم ده</div>')+'<div class="box"><div class="row"><span class="sp"><b>إجمالي تكلفة شراء القسم</b></span><b class="total">'+n(tot)+' ج</b></div></div></div>'}
 var by={},tot=0,ret=0;ST.prods.forEach(function(p){var v=p.stock*Number(p.cost||0),r=p.stock*Number(p.piece_price||0);var k=p.cat||'عام';by[k]=(by[k]||0)+v;tot+=v;ret+=r});
 var b='<div class="box"><div class="row"><span class="sp">قيمة المخزون بالتكلفة</span><b class="total">'+n(tot)+' ج</b></div><div class="row mut"><span class="sp">بسعر البيع تقريباً</span><span>'+n(ret)+' ج</span></div></div>'+Object.keys(by).sort(function(a,c){return by[c]-by[a]}).map(function(k){return '<div class="box" style="padding:12px;cursor:pointer" data-a="xrcat" data-c="'+esc(k)+'"><div class="row"><b class="sp">'+esc(k)+'</b><b>'+n(by[k])+' ج</b></div><div class="mut" style="font-size:11px">اضغط لعرض أصناف القسم ‹</div></div>'}).join('');
 return '<div class="page"><h2>التقارير</h2>'+h+b+'</div>'}
(function(){var vRptP=vRpt;vRpt=function(){if(RR.sub==='inv')return vInvRpt();return vRptP()}})();
A.xrcat=function(d){RR.cat=d.c||null;render()};
(function(){var x0=A.xrsub;A.xrsub=function(d){RR.cat=null;x0(d)}})();
/* إعلانات البوب-أب (تظهر عند فتح تطبيق العميل) */
function loadPops(){return api('/rest/v1/popups?select=*&order=sort,id').then(function(r){ST.pops=r||[];render()}).catch(function(e){ST.pops=[];if(!/popups|schema cache|404/i.test(e.message))ST.err=tr(e.message);else ST.poperr='العروض مش متاحة دلوقتي — كلّم الدعم.';render()})}
function vidBlock(id,folder,url){return '<div class="upb"><div class="row" style="gap:10px;align-items:center"><div class="box" style="padding:10px;margin:0;width:84px;height:84px;display:flex;align-items:center;justify-content:center;font-size:26px;flex:none">'+(url?'🎬':'📹')+'</div><div class="sp" style="display:flex;flex-direction:column;gap:6px"><label class="btn ghost" style="margin:0;text-align:center;cursor:pointer;padding:8px 4px">🎬 اختار فيديو<input type="file" accept="video/*" data-upv="'+id+'" data-f="'+folder+'" style="display:none"></label><button type="button" class="btn ghost" data-a="upclear" data-t="'+id+'" style="padding:6px">حذف الفيديو</button></div></div><div class="mut">فيديو قصير (حوالي 30 ثانية) بحد أقصى 10 ميجا — أكبر من كده الرفع هيرفض</div><div class="mut" id="'+id+'_st"></div><input id="'+id+'" dir="ltr" placeholder="أو الصق رابط فيديو" value="'+esc(url)+'" style="margin-top:6px"></div>'}
function doVidUpload(inp){var f=inp.files&&inp.files[0],id=inp.getAttribute('data-upv'),folder=inp.getAttribute('data-f');if(!f)return;inp.value='';
 if(!/^video\//.test(f.type))return upStatus(id,'اختار ملف فيديو',1);
 if(f.size>10*1024*1024)return upStatus(id,'الفيديو أكبر من 10 ميجا — صغّره (حوالي 30 ثانية كحد أقصى)',1);
 upStatus(id,'جاري رفع الفيديو ('+Math.round(f.size/1024/1024*10)/10+' ميجا)...');
 var ext=String(f.name.split('.').pop()||'mp4').toLowerCase().replace(/[^a-z0-9]/g,'')||'mp4';
 var path=folder+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
 var tok=(ST.sess&&ST.sess.access_token)||KEY;
 fetch(SB+'/storage/v1/object/media/'+path,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+tok,'Content-Type':f.type||'video/mp4','x-upsert':'false','cache-control':'max-age=31536000'},body:f}).then(function(r){if(!r.ok)return r.text().then(function(t){upDiag(id,r.status,t)});upSet(id,SB+'/storage/v1/object/public/media/'+path);upStatus(id,'تم رفع الفيديو. اضغط حفظ.')}).catch(function(e){upStatus(id,'تعذر رفع الفيديو: '+String((e&&e.message)||e).slice(0,120),1)})}
document.addEventListener('change',function(ev){var t=ev.target;if(t&&t.getAttribute&&t.getAttribute('data-upv'))doVidUpload(t)});
function popForm(){var e=ST.epop;if(!e)return '';var lk=e.link_kind||'none';
 var lkBtns=[['none','بدون زر'],['product','منتج'],['offer','عرض'],['url','رابط']].map(function(x){return '<button data-a="poplk" data-v="'+x[0]+'" class="'+(lk===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('');
 var tgt='';
 if(lk==='product'){var q=String(e.pq||'').trim();var l=q?(ST.prods||[]).filter(function(p){return String(p.name||'').indexOf(q)>=0}).slice(0,10):[];
  var picked=(ST.prods||[]).filter(function(p){return String(p.id)===String(e.link_id)})[0];
  tgt='<label class="lbl">المنتج</label>'+(picked?'<div class="box" style="padding:10px;margin:0 0 8px"><div class="row"><b class="sp">'+esc(picked.name)+'</b><button type="button" class="pill" data-a="popclear">تغيير</button></div></div>':'<input data-epq="1" placeholder="ابحث بجزء من اسم الصنف" value="'+esc(e.pq||'')+'" autocomplete="off">'+l.map(function(p){return '<div class="row" style="margin-top:6px"><span class="sp">'+esc(p.name)+'</span><button type="button" class="pill" style="background:#1e2380" data-a="poppick" data-id="'+p.id+'">اختيار</button></div>'}).join('')+(q&&!l.length?'<div class="mut" style="margin-top:6px">مفيش صنف بالاسم ده</div>':''))}
 else if(lk==='offer'){var lo=(ST.offers||[]);var po=lo.filter(function(o){return String(o.id)===String(e.link_id)})[0];
  tgt='<label class="lbl">العرض</label>'+(po?'<div class="box" style="padding:10px;margin:0 0 8px"><div class="row"><b class="sp">عرض #'+po.id+' • '+n(po.price)+' ج</b><button type="button" class="pill" data-a="popclear">تغيير</button></div></div>':(lo.length?lo.map(function(o){var pr=(ST.prods||[]).filter(function(x){return x.id===o.product_id})[0]||{};return '<div class="row" style="margin-top:6px"><span class="sp">'+esc(pr.name||('منتج '+o.product_id))+' • '+n(o.price)+' ج</span><button type="button" class="pill" style="background:#1e2380" data-a="poppick" data-id="'+o.id+'">اختيار</button></div>'}).join(''):'<div class="mut">مفيش عروض متسجلة</div>'))}
 else if(lk==='url'){tgt='<label class="lbl">الرابط</label><input id="pp_url" dir="ltr" value="'+esc(e.link_url||'')+'">'}
 return '<div class="sheet" data-a="closepop"><div><h2 style="margin-top:0">'+(e.id?'تعديل إعلان':'إعلان بوب-أب جديد')+'</h2>'+
 '<label class="lbl" style="margin-top:0">العنوان</label><input id="pp_title" value="'+esc(e.title||'')+'">'+
 '<label class="lbl">الكلام</label><textarea id="pp_body" rows="2">'+esc(e.body||'')+'</textarea>'+
 '<label class="lbl">صورة الإعلان (اختياري)</label>'+upBlock('pp_img','popups',e.image_url||'')+
 '<label class="lbl">أو فيديو قصير (اختياري)</label>'+vidBlock('pp_vid','popups',e.video_url||'')+
 '<div class="mut" style="font-size:12px;margin:-2px 0 8px">من غير صورة/فيديو الإعلان بيظهر كارت نص في وسط الشاشة.</div>'+
 '<label class="lbl">زر يفتح</label><div class="opts" style="flex-wrap:wrap">'+lkBtns+'</div>'+tgt+
 (lk!=='none'?'<label class="lbl">نص الزر</label><input id="pp_btn" value="'+esc(e.btn||'')+'" placeholder="شوف العرض">':'')+
 '<div class="row"><div class="sp"><label class="lbl">يظهر من (اختياري)</label><input id="pp_st" type="datetime-local" value="'+esc(e.starts_at?String(e.starts_at).slice(0,16):'')+'"></div><div class="sp"><label class="lbl">لحد (اختياري)</label><input id="pp_en" type="datetime-local" value="'+esc(e.ends_at?String(e.ends_at).slice(0,16):'')+'"></div></div>'+
 '<div class="row"><div class="sp"><label class="lbl">زر الإغلاق ✕ يظهر بعد (ثواني)</label><input id="pp_close" inputmode="numeric" value="'+(e.close_after===undefined?3:e.close_after)+'"></div><div class="sp"><label class="lbl">الترتيب</label><input id="pp_sort" inputmode="numeric" value="'+(e.sort||0)+'"></div></div>'+
 '<label class="lbl"><input type="checkbox" id="pp_act" style="width:auto" '+(e.active!==false?'checked':'')+'> شغّال (يظهر للعملاء)</label>'+
 (ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+
 '<br><button class="btn" data-a="savepop">حفظ</button>'+(e.id?'<br><button class="btn ghost" data-a="delpop">حذف</button>':'')+'</div></div>'}
(function(){var vBanP=vBan;vBan=function(){var h=vBanP();if(ST.pops===undefined&&!ST.poperr){loadPops()}
 var sec='<div class="hr"></div><h2 style="margin:14px 0 6px">إعلانات البوب-أب</h2><div class="mut" style="margin-bottom:8px">بتظهر للعميل أول ما يفتح التطبيق (مرة واحدة كل جلسة لكل إعلان).</div>'+(ST.poperr?'<div class="err">'+esc(ST.poperr)+'</div>':'')+'<button class="btn am" data-a="newpop">+ إعلان جديد</button><br>'+((ST.pops||[]).map(function(p){return '<div class="box" data-a="editpop" data-id="'+p.id+'"><div class="row"><b class="sp">'+(p.video_url?'🎬 ':p.image_url?'🖼 ':'📢 ')+esc(p.title||'بدون عنوان')+'</b>'+(p.active?'<span class="st s-delivered">شغّال</span>':'<span class="st s-cancelled">موقوف</span>')+'</div><div class="mut">'+esc(p.body||'')+(p.starts_at||p.ends_at?' • من '+(p.starts_at?window.__MKDATE(new Date(p.starts_at)):'الآن')+' لحد '+(p.ends_at?window.__MKDATE(new Date(p.ends_at)):'مفتوح'):'')+'</div></div>'}).join('')||(ST.pops?'<div class="empty">مفيش إعلانات بوب-أب</div>':'<div class="empty">جاري التحميل...</div>'));
 var i=h.lastIndexOf('</div>');
 return h.slice(0,i)+sec+popForm()+h.slice(i)}})();
var XP={newpop:function(){ST.epop={title:'',body:'',image_url:'',video_url:'',link_kind:'none',link_id:null,link_url:'',btn:'',active:true,close_after:3,starts_at:'',ends_at:'',sort:(ST.pops||[]).length+1,pq:''};ST.err='';render()},
 editpop:function(d){var p=(ST.pops||[]).filter(function(x){return String(x.id)===d.id})[0];if(!p)return;ST.epop=Object.assign({},p,{pq:''});ST.err='';render()},
 closepop:function(d,ev){if(ev.target.getAttribute('data-a')==='closepop'){ST.epop=null;render()}},
 poplk:function(d){if(!ST.epop)return;ST.epop.link_kind=d.v;ST.epop.link_id=null;ST.err='';render()},
 poppick:function(d){if(!ST.epop)return;ST.epop.link_id=Number(d.id);ST.epop.pq='';render()},
 popclear:function(){if(!ST.epop)return;ST.epop.link_id=null;render()},
 savepop:function(){var e=ST.epop,lk=e.link_kind||'none';var v={title:val('pp_title'),body:val('pp_body'),image_url:val('pp_img'),video_url:val('pp_vid'),link_kind:lk,link_id:lk==='product'||lk==='offer'?(Number(e.link_id)||null):null,link_url:lk==='url'?val('pp_url'):'',btn:lk!=='none'?val('pp_btn'):'',active:!!$('#pp_act').checked,close_after:Math.min(60,Math.max(0,parseInt(val('pp_close'))||0)),sort:parseInt(val('pp_sort'))||0,starts_at:val('pp_st')?new Date(val('pp_st')).toISOString():null,ends_at:val('pp_en')?new Date(val('pp_en')).toISOString():null};
  if(!v.title&&!v.image_url&&!v.video_url){ST.err='اكتب عنوان أو ارفع صورة/فيديو';return render()}
  if(!v.image_url&&!v.video_url){if(!confirm('الإعلان من غير صورة أو فيديو — هيظهر كارت نص في وسط الشاشة، مش صورة كبيرة. تحفظ كده؟'))return}
  if((lk==='product'||lk==='offer')&&!v.link_id){ST.err='اختار '+(lk==='product'?'المنتج':'العرض')+' الأول';return render()}
  (e.id?api('/rest/v1/popups?id=eq.'+e.id,{method:'PATCH',body:v}):api('/rest/v1/popups',{method:'POST',body:v})).then(function(){ST.epop=null;return loadPops()}).then(function(){toast('تم الحفظ')}).catch(fail)},
 delpop:function(){if(!confirm('حذف الإعلان ده؟'))return;api('/rest/v1/popups?id=eq.'+ST.epop.id,{method:'DELETE'}).then(function(){ST.epop=null;return loadPops()}).then(function(){toast('تم الحذف')}).catch(fail)}};
Object.keys(XP).forEach(function(k){A[k]=XP[k]});
document.addEventListener('input',function(ev){var t=ev.target;if(t&&t.getAttribute&&t.getAttribute('data-epq')==='1'){if(ST.epop){ST.epop.pq=t.value;render()}}});
/* ===== patch29: payment methods admin + order pay confirm ===== */
var vCtlP=vCtl;vCtl=function(){var h=vCtlP();if(!X.set)return h;var s=X.set;
 var vf=(s.pay_vf_numbers||[]),ipa=(s.pay_ip_accounts||[]),ipn=(s.pay_ip_numbers||[]);
 function rin(pref,arr,ph){var o='';for(var i=1;i<=5;i++){o+='<input id="'+pref+i+'" dir="ltr" placeholder="'+ph+'" value="'+esc(arr[i-1]||'')+'" style="margin-bottom:6px">'}return o}
 var box='<div class="hr"></div><b>طرق الدفع</b><div class="mut" style="font-size:12px;margin:4px 0">دي اللي العميل بيختار منها وهو بيكمّل الطلب. فودافون كاش وإنستاباي: العميل يحوّل ويرفع صورة التحويل، وإنت تؤكد الاستلام من كارت الطلب.</div>'
 +swt('xtogcash',s.pay_cash!==false,'كاش عند الاستلام',s.pay_cash!==false?'شغّال: العميل يقدر يدفع كاش':'متوقف: الكاش مش هيظهر للعميل')
 +swt('xtogvf',!!s.pay_vf,'فودافون كاش',s.pay_vf?'شغّال: بيظهر للعميل مع الأرقام':'متوقف')
 +(s.pay_vf?'<label class="lbl">أرقام فودافون كاش (لحد 5)</label>'+rin('c_vf',vf,'01xxxxxxxxx'):'')
 +swt('xtogip',!!s.pay_ip,'إنستاباي',s.pay_ip?'شغّال: بيظهر للعميل مع العناوين والأرقام':'متوقف')
 +(s.pay_ip?'<label class="lbl">عناوين إنستاباي (لحد 5)</label>'+rin('c_ip',ipa,'username@instapay')+'<label class="lbl">أرقام موبايل إنستاباي (لحد 5)</label>'+rin('c_ipn',ipn,'01xxxxxxxxx'):'')+swt('xtogcr',s.credit_enabled!==false,'الدفع الآجل',s.credit_enabled!==false?'شغّال: بيظهر للعملاء المسموح لهم بالآجل بس':'متوقف مؤقتًا: الآجل مخفي عن كل العملاء (قائمة المسموح لهم زي ما هي)');
 var anc='<br><button class="btn am" data-a="xctlsave">حفظ الإعدادات</button>';
 var i=h.indexOf(anc);if(i<0)return h;return h.slice(0,i)+box+h.slice(i)};
var ctlSaveP=ctlSave;ctlSave=function(over){
 function grab(pref){var a=[];for(var i=1;i<=5;i++){var e=$('#'+pref+i);var v=e?e.value.trim():'';if(v)a.push(v)}return a}
 var base={p_pay_cash:X.set.pay_cash!==false,p_pay_vf:!!X.set.pay_vf,p_pay_ip:!!X.set.pay_ip,
  p_pay_vf_numbers:$('#c_vf1')?grab('c_vf'):(X.set.pay_vf_numbers||[]),
  p_pay_ip_accounts:$('#c_ip1')?grab('c_ip'):(X.set.pay_ip_accounts||[]),
  p_pay_ip_numbers:$('#c_ipn1')?grab('c_ipn'):(X.set.pay_ip_numbers||[])};
 var o2=Object.assign(base,over||{});
 var p=ctlSaveP(o2);
 if(p&&p.then)p.then(function(){X.set=Object.assign({},X.set,{pay_cash:o2.p_pay_cash,pay_vf:o2.p_pay_vf,pay_ip:o2.p_pay_ip,pay_vf_numbers:o2.p_pay_vf_numbers,pay_ip_accounts:o2.p_pay_ip_accounts,pay_ip_numbers:o2.p_pay_ip_numbers});render()});
 return p};
var XP2={xtogcash:function(){ctlSave({p_pay_cash:!(X.set.pay_cash!==false)})},
 xtogvf:function(){ctlSave({p_pay_vf:!X.set.pay_vf})},
 xtogip:function(){ctlSave({p_pay_ip:!X.set.pay_ip})},
 xtogcr:function(){ctlSave({p_credit_enabled:!(X.set.credit_enabled!==false)})},
 cnfpay:function(d){rpc('admin_confirm_pay',{p_id:d.id}).then(function(){var o=ST.orders.filter(function(x){return x.id===d.id})[0];if(o)o.pay_confirmed=true;render();toast('تم تأكيد استلام التحويل')}).catch(function(e){ST.err=/admin_confirm_pay|schema cache/i.test(e.message)?'العروض مش متاحة دلوقتي — كلّم الدعم.':tr(e.message);render()})}};
Object.keys(XP2).forEach(function(k){A[k]=XP2[k]});
var oCardP=oCard;oCard=function(o){var h=oCardP(o);if(o.pay_method!=='vf'&&o.pay_method!=='ip')return h;
 var lbl=o.pay_method==='vf'?'فودافون كاش':'إنستاباي';
 var ln='<div style="margin:6px 0;padding:8px 10px;border-radius:10px;background:'+(o.pay_confirmed?'#e7e9f6':'#e9ebf7')+'">💳 '+(o.pay_confirmed?'<b style="color:#1e2380">تم تأكيد استلام التحويل ('+lbl+')</b>':'<b style="color:#b45309">تحويل '+lbl+(o.pay_to?' على <span dir="ltr">'+esc(o.pay_to)+'</span>':'')+' — بانتظار التأكيد</b>')+(o.pay_proof?' <a href="'+esc(o.pay_proof)+'" target="_blank" style="color:#2563eb">صورة التحويل ↗</a>':' <span class="mut">(بدون صورة)</span>')+'</div>';
 var i=h.indexOf('<div class="hr"></div>');if(i>=0)h=h.slice(0,i)+ln+h.slice(i);
 if(!o.pay_confirmed){var j=h.lastIndexOf('</div>');if(j>=0)h=h.slice(0,j)+'<button class="btn am" style="margin-top:8px" data-a="cnfpay" data-id="'+o.id+'">✓ تأكيد استلام التحويل</button>'+h.slice(j)}
 return h};

/* ===== patch29: cashbox per-channel balances ===== */
var vMoneyP2=vMoney;vMoney=function(){var h=vMoneyP2();
 if(X.ms==='tr'&&X.tr&&X.tr.d&&X.tr.d.balance_vf!==undefined){var d=X.tr.d;
  var strip='<div class="row" style="gap:8px">'+[['💵','كاش',d.balance_cash],['📱','فودافون كاش',d.balance_vf],['🏦','إنستاباي',d.balance_ip]].map(function(x){return '<div class="box sp" style="margin-bottom:12px;padding:12px"><div class="mut" style="font-size:12px">'+x[0]+' '+x[1]+'</div><b style="font-size:18px">'+n(x[2]||0)+' ج</b></div>'}).join('')+'</div>';
  var a=h.indexOf('رصيد الخزنة الحالي');if(a>=0){var b=h.indexOf('</div></div>',a);if(b>=0)h=h.slice(0,b+12)+strip+h.slice(b+12)}}
 return h};


/* ===== v12: order details page + printable invoice ===== */
function ordById(id){return (ST.orders||[]).filter(function(x){return String(x.id)===String(id)})[0]}
function ordStatusTxt(s){return ({'new':'قيد المراجعة',approved:'تم الاعتماد',assigned:'مع المندوب',in_transit:'في الطريق',delivered:'تم التسليم',cancelled:'ملغي',wh_received:'استلام من المخزن',wh_recv:'استلام من المخزن',in_warehouse:'في المخزن',approved_by_rep:'اعتماد المندوب',rejected:'مرفوض'})[s]||(/^[a-z_]+$/i.test(String(s||''))?'حالة محدّثة':s)}
function ordPayTxt(o){var t=o.pay==='credit'?'آجل':'كاش';
 if(o.pay_method==='vf')t='فودافون كاش'+(o.pay_to?' على '+o.pay_to:'')+(o.pay_confirmed?' • تم تأكيد استلام التحويل':' • بانتظار تأكيد التحويل');
 if(o.pay_method==='ip')t='إنستاباي'+(o.pay_to?' على '+o.pay_to:'')+(o.pay_confirmed?' • تم تأكيد استلام التحويل':' • بانتظار تأكيد التحويل');
 return t}
function ordInvHtml(o){var s=X.set||{},items=(o.items||[]);
 var rows=items.map(function(i){return '<tr><td>'+esc(i.name)+'</td><td>'+n(i.q)+' '+(window.__UL(i.u))+'</td><td>'+n(i.price)+'</td><td>'+n(i.q*i.price)+'</td></tr>'}).join('');
 var sub=items.reduce(function(a,i){return a+i.q*i.price},0);var disc=Number(o.discount)||0;
 var dt=o.created_at?new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn'):'';
 return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>فاتورة طلب '+esc(o.id)+'</title><style>'
 +'body{font-family:Tahoma,Arial;padding:18px;color:#111;max-width:640px;margin:auto}'
 +'.hdr{display:flex;align-items:center;gap:12px;border-bottom:2px solid #0a0c26;padding-bottom:10px}'
 +'.hdr img{width:64px;height:64px;border-radius:14px}.hdr h1{margin:0;color:#0a0c26;font-size:22px}.hdr .mut{color:#555;font-size:13px}'
 +'h2{font-size:15px;margin:14px 0 4px;color:#0a0c26}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border-bottom:1px solid #ddd;padding:7px;text-align:right;font-size:14px}'
 +'.t{font-size:20px;font-weight:bold;text-align:left}.disc{text-align:left;color:#666}.ftr{margin-top:16px;border-top:1px solid #ccc;padding-top:8px;color:#666;font-size:12px;line-height:1.8}'
 +'</style></head><body>'
 +'<div class="hdr"><img src="'+location.origin+'/icons/admin-512.png" onerror="this.style.display=\'none\'"><div><h1>'+esc(s.name||'اورفكس Orvix')+'</h1><div class="mut">'+(s.phone?('هاتف: '+esc(s.phone)):'')+(s.wa?(' • واتساب: '+esc(s.wa)):'')+'</div></div></div>'
 +'<h2>فاتورة طلب '+esc(o.id)+'</h2>'
 +'<div>التاريخ: '+esc(dt)+' • الحالة: '+esc(ordStatusTxt(o.status))+'</div>'
 +'<h2>بيانات العميل</h2>'
 +'<div><b>'+esc(o.name||'')+'</b></div><div>'+esc(o.phone||'')+'</div><div>'+esc(o.addr||'')+'</div>'
 +'<h2>الأصناف</h2><table><tr><th>الصنف</th><th>الكمية</th><th>السعر</th><th>الإجمالي</th></tr>'+rows+'</table>'
  +(disc>0?'<div class="disc">قبل الخصم: '+n(sub)+' ج • خصم: '+n(disc)+' ج</div>':'')+(Number(o.delivery_fee)>0?'<div class="disc">رسوم توصيل: '+n(o.delivery_fee)+' ج</div>':'')
 +'<div class="t">الإجمالي: '+n(o.total||sub-disc)+' ج</div>'
 +'<div>طريقة الدفع: '+esc(ordPayTxt(o))+'</div>'
 +(o.delivery_slot?'<div>معاد التوصيل: '+esc(o.delivery_slot)+'</div>':'')
 +(o.note?'<div>ملاحظات: '+esc(o.note)+'</div>':'')
 +'<div class="ftr">البضاعة المُسلَّمة لا تُرَد ولا تُستبدل بعد الاستلام، وإحنا مش مسؤولين عن أي مشكلة في المنتج بعد التسليم. برجاء مراجعة الأصناف والكميات عند الاستلام.<br>شكراً لتعاملكم معنا.</div>'
 +'<script>setTimeout(function(){window.print()},300)<\/script></body></html>'}
function vOrdD(){var o=ordById(ST.odsel);if(!o)return '';
 var hist=(o.history||[]).map(function(h){return '<div class="row mut"><span class="sp">'+esc(ordStatusTxt(h.st))+'</span><span>'+(h.ts?window.__MKDT(h.ts):'')+'</span></div>'}).join('');
 return '<div class="page"><button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="odback">رجوع</button>'
 +'<div class="box"><div class="row"><h2 class="sp" style="margin:0">طلب '+esc(o.id)+'</h2>'+badge(o.status)+'</div><div class="mut">'+(o.created_at?new Date(o.created_at).toLocaleString('ar-EG-u-nu-latn'):'')+'</div></div>'
 +'<div class="box"><h3 style="margin-top:0">العميل</h3><div><b>'+esc(o.name||'')+'</b></div><div class="mut">'+esc(o.phone||'')+'</div><div class="mut">'+esc(o.addr||'')+'</div>'+(o.delivery_slot?'<div class="mut">🚚 '+esc(o.delivery_slot)+'</div>':'')+'</div>'
 +(o.invoice_no?'<div class="box"><h3 style="margin-top:0">الفاتورة</h3><div class="row"><span class="sp">فاتورة البيع المرتبطة</span><b>'+esc(o.invoice_no)+'</b></div></div>':'')+'<div class="box"><h3 style="margin-top:0">الأصناف</h3>'+(o.items||[]).map(function(i){return '<div class="row"><span class="sp">'+esc(i.name)+'<div class="mut">'+n(i.q)+' '+(window.__UL(i.u))+' × '+n(i.price)+'</div></span><b>'+n(i.q*i.price)+'</b></div>'}).join('')
  +(Number(o.discount)>0?'<div class="row mut"><span class="sp">خصم</span><span>'+n(o.discount)+'</span></div>':'')
 +(Number(o.delivery_fee)>0?'<div class="row mut"><span class="sp">🚚 رسوم توصيل</span><span>'+n(o.delivery_fee)+'</span></div>':'')
 +'<div class="hr"></div><div class="row"><span class="sp">الإجمالي</span><b class="total" style="font-size:18px">'+n(o.total)+' ج</b></div></div>'
 +'<div class="box"><h3 style="margin-top:0">الدفع</h3><div>'+esc(ordPayTxt(o))+'</div>'+(o.note?'<div class="mut" style="margin-top:6px">📝 '+esc(o.note)+'</div>':'')+'</div>'
 +(hist?'<div class="box"><h3 style="margin-top:0">الحالة</h3>'+hist+'</div>':'')
 +'<button class="btn am" data-a="odinv" data-id="'+esc(o.id)+'">🖨️ طباعة الفاتورة</button></div>'}
var oCardP3=oCard;oCard=function(o){var h=oCardP3(o);var i=h.lastIndexOf('</div>');return h.slice(0,i)+'<button class="btn ghost" style="margin-top:8px" data-a="odet" data-id="'+o.id+'">📄 التفاصيل والفاتورة</button>'+h.slice(i)};
var vOrdP3=vOrd;vOrd=function(){if(ST.odsel&&ordById(ST.odsel))return vOrdD()+oeSheet();return vOrdP3()};
A.odet=function(d){ST.odsel=d.id;render();window.scrollTo(0,0);try{var _o=ordById(d.id);if(_o&&_o.history===undefined){api('/rest/v1/orders?select=id,history&id=eq.'+encodeURIComponent(String(d.id))).then(function(r){if(r&&r[0]){_o.history=r[0].history||[];if(String(ST.odsel)===String(d.id))render()}}).catch(function(){})}}catch(e){}};
A.odback=function(){ST.odsel=null;render()};
A.odinv=function(d){var o=ordById(d.id);if(!o)return;
 var go=function(){var w=inlineWindow69();if(w){w.document.write(ordInvHtml(o));w.document.close()}else toast('المتصفح منع نافذة الطباعة')};
 if(X.set&&X.set.name!==undefined)return go();
 api('/rest/v1/settings?select=*&id=eq.1').then(function(r){X.set=r&&r[0]||{};go()}).catch(function(){X.set={};go()})};
(function(){var oRn=render;render=function(){var a=document.activeElement;if(CL.open&&a&&/^cl_[ymd]$/.test(a.id||'')){CL.pend=true;return}return oRn()};document.addEventListener('focusout',function(ev){if(ev.target&&/^cl_[ymd]$/.test(ev.target.id||'')&&CL.pend){CL.pend=false;setTimeout(render,0)}})})();
window.CLX=CL;

var root=$('.app');
root.addEventListener('click',function(ev){var t=ev.target;while(t&&t!==root&&!(t.getAttribute&&t.getAttribute('data-a')))t=t.parentNode;if(!t||t===root)return;
 if(t.getAttribute('data-a')==='xmenu'&&ev.target!==t)return;if(/^close/.test(t.getAttribute('data-a'))&&ev.target!==t)return;var d={};for(var i=0;i<t.attributes.length;i++){var a=t.attributes[i];if(a.name.indexOf('data-')===0)d[a.name.slice(5)]=a.value}var f=A[d.a];if(f)f(d,ev)});
root.addEventListener('input',function(ev){var id=ev.target.id;if(id==='pq'){ST.q=ev.target.value;render()}else if(id==='rcq'){RR.cq=ev.target.value;render()}else if(id==='uq'){ST.uq=ev.target.value;render()}else if(id==='cuq'){ST.cuq=ev.target.value;render()}else if(id==='sq'){X.sq=ev.target.value;clearTimeout(X._sqt);X._sqt=setTimeout(function(){loadSalesPage(true)},400)}else if(id==='bq'){X.bq=ev.target.value;clearTimeout(X._bqt);X._bqt=setTimeout(function(){loadBuysPage(true)},400)}else if(id==='cq'){X.cq=ev.target.value;render()}else if(id==='is'){X.isq=ev.target.value;var bc=X.isq.trim();var bm=bc.length>=4?ST.prods.filter(function(p){return p.barcode&&String(p.barcode)===bc}):[];if(bm.length===1){A.xadd({k:X.isk||'nv',id:String(bm[0].id)});toast('تمت إضافة: '+bm[0].name)}else render()}});
root.addEventListener('keydown',function(ev){if(!(ev.target&&ev.target.id==='is'&&ev.key==='Enter'))return;ev.preventDefault();var code=X.isq.trim();if(!code)return;var m=ST.prods.filter(function(p){return p.barcode&&String(p.barcode)===code});if(m.length===1){A.xadd({k:X.isk||'nv',id:String(m[0].id)});toast('تمت إضافة: '+m[0].name);return}if(m.length>1){toast('أكتر من صنف بنفس الباركود');return}var l=ST.prods.filter(function(p){return p.name.indexOf(code)>=0||(p.barcode&&String(p.barcode).indexOf(code)>=0)});if(l.length===1){A.xadd({k:X.isk||'nv',id:String(l[0].id)});toast('تمت إضافة: '+l[0].name)}else if(/^\d{4,}$/.test(code))toast('مفيش صنف بالباركود ده')});

/* patch45: فلاتر الأصناف + كارت الصنف + تنبيه أقل من التكلفة */
function costNote(l){var p=ST.prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p||!Number(p.cost))return'';var uc=l.u==='c'?Number(p.cost)*Number(p.per||1):Number(p.cost);var s='<div class="mut" style="font-size:11px;margin-top:2px">التكلفة: '+n(uc)+' ج / '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+'</div>';if(Number(l.price)<uc)s+='<div style="color:#b91c1c;font-size:11px;font-weight:700;margin-top:2px">⚠️ سعر البيع أقل من التكلفة ('+n(uc)+' ج)</div>';return s}
function sp78(p){var pp=Number(p.piece_price)||0,cp=Number(p.carton_price)||0,per=(window.__UC84?window.__UC84.factor(p,'c'):(Number(p.per)||1));return pp>0?pp:(cp>0&&per>0?cp/per:0)} function pfOK(p,pf){if(!pf)return true;var per=Number(p.per||1);if(pf==='below'){var _sp=sp78(p);return _sp>0&&Number(p.cost)>0&&_sp<Number(p.cost)}if(pf==='noimg')return !p.image_url;if(pf==='low')return Number(p.stock)<=5*per;if(pf==='dead'){if(ST.pstatsFail||!ST.pstats)return false;var st=(ST.pstats||{})[p.id];return !st||!st.last_sale}return true}
function pfChips(){var cur=ST.pf||'';return '<div class="chips" style="padding:0 0 8px">'+[['','الكل'],['below','تحت التكلفة'],['noimg','بدون صورة'],['low','أوشكت تخلص'],['dead','راكدة']].map(function(x){return '<button class="chip '+(cur===x[0]?'on':'')+'" data-a="xpf" data-v="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>'}
function pstatNeed(){if(ST._psl)return;if(ST.pstats&&!ST.pstatsFail)return;if(ST.pstatsFail&&ST._pst&&Date.now()-ST._pst<20000)return;ST._psl=true;ST._pst=Date.now();rpc('admin_product_stats').then(function(r){ST.pstats=r||{};ST.pstatsFail=false;ST._psl=false;render()}).catch(function(){ST.pstatsFail=true;ST._psl=false;render()})}
function vItemFilters(){var cur=(ST.pf===undefined||ST.pf===null)?'':ST.pf;var l=ST.prods.filter(function(p){return pfOK(p,cur)});
 return '<div class="box mut">فلتر الأصناف حسب الحالة — اضغط على أي صنف لفتح كارت الصنف.</div>'+(cur==='dead'&&ST.pstatsFail?'<div class="box err">حركة الأصناف مش متاحة دلوقتي — اضغط تحديث وجرّب تاني. فلتر «راكدة» متوقف لحد ما الأرقام ترجع.</div>':'')+pfChips()+(cur==='dead'&&!ST.pstats?'<div class="empty">جاري تحميل حركة الأصناف…</div>':(l.map(function(p){return '<div class="box" style="padding:12px;cursor:pointer" data-a="xcard" data-id="'+p.id+'"><div class="row"><b class="sp">'+esc(p.name)+'</b><span class="st '+(p.stock<=0?'s-cancelled':'s-delivered')+'">'+__WH201(p,p.stock)+'</span></div><div class="mut">قطعة '+n(p.piece_price)+' • كرتونة '+n(p.carton_price)+' • تكلفة '+n(p.cost)+(cur==='dead'&&ST.pstats&&ST.pstats[p.id]&&ST.pstats[p.id].last_sale?' • آخر بيع '+ST.pstats[p.id].last_sale:'')+'</div></div>'}).join('')||'<div class="empty">مفيش أصناف مطابقة</div>'))}
function vItemCard(){var q=(RR.cq||'').trim();
 if(!RR.pid){var l=q?ST.prods.filter(function(p){return p.name.indexOf(q)>=0||(p.barcode&&String(p.barcode).indexOf(q)>=0)}).slice(0,20):[];
  return '<div class="box mut">كارت الصنف: كل حركات صنف واحد (بيع وشراء ومرتجعات) بالتواريخ والتكلفة. اختار الصنف:</div><input id="rcq" placeholder="ابحث بالاسم أو الباركود" value="'+esc(RR.cq||'')+'" style="margin:8px 0">'+(l.map(function(p){return '<div class="box" style="padding:12px;cursor:pointer" data-a="xcard" data-id="'+p.id+'"><div class="row"><b class="sp">'+esc(p.name)+'</b><span class="mut">'+__WH201(p,p.stock)+'</span></div><div class="mut">'+esc(p.cat)+' • قطعة '+n(p.piece_price)+' • كرتونة '+n(p.carton_price)+'</div></div>'}).join('')||(q?'<div class="empty">مفيش صنف بالاسم ده</div>':''))}
 var c=RR.card;if(!c)return '<button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xcardback">‹ صنف تاني</button><div class="empty">جاري تحميل كارت الصنف…</div>';
 if(c.error)return '<button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xcardback">‹ صنف تاني</button><div class="err">'+esc(c.error)+'</div>';
 var p=c.product,per=((window.__UC84?window.__UC84.factor(p,'c'):Number(p.per||1))||1),stock=Number(p.stock||0),cartons=0,rem=0;var _dec90=(window.__DEC90?window.__DEC90(p,stock):'');
 var K={sale:'بيع',buy:'شراء',sret:'مرتجع بيع',bret:'مرتجع شراء'};
  var _wl='';try{var _ws=(RR.whs&&RR.whs.list)||[];if(_ws.length>1){var _wm=(RR.whs&&RR.whs.map)||{};_wl=_ws.map(function(w){var q=Number(_wm[w.id]||0);var off=(w.active===false);return '<span style="'+(off?'opacity:.45':'')+'">'+esc(w.name)+' '+n(q)+(off?' <span style="font-size:10px">(موقوف)</span>':'')+'</span>'}).join(' • ');}}catch(e){}
 if(RR.whs&&RR.whs.err)_wl='<span class="mut">مخزون المخازن: مش متاح دلوقتي — جرّب تحديث الكارت</span>';
 var rows=(c.rows||[]).map(function(r){var tap=r.kind==='sale'||r.kind==='buy';return '<div class="box" style="padding:12px'+(tap?';cursor:pointer':'')+'"'+(tap?' data-a="xdoc" data-k="'+(r.kind==='sale'?'s':'b')+'" data-id="'+r.doc_id+'"':'')+'><div class="row"><b class="sp">'+K[r.kind]+' '+esc(r.ref||'')+'</b><b>'+n(r.q*r.price)+' ج</b></div><div class="mut">'+esc(r.d||'')+' • '+esc(r.party||'')+' • '+n(r.q)+' '+(window.__UL(r.u))+' × '+n(r.price)+' ج'+(tap?' • اضغط لفتح الفاتورة':'')+'</div></div>'}).join('');
 return '<button class="pill" style="background:#1e2380;border:0;margin-bottom:10px" data-a="xcardback">‹ صنف تاني</button><div class="box"><div class="row"><b class="sp">'+esc(p.name)+'</b><span class="st '+(stock<=0?'s-cancelled':'s-delivered')+'">'+(stock<=0?'نفد':'متوفر')+'</span></div><div class="mut">'+esc(p.cat||'')+'</div><div class="hr"></div><div class="row"><span class="sp">المخزون</span><b>'+((window.__WHOL201&&window.__WHOL201(p,stock))||(n(Math.round(stock||0))+' قطعة'))+'</b></div>'+(_wl?'<div class="mut" style="font-size:12px;margin-top:2px;line-height:1.7">'+_wl+'</div>':'')+'<div class="row"><span class="sp">التكلفة</span><b>'+n(p.cost)+' ج / قطعة'+(per>1?' • '+n(p.cost*per)+' ج / كرتونة':'')+'</b></div><div class="row"><span class="sp">سعر البيع</span><b>قطعة '+n(p.piece_price!=null?Number(p.piece_price):0)+' ج • كرتونة '+n(p.carton_price!=null?Number(p.carton_price):0)+' ج</b></div><div class="row"><span class="sp">الهامش المتوقع</span><b style="color:'+((function(){var _s=(Number(p.piece_price)>0?Number(p.piece_price):(Number(p.carton_price)>0&&per>0?Number(p.carton_price)/per:0)),_c=Number(p.cost||0);return (_s-_c)<0?'#b91c1c':'#1e2380'})())+'">'+((function(){var _s=(Number(p.piece_price)>0?Number(p.piece_price):(Number(p.carton_price)>0&&per>0?Number(p.carton_price)/per:0)),_c=Number(p.cost||0),_m=_s-_c,_pc=_s>0?Math.round(_m/_s*100):0;return n(Math.round(_m*100)/100)+' ج'+(_s>0?' • '+n(_pc)+'%':'')})())+'</b></div><div class="row"><span class="sp">قيمة المخزون بالتكلفة</span><b>'+n(stock*Number(p.cost||0))+' ج</b></div><div class="row mut"><span class="sp">مبيعات آخر 90 يوم</span><span>'+n(c.sold90||0)+' قطعة</span></div><div class="row mut"><span class="sp">مشتريات آخر 90 يوم</span><span>'+n(c.bought90||0)+' قطعة</span></div></div><h3 style="margin:12px 4px 6px">الحركة ('+(c.rows||[]).length+')</h3>'+(rows||'<div class="empty">مفيش حركة مسجلة للصنف ده</div>')}
function spNote(l,i){var p=ST.prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p)return'';if(l.sp===undefined)l.sp=l.u==='c'?Number(p.carton_price)||0:Number(p.piece_price)||0;
 var warn=l.upd&&Number(l.sp)>0&&Number(l.sp)<Number(l.price),applied=l._spApplied===l.u+':'+Number(l.sp),admin=ST.role==='admin';
 return '<div class="row" style="margin-top:6px;align-items:center;gap:6px"><span class="mut" style="font-size:11px">سعر البيع/'+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+'</span><input style="width:80px" inputmode="decimal" data-ch="nb:'+i+':sp" value="'+l.sp+'"><button class="chip '+(applied||l.upd?'on':'')+'" data-a="xupd" data-i="'+i+'" '+(l._spBusy||applied?'disabled':'')+'>'+(l._spBusy?'جاري التحديث…':applied?'اتحدّث ✓':admin?'تحديث السعر':l.upd?'يتحدث مع الحفظ ✓':'تحديث مع الحفظ')+'</button></div>'+(admin?'<div class="mut" style="font-size:11px;margin-top:5px">التحديث فوري وبيفضل حتى لو خرجت من غير حفظ الفاتورة.</div>':'')+(warn?'<div style="color:#b91c1c;font-size:11px;font-weight:700;margin-top:2px">⚠️ سعر البيع الجديد أقل من تكلفة الشراء</div>':'')}
A.xupd=function(d){var nb=X.nb,l=nb&&nb.items[+d.i];if(!l||l._spBusy)return;
 if(ST.role!=='admin'){l.upd=!l.upd;return render()}
 var unit=l.u,price=Number(l.sp),key=unit+':'+price;if(!Number.isFinite(price)||price<=0){toast('اكتب سعر بيع صحيح أكبر من صفر');return}if(l._spApplied===key)return;
 l._spBusy=true;render();
 return rpc('admin_purchase_sale_price',{p_product:l.pid,p_unit:unit,p_price:price}).then(function(r){
  l._spBusy=false;l._spApplied=key;l.upd=true;
  var p=ST.prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(p){p.piece_price=Number(r.piece_price);p.carton_price=Number(r.carton_price)}
  toast('اتحدّث سعر البيع • '+(unit==='c'?'الكرتونة':'القطعة')+' • التغيير ثابت حتى لو الفاتورة متحفظتش');render()
 }).catch(function(e){l._spBusy=false;toast(/function|schema cache/i.test(e.message||'')?'تحديث السعر ماحصلش — السعر لسه زي ما هو. جرّب تاني، ولو اتكرر كلّم الدعم.':'تعذر تحديث السعر. السعر لسه متغيرش. جرّب تاني.');render()})};
A.xpf=function(d){ST.pf=d.v||'';if(d.v==='dead')pstatNeed();render()};
A.xcard=function(d){RR.sub='card';RR.pid=Number(d.id);RR.card=null;RR.cq='';RR.cat=null;ST.tab='rpt';ST.err='';render();RR.whs=null;api('/rest/v1/warehouses?select=id,name,code,is_default,active&order=name').then(function(_l){return api('/rest/v1/product_stock?product_id=eq.'+RR.pid+'&select=warehouse_id,qty').then(function(_rows){var _m={};(_rows||[]).forEach(function(_r){_m[_r.warehouse_id]=Number(_r.qty||0)});RR.whs={list:_l||[],map:_m};try{render()}catch(e){}})}).catch(function(e){RR.whs={list:[],map:{},err:String((e&&e.message)||e||'')};try{render()}catch(x){}});rpc('admin_item_card',{p_pid:RR.pid}).then(function(r){RR.card=r;render()}).catch(function(e){RR.card={error:tr(e.message)};render()})};
A.xcardback=function(){RR.pid=null;RR.card=null;render()};
A.xdoc=function(d){var k=d.k,id=Number(d.id);var arr=k==='s'?X.sales:X.buys;var row=arr.filter(function(x){return String(x.id)===String(id)})[0];var go=function(){if(k==='s'){ST.tab='sale';A.xview({t:'s',id:id})}else{ST.tab='buy';A.xviewb({id:id})}};if(row)return go();api('/rest/v1/'+(k==='s'?'sales':'buys')+'?select=*&id=eq.'+id).then(function(r){if(r&&r[0])arr.push(r[0]);go()}).catch(function(e){ST.err=tr(e.message);render()})};
root.addEventListener('change',function(ev){xchange(ev.target)});
setInterval(function(){if(ST.sess&&ST.role&&!document.hidden&&!ST.edit&&!ST.ebn&&!ST.ecu&&!(R.activeElement&&R.activeElement.id)){api('/rest/v1/orders?select=id,updated_at&order=created_at.desc&limit=100').then(function(r){var k=ST.orders.length+(ST.orders[0]&&ST.orders[0].updated_at);if(r&&(r.length+(r[0]&&r[0].updated_at))!==k){api('/rest/v1/orders?select=id,created_at,updated_at,name,phone,addr,pay,status,rep_id,items,total,invoice_no,note,customer_id,discount,problem,wh_received_at,delivery_slot,pay_method,pay_to,pay_proof,pay_confirmed,collected,delivery_fee,warehouse_id&order=created_at.desc&limit=1000').then(function(f){var _old=ST.orders||[];ST.orders=f||[];var _np=function(a){var n=0;for(var i=0;i<a.length;i++){if(String((a[i]&&a[i].status)||'')==='new')n++}return n};if(String(ST.tab||'')==='ord'||_np(_old)!==_np(ST.orders))render()}).catch(function(){})}}).catch(function(){})}},30000);
/* Fast POS. Only sales new-invoice mode; edits keep the existing workflow. */
var POS={selected:null,u:'p',q:1,modal:false,query:'',index:0,saving:false,retry:null,printFailed:null};
function posActive(){return MODE!=='rep'&&ST.tab==='sale'&&X.sub==='new'&&X.nv&&!X.nv.eid&&['admin','manager','cashier'].indexOf(ST.role)>=0}
function posFocus(id){setTimeout(function(){var e=document.getElementById(id);if(e){e.focus();if(e.select)e.select()}},0)}
function posMatches(q){q=String(q||'').trim();var base=ST.prods.filter(function(p){return p.active!==false});if(!q)return base.slice(0,40);var out=[];for(var i=0;i<base.length;i++){var p=base[i],sc=0;if(String(p.id)===q)sc=200;else if(p.barcode&&String(p.barcode)===q)sc=190;else{sc=sscore(p.name,q);if(!sc&&p.barcode&&String(p.barcode).indexOf(q)>=0)sc=90;if(!sc&&String(p.id).indexOf(q)===0)sc=85;if(!sc&&dmatch(p.name,q))sc=50}if(sc>0)out.push({p:p,s:sc})}out.sort(function(a,b){return b.s-a.s});return out.slice(0,60).map(function(x){return x.p})}
function posPick(p){if(!p)return;try{if(p.id!=null&&window.__WH&&__WH.id&&window.whuRows)window.whuRows(p.id)}catch(e){}POS.selected=p;POS.u=X.nv.level==='w'?'c':'p';POS.q=1;POS.modal=false;POS.query='';render();posFocus('pos_unit')}
function posIdentify(q){q=String(q||'').trim();if(!q)return;var exact=ST.prods.filter(function(p){return (p.barcode&&String(p.barcode)===q)||String(p.id)===q});if(exact.length===1)return posPick(exact[0]);var list=posMatches(q);if(!exact.length&&list.length===1)return posPick(list[0]);POS.modal=true;POS.query=q;POS.index=0;render();posFocus('pos_search');if(!list.length)toast('مفيش صنف مطابق، غيّر البحث')}
function posAdd(){if(POS.saving||POS.retry)return;if(!POS.selected)return;ST.err='';try{var _pw=POS.selected;if(_pw&&_pw.id!=null&&window.__WH&&__WH.id&&window.whuWhen&&window.__WHUP&&!window.__WHUP.done[String(_pw.id)]){window.whuWhen(_pw.id,function(){try{posAdd()}catch(e){}});if(typeof toast==='function')toast('لحظة، بجيب سعر المخزن');return}}catch(e){}if(POS.selected.active===false){toast('الصنف ده غير نشط ومش هينفع يتباع. فعّله من شاشة المنتجات الأول.');POS.selected=null;render();return}var qty=Number(POS.q);qty=Math.round(qty*1000)/1000;if(!Number.isFinite(qty)||!(qty>0)){toast('اكتب كمية أكبر من صفر');posFocus('pos_qty');return}POS.q=String(qty);var p=POS.selected,u=POS.u;try{var _pu=window.__PU95&&window.__PU95.map?window.__PU95.map[String(p&&p.id)]:null;var _c=window.__PU95&&window.__PU95.cur;var _okU=function(x){return x&&(!_pu||!_pu.length||_pu.some(function(y){return y.unit===x}))};if(u&&_okU(u)){/* اختيار المستخدم من POS.u هو الحاكم */}else if(_okU(_c)){u=_c}else if(_pu&&_pu.length){u=_pu[0].unit}}catch(e){}var price=Number(typeof posPrice95==='function'?posPrice95(p,u):(typeof WP==='function'?WP(p,u):(u==='c'?p.carton_price:p.piece_price)));if(!Number.isFinite(price)||price<=0){toast('الوحدة دي ملهاش سعر — حدده من كارت الصنف');return}
 try{var _chk29=(typeof whShort29==='function')?whShort29([{pid:p.id,u:u,q:qty}]):null;
  if(_chk29==='loading'){toast('لحظة، بجيب رصيد المخزن المختار…');return}
  if(_chk29==='err'){toast('رصيد المخزن مش متاح دلوقتي — اضغط تحديث وجرّب تاني');return}
  if(_chk29&&_chk29.length){toast((typeof whMsg29==='function')?whMsg29([{pid:p.id,u:u,q:qty}]):'الكمية أكبر من المتاح في المخزن');return}}catch(e){}var old=X.nv.items.filter(function(l){return String(l.pid)===String(p.id)&&l.u===u&&Number(l.price)===price})[0];if(old)old.q=Number(old.q)+qty;else X.nv.items.push({pid:p.id,name:p.name,u:u,q:qty,price:price,pcs:(typeof posPcs95==='function'?posPcs95(p,u):null)});POS.selected=null;POS.query='';POS.q=1;render();posFocus('pos_scan')}
function posPanel(){var p=POS.selected,locked=POS.saving||POS.retry;return '<div class="box" data-pid95="'+(p?p.id:'')+'" style="border:2px solid #1e2380"><div style="background:#0a0c26;color:white;border-radius:10px;padding:9px;font-size:12px;line-height:1.9"><b>بيع سريع</b> • F4 أو Alt+4 حفظ وجديدة • F5 أو Alt+5 حفظ وطباعة وجديدة • F1 أو Alt+1 بحث • Esc غلق البحث • Ctrl+X مسح السطور بعد تأكيد<br>لو أزرار F بتتحكم في الصوت: استخدم Fn معها أو اختصارات Alt بالأرقام فوق الحروف.</div><label class="lbl">امسح الباركود أو اكتب الاسم / الباركود ثم Enter</label><input id="pos_scan" autocomplete="off" '+(locked?'disabled':'')+' placeholder="باركود أو اسم الصنف"><div class="row" style="margin-top:8px;gap:6px"><button class="btn ghost" data-a="possearch">F1 / Alt+1 بحث الأصناف</button><button class="btn ghost" data-a="scan" data-t="pos">الكاميرا</button></div>'+(p?'<div style="padding-top:12px"><b>'+esc(p.name)+'</b><button class="pill" style="color:#0a0c26;border:1px solid #bbb" data-a="poscancel">إلغاء اختيار الصنف</button>'+(typeof posPriceLine95==='function'?posPriceLine95(p):('<div class="mut">سعر القطعة '+n(typeof WP==='function'?WP(p,'p'):p.piece_price)+' ج • سعر الكرتونة '+n(typeof WP==='function'?WP(p,'c'):p.carton_price)+' ج</div>'))+''+whLine29({pid:p.id,u:POS.u})+'<div id="pos_unit" tabindex="0" role="group" aria-label="الوحدة: يمين كرتونة وشمال قطعة" style="border:2px solid #f59e0b;padding:8px;border-radius:12px;margin:8px 0;outline-offset:3px"><button class="chip '+(POS.u==='c'?'on':'')+'" data-a="posunit" data-u="c">→ كرتونة</button><button class="chip '+(POS.u==='p'?'on':'')+'" data-a="posunit" data-u="p">← قطعة</button><span class="mut"> Enter للكمية</span></div><label class="lbl">الكمية بكل وحدة</label><input id="pos_qty" type="hidden" value="'+POS.q+'">'+window.__PUQ.html('pos',p.id)+'<button class="btn" data-a="posadd" style="margin-top:8px">Enter إضافة والرجوع للمسح</button></div>':'')+(POS.retry?'<div class="err">نتيجة الحفظ غير مؤكدة. الفاتورة مقفولة للتعديل لمنع التكرار. جرّب نفس الحفظ، متعملش فاتورة بديلة قبل التأكد.<button class="btn ghost" data-a="posretry">إعادة التحقق والحفظ بنفس الرقم</button></div>':'')+(POS.printFailed?'<button class="btn ghost" data-a="posreprint">إعادة طباعة آخر فاتورة محفوظة (بدون حفظ جديد)</button>':'')+'</div>'}
function posNewForm(){return '<div class="sheet"><div style="max-width:760px" data-stop="1"><h2>صنف جديد <small class="mut">Esc للخروج</small></h2>'
 +'<label class="lbl">اسم الصنف</label><input id="np_name" value="">'
 +'<label class="lbl">القسم (اختياري)</label><input id="np_cat" value="">'
 +'<div class="row"><div class="sp"><label class="lbl">سعر القطعة</label><input id="np_pp" inputmode="decimal" value=""></div>'
 +'<div class="sp"><label class="lbl">سعر الكرتونة</label><input id="np_cp" inputmode="decimal" value=""></div></div>'
 +'<div class="row"><div class="sp"><label class="lbl">تكلفة القطعة</label><input id="np_cost" inputmode="decimal" value=""></div><div class="sp"></div></div>'
 +'<div class="row"><div class="sp"><label class="lbl">عدد القطع في الكرتونة</label><input id="np_per" inputmode="numeric" value="1"></div>'
 +'<div class="sp"><label class="lbl">الباركود (اختياري)</label><input id="np_bc" value=""></div></div>'
 +'<label class="lbl">المخزون الابتدائي (اختياري)</label><input id="np_stock" inputmode="numeric" value="0">'
 +'<label class="lbl">تاريخ الصلاحية (اختياري)</label><input id="np_exp" type="date" value="">'
 +'<button class="btn" data-a="posnewsave">احفظ الصنف وارجع للفاتورة</button> '
 +'<button class="btn ghost" data-a="posnewcancel">رجوع للبحث</button></div></div>'}
function posModal(){if(!POS.modal)if(POS.new)return posNewForm();return '';var list=posMatches(POS.query);if(POS.new)return posNewForm();return '<div class="sheet"><div style="max-width:760px" data-stop="1"><h2>F1 بحث الأصناف <small class="mut">Esc للخروج</small></h2><input id="pos_search" value="'+esc(POS.query)+'" placeholder="اسم أو باركود"><div id="pos_results">'+list.map(function(p,i){return '<button class="box" style="display:block;width:100%;text-align:right;border:2px solid '+(i===POS.index?'#1e2380':'#eee')+'" data-a="pospick" data-id="'+p.id+'"><b>'+esc(p.name)+'</b><div>'+(typeof posPriceText95==='function'?posPriceText95(p):('سعر القطعة '+n(typeof WP==='function'?WP(p,'p'):p.piece_price)+' ج • سعر الكرتونة '+n(typeof WP==='function'?WP(p,'c'):p.carton_price)+' ج'))+'</div>'+'<small>باركود '+esc(p.barcode||'غير مسجل')+' • مخزون '+__WH201(p,p.stock)+'</small></button>'}).join('')+'</div><button class="btn ghost" data-a="posnew">+ صنف جديد</button> <button class="btn ghost" data-a="posclose">Esc إغلاق</button></div></div>'}
var posVNew=vNewSale;vNewSale=function(){var h=posVNew();if(!posActive())return h;var picker='<div class="box">'+prodPick('nv')+'</div>';h=h.replace(picker,posPanel());h=h.replace('<h2>فاتورة بيع جديدة</h2>','<h2>فاتورة مبيعات • بيع سريع</h2>');return h+posModal()};
var posXNew=A.xnew;A.xnew=function(){POS.selected=null;POS.modal=false;POS.retry=null;posXNew();if(ST.role==='cashier'&&!window.__FULL&&X.nv)X.nv.level='r';render();posFocus('pos_scan')};
A.possearch=function(){if(!posActive()||POS.saving||POS.retry)return;POS.modal=true;POS.new=false;POS.query='';POS.index=0;render();posFocus('pos_search')};A.posclose=function(){POS.modal=false;POS.new=false;render();posFocus('pos_scan')};A.pospick=function(d){posPick(ST.prods.filter(function(p){return String(p.id)===d.id})[0])};
A.posnew=function(){POS.new=true;render();posFocus('np_name')};A.posnewcancel=function(){POS.new=false;render();posFocus('pos_search')};A.posnewsave=function(){
 if(POS.saving)return;
 var nm=(val('np_name')||'').trim();
 if(!nm){toast('اكتب اسم الصنف');return}
 var body={name:nm,cat:(val('np_cat')||'').trim()||'عام',
  piece_price:__NUMP(val('np_pp')),
  carton_price:__NUMP(val('np_cp')),
  per:Math.max(1,Math.round(__NUMP(val('np_per')))||1),
  cost:__NUMP(val('np_cost')),
  stock:0};
 var ex=(val('np_exp')||'').trim();if(ex)body.exp=ex;
 var bc=(val('np_bc')||'').trim()||genBc();body.barcode=bc;
 var os=Math.round((__NUMP(val('np_stock'))||0)*1000)/1000;
 if(!(os>0))os=0;
 POS.saving=true;
 api('/rest/v1/products?select=id',{method:'POST',prefer:'return=representation',body:body}).then(function(r){
  var row=(r&&r[0])||null;
  if(!row||!row.id)throw new Error('no_product_id');
  var id=row.id,wh=(window.__WH&&window.__WH.id)||null;
  var adj=os>0?(wh?rpc('stock_adjust_wh',{p_pid:id,p_delta:os,p_type:'adjustment',p_note:'رصيد افتتاحي',p_wh:wh}):rpc('stock_adjust',{p_pid:id,p_delta:os,p_type:'adjustment',p_note:'رصيد افتتاحي'})):Promise.resolve(null);
  return adj.then(function(){return true}).catch(function(){window.__LOADERR='الصنف اتحفظ لكن الرصيد الافتتاحي ('+os+') ما اتسجلش — أضفه من كارت الصنف';return false}).then(function(ok){
   return api('/rest/v1/products?id=eq.'+id+'&select=*').then(function(x){return (x&&x[0])||row}).catch(function(){return row}).then(function(full){return {row:full,ok:ok}});
  });
 }).then(function(o){
  POS.saving=false;POS.new=false;
  var row=o.row||{};
  try{ST.prods.push(row)}catch(e){}
  var added=false;
  try{
   if(o.ok&&Number(row.stock)>0){
    var u0=(X.nv.level==='w')?'c':'p',pr0=Number(u0==='c'?row.carton_price:row.piece_price);
    if(!isFinite(pr0)||pr0<0)pr0=0;
    var ol=X.nv.items.filter(function(l){return String(l.pid)===String(row.id)&&l.u===u0&&Number(l.price)===pr0})[0];
    if(ol)ol.q=Number(ol.q)+1;else X.nv.items.push({pid:row.id,name:row.name,u:u0,q:1,price:pr0});
    added=true;
   }
  }catch(e){}
  POS.selected=null;POS.modal=false;POS.new=false;POS.query='';
  try{render()}catch(e){}
  try{posFocus('pos_scan')}catch(e){}
  toast(added?'اتحفظ واتضاف للفاتورة':(os>0?'اتحفظ لكن الرصيد الافتتاحي ما اتسجلش — أضفه من كارت الصنف':'اتحفظ — من غير رصيد مش هينفع يتباع'));
 }).catch(function(e){POS.saving=false;toast(tr(e.message));render()})};A.posunit=function(d){POS.u=d.u;try{if(window.__PU95)window.__PU95.cur=d.u}catch(e){}render();posFocus('pos_unit')};A.posadd=posAdd;A.poscancel=function(){POS.selected=null;render();posFocus('pos_scan')};
var posScan=scanDo;scanDo=function(code,t){if(t==='pos'&&posActive())return posIdentify(code);return posScan(code,t)};
function posNewDraft(){POS.scanQuery='';POS.scanIndex=0;POS.selected=null;POS.modal=false;POS.retry=null;X.sub='new';X.nv={cust:null,items:[],pay:'cash',paid:0,disc:0,note:'',level:(ST.role==='cashier'&&!window.__FULL)?'r':'w'};X.cq='';X.isq='';ST.err=''}
function posOpenPrint(){var w=inlineWindow69();if(w){w.document.write('<meta charset="utf-8"><body dir="rtl">جاري الحفظ وتجهيز الطباعة...</body>');w.document.close()}return w}
function posSave(doPrint,retry){if(!posActive()||POS.saving)return;if(POS.selected){ST.err='فيه صنف لسه ما اتضافش للفاتورة. اضغط إضافة أو ألغِه قبل الحفظ.';try{toast(ST.err)}catch(x){}render();return}var nv=X.nv;if(!nv.items.length){toast('ضيف صنف الأول');return}if(!POS.retry&&nv.pay==='credit'&&!nv.cust){toast('الآجل لازم له عميل');return}
 var request=retry||POS.retry;if(!request){var payload={customer_id:nv.cust?nv.cust.id:'',items:mkApplyOffers(nv.items).map(pcsFix),disc:Number(nv.disc)||0,pay:nv.pay,paid:Number(nv.paid)||0,note:nv.note};request={id:crypto.randomUUID(),payload:payload,doc:JSON.parse(JSON.stringify({items:mkApplyOffers(nv.items),customer_id:payload.customer_id,pay:nv.pay,paid:payload.paid,disc:payload.disc,note:nv.note,d:window.__MKDATE()})),print:!!doPrint}}
 var w=request.print?posOpenPrint():null;POS.saving=true;POS.retry=request;try{localStorage.setItem('mk_pos_pending_'+ST.prof.id,JSON.stringify(request))}catch(e){}render();
 return (function(){var _pl=Object.assign({},request.payload);if(!_pl.d)_pl.d=window.__MKDATE();var _wh=(window.__WH&&window.__WH.id)||null;return api('/rest/v1/rpc/post_sale_v3',{method:'POST',body:{p:_pl,p_wh:_wh}}).catch(function(e){var m=String((e&&e.message)||e||'');if(/PGRST202|Could not find the function|schema cache/i.test(m))return api('/rest/v1/rpc/post_sale_v2',{method:'POST',body:{p:_pl}});throw e})})().then(function(r){if(Array.isArray(r)&&r.length===1)r=r[0];try{window.__mkLastSaveRes=r}catch(x){}if(!r||typeof r!=='object')throw Error('invalid_save_result');if(!r.no){r=Object.assign({},r);r.no=r.invoice_no||r.number||r.inv_no||r.no_||r.id||'';if(r.total==null){r.total=Math.max(0,request.payload.items.reduce(function(a,l){return a+Number(l.q)*Number(l.price)},0)-(Number(request.payload.disc)||0))}}var doc=Object.assign(request.doc,r,{t:'s'});doc.total=Number(r.total);doc.paid=doc.pay==='cash'?doc.total:Math.min(Number(doc.paid)||0,doc.total);POS.saving=false;POS.printFailed=null;try{localStorage.removeItem('mk_pos_pending_'+ST.prof.id)}catch(e){}posNewDraft();toast('تم حفظ الفاتورة '+r.no+' • فاتورة جديدة');render();posFocus('pos_scan');if(request.print){if(w)posPrintInvoice('s',doc,w);else{POS.printFailed=doc;toast('الفاتورة اتحفظت. المتصفح منع الطباعة، اضغط إعادة طباعة');render()}}return loadAll().then(function(){render();posFocus('pos_scan')}).catch(function(){toast('الفاتورة محفوظة، لكن تحديث القائمة فشل')})
 }).catch(function(e){POS.saving=false;if(w&&!w.closed)w.close();var m=String(e.message||'');try{window.__mkLastSaveErr={m:m,status:e&&e.status,at:Date.now()};localStorage.setItem('mk_last_save_err',JSON.stringify(window.__mkLastSaveErr))}catch(x){}var _code=(e&&e.code)?String(e.code):'';var _st=Number((e&&e.status)||0);var _net=!_code&&!_st&&/failed to fetch|networkerror|load failed|network request failed|timeout|timed out|aborted|ecconn|fetch/i.test(m);var _def=!_net&&(!!_code||_st>=400||/open_cashier_shift_first|insufficient|stock|negative|credit|sale_discount_forbidden|not allowed|bad |bad_|no items|unknown|function|schema cache|request_payload_changed|P0001|42501|23514|23503|23505|42804/.test(m));if(_def){POS.retry=null;try{localStorage.removeItem('mk_pos_pending_'+ST.prof.id)}catch(x){}var _msg=/insufficient|stock|negative|23514/i.test(m)?'المخزون مش كفاية. راجع كمية الصنف قبل الحفظ.':/unknown product/.test(m)?'الفاتورة فيها صنف مش موجود أو غير نشط. احذف السطر أو فعّل الصنف من شاشة المنتجات، وبعدها احفظ.':/open_cashier_shift_first/.test(m)?'افتح وردية من زر ورديتي واكتب رصيد البداية قبل أول فاتورة':/sale_discount_forbidden/.test(m)?'الخصم غير مسموح لحسابك. احذف الخصم أو ارجع للإدارة.':/sale_credit_forbidden/.test(m)?'البيع الآجل غير مسموح لحسابك. اختار كاش.':/function|schema cache|PGRST202/.test(m)?'شغّل الباتش المطلوب قبل استخدام البيع السريع':(window.__mkAr?window.__mkAr(tr(m)):tr(m));if(_code&&_msg.indexOf(_code)<0)_msg=_msg+' (كود '+_code+')';ST.err=_msg}else{ST.err='الحفظ مش مؤكد: الاتصال اتقطع قبل ما السيرفر يرد. الفاتورة اتقفلت للتعديل لمنع التكرار — اضغط «إعادة التحقق» بنفس الرقم، ومتحاولش تحفظ تاني قبل كده.'};try{toast(ST.err)}catch(x){}render()})}
var posOldSave=A.xsave;A.xsave=function(d){if(posActive())return posSave(d.m==='print');return posOldSave(d)};A.posretry=function(){posSave(false,POS.retry)};A.posreprint=function(){if(POS.printFailed)posPrintInvoice('s',POS.printFailed)};
function posKey(e){if(!posActive())return;var id=e.target&&e.target.id;if(POS.saving){if(['F1','F4','F5','Enter'].indexOf(e.key)>=0)e.preventDefault();return}
 if(e.key==='Escape'&&POS.modal){e.preventDefault();A.posclose();return}if(e.key==='F1'){e.preventDefault();A.possearch();return}if(e.key==='F4'||e.key==='F5'){e.preventDefault();if(!e.repeat)posSave(e.key==='F5');return}
 if(e.ctrlKey&&!e.shiftKey&&e.key.toLowerCase()==='x'){var t=e.target,selected=t&&typeof t.selectionStart==='number'&&t.selectionEnd>t.selectionStart;if(selected||String(window.getSelection()||'').length)return;e.preventDefault();if(POS.retry)return;if(confirm('تمسح كل سطور الفاتورة الحالية؟')){X.nv.items=[];POS.selected=null;render();posFocus('pos_scan')}return}
 if(POS.retry)return;
 if(POS.modal&&id==='pos_search'){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();var list=posMatches(POS.query);POS.index=Math.max(0,Math.min(list.length-1,POS.index+(e.key==='ArrowDown'?1:-1)));render();posFocus('pos_search')}else if(e.key==='Enter'){e.preventDefault();posPick(posMatches(POS.query)[POS.index])}return}
 if(id==='pos_scan'&&e.key==='Enter'){e.preventDefault();var ex=ST.prods.filter(function(p){return String(p.barcode||'')===e.target.value.trim()});if(ex.length===1)posPick(ex[0]);else if(typeof scanMatches53==='function'&&scanMatches53().length)posPick(scanMatches53()[POS.scanIndex]);else posIdentify(e.target.value);return}
 if(id==='pos_unit'||(e.target&&e.target.closest&&e.target.closest('#pos_unit'))){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();POS.u=e.key==='ArrowRight'?'c':'p';render();posFocus('pos_unit')}else if(e.key==='Enter'){e.preventDefault();posFocus('pos_qty')}return}
 if(id==='pos_qty'&&e.key==='Enter'){e.preventDefault();POS.q=e.target.value;posAdd()}}
document.addEventListener('keydown',posKey,true);
document.addEventListener('input',function(e){if(!posActive())return;if(e.target.id==='pos_qty')POS.q=e.target.value;if(e.target.id==='pos_search'){POS.query=e.target.value;POS.index=0;var caret=e.target.selectionStart;render();setTimeout(function(){var q=document.getElementById('pos_search');if(q){q.focus();q.setSelectionRange(caret,caret)}},0)}});
/* Block invoice mutations while save is pending or outcome unknown. */
document.addEventListener('click',function(e){if(!posActive()||(!POS.saving&&!POS.retry))return;var t=e.target.closest&&e.target.closest('[data-a]');if(t&&['posretry','posreprint'].indexOf(t.getAttribute('data-a'))<0){e.preventDefault();e.stopImmediatePropagation()}},true);

['beforeinput','change'].forEach(function(k){document.addEventListener(k,function(e){if(posActive()&&(POS.saving||POS.retry)){e.preventDefault();e.stopImmediatePropagation();if(k==='change')render()}},true)});

var posLoadAll=loadAll;loadAll=function(){var needs=MODE!=='rep'&&has('accounts')&&!has('products')&&!has('inventory')&&!has('orders');return Promise.all([posLoadAll(),needs?api('/rest/v1/products?select=*&order=cat,name').then(function(r){ST.prods=Array.isArray(r)?r:[]}):Promise.resolve()])};

/* Paper preferences. Device/printer destination remains in the browser print dialog. */
var PRINT={mine:{},user:null,edit:{},loaded:false,error:false};
var PRINT_KEYS={sales:'فواتير المبيعات والمرتجعات',purchases:'فواتير المشتريات',statements:'كشوف الحساب',reports:'التقارير والقوائم والطلبات',cards:'بطاقات الحساب'};
function paperDefault(k){return k==='sales'?'thermal58':'a4'}
function paperFor(k){return PRINT.mine[k]||paperDefault(k)}
function paperStamp216(h,k){try{if(!h||String(h).indexOf('mkpaper216')>=0)return h;return String(h).replace('</head>','<meta name="mkpaper216" content="'+k+'"></head>')}catch(e){return h}} function paperStyle(h,k){h=paperStamp216(h,k);var f=paperFor(k);if(f==='a4')return h;var mm=f==='thermal80'?80:58;return h.replace('</head>','<style>@page{size:'+mm+'mm auto;margin:2mm}html{width:'+mm+'mm}body{width:'+(mm-4)+'mm!important;max-width:none!important;margin:0!important;padding:1mm!important;font-size:10px!important;color:#000!important}*{box-sizing:border-box;overflow-wrap:anywhere}h1,h2{font-size:16px!important}.hd{display:block!important}.ttl,.cu{padding:4px!important}.tt{width:100%!important}.nt,.sg{font-size:9px!important}table{table-layout:fixed;width:100%!important;font-size:8px!important}td,th{padding:3px 1px!important;word-break:break-word}img,svg{max-width:100%;height:auto}.row{gap:3px!important;flex-wrap:wrap}.card{padding:5px!important}button{display:none!important}</style></head>')}
function thermalInvoice(k,d,ctx,mm){try{if(window.__INVHTML)return window.__INVHTML(k,d,ctx,mm<=58?'58':'80');}catch(e){}var s=ctx.set||{};try{var __f216=paperFor(k==='b'?'purchases':'sales');if(__f216==='thermal80')mm=80;else if(__f216==='thermal58')mm=58}catch(e){}tot=Number(d.total),isRet=d.t==='r',party=k==='b'?sname(d.supplier_id):cname(d.customer_id||d.party_id);return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><meta name="mkpaper216" content="'+(k==='b'?'purchases':'sales')+'"><title>'+esc(d.no)+'</title><style>@page{size:'+mm+'mm auto;margin:2mm}*{box-sizing:border-box}html{width:'+mm+'mm}body{width:'+(mm-4)+'mm;margin:0;padding:1mm;font-family:Tahoma,Arial,sans-serif;font-size:11px;color:#000;overflow-wrap:anywhere}h1{font-size:17px;margin:2px 0}header{text-align:center;border-bottom:1px dashed #000;padding-bottom:7px}.meta{line-height:1.8;margin:6px 0}.item{border-top:1px dashed #777;padding:7px 0;break-inside:avoid}.name{font-weight:bold;line-height:1.6;font-size:'+(mm<=58?'11':'13')+'px;margin-bottom:2px}.qty{font-size:'+(mm<=58?'10.5':'11.5')+'px}.tot{font-size:'+(mm<=58?'11.5':'13')+'px;font-weight:bold}.sub{font-size:'+(mm<=58?'8.5':'9.5')+'px;color:#555;line-height:1.6;margin-top:1px}.row{display:flex;justify-content:space-between;gap:4px;line-height:1.9}.grand{font-size:16px;font-weight:bold;border-top:2px solid #000;padding-top:5px;margin-top:7px}.note{border-top:1px dashed #000;margin-top:8px;padding-top:8px;font-size:10px;line-height:1.8}.num{direction:ltr;unicode-bidi:isolate}footer{text-align:center;font-size:10px;line-height:1.8;margin-top:12px}</style></head><body><header><h1>'+esc(s.name||'اورفكس Orvix')+'</h1>'+(s.phone?'<div>'+esc(s.phone)+'</div>':'')+(s.addr?'<div>'+esc(s.addr)+'</div>':'')+'</header><div class="meta"><b>'+(k==='b'?'فاتورة شراء':isRet?'مرتجع مبيعات':'فاتورة مبيعات')+' '+esc(d.no)+'</b><br>التاريخ: '+esc(window.__D202?window.__D202(d.d):d.d)+'<br>'+(k==='b'?'المورد':'العميل')+': '+esc(party)+(k!=='b'&&ctx.cust&&ctx.cust.phone?' • <span class="num" dir="ltr">'+esc(ctx.cust.phone)+'</span>':'')+'</div>'+d.items.map(function(l){return '<div class="item"><div class="name">'+esc(l.name)+'</div><div class="row"><span class="qty">'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+' × '+n(l.price)+' ج</span><b class="num tot">'+n(l.q*l.price)+' ج</b></div><div class="sub">الكمية '+n(l.q)+' • سعر الوحدة '+n(l.price)+' ج</div></div>'}).join('')+(Number(d.disc)>0?'<div class="row"><span>الخصم</span><b>'+n(d.disc)+' ج</b></div>':'')+'<div class="row grand"><span>الإجمالي</span><span>'+n(tot)+' ج</span></div>'+(!isRet?'<div class="row"><span>المدفوع</span><span>'+n(d.paid||0)+' ج</span></div><div class="row"><span>المتبقي</span><span>'+n(tot-Number(d.paid||0))+' ج</span></div>':'')+(ctx.debt?'<div class="note">رصيد قبل: '+n(ctx.debt.before)+' ج<br>رصيد بعد: '+n(ctx.debt.after)+' ج</div>':'')+(d.note?'<div class="note">'+esc(d.note)+'</div>':'')+'<footer>يرجى مراجعة وعد البضاعة عند الاستلام.<br>شكراً لتعاملكم معنا</footer><script>setTimeout(function(){window.print()},500)<\/script></body></html>'}
function posPrintInvoice(k,v,w){w=w||posOpenPrint();if(!w){POS.printFailed=v;toast('المتصفح منع نافذة الطباعة');return}var cid=k==='b'?null:(v.customer_id||v.party_id),cu=(ST.custs||[]).filter(function(x){return String(x.id)===String(cid)})[0]||{};var sp=(X.set&&X.set.name!==undefined&&X.set.phone)?Promise.resolve(X.set):api('/rest/v1/settings?select=*&id=eq.1').then(function(r){var st=(r&&r[0])||{};try{X.set=st}catch(e){}return st}).catch(function(){return X.set||{}});return Promise.all([sp,pnDebt(k,v,cid)]).then(function(r){var ctx={set:r[0],cust:cu,debt:r[1]},fmt=paperFor(k==='b'?'purchases':'sales'),h=fmt==='a4'?pnHtml(k,v,ctx):thermalInvoice(k,v,ctx,fmt==='thermal80'?80:58);if(w.closed)throw Error('print_window_closed');w.document.open();w.document.write(h);w.document.close()}).catch(function(){POS.printFailed=v;toast('الفاتورة محفوظة. افتحها وأعد الطباعة');render()})}
A.xprint=function(d,doc){return posPrintInvoice(d.k,doc&&doc.items?doc:X.sv)};
var paperSt=stPrintHtml;stPrintHtml=function(){return paperStyle(paperSt(),'statements')};var paperPg=pgPrintHtml;pgPrintHtml=function(t){return paperStyle(paperPg(t),'reports')};var paperCard=userCardHtml;userCardHtml=function(u,pw){return paperStyle(paperCard(u,pw),'cards')};var printRole=loadRole;loadRole=function(){return printRole().then(function(){if(ST.prof&&!POS.retry){try{var saved=JSON.parse(localStorage.getItem('mk_pos_pending_'+ST.prof.id)||'null');if(saved&&saved.id&&saved.payload){POS.retry=saved;ST.tab='sale';X.sub='new';X.nv={cust:(ST.custs||[]).filter(function(c){return String(c.id)===String(saved.payload.customer_id)})[0]||null,items:saved.doc.items,pay:saved.payload.pay,paid:saved.payload.paid,disc:saved.payload.disc,note:saved.payload.note,level:'r'};toast('فيه فاتورة نتيجتها غير مؤكدة. أعد التحقق بنفس الرقم')}}catch(e){}}PRINT.mine={};PRINT.loaded=false;if(!ST.role)return;return rpc('get_user_print_preferences',{}).then(function(r){PRINT.mine=r||{};PRINT.loaded=true}).catch(function(){PRINT.error=true;toast('تعذر تحميل تنسيقات الطباعة، سيستخدم التنسيق الافتراضي')})})};

var paperCustomers=custListPrintHtml;custListPrintHtml=function(){return paperStyle(paperCustomers(),'reports')};var paperOrder=ordInvHtml;ordInvHtml=function(o){return paperStyle(paperOrder(o),'reports')};

/* patch53 granular access and navigation */
var ACCESS_GROUPS=[["home", "الرئيسية", [["home.view", "الرئيسية"], ["summary.view", "ملخص التطبيق"]]], ["sales", "المبيعات", [["sales.create", "فاتورة مبيعات جديدة"], ["sales.history", "فواتير المبيعات القديمة"], ["sales.return", "مرتجع مبيعات مستقل"], ["sales.return_invoice", "مرتجع من داخل فاتورة"], ["sales.edit", "تعديل فاتورة مبيعات"], ["sales.cancel", "إلغاء فاتورة مبيعات"]]], ["purchases", "المشتريات", [["purchases.create", "فاتورة مشتريات جديدة"], ["purchases.history", "فواتير المشتريات القديمة"], ["purchases.return", "مرتجع مشتريات مستقل"], ["purchases.return_invoice", "مرتجع من داخل فاتورة مشتريات"], ["purchases.edit", "تعديل فاتورة مشتريات"], ["purchases.cancel", "إلغاء فاتورة مشتريات"], ["suppliers.manage", "الموردين"]]], ["treasury", "الخزينة", [["treasury.view", "كشف الخزينة والميزانية العامة"], ["expenses.manage", "المصروفات وتصنيفاتها"], ["receipts.create", "سند قبض"], ["payments.create", "سند صرف"], ["custody.manage", "عهدة المناديب"]]], ["stock", "المخزون", [["products.view", "عرض المنتجات"], ["products.manage", "إضافة وتعديل المنتجات والوحدات"], ["stock.adjust", "تسوية المخزون وإدارة المخازن والتحويل بينها"], ["stock.count", "جرد جديد"], ["stock.history", "سجل الجرد"]]], ["customers", "العملاء", [["customers.view", "عرض العملاء"], ["customers.manage", "إضافة وتعديل العملاء والائتمان"], ["statements.view", "كشوف الحساب"]]], ["orders", "الطلبات", [["orders.view", "عرض الطلبات"], ["orders.manage", "تعديل وتوزيع وتأكيد الطلبات"]]], ["reports", "التقارير", [["reports.ov", "الأرباح"], ["reports.rep", "مبيعات المناديب"], ["reports.debt", "مديونيات العملاء"], ["reports.sup", "الموردين"], ["reports.best", "أصناف رائجة"], ["reports.slow", "أصناف راكدة"], ["reports.cust", "أفضل العملاء"], ["reports.inv", "تقييم المخزون"], ["reports.items", "فلاتر الأصناف"], ["reports.buy", "\u0623\u0645\u0631 \u0627\u0644\u0634\u0631\u0627\u0621 \u0627\u0644\u0630\u0643\u064a"], ["reports.void", "\u0633\u062c\u0644 \u0627\u0644\u062a\u0644\u0627\u0639\u0628"], ["reports.loss", "\u062e\u0631\u064a\u0637\u0629 \u0627\u0644\u0641\u0627\u0642\u062f"], ["reports.price", "\u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u0628\u064a\u0639"], ["reports.card", "كارت صنف"]]], ["marketing", "المحتوى والعروض", [["banners.manage", "البنرات"], ["offers.manage", "العروض"], ["coupons.manage", "الكوبونات"]]], ["admin", "إدارة النظام (للمدير العام فقط)", [["users.manage", "المستخدمين والصلاحيات"], ["team.manage", "الفريق والأكواد"], ["settings.manage", "إعدادات التطبيق"], ["backup.manage", "النسخ والإقفال والاستعادة"], ["faq.manage", "الأسئلة الشائعة"]]]];
var DEF53={manager:function(){var a=[];ACCESS_GROUPS.forEach(function(g){if(g[0]!=='admin')g[2].forEach(function(p){a.push(p[0])})});return a},storekeeper:['products.view','products.manage','stock.adjust','stock.count','stock.history','orders.view','orders.manage','customers.view'],accountant:['sales.history','treasury.view','expenses.manage','receipts.create','payments.create','custody.manage','statements.view','customers.view','reports.ov','reports.rep','reports.debt','reports.sup','reports.best','reports.slow','reports.cust','reports.inv','reports.items','reports.buy','reports.void','reports.loss','reports.price','reports.card'],orderclerk:['orders.view','orders.manage','customers.view','sales.history'],cashier:['sales.create','products.view','customers.view','shifts.own']};
function rk53(r){return Object.keys(r||{}).filter(function(k){return k!=='sales.discount'&&k!=='sales.credit'})}
function rules53(p){var r0=rules53b(p),o2={};Object.keys(r0).forEach(function(k){o2[k]=r0[k]});['reports.buy','reports.void','reports.loss','reports.price'].forEach(function(k){o2[k]=false});return o2}
function rules53b(p){var r=(p&&p.access_rules)||{};if(!p)return r;if(rk53(r).length)return r;var pm=(Object.prototype.toString.call(p.perms)==='[object Array]')?p.perms.filter(function(k){return typeof k==='string'&&k}):[];var d=DEF53[p.role];if(typeof d==='function'){try{d=d()}catch(e){d=null}}if(!d&&!pm.length)return r;var o={};(d||[]).forEach(function(k){o[k]=true});pm.forEach(function(k){o[k]=true});['sales.discount','sales.credit'].forEach(function(k){if(k in r)o[k]=r[k]});return o}
function isDef53(p){return !!(p&&rk53(p.access_rules).length===0&&DEF53[p.role])}
function can53(k){k=String(k).split('#')[0];if(String((typeof ST!=='undefined'&&ST.role)||'')==='cashier'&&/^purchases\./.test(k))return false;if(/^sales\./.test(k)&&String((typeof ST!=='undefined'&&ST.role)||'')==='storekeeper')return false;if(String((typeof ST!=='undefined'&&ST.role)||'')==='orderclerk'&&k!=='sales.history'&&(/^sales\./.test(k)||/^purchases\./.test(k)))return false;if(window.__FULL&&(k==='sales.create'||k==='purchases.create'))return true;if((k==='drafts.view'||k==='reports.buy'||k==='reports.void'||k==='reports.loss'||k==='reports.price')&&(ST.role==='admin'||ST.role==='manager'))return true;return ST.role==='admin'||!!(ST.prof&&ST.prof.active!==false&&rules53(ST.prof)[k])}
function any53(prefix){return ST.role==='admin'||Object.keys(rules53(ST.prof)).some(function(k){return k.indexOf(prefix+'.')===0&&can53(k)})}
var ACCESS_COARSE={accounts:['sales','treasury','receipts','payments','expenses','custody','statements'],inventory:['purchases','stock','suppliers'],products:['products'],customers:['customers','statements'],orders:['orders'],banners:['banners','offers','coupons']};
has=function(p){if(ST.role==='admin')return true;try{if((ACCESS_COARSE[p]||[]).some(any53))return true}catch(e){}try{var pm=(ST.prof&&ST.prof.perms)||[];if(pm.indexOf(p)>=0)return true;var pre=ACCESS_COARSE[p]||[];for(var i=0;i<pm.length;i++){for(var j=0;j<pre.length;j++){if(String(pm[i]).indexOf(pre[j]+'.')===0)return true}}}catch(e){}return false};
function tree53(e){var r=rules53(e);if(ST.d53&&ST.d53.u===String(e.id)){Object.keys(ST.d53).forEach(function(k){if(k!=='u')r[k]=ST.d53[k]})}try{ST.base53={u:String(e.id),r:Object.assign({},r)}}catch(x){}return '<div class="box" style="border:2px solid #1e2380;margin-top:12px"><h3>صلاحيات المستخدم بالتفصيل</h3><div class="mut">المدير العام وحده يحددها. الصلاحية تسمح ببيانات الوظيفة اللازمة لتشغيلها. صلاحيات التقارير قد تتيح بيانات الفواتير المستخدمة فيها.</div>'+(isDef53(e)?'<div class="mut" style="margin-top:6px;font-weight:bold">دي الصلاحيات الافتراضية للوظيفة ولسه ما اتحفظتش للمستخدم. عدّل اللي تحبه واضغط حفظ الصلاحيات لتثبيتها.</div>':'')+(e.role==='admin'?'<p>مدير النظام عنده كل الصلاحيات. حساب الإدارة لا يمكن تقييده من هنا.</p>':'')+ACCESS_GROUPS.map(function(g){var locked=g[0]==='admin'||e.role==='admin'||['customer','rep'].indexOf(e.role)>=0;return '<details open style="border-bottom:1px solid #ddd;padding:10px 0"><summary style="cursor:pointer;font-weight:bold">'+g[1]+' <small class="mut">('+g[2].filter(function(p){return e.role==='admin'||r[p[0]]}).length+'/'+g[2].length+')</small></summary>'+g[2].map(function(p){return '<label style="display:flex;gap:9px;align-items:center;padding:9px 0"><input class="access53" type="checkbox" value="'+p[0]+'" style="width:auto" onchange="__MK_A.acct53(this)" '+((e.role==='admin'||r[p[0]])?'checked ':'')+(locked?'disabled ':'')+'>'+p[1]+'</label>'}).join('')+(g[0]==='admin'?'<div class="mut">إدارة الحسابات والأكواد والإعدادات والأمان للمدير العام فقط.</div>':'')+'</details>'}).join('')+(['rep','customer'].indexOf(e.role)>=0?'<p class="mut">حساب العميل والمندوب يحتفظ بوظائفه الخاصة. هذه الصلاحيات تخص الأدوار الإدارية فقط؛ غيّر الوظيفة أولاً لتفعيلها.</p>':'')+(ST.msg53?'<div class="box" style="border-color:#15803d;color:#15803d;font-weight:700;font-size:12.5px">'+esc(ST.msg53)+'</div>':'')+(ST.err53?'<div class="err">'+esc(ST.err53)+'</div>':'')+'<button class="btn" style="margin-top:12px" data-a="accesssave53" '+(ST.busy?'disabled':'')+'>حفظ الصلاحيات فقط</button></div>'}
function upd53(){try{Array.prototype.forEach.call(document.querySelectorAll('details'),function(d){var cbs=d.querySelectorAll('.access53');if(!cbs.length)return;var on=0;Array.prototype.forEach.call(cbs,function(c){if(c.checked)on++});var sm=d.querySelector('summary small');if(sm)sm.textContent='('+on+'/'+cbs.length+')'})}catch(e){}}
function busy53(on){try{var b=document.querySelector('[data-a="accesssave53"]');if(b){b.disabled=!!on;b.textContent=on?'جاري الحفظ…':'حفظ الصلاحيات فقط'}}catch(e){}}
A.acct53=function(el){try{if(!ST.eu)return;if(!ST.d53||ST.d53.u!==String(ST.eu.id))ST.d53={u:String(ST.eu.id)};ST.d53[el.value]=!!el.checked;upd53()}catch(e){}};
var users53=vUsers;vUsers=function(){var h=users53();h=h.replace(/<label class="lbl">الصلاحيات<\/label>(?:<label style="display:block;margin:6px 0">[\s\S]*?<\/label>)+/,'');if(ST.eu)h=h.replace('<button class="btn" data-a="usave">',tree53(ST.eu)+'<button class="btn" data-a="usave">');return h};
A.accesssave53=function(){if(ST.role!=='admin'||!ST.eu)return;var rules={};document.querySelectorAll('.access53').forEach(function(e){if(e.disabled)return;rules[e.value]=!!e.checked});var id=ST.eu.id;var q={};Object.keys(rules).forEach(function(k){if(['reports.buy','reports.void','reports.loss','reports.price'].indexOf(k)<0)q[k]=rules[k]});var _base={};try{_base=(ST.base53&&ST.base53.u===String(id))?ST.base53.r:(rules53(ST.eu)||{})}catch(e){}var _diff=Object.keys(q).filter(function(k){return (!!q[k])!==(!!_base[k])});if(!_diff.length){ST.msg53='مفيش تغيير في الصلاحيات — مفيش حاجة اتحفظت.';ST.err53='';ST.busy=false;try{toast('مفيش تغيير في الصلاحيات')}catch(e){};render();return;}var _only={};_diff.forEach(function(k){_only[k]=q[k]});q=_only;ST.msg53='';ST.err53='';ST.busy=true;busy53(true);var restore=function(){ST.busy=false;busy53(false)};return rpc('admin_set_access53',{p_uid:id,p_rules:q}).then(function(){ return api('/rest/v1/profiles?id=eq.'+encodeURIComponent(id)+'&select=id,access_rules').then(function(rows){return (rows&&rows[0]&&rows[0].access_rules)||{}}).catch(function(){return null});}).then(function(saved){restore(); var on=Object.keys(q).filter(function(k){return q[k]}).length; if(saved===null){ST.msg53='تم إرسال الحفظ ('+on+' صلاحية مفعّلة). راجع الكارت للتأكد.';try{toast('تم إرسال الحفظ')}catch(e){}} else{var miss=Object.keys(q).filter(function(k){return (!!q[k])!==(!!saved[k])});  if(miss.length){ST.err53='الحفظ ما اتثبتش على السيرفر ('+miss.length+' صلاحية مختلفة). جرّب تاني.';try{toast(ST.err53)}catch(e){}}  else{ST.msg53='تم حفظ الصلاحيات ('+on+' صلاحية مفعّلة).';try{toast('تم حفظ الصلاحيات')}catch(e){}   ST.d53=null;try{if(ST.eu)ST.eu.access_rules=saved;if(ST.users){for(var i=0;i<ST.users.length;i++){if(String(ST.users[i].id)===String(id)){ST.users[i].access_rules=saved;break}}}if(ST.prof&&String(ST.prof.id)===String(id))ST.prof.access_rules=saved}catch(e){}}} render();return loadUsers();}).catch(function(e){restore();var m=String((e&&e.message)||e);ST.err53=/bad_rule/.test(m)?'تعذّر حفظ الصلاحيات: فيه صلاحية مش معروفة للسيرفر':/unknown_profile/.test(m)?'الحساب مش موجود في الملفات الشخصية':/permission|not_allowed|42501/i.test(m)?'الحفظ للمدير بس.':'تعذّر حفظ الصلاحيات. جرّب تاني';try{toast(ST.err53)}catch(x){}render()})};
/* Names/phone edits no longer overwrite fine-grained access. */
var usave53=A.usave;A.usave=function(){var e=ST.eu,b={p_id:e.id,p_name:val('x_name'),p_phone:val('x_phone')};if(e.role==='rep')b.p_commission=__NUMP(val('x_comm'));if(['manager','accountant','storekeeper','cashier','orderclerk'].indexOf(e.role)>=0)b.p_role=val('x_role')||e.role;return rpc('admin_user_update',b).then(function(){ST.eu=null;toast('تم حفظ البيانات، الصلاحيات لها زر مستقل');return loadUsers()}).catch(fail)};
var NAV53=[['home.view','الرئيسية','home'],['summary.view','ملخص التطبيق','sum'],['sales.create','فاتورة مبيعات','sale','new'],['sales.history','فواتير المبيعات القديمة','sale','list'],['sales.return','مرتجع مبيعات','return53','s'],['sales.return_invoice','مرتجع من فاتورة مبيعات','sale','list'],['purchases.create','فاتورة مشتريات','buy','new'],['purchases.history','فواتير المشتريات القديمة','buy','list'],['purchases.return','مرتجع مشتريات','return53','b'],['purchases.return_invoice','مرتجع من فاتورة مشتريات','buy','list'],['suppliers.manage','الموردين','buy','sup'],['treasury.view','كشف الخزينة','money','tr'],['expenses.manage','المصروفات','money','ex'],['receipts.create','سند قبض','money','rc'],['payments.create','سند صرف','money','pv'],['custody.manage','عهدة المناديب','money','cu'],['products.view','عرض المنتجات','prod'],['products.manage','إدارة المنتجات','prod'],['stock.count','جرد جديد','count','new'],['stock.history','سجل الجرد','count','log'],['customers.view','العملاء','cust'],['customers.manage','إدارة العملاء','cust'],['statements.view','كشوف الحساب','cust'],['orders.view','الطلبات','ord'],['orders.manage','إدارة الطلبات','ord']].concat(ACCESS_GROUPS.filter(function(g){return g[0]==='reports'})[0][2].map(function(x){return [x[0],x[1],'rpt',x[0].split('.')[1]]})).concat([['banners.manage','البنرات','ban'],['offers.manage','العروض','ofr'],['coupons.manage','الكوبونات']].map(function(x){return x.length===2?[x[0],x[1],'coup']:x}));
NAV53=NAV53.concat([['sales.edit','تعديل فواتير المبيعات','sale','list'],['sales.cancel','إلغاء فواتير المبيعات','sale','list'],['purchases.edit','تعديل فواتير المشتريات','buy','list'],['purchases.cancel','إلغاء فواتير المشتريات','buy','list'],['stock.adjust','تسوية المخزون','prod'],['treasury.view#budget','الميزانية العامة','budget'],['stock.adjust#wh','إدارة المخازن','whadm'],['stock.adjust#tr','التحويل بين المخازن','prod'],['products.manage#un','إدارة الوحدات','units94'],['drafts.view','سجل التلاعب','dsc']]);var ROUTE53=null,RET53=null;
function route53(key){var a=NAV53.filter(function(n){return n[0]===key&&can53(key)})[0];if(!a)return;ROUTE53=key;X.menu=false;ST.tab=a[2];ST.err='';if(a[2]==='sale'){if(a[3]==='new'){try{if(X.nv&&X.nv.items&&X.nv.items.length){X.sub='new';ST.tab='sale';X.menu=false;render();return}}catch(e){}A.xnew();return}X.sub='list';X.typ='s'}if(a[2]==='buy'){if(a[3]==='new'){A.xnewb();return}X.bsub=a[3]}if(a[2]==='return53')RET53={kind:a[3],items:[],party:'',refund:'credit',q:''};if(a[2]==='money')A.xms({v:a[3]});if(a[2]==='count'){X.csub=a[3];if(a[3]==='log')loadCountLog()}if(a[2]==='rpt'){RR.sub=a[3];if(!['ov','debt','inv','items','card','buy','void','loss','price'].includes(a[3]))loadRR()}if(a[2]==='ofr')loadOfr();if(a[2]==='coup')loadCoup();render();}
A.route53=function(d){try{route53(d.key)}catch(e){try{window.__ROUTEERR=String(e&&e.message||e);toast('تعذر فتح الشاشة: '+window.__ROUTEERR)}catch(x){};try{render()}catch(x){}}};
function nav53(){return '<div class="dov" data-a="xmenu"><div class="drw" data-stop="1"><h2>القائمة</h2>'+ACCESS_GROUPS.filter(function(g){return g[0]!=='admin'}).map(function(g){var ns=NAV53.filter(function(n){return can53(n[0])&&(n[0].split('.')[0]===g[0]||(g[0]==='stock'&&n[0].split('.')[0]==='products')||(g[0]==='treasury'&&['expenses','receipts','payments','custody'].includes(n[0].split('.')[0]))||(g[0]==='customers'&&n[0].startsWith('statements.'))||(g[0]==='purchases'&&n[0].startsWith('suppliers.')))});return ns.length?'<div class="dg">'+g[1]+'</div>'+ns.map(function(n){return '<button class="di '+(ROUTE53===n[0]?'on':'')+'" data-a="route53" data-key="'+n[0]+'">'+n[1]+'</button>'}).join(''):''}).join('')+((ST.role!=='admin'&&(can53('users.manage')||can53('team.manage')))?('<div class="dg">الإدارة</div>'+(can53('users.manage')?'<button class="di" data-a="xgo" data-v="users">المستخدمين</button>':'')+(can53('team.manage')?'<button class="di" data-a="xgo" data-v="rep">الفريق</button>':'')):'')+'<button class="di" data-a="logout">خروج</button></div></div>'}
function body53(){if(ST.tab==='return53')return returnForm53();if(ST.tab==='dsc')return window.__vDsc?window.__vDsc():'';return ST.tab==='sale'?vSale():ST.tab==='buy'?(ST.role==='cashier'?(typeof __noBuy157==='function'?__noBuy157():'<div class="page"><h2>المشتريات</h2><div class="empty">الشاشة دي مش متاحة لحساب الكاشير.</div></div>'):vBuy()):ST.tab==='home'?vHome():ST.tab==='sum'?vSum():ST.tab==='money'?vMoney():ST.tab==='budget'?vBudget():ST.tab==='whadm'?(typeof vWhAdm90==='function'?vWhAdm90():''):ST.tab==='units94'?(typeof unitsTab94==='function'?unitsTab94():''):ST.tab==='prod'?vProd():ST.tab==='count'?vCount():ST.tab==='cust'?vCust():ST.tab==='ord'?vOrd():ST.tab==='rpt'?vRpt():ST.tab==='ban'?vBan():ST.tab==='users'?(window.__MK&&window.__MK.vUsers?window.__MK.vUsers():''):ST.tab==='rep'?(window.__MK&&window.__MK.vRep?window.__MK.vRep():''):ST.tab==='ofr'?vOfr():vCoup()}
var render53=render;render=function(){if(ST.role==='admin'&&ST.tab==='return53'){$('.app').innerHTML=head('مرتجع')+'<button class="btn ghost" data-a="adminback53">رجوع للمبيعات</button>'+returnForm53();return}if(!ST.sess||!ST.prof||!ST.role||ST.role==='admin'||ST.role==='rep')return render53();var ns=NAV53.filter(function(n){return can53(n[0])});if(!ns.length){$('.app').innerHTML=head('حساب الموظف')+'<div class="page"><div class="box">لا توجد وظائف مسموحة. اطلب من الإدارة تحديد الصلاحيات.</div></div>';return}if(!ROUTE53||!can53(ROUTE53)||(ST.role==='storekeeper'&&(ROUTE53==='home.view'||ROUTE53==='summary.view'))){var _pk41=ST.role==='storekeeper'?ns.filter(function(n){return n[0]==='products.view'})[0]:null;ROUTE53=_pk41?_pk41[0]:ns[0][0];ST.tab=_pk41?_pk41[2]:ns[0][2];if(ST.tab==='sale'&&ns[0][3]==='new')posNewDraft();if(ST.tab==='buy'&&ns[0][3]==='new'){X.bsub='new';X.nb={sup:'',items:[],pay:'cash',paid:0,disc:0}}if(ST.tab==='sale'&&ns[0][3]==='list')X.sub='list';if(ST.tab==='buy'&&ns[0][3]!=='new')X.bsub=ns[0][3];if(ST.tab==='return53')RET53={kind:ns[0][3],items:[],q:'',party:'',refund:'credit'};if(ST.tab==='money')X.ms=ns[0][3];if(ST.tab==='rpt')RR.sub=ns[0][3]}
 var fid=document.activeElement&&document.activeElement.id,pos=null;try{pos=document.activeElement.selectionStart}catch(e){}var root=$('.app');root.innerHTML='<div class="hero" style="padding-bottom:20px"><div class="top"><button class="pill" data-a="xmenu">☰</button><div class="brand"><b>'+esc((ns.filter(function(n){return n[0]===ROUTE53})[0]||ns[0])[1])+'</b><small>'+esc(ST.prof.name||roleLbl(ST.role))+'</small></div></div></div>'+body53()+(X.menu?nav53():'')+hpSheet();if(fid){var el=document.getElementById(fid);if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch(e){}}}if(posActive()&&!document.activeElement.id)posFocus('pos_scan');scrub53(root)};
function scrub53(root){if(window.__FULL)return;var checks={xnew:'sales.create',xret:'sales.return_invoice',xsaveret:'sales.return_invoice',xnewb:'purchases.create',editprod:'products.manage',newprod:'products.manage',newcu:'customers.manage',editcu:'customers.manage',xstm:'statements.view',xcard:'reports.card',xnc:'customers.manage',xapply:'stock.count',xadjprod:'stock.adjust',xdelprod:'products.manage',xnsup:'suppliers.manage',xsupopen:'suppliers.manage',xko:'receipts.create',xdelexp:'expenses.manage',setostock:'products.manage'};if(!can53('customers.manage'))root.querySelectorAll('#ncn,#ncp').forEach(function(e){e.remove()});root.querySelectorAll('[data-a]').forEach(function(el){var a=el.dataset.a,k=checks[a];if(a==='xcancel')k=el.dataset.k==='b'?'purchases.cancel':'sales.cancel';if(a==='xedit')k=el.dataset.k==='b'?'purchases.edit':'sales.edit';if(k&&!can53(k))el.remove();if(['xgo','xnewgo','xnewbgo'].includes(a))el.remove();if(a==='xrsub'&&!can53('reports.'+el.dataset.v))el.remove();if(a==='xms'&&!can53(({tr:'treasury.view',ex:'expenses.manage',pv:'payments.create',rc:'receipts.create',cu:'custody.manage'})[el.dataset.v]))el.remove()});if(!can53('sales.history')&&ST.tab==='sale')root.querySelectorAll('[data-a=xback]').forEach(function(e){e.remove()})}
/* Invoice history absent unless explicitly enabled. */
var sale53=vSale;vSale=function(){if(ST.role==='admin')return sale53();if(X.sub==='new')return can53(X.nv&&X.nv.eid?'sales.edit':'sales.create')?vNewSale():'<div class="empty">غير مسموح</div>';if(X.sub==='ret')return can53('sales.return_invoice')?vRet():'';if(!can53('sales.create')){if(!can53('sales.history')&&!can53('sales.return_invoice')&&!can53('sales.edit')&&!can53('sales.cancel'))return '<div class="page"><div class="box">مش مسموح لك بالبيع.</div></div>';return sale53()}if(!can53('sales.history')&&!can53('sales.return_invoice')&&!can53('sales.edit')&&!can53('sales.cancel')){posNewDraft();return vNewSale()}return sale53()};
var buy53=vBuy;vBuy=function(){if(ST.role==='admin')return buy53();if(X.bsub==='new')return can53(X.nb&&X.nb.eid?'purchases.edit':'purchases.create')?vNewBuy():'';if(X.bsub==='sup')return can53('suppliers.manage')?vSup():'';return buy53()};
var inv53=vInv;vInv=function(k){var h=inv53(k);if(k==='b'&&can53('purchases.return_invoice')&&X.sv&&!X.sv.cancelled)h+='<div class="page"><button class="btn am" data-a="buyret53">مرتجع من فاتورة المشتريات</button></div>';return h};
A.buyret53=function(){if(!can53('purchases.return_invoice'))return;RET53={kind:'b',source:X.sv.id,party:X.sv.supplier_id,items:[],refund:'credit',q:''};ST.tab='return53';render()};
/* Explicit return entry for both kinds; linked invoice returns use a separate server permission. */
window.__RETU216={name:function(c){try{if(window.__MK&&typeof window.__MK.unitName==='function'){var n=window.__MK.unitName(c);if(n)return n}}catch(e){}if(String(c)==='p')return 'قطعة';if(String(c)==='c')return 'كرتونة';return String(c)},
 opts:function(l){var codes=[];try{var rows=(window.__PU95&&window.__PU95.map)?window.__PU95.map[String(l.pid)]:null;if(rows&&rows.length)codes=rows.map(function(r){return String(r.unit)})}catch(e){}
  if(!codes.length){try{if(typeof activeUnits==='function')codes=activeUnits().map(function(u){return u.code})}catch(e){}}
  if(codes.indexOf('p')<0)codes.push('p');if(!codes.length)codes.push('c');
  if(codes.indexOf(String(l.u))<0)codes.push(String(l.u));
  return codes.map(function(c){return '<option value="'+c+'" '+(String(l.u)===String(c)?'selected':'')+'>'+esc(window.__RETU216.name(c))+'</option>'}).join('')}};
function returnForm53(){var r=RET53;if(!r)return '';var list=r.kind==='b'?X.sups:(ST.custsOpen||ST.custs);return '<div class="page"><h2>مرتجع '+(r.kind==='b'?'مشتريات':'مبيعات')+(r.source?' من فاتورة':' مستقل')+'</h2><div class="box"><label class="lbl">'+(r.kind==='b'?'المورد':'العميل')+'</label><select id="retparty53"><option value="">نقدي / بدون طرف</option>'+list.map(function(c){return '<option value="'+c.id+'" '+(String(c.id)===String(r.party)?'selected':'')+'>'+esc(c.name)+'</option>'}).join('')+'</select><label class="lbl">الصنف</label><input id="retquery53" value="'+esc(r.q)+'" placeholder="اسم أو باركود">'+(r.q?posMatches(r.q).slice(0,8).map(function(p){return '<button class="btn ghost" data-a="retadd53" data-id="'+p.id+'">'+esc(p.name)+'</button>'}).join(''):'')+'</div>'+r.items.map(function(l,i){return '<div class="box"><b>'+esc(l.name)+'</b><select data-ret53="'+i+':u">'+window.__RETU216.opts(l)+'</select><label>الكمية<input inputmode="numeric" min="1" data-ret53="'+i+':q" value="'+l.q+'"></label><label>السعر<input type="number" min="0" data-ret53="'+i+':price" value="'+f2(l.price)+'"></label><button class="btn ghost" data-a="retrm53" data-i="'+i+'">حذف</button></div>'}).join('')+'<div class="box"><label class="lbl">رد القيمة</label><select id="retrefund53"><option value="credit">خصم من الحساب</option><option value="cash">نقداً</option></select><button class="btn am" data-a="retsave53">حفظ المرتجع</button>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'</div></div>'}
A.retadd53=function(d){var p=ST.prods.filter(function(x){return String(x.id)===String(d.id)})[0];if(!p)return;var _u='p',_pr=RET53.kind==='b'?(Number(p.cost)||0):(Number(p.piece_price)||0);try{var _doc=RET53.sourceDoc;var _l=_doc&&_doc.items&&_doc.items.filter(function(x){return String(x.pid)===String(p.id)})[0];if(_l&&Number(_l.q)>0){if(_l.u)_u=_l.u;var _lp=Number(_l.price);if(isFinite(_lp))_pr=_lp}}catch(e){}RET53.items.push({pid:p.id,name:p.name,u:_u,q:1,price:_pr});RET53.q='';render()};A.retrm53=function(d){RET53.items.splice(+d.i,1);render()};A.retsave53=function(){var r=RET53;if(ST.busy)return;ST.err='';if(!r||!r.items||!r.items.length){ST.err='أضف صنف الأول';try{render()}catch(e){}try{toast(ST.err)}catch(e){}return}var p={kind:r.kind,party_id:val('retparty53'),refund:val('retrefund53'),items:r.items.map(pcsFix)};if(r.source)p.source_invoice_id=r.source;ST.busy=true;rpc('post_return',p).then(function(){ST.busy=false;ST.err='';toast('تم حفظ المرتجع');r.items=[];return loadAll()}).then(render).catch(function(e){ST.busy=false;ST.err=tr(e.message);toast(ST.err);render()})};
document.addEventListener('input',function(e){if(e.target.id==='retquery53'&&RET53){RET53.q=e.target.value;render()}});document.addEventListener('change',function(e){if(!RET53)return;if(e.target.id==='retparty53')RET53.party=e.target.value;var a=e.target.getAttribute('data-ret53');if(a){ST.err='';var b=a.split(':'),l=RET53.items[+b[0]];l[b[1]]=b[1]==='u'?e.target.value:Number(e.target.value);if(b[1]==='u'){var p=ST.prods.filter(function(p){return p.id===l.pid})[0];l.price=RET53.kind==='b'?Math.round(Number(p.cost)*(l.u==='c'?Number(p.per||1):1)*100)/100:Number(l.u==='c'?p.carton_price:p.piece_price)}render()}});
/* Scope invoice-linked return RPC without trusting a display label. */
var rpc53=rpc;rpc=function(f,b){if(f==='post_return'&&X.sub==='ret'&&X.rt&&X.rt.sale&&b.kind==='s')b=Object.assign({},b,{source_invoice_id:X.rt.sale.id});return rpc53(f,b)};
/* Only fetch data a function uses. Historical RLS remains the final boundary. */
loadExt=function(){function g(url,k){return api('/rest/v1/'+url).then(function(r){X[k]=r||[]})}var p=[];var canSales=can53('sales.history')||can53('sales.return_invoice')||can53('sales.edit')||can53('sales.cancel')||can53('home.view')||can53('statements.view');X.snoSales=!canSales;if(canSales)p.push(g(salesUrl(0),'sales'));else X.sales=[];if(can53('purchases.history')||can53('purchases.return_invoice')||can53('purchases.edit')||can53('purchases.cancel')||can53('home.view')||can53('statements.view'))p.push(g(buysUrl(0),'buys'));else X.buys=[];if(any53('treasury')||any53('sales')||any53('purchases')||any53('statements'))p.push(g('returns?select=*&order=created_at.desc&limit=300','rets'));if(any53('treasury')||any53('receipts')||any53('payments')||can53('statements.view')||can53('home.view'))p.push(g('payments?select=*&order=created_at.desc&limit=300','pays'));if(can53('expenses.manage')||can53('home.view'))p.push(g('expenses?select=*&order=created_at.desc&limit=300','exps'));if(any53('purchases')||any53('suppliers')||any53('payments')||can53('statements.view')||can53('home.view'))p.push(g('suppliers?select=*&order=name','sups'),g('supplier_balances?select=*&order=name','sbal'));return Promise.all(p)};
loadAll=function(){var p=[];if(MODE==='rep'){p.push(api('/rest/v1/orders?select=id,created_at,updated_at,name,phone,addr,pay,status,rep_id,items,total,invoice_no,note,customer_id,discount,problem,wh_received_at,delivery_slot,pay_method,pay_to,pay_proof,pay_confirmed,collected,delivery_fee,warehouse_id&order=created_at.desc&limit=1000').then(function(r){ST.orders=r||[];ST.ordersReady=true}));return Promise.all(p)}if(any53('orders')||any53('reports')||can53('home.view'))p.push(api('/rest/v1/orders?select=id,created_at,updated_at,name,phone,addr,pay,status,rep_id,items,total,invoice_no,note,customer_id,discount,problem,wh_received_at,delivery_slot,pay_method,pay_to,pay_proof,pay_confirmed,collected,delivery_fee,warehouse_id&order=created_at.desc&limit=1000').then(function(r){ST.orders=r||[];ST.ordersReady=true}));p.push(api('/rest/v1/products?select=*&order=cat,name').then(function(r){ST.prods=Array.isArray(r)?r:[]}));if(any53('customers')||any53('sales')||any53('receipts')||any53('statements')||any53('reports')||can53('home.view'))p.push(api('/rest/v1/customer_balances?select=*&order=name').then(function(r){ST.custs=r||[];ST.custsOpen=(r||[]).filter(function(c){return c.blocked!==true})}));if(any53('customers')||ST.role==='admin')p.push(api('/rest/v1/customer_profiles?select=*&order=created_at.desc').then(function(r){ST.cacc=r||[]}));if(ST.role==='admin'||any53('custody')||any53('orders')||can53('reports.rep'))p.push(api('/rest/v1/profiles?select=id,name,phone,active,role,perms&role=in.(rep,manager,accountant,storekeeper,cashier,orderclerk)&order=created_at.desc').then(function(r){ST.reps=(r||[]).map(function(x){return{id:x.id,name:x.name,phone:x.phone,active:x.active,role:x.role,perms:x.perms}})}).catch(function(){ST.reps=[]}));if(any53('banners'))p.push(api('/rest/v1/banners?select=*&order=sort,id').then(function(r){ST.banners=r||[]}));p.push(loadExt());return Promise.all(p).catch(function(e){ST.err=tr(e.message)})};
/* Live scan/name suggestions, normalization uses the existing Arabic matcher. */
POS.scanQuery='';POS.scanIndex=0;
function scanMatches53(){var q=String(POS.scanQuery||'').trim();if(!q)return [];return ST.prods.filter(function(p){return p.active!==false&&(srch(p.name,q)||String(p.barcode||'').startsWith(q))}).slice(0,12)}
function scanList53(){var list=scanMatches53();if(!POS.scanQuery||POS.selected)return '';return '<div id="scanlist53" role="listbox" style="max-height:300px;overflow:auto;border:1px solid #1e2380;border-radius:12px;margin-top:4px">'+(list.length?list.map(function(p,i){return '<button class="btn ghost" style="text-align:right;border-radius:0;border-width:0 0 1px;background:'+(i===POS.scanIndex?'#e7e9f6':'white')+'" data-a="scanpick53" data-id="'+p.id+'"><b>'+esc(p.name)+'</b><div style="font-size:12px">'+(typeof posPriceText95==='function'?posPriceText95(p):('سعر القطعة '+n(typeof WP==='function'?WP(p,'p'):p.piece_price)+' ج • سعر الكرتونة '+n(typeof WP==='function'?WP(p,'c'):p.carton_price)+' ج'))+(ST.role==='cashier'&&!window.__FULL?'':' • باركود '+esc(p.barcode||'-'))+'</div></button>'}).join(''):'<div class="mut" style="padding:12px">لا توجد أصناف مطابقة</div>')+'</div>'}
var panel53=posPanel;posPanel=function(){var h=panel53();return h.replace('id="pos_scan" autocomplete="off"','id="pos_scan" autocomplete="off" value="'+esc(POS.scanQuery)+'"').replace('placeholder="باركود أو اسم الصنف">','placeholder="باركود أو اسم الصنف">'+scanList53())};
var pick53=posPick;posPick=function(p){POS.scanQuery='';POS.scanIndex=0;return pick53(p)};A.scanpick53=function(d){posPick(ST.prods.filter(function(p){return String(p.id)===d.id})[0])};
document.addEventListener('input',function(e){if(!posActive()||e.target.id!=='pos_scan'||POS.retry||POS.saving)return;POS.scanQuery=e.target.value;POS.scanIndex=0;var n=document.getElementById('scanlist53');if(n)n.remove();var h=scanList53();if(h)e.target.insertAdjacentHTML('afterend',h)});
document.addEventListener('keydown',function(e){if(!posActive()||e.target.id!=='pos_scan'||POS.retry||POS.saving)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){var list=scanMatches53();if(!list.length)return;e.preventDefault();e.stopImmediatePropagation();POS.scanIndex=Math.max(0,Math.min(list.length-1,POS.scanIndex+(e.key==='ArrowDown'?1:-1)));var n=document.getElementById('scanlist53');if(n)n.outerHTML=scanList53();setTimeout(scrollSales64,0)}else if(e.key==='Enter'){var exact=ST.prods.filter(function(p){return String(p.barcode||'')===e.target.value.trim()});if(exact.length===1)return;var p=scanMatches53()[POS.scanIndex];if(p){e.preventDefault();e.stopImmediatePropagation();posPick(p)}}},true);

loadRR=function(){RR.loaded=false;var f=RR.from,t=RR.to,p=[];function g(u,k){return api('/rest/v1/'+u).then(function(r){RR[k]=r||[]})}if(can53('reports.rep')||can53('reports.ov'))p.push(g('orders?select=*&status=eq.delivered&updated_at=gte.'+f+'&updated_at=lt.'+dEnd(t)+'&limit=5000','orders'));if(['ov','best','slow','cust','card'].some(function(k){return can53('reports.'+k)}))p.push(g('sales?select=*&cancelled=eq.false&d=gte.'+f+'&d=lte.'+t+'&limit=5000','sales'));if(can53('reports.sup'))p.push(g('buys?select=*&cancelled=eq.false&d=gte.'+f+'&d=lte.'+t+'&limit=5000','buys'));return Promise.all(p).then(function(){RR.loaded=true;render()}).catch(function(e){RR.loaded=true;ST.err=tr(e.message);render()})};

var accessRole53=loadRole;loadRole=function(){ROUTE53=null;return accessRole53()};

var saleAdmin53=vSale;vSale=function(){var h=saleAdmin53();if(ST.role==='admin'&&X.sub==='list')h=h.replace('<h2', '<button class="btn ghost" style="width:auto;padding:10px 14px" data-a="adminret53" data-k="s">مرتجع مبيعات مستقل</button><h2');return h};var buyAdmin53=vBuy;vBuy=function(){var h=buyAdmin53();if(ST.role==='admin'&&X.bsub==='list'){var _rb='<div class="row" style="margin:8px 0"><button class="btn ghost" style="width:auto;padding:10px 14px" data-a="adminret53" data-k="b">مرتجع مشتريات مستقل</button></div>';var _ra='<div class="opts" style="margin:8px 0"><button class="on">الفواتير</button><button data-a="xbsub" data-v="sup">الموردين</button></div>';if(h.indexOf(_ra)>=0)h=h.replace(_ra,_ra+_rb);else h=h.replace('<h2','<button class="btn ghost" style="width:auto;padding:10px 14px" data-a="adminret53" data-k="b">مرتجع مشتريات مستقل</button><h2')}return h};A.adminret53=function(d){RET53={kind:d.k,items:[],q:'',party:'',refund:'credit'};ST.tab='return53';render()};

A.adminback53=function(){ST.tab=RET53&&RET53.kind==='b'?'buy':'sale';render()};
/* Do not print a fabricated zero debt when the user cannot read statements. */
var debt53=pnDebt;pnDebt=function(k,d,cid){if(!can53('statements.view')&&ST.role!=='admin')return Promise.resolve(null);return debt53(k,d,cid)};

var prodView53=vProd;vProd=function(){var h=prodView53();if(!can53('products.manage')){if(can53('stock.adjust'))h=h.replace(/data-a="editprod" data-id="([^"]+)"/g,'data-a="stockdialog53" data-id="$1"');else h=h.replace(/data-a="editprod" data-id="([^"]+)"/g,'data-id="$1"')}return h};A.stockdialog53=function(d){if(!can53('stock.adjust'))return;var p=ST.prods.filter(function(p){return String(p.id)===d.id})[0];if(!p)return;var n=prompt('فرق المخزون بالقطعة للصنف '+p.name+' (موجب للإضافة / سالب للخصم)');if(n===null)return;var delta=Number(n);if(!Number.isInteger(delta)||!delta){toast('اكتب فرق صحيح غير صفر');return}if(!confirm('تسوية '+p.name+' بفرق '+delta+' قطعة؟'))return;return rpc('stock_adjust',{p_pid:p.id,p_delta:delta,p_type:'adjustment',p_note:'تسوية مخزون'}).then(function(){toast('تمت التسوية');return loadAll()}).then(render).catch(fail)};

/* patch54 cashier shifts */
var SH54={all:false,rows:[],report:null,error:'',loading:false};
ACCESS_GROUPS.splice(4,0,['shifts','ورديات الكاشير',[['shifts.own','وردياتي وتقفيل العهدة'],['shifts.manage','كل الورديات وتقارير الكاشير'],['shifts.totals','إظهار إجماليات الوردية والعجز والزيادة']]]);
NAV53.push(['shifts.own','ورديتي','shifts54'],['shifts.manage','ورديات الكاشير','shifts54']);
PRINT_KEYS.shifts='تقرير وردية الكاشير';var paperDefault54=paperDefault;paperDefault=function(k){return k==='shifts'?'thermal58':paperDefault54(k)};
function shiftErr54(e){var m=String(e&&e.message||e);if(/shift_has_invoices/.test(m))return 'الوردية فيها فواتير — مش ممكن تمسحها. امسح الفواتير الأول أو سيبها.';if(/shift_open_or_missing/.test(m))return 'الوردية مفتوحة أو مش موجودة — اقفلها الأول قبل المسح.';if(/permission denied/.test(m))return 'المسح للمدير بس.';if(/bad_cash_amount/.test(m))return 'رصيد البداية مش صحيح — اكتب رقم موجب، وأقصى كسر قرشين.';return /open_cashier_shift_first/.test(m)?'افتح وردية واكتب رصيد البداية قبل أول فاتورة':/shift_invoice_admin_only/.test(m)?'تعديل وإلغاء فواتير الوردية للمدير العام فقط':tr(m)}
function shiftLoad54(){SH54.loading=true;SH54.error='';return rpc('shift54_list',{p_all:SH54.all&&can53('shifts.manage')}).then(function(r){SH54.rows=r||[];SH54.loading=false;render()}).catch(function(e){SH54.loading=false;SH54.error=shiftErr54(e);render()})}
A.shiftload54=shiftLoad54;A.shiftall54=function(d){SH54.all=d.v==='all';SH54.report=null;shiftLoad54()};A.shiftview54=function(d){if(SH54.reportBusy)return;SH54.reportBusy=true;render();return rpc('shift54_report',{p_id:Number(d.id)}).then(function(r){SH54.reportBusy=false;SH54.report=r;render()}).catch(function(e){SH54.reportBusy=false;render();toast(shiftErr54(e))})};
A.shiftopen54=function(){var raw=String(val('shopen54')==null?'':val('shopen54')).trim();if(!raw){SH54.error='اكتب رصيد البداية في الدرج الأول';try{toast(SH54.error)}catch(e){}render();return}if(ST.busy){SH54.error='في عملية لسه شغالة — استنى لحظة وجرّب تاني';try{toast(SH54.error)}catch(e){}render();return}SH54.error='';var lat=raw.replace(/[٠-٩]/g,function(d){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))}).replace(/,/g,'.');var n=Number(lat);if(!isFinite(n)){SH54.error='رصيد البداية لازم يكون رقم، مثال: 250';try{toast(SH54.error)}catch(e){}render();return}if(n<0){SH54.error='رصيد البداية ميكونش أقل من صفر';try{toast(SH54.error)}catch(e){}render();return}n=Math.round(n*100)/100;ST.busy=true;return rpc('shift54_open',{p_opening:n,p_note:val('shnote54')}).then(function(r){ST.busy=false;SH54.error='';toast('تم فتح الوردية '+r.id);return shiftLoad54()}).catch(function(e){ST.busy=false;SH54.error=shiftErr54(e);try{toast(SH54.error)}catch(x){}render()})};
A.shiftclose54=function(){var r=SH54.report;if(!r||ST.busy)return;var raw=val('shactual54'),nv=Number(raw);if(!raw||!Number.isFinite(nv)||nv<0){toast('اكتب النقد المعدود فعلياً، حتى لو صفر');return}if(!confirm('تقفيل الوردية بالنقد الفعلي '+n(nv)+' ج؟ لن يمكن تغيير العد بعد التقفيل.'))return;ST.busy=true;return rpc('shift54_close',{p_id:r.shift.id,p_actual:nv,p_note:val('shclosenote54')}).then(function(x){ST.busy=false;SH54.report=x;toast('تم تقفيل الوردية');return shiftLoad54()}).catch(function(e){ST.busy=false;toast(shiftErr54(e));render()})};
A.shiftdel54=function(){var r=SH54.report;if(!r||ST.busy)return;if(!confirm('مسح الوردية #'+r.shift.id+'؟ المسح للورديات المقفولة اللي مفيهاش فواتير بس.'))return;ST.busy=true;rpc('admin_delete_shift',{p_id:r.shift.id}).then(function(){ST.busy=false;SH54.report=null;try{toast('تم مسح الوردية')}catch(e){};return shiftLoad54()}).catch(function(e){ST.busy=false;try{toast(shiftErr54(e))}catch(x){};render()})};
function shiftDate54(x){return x?new Date(x).toLocaleString('ar-EG-u-nu-latn'):'مفتوحة'}
function shiftDiff54(x){return Number(x)<0?'عجز '+n(-x):Number(x)>0?'زيادة '+n(x):'متطابقة'}
function shiftReport54(r){var s=r.shift;return '<div class="box"><h2>وردية #'+s.id+' • '+esc(s.cashier_name)+'</h2><div class="mut">فتح: '+esc(shiftDate54(s.opened_at))+'<br>إغلاق: '+esc(shiftDate54(s.closed_at))+'</div><div class="hr"></div>'+(r.totals_visible?[['رصيد البداية',s.opening_cash],['تحصيل الفواتير',r.sales_cash],['مرتجعات نقدية',r.refund_cash],['النقد المتوقع',r.expected]].map(function(a){return '<div class="row"><span class="sp">'+a[0]+'</span><b>'+n(a[1])+' ج</b></div>'}).join(''):'<p class="mut">إجماليات الوردية مخفية حسب صلاحياتك.</p>')+(s.closed_at?(r.totals_visible?'<div class="row"><span class="sp">النقد الفعلي</span><b>'+n(s.actual_cash)+' ج</b></div><div class="total" style="color:'+(Number(s.difference)<0?'#b91c1c':'#1e2380')+'">'+shiftDiff54(s.difference)+' ج</div>'+(s.closing_expected!==null&&Number(s.closing_expected)!==Number(s.expected_cash)?'<p class="mut">وقت التقفيل: المتوقع '+n(s.closing_expected)+' • '+shiftDiff54(s.closing_difference)+' ج. الأرقام الحالية تشمل تعديلات الإدارة اللاحقة.</p>':''):'<p>تم تقفيل الوردية. الإجماليات متاحة للإدارة فقط.</p>'):'<label class="lbl">العد الفعلي في الدرج (يشمل رصيد البداية)</label><input id="shactual54" inputmode="decimal" type="number" min="0" step="0.01" placeholder="النقد المعدود فعلياً"><label class="lbl">ملاحظة التقفيل</label><input id="shclosenote54"><button class="btn am" data-a="shiftclose54">تقفيل الوردية</button>')+(s.note?'<p>ملاحظة الفتح: '+esc(s.note)+'</p>':'')+(s.close_note?'<p>ملاحظة التقفيل: '+esc(s.close_note)+'</p>':'')+'<div class="row" style="margin-top:12px"><button class="btn ghost" data-a="shiftprint54">طباعة تقرير الوردية</button><button class="btn ghost" data-a="shiftprint54" data-format="a4">طباعة A4</button></div><p class="mut">تقفيل الوردية لا يسجل سند قبض جديد. إلغاء فاتورة يتم بعكس أثرها مع الاحتفاظ بالسجل.</p></div><div class="box"><h3>فواتير الوردية ('+(r.invoices||[]).length+')</h3>'+(r.invoices||[]).map(function(v){return '<button class="box" style="display:block;width:100%;text-align:right" data-a="shiftinvoice54" data-id="'+v.id+'"><b>'+esc(v.no)+(v.cancelled?' • ملغاة':'')+'</b>'+(r.totals_visible?'<div>الإجمالي '+n(v.total)+' • المحصل '+n(v.paid)+' ج</div>':'')+'<small style="display:block">'+esc(shiftDate54(v.created_at))+'</small></button>'}).join('')+'</div><details class="box"><summary>سجل حركات النقد والتعديلات</summary>'+(r.events||[]).map(function(e){return '<div class="row" style="border-bottom:1px solid #ddd;padding:8px 0"><div class="sp">'+esc(e.ref)+' • '+esc(e.note)+'<small class="mut" style="display:block">'+esc(shiftDate54(e.occurred_at))+'</small></div><b>'+n(e.amount)+' ج</b></div>'}).join('')+'</details>'+((s.closed_at&&(ST.role==='admin'||ST.role==='manager'))?'<button class="btn ghost" style="margin-top:10px;color:#b91c1c;border-color:#b91c1c" data-a="shiftdel54">مسح الوردية</button>':'')}
function shiftPage54(){if(!Array.isArray(SH54.rows))SH54.rows=[];var open=SH54.rows.filter(function(s){return s.user_id===ST.prof.id&&!s.closed_at})[0];return '<div class="page"><h2>ورديات الكاشير</h2><div class="opts"><button data-a="shiftall54" data-v="own" class="'+(!SH54.all?'on':'')+'">وردياتي</button>'+(can53('shifts.manage')?'<button data-a="shiftall54" data-v="all" class="'+(SH54.all?'on':'')+'">كل الكاشيرات</button>':'')+'<button data-a="shiftload54">تحديث</button></div>'+(SH54.error?'<div class="err">'+esc(SH54.error)+'</div>':'')+(!SH54.all&&!open?'<div class="box"><h3>فتح وردية جديدة باسم '+esc(ST.prof.name||'المستخدم الحالي')+'</h3><label class="lbl">رصيد البداية في الدرج</label><input id="shopen54" type="number" min="0" step="0.01" inputmode="decimal" placeholder="اكتب الرصيد حتى لو صفر"><label class="lbl">ملاحظة</label><input id="shnote54"><button class="btn" data-a="shiftopen54">فتح الوردية</button></div>':'')+(SH54.loading&&!SH54.report&&!open?'<button class="btn am" disabled aria-disabled="true" style="opacity:.55">عرض وتقفيل الوردية • جاري التحميل…</button>':'')+(open&&!SH54.report&&SH54.reportBusy?'<button class="btn am" disabled aria-disabled="true" style="opacity:.55">جاري فتح تقرير الوردية…</button>':'')+(open&&!SH54.report&&!SH54.reportBusy?'<button class="btn am" data-a="shiftview54" data-id="'+open.id+'">عرض وتقفيل الوردية المفتوحة #'+open.id+'</button>':'')+(SH54.report?shiftReport54(SH54.report):'')+'<div class="box"><label class="lbl">مراجعة وردية قديمة برقمها</label><input id="shlookup54" inputmode="numeric" placeholder="رقم الوردية"><button class="btn ghost" data-a="shiftlookup54">فتح التقرير</button></div><h3>سجل الورديات'+(SH54.loading?' • جاري التحميل':'')+'</h3>'+SH54.rows.map(function(s){return '<button class="box" style="display:block;width:100%;text-align:right" data-a="shiftview54" data-id="'+s.id+'"><b>#'+s.id+' • '+esc(s.cashier_name)+'</b><div>'+esc(shiftDate54(s.opened_at))+' • '+(s.closed_at?'مقفولة'+(s.difference!==undefined?' • '+shiftDiff54(s.difference):''):'مفتوحة')+'</div></button>'}).join('')+'<small class="mut">آخر 250 وردية. رصيد البداية والتحصيل النقدي والمرتجعات النقدية فقط. أي سحب أو إيداع خارج النظام يجب تسويته وتوثيقه قبل التقفيل.</small></div>'}
var body54=body53;body53=function(){return ST.tab==='shifts54'?shiftPage54():body54()};var nav54=nav53;nav53=function(){return nav54()};
var render54=render;render=function(){if(ST.role==='admin'&&ST.tab==='shifts54'){$('.app').innerHTML=head('ورديات الكاشير')+'<div class="page"><button class="btn ghost" data-a="shiftback54">رجوع للخزينة</button></div>'+shiftPage54();return}return render54()};
A.shiftback54=function(){ST.tab='money';render()};A.shiftgo54=function(){ST.tab='shifts54';X.menu=false;SH54.all=can53('shifts.manage');SH54.report=null;shiftLoad54()};
var route54=route53;route53=function(k){if(k==='shifts.own'||k==='shifts.manage'){ROUTE53=k;ST.tab='shifts54';X.menu=false;SH54.all=k==='shifts.manage';SH54.report=null;shiftLoad54();return}return route54(k)};
var money54=vMoney;vMoney=function(){return (can53('shifts.manage')?'<div class="page"><button class="btn am" data-a="shiftgo54">ورديات الكاشير وتقارير العجز والزيادة</button></div>':'')+money54()};
var panel54=posPanel;posPanel=function(){var h=panel54();if(shiftAllowed54()&&ST.role!=='cashier')h=h.replace('<label class="lbl">امسح','<button class="btn ghost" data-a="shiftgo54" style="margin:10px 0">ورديتي / فتح وتقفيل العهدة</button><label class="lbl">امسح');return h};
function shiftAllowed54(){return can53('shifts.own')||can53('shifts.manage')}
var save54=A.xsave;A.xsave=function(d){return Promise.resolve(save54(d)).catch(function(e){toast(shiftErr54(e))})};
A.shiftinvoice54=function(d){return rpc('shift54_invoice',{p_id:Number(d.id)}).then(function(v){X.sv=Object.assign({t:'s'},v);X.sub='view';ST.tab='sale';SH54.back=true;render()}).catch(function(e){toast(shiftErr54(e))})};
var saleShift54=vSale;vSale=function(){if(SH54.back&&X.sub==='view'&&X.sv){var h=vInv('s');if(ST.role!=='admin')h=h.replace(/<button[^>]*data-a="(?:xret|xedit|xcancel)"[^>]*>[\s\S]*?<\/button>/g,'');h=h.replace(/<button[^>]*data-a="xback"[^>]*>[\s\S]*?<\/button>/,'<button class="btn ghost" data-a="shiftreturn54">رجوع للوردية</button>');return h}return saleShift54()};
A.shiftreturn54=function(){SH54.back=false;ST.tab='shifts54';if(SH54.report)A.shiftview54({id:SH54.report.shift.id});else shiftLoad54()};
var cancelShift54=A.xcancel;A.xcancel=function(d){if(X.sv&&X.sv.cashier_shift_id&&ST.role!=='admin'){toast('للمدير العام فقط');return}return cancelShift54(d)};
var editShift54=A.xedit;A.xedit=function(d){if(X.sv&&X.sv.cashier_shift_id&&ST.role!=='admin'){toast('للمدير العام فقط');return}return editShift54(d)};
function shiftPrint54(r,fmt){if(!r.totals_visible)return '<!doctype html><html dir="rtl"><meta charset="utf-8"><body style="font:12px Tahoma;width:54mm"><h3>وردية #'+r.shift.id+'</h3><b>'+esc(r.shift.cashier_name)+'</b><p>الإجماليات مخفية حسب صلاحيات الحساب.</p>'+(r.invoices||[]).map(function(v){return '<div>'+esc(v.no)+(v.cancelled?' • ملغاة':'')+'</div>'}).join('')+'<script>setTimeout(function(){print()},400)<\/script></body></html>'; var s=r.shift,thermal=fmt!=='a4',mm=fmt==='thermal80'?80:58;return '<!doctype html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>وردية '+s.id+'</title><style>@page{size:'+(thermal?mm+'mm auto':'A4')+';margin:'+(thermal?'2mm':'12mm')+'}*{box-sizing:border-box}body{font: '+(thermal?'11':'14')+'px Tahoma,Arial;color:#000;margin:0;padding:'+(thermal?'1mm':'10px')+';'+(thermal?'width:'+(mm-4)+'mm;':'')+'overflow-wrap:anywhere}h1{font-size:'+(thermal?'17':'24')+'px}header{text-align:center}section{border-top:1px dashed #555;margin-top:8px;padding-top:8px}.row{display:flex;gap:10px;line-height:1.9;justify-content:'+(thermal?'space-between':'flex-start')+'}span:first-child{flex:0 0 auto}@media print{body{max-width:180mm;margin:0 auto}}.grand{font-size:16px;font-weight:bold}small{font-size:10px}article{padding:5px 0;break-inside:avoid}</style></head><body><header><h1>اورفكس Orvix</h1><b>تقرير وردية #'+s.id+'</b><div>'+esc(s.cashier_name)+'</div></header><section>فتح: '+esc(shiftDate54(s.opened_at))+'<br>تقفيل: '+esc(shiftDate54(s.closed_at))+'</section><section>'+(r.totals_visible?[['رصيد البداية',s.opening_cash],['تحصيل الفواتير',r.sales_cash],['ردود نقدية',r.refund_cash],['المتوقع الحالي',r.expected],['الفعلي',s.actual_cash]].map(function(a){return '<div class="row"><span>'+a[0]+'</span><b>'+(a[1]===null?'غير مقفولة':n(a[1])+' ج')+'</b></div>'}).join(''):'<p class="mut">إجماليات الوردية مخفية حسب صلاحياتك.</p>')+(s.closed_at?'<div class="grand">'+shiftDiff54(s.difference)+' ج</div>':'')+'</section>'+(s.closing_expected!==null&&Number(s.closing_expected)!==Number(s.expected_cash)?'<section>وقت التقفيل: '+n(s.closing_expected)+' ج<br>'+shiftDiff54(s.closing_difference)+' ج<br><small>تمت تعديلات بعد التقفيل</small></section>':'')+'<section><b>فواتير الوردية</b>'+(r.invoices||[]).map(function(v){return '<article><b>'+esc(v.no)+(v.cancelled?' • ملغاة':'')+'</b><div class="row"><span>الإجمالي '+n(v.total)+'</span><span>محصل '+n(v.paid)+'</span></div></article>'}).join('')+'</section><section><small>لا يمثل التقفيل إيداعاً جديداً بالخزينة. العجز والزيادة بالمقارنة مع العد الفعلي.<br>'+esc(s.close_note||'')+'</small></section><script>setTimeout(function(){window.print()},400)<\/script></body></html>'}
A.shiftprint54=function(d){if(!SH54.report)return;var w=inlineWindow69();if(!w){toast('المتصفح منع الطباعة');return}w.document.write(shiftPrint54(SH54.report,d.format||paperFor('shifts')));w.document.close()};

var invDelete54=vInv;vInv=function(k){var h=invDelete54(k);if(ST.role==='admin'&&X.sv&&X.sv.t==='r'&&X.sv.cancelled)h+='<div class="page"><button class="btn ghost" style="color:#b91c1c;border-color:#b91c1c" data-a="delret204">حذف نهائي للمرتجع الملغي</button><p class="mut">المرتجع ملغي ومش تابع لوردية وملهوش دفعات. الحذف بيشيله من القائمة نهائي وبيسجل الحركة في سجل التلاعب.</p></div>';else if(ST.role==='admin'&&k==='s'&&X.sv&&X.sv.cashier_shift_id)h+='<div class="page"><button class="btn ghost" style="color:#b91c1c;border-color:#b91c1c" data-a="shiftdelete54">حذف نهائي للفاتورة</button><p class="mut">يتم عكس المخزون والحساب، مع إبقاء نسخة تدقيق خاصة بالإدارة.</p></div>';else if(ST.role==='admin'&&k==='s'&&X.sv&&X.sv.t!=='r'&&X.sv.cancelled&&!X.sv.cashier_shift_id)h+='<div class="page"><button class="btn ghost" style="color:#b91c1c;border-color:#b91c1c" data-a="delcan97">حذف نهائي للفاتورة الملغية</button><p class="mut">الفاتورة ملغية ومش تابعة لوردية وملهاش مرتجع. الحذف بيشيلها من القائمة نهائي وبيسجل الحركة في سجل التلاعب.</p></div>';else if(ST.role==='admin'&&k==='b'&&X.sv&&X.sv.cancelled)h+='<div class="page"><button class="btn ghost" style="color:#b91c1c;border-color:#b91c1c" data-a="delbuy99">حذف نهائي لفاتورة الشراء الملغية</button><p class="mut">فاتورة الشراء ملغية وملهاش مرتجع. الحذف بيشيلها من القائمة نهائي وبيسجل الحركة في سجل التلاعب.</p></div>';try{var _db=h.match(/<div class="page"><button class="btn ghost" style="color:#b91c1c;border-color:#b91c1c" data-a="(?:delcan97|delbuy99|shiftdelete54)">[\s\S]*?<\/p><\/div>/);if(_db){var _pi=h.indexOf('data-a="xprint"');var _pr=_pi>0?h.lastIndexOf('<button',_pi):-1;if(_pr>0){h=h.replace(_db[0],'');h=h.slice(0,_pr)+_db[0]+h.slice(_pr)}}}catch(e){}return h};
A.delbuy99=function(){var v=X.sv;if(ST.role!=='admin'||!v||ST.busy)return;var c=prompt('حذف نهائي. اكتب رقم الفاتورة للتأكيد: '+v.no);if(c===null||c===undefined)return;if(String(c).trim()!==String(v.no).trim()){try{toast('الرقم مش مطابق — اكتب '+v.no+' بالظبط')}catch(e){};return}var reason=prompt('سبب الحذف (إلزامي)');if(!reason||String(reason).trim().length<3){try{toast('اكتب سبب واضح')}catch(e){};return}if(!confirm('فاتورة الشراء هتتشال نهائي من القائمة والحركة هتتسجل في سجل التلاعب. تأكيد؟'))return;ST.busy=true;ST.err='';render();rpc('admin_delete_cancelled_purchase',{p_id:v.id,p_confirm:c,p_reason:reason}).then(function(r){ST.busy=false;X.sv=null;X.bsub='list';try{toast('تم حذف فاتورة الشراء '+((r&&r.no)||v.no))}catch(e){};window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e);ST.err=/purchase_in_closed_period/.test(m)?'الفاتورة في فترة مقفلة — مينفعش تتمسح.':/purchase_has_returns/.test(m)?'الفاتورة عليها مرتجع — راجعه الأول.':/purchase_not_cancelled/.test(m)?'الحذف النهائي لفاتورة الشراء الملغية بس.':/confirmation_and_reason_required/.test(m)?'اكتب رقم الفاتورة والسبب صح.':/permission|not_allowed|42501/i.test(m)?'الحذف للمدير بس.':tr(m);try{toast(ST.err)}catch(x){};render()})};
A.delret204=function(){var v=X.sv;if(ST.role!=='admin'||!v||v.t!=='r'||!v.cancelled||ST.busy)return;var c=prompt('حذف نهائي. اكتب رقم المرتجع للتأكيد: '+v.no);if(c===null||c===undefined)return;if(String(c).trim()!==String(v.no).trim()){try{toast('الرقم مش مطابق — اكتب '+v.no+' بالظبط')}catch(e){};return}var reason=prompt('سبب الحذف (إلزامي)');if(!reason||String(reason).trim().length<3){try{toast('اكتب سبب واضح')}catch(e){};return}if(!confirm('المرتجع هيتشال نهائي من القائمة والحركة هتتسجل في سجل التلاعب. تأكيد؟'))return;ST.busy=true;ST.err='';render();rpc('admin_delete_cancelled_return',{p_id:Number(v.id),p_confirm:c,p_reason:reason}).then(function(r){ST.busy=false;X.sv=null;X.sub='list';try{toast('تم حذف المرتجع '+((r&&r.no)||v.no))}catch(e){};try{if(window.__REFRESH_BAL40)window.__REFRESH_BAL40()}catch(e){};window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e);ST.err=/return_in_shift/.test(m)?'المرتجع تابع لوردية — امسحه من تقرير الوردية.':/return_not_cancelled/.test(m)?'الحذف النهائي للمرتجع الملغي بس.':/has_payments|return_has_payments/.test(m)?'المرتجع عليه دفعات — اقفلها الأول.':/confirmation_and_reason_required/.test(m)?'اكتب رقم المرتجع والسبب صح.':/permission|not_allowed|42501/i.test(m)?'الحذف للمدير بس.':tr(m);try{toast(ST.err)}catch(x){};render()})};
A.delcan97=function(){var v=X.sv;if(ST.role!=='admin'||!v||ST.busy)return;var c=prompt('حذف نهائي. اكتب رقم الفاتورة للتأكيد: '+v.no);if(c===null||c===undefined)return;if(String(c).trim()!==String(v.no).trim()){try{toast('الرقم مش مطابق — اكتب '+v.no+' بالظبط')}catch(e){};return}var reason=prompt('سبب الحذف (إلزامي)');if(!reason||String(reason).trim().length<3){try{toast('اكتب سبب واضح')}catch(e){};return}if(!confirm('الفاتورة هتتشال نهائي من القائمة والحركة هتتسجل في سجل التلاعب. تأكيد؟'))return;ST.busy=true;ST.err='';render();rpc('admin_delete_cancelled_sale',{p_id:v.id,p_confirm:c,p_reason:reason}).then(function(r){ST.busy=false;X.sv=null;X.sub='list';try{toast('تم حذف الفاتورة '+((r&&r.no)||v.no))}catch(e){};window.__LIGHT=1;setTimeout(function(){window.__LIGHT=0},15000);return loadAll().then(function(){window.__LIGHT=0;render()},function(e2){window.__LIGHT=0;throw e2})}).catch(function(e){ST.busy=false;var m=String((e&&e.message)||e);ST.err=/sale_in_shift/.test(m)?'الفاتورة تابعة لوردية — امسحها من تقرير الوردية.':/sale_not_cancelled/.test(m)?'الحذف النهائي للفواتير الملغية بس.':/invoice_has_returns/.test(m)?'الفاتورة عليها مرتجع — راجعه الأول.':/confirmation_and_reason_required/.test(m)?'اكتب رقم الفاتورة والسبب صح.':/permission|not_allowed|42501/i.test(m)?'الحذف للمدير بس.':tr(m);try{toast(ST.err)}catch(x){};render()})};
A.shiftdelete54=function(){var v=X.sv;if(ST.role!=='admin'||!v)return;var c=prompt('حذف نهائي. اكتب رقم الفاتورة للتأكيد: '+v.no);if(c===null||c===undefined)return;if(String(c).trim()!==String(v.no).trim()){try{toast('الرقم مش مطابق — اكتب '+v.no+' بالظبط')}catch(e){};return}var reason=prompt('سبب الحذف (إلزامي)');if(!reason||reason.trim().length<3){toast('اكتب سبب واضح');return}if(!confirm('سيتم حذف الفاتورة من القائمة وعكس أثرها. تستمر نسخة التدقيق. تأكيد نهائي؟'))return;rpc('shift54_delete_invoice',{p_id:v.id,p_confirm:c,p_reason:reason}).then(function(){toast('تم الحذف مع حفظ سجل التدقيق');SH54.back=false;ST.tab='shifts54';return A.shiftview54({id:v.cashier_shift_id})}).catch(function(e){toast(shiftErr54(e))})};
var reportAudit54=shiftReport54;shiftReport54=function(r){return reportAudit54(r)+(ST.role==='admin'&&(r.deleted_invoices||[]).length?'<details class="box"><summary>فواتير حُذفت نهائياً من القائمة</summary>'+r.deleted_invoices.map(function(d){return '<p>'+esc(d.no)+' • '+esc(d.reason)+'<br>'+esc(shiftDate54(d.deleted_at))+'</p>'}).join('')+'</details>':'')};

A.shiftlookup54=function(){var id=__NUMP(val('shlookup54'));if(Number.isInteger(id)&&id>0)A.shiftview54({id:id})};

var users55=vUsers;vUsers=function(){var h=users55();if(ST.usersError){h=h.replace(/<h2>المستخدمين \(.*?\)<\/h2>/,'<h2>المستخدمين</h2>');h=h.replace('<div class="empty">مفيش نتائج</div>','').replace('<div class="empty">جاري التحميل...</div>','');h=h.replace('<div class="page">','<div class="page"><div class="err">تعذر تحميل المستخدمين، ده مش معناه إنهم اتحذفوا.<div style="direction:ltr;overflow-wrap:anywhere;font-size:12px">'+esc(ST.usersError)+'</div><button class="btn ghost" data-a="usersretry55">إعادة التحميل</button></div>')}if(ST.usersLoading)h=h.replace('<div class="page">','<div class="page"><div class="mut">جاري تحميل المستخدمين...</div>');if(ST.usersLoading&&!ST.users)h=h.replace(/<h2>المستخدمين \(.*?\)<\/h2>/,'<h2>المستخدمين</h2>');return h};A.usersretry55=loadUsers;
/* patch56: server-filtered shift history. Cairo dates are inclusive. */
SH54.filter={cashier:'',from:'',to:''};SH54.cashiers=[];SH54.hasMore=false;SH54.seq=0;
var load56=shiftLoad54;shiftLoad54=function(){if(!SH54.all)return load56();var seq=++SH54.seq;SH54.loading=true;SH54.error='';render();var f=SH54.filter;return rpc('shift56_search',{p_cashier:f.cashier||null,p_from:f.from||null,p_to:f.to||null}).then(function(r){if(seq!==SH54.seq)return;SH54.rows=r.rows||[];SH54.cashiers=r.cashiers||[];SH54.hasMore=!!r.has_more;SH54.loading=false;render()}).catch(function(e){if(seq!==SH54.seq)return;SH54.rows=[];SH54.loading=false;SH54.error=/invalid_date_range/.test(e.message)?'تاريخ البداية لازم يكون قبل أو نفس تاريخ النهاية':tr(e.message);render()})};
A.shiftload54=shiftLoad54;
A.shiftfilter56=function(){var f={cashier:val('shcash56'),from:val('shfrom56'),to:val('shto56')};if(f.from&&f.to&&f.from>f.to){toast('تاريخ البداية لازم يكون قبل أو نفس تاريخ النهاية');return}SH54.filter=f;SH54.report=null;SH54.rows=[];shiftLoad54()};
A.shiftclear56=function(){SH54.filter={cashier:'',from:'',to:''};SH54.rows=[];SH54.report=null;shiftLoad54()};
var page56=shiftPage54;shiftPage54=function(){var h=page56();if(!SH54.all||!can53('shifts.manage'))return h;var f=SH54.filter;var form='<div class="box" style="border:2px solid #1e2380"><h3 style="margin-top:0">بحث الورديات بالاسم والتاريخ</h3><label class="lbl">اسم الكاشير</label><select id="shcash56"><option value="">كل الكاشيرات</option>'+SH54.cashiers.map(function(c){var duplicate=SH54.cashiers.filter(function(x){return x.name===c.name}).length>1;return '<option value="'+esc(c.id)+'"'+(f.cashier===c.id?' selected':'')+'>'+esc(c.name)+(duplicate?' • '+esc(c.id.slice(0,8)):'')+'</option>'}).join('')+'</select><label class="lbl">من تاريخ</label><input type="date" id="shfrom56" value="'+esc(f.from)+'"><label class="lbl">إلى تاريخ</label><input type="date" id="shto56" value="'+esc(f.to)+'"><p class="mut">حسب تاريخ فتح الوردية بتوقيت القاهرة. ليوم واحد اختار نفس التاريخ في الخانتين. لو سيبت التاريخ فاضي هتظهر كل التواريخ.</p><button class="btn" data-a="shiftfilter56">عرض الورديات</button><button class="btn ghost" style="margin-top:8px" data-a="shiftclear56">مسح الفلاتر</button></div>';
 h=h.replace('<h3>سجل الورديات',form+'<h3>سجل الورديات');if(!SH54.loading&&!SH54.error&&!SH54.rows.length)h=h.replace('<small class="mut">آخر 250 وردية.','<div class="empty">لا توجد ورديات مطابقة للاسم والتاريخ المحددين.</div><small class="mut">آخر 250 وردية.');h=h.replace('آخر 250 وردية.',SH54.hasMore?'فيه أكثر من 250 وردية مطابقة. ظاهر أحدث 250، ضيّق التاريخ لعرض الباقي.':'عدد الورديات المطابقة: '+SH54.rows.length+'.');return h};
/* patch57: private phone-friendly data export. */
ACCESS_GROUPS.filter(function(g){return g[0]==='admin'}).forEach(function(g){if(!g[2].some(function(k){return k[0]==='backup.export'}))g[2].push(['backup.export','تصدير نسخة بيانات العمل (المدير العام فقط)'])});
var EX57={busy:false,data:null,url:'',name:'',error:''};
function export57View(){var counts=EX57.data&&EX57.data.row_counts||{},rows=Object.keys(counts).reduce(function(n,k){return n+Number(counts[k])},0);return '<div class="box" style="border:2px solid #1e2380"><h2 style="margin-top:0">تصدير نسخة احتياطية</h2><p>نزّل بيانات المحل على موبايلك واحتفظ بنسخة خارج السيستم بعد نهاية الشغل. التصدير للمدير العام فقط.</p><button class="btn" data-a="export57" '+(EX57.busy?'disabled':'')+'>'+(EX57.busy?'جاري تجهيز البيانات...':'تصدير نسخة احتياطية')+'</button>'+(EX57.error?'<div class="err">'+esc(EX57.error)+'</div>':'')+(EX57.url?'<div style="background:#e2e4f4;padding:12px;border-radius:12px;margin-top:12px"><b>الملف جاهز للحفظ</b><div>'+Object.keys(counts).length+' جدول • '+rows+' صف</div><div dir="ltr" style="overflow-wrap:anywhere;font-size:12px">'+esc(EX57.name)+'</div><a class="btn am" style="display:block;text-align:center;margin-top:8px" href="'+EX57.url+'" download="'+esc(EX57.name)+'">حفظ الملف على الموبايل</a><small>اتأكد إنه ظهر في التنزيلات. لو المتصفح منع التنزيل التلقائي اضغط الزر ده.</small></div>':'')+'<details style="margin-top:16px"><summary><b>المحتويات وطريقة الاستعادة</b></summary><p>يشمل المنتجات والعملاء والموردين والفواتير والمرتجعات والخزينة والورديات والجرد والإعدادات وصلاحيات الفريق وبيانات تعريف حسابات الدخول بدون أسرار.</p><p>لا يشمل كلمات السر أو أكواد الدخول أو ملفات الصور نفسها أو كود النظام ودوال السيرفر. روابط الصور موجودة. استخدم زر تنزيل الصور في الأسفل لحفظ ملفاتها.</p><p>على نفس المشروع ونفس إصدار الجداول، اختار الملف من استعادة البيانات. الاستعادة تضيف الصفوف الناقصة فقط، ولا تصلح قيمة اتعدلت ولا تحذف الموجود. لا تستعد نسخة أقدم من آخر إقفال. لو المشروع ضاع بالكامل، لازم تجهيز قاعدة بنفس الجداول والدوال والسياسات وإعادة حسابات الدخول وربط معرفاتها أولاً. اختبر الاستعادة على مشروع منفصل قبل الاعتماد عليها.</p><p style="color:#b45309">الملف غير مشفر وبه بيانات العملاء والأرصدة. خزّنه في مكان خاص وآمن. دي نسخة بيانات مش نسخة تشغيل كاملة للمشروع.</p></details></div>'}
var bak57=vBak;vBak=function(){if(ST.role!=='admin')return '<div class="page"><div class="err">النسخ الاحتياطي للمدير العام فقط</div></div>';var h=bak57();h=h.replace('<h2>النسخ الاحتياطي</h2>','<h2>النسخ الاحتياطي</h2>'+export57View());h=h.replace('كل جداول النظام (المنتجات، العملاء، الطلبات، الفواتير، الخزينة، المصروفات، الإعدادات...) وعدادات أرقام الفواتير.','جداول بيانات العمل وعدادات أرقام الفواتير. النسخ المحفوظة هنا في نفس قاعدة البيانات، وليست بديلاً عن ملف تحتفظ به خارجها.');h=h.replace('مناسبة لو الجداول اتمسحت أو اتبوظت.','لا ترجع قيمة اتعدلت ولا تصلح قاعدة تالفة، ولا تعيد إنشاء الجداول.');h=h.replace('تنزيل نسخة كاملة</button>','نسخة احتياطية + تنزيل</button>').replace('<div class="row" style="margin-top:10px;gap:10px">','<div style="margin-top:10px;display:grid;gap:10px">');return h};
A.export57=function(){if(ST.role!=='admin'||EX57.busy)return;EX57.busy=true;EX57.error='';render();return rpc('admin_export57',{}).then(function(d){if(!d||d.app!=='almokhtar'||d.export_version!==57||!d.tables||!Array.isArray(d.auth_users_metadata))throw Error('التصدير ماكتملش — جرّب تاني.');if(EX57.url)URL.revokeObjectURL(EX57.url);EX57.data=d;var dt=new Date(d.ts);var parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(dt),p={};parts.forEach(function(x){p[x.type]=x.value});EX57.name='almokhtar-data-'+p.year+'-'+p.month+'-'+p.day+'_'+p.hour+'-'+p.minute+'-'+p.second+'-Cairo.json';EX57.url=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json;charset=utf-8'}));EX57.busy=false;render();var a=document.createElement('a');a.href=EX57.url;a.download=EX57.name;document.body.appendChild(a);a.click();a.remove()}).catch(function(e){EX57.busy=false;EX57.error=tr(e.message||'تعذر تجهيز النسخة');render()})};
/* patch59: guided NEW PROJECT import, never an overwrite tool for a live shop. */
var RC59={busy:false,preview:null,error:'',msg:''};
var bak59=vBak;vBak=function(){var h=bak59();if(ST.role!=='admin')return h;var p=RC59.preview;var box='<div class="box" style="border:2px solid #b45309"><h2>إنقاذ مشروع جديد</h2><p>فقط لو المشروع الأصلي ضاع وعملت مشروع جديد بملف إعادة البناء. لا تستخدمه لإصلاح أصناف محذوفة في المحل الحالي، استخدم استعادة من ملف العادية.</p><details><summary>قبل اختيار النسخة</summary><p>أنشئ حسابات Auth بالإيميلات الأصلية في المشروع الجديد. ادخل بنفس إيميل مدير نشط موجود في النسخة. الملف يربط المعرفات الجديدة تلقائياً بعد مراجعتك، ولا يغير كلمات السر. يلزم مشروع أعمال فارغ. لا تضف فواتير أو أصناف قبل الاسترجاع. الصور وكود الموقع ودالة الدخول خطوات منفصلة.</p></details><label class="btn ghost" style="display:block;text-align:center;margin-top:12px">اختيار JSON لمعاينة ربط الحسابات<input type="file" id="recoveryfile59" accept=".json,application/json" style="display:none" '+(RC59.busy?'disabled':'')+'></label>'+(RC59.busy?'<p>جاري المعالجة، لا تقفل الشاشة...</p>':'')+(RC59.error?'<div class="err">'+esc(RC59.error)+'</div>':'')+(RC59.msg?'<div class="mut">'+esc(RC59.msg)+'</div>':'');if(p){box+='<h3>راجع ربط حسابات الدخول</h3>'+p.mapping.map(function(m){return '<div style="padding:10px 0;border-bottom:1px solid #ddd"><b dir="ltr" style="overflow-wrap:anywhere">'+esc(m.email)+'</b><div class="mut" style="font-size:11px;overflow-wrap:anywhere">القديم: '+esc(m.old_id)+'<br>الجديد: '+esc(m.new_id)+'</div></div>'}).join('')+'<p>الاستيراد يعيد جميع جداول بيانات النسخة ويربط مراجع المستخدمين، بما فيها سجل الحركات. العملية واحدة: أي خطأ يلغي بيانات الاستيراد كلها. بيانات الحسابات المؤقتة الموجودة في المشروع الجديد ستستبدل بملفاتها الأصلية من النسخة. لا يحذف فواتير أو بيانات محل موجود، ويرفض المشروع غير الفارغ.</p><p>المعاينة صالحة 30 دقيقة. راجع الإيميلات، مفيش استرجاع لكلمات السر.</p><label class="lbl">اكتب: استرجاع في مشروع جديد</label><input id="recoveryconfirm59" autocomplete="off"><button class="btn" style="margin-top:10px;background:#b45309" data-a="recoverycommit59" '+(RC59.busy?'disabled':'')+'>تأكيد الاستيراد في المشروع الجديد</button>'}box+='<small>بعد النجاح راجع الأرصدة والصور والورديات والصلاحيات قبل تشغيل المحل. ده مش زر استبدال القيم في المشروع الحالي.</small></div>';return h.replace('<h3 style="margin:14px 2px 6px">النسخ المحفوظة',box+'<h3 style="margin:14px 2px 6px">النسخ المحفوظة')};
function recoveryPreview59(d){if(ST.role!=='admin'||RC59.busy)return;RC59.busy=true;RC59.preview=null;RC59.error='';RC59.msg='';render();return rpc('recovery59_preview',{p_data:d}).then(function(r){RC59.preview=r;RC59.busy=false;render()}).catch(function(e){RC59.busy=false;RC59.error=tr(e.message);render()})}
document.addEventListener('change',function(ev){if(!ev.target||ev.target.id!=='recoveryfile59')return;var f=ev.target.files[0];if(!f)return;f.text().then(function(s){return recoveryPreview59(JSON.parse(s))}).catch(function(){RC59.error='تعذر قراءة JSON';render()})});
A.recoverycommit59=function(){if(ST.role!=='admin'||RC59.busy||!RC59.preview)return;if(val('recoveryconfirm59')!=='استرجاع في مشروع جديد'){toast('اكتب جملة التأكيد بالضبط');return}if(!confirm('راجعت إيميل كل حساب؟ سيتم استيراد النسخة في المشروع الجديد وربط المعرفات.'))return;RC59.busy=true;RC59.error='';render();return rpc('recovery59_commit',{p_id:RC59.preview.id,p_confirmation:'استرجاع في مشروع جديد'}).then(function(r){RC59.busy=false;RC59.preview=null;RC59.msg='تم استيراد '+r.rows+' صف وربط '+r.mapped_users+' حساب. اقفل التطبيق وافتحه وراجع البيانات والصور والأرصدة قبل الشغل.';render()}).catch(function(e){RC59.busy=false;RC59.error=tr(e.message);render()})};
var orders61=vOrd;vOrd=function(){var h=orders61();return h.replace(/<div class="page">/,'<div class="page wide-orders">')};
/* patch62: purchase fast entry. Sales and edit flows are unchanged. */
var BP62={selected:null,u:'c',q:1,price:0,query:'',index:0,modal:false,saving:false,retry:null,last:null};
function bpActive62(){return MODE!=='rep'&&ST.tab==='buy'&&X.bsub==='new'&&X.nb&&!X.nb.eid&&can53('purchases.create')}
function bpReset62(){BP62.selected=null;BP62.query='';BP62.index=0;BP62.modal=false;BP62.retry=null;X.bsub='new';X.nb={sup:'',items:[],pay:'cash',paid:0,disc:0,note:''};ST.err=''}
function bpMatches62(){return posMatches(BP62.query)}
function bpCost62(p,u){var _f=(u==='c'&&window.__UC84)?window.__UC84.factor(p,'c'):(Number(p.per||1)||1);return Number(p.cost||0)*_f}
function bpPick62(p){if(!p||BP62.saving||BP62.retry)return;BP62.selected=p;BP62.u='c';BP62.q=1;BP62.price=bpCost62(p,'c');BP62.modal=false;BP62.query='';render();posFocus('bp_unit62')}
function bpResults62(){var a=bpMatches62();return '<div id="bp_results62" style="max-height:280px;overflow:auto">'+(BP62.query||BP62.modal?a.map(function(p,i){return '<button class="btn ghost" style="text-align:right;border-radius:8px;background:'+(i===BP62.index?'#e7e9f6':'#fff')+'" data-a="bppick62" data-id="'+p.id+'"><b>'+esc(p.name)+'</b><div class="mut">تكلفة القطعة '+n(bpCost62(p,'p'))+' • الكرتونة '+n(bpCost62(p,'c'))+' • باركود '+esc(p.barcode||'-')+'</div></button>'}).join('')||'<div class="mut">لا توجد أصناف مطابقة</div>':'')+'</div>'}
function bpAdd62(){if(!bpActive62()||BP62.saving||BP62.retry||!BP62.selected)return;ST.err='';var q=Number(BP62.q),v=Number(BP62.price);if(!Number.isFinite(q)||q<=0){toast('اكتب كمية أكبر من صفر');return posFocus('bp_qty62')}if(!Number.isFinite(v)||v<0){toast('اكتب تكلفة صحيحة');return posFocus('bp_price62')}var p=BP62.selected,old=X.nb.items.filter(function(l){return String(l.pid)===String(p.id)&&l.u===BP62.u&&Number(l.price)===v})[0];if(old)old.q=Number(old.q)+q;else X.nb.items.push({pid:p.id,name:p.name,u:BP62.u,q:q,price:v,sp:Number(BP62.u==='c'?p.carton_price:p.piece_price)||0});BP62.selected=null;BP62.query='';render();posFocus('bp_scan62')}
function bpPanel62(){var p=BP62.selected;return '<div class="box" style="border:2px solid #1e2380"><div style="background:#0a0c26;color:white;border-radius:10px;padding:9px;font-size:12px;line-height:1.9"><b>شراء سريع</b> • F4 أو Alt+4 حفظ وجديدة • F5 أو Alt+5 حفظ وطباعة وجديدة • F1 أو Alt+1 بحث • Esc إغلاق البحث • Ctrl+X مسح السطور بعد تأكيد<br>لو أزرار F بتتحكم في الصوت: استخدم Fn معها أو اختصارات Alt بالأرقام فوق الحروف.</div><label class="lbl">امسح الباركود أو اكتب اسم الصنف ثم اختر بالأسهم وEnter</label><input id="bp_scan62" autocomplete="off" value="'+esc(BP62.query)+'" placeholder="باركود أو اسم الصنف">'+(!BP62.modal?bpResults62():'')+'<div class="row" style="gap:6px;margin-top:8px"><button class="btn ghost" data-a="bpsearch62">F1 / Alt+1 بحث الأصناف</button><button class="btn ghost" data-a="scan" data-t="buy62">الكاميرا</button></div>'+(p?'<h3>'+esc(p.name)+'</h3><button class="pill" data-a="bpcancel62">إلغاء اختيار الصنف</button><div id="bp_unit62" tabindex="0" style="border:2px solid #f59e0b;border-radius:12px;padding:8px;margin:8px 0"><button class="chip '+(BP62.u==='c'?'on':'')+'" data-a="bpunit62" data-u="c">→ كرتونة</button><button class="chip '+(BP62.u==='p'?'on':'')+'" data-a="bpunit62" data-u="p">← قطعة</button> <span class="mut">Enter للكمية</span></div><div class="row"><div class="sp"><label class="lbl">الكمية بكل وحدة</label><input id="bp_qty62" type="hidden" value="'+BP62.q+'">'+window.__PUQ.html('bp',p.id)+'</div><div class="sp"><label class="lbl">تكلفة '+(BP62.u==='c'?'الكرتونة':'القطعة')+'</label><input id="bp_price62" type="number" min="0" step="any" value="'+BP62.price+'"></div></div><button class="btn" style="margin-top:8px" data-a="bpadd62">Enter إضافة والرجوع للمسح</button>':'')+(BP62.retry?'<div class="err">نتيجة الحفظ غير مؤكدة. لا تنشئ فاتورة بديلة. أعد نفس الطلب لتجنب التكرار.<button class="btn ghost" data-a="bpretry62">إعادة التحقق والحفظ بنفس الرقم</button></div>':'')+(BP62.last?'<button class="btn ghost" data-a="bpreprint62">طباعة آخر فاتورة شراء محفوظة (بدون حفظ جديد)</button>':'')+'</div>'}
var bpView62=vNewBuy;vNewBuy=function(){var h=bpView62();if(!bpActive62())return h;h=h.replace('<div class="box">'+prodPick('nb')+'</div>',bpPanel62()).replace('<h2>فاتورة شراء جديدة</h2>','<h2>فاتورة مشتريات • شراء سريع</h2>');h=h.replace('<br><button class="btn am" data-a="xsaveb">حفظ فاتورة الشراء</button>','<label class="lbl">ملاحظة</label><input data-ch="nbf:note" value="'+esc(X.nb.note||'')+'"><div class="row"><span class="sp">المدفوع</span><b>'+n(X.nb.pay==='cash'?Math.max(0,sum(X.nb.items)-Number(X.nb.disc||0)):Math.min(Number(X.nb.paid||0),Math.max(0,sum(X.nb.items)-Number(X.nb.disc||0))))+' ج</b></div><div class="row"><span class="sp">الباقي للمورد</span><b>'+n(X.nb.pay==='cash'?0:Math.max(0,sum(X.nb.items)-Number(X.nb.disc||0)-Number(X.nb.paid||0)))+' ج</b></div><br><button class="btn am" data-a="xsaveb">F4 / Alt+4 حفظ وجديدة</button><button class="btn ghost" style="margin-top:8px" data-a="bpprintsave62">F5 / Alt+5 حفظ وطباعة وجديدة</button>');if(BP62.modal)h+='<div class="sheet"><div style="max-width:760px" data-stop="1"><h2>F1 بحث أصناف المشتريات</h2><input id="bp_search62" value="'+esc(BP62.query)+'" placeholder="اسم أو باركود">'+bpResults62()+'<button class="btn ghost" data-a="bpclose62">Esc إغلاق</button></div></div>';return h};
var bpNew62=A.xnewb;A.xnewb=function(){var key='mk_bp_pending_'+(ST.prof&&ST.prof.id),r;try{r=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}bpReset62();if(r){BP62.retry=r;X.nb=JSON.parse(JSON.stringify(r.draft));toast('توجد فاتورة شراء بنتيجة غير مؤكدة، أعد التحقق بنفس الرقم')}bpNew62();if(r)X.nb=JSON.parse(JSON.stringify(r.draft));render();posFocus('bp_scan62')};
function bpSave62(print,retry){if(!bpActive62()||BP62.saving)return;if(BP62.selected){ST.err='فيه صنف لسه ما اتضافش للفاتورة. اضغط إضافة أو ألغِه قبل الحفظ.';try{toast(ST.err)}catch(x){}render();return}var nb=X.nb;if(!nb.sup){ST.err='اختار المورد';render();return}if(!nb.items.length){toast('ضيف صنف الأول');return}if(Number(nb.disc)<0||Number(nb.paid)<0||!Number.isFinite(Number(nb.disc))||!Number.isFinite(Number(nb.paid))){toast('راجع الخصم والمدفوع');return}var r=retry||BP62.retry;if(!r){r={id:crypto.randomUUID(),payload:{supplier_id:Number(nb.sup),items:nb.items.map(pcsFix),disc:Number(nb.disc)||0,pay:nb.pay,paid:Number(nb.paid)||0,note:nb.note||''},draft:JSON.parse(JSON.stringify(nb)),print:!!print}}var w=r.print?posOpenPrint():null;BP62.saving=true;BP62.retry=r;try{localStorage.setItem('mk_bp_pending_'+ST.prof.id,JSON.stringify(r))}catch(e){}render();return rpc('post_purchase_pos',{p:r.payload,p_request_id:r.id}).then(function(v){if(!v||!v.no)throw Error('invalid_save_result');BP62.saving=false;BP62.last=Object.assign({},v,{t:'b'});try{localStorage.removeItem('mk_bp_pending_'+ST.prof.id)}catch(e){}bpReset62();toast('تم حفظ فاتورة الشراء '+v.no+' • فاتورة جديدة');render();posFocus('bp_scan62');if(r.print)posPrintInvoice('b',BP62.last,w);return loadAll().then(function(){render();posFocus('bp_scan62')}).catch(function(){toast('الفاتورة محفوظة لكن تحديث البيانات فشل')})}).catch(function(e){BP62.saving=false;if(w&&!w.closed)w.close();var m=String(e.message||'');if(/not allowed|bad |bad_|supplier|required|unknown|no items|function|schema cache|request_payload_changed|P0001|42501/.test(m)){BP62.retry=null;try{localStorage.removeItem('mk_bp_pending_'+ST.prof.id)}catch(x){}ST.err=/function|schema cache/.test(m)?'حفظ الشراء السريع مش متاح دلوقتي — كلّم الدعم.':tr(m)}else ST.err='الاتصال اتقطع أثناء الحفظ. أعد التحقق بنفس الرقم لتجنب تكرار الشراء.';render()})}
var bpOldSave62=A.xsaveb;A.xsaveb=function(){return bpActive62()?bpSave62(false):bpOldSave62()};A.bpprintsave62=function(){return bpSave62(true)};A.bpretry62=function(){return bpSave62(false,BP62.retry)};A.bpreprint62=function(){if(BP62.last)return posPrintInvoice('b',BP62.last)};A.bpsearch62=function(){BP62.modal=true;BP62.query='';BP62.index=0;render();posFocus('bp_search62')};A.bpclose62=function(){BP62.modal=false;BP62.query='';render();posFocus('bp_scan62')};A.bppick62=function(d){bpPick62(ST.prods.filter(function(p){return String(p.id)===String(d.id)})[0])};A.bpcancel62=function(){BP62.selected=null;render();posFocus('bp_scan62')};A.bpadd62=bpAdd62;try{window.__BPADD95=function(pid,u,q){var p=ST.prods.filter(function(x){return String(x.id)===String(pid)})[0];if(!p)return false;BP62.selected=p;BP62.u=u;BP62.q=Number(q);try{var _pr=(typeof WP==='function')?Number(WP(p,u)):NaN;if(isFinite(_pr))BP62.price=_pr}catch(e){}A.bpadd62();return true}}catch(e){};A.bpunit62=function(d){BP62.u=d.u;BP62.price=bpCost62(BP62.selected,d.u);render();posFocus('bp_unit62')};
var bpScan62=scanDo;scanDo=function(code,t){if(t==='buy62'&&bpActive62()){var a=ST.prods.filter(function(p){return String(p.barcode||'')===String(code)});if(a.length===1)return bpPick62(a[0]);BP62.query=String(code);BP62.index=0;render();posFocus('bp_scan62');return}return bpScan62(code,t)};
document.addEventListener('input',function(e){if(!bpActive62()||BP62.saving||BP62.retry)return;var id=e.target.id;if(id==='bp_qty62')BP62.q=e.target.value;if(id==='bp_price62')BP62.price=e.target.value;if(id==='bp_scan62'||id==='bp_search62'){BP62.query=e.target.value;BP62.index=0;var list=document.getElementById('bp_results62');if(list)list.outerHTML=bpResults62()}});
document.addEventListener('keydown',function(e){if(!bpActive62())return;var id=e.target&&e.target.id;if(BP62.saving||BP62.retry){if(['F1','F4','F5','Enter'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();if(!BP62.saving&&['F4','F5'].includes(e.key))bpSave62(false,BP62.retry)}return}if(e.key==='F1'){e.preventDefault();A.bpsearch62();return}if(['F4','F5'].includes(e.key)){e.preventDefault();if(!e.repeat)bpSave62(e.key==='F5');return}if(e.key==='Escape'&&BP62.modal){e.preventDefault();A.bpclose62();return}if(e.ctrlKey&&!e.shiftKey&&e.key.toLowerCase()==='x'){var selected=typeof e.target.selectionStart==='number'&&e.target.selectionEnd>e.target.selectionStart;if(selected||String(window.getSelection()||'').length)return;e.preventDefault();if(confirm('تمسح كل سطور فاتورة الشراء الحالية؟')){X.nb.items=[];BP62.selected=null;render();posFocus('bp_scan62')}return}if(id==='bp_scan62'||id==='bp_search62'){if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();var a=bpMatches62();BP62.index=Math.max(0,Math.min(a.length-1,BP62.index+(e.key==='ArrowDown'?1:-1)));var el=document.getElementById('bp_results62');if(el){el.outerHTML=bpResults62();el=document.getElementById('bp_results62');var on=el.children[BP62.index];if(on)on.scrollIntoView({block:'nearest'})}}else if(e.key==='Enter'){e.preventDefault();var exact=ST.prods.filter(function(p){return String(p.barcode||'')===BP62.query&&BP62.query});bpPick62(exact.length===1?exact[0]:bpMatches62()[BP62.index])}return}if(id==='bp_unit62'||e.target.closest('#bp_unit62')){if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();A.bpunit62({u:e.key==='ArrowRight'?'c':'p'})}else if(e.key==='Enter'){e.preventDefault();posFocus('bp_qty62')}return}if(id==='bp_qty62'&&e.key==='Enter'){e.preventDefault();BP62.q=e.target.value;posFocus('bp_price62')}else if(id==='bp_price62'&&e.key==='Enter'){e.preventDefault();BP62.price=e.target.value;bpAdd62()}},true);
document.addEventListener('click',function(e){if(!bpActive62()||(!BP62.saving&&!BP62.retry))return;var t=e.target.closest('[data-a]');var ALWAYS=['bpretry62','bpreprint62','bppick62','bpunit62','bpadd62','bpcancel62','bpsearch62','bpclose62','xnewb'];if(t&&!ALWAYS.includes(t.dataset.a)){e.preventDefault();e.stopImmediatePropagation()}},true);
['beforeinput','change'].forEach(function(k){document.addEventListener(k,function(e){if(e.target&&e.target.closest&&e.target.closest('#bp_qty62,#bp_price62,[data-puqwrap],#bp_unit62'))return;if(bpActive62()&&(BP62.saving||BP62.retry)){e.preventDefault();e.stopImmediatePropagation();if(k==='change')render()}},true)});

/* patch63: alternatives for laptops whose F-row sends media actions. */
document.addEventListener('keydown',function(e){if(!e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat)return;var key=e.code==='Digit1'?'search':e.code==='Digit4'?'save':e.code==='Digit5'?'print':null;if(!key)return;if(!posActive()&&!bpActive62())return;e.preventDefault();e.stopImmediatePropagation();if(posActive()){if(POS.saving)return;if(key==='search'){if(!POS.retry)A.possearch()}else posSave(key==='print',POS.retry||undefined)}else{if(BP62.saving)return;if(key==='search'){if(!BP62.retry)A.bpsearch62()}else bpSave62(key==='print',BP62.retry||undefined)}},true);

/* patch64: stock guard and cashier-safe sales detail. Backend remains authoritative. */
function saleStock64(items){var used={},bad=[];(items||[]).forEach(function(l){if(l.pid==null)return;var p=ST.prods.filter(function(p){return String(p.id)===String(l.pid)})[0];if(!p)return;var q=Number(l.q)*(l.u==='c'?Number(p.per||1):1);used[p.id]=(used[p.id]||0)+q});Object.keys(used).forEach(function(id){var p=ST.prods.filter(function(p){return String(p.id)===id})[0],extra=X.nv&&X.nv.eid&&X.nv._originalStock64?Number(X.nv._originalStock64[id]||0):0;if(used[id]>Number(p.stock||0)+extra)bad.push(p.name)});return bad}
function whAvail29(p){
  try{
   var C=window.__CNT,wh=(window.__WH&&window.__WH.id)||null;
   if(!wh||!p)return null;
   if(!C||!C.map||C.wh!==wh)return null;
   var v=C.map[String(p.id)];
   return (v===undefined)?0:Number(v);
  }catch(e){return null}
 }
 function whName29(){try{return (typeof window.WHNM==='function')?String(window.WHNM()||''):''}catch(e){return ''}}
 function whPcs29(p,u){
  var q=0;
  try{q=Number(typeof posPcs95==='function'?(posPcs95(p,u)||0):0)}catch(e){q=0}
  if(!(q>0)){try{if(window.__UC84&&typeof window.__UC84.factor==='function'){var _f=Number(window.__UC84.factor(p,u)||0);if(_f>0)q=_f}}catch(e){}}
  if(!(q>0))q=(u==='c')?((Number(p.per||1))||1):1;
  return q>0?q:1;
 }
 function whExtra29(id){
  try{
   if(X.nv&&X.nv.eid&&X.nv._originalStock64)return Number(X.nv._originalStock64[id]||0);
  }catch(e){}
  return 0;
 }
 function whShort29(items){
  var wh=(window.__WH&&window.__WH.id)||null;if(!wh)return null;
  var C=window.__CNT;
  if(C&&C.err)return 'err';
  if(!C||!C.map||C.wh!==wh){try{if(window.__CNTLOAD)window.__CNTLOAD()}catch(e){}return 'loading'}
  var need={},nm={},bad=[];
  (items||[]).forEach(function(l){
   if(l.pid==null)return;
   var p=ST.prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p)return;
   need[p.id]=(need[p.id]||0)+Number(l.q||0)*whPcs29(p,l.u);nm[p.id]=p.name;
  });
  Object.keys(need).forEach(function(id){
   var have=Number(C.map[String(id)]||0)+whExtra29(id);
   if(need[id]>have)bad.push({name:nm[id],need:need[id],have:have,diff:need[id]-have});
  });
  return bad;
 }
 function whMsg29(items){
  var b=whShort29(items);
  if(b==='loading')return 'لحظة، بجيب رصيد المخزن المختار…';
  if(b==='err')return 'رصيد المخزن مش متاح دلوقتي — اضغط تحديث وجرّب تاني';
  if(!b||!b.length)return '';
  var wn=whName29();
  return 'الكمية غير متاحة في المخزن'+(wn?' «'+wn+'»':'')+'. '+b.map(function(x){return x.name+': المطلوب '+n(x.need)+' قطعة، المتاح '+n(x.have)+'، الفرق '+n(x.diff)}).join(' • ')+'. قلّل الكمية أو غيّر المخزن.';
 }
 window.__MKA29=function(wrap,lines){
  try{
   var mk=window.__MK||{},X=mk.X,ST=mk.ST;if(!X||!ST||!wrap)return;
   var old=wrap.querySelectorAll('.mkavail'),i;
   for(i=0;i<old.length;i++){if(old[i].parentNode)old[i].parentNode.removeChild(old[i])}
   if(!X.nv||!X.nv.items)return;
   (lines||[]).forEach(function(box){
    try{
     var rm=box.querySelector('[data-a="xrm"]');if(!rm)return;
     var l=X.nv.items[Number(rm.getAttribute('data-i'))];if(!l||l.pid==null)return;
     var p=(ST.prods||[]).filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p)return;
     var a=whAvail29(p);if(a===null)return;
     var d=document.createElement('div');
     d.className='mkavail mut';
     d.style.cssText='font-size:11px;line-height:1.5;padding:0 9px 5px;border-bottom:1px solid #f1f3fa';
     d.textContent='المتاح في المخزن'+(whName29()?' «'+whName29()+'»':'')+': '+(window.__PUQ&&window.__PUQ.disp?window.__PUQ.disp(p.id,a):n(a));
     box.parentNode.insertBefore(d,box.nextSibling);
    }catch(e){}
   });
  }catch(e){}
 };
 function whLine29(l){
  try{
   var p=ST.prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p)return '';
   var a=whAvail29(p);if(a===null)return '';
   var nmz=whName29();
   return '<div class="mut" style="grid-column:1/-1;font-size:11px;line-height:1.4">المتاح في المخزن'+(nmz?' «'+esc(nmz)+'»':'')+': '+(window.__PUQ&&window.__PUQ.disp?window.__PUQ.disp(p.id,a):n(a))+'</div>';
  }catch(e){return ''}
 }
 function stockMessage64(items){var wm29=whMsg29(items);if(wm29)return wm29;var bad=saleStock64(items);if(!bad.length)return '';if(ST.role==='cashier'&&!window.__FULL)return 'الكمية غير متاحة';return 'الكمية غير متاحة. '+bad.map(function(name){var p=ST.prods.filter(function(p){return p.name===name})[0];return name+': المتاح '+n(Number(p&&p.stock||0))+' قطعة'}).join(' • ')+'. قلّل الكمية أو غيّر الوحدة قبل الحفظ.'}
var cost64=costNote;costNote=function(l){return ST.role==='cashier'?'':cost64(l)};
var add64=posAdd;posAdd=function(){if(POS.selected&&X.nv&&!(Number(POS.q)>0)){ST.err='اكتب الكمية الأول (أو دوس +) وبعدين Enter';render();posFocus('pos_qty');return}if(POS.selected&&X.nv){var line={pid:POS.selected.id,u:POS.u,q:Number(POS.q)},msg=stockMessage64(X.nv.items.concat([line]));if(msg){ST.err=msg;render();posFocus('pos_qty');return}}ST.err='';return add64()};A.posadd=posAdd;try{window.__POSADD95=function(pid,u,q){var p=ST.prods.filter(function(x){return String(x.id)===String(pid)})[0];if(!p)return false;POS.selected=p;POS.u=u;POS.q=String(q);A.posadd();return true}}catch(e){}
var panel64=posPanel;posPanel=function(){var h=panel64();if(POS.selected&&X.nv&&Number(POS.q)>0){/* v403: مفيش تحذير على سطر وهمي — التحذير بس عند الإضافة أو الحفظ */}return h};
var saleView64=vNewSale;vNewSale=function(){var h=saleView64(),msg=X.nv&&stockMessage64(X.nv.items);if(msg)h=h.replace('<div class="page">','<div class="page"><div class="err" role="alert">'+msg+'</div>');return h};
var save64=posSave;posSave=function(print,retry){if(!POS.retry&&X.nv){var m=stockMessage64(X.nv.items);if(m){ST.err=m;render();return}}return save64(print,retry)};
var genericSave64=A.xsave;A.xsave=function(d){if(X.nv&&!POS.retry){var m=stockMessage64(X.nv.items);if(m){ST.err=m;return render()}}return genericSave64(d)};
var edit64=A.xedit;A.xedit=function(d){var v=X.sv,original={};if(d.k!=='b'&&v)(v.items||[]).forEach(function(l){var p=ST.prods.filter(function(p){return String(p.id)===String(l.pid)})[0];if(p)original[p.id]=(original[p.id]||0)+Number(l.q)*(l.u==='c'?Number(p.per||1):1)});var r=edit64(d);if(d.k!=='b'&&X.nv)X.nv._originalStock64=original;return r};
var saveEdit64=A.xsaveedit;A.xsaveedit=function(d,over){if(d.k!=='b'&&X.nv){var m=stockMessage64(X.nv.items);if(m){ST.err=m;return render()}}return saveEdit64(d,over)};
var tr64=tr;tr=function(m){var _s=String(m||'');var _g=/stock would go negative:?\s*([^\n;]+)/i.exec(_s);if(_g&&_g[1])return 'المخزون مش كافي في «'+_g[1].trim()+'» — قلّل الكمية أو انقل رصيد للمخزن';if(/insufficient stock|stock would go negative/i.test(_s))return 'الكمية غير متاحة في المخزن. قلّل الكمية قبل الحفظ.';if(/^\s*bad item\s*$/i.test(_s))return 'فيه بند مش مطابق — راجع الوحدة والكمية في السطر ده وجرّب تاني';if(/^\s*save_not_applied\s*$/i.test(_s))return 'التغيير ماتحفظش على السيرفر — اضغط تحديث وشوف حالة الطلب';return tr64(m)};
function scrollSales64(){var list=document.getElementById('scanlist53'),index=POS.scanIndex;if(POS.modal){list=document.getElementById('pos_results');index=POS.index;if(list){list.style.maxHeight='55vh';list.style.overflowY='auto'}}if(!list)return;var a=list.children[index];if(!a)return;var r=a.getBoundingClientRect(),b=list.getBoundingClientRect();if(r.bottom>b.bottom)list.scrollTop+=r.bottom-b.bottom;if(r.top<b.top)list.scrollTop-=b.top-r.top}
document.addEventListener('keydown',function(e){if(!posActive())return;var id=e.target&&e.target.id;if(['ArrowDown','ArrowUp'].includes(e.key)&&['pos_scan','pos_search'].includes(id))setTimeout(scrollSales64,0)},true);

/* patch65: invoice print frame, no popup/tab. Silent output needs laptop setup. */
var default65=paperDefault;paperDefault=function(k){if(k==='sales'||k==='purchases')return (ST.role==='cashier'&&!window.__FULL)?'thermal80':'a4';return default65(k)};
posOpenPrint=function(){return {closed:false,close:function(){this.closed=true}}};
var PRINT65={busy:false,last:null};
function framePrint65(html){return new Promise(function(resolve,reject){if(PRINT65.busy)return reject(Error('print_busy'));PRINT65.busy=true;var frame=document.createElement('iframe');frame.title='طباعة الفاتورة';frame.style.cssText='position:fixed;left:-12000px;top:0;width:900px;height:1000px;border:0';frame.setAttribute('aria-hidden','true');var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script').forEach(function(s){s.remove()});var done=false,timer;function clean(){if(done)return;done=true;clearTimeout(timer);PRINT65.busy=false;frame.remove()}frame.onload=function(){var win=frame.contentWindow,d=frame.contentDocument;Promise.all([d.fonts?d.fonts.ready:Promise.resolve(),Promise.all(Array.from(d.images).map(function(im){if(im.complete)return Promise.resolve();return new Promise(function(ok){im.onload=im.onerror=ok;setTimeout(ok,3000)})}))]).then(function(){if(done)return;win.addEventListener('afterprint',function(){setTimeout(clean,500)},{once:true});try{win.focus();win.print();resolve();timer=setTimeout(clean,120000)}catch(e){clean();reject(e)}}).catch(function(e){clean();reject(e)})};frame.srcdoc='<!doctype html>'+doc.documentElement.outerHTML;document.body.appendChild(frame);setTimeout(function(){if(!done&& !frame.contentDocument){clean();reject(Error('print_frame_failed'))}},10000)})}
posPrintInvoice=function(k,v){if(!v||!v.items){toast('الفاتورة غير جاهزة للطباعة');return Promise.resolve()}if(PRINT65.busy){if(k==='b')BP62.last=v;else POS.printFailed=v;toast('استنى انتهاء طلب الطباعة الحالي ثم أعد الطباعة، من غير حفظ جديد');render();return Promise.resolve()}var cid=k==='b'?v.supplier_id:(v.customer_id||v.party_id),cu=(ST.custs||[]).filter(function(c){return String(c.id)===String(cid)})[0]||{};var sp=X.set&&X.set.name!==undefined?Promise.resolve(X.set):api('/rest/v1/settings?select=*&id=eq.1').then(function(r){return r&&r[0]||{}});var tp=(v.id&&!v.qr_token)?api('/rest/v1/sales?select=qr_token&id=eq.'+encodeURIComponent(v.id)).then(function(q){try{if(q&&q[0]&&q[0].qr_token)v.qr_token=q[0].qr_token}catch(e){}return 1}).catch(function(){return 1}):Promise.resolve(1);return Promise.all([sp,pnDebt(k,v,cid),rpc('get_user_print_preferences',{}),tp]).then(function(r){PRINT.mine=r[2]||{};PRINT.loaded=true;PRINT65.last={k:k,doc:v};var ctx={set:r[0],cust:cu,debt:r[1]},fmt=paperFor(k==='b'?'purchases':'sales'),h=fmt==='a4'?pnHtml(k,v,ctx):thermalInvoice(k,v,ctx,fmt==='thermal80'?80:58);return framePrint65(h)}).catch(function(){if(k==='b')BP62.last=v;else POS.printFailed=v;PRINT65.last={k:k,doc:v};toast('الفاتورة محفوظة. تعذر تجهيز الطباعة، أعد الطباعة فقط من غير حفظ جديد');render()})};

/* Persistent desktop navigation. Mobile drawer remains untouched. */
function adminNav61(){return '<div class="dov" data-a="xmenu"><div class="drw" data-stop="1"><div class="dh">'+logo()+'<div><b>اورفكس Orvix</b><small>'+esc(ST.prof.name||'')+'</small></div></div><button class="di" data-a="shiftgo54">ورديات الكاشير</button>'+[['home','الرئيسية'],['sum','ملخص التطبيق'],['ord','الطلبات'],['sale','المبيعات'],['cust','العملاء'],['buy','المشتريات'],['money','الخزينة'],['prod','المنتجات'],['count','الجرد'],['rpt','التقارير'],['ctl','لوحة التحكم'],['ban','البنرات'],['coup','الكوبونات'],['ofr','العروض'],['rep','الفريق'],['users','المستخدمين'],['faq','الأسئلة الشائعة'],['bak','النسخ الاحتياطي']].map(function(t){return '<button class="di '+(ST.tab===t[0]?'on':'')+'" data-a="xgo" data-v="'+t[0]+'">'+t[1]+'</button>'}).join('')+'<button class="di" data-a="logout">تسجيل خروج</button></div></div>'}
var render61=render;render=function(){var wide=window.matchMedia('(min-width:1024px)').matches,logged=!!(ST.sess&&ST.prof&&ST.role);if(wide&&logged&&ST.role!=='rep')X.menu=true;render61();var app=document.querySelector('.app');app.classList.toggle('desktop-nav61',wide&&logged);if(!wide||!logged)return;if(ST.role==='rep'){var nav=app.querySelector('.rnav');if(!nav){app.insertAdjacentHTML('beforeend',rNav());nav=app.querySelector('.rnav')}if(nav)nav.classList.add('desktop-repnav61')}else if(!app.querySelector('.dov')){app.insertAdjacentHTML('beforeend',ST.role==='admin'?adminNav61():nav53())}};
window.matchMedia('(min-width:1024px)').addEventListener('change',function(e){if(!e.matches&&typeof X!=='undefined')X.menu=false;render()});
/* patch66: per-employee sales options. Missing keys preserve legacy allowance. */
var saleOptions66=['sales.discount','sales.credit'];
ACCESS_GROUPS.filter(function(g){return g[0]==='sales'})[0][2].push(['sales.discount','السماح بخصم على فواتير المبيعات'],['sales.credit','السماح بفواتير مبيعات آجل']);
function saleCan66(k){if(k==='sales.discount'&&ST.role==='cashier'&&!window.__FULL)return false;return ST.role==='admin'||!!(ST.prof&&ST.prof.active!==false&&['manager','cashier','accountant','storekeeper','orderclerk'].indexOf(ST.role)>=0&&(!ST.prof.access_rules||ST.prof.access_rules[k]!==false))}
var treeBase66=tree53;tree53=function(e){var copy=Object.assign({},e,{access_rules:Object.assign({'sales.discount':true,'sales.credit':true},e.access_rules||{})});return treeBase66(copy)};
function saleStock66(v){try{if(!v||!Array.isArray(v.items)||!v.items.length)return '';var prods=(typeof ST!=='undefined'&&ST&&ST.prods)||[];if(!prods||!prods.length)return '';var need={},ord=[];v.items.forEach(function(l){var p=prods.filter(function(x){return String(x.id)===String(l.pid)})[0];if(!p)return;var per=Number(l.pcs);if(!isFinite(per)||per<=0)per=1;var pcs=Math.round(Number(l.q||0)*per*1000)/1000;var k=String(p.id);if(!need[k]){need[k]={name:p.name,avail:Number(p.stock),pcs:0};ord.push(k)}need[k].pcs+=pcs;});var bad=[];ord.forEach(function(k){var o=need[k];if(!isFinite(o.avail))return;if(o.pcs>o.avail)bad.push(o.name+': المتاح '+o.avail+' قطعة، المطلوب '+o.pcs)});if(!bad.length)return '';var sig=v.items.map(function(l){return l.pid+'x'+l.q}).join(',')+'|'+(Number(v.disc)||0);var now=Date.now();if(window.__mkStockOK&&window.__mkStockOK.sig===sig&&now-window.__mkStockOK.t<20000)return '';window.__mkStockOK={sig:sig,t:now};return 'المخزون مش كفاية قبل الحفظ — '+bad.join(' • ')+'. عدّل الكمية. ولو المخزون اتحدّث من مكان تاني، اضغط حفظ تاني خلال ٢٠ ثانية.';}catch(e){return ''}}function saleError66(v){var w29=whMsg29(v&&v.items);if(w29)return w29;var s66=saleStock66(v);if(s66)return s66;if(v&&Number(v.disc)!==0&&!saleCan66('sales.discount'))return 'الإدارة قافلة صلاحية الخصم لحسابك. عدّل الخصم لصفر أو ارجع للإدارة.';if(v&&v.pay==='credit'&&!saleCan66('sales.credit'))return 'الإدارة قافلة البيع الآجل لحسابك. اختار كاش أو ارجع للإدارة.';return ''}
var trBase66=tr;tr=function(m){if(String(m).indexOf('sale_discount_forbidden')>=0)return 'الخصم غير مسموح لحسابك. احذف الخصم أو ارجع للإدارة.';if(String(m).indexOf('sale_credit_forbidden')>=0)return 'البيع الآجل غير مسموح لحسابك. اختار كاش أو ارجع للإدارة.';return trBase66(m)};
var saleView66=vNewSale;vNewSale=function(){var h=saleView66();if(!X.nv)return h;var box=document.createElement('div');box.innerHTML=h;
 if(!saleCan66('sales.discount')){var d=box.querySelector('[data-ch="nvf:disc"]');if(d){d.readOnly=true;d.setAttribute('aria-disabled','true');d.title='الخصم غير مسموح لحسابك';d.insertAdjacentHTML('afterend','<div class="mut">الخصم غير مسموح لحسابك</div><button class="btn ghost" data-a="nodisc66">إلغاء الخصم (صفر)</button>')}}
 if(!saleCan66('sales.credit')){var c=box.querySelector('[data-a="xpay"][data-v="credit"]');if(c){c.disabled=true;c.title='البيع الآجل غير مسموح لحسابك';c.insertAdjacentHTML('afterend','<small class="mut">الآجل مقفول لحسابك</small>')}}
 return box.innerHTML};
var pay66=A.xpay;A.xpay=function(d){if(d.v==='credit'&&!saleCan66('sales.credit')){toast('البيع الآجل غير مسموح لحسابك');return}return pay66.apply(this,arguments)};
var ps66=posSave;posSave=function(){var e=saleError66(X.nv);if(e&&!POS.retry){ST.err=e;toast(e);render();return}return ps66.apply(this,arguments)};
var save66=A.xsave;A.xsave=function(){var e=saleError66(X.nv);if(e&&!POS.retry){ST.err=e;toast(e);render();return}return save66.apply(this,arguments)};
var edit66=A.xsaveedit;A.xsaveedit=function(d){var e=d.k==='s'?saleError66(X.nv):'';if(e){ST.err=e;toast(e);render();return}return edit66.apply(this,arguments)};
/* Server denial is a known failure, never an uncertain network outcome. */
var rpcBase66=rpc;rpc=function(f,b){return rpcBase66(f,b).catch(function(e){if(/sale_(discount|credit)_forbidden/.test(String(e.message))&&POS.retry){POS.retry=null;POS.saving=false;try{localStorage.removeItem('mk_pos_pending_'+ST.prof.id)}catch(x){}}throw e})};

A.nodisc66=function(){if(X.nv){X.nv.disc=0;ST.err='';render()}};

var frame67=framePrint65;framePrint65=function(html){html=html.replace(/size:\s*A4(?=\s*[;}])/gi,'size:A4 portrait');html=html.replace('</head>','<style>html,body,*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}</style></head>');return frame67(html)};

/* patch68: one admin sidebar screen for all user print defaults. */
var PC68={loading:false,error:'',formats:{},edits:{},busy:{},q:'',loaded:false};
var PAPER68=[['thermal80','رول حراري 80 مم'],['thermal58','رول حراري 58 مم'],['a4','A4 طولي'],['a5','نص A4 (A5 طولي)']];
function commonPaper68(u){var f=PC68.formats[u.id]||{},vals=Object.keys(PRINT_KEYS).map(function(k){return f[k]||((k==='sales'||k==='purchases')?(u.role==='cashier'?'thermal80':'a4'):paperDefault(k))});return vals.every(function(v){return v===vals[0]})?vals[0]:'mixed'}
function pagePrint68(){var users=(ST.users||[]).filter(function(u){return ['admin','manager','cashier','accountant','storekeeper','orderclerk','rep'].indexOf(u.role)>=0}).filter(function(u){return !PC68.q||srch((u.name||'')+' '+(u.email||'')+' '+roleLbl(u.role),PC68.q)});return '<div class="page"><h2>إعدادات الطباعة</h2><div class="box"><b>كل الموظفين في مكان واحد</b><p class="mut">اختار الورق للمستخدم واضغط حفظ مرة واحدة. يتطبق على كل مطبوعاته، ويفضل محفوظ لحد ما تغيّره. نص A4 = A5 طولي (148 × 210 مم). الاختيار هنا يحدد تنسيق الورق، مش الطابعة الفعلية.</p><div class="mut">المحفوظ سابقاً بيتحافظ عليه. لو مكتوب «تنسيقات مختلفة» فكل نوع مستند له مقاسه المحفوظ؛ مش هيتغيّر إلا لما تختار مقاس جديد وتحفظه.</div><label class="lbl">بحث بالاسم أو الوظيفة أو الإيميل</label><input id="pcq68" value="'+esc(PC68.q)+'" placeholder="ابحث عن موظف"><button class="btn ghost" style="margin-top:8px" data-a="pcreload68">تحديث القائمة</button></div>'+(PC68.loading?'<div class="box">جاري تحميل الموظفين والإعدادات...</div>':PC68.error?'<div class="err">'+esc(PC68.error)+'</div>':users.map(function(u){var f=PC68.edits[u.id]||commonPaper68(u),busy=!!PC68.busy[u.id];return '<div class="box" data-pcuser="'+esc(u.id)+'"><div class="row"><b class="sp">'+esc(u.name||u.email||'مستخدم')+'</b><span class="st s-approved">'+roleLbl(u.role)+'</span></div><div class="mut" dir="ltr" style="text-align:right">'+esc(u.email||'')+'</div><label class="lbl">نوع الورق لكل المطبوعات</label><select data-pc68="'+esc(u.id)+'" '+(busy?'disabled':'')+'>'+(f==='mixed'?'<option value="mixed">تنسيقات مختلفة (محفوظة سابقاً)</option>':'')+PAPER68.map(function(o){return '<option value="'+o[0]+'"'+(f===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select><button class="btn" style="margin-top:10px" data-a="pcsave68" data-id="'+esc(u.id)+'" '+(busy?'disabled':'')+'>'+(busy?'جاري الحفظ...':'حفظ لهذا المستخدم')+'</button><div class="mut" style="margin-top:5px">'+(u.active===false?'حساب موقوف • ':'')+'يُقرأ الإعداد من جديد عند طباعة الفاتورة.</div></div>'}).join('')||'<div class="empty">لا توجد نتائج</div>')+'<div class="box"><h3>إعداد جهاز الموظف مرة واحدة</h3><p class="mut">اختار الطابعة الفعلية ومقاس الورق من Windows. اضبط نسخة واحدة لكل مهمة في Chrome وتعريف الطابعة (البرنامج يرسل مهمة لكل نسخة)، كل الصفحات، طولي، وألوان لو الطابعة بتدعمها. الطابعة الحرارية تطبع بالأسود. الموقع لا يقدر يفرض الخيارات دي أو يختار طابعة USB.</p><p class="mut">بدون نافذة تأكيد: اقفل Chrome والتطبيق بالكامل وافتح من الاختصار المجهز بعلامة --kiosk-printing. ممكن المعاينة تلمع لحظة وتقفل، لكن مش محتاجة ضغط تأكيد. تغيير الورق هنا وحده لا يلغي نافذة Chrome.</p></div></div>'}
A.printcentral68=function(){if(ST.role!=='admin')return;ST.tab='print68';X.menu=false;render();if(!PC68.loaded)A.pcreload68()};
A.pcreload68=function(){if(ST.role!=='admin'||PC68.loading)return;PC68.loading=true;PC68.error='';render();return Promise.all([rpc('admin_list_users'),rpc('admin_print_preferences68')]).then(function(r){if(!Array.isArray(r[0]))throw Error('invalid_users');ST.users=r[0];PC68.formats=r[1]||{};PC68.edits={};PC68.loaded=true}).catch(function(){PC68.error='تعذر التحميل — جرّب تاني.'}).then(function(){PC68.loading=false;render()})};
A.pcsave68=function(d){if(ST.role!=='admin'||PC68.busy[d.id])return;var el=document.querySelector('[data-pc68="'+CSS.escape(d.id)+'"]');if(!el||el.value==='mixed'){toast('الإعدادات السابقة محفوظة. اختار نوع ورق جديد لو عايز تغيّرها.');return}var f={};Object.keys(PRINT_KEYS).forEach(function(k){f[k]=el.value});PC68.edits[d.id]=el.value;PC68.busy[d.id]=true;render();return rpc('admin_set_user_print_preferences',{p_uid:d.id,p_formats:f}).then(function(){PC68.formats[d.id]=f;if(ST.prof.id===d.id)PRINT.mine=f;toast('تم حفظ إعدادات طباعة المستخدم')}).catch(function(){toast('تعذر الحفظ — الإعداد ما اتغيرش. جرّب تاني.')}).then(function(){PC68.busy[d.id]=false;render()})};
document.addEventListener('change',function(e){if(e.target&&e.target.dataset.pc68)PC68.edits[e.target.dataset.pc68]=e.target.value});
document.addEventListener('input',function(e){if(e.target&&e.target.id==='pcq68'){PC68.q=e.target.value;var pos=e.target.selectionStart;render();var el=document.getElementById('pcq68');if(el){el.focus();el.setSelectionRange(pos,pos)}}});
var nav68=adminNav61;adminNav61=function(){return nav68().replace('<button class="di" data-a="logout">','<button class="di '+(ST.tab==='print68'?'on':'')+'" data-a="printcentral68">إعدادات الطباعة</button><button class="di" data-a="logout">')};
var render68=render;render=function(){if(ST.role==='admin'&&ST.sess&&ST.tab==='print68'){var wide=matchMedia('(min-width:1024px)').matches,root=document.querySelector('.app');root.innerHTML=head('إعدادات الطباعة')+'<div class="page" style="padding-bottom:0"><button class="btn ghost" data-a="xmenu">☰ القائمة</button></div>'+pagePrint68()+((wide||X.menu)?adminNav61():'');root.classList.toggle('desktop-nav61',wide);return}render68();if(ST.role==='admin'){document.querySelectorAll('.drw').forEach(function(n){if(!n.querySelector('[data-a="printcentral68"]'))n.insertAdjacentHTML('beforeend','<button class="di" data-a="printcentral68">إعدادات الطباعة</button>')})}};
var ps68=paperStyle;paperStyle=function(h,k){if(paperFor(k)==='a5')return h.replace('</head>','<style>@page{size:A5 portrait;margin:8mm}body{padding:0!important;font-size:11px!important}h1{font-size:19px!important}td,th{padding:5px!important;font-size:10px!important}.nt p{font-size:10px!important}.tt{width:75%!important}</style></head>');return ps68(h,k)};
var pn68=pnHtml;pnHtml=function(k,v,ctx){var h=pn68(k,v,ctx);return paperFor(k==='b'?'purchases':'sales')==='a5'?paperStyle(h,k==='b'?'purchases':'sales'):h};
var ti68=thermalInvoice;thermalInvoice=function(k,v,ctx,mm){if(paperFor(k==='b'?'purchases':'sales')==='a5')return pnHtml(k,v,ctx);return ti68(k,v,ctx,mm)};

var shift68=shiftPrint54;shiftPrint54=function(r,fmt){var h=shift68(r,fmt==='a5'?'a4':fmt);return fmt==='a5'?h.replace(/size:A4/g,'size:A5 portrait'):h};

/* patch69: all application print commands share the same inline frame. */
var INLINE69={loading:false};
function inlinePrint69(build){if(INLINE69.loading||PRINT65.busy){toast('استنى انتهاء طلب الطباعة الحالي ثم أعد الطباعة');return Promise.resolve()}INLINE69.loading=true;return rpc('get_user_print_preferences',{}).then(function(r){PRINT.mine=r||{};PRINT.loaded=true;var html=build();if(!html)throw Error('print_content_missing');if(window.MKB&&MKB.fix)html=MKB.fix(html);return framePrint65(html)}).catch(function(){toast('تعذر تجهيز الطباعة. حاول طباعة نفس المستند مرة أخرى، بدون حفظ جديد.')}).then(function(){INLINE69.loading=false})}
A.stprint=function(){return inlinePrint69(function(){return stPrintHtml()})};
A.cuprint=function(){return inlinePrint69(function(){return custListPrintHtml()})};
A.pgprint=function(d){var t=d&&d.t||'',el=document.querySelector('.page h2');if(!t)t=el?el.textContent:'طباعة';return inlinePrint69(function(){return pgPrintHtml(t)})};
A.ucard=function(){var u=ST.eu;if(!u)return;return inlinePrint69(function(){return userCardHtml(u,null)})};
A.upwcard=function(){var u=ST.pwk;if(!u)return;return inlinePrint69(function(){return userCardHtml(u,u.pw)})};
A.odinv=function(d){var o=ordById(d.id);if(!o)return;var go=function(){return inlinePrint69(function(){return ordInvHtml(o)})};if(X.set&&X.set.name!==undefined)return go();return api('/rest/v1/settings?select=*&id=eq.1').then(function(r){X.set=r&&r[0]||{};return go()}).catch(function(){toast('تعذر تحميل بيانات الشركة للطباعة، حاول مرة أخرى')})};
A.shiftprint54=function(d){if(!SH54.report)return;return inlinePrint69(function(){return shiftPrint54(SH54.report,d&&d.format||paperFor('shifts'))})};
/* Legacy dormant print functions also get an inline destination, never a tab. */
function inlineWindow69(){var html='',closed=false;return {get closed(){return closed},close:function(){closed=true},document:{open:function(){html=''},write:function(s){html+=String(s)},close:function(){if(!closed)framePrint65(window.MKB&&MKB.fix?MKB.fix(html):html).catch(function(){toast('تعذر تجهيز الطباعة')})}}}}

/* patch71: non-invoice documents require in-app review and explicit approval.
 Chrome kiosk-printing is process-wide and cannot be disabled per document. */
var REVIEW71={html:null,printing:false};
function closeReview71(){var old=document.getElementById('printreview71');if(old)old.remove();REVIEW71.html=null;REVIEW71.printing=false}
try{window.__SHOWREV71=function(h){return showReview71(h)}}catch(e){}
function showReview71(html){if(PRINT65.busy){toast('استنى انتهاء طباعة الفاتورة الحالية');return}closeReview71();var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('script,meta[http-equiv="refresh"]').forEach(function(e){e.remove()});html='<!doctype html>'+doc.documentElement.outerHTML;REVIEW71.html=html;var modal=document.createElement('div');modal.id='printreview71';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','مراجعة قبل الطباعة');modal.style.cssText='position:fixed;inset:0;z-index:99999;background:#ebedf7;display:flex;flex-direction:column;padding:12px;gap:8px;direction:rtl';var bar=document.createElement('div');bar.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap';bar.innerHTML='<b style="flex:1">مراجعة قبل الطباعة</b><button class="btn" id="reviewprint71" style="width:auto;background:#1e2380;color:#fff;border:1px solid #1e2380;border-radius:12px;padding:12px 18px;font-weight:bold;cursor:pointer">طباعة بعد المراجعة</button><button class="btn ghost" id="reviewclose71" style="width:auto;background:#fff;color:#0a0c26;border:1px solid #0a0c26;border-radius:12px;padding:12px 18px;font-weight:bold;cursor:pointer">إغلاق بدون طباعة</button>';var note=document.createElement('div');note.style.cssText='color:#334b40;font:13px Tahoma;line-height:1.8';note.textContent='لم يتم إرسال أي شيء للطابعة. راجع المستند ثم اختر طباعة وأكّد. لو Chrome في وضع الطباعة المباشرة، التأكيد يرسل للطابعة الافتراضية فوراً؛ بدونه تفتح نافذة Chrome المعتادة. الموقع لا يقدر يبدّل الوضع حسب نوع المستند.';var frame=document.createElement('iframe');frame.title='معاينة المستند قبل الطباعة';frame.setAttribute('sandbox','allow-same-origin');frame.style.cssText='width:100%;max-width:820px;margin:0 auto;flex:1;min-height:0;border:1px solid #ccc;background:white;border-radius:8px';frame.onload=function(){try{var d=frame.contentDocument||frame.contentWindow.document;var w=(d.documentElement&&d.documentElement.scrollWidth)||(d.body&&d.body.scrollWidth)||0;var cw=frame.clientWidth||1;if(w>cw+4){if(!frame.__z71){frame.__z71=1;var z=Math.max(0.22,Math.min(1,cw/w));d.documentElement.style.zoom=z;if(d.body)d.body.style.margin='0 auto'}}if(d.body){d.body.style.overflowX='hidden'}}catch(e){}};frame.srcdoc=html;modal.append(bar,note,frame);document.body.appendChild(modal);modal.querySelector('#reviewclose71').onclick=closeReview71;modal.querySelector('#reviewprint71').onclick=function(){if(REVIEW71.printing||!REVIEW71.html)return;if(!confirm('تأكيد طباعة المستند الذي راجعته الآن؟ لو وضع الطباعة المباشرة شغال هيتبعت للطابعة الافتراضية فوراً.'))return;REVIEW71.printing=true;this.disabled=true;var btn=this;var t311=setTimeout(function(){REVIEW71.printing=false;btn.disabled=false;toast('الطباعة اتأخرت، جرّب تطبع تاني لو المستند ماطلعش')},100000);framePrint65(REVIEW71.html).then(function(){clearTimeout(t311);closeReview71()}).catch(function(){clearTimeout(t311);REVIEW71.printing=false;btn.disabled=false;toast('تعذر بدء الطباعة. راجع المستند وحاول مرة أخرى')})};modal.querySelector('#reviewclose71').focus()}
inlinePrint69=function(build){if(INLINE69.loading||PRINT65.busy){toast('استنى انتهاء طلب الطباعة الحالي ثم حاول مرة أخرى');return Promise.resolve()}INLINE69.loading=true;if(window.__in311)clearTimeout(window.__in311);window.__in311=setTimeout(function(){window.__in311=null;INLINE69.loading=false},60000);return rpc('get_user_print_preferences',{}).then(function(r){PRINT.mine=r||{};PRINT.loaded=true;var html=build();if(!html)throw Error('print_content_missing');if(window.MKB&&MKB.fix)html=MKB.fix(html);showReview71(html)}).catch(function(){toast('تعذر تجهيز المعاينة. حاول مرة أخرى، بدون حفظ جديد.')}).then(function(){if(window.__in311){clearTimeout(window.__in311);window.__in311=null}INLINE69.loading=false})};
/* Dormant old print destinations are review-only, never automatic. */
inlineWindow69=function(){var html='',closed=false;return {get closed(){return closed},close:function(){closed=true},document:{open:function(){html=''},write:function(s){html+=String(s)},close:function(){if(!closed)showReview71(window.MKB&&MKB.fix?MKB.fix(html):html)}}}};
var invoice71=posPrintInvoice;posPrintInvoice=function(){if(document.getElementById('printreview71')){toast('اقفل معاينة المستند أولاً قبل طباعة فاتورة');return Promise.resolve()}return invoice71.apply(this,arguments)};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&document.getElementById('printreview71')&&!REVIEW71.printing){e.preventDefault();closeReview71()}});

/* patch72: generic screen-print button must not treat one invoice as a report. */
function invoiceView72(){if(ST.tab==='sale'&&X.sub==='view'&&X.sv)return {k:'s',doc:X.sv};if(ST.tab==='buy'&&X.bsub==='view'&&X.sv)return {k:'b',doc:X.sv};return null}
function invoiceButtons72(h){var box=document.createElement('div');box.innerHTML=h;var _hasX=box.querySelectorAll('[data-a="xprint"]').length>0;box.querySelectorAll('[data-a="pgprint"]').forEach(function(el){if(_hasX){if(el.parentNode)el.parentNode.removeChild(el);return}el.dataset.a='xprint';el.dataset.k=ST.tab==='buy'?'b':'s';el.removeAttribute('data-t')});box.querySelectorAll('[data-a="xprint"]').forEach(function(el){el.textContent='طباعة الفاتورة مباشرة'});return box.innerHTML}
var sale72=vSale;vSale=function(){var h=sale72.apply(this,arguments);if(X.sub==='view'&&X.sv)return invoiceButtons72(h);return h};
var buy72=vBuy;vBuy=function(){var h=buy72.apply(this,arguments);if(X.bsub==='view'&&X.sv)return invoiceButtons72(h);return h};
var pg72=A.pgprint;A.pgprint=function(){var v=invoiceView72();if(v)return posPrintInvoice(v.k,v.doc);return pg72.apply(this,arguments)};
/* Some older save-and-print functions call XA.xprint, not the later A override. */
XA.xprint=function(d,doc){return posPrintInvoice(d.k,doc&&doc.items?doc:X.sv)};

/* patch74: invoice job count and rendered grayscale, staff + own admin. */
var JOB74=null,LOADING74=false,options74={};
var page74=pagePrint68;pagePrint68=function(){var h=page74(),box=document.createElement('div');box.innerHTML=h;box.querySelectorAll('[data-pcuser]').forEach(function(card){var id=card.dataset.pcuser,o=options74[id]||{},d=document.createElement('div');d.innerHTML='<label class="lbl">نسخ فواتير المبيعات والمرتجعات</label><input type="number" min="1" max="5" id="salescopy74_'+id+'" value="'+(o.sales_copies||1)+'"><label class="lbl">نسخ فواتير المشتريات والمرتجعات</label><input type="number" min="1" max="5" id="buycopy74_'+id+'" value="'+(o.purchase_copies||1)+'"><label class="lbl">ألوان الفاتورة</label><select id="color74_'+id+'"><option value="color">ألوان</option><option value="bw"'+(o.color_mode==='bw'?' selected':'')+'>أبيض وأسود</option></select>';card.insertBefore(d,card.querySelector('[data-a="pcsave68"]'))});return box.innerHTML};
A.pcreload68=function(){if(ST.role!=='admin'||PC68.loading)return;PC68.loading=true;PC68.error='';render();return Promise.all([rpc('admin_list_users'),rpc('admin_print_preferences68'),rpc('admin_invoice_print_options74')]).then(function(r){if(!Array.isArray(r[0]))throw Error('invalid_users');ST.users=r[0];PC68.formats=r[1]||{};options74=r[2]||{};PC68.edits={};PC68.loaded=true}).catch(function(){PC68.error='تعذر التحميل، جرّب تاني.'}).then(function(){PC68.loading=false;render()})};
A.pcsave68=function(d){if(ST.role!=='admin'||PC68.busy[d.id])return;var el=document.querySelector('[data-pc68="'+CSS.escape(d.id)+'"]');if(!el)return;var f=el.value==='mixed'?Object.assign({},PC68.formats[d.id]||{}):{},a=Number(document.getElementById('salescopy74_'+d.id).value),b=Number(document.getElementById('buycopy74_'+d.id).value),color=document.getElementById('color74_'+d.id).value;if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||a>5||b<1||b>5){toast('عدد النسخ من 1 إلى 5');return}if(el.value!=='mixed')Object.keys(PRINT_KEYS).forEach(function(k){f[k]=el.value});PC68.edits[d.id]=el.value;PC68.busy[d.id]=true;render();return rpc('admin_save_print74',{p_uid:d.id,p_formats:f,p_sales:a,p_purchase:b,p_color:color}).then(function(){PC68.formats[d.id]=f;options74[d.id]={sales_copies:a,purchase_copies:b,color_mode:color};if(ST.prof.id===d.id)PRINT.mine=f;toast('تم حفظ الورق والنسخ والألوان')}).catch(function(){toast('العملية ماحصلتش — جرّب تاني، ولو اتكرر كلّم الدعم.')}).then(function(){PC68.busy[d.id]=false;render()})};
function dispatch74(html,wait){return new Promise(function(resolve,reject){if(PRINT65.busy)return reject(Error('print_busy'));PRINT65.busy=true;var f=document.createElement('iframe');f.title='طباعة الفاتورة';f.style.cssText='position:fixed;left:-12000px;top:0;width:900px;height:1000px;border:0';f.setAttribute('aria-hidden','true');var d=new DOMParser().parseFromString(html,'text/html');d.querySelectorAll('script').forEach(function(e){e.remove()});var done=false,timer;function clean(err){if(done)return;done=true;clearTimeout(timer);PRINT65.busy=false;f.remove();if(err)reject(err);else resolve()}f.onload=function(){var w=f.contentWindow,doc=f.contentDocument;Promise.all([doc.fonts?doc.fonts.ready:Promise.resolve(),Promise.all(Array.from(doc.images).map(function(im){if(im.complete)return Promise.resolve();return new Promise(function(ok){im.onload=im.onerror=ok;setTimeout(ok,3000)})}))]).then(function(){w.addEventListener('afterprint',function(){setTimeout(function(){clean()},500)},{once:true});try{w.focus();w.print();if(!wait)resolve();timer=setTimeout(function(){clean(Error('print_not_confirmed'))},90000)}catch(e){clean(e)}}).catch(clean)};f.onerror=function(){clean(Error('print_iframe_error'))};timer=setTimeout(function(){clean(Error('print_not_confirmed'))},90000);f.srcdoc='<!doctype html>'+d.documentElement.outerHTML;document.body.appendChild(f)})}
var frame74=framePrint65;framePrint65=function(html){if(!JOB74)return frame74(html);var job=JOB74;if(window.MKB&&MKB.fix)html=MKB.fix(html);html=html.replace(/size:\s*A4(?=\s*[;}])/gi,'size:A4 portrait');html=html.replace('</head>','<style>*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}'+(job.color_mode==='bw'?'html{filter:grayscale(1)!important}':'')+'</style></head>');var n=job.copies,p=Promise.resolve();for(var i=0;i<n;i++)p=p.then(function(){return dispatch74(html,true)});return p};
var invoice74=posPrintInvoice;posPrintInvoice=function(k,v){if(LOADING74||JOB74||PRINT65.busy){toast('استنى انتهاء نسخ الفاتورة الحالية');return Promise.resolve()}LOADING74=true;spinner74(true);return rpc('get_invoice_print_options74',{}).then(function(o){var raw=(o?o[k==='b'?'purchase_copies':'sales_copies']:null);if((raw===null||raw===undefined)&&o&&o.sales_copies!==null&&o.sales_copies!==undefined)raw=o.sales_copies;var copies=Math.round(Number(raw));if(!isFinite(copies)||copies<1)copies=1;if(copies>5)copies=5;JOB74={copies:copies,color_mode:o.color_mode||'color'};return invoice74(k,v)}).catch(function(){if(k==='b')BP62.last=v;else POS.printFailed=v;toast('الفاتورة محفوظة. تعذر تأكيد إعدادات النسخ أو إرسالها. راجع الطابعة قبل إعادة الطباعة لتجنب التكرار.');render()}).then(function(){JOB74=null;LOADING74=false;spinner74(false)})};
/* patch311: any print failure or cancel must release the lock and the overlay */
(function(){var pv311=posPrintInvoice;function rel311(){try{JOB74=null}catch(x){}try{LOADING74=false}catch(x){}try{PRINT65.busy=false}catch(x){}try{spinner74(false)}catch(x){}}posPrintInvoice=function(){var r;try{r=pv311.apply(this,arguments)}catch(e){rel311();throw e}return Promise.resolve(r).then(function(v){rel311();return v},function(e){rel311();throw e})}})();
/* Keep the entire dispatch serial while saved options load. */

function spinner74(on){var e=document.getElementById('printspin74');if(e)e.remove();if(!on){if(window.__sp311){clearTimeout(window.__sp311);window.__sp311=null}return;}var style=document.getElementById('spinCSS74');if(!style){style=document.createElement('style');style.id='spinCSS74';style.textContent='@keyframes spin74{to{transform:rotate(360deg)}}';document.head.appendChild(style)}e=document.createElement('div');e.id='printspin74';e.setAttribute('role','status');e.setAttribute('aria-label','جاري تجهيز وإرسال نسخ الفاتورة للطباعة');e.style.cssText='position:fixed;inset:0;z-index:100010;background:#ffffff66;display:grid;place-items:center;pointer-events:auto';e.innerHTML='<div style="width:44px;height:44px;border:5px solid #d6d9e8;border-top-color:#1e2380;border-radius:50%;animation:spin74 .8s linear infinite"></div>';document.body.appendChild(e);SPIN311()}
function SPIN311(){try{if(window.__sp311)clearTimeout(window.__sp311);window.__sp311=setTimeout(function(){window.__sp311=null;try{JOB74=null}catch(x){}try{LOADING74=false}catch(x){}try{PRINT65.busy=false}catch(x){}var z=document.getElementById("printspin74");if(z)z.remove();try{toast("الطباعة اتأخرت، اتقفل الانتظار. جرّب تطبع تاني لو الفاتورة ماطلعتش")}catch(x){}},75000)}catch(x){}}

/* patch75: cashier's new-sale refresh only needs catalog and customer picker.
 Other screens keep their full permission-aware loader. */
var all75=loadAll;loadAll=function(){if(ST.role!=='cashier'||!can53('sales.create')||(ROUTE53&&ROUTE53!=='sales.create')||(ST.tab==='sale'&&X.sub!=='new'))return all75();return Promise.all([api('/rest/v1/products?select=*&order=cat,name').then(function(r){ST.prods=Array.isArray(r)?r:[]}),api('/rest/v1/customer_balances?select=*&order=name').then(function(r){ST.custs=r||[];ST.custsOpen=(r||[]).filter(function(c){return c.blocked!==true})})]).catch(function(e){ST.err=tr(e.message)})};
/* Selecting a history/report route loads its data at that point, not at cashier login. */
var route75=route53;route53=function(k){var ret=route75(k);if(ST.role==='cashier'&&!window.__FULL&&k!=='sales.create')return all75().then(function(){render()});return ret};
A.route53=function(d){try{return route53(d.key)}catch(e){try{window.__ROUTEERR=String(e&&e.message||e);toast('تعذر فتح الشاشة: '+window.__ROUTEERR)}catch(x){};try{render()}catch(x){}}};
/* A role-specific staff login does not need the public first-admin-setup probe. */
var boot75=boot;boot=function(){if(!ROLELINK||!staffRole(ROLELINK))return boot75();ST.adminExists=true;if(!ST.sess)return Promise.resolve();return loadRole().then(function(){var _ok=(ST.role===ROLELINK)||(window.MK_GUEST&&ROLELINK==='admin'&&ST.role==='manager');if(!_ok){try{roleGate()}catch(e){};return null}return loadAll()}).catch(function(e){if(e.status===401)saveSess(null);else ST.err=tr(e.message)})};

/* Preserve Arabic matching semantics while avoiding repeated normalization. */
var normBase78=anorm,normCache78=new Map();anorm=function(s){var k=String(s||'');if(normCache78.has(k))return normCache78.get(k);var v=normBase78(s);if(normCache78.size>=12000)normCache78.clear();normCache78.set(k,v);return v};
/* Same ordered results, stop once the visible result limit is reached. */
posMatches=function(q){q=String(q||'').trim();if(!q)return ST.prods.filter(function(p){return p.active!==false}).slice(0,40);var out=[];for(var i=0;i<ST.prods.length&&out.length<60;i++){var p=ST.prods[i];if(srch(p.name,q)||(p.barcode&&String(p.barcode).indexOf(q)>=0))out.push(p)}return out};
scanMatches53=function(){var q=String(POS.scanQuery||'').trim();if(!q)return [];var out=[];for(var i=0;i<ST.prods.length&&out.length<12;i++){var p=ST.prods[i];if(srch(p.name,q)||String(p.barcode||'').startsWith(q))out.push(p)}return out};
/* Login button acknowledges immediately without rerendering/erasing credentials. */
var login78=A.login;A.login=function(){if(document.querySelector('[data-loginbusy78]'))return;var r=login78.apply(this,arguments);if(!ST.err){document.querySelectorAll('[data-a="login"]').forEach(function(b){b.dataset.loginbusy78='1';b.disabled=true;b.textContent='جاري الدخول…'})}return r};
var SEARCH78=new Set(['pq','rcq','uq','cuq','cq','pos_search']);
/* Render large product lists in explicit chunks. Totals and filters still use all rows. */
var page78={key:'',ref:null,limit:60};function productPage78(rows){var key=ST.q+'|'+ST.pf;if(page78.key!==key||page78.ref!==ST.prods){page78={key:key,ref:ST.prods,limit:60}}return rows.slice(0,page78.limit)}function productMore78(rows){return rows.length>page78.limit?'<button class="btn ghost" data-a="moreproducts78">عرض المزيد ('+Math.min(page78.limit,rows.length)+' / '+rows.length+')</button>':''}A.moreproducts78=function(){page78.limit+=60;render()};
SEARCH78.delete('pos_search');

function searchValue78(id,v){if(id==='pq')ST.q=v;else if(id==='rcq')RR.cq=v;else if(id==='uq')ST.uq=v;else if(id==='cuq')ST.cuq=v;else if(id==='cq')X.cq=v}
/* patch78: coalesce only concurrent authenticated GETs, never cache financial results. */
var net78={epoch:0,pending:new Map(),count:0};
try{window.__MKNET=net78;setInterval(function(){try{if(net78.count>0){if(!net78.t0)net78.t0=Date.now();else if(Date.now()-net78.t0>30000){net78.count=0;net78.pending=new Map();net78.t0=0;try{netStatus78()}catch(e){};try{window.T253&&window.T253('net78:reset')}catch(e){}}}else{net78.t0=0}}catch(e){}},5000)}catch(e){}
var _ns78t=null;
function netStatus78(){var e=document.getElementById('netstatus78');if(!net78.count){if(_ns78t){clearTimeout(_ns78t);_ns78t=null}if(e)e.remove();return}if(e||_ns78t)return;_ns78t=setTimeout(function(){_ns78t=null;if(!net78.count)return;if(document.getElementById('netstatus78'))return;var x=document.createElement('div');x.id='netstatus78';x.setAttribute('role','status');x.textContent='جاري الاتصال…';x.style.cssText='position:fixed;top:8px;left:8px;z-index:9998;background:#0a0c26;color:#fff;padding:6px 11px;border-radius:10px;font:12px Tahoma;pointer-events:none';document.body.appendChild(x)},350)}
var apiBase78=api;api=function(path,o){o=o||{};var method=(o.method||'GET').toUpperCase(),get=method==='GET',key=net78.epoch+'|'+(o.anon?'anon':ST.sess&&ST.sess.access_token||'anon')+'|'+path+'|'+(o.prefer||'');if(get&&net78.pending.has(key))return net78.pending.get(key);if(!get){net78.epoch++;net78.pending.clear()}net78.count++;netStatus78();var task;try{task=Promise.resolve(apiBase78(path,o))}catch(e){task=Promise.reject(e)}var result=task.finally(function(){net78.count--;netStatus78();if(net78.pending.get(key)===result)net78.pending.delete(key)});if(get)net78.pending.set(key,result);return result};
/* Local press feedback does not wait for the network or change financial state. */
var css78=document.createElement('style');css78.textContent='button:active,[role=button]:active{filter:brightness(.88);transform:translateY(1px)}button,a,input,select,textarea{touch-action:manipulation}#netstatus78{animation:mk78in .12s}@keyframes mk78in{from{opacity:.3}to{opacity:1}}';document.head.appendChild(css78);
/* Delay text-only searches until a short typing pause. Barcode fields stay synchronous. */
var inputTimers78=new Map();document.addEventListener('input',function(e){var el=e.target;if(!el||!SEARCH78.has(el.id)||e.replay78||e.isComposing)return;clearTimeout(inputTimers78.get(el));var value=el.value;if(typeof searchValue78==='function')searchValue78(el.id,value);inputTimers78.set(el,setTimeout(function(){inputTimers78.delete(el);if(!el.isConnected||el.value!==value)return;var again=new Event('input',{bubbles:true});again.replay78=true;el.dispatchEvent(again)},90));e.stopImmediatePropagation()},true);
/* patch78b: keyboard/scanner-ready invoices, without opening phone keyboards. */
function desktopFocus78(){return matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(any-pointer:fine)').matches}
function focusBlocked78(){return document.querySelector('#printspin74,#printreview71,.sheet,[role="dialog"],#pcmodal68')||(matchMedia('(max-width:900px)').matches&&X.menu&&document.querySelector('.dov'))||PRINT65.busy||LOADING74||JOB74}
function invoiceInput78(){if(posActive()&&!POS.saving&&!POS.retry&&!POS.modal&&!POS.selected)return document.getElementById('pos_scan');if(bpActive62()&&!BP62.saving&&!BP62.retry&&!BP62.modal&&!BP62.selected)return document.getElementById('bp_scan62');return null}
function restoreInvoice78(){if(!desktopFocus78()||document.hidden||focusBlocked78())return;var e=invoiceInput78();if(!e||e.disabled)return;var a=document.activeElement;if(a&&a!==e&&a.isConnected&&a.matches('input,textarea,select,[contenteditable=true]'))return;if(a===e)return;try{e.focus({preventScroll:true})}catch(x){e.focus()}}
/* Existing explicit quantity/search focus remains, but automatic scan focus never raises mobile keyboard. */
posFocus=function(id){setTimeout(function(){var e=document.getElementById(id);if(!e||!desktopFocus78()||focusBlocked78())return;try{e.focus({preventScroll:true})}catch(x){e.focus()}if(e.select)e.select()},0)};
var focusQueued78=false;function queueFocus78(){if(focusQueued78)return;focusQueued78=true;requestAnimationFrame(function(){focusQueued78=false;restoreInvoice78()})}
new MutationObserver(queueFocus78).observe(document.body,{childList:true,subtree:true});
window.addEventListener('focus',queueFocus78);window.addEventListener('afterprint',queueFocus78);document.addEventListener('visibilitychange',function(){if(!document.hidden)queueFocus78()});
/* Reuse Intl formatter instead of constructing one for each number on every screen. */
var number78=new Intl.NumberFormat('ar-EG-u-nu-latn',{maximumFractionDigits:2});n=function(x){return number78.format(Number(x||0))};
/* Indexed ID joins retain live object references and strict ID semantics. */
var joins78={};function lookup78(key,rows,id){var c=joins78[key];if(!c||c.rows!==rows||c.len!==rows.length){var map=new Map();rows.forEach(function(r){if(!map.has(r.id))map.set(r.id,r)});c=joins78[key]={rows:rows,len:rows.length,map:map}}return c.map.get(id)}
cname=function(id){var c=lookup78('custs',ST.custs,id);if(c)return c.name;var a=(ST.cacc||[]).find(function(x){return x.id===id||x.ledger_id===id});return a?a.name:'عميل نقدي'};
cphone=function(id){var c=lookup78('custs',ST.custs,id);if(c)return c.phone||'';var a=(ST.cacc||[]).find(function(x){return x.id===id||x.ledger_id===id});return a?a.phone||'':''};
sname=function(id){var c=lookup78('sups',X.sups,id);return c?c.name:'-'};
/* Existing date logic is pure within the same local day; bounded cache keeps dashboard loops cheap. */
var periodBase78=inPer,periodCache78=new Map(),periodDay78='';inPer=function(d,p){var day=dsr(new Date());if(day!==periodDay78){periodDay78=day;periodCache78.clear()}var k=String(d)+'|'+p;if(periodCache78.has(k))return periodCache78.get(k);var v=periodBase78(d,p);if(periodCache78.size>10000)periodCache78.clear();periodCache78.set(k,v);return v};

/* Patch79: server-projected cashier catalog, protected returns, and public stock setting. */
function genBc(){var ex={};try{(ST&&ST.prods||[]).forEach(function(p){if(p&&p.barcode)ex[String(p.barcode)]=1})}catch(e){}for(var k=0;k<60;k++){var s='2'+String(Date.now()).slice(-5);while(s.length<12)s+=String(Math.floor(Math.random()*10));var t=0;for(var i=0;i<12;i++)t+=+s[i]*(i%2?3:1);var c=s+((10-t%10)%10);if(!ex[c])return c}return c}
var api79=api;api=function(path,o){if(/^\/rest\/v1\/products\?select=\*/.test(path)&&(!o||!o.method||o.method==='GET'))return api79('/rest/v1/rpc/catalog_staff79',{method:'POST',body:{}});return api79(path,o)};
var stock79=saleStock64;saleStock64=function(items){if(ST.role==='cashier')return [];return stock79(items)};
var tr79=tr;tr=function(m){var s=String(m||'');if(/insufficient_warehouse_stock/i.test(s)){var _w29=s.replace(/^[^:]*insufficient_warehouse_stock:?/i,'').trim();return _w29||'الكمية غير متاحة في المخزن المختار'}var map={'warehouse_required':'اختار المخزن الأول','unknown warehouse':'المخزن مش موجود','unknown_warehouse':'المخزن مش موجود','same warehouse':'لازم يكون التحويل بين مخزن ومخزن مختلف','same_warehouse':'لازم يكون التحويل بين مخزن ومخزن مختلف','insufficient stock':'المخزون مش كفاية في المخزن المختار',admin_override_required:'تجاوز حد الآجل للإدارة فقط',bad_discount:'الخصم لازم يكون من صفر لقيمة الفاتورة',bad_paid:'المدفوع لازم يكون من صفر لصافي الفاتورة',return_quantity_exceeded:'ما ينفعش ترجّع الكمية دي — أكبر من المتبقي في الفاتورة بعد المرتجعات السابقة',return_line_mismatch:'الصنف أو الوحدة أو السعر لا يطابق الفاتورة الأصلية',return_line_ambiguous:'افتح المرتجع من الفاتورة لاختيار السطر الصحيح',return_party_mismatch:'العميل أو المورد لا يطابق الفاتورة الأصلية',return_cash_exceeds_paid:'المرتجع النقدي أكبر من المدفوع المتبقي للفاتورة. راجع طريقة رد المبلغ مع الإدارة',return_credit_party_required:'المرتجع على الحساب يحتاج عميل أو مورد. اختار نقدي للفاتورة بدون طرف',return_value_exceeded:'قيمة المرتجعات تتجاوز صافي الفاتورة. راجع المرتجعات السابقة',legacy_purchase_returns_review:'يوجد مرتجع شراء قديم لهذا المورد غير مربوط بفاتورة. يلزم مراجعته قبل مرتجع مرتبط جديد',source_needs_review:'بيانات الفاتورة القديمة تحتاج مراجعة الإدارة قبل المرتجع',has_returns:'الفاتورة عليها مرتجع. لا يمكن تغيير حساباتها أو إلغاؤها',return_request_required:'حدّث التطبيق قبل حفظ المرتجع',request_payload_changed:'تغيرت بيانات عملية إعادة التحقق. لا تكرر الحفظ؛ راجع العملية السابقة',return_missing_after_save:'المرتجع المحفوظ سابقا غير موجود الآن. راجع الإدارة ولا تحفظه مرة أخرى تلقائيا'};for(var k in map)if(s.indexOf(k)>=0)return map[k];if(ST.role==='cashier'&&/insufficient stock/.test(s))return 'الكمية غير متاحة';return tr79(m)};
var cf79=pcsFix;pcsFix=function(l){var r=cf79(l);if(l.source_line!=null)r.source_line=l.source_line;return r};
function returnKey79(p){return JSON.stringify(p)}
var rpc79=rpc;rpc=function(f,b){
 if(f==='post_return'){
  b=Object.assign({},b);
  if(X.sub==='ret'&&X.rt&&X.rt.sale&&b.kind==='s'){
   b.source_invoice_id=X.rt.sale.id;
   // Existing sale form has original line positions, including duplicate product lines.
   var selected=[];X.rt.sale.items.forEach(function(l,i){if(Number(X.rt.q[i])>0)selected.push(i)});
   b.items=(b.items||[]).map(function(l,i){return Object.assign({},l,{source_line:selected[i]})});
  }
  var key='mk_return_pending79_'+(ST.prof&&ST.prof.id||'unknown'),old=null;try{old=JSON.parse(localStorage.getItem(key)||'null')}catch(e){}
  var sig=returnKey79(b);
  if(old&&old.signature!==sig)return Promise.reject(Error('request_payload_changed'));
  var req=old||{signature:sig,id:crypto.randomUUID()};b.request_id=req.id;
  try{localStorage.setItem(key,JSON.stringify(req))}catch(e){return Promise.reject(Error('تعذر حفظ رقم العملية على الجهاز. اسمح بالتخزين قبل حفظ المرتجع'))}
  return rpc79(f,b).then(function(r){localStorage.removeItem(key);return r}).catch(function(e){
   // Definite database validation/permission errors roll back the transaction. Network/5xx stays uncertain.
   if(e.status&&e.status>=400&&e.status<500){try{localStorage.removeItem(key)}catch(x){}}
   throw e;
  });
 }
 return rpc79(f,b);
};
A.buyret53=function(){if(!can53('purchases.return_invoice')||!X.sv)return;var d=X.sv;RET53={kind:'b',source:d.id,sourceDoc:d,party:d.supplier_id,items:[],refund:'credit',q:''};ST.tab='return53';render();try{whPrefetch103('b',d.id)}catch(e){} };
var rf79=returnForm53;returnForm53=function(){if(!RET53||!RET53.sourceDoc)return rf79();var r=RET53,d=r.sourceDoc;return '<div class="page"><button class="btn ghost" data-a="adminback53">رجوع</button><h2>مرتجع مشتريات من '+esc(d.no)+'</h2><div class="box"><b>'+esc(sname(d.supplier_id))+'</b><div class="mut">السعر والوحدة من الفاتورة. القاعدة تخصم المرتجعات السابقة والخصم عند الحفظ.</div></div>'+d.items.map(function(l,i){return '<div class="box"><b>'+esc(l.name)+'</b><div>'+n(l.q)+' '+(window.__RETU216?window.__RETU216.name(l.u):(window.__UL(l.u)))+' × '+n(l.price)+'</div><label>كمية المرتجع<input inputmode="numeric" min="0" max="'+l.q+'" data-retline79="'+i+'" value="'+((r.qty79||{})[i]||0)+'"></label></div>'}).join('')+'<div class="box"><label>رد القيمة</label><select id="retrefund53"><option value="credit">خصم من الحساب</option><option value="cash">نقدا</option></select><button class="btn am" data-a="retsave53">حفظ المرتجع</button>'+(ST.err?'<div class="err">'+esc(ST.err)+'</div>':'')+'</div></div>'};
document.addEventListener('input',function(e){var i=e.target.getAttribute&&e.target.getAttribute('data-retline79');if(i!=null&&RET53){RET53.qty79=RET53.qty79||{};RET53.qty79[i]=e.target.value}});
var rs79=A.retsave53;A.retsave53=function(){var r=RET53;if(!r||!r.sourceDoc)return rs79.apply(this,arguments);if(ST.busy)return;var d=r.sourceDoc,items=[];d.items.forEach(function(l,i){var q=Number((r.qty79||{})[i]||0);if(q>0)items.push({pid:l.pid,u:l.u,q:q,price:Number(l.price),source_line:i})});if(!items.length){ST.err='اكتب كمية مرتجعة';render();return}ST.busy=true;postRet103({kind:'b',party_id:d.supplier_id,source_invoice_id:d.id,items:items,refund:val('retrefund53')},whOfSale97(d)).then(function(res){toast('تم حفظ المرتجع '+((res&&res.no)||'')+' بقيمة '+n(res&&res.total)+' ج');r.qty79={};ST.err='';try{ST.tab='buy';X.bsub='list';X.sv=null;window.__RETOK160=(res&&res.no)||1;render()}catch(e){};return loadAll()}).then(function(){ST.busy=false;render()}).catch(function(e){ST.busy=false;ST.err=tr(e.message);render()})};
var ctl79=vCtl;vCtl=function(){var h=ctl79();if(ST.role!=='admin'||!X.set)return h;var on=X.set.show_exact_stock79===true;return h.replace('<b>تطبيق العملاء</b>','<b>تطبيق العملاء</b><div class="hr"></div>'+swt('stocktoggle79',on,'إظهار كمية المخزون للعملاء',on?'شغال: الرقم الدقيق ظاهر لأي شخص يفتح الكتالوج، ومنهم الموظفون':'مقفول: متاح / غير متاح فقط. الكمية تتراجع على السيرفر عند إرسال الطلب')+'<div class="mut">هذا الزر يحفظ اختياره مباشرة. البيانات التي سبق عرضها لا يمكن سحبها من أجهزة شاهدتها.</div>')};
A.stocktoggle79=function(){if(ST.role!=='admin'||ST.busy)return;var on=!(X.set&&X.set.show_exact_stock79===true);if(!confirm(on?'تشغيل عرض الكمية الدقيقة للعملاء؟ الرقم هيظهر لكل من يفتح الكتالوج، ومنهم الكاشير.':'إيقاف عرض الكمية الدقيقة؟ العملاء هيشوفوا «متاح / غير متاح» بس.'))return;ST.busy=true;rpc('admin_stock_visibility79',{p_show:on}).then(function(v){X.set.show_exact_stock79=v;ST.busy=false;toast('تم حفظ عرض المخزون');render()}).catch(function(e){ST.busy=false;ST.err=tr(e.message);render()})};

/* Patch80: verified complete datasets, separate list totals, fail closed when a read is partial. */
var apiBefore80=api;var COMPLETE80={};
function readPage80(path,o){o=o||{};var h={apikey:KEY,'Content-Type':'application/json',Authorization:'Bearer '+((ST.sess&&!o.anon)?ST.sess.access_token:KEY),Prefer:'count=exact'};return fetch(SB+path,{headers:h}).then(function(r){return r.json().then(function(a){if(!r.ok){var e=Error(a.message||'read_failed');e.status=r.status;throw e}var cr=r.headers.get('Content-Range'),total=cr&&/\/(\d+)$/.exec(cr);if(!Array.isArray(a)||!total)throw Error('incomplete_data80');return {rows:a,total:Number(total[1])}})})}
function allPages80(path,o){var u=new URL(path,'https://local.invalid'),base=u.pathname;u.searchParams.delete('limit');u.searchParams.delete('offset');var _ord0=u.searchParams.get('order');if(!_ord0)u.searchParams.set('order','id.asc');var out=[],total=null,pages=0,MAXP=50,SZ=1000,W=4,short=false;function done(){try{if(short)window.__TRUNC80=(window.__TRUNC80||'')+base+' ('+out.length+' صف) '}catch(e){}return out}function rd(off,first){u.searchParams.set('limit',String(SZ));u.searchParams.set('offset',String(off));var p=readPage80(base+'?'+u.searchParams.toString(),o);if(first)p=p.catch(function(e){var _m=String((e&&e.message)||e);if(!_ord0&&u.searchParams.has('order')&&/42703|does not exist/i.test(_m)){u.searchParams.delete('order');return readPage80(base+'?'+u.searchParams.toString(),o)}throw e});return p.then(function(r){var rows=(r&&r.rows)||[];if(total!==null&&r&&r.total!=null&&r.total!==total)throw Error('data_changed80');if(r&&r.total!=null)total=r.total;return rows})}return rd(0,1).then(function(rows){out=rows;if(!rows.length){if(total!==null&&out.length<total){short=true}return done()}if(rows.length<SZ)return done();if(total!==null&&out.length>=total)return done();function wave(){if(pages>=MAXP-1){short=true;return done()}var n=Math.min(W,MAXP-1-pages),qs=[],i;if(total!==null){var _need=Math.ceil((total-out.length)/SZ);if(_need>0&&_need<n)n=_need}for(i=0;i<n;i++)qs.push(rd(out.length+i*SZ,0));pages+=n;return Promise.all(qs).then(function(rs){for(var k=0;k<rs.length;k++){var rr=rs[k];if(!rr.length){if(total!==null&&out.length<total)short=true;return done()}out=out.concat(rr);if(rr.length<SZ)return done();if(total!==null&&out.length>=total)return done()}return wave()})}return wave()})}
api=function(path,o){if(path==='/rest/v1/rpc/catalog_staff79'||(/^\/rest\/v1\/products\?select=\*/.test(path)&&(!o||!o.method||o.method==='GET'))){return apiBefore80('/rest/v1/rpc/catalog_staff80',{method:'POST',body:{}}).then(function(r){COMPLETE80.products=true;return r}).catch(function(e){COMPLETE80.products=false;if(/not_allowed|permission denied|42501/i.test(String((e&&e.message)||'')))return apiBefore80(path,o).catch(function(e2){if(!/not_allowed|permission denied|42501/i.test(String((e2&&e2.message)||'')))throw e2;return api79('/rest/v1/products?select=*').then(function(rows){return (rows&&rows.length)?rows:((typeof ST!=='undefined'&&ST&&ST.prods)||[])}).catch(function(){return (typeof ST!=='undefined'&&ST&&ST.prods)||[]})});throw e})}
 var get=!o||!o.method||o.method==='GET',m=/^\/rest\/v1\/([a-z_]+)\?/.exec(path);
 if(get&&m&&(['customer_balances','supplier_balances','customers','suppliers','customer_profiles','products_public','offers_public','payments','returns','expenses'].indexOf(m[1])>=0||/limit=5000/.test(path)))return allPages80(path,o).then(function(r){COMPLETE80[m[1]]=true;return r}).catch(function(e){COMPLETE80[m[1]]=false;throw e});
 return apiBefore80(path,o)};
function statusBox80(text,err){return '<div class="box '+(err?'err':'mut')+'">'+esc(text)+'</div>'}
var AG80={data:{},busy:{},errors:{}};
function reportKey80(section,from,to){return section+'|'+(from||'')+'|'+(to||'')}
function fetchReport80(section,from,to){var key=reportKey80(section,from,to);if(AG80.busy[key])return AG80.busy[key];AG80.errors[key]='';var _att=function(i){return rpc('report80',{p_section:section,p_from:from||null,p_to:to||null}).then(function(r){if(!r||r.complete!==true)throw Error('incomplete_data80');AG80.data[key]=r;if(AG80.stale)delete AG80.stale[key];return r}).catch(function(e){if(i<2){return new Promise(function(res){setTimeout(res,i===0?1500:3000)}).then(function(){return _att(i+1)})}if(AG80.stale)delete AG80.stale[key];AG80.errors[key]=tr(e.message);throw e})};return AG80.busy[key]=_att(0).finally(function(){delete AG80.busy[key];render()})}
function can80(){try{return typeof can53==='function'&&!!can53('reports.ov')}catch(e){return false}}
function needReport80(section,from,to){if(!can80())return null;var key=reportKey80(section,from,to);
 if(AG80.data[key]&&!(AG80.stale&&AG80.stale[key]))return AG80.data[key];
 if(AG80.busy[key])return AG80.data[key]||null;
 AG80.try80=AG80.try80||{};
 var _now=Date.now();
 if(!AG80.try80[key]||_now-AG80.try80[key]>20000){AG80.try80[key]=_now;AG80.errors[key]='';fetchReport80(section,from,to).catch(function(){})}
 return AG80.data[key]}
function missing80(section,from,to){if(!can80())return '';var key=reportKey80(section,from,to);var _e=AG80.errors[key]||'';if(/not_allowed|no data|permission denied/i.test(_e))return statusBox80('لسه مفيش بيانات في الفترة دي. أول ما تتسجل فواتير هتظهر هنا.',false);return statusBox80(_e?'تعذر تأكيد اكتمال التقرير: '+_e+' . اضغط تحديث وأعد المحاولة.':'جاري حساب كل حركات الفترة من القاعدة…',!!_e)}
function kv80(label,value){return '<div class="row" style="padding:7px 0"><span class="sp">'+esc(label)+'</span><b>'+n(value)+' ج</b></div>'}
var flowBefore80=cashFlow;cashFlow=function(p){var range=perRange(p),r=AG80.data[reportKey80('flow',range[0],range[1])];return r||flowBefore80(p)};
vProfit=function(){var range=perRange(X.per),r=needReport80('flow',range[0],range[1]);return '<div class="page"><div class="box"><h2>الأرباح</h2>'+pchips('per',X.per)+(r?'<div class="mut">كل حركات الفترة، مع خصم تكلفة البضاعة المرتجعة</div>'+kv80('صافي المبيعات',r.rev)+kv80('تكلفة البضاعة بعد المرتجعات',r.cogs)+kv80('المصروفات',r.exp)+kv80('صافي الربح',r.profit):missing80('flow',range[0],range[1]))+'</div></div>'};
var vHomeBefore80=vHome;
function dash80(label){return '<div class="row" style="padding:7px 0"><span class="sp">'+esc(label)+'</span><b class="mut">—</b></div>'}
vHome=function(){if(!can80())return vHomeBefore80();
 var today=dsr(new Date()),from=today.slice(0,7)+'-01';
 var r=needReport80('home',from,today),d=needReport80('home',today,today);
 if(!r&&!d){var _h91=vHomeBefore80();try{_h91+='<div class="box mut" style="font-size:12px">جاري تحديث الأرقام من القاعدة…</div>'}catch(e){}return _h91}
 var R=r||{},D=d||{};
 var _drev=(d&&d.rev!=null)?d.rev:(r?(function(){var l=(R.days||[]).filter(function(x){return String(x.d).slice(0,10)===today})[0];return l?Number(l.total):0})():null);
 function cell(l,v,ok){return (ok&&v!=null)?kv80(l,v):dash80(l)}
 return '<div class="page"><h2>الرئيسية</h2><div class="box"><div class="mut">إجماليات كاملة من القاعدة</div>'
 +cell('صافي مبيعات اليوم',_drev,(!!d||!!r))
 +cell('صافي مبيعات الشهر',R.rev,!!r)
 +cell('صافي ربح الشهر',R.profit,!!r)
 +cell('ديون العملاء',R.customer_debt,!!r)
 +cell('مستحق للموردين',R.supplier_debt,!!r)
 +cell('قيمة المخزون بالتكلفة',R.stock_value,!!r)
 +'</div><div class="box">طلبات جديدة: '+(r?n(R.new_orders):'—')+' • لم تسلم: '+(r?n(R.waiting_orders):'—')+'<br>أصناف ناقصة: '+(r?n(R.low_stock):'—')+'</div>'
 +'<div class="box"><h2>مبيعات آخر 7 أيام</h2>'+(r?(R.days||[]).map(function(x){return kv80(x.d,x.total)}).join(''):'<div class="mut">—</div>')+'</div>'
 +'<div class="box"><button class="btn" data-a="xnewgo">فاتورة بيع</button><button class="btn ghost" data-a="xnewbgo">فاتورة شراء</button></div></div>'
};
vSum=function(){var t=dsr(new Date()),r=needReport80('summary',t,t);return '<div class="page"><h2>ملخص التطبيق</h2>'+(r?'<div class="box"><div class="mut">كامل من القاعدة</div>'+kv80('مبيعات اليوم أونلاين',r.online)+kv80('مبيعات اليوم من المحل',r.shop)+kv80('الإجمالي قبل المرتجعات',r.gross_sales)+kv80('الصافي بعد المرتجعات',r.rev)+'<div>عدد فواتير اليوم: '+n(r.count)+'<br>طلبات اليوم: '+n(r.orders_today)+'</div></div>':missing80('summary',t,t))+'</div>'};
var loadBefore80=loadAll;loadAll=function(){AG80.errors={};COMPLETE80={};INVT80.s=null;INVT80.b=null;INVT80.err={};return loadBefore80.apply(this,arguments)};
var oldRpt80=vRpt;vRpt=function(){var sub=RR.sub;if(RR.rng)return '<div class="page"><h2>التقارير</h2>'+rrHead(true)+'<div class="empty">عدّل التاريخ وبعدها اضغط تحديث.</div></div>';if(sub==='sup'&&!COMPLETE80.supplier_balances)return '<div class="page"><h2>التقارير</h2>'+rrHead(true)+statusBox80('أرصدة الموردين لم تكتمل. اضغط تحديث قبل اعتماد الإجمالي.',true)+'</div>';if((sub==='debt'&&!COMPLETE80.customer_balances)||(['inv','items'].indexOf(sub)>=0&&!COMPLETE80.products))return '<div class="page"><h2>التقارير</h2>'+rrHead(false)+statusBox80('بيانات التقرير لم تكتمل. اضغط تحديث قبل اعتماد الإجمالي.',true)+'</div>';if(sub==='ov')return '<div class="page"><h2>التقارير</h2>'+rrHead(false)+'</div>'+vProfit();if(['debt','inv','items','card'].indexOf(sub)<0&&RR.error80)return '<div class="page"><h2>التقارير</h2>'+rrHead(true)+statusBox80((/jwt|expired|invalid claim|401|PGRST30|JWS|session|refresh/i.test(String(RR.error80))?'انتهت جلستك — سجّل الدخول من جديد.':'التقرير غير مكتمل: '+RR.error80),true)+'</div>';return oldRpt80()};
loadRR=function(){var section=RR.sub,from=RR.from,to=RR.to;if(from&&to&&String(from)>String(to)){RR.rng='التاريخ «من» بعد التاريخ «إلى» — عدّل المدى الأول عشان يظهر التقرير.';RR.loaded=true;RR.error80='';RR.sales=[];RR.buys=[];RR.orders=[];render();return Promise.resolve()}RR.rng='';RR.loaded=false;RR.error80='';RR.sales=[];RR.buys=[];RR.orders=[];RR.rets=[];render();return Promise.all([fetchReport80(section,from,to),api('/rest/v1/returns?select=no,d,kind,party_id,items,total,cancelled,cancelled_at,created_at&limit=5000').catch(function(e){window.__LOADERR='المرتجعات مش متاحة ('+String((e&&e.message)||e||'')+') — صافي المبيعات في التقرير أعلى من الحقيقة';return []})]).then(function(_p26){var r=_p26[0];RR.rets=_p26[1]||[];if(RR.sub!==section||RR.from!==from||RR.to!==to)return;RR.sales=r.sales||[];RR.buys=r.buys||[];RR.orders=r.orders||[];RR.trunc80=((RR.sales||[]).length>=5000||(RR.buys||[]).length>=5000||(RR.orders||[]).length>=5000);if(RR.trunc80){RR.error80='الفترة فيها أكتر من ٥٠٠٠ فاتورة — ضيّق الفترة عشان تطلع الأرقام صح.';}RR.loaded=true;render()}).catch(function(e){if(RR.sub!==section)return;RR.loaded=false;RR.error80=tr(e.message);render()})};
// Never fill only the latest500 items into an older page. Fetch exactly the loaded IDs in chunks.
mergeItems=function(k){var rows=X[k]||[],ids=rows.filter(function(x){return x.items===undefined}).map(function(x){return x.id});var jobs=[];for(var i=0;i<ids.length;i+=100)jobs.push(api('/rest/v1/'+k+'?select=id,items&id=in.('+ids.slice(i,i+100).join(',')+')').then(function(r){var by={};(r||[]).forEach(function(x){by[x.id]=x.items});rows.forEach(function(x){if(by[x.id]!==undefined)x.items=by[x.id]})}));return Promise.all(jobs).then(render)};
var INVT80={s:null,b:null,err:{},busy:{}};
function invoiceSignature80(k){return [k,k==='s'?X.per:X.bper,k==='s'?X.sq:X.bq].join('|')}
function totals80(k){var sig=invoiceSignature80(k),query=(k==='s'?X.sq:X.bq).trim(),range=perRange(k==='s'?X.per:X.bper),list=k==='s'?ST.custs:X.sups,ids=/^[A-Za-z\u0600-\u06FF]{1,4}-?\d{1,7}$/.test(query)?[]:(list||[]).filter(function(c){return srch(c.name,query)||dmatch(c.phone,query)}).map(function(c){return c.id});if(INVT80[k]&&INVT80[k].sig===sig)return INVT80[k].r;if(INVT80.busy[k]===sig||INVT80.err[sig])return null;INVT80.busy[k]=sig;var _att=function(i){return rpc('invoice_totals80',{p_kind:k,p_from:range[0]||null,p_to:range[1]||null,p_query:query,p_party_ids:query?ids:[]}).then(function(r){if(r.complete!==true)throw Error('incomplete_data80');INVT80[k]={sig:sig,r:r};try{delete INVT80.err[sig]}catch(x){};return r}).catch(function(e){if(i<2){return new Promise(function(res){setTimeout(res,i===0?1500:3000)}).then(function(){return _att(i+1)})}INVT80.err[sig]=tr(e.message);throw e})};_att(0).catch(function(){}).finally(function(){INVT80.busy[k]=null;render()});return null}
function listTotals80(k,h){var r=totals80(k),msg=INVT80.err[invoiceSignature80(k)]||'',_soft=/not_allowed|no data|permission denied/i.test(msg);return '<div class="page" style="padding-bottom:0">'+(r?'<div class="box"><b>إجمالي كل النتائج</b>'+kv80('الفواتير غير الملغية',r.total)+'<div>'+n(r.count)+' فاتورة مطابقة، القائمة أسفل على صفحات</div></div>':statusBox80(_soft?'لسه مفيش فواتير في الفترة دي.':(msg?'الإجمالي غير متاح: '+msg:'جاري حساب إجمالي كل النتائج…'),!!msg&&!_soft))+'</div>'+h.replace(/(<b class="total"[^>]*>)/g,(function(){var _c=(r&&r.count!=null)?(' — من إجمالي '+n(r.count)+' فاتورة'):'';return (k==='s'?'<small class="mut">صافي المعروض (بعد المرتجعات)':'<small class="mut">مجموع المعروض فقط')+_c+' </small>$1';})())}
var saleList80=vSale;vSale=function(){var h=saleList80();return X.sub==='list'?listTotals80('s',h):h};var buyList80=vBuy;vBuy=function(){var h=buyList80();return X.bsub==='list'?listTotals80('b',h):h};
var trBefore80=tr;tr=function(m){if(/incomplete_data80|data_changed80/.test(String(m)))return 'تعذّر تحميل البيانات كاملة. اضغط تحديث وجرّب تاني';return trBefore80(m)};

/* Patch80: account- and device-scoped sale/purchase drafts. No financial commit offline. */
var DRAFT80={restoredFor:null,paused:false,error:'',savedAt:0};
function draftKey80(){return ST.prof&&ST.prof.id?'mk_draft80_'+ST.prof.id:null}
function draftValue80(){return {v:1,at:new Date().toISOString(),sale:X.nv&&X.nv.items&&X.nv.items.length?X.nv:null,purchase:X.nb&&X.nb.items&&X.nb.items.length?X.nb:null}}
function persistDraft80(){var key=draftKey80();if(!key||DRAFT80.paused)return;var d=draftValue80();try{if(d.sale||d.purchase){localStorage.setItem(key,JSON.stringify(d));DRAFT80.savedAt=Date.now()}else {/* Navigation does not discard an unsaved draft. */}DRAFT80.error=''}catch(e){DRAFT80.error='تعذر حفظ المسودة على الجهاز. لا تغلق الصفحة قبل حفظ الفاتورة.'}}
function hasDraft80(){var d=draftValue80();return !!(d.sale||d.purchase||POS.saving||POS.retry||ST.busy)}
window.__PLACE80=function(){try{var b2=document.getElementById('draftrestore80');if(!b2)return;var w2=document.querySelector('.mkwin');if(!w2||b2.parentNode===w2)return;var h2=w2.querySelector('.mkwinhead');if(h2&&h2.parentNode===w2)w2.insertBefore(b2,h2.nextSibling);else w2.insertBefore(b2,w2.firstChild)}catch(e){}};
 function restoreBanner80(){
  if(!ST.prof||DRAFT80.restoredFor===ST.prof.id)return;
  if(!(ST.tab==='sale'||ST.tab==='buy'))return;
  var seen80=false;try{seen80=sessionStorage.getItem('mk_draftseen80')==='1'}catch(e){}
  if(seen80&&!window.__DRAFT80SHOWN)return;
  var key=draftKey80(),raw;
  try{raw=localStorage.getItem(key)}catch(e){}
  if(!raw){DRAFT80.restoredFor=ST.prof.id;return}
  if(document.getElementById('draftrestore80'))return;
  var d;try{d=JSON.parse(raw)}catch(e){try{localStorage.removeItem(key)}catch(x){}DRAFT80.restoredFor=ST.prof.id;return}
  if(!d.sale&&!d.purchase){DRAFT80.restoredFor=ST.prof.id;return}
  var at=d.at?new Date(d.at).getTime():0;
  if(!at||Date.now()-at>3600000){DRAFT80.restoredFor=ST.prof.id;try{sessionStorage.setItem('mk_draftseen80','1')}catch(e){}return}
  if((d.sale&&d.sale.eid)||(d.purchase&&d.purchase.eid)){DRAFT80.restoredFor=ST.prof.id;try{sessionStorage.setItem('mk_draftseen80','1')}catch(e){}return}
  window.__DRAFT80SHOWN=true;try{sessionStorage.setItem('mk_draftseen80','1')}catch(e){}
  var box=document.createElement('div');box.id='draftrestore80';box.className='box';box.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:980;border:2px solid #1e2380;box-sizing:border-box;background:#f8f9fd;border-radius:16px;padding:12px;box-shadow:0 12px 30px rgba(0,0,0,.22);max-width:520px;margin:0 auto';
  box.innerHTML='<b>فيه مسودة فاتورة على الجهاز لحسابك</b><div class="mut">'+esc(d.at?new Date(d.at).toLocaleString('ar-EG-u-nu-latn'):'')+' • لم يتم حفظها كفاتورة على السيرفر. الأسعار والكميات هتتراجع قبل الحفظ.</div><button class="btn" style="background:#1e2380;color:#fff" id="draftyes80">استرجاع المسودة</button><button class="btn ghost" id="draftno80">تجاهل وحذف المسودة</button>';
  document.body.appendChild(box);
  if(!window.__IV80){window.__IV80=setInterval(function(){window.__PLACE80()},500)}
  box.querySelector('#draftyes80').onclick=function(){DRAFT80.restoredFor=ST.prof.id;DRAFT80.paused=true;if(d.sale)X.nv=d.sale;if(d.purchase)X.nb=d.purchase;if(d.sale){ST.tab='sale';X.sub='new'}else{ST.tab='buy';X.bsub='new'}POS.selected=null;box.remove();DRAFT80.paused=false;window.__DRAFT80SHOWN=false;try{if(window.__IV80){clearInterval(window.__IV80);window.__IV80=null}}catch(e){}render()};
  box.querySelector('#draftno80').onclick=function(){
   if(!confirm('حذف المسودة المحلية؟ الفواتير المحفوظة مش هتتغير.'))return;
   DRAFT80.restoredFor=ST.prof.id;DRAFT80.paused=true;
   try{localStorage.removeItem(key)}catch(e){}
   try{sessionStorage.setItem('mk_draftseen80','1')}catch(e){}
   box.remove();DRAFT80.paused=false;window.__DRAFT80SHOWN=false;
   try{if(window.__IV80){clearInterval(window.__IV80);window.__IV80=null}}catch(e){}
  };
 }
 var renderDraft80=render;render=function(){try{if(DRAFT80.restoredFor===ST.prof?.id)persistDraft80()}catch(e){}var r=renderDraft80.apply(this,arguments);try{restoreBanner80()}catch(e){}try{setTimeout(window.__PLACE80,0)}catch(e){}if(DRAFT80.error&&!document.getElementById('drafterr80')){var e=document.createElement('div');e.id='drafterr80';e.className='err';e.textContent=DRAFT80.error;document.querySelector('.app')?.prepend(e)}return r};
document.addEventListener('input',function(){setTimeout(persistDraft80,0)},true);document.addEventListener('change',function(){setTimeout(persistDraft80,0)},true);document.addEventListener('visibilitychange',function(){if(document.hidden)persistDraft80()});window.addEventListener('pagehide',persistDraft80);window.addEventListener('beforeunload',function(e){persistDraft80();if(hasDraft80()){e.preventDefault();e.returnValue=''}});
window.mkSafeReload80=function(){persistDraft80();if(hasDraft80()){toast('فيه فاتورة أو حفظ جاري. التحديث هيستنى لحد ما تحفظ أو تنهي الفاتورة.');window.mkUpdateWaiting80=true;return}location.reload()};
var saveApiDraft80=api;api=function(path,o){var kind=/\/rpc\/(post_sale|post_sale_pos|edit_sale)$/.test(path)?'sale':/\/rpc\/(post_purchase|post_purchase_pos|edit_purchase)$/.test(path)?'purchase':null;var sent=kind&&JSON.stringify(kind==='sale'?X.nv:X.nb);return saveApiDraft80(path,o).then(function(r){if(kind&&r){setTimeout(function(){if(window.mkUpdateWaiting80&&!hasDraft80())window.mkSafeReload80()},800);var key=draftKey80(),d;try{d=JSON.parse(localStorage.getItem(key)||'null');if(d&&JSON.stringify(d[kind])===sent){d[kind]=null;if(d.sale||d.purchase)localStorage.setItem(key,JSON.stringify(d));else localStorage.removeItem(key)}}catch(e){}}return r})};
function discardDraftKind80(kind){try{var key=draftKey80(),d=JSON.parse(localStorage.getItem(key)||'null');if(d){d[kind]=null;if(d.sale||d.purchase)localStorage.setItem(key,JSON.stringify(d));else localStorage.removeItem(key)}}catch(e){}}
var newSale80=A.xnew;A.xnew=function(){if(X.nv?.items?.length&&!confirm('تبدأ فاتورة جديدة وتمسح المسودة الحالية؟'))return;discardDraftKind80('sale');return newSale80.apply(this,arguments)};
var newBuy80=A.xnewb;A.xnewb=function(){if(X.nb?.items?.length&&!confirm('تبدأ فاتورة شراء جديدة وتمسح المسودة الحالية؟'))return;discardDraftKind80('purchase');return newBuy80.apply(this,arguments)};
var logout80=A.logout;A.logout=function(){persistDraft80();X.nv=null;X.nb=null;POS.selected=null;DRAFT80.restoredFor=null;return logout80.apply(this,arguments)};

/* Multi-invoice tabs (v88): several open sale invoices, kept in localStorage. */
var MT=(function(){var tabs=[],ti=0,key=function(){return 'orvix_mtabs_'+(ST&&ST.role||'u')};
 function save(){try{localStorage.setItem(key(),JSON.stringify({tabs:tabs,ti:ti}))}catch(e){}}
 function load(){try{var j=JSON.parse(localStorage.getItem(key())||'null');if(j&&j.tabs&&j.tabs.length){tabs=j.tabs;ti=Math.min(j.ti||0,tabs.length-1);return true}}catch(e){}return false}
 function blank(){return {cust:null,items:[],pay:'cash',paid:0,disc:0,note:'',level:'w'}}
 function sync(){if(!X.nv||X.nv.eid)return;if(!tabs.length){if(!load())tabs=[X.nv],ti=0;else if(!X.nv.items.length&&!X.nv.cust)X.nv=tabs[ti];}tabs[ti]=X.nv;save()}
 function bar(){if(tabs.length<1)return '';return '<div style="display:flex;gap:6px;overflow-x:auto;padding:8px 12px;position:sticky;top:0;z-index:5;background:#fff">'+tabs.map(function(t,i){var tot=0;try{tot=sum(t.items)}catch(e){}var on=i===ti;return '<button class="pill" style="border:0;white-space:nowrap;background:'+(on?'#1e2380':'#9aa0c8')+'" data-a="mtgo" data-i="'+i+'">فاتورة '+(i+1)+' • '+n(tot)+' ج'+(tabs.length>1?' <span data-a="mtx" data-i="'+i+'" style="margin-right:6px">✕</span>':'')+'</button>'}).join('')+'<button class="pill" style="background:#d97706;border:0" data-a="mtnew">+ فاتورة</button></div>'}
 return {sync:sync,bar:bar,save:save,go:function(i){sync();i=+i;if(!tabs[i])return;ti=i;X.nv=tabs[i];X.cq='';save();render()},add:function(){sync();tabs.push(blank());ti=tabs.length-1;X.nv=tabs[ti];save();render()},close:function(i){sync();i=+i;if(tabs[i]&&tabs[i].items.length&&!confirm('تقفل الفاتورة دي وفيها أصناف؟'))return;try{if(tabs[i]&&tabs[i].items&&tabs[i].items.length&&typeof voidLog==='function'){var _t=tabs[i].items;voidLog('invoice_removed',{total:_t.reduce(function(a,l){return a+Number(l.q||0)*Number(l.price||0)},0),items_count:_t.length,payload:{line:null,items:_t.map(function(l){return{pid:l.pid,name:l.name,u:l.u,q:l.q,price:l.price}}),total:_t.reduce(function(a,l){return a+Number(l.q||0)*Number(l.price||0)},0)}});if(window.__DELCLR)window.__DELCLR();}}catch(e){}tabs.splice(i,1);if(!tabs.length)tabs=[blank()];ti=Math.min(ti,tabs.length-1);X.nv=tabs[ti];save();render()},clear:function(){tabs=[];ti=0;try{localStorage.removeItem(key())}catch(e){}}}})();
(function(){var o=vNewSale;vNewSale=function(){try{MT.sync()}catch(e){}var h=o.apply(this,arguments);try{if(X.nv&&!X.nv.eid)return MT.bar()+h}catch(e){}return h}})();
A.mtgo=function(d){MT.go(d.i)};A.mtnew=function(){MT.add()};A.mtx=function(d,e){if(e&&e.stopPropagation)e.stopPropagation();MT.close(d.i)};

/* offers (v90) */
function mkEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function mkExt(a,b){var r={},k;for(k in a){if(Object.prototype.hasOwnProperty.call(a,k))r[k]=a[k]}for(k in b){if(Object.prototype.hasOwnProperty.call(b,k))r[k]=b[k]}return r}
function mkOffersOf(pid){return (ST.offers||[]).filter(function(o){return String(o.product_id)===String(pid)})}
function mkIsLive(o,now){if(!o||o.active===false)return false;var t=now?new Date(now).getTime():Date.now();
 if(o.starts_at){var s=new Date(o.starts_at).getTime();if(!isNaN(s)&&t<s)return false}
 if(o.ends_at){var e=new Date(String(o.ends_at)+'T23:59:59').getTime();if(!isNaN(e)&&t>e)return false}var tq=Number(o.total_qty)||0;if(tq>0&&(Number(o.sold_qty)||0)>=tq)return false;return true}
function mkRound(n){return Math.round(n*100)/100}
function mkCalcOffer(o,qty,unit){qty=Number(qty)||0;unit=Number(unit)||0;var k=o.kind||'price';
 if(k==='percent'){var p=Math.max(0,Math.min(100,Number(o.percent)||0)),t=qty*unit*(1-p/100);return {payable:mkRound(t),saved:mkRound(qty*unit-t),paidQty:qty,giftQty:0,label:'خصم '+p+'%'}}
 if(k==='amount'){var a=Math.max(0,Number(o.amount)||0),u=Math.max(0,unit-a);return {payable:mkRound(qty*u),saved:mkRound(qty*(unit-u)),paidQty:qty,giftQty:0,label:'خصم '+a+' ج'}}
 if(k==='bogo'){var b=Math.max(1,Number(o.buy_qty)||2),g=Math.max(1,Number(o.get_qty)||1),sets=Math.floor(qty/b);return {payable:mkRound(qty*unit),saved:mkRound(sets*g*unit),paidQty:qty,giftQty:sets*g,label:'اشتري '+b+' خد '+g}}
 if(k==='gift'){var n2=Math.max(1,Number(o.buy_qty)||1),gq=Math.max(1,Number(o.gift_qty)||1),s2=Math.floor(qty/n2);return {payable:mkRound(qty*unit),saved:0,paidQty:qty,giftQty:s2*gq,giftPid:o.gift_product_id||null,label:'هدية '+gq+' مع كل '+n2}}
 if(k==='price'){var pr=(o.price!=null&&o.price!=='')?Number(o.price):unit;return {payable:mkRound(qty*pr),saved:mkRound(qty*(unit-pr)),paidQty:qty,giftQty:0,label:'سعر عرض '+pr}}
 return {payable:mkRound(qty*unit),saved:0,paidQty:qty,giftQty:0,label:''}}
function mkBestOffer(pid,qty,unit,now){var best=null;mkOffersOf(pid).forEach(function(o){if(!mkIsLive(o,now))return;var r=mkCalcOffer(o,qty,unit);
 if(!best||(r.saved+r.giftQty*unit)>(best.saved+best.giftQty*unit)||((r.saved+r.giftQty*unit)===(best.saved+best.giftQty*unit)&&String(o.created_at||'')>String(best.created_at||''))){r.created_at=o.created_at;best=r}});return best}
function mkProdOf(id){return (ST.prods||[]).filter(function(p){return String(p.id)===String(id)})[0]}
function mkOfferTag(l){var b=mkBestOffer(l.pid,l.q,l.price);if(!b||(!b.saved&&!b.giftQty))return '';
 return '<span class="pill" style="background:#e8f7ee;color:#0b6b3a;border:0;margin-inline-start:6px">'+mkEsc('عرض: '+b.label)+'</span>'}
function mkApplyOffers(items){var out=[],gifts=[],_ol=[];(items||[]).forEach(function(l){if(l.isGift){out.push(l);return}var b=mkBestOffer(l.pid,l.q,l.price);
 if(!b||(!b.saved&&!b.giftQty)){out.push(l);return}
 out.push(l);
 if(b.giftQty>0){var gp=b.giftPid?mkProdOf(b.giftPid):null;var _su=String(l.u||'p');
  if(!gp){gifts.push(mkExt(l,{name:l.name+' (هدية عرض)',u:_su,q:b.giftQty,price:0,isGift:true}));return}
  var _gq=b.giftQty,_gu=_su;
  try{var _rows=(window.__PU95&&window.__PU95.map)?window.__PU95.map[String(gp.id)]:null;
   if(_rows&&_rows.length&&!_rows.some(function(r){return String(r.unit)===_su})){var _sp=Number((mkProdOf(gp.id)||{}).per)||1;_gq=(_su==='c')?b.giftQty*_sp:b.giftQty;_gu='p'}}catch(e){}
  gifts.push(mkExt(l,{pid:gp.id,name:gp.name+' (هدية عرض)',u:_gu,q:_gq,price:0,isGift:true}));return}
 var q=Math.max(1,Number(l.q)||1);out[out.length-1]=mkExt(l,{price:mkRound(b.payable/q)});_ol.push({i:out.length-1,q:q,pay:b.payable})});
 try{if(_ol.length){var _sum=0,_want=0;_ol.forEach(function(x){_sum+=Math.round((Number(out[x.i].price)||0)*x.q*100)/100;_want+=Number(x.pay)||0});
  var _d=Math.round((_want-_sum)*100)/100;
  if(_d){var _z=_ol[_ol.length-1],_oth=0;_ol.forEach(function(x){if(x!==_z)_oth+=Math.round((Number(out[x.i].price)||0)*x.q*100)/100});
   var _need=Math.round((_want-_oth)*100)/100;out[_z.i]=mkExt(out[_z.i],{price:Math.round((_need/_z.q)*1e4)/1e4})}}}catch(e){}
 return out.concat(gifts)}
try{window.__MKOFR217={apply:mkApplyOffers,live:mkIsLive,calc:mkCalcOffer}}catch(e){} function mkOfferSummary(items){var rows=[],tot=0,orig=0;(items||[]).forEach(function(l){orig+=(Number(l.q)||0)*(Number(l.price)||0)});var ap=mkApplyOffers(items);ap.forEach(function(l){tot+=(Number(l.q)||0)*(Number(l.price)||0)});
 (items||[]).forEach(function(l){var b=mkBestOffer(l.pid,l.q,l.price);if(b&&(b.saved||b.giftQty))rows.push('<div class="row" style="margin-top:4px"><span class="sp">'+mkEsc(l.name)+'</span><b style="color:#0b6b3a">'+mkEsc(b.label)+'</b></div>')});
 if(!rows.length)return '';var gs=ap.filter(function(l){return l.isGift}).map(function(l){return '<div class="row" style="margin-top:4px;background:#e8f7ee;border-radius:8px;padding:4px 8px"><span class="sp">هدية عرض: '+mkEsc(l.name)+'</span><b>× '+l.q+' • 0 ج</b></div>'}).join('');
 return '<div class="box" style="border:2px solid #0b6b3a"><b>عروض مطبقة</b>'+rows.join('')+gs+'<div class="row" style="margin-top:6px"><span class="sp">الإجمالي بعد العروض</span><b>'+mkRound(tot)+' ج</b></div>'+(orig>tot?'<div class="mut">وفّرت '+mkRound(orig-tot)+' ج</div>':'')+'</div>'}
function mkLoadOffers(){return api('/rest/v1/offers_public?select=*').catch(function(){return api('/rest/v1/offers?select=*')}).then(function(r){ST.offers=r||[];ST.offersErr=0;render()}).catch(function(e){ST.offers=ST.offers||[];ST.offersErr=1;window.__LOADERR='العروض مش متاحة — الفواتير هتتحسب بالسعر الكامل ('+String((e&&e.message)||e||'')+')'})}
(function(){var o=loadAll;loadAll=function(){var r=o.apply(this,arguments);try{mkLoadOffers()}catch(e){}return r}})();
(function(){var o=vNewSale;vNewSale=function(){var h=o.apply(this,arguments);try{if(X.nv&&!X.nv.eid)return h+mkOfferSummary(X.nv.items)}catch(e){}return h}})();

/* Orvix UI layer: KPI dashboard, bottom nav (phones), dark mode, line icons. Additive, falls back to old screens on any error. */
var OVI=(function(){
 var P={home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',cart:'M3 4h2l2.4 11h10.2L20 7H6M9 20a1 1 0 100-2 1 1 0 000 2zM17 20a1 1 0 100-2 1 1 0 000 2z',box:'M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8',menu:'M4 7h16M4 12h16M4 17h16',trend:'M3 17l6-6 4 4 8-8M15 7h6v6',wallet:'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7zM3 7l12-4v4M17 14h2',users:'M17 20v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2M10 10a4 4 0 100-8 4 4 0 000 8zM21 20v-2a4 4 0 00-3-3.9M16 2.1a4 4 0 010 7.8',truck:'M1 6h13v10H1zM14 10h4l3 3v3h-7M5 19a2 2 0 100-4 2 2 0 000 4zM17 19a2 2 0 100-4 2 2 0 000 4z',pack:'M16.5 9.4L7.5 4.2M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7L12 12l8.7-5M12 22V12',receipt:'M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2V3zM9 8h6M9 12h6',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',moon:'M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z',sun:'M12 17a5 5 0 100-10 5 5 0 000 10zM12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4',alert:'M12 9v4M12 17h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z'};
 function ic(k,s){return '<svg class="ovi" width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(P[k]||'')+'"/></svg>'}
 var css='.ovk{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.ovk .c{background:#fff;border:1px solid #e6e9f7;border-radius:20px;padding:14px;box-shadow:0 6px 24px rgba(30,35,128,.07);min-width:0}.ovk .c .t{display:flex;align-items:center;gap:8px;color:#666c8c;font-size:12.5px;font-weight:600}.ovk .c .t i{width:30px;height:30px;border-radius:10px;background:#eceefb;color:#1e2380;display:inline-flex;align-items:center;justify-content:center;flex:none}.ovk .c .v{font-size:21px;font-weight:800;color:#12142b;margin-top:10px;line-height:1.3;word-break:break-word}.ovk .c .v small{font-size:12px;font-weight:700;color:#666c8c;margin-inline-start:3px}.ovk .c.hero2{grid-column:1/-1;color:#fff;border:0;background:radial-gradient(circle at 90% -20%,rgba(34,211,238,.45),transparent 50%),linear-gradient(135deg,#0a0c26,#1a1f78 70%,#2a33c0)}.ovk .c.hero2 .t{color:rgba(255,255,255,.8)}.ovk .c.hero2 .t i{background:rgba(255,255,255,.14);color:#22d3ee}.ovk .c.hero2 .v{color:#fff;font-size:30px}.ovk .c.hero2 .v small{color:#22d3ee}.ovk .c.neg .t i{background:#fdecec;color:#b91c1c}.ovk .c.pos .t i{background:#e3f8ee;color:#0f7a4a}.ovs{display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap}.ovs span{flex:1;min-width:30%;background:#fff;border:1px solid #e6e9f7;border-radius:16px;padding:10px 6px;text-align:center;font-size:12px;color:#666c8c;font-weight:600}.ovs span b{display:block;font-size:20px;color:#1e2380;margin-bottom:2px}.ovs span.w b{color:#b45309}.ovc{display:flex;align-items:flex-end;gap:6px;height:116px;direction:ltr;padding-top:6px}.ovc div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}.ovc i{display:block;width:100%;max-width:34px;border-radius:9px 9px 4px 4px;background:linear-gradient(180deg,#22d3ee,#3b43e0)}.ovc i.z{background:#e2e5f2}.ovc em{font-style:normal;font-size:10px;color:#666c8c;margin-top:5px;white-space:nowrap}.ovc b{font-size:9.5px;color:#12142b;margin-bottom:3px;white-space:nowrap}.ovqa{display:grid;grid-template-columns:1fr 1fr;gap:10px}.ovqa .btn{margin:0}'
 +'@media(min-width:1024px){.ovk{grid-template-columns:repeat(4,1fr)}.ovk .c.hero2{grid-column:span 2}.ovk .c[style*="1/-1"]{grid-column:span 2!important}}.ovbn{display:none}@media(max-width:1023px){.ovbn{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:30;background:#fff;border-top:1px solid #e2e5f2;box-shadow:0 -8px 28px rgba(30,35,128,.10);padding:6px 6px calc(6px + env(safe-area-inset-bottom));justify-content:space-around}.ovbn button{flex:1;background:none;border:0;color:#666c8c;font:inherit;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border-radius:14px;position:relative}.ovbn button.on{color:#1e2380}.ovbn button.on::after{content:"";position:absolute;top:0;width:22px;height:3px;border-radius:3px;background:#22d3ee}.ovbn button.on svg{stroke:#1e2380}.app.ovhasnav{padding-bottom:84px!important}}'
 +'.ovdk{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.22);color:#fff;border-radius:999px;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center;padding:0}'
 +'html.ovdark{--mut:#9aa0d0;--ink:#f2f3ff;--line:#262a5c;--cream:#0b0d22}html.ovdark .seg{background:#1d2150!important}html.ovdark .seg button{color:#c9ceff!important}html.ovdark .seg button.on{background:#3b43e0!important;color:#fff!important}html.ovdark body,html.ovdark .app{background:#0b0d22!important;color:#e8eaff}html.ovdark .box,html.ovdark .ovk .c,html.ovdark .ovs span,html.ovdark .drw,html.ovdark .sheet,html.ovdark .ovbn{background:#14173a!important;border-color:#262a5c!important;color:#e8eaff!important;box-shadow:none!important}html.ovdark .ovk .c.hero2{background:linear-gradient(135deg,#0a0c26,#1a1f78 70%,#2a33c0)!important}html.ovdark .ovk .c .v,html.ovdark .ovc b,html.ovdark h2,html.ovdark h3,html.ovdark b,html.ovdark .total,html.ovdark .di{color:#f2f3ff!important}html.ovdark .mut,html.ovdark small,html.ovdark .ovk .c .t,html.ovdark .ovc em,html.ovdark .ovs span{color:#9aa0d0!important}html.ovdark input,html.ovdark select,html.ovdark textarea{background:#0f1230!important;color:#f2f3ff!important;border-color:#2c3070!important}html.ovdark .chip,html.ovdark .btn.ghost{background:#14173a!important;color:#e8eaff!important;border-color:#2c3070!important}html.ovdark .chip.on{background:#3b43e0!important;color:#fff!important}html.ovdark .di{background:transparent!important}html.ovdark .di.on{background:#202566!important;color:#22d3ee!important}html.ovdark button[data-a=xlvl],html.ovdark button[data-a=xtyp]{background:#1d2150;color:#c9ceff}html.ovdark button[data-a=xlvl].on,html.ovdark button[data-a=xtyp].on{background:#3b43e0;color:#fff}html.ovdark .dh b,html.ovdark .drw b{color:#f2f3ff!important}html.ovdark .ovk .c .t i{background:#202566;color:#22d3ee}html.ovdark .hr{border-color:#262a5c!important}html.ovdark table,html.ovdark td,html.ovdark th,html.ovdark .row{border-color:#262a5c!important}html.ovdark .ovbn button.on{color:#22d3ee}html.ovdark .ovbn button.on svg{stroke:#22d3ee}';
 var st=document.createElement('style');st.id='orvix-ui';st.textContent=css;(document.head||document.documentElement).appendChild(st);
 function dark(on){try{if(on===undefined)on=localStorage.getItem('ov_dark')==='1';document.documentElement.classList.toggle('ovdark',!!on)}catch(e){}}
 dark();
 return {ic:ic,dark:dark};
})();
(function(){var oh=vHome;vHome=function(){var s=oh();try{
 if(s.indexOf('إجماليات كاملة')<0)return s;
 var today=dsr(new Date()),from=today.slice(0,7)+'-01',r=needReport80('home',from,today),d=needReport80('home',today,today);if(!r||!d)return s;
 var ic=OVI.ic,m=function(v){return n(v)+'<small>ج</small>'};
 var card=function(cls,icon,t,v){return '<div class="c '+cls+'"><div class="t"><i>'+ic(icon,17)+'</i>'+t+'</div><div class="v">'+m(v)+'</div></div>'};
 var days=(r.days||[]).slice(-7),mx=Math.max.apply(null,days.map(function(x){return Number(x.total||0)}).concat([1]));
 var bars=days.map(function(x){var v=Number(x.total||0),h=v>0?Math.max(8,Math.round(v/mx*84)):4;return '<div><b>'+(v?n(Math.round(v)):'')+'</b><i class="'+(v?'':'z')+'" style="height:'+h+'px"></i><em>'+esc(String(x.d).slice(5))+'</em></div>'}).join('');
 var prof=Number(r.profit||0);
 return '<div class="page"><h2>الرئيسية</h2><div class="ovk">'
  +'<div class="c hero2"><div class="t"><i>'+ic('trend',17)+'</i>صافي مبيعات اليوم</div><div class="v">'+m(d.rev)+'</div></div>'
  +card('','receipt','مبيعات الشهر (صافي)',r.rev)+card(prof<0?'neg':'pos','trend','ربح الشهر',r.profit)
  +card('neg','users','ديون العملاء',r.customer_debt)+card('','truck','مستحق للموردين',r.supplier_debt)
  +'<div class="c" style="grid-column:1/-1"><div class="t"><i>'+ic('pack',17)+'</i>قيمة المخزون بالتكلفة</div><div class="v">'+m(r.stock_value)+'</div></div></div>'
  +'<div class="ovs"><span><b>'+n(r.new_orders)+'</b>طلبات جديدة</span><span><b>'+n(r.waiting_orders)+'</b>لم تسلم</span><span class="'+(Number(r.low_stock)>0?'w':'')+'"><b>'+n(r.low_stock)+'</b>أصناف ناقصة</span></div>'
  +'<div class="box dashwide"><h2 style="margin:0 0 6px">مبيعات آخر 7 أيام <small class="mut" style="font-size:11px;font-weight:400">(إجمالي قبل المرتجعات)</small></h2><div class="ovc">'+bars+'</div></div>'+((function(){try{var _dc=(ST.custs||[]).filter(function(c){return Number(c.balance)>0}).sort(function(a,b){return Number(b.balance)-Number(a.balance)}).slice(0,5);if(!_dc.length)return '';return '<div class="box dashwide"><b>أعلى مديونيات</b>'+_dc.map(function(c){return '<div class="row" style="margin-top:8px"><span class="sp">'+esc(c.name)+'</span><b style="color:#c0262d">'+n(c.balance)+' ج</b></div>'}).join('')+'</div>'}catch(e){return ''}})())
  +'</div>'
 }catch(e){return s}}})();
(function(){var r0=render;render=function(){r0();try{
 var app=document.querySelector('.app');if(!app)return;
 var logged=!!(ST.sess&&ST.prof&&ST.role)&&ST.role!=='rep';
 var old=document.querySelector('.ovbn');app.classList.remove('ovhasnav');
 if(!logged){if(old)old.remove();return}
 var top=app.querySelector('.hero .top');
 if(top&&!top.querySelector('.ovdk')){var dk=document.createElement('button');dk.className='ovdk';dk.setAttribute('data-ovdark','1');dk.setAttribute('aria-label','الوضع الداكن');dk.innerHTML=OVI.ic(document.documentElement.classList.contains('ovdark')?'sun':'moon',18);top.appendChild(dk)}
 var C=[['home','الرئيسية','home',has('accounts')||has('inventory')],['ord','الطلبات','list',has('orders')],['sale','المبيعات','cart',has('accounts')&&can53('sales.create')],['prod','المنتجات','box',has('products')||has('inventory')],['money','الخزينة','wallet',has('accounts')&&can53('treasury.view')]].filter(function(x){return x[3]}).slice(0,4);
 if(!C.length){if(old)old.remove();return}
 var h='<nav class="ovbn">'+C.map(function(x){return '<button data-a="xgo" data-v="'+x[0]+'" class="'+(ST.tab===x[0]?'on':'')+'">'+OVI.ic(x[2],22)+x[1]+'</button>'}).join('')+'<button data-a="xmenu">'+OVI.ic('menu',22)+'المزيد</button></nav>';
 var tn=document.createElement('div');tn.innerHTML=h;var nn=tn.firstChild;if(!(old&&old.outerHTML===nn.outerHTML)){if(old)old.remove();document.body.appendChild(nn);if(!nn.__ovbnClick){nn.__ovbnClick=1;nn.addEventListener('click',function(ev){var t=ev.target;while(t&&t!==nn&&!(t.getAttribute&&t.getAttribute('data-a')))t=t.parentNode;if(!t||t===nn)return;var a=t.getAttribute('data-a'),AX=window.__MK_A||window.A;try{if(a==='xmenu'){if(AX&&AX.xmenu)return AX.xmenu();}if(a==='xgo'){var v=t.getAttribute('data-v');if(AX&&AX.xgo)return AX.xgo({v:v});}}catch(e){}},false)}}app.classList.add('ovhasnav');
}catch(e){}}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-ovdark]');if(!b)return;e.stopPropagation();var on=!document.documentElement.classList.contains('ovdark');try{localStorage.setItem('ov_dark',on?'1':'0')}catch(x){}OVI.dark(on);b.innerHTML=OVI.ic(on?'sun':'moon',18)},true);

/* patch83: additions only. Dashboard stats tappable + storage usage box in settings. */
A.xdash=function(d){X.menu=false;X.sub='list';X.bsub=d.sup?'sup':'list';ST.tab=d.v;ST.err='';if(d.f)ST.filt=d.f;if(d.v==='prod')ST.pf=d.pf||'';render()};
(function(){var oh=vHome;vHome=function(){var s=oh();try{
 var M={'صافي مبيعات اليوم':'v="sale"','مبيعات الشهر':'v="sale"','ربح الشهر':'v="rpt"','ديون العملاء':'v="cust"','مستحق للموردين':'v="buy" data-sup="1"','قيمة المخزون بالتكلفة':'v="prod"'};
 s=s.replace(/<div class="c([^"]*)"( style="[^"]*")?>(<div class="t"><i>(?:(?!<\/i>).)*<\/i>)([^<]+)/g,function(m,c,st,pre,t){var k=M[t.trim()];if(!k)return m;return '<div class="c'+c+'"'+(st||'')+' data-a="xdash" data-'+k+'>'+pre+t});
 var S={'طلبات جديدة':'v="ord" data-f="new"','لم تسلم':'v="ord" data-f="all"','أصناف ناقصة':'v="prod" data-pf="low"'};
 s=s.replace(/<span( class="w")?>(<b>[^<]*<\/b>)([^<]+)<\/span>/g,function(m,c,b,t){var k=S[t.trim()];if(!k)return m;return '<span'+(c||'')+' data-a="xdash" data-'+k+'>'+b+t+'</span>'});
 s=s.replace('<div class="box"><h2 style="margin:0 0 6px">مبيعات آخر 7 أيام</h2>','<div class="box" data-a="xdash" data-v="rpt"><h2 style="margin:0 0 6px">مبيعات آخر 7 أيام</h2>');
 return s}catch(e){return s}}})();
/* storage usage */
function ovBytes(b){b=Number(b)||0;if(b>=1073741824)return (b/1073741824).toFixed(2)+' GB';return (b/1048576).toFixed(1)+' MB'}
function ovUsageLoad(){if(X.usageBusy)return;X.usageBusy=true;rpc('admin_db_usage',{}).then(function(r){X.usage=r||{};X.usageErr='';X.usageBusy=false;render()}).catch(function(e){X.usage=null;X.usageErr=/admin_db_usage|schema cache|function/i.test(e.message||'')?'need':String(e.message||'error');X.usageBusy=false;X.usageTried=true;render()})}
A.xusage=function(){X.usageTried=false;X.usage=undefined;ovUsageLoad()};
(function(){var oc=vCtl;vCtl=function(){var s=oc();try{
 if(X.usage===undefined&&!X.usageBusy&&!X.usageTried){X.usageTried=true;setTimeout(ovUsageLoad,0)}
 var u=X.usage,h='<div class="box"><div class="row"><b class="sp">المساحة المستخدمة</b><button class="pill" data-a="xusage" style="border:0;background:#1e2380">تحديث</button></div>';
 if(u){var QD=Number(u.db_quota)||524288000,QS=Number(u.storage_quota)||1073741824,pd=Math.min(100,Math.round(u.db_bytes/QD*1000)/10),ps=Math.min(100,Math.round(u.storage_bytes/QS*1000)/10);
  var bar=function(p){return '<div style="height:10px;border-radius:6px;background:#e2e5f2;margin-top:6px;overflow:hidden"><div style="height:100%;width:'+p+'%;background:'+(p>=80?'#c0262d':'#1e2380')+'"></div></div>'};
  h+='<div style="margin-top:10px"><div class="row"><span class="sp">قاعدة البيانات</span><b dir="ltr">'+ovBytes(u.db_bytes)+' / '+ovBytes(QD)+'</b></div>'+bar(pd)+'<div class="mut" style="font-size:12px">'+pd+'% مستخدم</div></div>'
   +'<div style="margin-top:12px"><div class="row"><span class="sp">تخزين الملفات (صور)</span><b dir="ltr">'+ovBytes(u.storage_bytes)+' / '+ovBytes(QS)+'</b></div>'+bar(ps)+'<div class="mut" style="font-size:12px">'+ps+'% مستخدم'+(u.files!=null?' • '+n(u.files)+' ملف':'')+'</div></div>';
  var tb=(u.tables||[]);if(tb.length)h+='<div class="hr"></div><div class="mut" style="font-size:12px">أكبر الجداول</div>'+tb.map(function(t){return '<div class="row" style="margin-top:6px"><span class="sp">'+esc((window.__TBLAR||function(x){return x})(t.name))+'</span><b dir="ltr">'+ovBytes(t.bytes)+'</b></div>'}).join('');
  h+='<div class="mut" style="font-size:11px;margin-top:8px">نفس رقم Supabase للقاعدة. الحصة المجانية: 500 MB قاعدة و1 GB ملفات.</div>'}
 else if(X.usageErr==='need')h+='<div class="mut" style="margin-top:8px">المساحة دي مش متاحة دلوقتي — كلّم الدعم.</div>';
 else if(X.usageErr)h+='<div class="err">'+esc(X.usageErr)+'</div>';
 else h+='<div class="mut" style="margin-top:8px">جاري التحميل…</div>';
 h+='</div>';
 var k='<div class="box"><b>حسابي</b>';var i=s.indexOf(k);return i<0?s:s.slice(0,i)+h+s.slice(i)}catch(e){return s}}})();
render();


(function(){var o=loadAll;loadAll=function(){var late=false,p=o.apply(this,arguments);Promise.resolve(p).then(function(){if(late){try{render()}catch(e){}}},function(){if(late){try{render()}catch(e){}}});return Promise.race([p,new Promise(function(r){setTimeout(function(){late=true;r()},4000)})]).then(function(v){try{document.body.classList.add('mkrdy')}catch(e){}return v})}})();/* patch27: cancel a sale or purchase return */
function retCancelled27(x){return !!(x&&(x.cancelled===true||x.cancelled_at||x.__c27))}
function retErr27(m){var s=String(m||'');if(!s)return 'مش قادر يلغي المرتجع، جرّب تاني';
 if(/could not find the function|pgrst202|does not exist|schema cache|404/i.test(s))return 'الإلغاء مش متاح على السيرفر دلوقتي، كلّم المسؤول';
 if(/not_auth|permission|not_allowed|forbidden|insufficient_privilege/i.test(s))return 'مش مسموح لك تلغي المرتجع ده';
 if(/already/i.test(s))return 'المرتجع ملغي بالفعل';
 if(/not_found|unknown|missing/i.test(s))return 'المرتجع مش موجود';
 if(/has_.*payment|has_.*settle|paid|settle|refund/i.test(s))return 'المرتجع عليه حركة دفع، راجع الخزينة الأول';
 return 'مش قادر يلغي المرتجع: '+tr(s)}
A.retcancel27=function(){var v=X.sv;if(!v||v.t!=='r'||retCancelled27(v)||ST.busy)return;
 if(!confirm('إلغاء المرتجع '+v.no+'؟ المخزون والحساب هيرجعوا لحالتهم قبل المرتجع. مش هينفع ترجّعه تاني.'))return;
 ST.busy=true;ST.err='';render();
 rpc('cancel_return',{p_id:Number(v.id)}).then(function(r){
  ST.busy=false;
  var bad=false;if(r&&typeof r==='object'){if(r.ok===false||r.ok===0||r.ok==='false')bad=true;else if(r.error)bad=true}
  if(bad){ST.err=retErr27(r.error);toast(ST.err);render();return}
  toast('تم إلغاء المرتجع');
  var id=v.id;
  var again=function(){return api('/rest/v1/returns?select=*&id=eq.'+encodeURIComponent(id)).then(function(rows){var row=rows&&rows[0];if(row){row.__c27=true;X.sv=Object.assign({t:'r'},row);X.rets=(X.rets||[]).map(function(x){return String(x.id)===String(row.id)?row:x})}try{if(window.__REFRESH_BAL40)window.__REFRESH_BAL40()}catch(e){}render()}).catch(function(){render()})};
  var p=null;try{p=loadAll()}catch(e){}
  return Promise.resolve(p).then(again,again);
 }).catch(function(e){ST.busy=false;ST.err=retErr27(e&&e.message||e);toast(ST.err);render()})};
var inv27=vInv;vInv=function(k){var h=inv27(k);var d=X.sv;if(!d||d.t!=='r')return h;
 var bq='<div class="page"><button class="btn am" data-a="buyret53">';var bi=h.indexOf(bq);if(bi>=0){var bj=h.indexOf('</div>',bi);if(bj>=0)h=h.slice(0,bi)+h.slice(bj+6)}
 if(retCancelled27(d)){h=h.replace('<span class="st s-cancelled">ملغية</span>','<span class="st s-cancelled">ملغي</span>');if(h.indexOf('s-cancelled')<0)h=h.replace('</h2>','</h2><span class="st s-cancelled">ملغي</span>');return h}
 if(!can53(d.kind==='b'?'purchases.cancel':'sales.cancel'))return h;
 return h+'<div class="page"><button class="btn ghost" style="color:#c0262d;border-color:#c0262d" data-a="retcancel27">إلغاء المرتجع</button><p class="mut" style="margin-top:6px">إلغاء المرتجع بيرجّع المخزون والحساب لحالتهم قبل المرتجع. السجل بيفضل موجود.</p></div>'};
var buy27=vBuy;vBuy=function(){var h=buy27();if(X.bsub==='view'||X.bsub==='new'||X.bsub==='sup')return h;
 var rs=(X.rets||[]).filter(function(r){return r.kind==='b'}).slice(0,50);if(!rs.length)return h;
 return h+'<div class="page"><div class="box"><div class="row"><b class="sp">مرتجعات المشتريات</b><span class="st s-approved" style="font-size:11px">كل التواريخ</span></div><div class="mut" style="font-size:12px;margin-top:4px">القائمة دي مستقلة عن فلتر الفترة فوق. اضغط على المرتجع لعرضه أو إلغائه.</div></div>'+rs.map(function(r){return '<button class="box" style="display:block;width:100%;text-align:right" data-a="retview27" data-id="'+r.id+'"><div class="row"><b class="sp">'+esc(r.no)+' • '+esc(sname(r.party_id))+'</b><b>'+n(r.total)+' ج</b></div><div class="mut">'+esc(r.d)+(retCancelled27(r)?' • <span style="color:#b91c1c">ملغي</span>':'')+'</div></button>'}).join('')+'</div>'};
A.retview27=function(d){var r=(X.rets||[]).filter(function(x){return String(x.id)===String(d.id)})[0];if(!r)return;var v=Object.assign({t:'r'},r);if(!v.supplier_id)v.supplier_id=r.party_id;if(!v.customer_id)v.customer_id=r.party_id;X.sv=v;ST.tab='buy';X.bsub='view';X.sub='list';ST.err='';render()};
var back27=A.xback;A.xback=function(d){if(X.sv&&X.sv.t==='r'&&ST.tab==='buy'){X.bsub='list';back27(d);return}back27(d)};
/* patch28: one warehouse for the customer app (all customers) */
var GCW28={id:'',name:'',active:true,defName:'',own:0,usedNow:null,loaded:false,err:'',msg:'',whs:[]};
function gcwWhs28(){var l=(window.__WH&&window.__WH.list)||(window.__CW155L&&window.__CW155L.list)||[];return (l||[]).filter(function(w){return w&&w.active!==false})}
function gcwParse28(r){var o=r||{};if(typeof o==='string'){try{o=JSON.parse(o)}catch(e){o={}}}if(o&&!Array.isArray(o)&&o.data&&typeof o.data==='object')o=o.data;
 return {id:String(o.warehouse_id||''),name:String(o.warehouse_name||''),active:(o.active===undefined?true:o.active!==false),
  defName:String(o.shop_default||''),own:Number(o.customers_with_own||0)||0,
  usedNow:(typeof o.used_now==='number')?o.used_now:(o.used_now===true?1:(o.used_now===false?0:null))}}
function gcwName28(id){var l=(GCW28.whs&&GCW28.whs.length)?GCW28.whs:gcwWhs28();var w=(l||[]).filter(function(x){return String(x.id)===String(id)})[0];return w?String(w.name||''):''}
function gcwLabel28(){return GCW28.name||gcwName28(GCW28.id)||'مخزن المحل'}
window.__GCW28={label:gcwLabel28};
function gcwPaint28(){var sel=document.getElementById('gcw28sel');
 if(sel){if(!GCW28.whs.length)GCW28.whs=gcwWhs28();
  if(GCW28.whs.length){sel.innerHTML='<option value="">بدون إعداد (مخزن المحل الافتراضي)</option>'+GCW28.whs.map(function(w){return '<option value="'+esc(w.id)+'">'+esc(w.name)+'</option>'}).join('');sel.value=GCW28.id||'';try{sel.disabled=!(GCW28.loaded&&GCW28.whs&&GCW28.whs.length)}catch(e){}}
  if(!sel.__gcw28){sel.__gcw28=1;sel.addEventListener('change',function(){try{A.gcwsave28()}catch(e){}})}}
 var m=document.getElementById('gcw28msg');if(m)m.textContent=GCW28.err||GCW28.msg||(GCW28.loaded?'':'جاري التحميل...');
 var s=document.getElementById('gcw28sum');if(s){var a=[];
  a.push('المخزن الحالي: '+(GCW28.id?esc(gcwLabel28()):'بدون إعداد (مخزن المحل الافتراضي)'));
  if(GCW28.id&&!GCW28.active)a.push('المخزن ده مش شغال دلوقتي، اختار مخزن تاني.');
  if(GCW28.defName&&(!GCW28.id||String(GCW28.defName)!==String(gcwLabel28())))a.push('مخزن المحل الافتراضي: '+esc(GCW28.defName));
  if(GCW28.usedNow!==null)a.push('بيستخدمه دلوقتي: '+n(GCW28.usedNow)+' عميل.');
  a.push((function(){var own=Number(GCW28.own)||0;try{var t=0,seen={},c1=(window.ST&&ST.custs)||[],c2=(window.ST&&ST.cacc)||[];var _wid=function(c){return (c&&(c.warehouse_id||c.wh_id||c.default_warehouse_id||c.cust_warehouse_id))||''};c1.forEach(function(c){if(_wid(c)){t++;seen['l'+c.id]=1}});c2.forEach(function(c){if(_wid(c)&&!seen['l'+c.id])t++});if(t>own)own=t}catch(e){}return own?('فيه '+n(own)+' عميل عندهم مخزن خاص بيهم، ومخزنهم الخاص بيكسب على الإعداد العام.'):'مفيش عملاء ليهم مخزن خاص، كلهم بيتبعوا الإعداد العام.'})());
  s.innerHTML=a.join('<br>')}}
function gcwBoot28(){if(!GCW28.whs.length)api('/rest/v1/warehouses?select=id,name,active&order=name').then(function(r){GCW28.whs=(r||[]).filter(function(w){return w&&w.active!==false});GCW28.err=0;gcwPaint28()}).catch(function(e){GCW28.err=1;window.__LOADERR='قايمة المخازن مش متاحة ('+String((e&&e.message)||e||'')+')'});
 if(!GCW28.loaded){var _sq=GCW28.seq=(GCW28.seq||0)+1;rpc('cust_default_warehouse',{}).then(function(r){if(_sq!==GCW28.seq)return;var p=gcwParse28(r);GCW28.id=p.id;GCW28.name=p.name;GCW28.active=p.active;GCW28.defName=p.defName;GCW28.own=p.own;GCW28.usedNow=p.usedNow;GCW28.loaded=true;GCW28.err='';gcwPaint28()}).catch(function(e){if(_sq!==GCW28.seq)return;var t=String((e&&e.message)||e||'');GCW28.loaded=true;GCW28.err=/pgrst202|does not exist|schema cache|could not find/i.test(t)?'قراءة إعداد مخزن العميل مش متاحة على السيرفر دلوقتي، كلّم المسؤول':t;gcwPaint28()});}
 return gcwPaint28()}
A.gcwsave28=function(){var sel=document.getElementById('gcw28sel');if(!sel)return;var v=String(sel.value||'');GCW28.seq=(GCW28.seq||0)+1;
 GCW28.err='';GCW28.msg='جاري الحفظ...';gcwPaint28();
 rpc('admin_set_default_customer_warehouse',{p_id:v}).then(function(r){return rpc('cust_default_warehouse',{}).then(function(cur){var c2=gcwParse28(cur),got=String(c2.id||'');if(got!==String(v)){GCW28.msg='';GCW28.err='الحفظ مترجعش من القاعدة، جرّب تاني أو كلّم المسؤول';gcwPaint28();try{render()}catch(e){}return}var p=gcwParse28(r);GCW28.id=p.id||v;GCW28.name=p.name||gcwName28(v);GCW28.active=p.active;GCW28.msg='اتحفظ مخزن تطبيق العميل';GCW28.err='';gcwPaint28();try{render()}catch(e){}})}).catch(function(e){var t=String((e&&e.message)||e||'');var m;
  if(/bad_id/i.test(t))m='المخزن المختار غير صحيح';
  else if(/unknown_warehouse/i.test(t))m='المخزن ده مش موجود';
  else if(/not_authorized|not_allowed|permission/i.test(t))m='مش مسموح';
  else if(/pgrst202|does not exist|schema cache|could not find/i.test(t))m='الحفظ مش متاح على السيرفر دلوقتي، كلّم المسؤول';
  else m=t||'مش قادر يحفظ';
  GCW28.msg='';GCW28.err=m;gcwPaint28()})};
function gcwBox28(){return '<div class="box"><b>مخزن تطبيق العميل (لكل العملاء)</b><label class="lbl">المخزن اللي العميل بيشتري منه ويشوف مخزونه</label><select id="gcw28sel"></select><div class="mut" id="gcw28sum" style="font-size:12px;margin-top:6px;line-height:1.9"></div><div class="mut" style="font-size:12px;margin-top:6px">ده مخزن تطبيق العميل لكل العملاء. لو العميل ليه مخزن خاص في كارت العميل، مخزنه الخاص بيكسب. ولو مفيش، بيتبع المخزن ده.</div><div class="mut" id="gcw28msg" style="font-size:12px;margin-top:4px"></div></div>'}
var vc28=vCust;vCust=function(){var h=vc28();if(!can53('customers.manage'))return h;var a='<div class="page"><div class="row"><div class="box sp"';var i=h.indexOf(a);if(i<0)return h;
 setTimeout(function(){try{gcwBoot28()}catch(e){}},0);
 return h.slice(0,i+18)+gcwBox28()+h.slice(i+18)};
/* patch30: optional warehouse on returns, stock adjustment and loss (falls back when the wh function is missing) */
var WH30={names:{ret:['post_return_wh','post_return'],adj:['stock_adjust_wh','stock_adjust']},ret:''};
var ADJ30=null;
function whList30(){var l=(window.__WH&&window.__WH.list)||[];return l.filter(function(w){return w&&w.active!==false})}
function whDef30(){var l=whList30();var d=l.filter(function(w){return w.is_default||w.d})[0]||l[0];return d?String(d.id):''}
function whCur30(){return String((window.__WH&&window.__WH.id)||'')||whDef30()}
function whBox30(id,label){var l=whList30();if(!l.length)return '';var cur=String(whCur30());
 return '<label class="lbl">'+label+'</label><select id="'+id+'">'+l.map(function(w){return '<option value="'+esc(w.id)+'"'+(String(w.id)===cur?' selected':'')+'>'+esc(w.name)+'</option>'}).join('')+'</select>'}
function whVal30(id){var e=document.getElementById(id);return e?String(e.value||''):''}
function whMiss30(e){var m=String((e&&e.message)||e||'');return /pgrst202|could not find the function|does not exist|schema cache/i.test(m)}
/* the shipped cwh114 wrapper rewrites the plain names to the _wh ones; blank __WH.id for the one call so the
   plain function really is called (no p_wh) when the wh function is missing on the server */
function whPlain30(fn,body){var w=window.__WH;var old=w?w.id:null;try{if(w)w.id=''}catch(e){}
 var pr;try{pr=rpc(fn,body)}catch(e){try{if(w)w.id=old}catch(x){}throw e}
 setTimeout(function(){try{if(w)w.id=old}catch(e){}},0);return pr}
WH30.dead={};
function whCall30(kind,plain,wh,body){var nm=WH30.names[kind];if(WH30.dead[kind])return whPlain30(nm[1],plain);
 if(!wh)return rpc(nm[1],plain);
 return rpc(nm[0],body(wh)).catch(function(e){if(whMiss30(e)){WH30.dead[kind]=1;return whPlain30(nm[1],plain)}throw e})}
/* returns: warehouse row in the return form, wh-aware save when a warehouse is chosen */
var rf30=returnForm53;returnForm53=function(){var h=rf30();if(!h)return h;return h.replace('<div class="box"><label class="lbl">','<div class="box">'+whBox30('retwh30','المخزن اللي المرتجع يتسجل عليه')+'<label class="lbl">')};
var rs30=A.retsave53;A.retsave53=function(){try{WH30.ret=whVal30('retwh30')}catch(e){WH30.ret=''}return rs30.apply(this,arguments)};
/* adjustment: a small sheet instead of the two prompts, with a warehouse picker */
A.stockdialog53=function(d){if(!can53('stock.adjust'))return;var p=ST.prods.filter(function(x){return String(x.id)===String(d.id)})[0];if(!p)return;ADJ30={pid:p.id,name:p.name};render()};
A.closeadj30=function(){ADJ30=null;render()};
A.adjsave30=function(){if(window.__ADJBUSY)return;var a=ADJ30;if(!a)return;var v=Math.round(__NUMP(val('adjd30'))*1000)/1000;if(!Number.isFinite(v)||!v){toast('اكتب فرق صحيح غير صفر');return}
 window.__ADJBUSY=1;var wh=whVal30('adjwh30');var plain={p_pid:a.pid,p_delta:v,p_type:'adjustment',p_note:'تسوية مخزون'};
 whCall30('adj',plain,wh,function(w){return {p_pid:a.pid,p_delta:v,p_type:'adjustment',p_note:'تسوية مخزون',p_wh:w}}).then(function(){window.__ADJBUSY=0;ADJ30=null;toast('تمت التسوية');return loadAll()}).then(render).catch(function(e){window.__ADJBUSY=0;toast(tr((e&&e.message)||e))})};
function adjSheet30(){return '<div class="sheet" data-a="closeadj30"><div data-stop="1"><h2 style="margin-top:0">تسوية مخزون</h2><div class="mut">'+esc(ADJ30.name)+'</div>'+whBox30('adjwh30','المخزن')+'<label class="lbl">الكمية بكل وحدة (إضافة أو خصم)</label><input id="adjd30" type="hidden">'+window.__PUQ.html('adj',ADJ30.pid,{sign:true})+'<div class="mut" style="margin-top:8px">التسوية بتتسجل على المخزن المختار. لو الدالة المشغلة للمخزن مش متاحة على السيرفر، بتتسجل على المخزن الافتراضي زي الأول.</div><div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost sp" data-a="closeadj30">إلغاء</button><button class="btn am sp" data-a="adjsave30">تسجيل التسوية</button></div></div></div>'}
var rd30=render;render=function(){var out=rd30.apply(this,arguments);try{if(ADJ30&&!document.getElementById('adj30')){var app=document.querySelector('.app');if(app){var b=document.createElement('div');b.id='adj30';b.innerHTML=adjSheet30();app.appendChild(b)}}}catch(e){}return out};
/* loss: capture the picker value at save time (the sheet re-renders while saving) */
var ls30=A.losssave;A.losssave=function(){try{var e=document.getElementById('losswh30');WH30.loss=e?String(e.value||''):''}catch(x){WH30.loss=''}return ls30.apply(this,arguments)};
/* fix103: the invoice rows the app holds in memory carry no warehouse_id, so read it from the server */
function whPrefetch103(k,id){ if(!id)return Promise.resolve(null); var key=String(k||'s')+':'+String(id); var on=window.__WH103ON||(window.__WH103ON={}); if(on[key])return Promise.resolve(on[key]); var tbl=(String(k)==='b')?'buys':'sales';
 on[key]=api('/rest/v1/'+tbl+'?select=*&id=eq.'+encodeURIComponent(String(id))+'&limit=1').then(function(rows){var r1=(rows||[])[0]||{};var w1=r1.warehouse_id||r1.wh_id||r1.default_warehouse_id;if(!w1)return null;w1=String(w1);
  try{var L=(String(k)==='b')?X.buys:X.sales;((L||[]).forEach(function(x){if(String(x.id)===String(id))x.warehouse_id=w1}))}catch(e){}
  try{if(X.rt&&X.rt.sale&&String(X.rt.sale.id)===String(id))X.rt.sale.warehouse_id=w1}catch(e){}
  try{if(typeof RET53!=='undefined'&&RET53&&RET53.sourceDoc&&String(RET53.sourceDoc.id)===String(id))RET53.sourceDoc.warehouse_id=w1}catch(e){}
  try{render()}catch(e){}
  return w1;
 }).catch(function(){return null});
 return on[key]; }
window.__WHPREFETCH103=whPrefetch103;
/* fix103: the return is posted on the source invoice's warehouse, never on the screen's warehouse */
function postRet103(payload,wh){ if(!payload.request_id){try{payload.request_id=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():String(Date.now())+'-'+String(Math.floor(Math.random()*1e6))}catch(e){payload.request_id=String(Date.now())}} var body={p:payload}; if(wh)body.p_wh=String(wh);
 return api('/rest/v1/rpc/post_return_wh',{method:'POST',body:body}).catch(function(e){
  var m=String((e&&e.message)||e||'');
  if(/PGRST202|Could not find the function|schema cache|does not exist/i.test(m))return api('/rest/v1/rpc/post_return',{method:'POST',body:{p:payload}});
  throw e; }); }
window.__POSTRET103=postRet103;
/* one rpc gate: only redirect when a warehouse is actually chosen */
var rpc30=rpc;rpc=function(f,b){
 if((f==='stock_adjust'||f==='stock_adjust_wh')&&b&&Number(b.p_delta)<0){var lwh=WH30.loss||window.__WH30L||'';WH30.loss='';
  if(lwh){if(WH30.dead.dmg)return rpc30(f,b);
   var dmg={p_pid:b.p_pid,p_pcs:Math.abs(Number(b.p_delta)||0),p_note:String(b.p_note||''),p_wh:lwh};
   return rpc30('post_damage_wh',dmg).catch(function(e){if(whMiss30(e)){WH30.dead.dmg=1;return rpc30(f,b)}throw e})}}
 if(f==='post_return'&&b&&b.source_invoice_id&&!(b.p_wh)){
  var _on103=window.__WH103G||(window.__WH103G={});var _tb=Object.assign({},b),_id=String(b.source_invoice_id),_k103=String(b.kind||'')+':'+_id;
  try{var _sl=((String(b.kind||'')==='b')?X.buys:X.sales)||[];var _sd=_sl.filter(function(s){return String(s.id)===_id})[0];var _sw=_sd&&(_sd.warehouse_id||_sd.wh_id);if(_sw)_tb.p_wh=_sw}catch(e){}
  try{if(!_tb.p_wh&&X.rt&&X.rt.sale&&String(X.rt.sale.id)===_id&&X.rt.sale.warehouse_id)_tb.p_wh=X.rt.sale.warehouse_id}catch(e){}
  try{if(!_tb.p_wh&&typeof RET53!=='undefined'&&RET53&&RET53.sourceDoc&&String(RET53.sourceDoc.id)===_id&&RET53.sourceDoc.warehouse_id)_tb.p_wh=RET53.sourceDoc.warehouse_id}catch(e){}
  if(!_tb.p_wh&&!_on103[_k103]){_on103[_k103]=1;setTimeout(function(){try{delete _on103[_k103]}catch(e){}},8000);
   var _pp103;try{_pp103=whPrefetch103((String(b.kind||'')==='b')?'b':'s',_id)}catch(_e103){_pp103=Promise.resolve(null)}return Promise.resolve(_pp103).then(function(){return rpc(f,_tb)},function(){return rpc(f,_tb)})}
  b=_tb;
 }
 if(f==='post_return'&&WH30.ret){var w1=(b&&b.p_wh)||WH30.ret;WH30.ret='';var nm1=WH30.names.ret;
  if(WH30.dead.ret)return whPlain30(nm1[1],b);
  return rpc(nm1[0],{p:b,p_wh:w1}).catch(function(e){if(whMiss30(e)){WH30.dead.ret=1;return whPlain30(nm1[1],b)}throw e})}
 return rpc30(f,b)};
/* patch33: a clear button + sheet for the customer-app warehouse, and the list on every customer card */
var GCW33={open:false};
function gcwS33sum(){var a=[];
 a.push('المخزن الحالي: '+(GCW28.id?esc(gcwLabel28()):'بدون إعداد (مخزن المحل الافتراضي)'));
 if(GCW28.id&&!GCW28.active)a.push('المخزن ده مش شغال دلوقتي، اختار مخزن تاني.');
 if(GCW28.defName&&(!GCW28.id||String(GCW28.defName)!==String(gcwLabel28())))a.push('مخزن المحل الافتراضي: '+esc(GCW28.defName));
 if(GCW28.usedNow!==null)a.push('بيستخدمه دلوقتي: '+n(GCW28.usedNow)+' عميل.');
 a.push((function(){var own=Number(GCW28.own)||0;try{var t=0,seen={},c1=(window.ST&&ST.custs)||[],c2=(window.ST&&ST.cacc)||[];var _wid=function(c){return (c&&(c.warehouse_id||c.wh_id||c.default_warehouse_id||c.cust_warehouse_id))||''};c1.forEach(function(c){if(_wid(c)){t++;seen['l'+c.id]=1}});c2.forEach(function(c){if(_wid(c)&&!seen['l'+c.id])t++});if(t>own)own=t}catch(e){}return own?('فيه '+n(own)+' عميل عندهم مخزن خاص بيهم، ومخزنهم الخاص بيكسب على الإعداد العام.'):'مفيش عملاء ليهم مخزن خاص، كلهم بيتبعوا الإعداد العام.'})());
 return a.join('<br>')}
function gcwS33paint(){var sel=document.getElementById('gcwS33sel');if(!sel)return;
 if(!GCW28.whs.length)GCW28.whs=gcwWhs28();
 sel.innerHTML='<option value="">بدون إعداد (مخزن المحل الافتراضي)</option>'+(GCW28.whs||[]).map(function(w){return '<option value="'+esc(w.id)+'">'+esc(w.name)+'</option>'}).join('');
 sel.value=GCW28.id||'';try{sel.disabled=!(GCW28.loaded&&(GCW28.whs||[]).length)}catch(e){}
 if(!sel.__g33){sel.__g33=1;sel.addEventListener('change',function(){try{A.gcwsave33()}catch(e){}})}
 var m=document.getElementById('gcwS33msg');if(m)m.textContent=GCW28.err||GCW28.msg||(GCW28.loaded?'':'جاري التحميل...');
 var s=document.getElementById('gcwS33sum');if(s)s.innerHTML=GCW28.loaded?gcwS33sum():''}
A.gcwsave33=function(){var sel=document.getElementById('gcwS33sel');if(!sel)return;var v=String(sel.value||'');
 GCW28.err='';GCW28.msg='جاري الحفظ...';gcwS33paint();
 rpc('admin_set_default_customer_warehouse',{p_id:v}).then(function(r){var p=gcwParse28(r);
  GCW28.id=p.id||v;GCW28.name=p.name||gcwName28(v);GCW28.active=p.active;GCW28.defName=p.defName||GCW28.defName;GCW28.own=p.own;GCW28.usedNow=p.usedNow;
  GCW28.msg='اتحفظ مخزن تطبيق العميل';GCW28.err='';gcwS33paint();try{gcwPaint28()}catch(e){};try{render()}catch(e){}
 }).catch(function(e){var t=String((e&&e.message)||e||'');var m;
  if(/bad_id/i.test(t))m='المخزن المختار غير صحيح';
  else if(/unknown_warehouse/i.test(t))m='المخزن ده مش موجود';
  else if(/pgrst202|could not find the function|does not exist|schema cache/i.test(t))m='حفظ الإعداد مش متاح على السيرفر دلوقتي، كلّم المسؤول';
  else if(/not allowed|not_authorized/i.test(t))m='مش مسموح';
  else m=t;
  GCW28.msg='';GCW28.err=m;gcwS33paint()})};
window.__GCWREFRESH=function(){try{GCW28.loaded=false;gcwBoot28()}catch(e){}};
A.gcwopen33=function(){GCW33.open=true;try{gcwBoot28()}catch(e){}render()};
A.closegcw33=function(){GCW33.open=false;render()};
var rd33=render;render=function(){var out=rd33.apply(this,arguments);
 try{if(GCW33.open&&!document.getElementById('gcw33sheet')){var app=document.querySelector('.app');
  if(app){var b=document.createElement('div');b.id='gcw33sheet';
   b.innerHTML='<div class="sheet" data-a="closegcw33"><div data-stop="1"><h2 style="margin-top:0">مخزن تطبيق العميل</h2>'+
    '<div class="mut" style="margin-bottom:6px">المخزن اللي العميل بيشتري منه ويشوف مخزونه. الاختيار ده لكل العملاء، ومخزن العميل الخاص في كارته بيكسب عليه.</div>'+
    '<label class="lbl">المخزن</label><select id="gcwS33sel"></select>'+
    '<div class="mut" id="gcwS33sum" style="font-size:12px;margin-top:6px;line-height:1.9"></div>'+
    '<div class="mut" id="gcwS33msg" style="font-size:12px;margin-top:4px"></div>'+
    '<div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost sp" data-a="closegcw33">إغلاق</button></div></div></div>';
   app.appendChild(b);gcwS33paint()}}}catch(e){}
 return out};
var gp33=gcwPaint28;gcwPaint28=function(){var r=gp33.apply(this,arguments);try{gcwS33paint()}catch(e){}return r};
function gcwBtn33(h){if(!h)return h;var b='<button class="btn am" data-a="gcwopen33" style="margin:0 0 10px">مخزن تطبيق العميل</button>';var i=h.indexOf('<div class="page">');if(i<0)return h;return h.slice(0,i+18)+b+h.slice(i+18)}
var vctl33=typeof vCtl==='function'?vCtl:null;
if(vctl33){vCtl=function(){return gcwBtn33(vctl33.apply(this,arguments))}}
var vc33b=vCust;vCust=function(){return gcwBtn33(vc33b.apply(this,arguments))};

/* ===== patch169 ===== */
/* patch169: delete guard, budget actions, slot + banner write checks, print formats, list refresh */
(function(){
 try{
  function E169(m){try{ST.err=m;render()}catch(e){}}
  function reloadBans169(){return api('/rest/v1/banners?select=*&order=sort,id').then(function(r){ST.banners=r||[];return ST.banners})}
  /* 1) حذف الصنف: ممنوع لو عليه حركة أو رصيد في أي مخزن */
  A.xdelprod=function(d){
   var p=(ST.prods||[]).filter(function(x){return String(x.id)===String(d.id)})[0];
   if(!p||ST.busy)return;
   ST.busy=true;ST.err='';render();
   var idq=encodeURIComponent(String(p.id));
   Promise.all([
    api('/rest/v1/stock_moves?product_id=eq.'+idq+'&select=id&limit=1'),
    api('/rest/v1/product_stock?product_id=eq.'+idq+'&select=qty&limit=50')
   ]).then(function(r){
    var mv=(r&&r[0])||[],stk=((r&&r[1])||[]).filter(function(x){return Number(x.qty||0)!==0});
    ST.busy=false;
    if(mv.length||stk.length||Number(p.stock||0)!==0){E169('الصنف عليه حركات ومينفعش يتمسح، وقّفه بدل ما تمسحه');return}
    var typed=null;try{typed=prompt('للتأكيد اكتب اسم الصنف زي ما هو مكتوب:\n'+p.name)}catch(e){typed=null}
    if(typed===null)return;
    if(String(typed).trim()!==String(p.name).trim()){E169('الاسم مش مطابق، فممسحناش الصنف');return}
    ST.busy=true;render();
    api('/rest/v1/products?id=eq.'+idq,{method:'DELETE',prefer:'return=representation'}).then(function(rows){
     if(rows&&rows.length){ST.busy=false;ST.prods=(ST.prods||[]).filter(function(x){return String(x.id)!==String(p.id)});ST.err='';render();toast('تم حذف الصنف');return}
     return api('/rest/v1/products?id=eq.'+idq+'&select=id').then(function(chk){
      if(chk&&chk.length)throw new Error('delete_refused');
     }).then(function(){
      ST.busy=false;ST.prods=(ST.prods||[]).filter(function(x){return String(x.id)!==String(p.id)});ST.err='';render();toast('تم حذف الصنف');
     });
    }).catch(function(e){
     ST.busy=false;var m=String((e&&e.message)||e);
     if(/delete_refused/.test(m)){E169('القاعدة رفضت حذف الصنف — الصنف لسه موجود. محتاج صلاحية الحذف على السيرفر.');return}
     E169(/23503|foreign key|violates/i.test(m)?'الصنف عليه حركات ومينفعش يتمسح، وقّفه بدل ما تمسحه':'تعذّر حذف الصنف، جرّب تاني')
    })
   }).catch(function(){ST.busy=false;E169('مقدرتش أتأكد إن الصنف ملهوش حركات، فممسحناهش. جرّب تاني')});
  };
  /* 4) احسب اللحظة دي — بنمسك الكليك في الكابتشر عشان الهاندلر القديم ميشتغلش */
  document.addEventListener('click',function(e){
   var t=(e.target&&e.target.closest)?e.target.closest('[data-a="bgset"],[data-a="bgreset"]'):null;
   if(!t)return;
   e.preventDefault();e.stopPropagation();
   var act=t.getAttribute('data-a');
   try{
    if(act==='bgreset'){X.bgt=null;ST.err='';render();return}
    var el=document.getElementById('bg_t'),v=el?String(el.value||'').trim():'';
    if(!v){E169('اختار التاريخ والوقت الأول');return}
    var dt=new Date(v);
    if(isNaN(dt.getTime())){E169('الوقت مش مظبوط، جرّب تاني');return}
    X.bgt=dt.toISOString();ST.err='';render();
   }catch(err){E169('تعذّر حساب اللحظة: '+String((err&&err.message)||err))}
  },true);
  /* 6) مواعيد التوصيل: نتأكد إن الصف اتكتب فعلًا */
  A.xslotadd=function(){
   var lbl=val('sl_lbl'),cap=parseInt(val('sl_cap'))||20;
   if(!lbl){E169('اكتب المعاد');return}
   ST.busy=true;ST.err='';render();
   var SV=window.__SLSAVE;
   Promise.resolve(typeof SV==='function'?SV({p_id:null,p_label:lbl,p_capacity:cap,p_active:true,p_sort:(ST.slots||[]).length+1}):null)
    .then(function(){return api('/rest/v1/delivery_slots?select=*&order=sort,id')})
    .then(function(rows){
     ST.slots=rows||[];ST.busy=false;
     var ok=(rows||[]).filter(function(x){return String(x.label||'').trim()===String(lbl).trim()}).length>0;
     if(!ok){E169('المعاد متسجلش في القاعدة. جرّب تاني أو كلّم المسؤول.');return}
     render();toast('تمت الإضافة')
    }).catch(function(e){ST.busy=false;E169('تعذّر إضافة المعاد: '+String((e&&e.message)||e))});
  };
  /* 7) تنسيقات الطباعة: نقرا الاختيار الصح ونتأكد إنه اتكتب */
  A.pcsave68=function(d){
   if(ST.role!=='admin'||PC68.busy[d.id])return;
   var el=document.querySelector('[data-pc68="'+String(d.id)+'"]');
   var pend=PC68.edits[d.id];
   var v=(pend&&pend!=='mixed')?pend:(el?el.value:'');
   if(!v||v==='mixed'){toast('اختار مقاس الورق الأول');return}
   var f={};Object.keys(PRINT_KEYS).forEach(function(k){f[k]=v});
   PC68.edits[d.id]=v;PC68.busy[d.id]=true;render();
   rpc('admin_set_user_print_preferences',{p_uid:d.id,p_formats:f}).then(function(){
    return rpc('admin_print_preferences68').then(function(fm){
     var got=(fm&&fm[d.id])||{},same=true;
     Object.keys(PRINT_KEYS).forEach(function(k){if(got[k]!==v)same=false});
     PC68.busy[d.id]=false;
     if(!same){PC68.edits[d.id]=v;E169('الحفظ مترجعش من القاعدة. جرّب تاني أو كلّم المسؤول.');return}
     PC68.formats[d.id]=f;if(ST.prof&&ST.prof.id===d.id)PRINT.mine=f;delete PC68.edits[d.id];render();toast('تم حفظ إعدادات طباعة المستخدم')
    }).catch(function(e){
     PC68.busy[d.id]=false;PC68.edits[d.id]=v;window.__LOADERR='مش قادر أتأكد إن إعدادات الطباعة اتحفظت ('+String((e&&e.message)||e||'')+')';E169('مش قادر أتأكد من الحفظ — الإعداد لم يتأكد، جرّب تاني أو كلّم المسؤول.');render()
    })
   }).catch(function(){PC68.busy[d.id]=false;E169('تعذر الحفظ. الإعداد القديم لم يتغير.')});
  };
  /* 8) البانرات بعد الحفظ */
  A.saveban=function(){
   var b=ST.ebn;if(!b)return;
   var act=document.getElementById('b_act');
   var v={title:val('b_title'),sub:val('b_sub'),image_url:val('b_img'),color:val('b_color')||'#1e2380',link_cat:val('b_cat'),link_url:val('b_url'),sort:parseInt(val('b_sort'))||0,active:!!(act&&act.checked)};
   if(!v.title){E169('اكتب عنوان');return}
   ST.busy=true;ST.err='';render();
   var req=b.id?api('/rest/v1/banners?id=eq.'+encodeURIComponent(String(b.id)),{method:'PATCH',body:v}):api('/rest/v1/banners',{method:'POST',body:v});
   req.then(reloadBans169).then(function(rows){
    ST.busy=false;
    var ok=(rows||[]).filter(function(x){return String(x.title||'').trim()===String(v.title).trim()}).length>0;
    if(!ok){E169('البانر متحفظش في القاعدة. جرّب تاني.');return}
    ST.ebn=null;render();toast('تم الحفظ')
   }).catch(function(e){ST.busy=false;E169('تعذّر حفظ البانر: '+String((e&&e.message)||e))});
  };
  /* 8) تحديث القوائم بعد الجلسة */
  window.__refresh169=function(){
   try{if(window.__RF169){window.T253&&window.T253('refresh169:once');return Promise.resolve()}}catch(e){}
   try{window.__RF169=1;window.T253&&window.T253('render:src:refresh169')}catch(e){}
   try{var W=window.__WH;if(W&&typeof W.load==='function'&&!(W.list&&W.list.length)){W.loaded=false;W.load()}}catch(e){}
   try{var U=window.__UN;if(U&&typeof U.load==='function'&&!(U.list&&U.list.length)){U.err='';U.loaded=false;U.load()}}catch(e){}
   try{return loadExt().catch(function(){})}catch(e){return Promise.resolve()}
  };
  var _r169=render;
  render=function(){
   var out=_r169.apply(null,arguments);
   try{
    if(ST&&ST.sess&&ST.role){
     if(!window.__sess169){window.__sess169=1;setTimeout(function(){try{window.__refresh169()}catch(e){}},400)}
    }else{window.__sess169=0}
   }catch(e){}
   return out;
  };
  setTimeout(function(){try{window.__MK.loadAll=loadAll;window.__MK.loadExt=loadExt;window.__MK.refresh169=window.__refresh169}catch(e){}},0);
 }catch(e){}
})();

/* ===== patch170 ===== */
/* patch170: reports stop serving stale numbers after a save */
(function(){
 try{
  function clear80(){try{if(window.AG80){window.AG80.stale=window.AG80.stale||{};var _k=Object.keys(window.AG80.data||{});for(var _i=0;_i<_k.length;_i++)window.AG80.stale[_k[_i]]=1;window.AG80.errors={}}}catch(e){}}
  var _done169=done;
  done=function(){
   clear80();
   return _done169.apply(null,arguments);
  };
  setInterval(clear80,60000);
  window.__CLEAR80=clear80;
 }catch(e){}
})();

/* fix73-18: تحويل طلب معتمد لفاتورة بيع على مخزن الطلب نفسه (uuid زي ما هو) */
A.xordinv18=function(d){
 var id=String((d&&d.id)||''); if(!id)return;
 var o=((window.ST&&ST.orders)||[]).filter(function(x){return String(x.id)===id})[0];
 if(!o)return toast('الطلب مش موجود');
 if(!(o.items||[]).length)return toast('الطلب مفيهوش أصناف');
 var btn=document.querySelector('[data-a="xordinv18"][data-id="'+id+'"]');
 if(btn){if(btn.__b18)return;btn.__b18=1;btn.disabled=true;btn.style.opacity='';btn.textContent='جاري التحويل...'}
 function msg(m,canRetry){if(btn){btn.__b18=0;btn.disabled=!canRetry;btn.style.opacity=canRetry?'':'0.7';btn.textContent=m}try{toast(m)}catch(e){}}
 function back(m){if(btn){btn.__b18=0;btn.disabled=false;btn.style.opacity='';btn.textContent='تحويل لفاتورة'}if(m)try{toast(m)}catch(e){}}
 function noLedger(){msg('العميل مالوش حساب في الدفتر — اربطه من العملاء الأول',false)}
 function noWh(){msg('الطلب ملوش مخزن — حدد فرع الطلب الأول',false)}
 function short(){msg('رصيد مخزن الطلب مش كفاية — انقل رصيد أو غيّر الفرع',true)}
 function num(v){var t=String(v==null?'':v).trim();return /^\d+$/.test(t)?Number(t):null}
 var cid=String(o.customer_id==null?'':o.customer_id);
 var oid=num(id);
 var whRaw=(o.warehouse_id!=null&&String(o.warehouse_id)!=='')?String(o.warehouse_id):((o.wh_id!=null&&String(o.wh_id)!=='')?String(o.wh_id):'');
 function ledgerOf(){
  if(!cid)return '';
  var c=((window.ST&&ST.cacc)||[]).filter(function(x){return String(x.id)===cid||String(x.ledger_id)===cid||String(x.user_id||'')===cid})[0];
  var n=num(c&&c.ledger_id);if(n!=null)return n;
  n=num(c&&c.id);if(n!=null)return n;
  n=num(cid);if(n!=null)return n;
  return null;
 }
 var items=(o.items||[]).map(function(l){return {pid:l.pid,u:(l.u==='c'?'c':'p'),q:Number(l.q)||0,price:Number(l.price)||0}});
 function post(led){
  var pl={customer_id:(led==null?'':led),items:items.map(pcsFix),disc:(Number(o.discount)||0),pay:(o.pay||'cash'),paid:0,note:'طلب #'+id};
  if(oid!=null)pl.order_id=oid;
  var dup=(oid!=null)?api('/rest/v1/sales?select=id,no&order_id=eq.'+oid+'&limit=1')
                     :api('/rest/v1/sales?select=id,no&note=eq.'+encodeURIComponent('طلب #'+id)+'&limit=1');
  return dup.then(function(rows){
   if(rows&&rows.length)return back('الطلب ده اتحوّل لفاتورة قبل كده'+(rows[0].no?' رقم '+rows[0].no:''));
   return api('/rest/v1/rpc/post_sale_v3',{method:'POST',body:{p:pl,p_wh:whRaw}}).catch(function(e){
    var m=String((e&&e.message)||e||'');
    if(/insufficient_warehouse_stock/i.test(m))return {__short:1};
    if(/PGRST202|Could not find the function|schema cache/i.test(m))return {__nov3:1};
    throw e;
   }).then(function(r){
    if(r&&r.__short)return short();
    if(r&&r.__nov3)return msg('إنشاء الفاتورة محتاج تحديث السيرفر — كلّم المسؤول',true);
    if(!r||!r.no)return back('الفاتورة ماتحفظتش على السيرفر، جرّب تاني');
    var no=String(r.no);
    var bad=[];
    var fixWh=(whRaw?api('/rest/v1/sales?select=id,warehouse_id&no=eq.'+encodeURIComponent(no)).then(function(rs){var s1=(rs||[])[0];if(s1&&String(s1.warehouse_id||'')!==String(whRaw))return api('/rest/v1/sales?id=eq.'+s1.id,{method:'PATCH',body:{warehouse_id:whRaw}})}).catch(function(){bad.push('المخزن')}):Promise.resolve());
    var link=fixWh.then(function(){return (oid==null)?null:api('/rest/v1/sales?select=id,order_id&no=eq.'+encodeURIComponent(no)).then(function(rs){
     var s0=(rs||[])[0];
     if(!s0||s0.order_id!=null)return;
     return api('/rest/v1/sales?id=eq.'+encodeURIComponent(s0.id),{method:'PATCH',body:{order_id:oid}}).catch(function(){bad.push('ربط الطلب')});
    }).catch(function(){bad.push('ربط الطلب')})});
    return link.then(function(){
     return api('/rest/v1/orders?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{invoice_no:no}}).catch(function(){bad.push('رقم الفاتورة على الطلب')});
    }).then(function(){
     back();
     try{
      if(bad.length)toast('الفاتورة اتعملت رقم '+no+' بس ناقصة: '+bad.join('، ')+' — راجع الفاتورة والطلب');
      else toast('اتعملت فاتورة بيع رقم '+no);
     }catch(e){}
     return (typeof loadAll==='function')?loadAll().catch(function(){}):null;
    });
   });
  }).catch(function(e){back(String((e&&e.message)||e||'')||'مش قادر يحوّل الطلب')});
 }
 var led=ledgerOf();
 if(led===null)return noLedger();
 if(!whRaw)return noWh();
 post(led);
};
/* fix76: فاتورة الطلب بتترسم على سطح مرئي جوه الصفحة قبل الطباعة، مش iframe مخفي. */
function printVisible76(html){
 return new Promise(function(resolve,reject){
  if(PRINT65.busy)return reject(Error('print_busy'));
  PRINT65.busy=true;
  var f=document.createElement('iframe');
  f.title='طباعة الفاتورة';
  f.style.cssText='position:fixed;top:0;left:0;width:100%;height:100%;border:0;background:#fff;z-index:100020';
  var d=new DOMParser().parseFromString(html,'text/html');
  d.querySelectorAll('script').forEach(function(x){x.remove()});
  var done=false,timer;
  function clean(){if(done)return;done=true;clearTimeout(timer);PRINT65.busy=false;try{f.remove()}catch(e){}}
  f.onload=function(){
   var w=f.contentWindow,doc=f.contentDocument;
   Promise.all([doc.fonts?doc.fonts.ready:Promise.resolve(),Promise.all(Array.from(doc.images).map(function(im){if(im.complete)return Promise.resolve();return new Promise(function(ok){im.onload=im.onerror=ok;setTimeout(ok,3000)})}))]).then(function(){
    if(done)return;
    w.addEventListener('afterprint',function(){setTimeout(clean,900)},{once:true});
    try{w.focus();w.print();resolve();timer=setTimeout(clean,20000)}
    catch(e){clean();reject(e)}
   }).catch(function(e){clean();reject(e)});
  };
  f.srcdoc='<!doctype html>'+d.documentElement.outerHTML;
  document.body.appendChild(f);
 });
}
var fpPrint76=framePrint65;
framePrint65=function(html){if(/فاتورة طلب/.test(String(html||'')))return printVisible76(html);return fpPrint76.apply(this,arguments)};
var odinv76=A.odinv;
A.odinv=function(d){
 var o=null;try{o=ordById(d&&d.id)}catch(e){o=null}
 if(!o){try{toast('الطلب مش موجود — اضغط تحديث وجرّب تاني')}catch(e){};return}
 var html='';try{html=ordInvHtml(o)}catch(e){html=''}
 if(!html||String(html).length<200){try{toast('تعذر تجهيز فاتورة الطلب للطباعة')}catch(e){};return}
 var go=function(){return inlinePrint69(function(){return html})};
 var p=(X.set&&X.set.name!==undefined)?go():api('/rest/v1/settings?select=*&id=eq.1').then(function(r){X.set=r&&r[0]||{};return go()}).catch(function(){X.set={};return go()});
 return Promise.resolve(p).catch(function(){try{toast('تعذر تجهيز الطباعة، جرّب تاني')}catch(e){}});
};

/* fix77: 1) تعيين المندوب بيقول السبب على كل مسار  2) ربط حساب الدفتر من كارت العميل  3) مسح البحث يرجّع القائمة  4) التحصيل اللي مش في العهدة مايتحسبش على مندوب */
(function(){
 try{
  if(window.__FIX77)return; window.__FIX77=1;
  var _A77=(window.__MK_A||(typeof A!=='undefined'?A:null)||{});
  function RS(){try{if(typeof render==='function')render();else if(window.render)window.render()}catch(e){}}
  function REL(){try{if(typeof loadAll==='function'){loadAll().then(function(){RS()}).catch(function(){})}}catch(e){}}
  function AP(p,o){try{return (typeof api==='function'?api:window.api)(p,o)}catch(e){return Promise.reject(e)}}
  function RP(f,b){try{return (typeof rpc==='function'?rpc:window.rpc)(f,b)}catch(e){return Promise.reject(e)}}
  function TR(m){try{return (typeof tr==='function')?tr(m):''}catch(e){return ''}}
  function TO(m,ms){try{var d=document.createElement('div');d.className='toast';d.textContent=m;d.style.cssText='position:fixed;bottom:92px;left:50%;transform:translateX(-50%);z-index:100060;background:#0a0c26;color:#fff;padding:12px 16px;border-radius:12px;font:14px Tahoma;max-width:88vw;text-align:center;line-height:1.7;box-shadow:0 6px 24px rgba(0,0,0,.35)';document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},ms||2600)}catch(e){}}
  function ERR(m){TO(m,7000)}

  /* ---------- 1) تعيين المندوب ---------- */
  window.__ASG77=function(id,rep,changing){
   var o=null,rp=null;
   try{o=(ST.orders||[]).filter(function(x){return String(x.id)===String(id)})[0]}catch(e){}
   try{rp=(ST.reps||[]).filter(function(x){return String(x.id)===String(rep)})[0]}catch(e){}
   if(changing&&o&&String(o.rep_id||'')===String(rep)){TO('الطلب مع المندوب ده بالفعل');return Promise.resolve()}
   var prev=o?{status:o.status,rep_id:o.rep_id,rep:o.rep}:null,msgs=[];
   function note(e){var m=String((e&&e.message)||e||'');if(m)msgs.push(m);return m}
   function revert(){if(o&&prev){o.status=prev.status;o.rep_id=prev.rep_id;o.rep=prev.rep}}
   function bad(m){revert();try{ST.err=m}catch(e){}RS();ERR(m);REL()}
   function good(){try{ST.err=''}catch(e){}RS();TO(changing?'تم تغيير المندوب':'تم التعيين');REL()}
   if(o){o.status='assigned';o.rep_id=rep;if(rp)o.rep=rp.name}
   RS();TO('بنسجّل التعيين…',1800);
   function verify(){
    return AP('/rest/v1/orders?select=id,status,rep_id&id=eq.'+encodeURIComponent(id)).then(function(rows){
     var r0=(rows||[])[0];
     if(!r0)throw {message:'not_found'};
     if(String(r0.status)!=='assigned'||String(r0.rep_id||'')!==String(rep))throw {message:'not_applied'};
     return true;
    });
   }
   var work=AP('/rest/v1/orders?id=eq.'+encodeURIComponent(id),{method:'PATCH',body:{status:'assigned',rep_id:rep},prefer:'return=representation'}).then(function(){
    return verify().catch(function(){throw {message:'not_applied'}});
   }).catch(function(e){
    note(e);
    var q={p_id:id,p_status:'assigned',p_rep:rep};
    return RP('rep_set_status',q).catch(function(e2){note(e2);return RP('admin_set_order',q).catch(function(e3){note(e3);throw e3})}).then(function(){return verify()});
   });
   var guard=new Promise(function(ok,no){setTimeout(function(){no({message:'__timeout'})},15000)});
   return Promise.race([work,guard]).then(good).catch(function(e){
    var m=note(e),all=msgs.join(' | '),sn='';
    (function(){var parts=String(all||'').split('|');for(var i=0;i<parts.length;i++){var mm=/stock would go negative\s*:?\s*(.+)$/i.exec(parts[i]);if(mm){var v=String(mm[1]).replace(/["'«»]/g,'').trim();if(v){sn=v;break}}}})();
    if(sn){bad('المخزون مش كافي في «'+sn+'» — قلّل الكمية أو انقل رصيد للمخزن');return}
    if(/__timeout/.test(m)||/__timeout/.test(all)){bad('السيرفر مش بيرد — جرّب تاني بعد شوية');return}
    if(/not_applied/.test(m)||/not_applied/.test(all)){bad('السيرفر مقبلش حفظ التعيين — جرّب تحديث الصفحة');return}
    if(/not_found/.test(m)){bad('الطلب مش موجود — حدّث الصفحة');return}
    var t=TR(all||m);
    if(!t||t.indexOf('حصل خطأ')===0)t='مش قادر أحفظ التعيين — جرّب تاني، ولو استمر كلّم الإدارة';
    bad(t);
   });
  };

  /* ---------- 2) ربط حساب الدفتر ---------- */
  function esc77(v){try{return (typeof esc==='function')?esc(v):String(v==null?'':v)}catch(e){return String(v==null?'':v)}}
  function num77(v){try{return (typeof n==='function')?n(v):String(v)}catch(e){return String(v)}}
  function digits77(v){return String(v==null?'':v).replace(/[^0-9]/g,'')}
  function ledbox77(html){var b=document.getElementById('linkled77box');if(b)b.innerHTML=html}
  _A77.linkled77=function(){
   var e=(window.ST&&ST.ecu)||{},pid=e.pid;
   if(!pid){ledbox77('<div class="err" style="margin-top:8px">افتح الكارت تاني وجرّب.</div>');return}
   ledbox77('<div class="mut" style="margin-top:8px">بدور على حساب في الدفتر بنفس الموبايل…</div>');
   var ph=digits77(e.phone),tail=ph.length>=9?ph.slice(-9):'';
   AP('/rest/v1/customers?select=id,name,phone,email&order=name&limit=1000').then(function(rows){
    rows=rows||[];
    var ex=rows.filter(function(c){return ph&&digits77(c.phone)===ph});
    var near=rows.filter(function(c){var d=digits77(c.phone);return tail&&d&&d.slice(-9)===tail&&ex.indexOf(c)<0});
    var nm=String(e.name||'').trim();
    var byn=nm?rows.filter(function(c){var cn=String(c.name||'');return cn&&(cn.indexOf(nm)>=0||nm.indexOf(cn)>=0)&&ex.indexOf(c)<0&&near.indexOf(c)<0}).slice(0,3):[];
    var cand=ex.concat(near).concat(byn).slice(0,6);
    if(!cand.length){ledbox77('<div class="err" style="margin-top:8px">مفيش حساب في الدفتر بالموبايل ده. أضف العميل من «+ عميل» الأول، وبعدها اربطه من هنا.</div>');return}
    ledbox77('<div class="mut" style="margin-top:8px">اختار حساب الدفتر اللي يتربط بالعميل ده:</div>'+cand.map(function(c){
     var bal=null;try{var f=(ST.custs||[]).filter(function(x){return String(x.id)===String(c.id)})[0];if(f&&f.balance!=null)bal=f.balance}catch(x){}
     return '<button class="btn ghost" style="margin-top:6px;text-align:right" data-a="pickled77" data-id="'+esc77(String(c.id))+'">'+esc77(c.name||'بدون اسم')+' • '+esc77(c.phone||'')+(bal!=null?' • '+num77(bal)+' ج':'')+'</button>';
    }).join(''));
   }).catch(function(){ledbox77('<div class="err" style="margin-top:8px">مش قادر أجيب حسابات الدفتر — جرّب تاني.</div>')});
  };
  _A77.pickled77=function(d){
   var e=(window.ST&&ST.ecu)||{},pid=e.pid,cid=(d&&d.id)?String(d.id):'';
   if(!pid||!cid)return;
   ledbox77('<div class="mut" style="margin-top:8px">بتربط…</div>');
   function bad(m){ledbox77('<div class="err" style="margin-top:8px">'+m+'</div>')}
   var url='/rest/v1/customer_profiles?id=eq.'+encodeURIComponent(pid);
   AP(url,{method:'PATCH',body:{ledger_id:Number(cid)},prefer:'return=representation'}).then(function(rows){
    if(!rows||!rows.length)throw {message:'not_applied'};
    if(String(rows[0].ledger_id||'')!==String(cid))throw {message:'not_applied'};
    return true;
   }).catch(function(e1){
    if(/not_applied/.test(String((e1&&e1.message)||'')))throw e1;
    return AP(url,{method:'PATCH',body:{ledger_id:Number(cid)}}).then(function(){return true});
   }).then(function(){
    var led={};try{led=(ST.custs||[]).filter(function(x){return String(x.id)===String(cid)})[0]||{}}catch(x){}
    try{ST.ecu={pid:pid,lid:Number(cid),name:e.name||led.name||'',phone:e.phone||led.phone||'',addr:e.addr||led.addr||'',email:e.email||'',credit_limit:led.credit_limit,credit_allowed:led.credit_allowed,blocked:led.blocked,notes:led.notes||''}}catch(x){}
    TO('اتربط بحساب الدفتر');
    RS();REL();
    setTimeout(function(){try{var b=document.getElementById('linkled77box');if(b)b.innerHTML='<div class="mut" style="margin-top:8px">العميل ده بقى مربوط بحساب الدفتر. كشف الحساب ظاهر على الكارت.</div>'}catch(x){}},200);
   }).catch(function(e2){
    var m=String((e2&&e2.message)||e2||'');
    if(/permission|not allowed|42501|row-level|401|403/i.test(m))bad('السيرفر مش بيسمح بالربط من هنا — كلّم الإدارة تربطه.');
    else if(/not_applied/.test(m))bad('الربط ماحصلش — حدّث الصفحة وجرّب تاني.');
    else bad('مش قادر أربط دلوقتي — جرّب تاني.');
   });
  };

  /* ---------- 3) مسح البحث يرجّع القائمة ---------- */
  function cuqFix77(){
   try{
    var el=document.getElementById('cuq');
    if(!el)return;
    if(String(el.value||'').trim()!=='')return;
    if(String(ST.cuq||'')==='')return;
    ST.cuq='';
    RS();
    var n2=document.getElementById('cuq');
    if(n2){try{n2.focus({preventScroll:true});n2.setSelectionRange(0,0)}catch(e){}}
   }catch(e){}
  }
  window.addEventListener('input',function(ev){
   var el=ev.target;
   if(!el||el.id!=='cuq')return;
   if(String(el.value||'').trim()!=='')return;
   setTimeout(cuqFix77,0);setTimeout(cuqFix77,140);setTimeout(cuqFix77,420);
  },true);
  document.addEventListener('keyup',function(ev){if(ev.target&&ev.target.id==='cuq'){setTimeout(cuqFix77,0);setTimeout(cuqFix77,140)}},true);
  window.addEventListener('search',function(ev){if(ev.target&&ev.target.id==='cuq'){setTimeout(cuqFix77,0);setTimeout(cuqFix77,140)}},true);
 }catch(e){}
})();


/* fix78: كارت عميل الدفتر يربط حساب التطبيق — نفس الموبايل مايبقاش طريق مسدود */
(function(){
 try{
  if(window.__FIX78)return; window.__FIX78=1;
  var _A=(window.__MK_A||(typeof A!=='undefined'?A:null)||{});
  function RS(){try{if(typeof render==='function')render();else if(window.render)window.render()}catch(e){}}
  function REL(){try{if(typeof loadAll==='function'){loadAll().then(function(){RS()}).catch(function(){})}}catch(e){}}
  function AP(p,o){try{return (typeof api==='function'?api:window.api)(p,o)}catch(e){return Promise.reject(e)}}
  function TO(m,ms){try{var d=document.createElement('div');d.className='toast';d.textContent=m;d.style.cssText='position:fixed;bottom:92px;left:50%;transform:translateX(-50%);z-index:100060;background:#0a0c26;color:#fff;padding:12px 16px;border-radius:12px;font:14px Tahoma;max-width:88vw;text-align:center;line-height:1.7;box-shadow:0 6px 24px rgba(0,0,0,.35)';document.body.appendChild(d);setTimeout(function(){try{d.remove()}catch(e){}},ms||2600)}catch(e){}}
  function E(v){try{return (typeof esc==='function')?esc(v):String(v==null?'':v)}catch(e){return String(v==null?'':v)}}
  function D(v){return String(v==null?'':v).replace(/[^0-9]/g,'')}
  function box(html){var b=document.getElementById('linkled77box');if(b)b.innerHTML=html}
  function unlinked(){try{return (window.ST&&ST.cacc||[]).filter(function(c){return c&&!c.ledger_id})}catch(e){return []}}
  function cands(list,e){
   var ph=D(e&&e.phone),tail=ph.length>=9?ph.slice(-9):'',nm=String((e&&e.name)||'').trim();
   var ex=list.filter(function(c){return ph&&D(c.phone)===ph});
   var near=list.filter(function(c){var d=D(c.phone);return tail&&d&&d.slice(-9)===tail&&ex.indexOf(c)<0});
   var byn=nm?list.filter(function(c){var cn=String(c.name||'');return cn&&(cn.indexOf(nm)>=0||nm.indexOf(cn)>=0)&&ex.indexOf(c)<0&&near.indexOf(c)<0}).slice(0,3):[];
   return {ex:ex,all:ex.concat(near).concat(byn)};
  }
  function doLink(pid,lid,okText){
   var url='/rest/v1/customer_profiles?id=eq.'+encodeURIComponent(pid);
   var body={ledger_id:Number(lid)};
   return AP(url,{method:'PATCH',body:body,prefer:'return=representation'}).then(function(rows){
    if(!rows||!rows.length)throw {message:'not_applied'};
    if(String(rows[0].ledger_id||'')!==String(lid))throw {message:'not_applied'};
    return true;
   }).catch(function(e1){
    if(/not_applied/.test(String((e1&&e1.message)||'')))throw e1;
    return AP(url,{method:'PATCH',body:body}).then(function(){return true});
   }).then(function(){
    try{var a=ST.cacc||[];a.forEach(function(c){if(String(c.id)===String(pid))c.ledger_id=Number(lid)})}catch(e){}
    TO(okText);RS();REL();
   }).catch(function(e2){
    var m=String((e2&&e2.message)||e2||'');
    if(/permission|not allowed|42501|row-level|401|403/i.test(m))box('<div class="err" style="margin-top:8px">السيرفر مش بيسمح بالربط من هنا — كلّم الإدارة تربطه.</div>');
    else if(/not_applied/.test(m))box('<div class="err" style="margin-top:8px">الربط ماحصلش — حدّث الصفحة وجرّب تاني.</div>');
    else box('<div class="err" style="margin-top:8px">مش قادر أربط دلوقتي — جرّب تاني.</div>');
   });
  }
  _A.linkapp78=function(){
   var e=(window.ST&&ST.ecu)||{},lid=e.lid;
   if(!lid){box('<div class="err" style="margin-top:8px">افتح الكارت تاني وجرّب.</div>');return}
   var list=unlinked();
   if(!list.length){box('<div class="err" style="margin-top:8px">مفيش حساب في التطبيق لسه متربط.</div>');return}
   var c=cands(list,e),use=c.all.length?c.all:list.slice(0,6);
   var head=c.all.length?'<div class="mut" style="margin-top:8px">اختار حساب التطبيق اللي يتربط بالعميل ده:</div>':'<div class="mut" style="margin-top:8px">مفيش مطابقة بالموبايل — دي حسابات التطبيق اللي لسه مش مربوطة:</div>';
   box(head+use.map(function(p){
    return '<button class="btn ghost" style="margin-top:6px;text-align:right" data-a="pickapp78" data-id="'+E(String(p.id))+'">'+E(p.name||'بدون اسم')+' • '+E(p.phone||'')+'</button>';
   }).join(''));
  };
  _A.pickapp78=function(d){
   var e=(window.ST&&ST.ecu)||{},lid=e.lid,pid=(d&&d.id)?String(d.id):'';
   if(!lid||!pid)return;
   box('<div class="mut" style="margin-top:8px">بتربط…</div>');
   doLink(pid,lid,'اتربط بحساب التطبيق');
  };
  window.__LINKP78=doLink;
 }catch(e){}
})();

boot().then(function(){return lcBoot()}).then(render);(function(){try{if(window.__UC84)return;var C={rows:null,busy:0,ready:false,map:{}};
 function load(){if(C.busy||C.ready)return;C.busy=1;
  api('/rest/v1/product_units?select=product_id,unit,pieces,price,active&limit=1000&offset=0').then(function(r){
   C.rows=r||[];C.map={};(C.rows).forEach(function(x){if(x.active===false)return;var k=String(x.product_id);(C.map[k]=C.map[k]||[]).push({unit:x.unit,pieces:Number(x.pieces)||1,price:Number(x.price)||0})});
   C.ready=true;C.busy=0;C.more=((C.rows||[]).length>=1000);
   if(C.more){try{toast('الوحدات: اتحمّل أول 1000 صف بس — فيه وحدات لسه مش محمّلة')}catch(e){}}
   try{render()}catch(e){}
  }).catch(function(){C.ready=true;C.busy=0});
 }
 function chain(p){if(!p)return[{unit:'p',pieces:1}];var rows=C.map[String(p.id)];
  if(rows&&rows.length)return rows.slice().sort(function(a,b){return b.pieces-a.pieces});
  var per=Number(p.per||1),out=[];if(per>1)out.push({unit:'c',pieces:per});out.push({unit:'p',pieces:1});return out}
 function factor(p,u){var l=chain(p);for(var i=0;i<l.length;i++)if(String(l[i].unit)===String(u))return l[i].pieces;return 1}
 function usedCount(){if(!C.ready)return null;var m={},seen={};(C.rows||[]).forEach(function(x){if(x.active===false)return;var k=String(x.unit)+'|'+String(x.product_id);if(seen[k])return;seen[k]=1;var u=String(x.unit);m[u]=(m[u]||0)+1});return m}
 function usedOf(code){var m=usedCount();if(!m)return null;return m[String(code)]||0}
 function warn(p){var out=[],rows=C.map[String(p.id)]||[],per=Number(p.per||1);
  var cRow=rows.filter(function(x){return String(x.unit)==='c'})[0],pRow=rows.filter(function(x){return String(x.unit)==='p'})[0];
  var uPcs=0,uSrc='';
  if(cRow&&pRow&&Number(pRow.pieces)>0){uPcs=Math.round((Number(cRow.pieces)/Number(pRow.pieces))*1000)/1000;uSrc='u'}
  else if(cRow&&Number(cRow.pieces)>1){uPcs=Number(cRow.pieces);uSrc='u'}
  var _cp89=(uPcs>1?uPcs:(per>1?per:0));
  if(uSrc==='u'&&per>1&&uPcs>1&&uPcs!==per)out.push('بيانات الوحدات: الكرتونة = '+n(uPcs)+' قطعة · الصنف: الكرتونة = '+n(per)+' قطعة — الرقمين مش متطابقين، ظبّطهم من إدارة الوحدات.');
  if(uSrc==='u'&&uPcs===1&&!(per>1))out.push('بيانات الوحدات: الكرتونة معرّفة بقطعة واحدة — راجع وحدات الصنف.');
  if(_cp89>1&&Number(p.carton_price)>0&&Number(p.piece_price)>0){var _pp=Number(p.piece_price),_cpn=Number(p.carton_price),_exp=_pp*_cp89,d=_exp-_cpn;if(_cpn>_exp+0.5){out.push('سعر الكرتونة '+n(_cpn)+' ج أعلى من '+n(_cp89)+' × '+n(_pp)+' = '+n(_exp)+' ج — الكرتونة أغلى من شراء القطع، راجع السعر.')}else if(_exp>0&&(d/_exp)>0.25){out.push('سعر الكرتونة '+n(_cpn)+' ج أقل من '+n(_exp)+' ج بخصم '+n(Math.round(d/_exp*100))+'٪ — لو مش مقصود راجع السعر.')}}
  return out}
 window.__UC84={chain:chain,factor:factor,usedOf:usedOf,usedCount:usedCount,warn:warn,load:load,
  more:function(){return !!C.more},
  loadMore:function(){
   if(C.busy)return Promise.resolve(null);
   C.busy=1;
   return api('/rest/v1/product_units?select=product_id,unit,pieces,price,active&limit=1000&offset='+((C.rows||[]).length)).then(function(r){
    r=r||[];
    C.rows=(C.rows||[]).concat(r);
    r.forEach(function(x){if(x.active===false)return;var k=String(x.product_id);(C.map[k]=C.map[k]||[]).push({unit:x.unit,pieces:Number(x.pieces)||1,price:Number(x.price)||0})});
    C.more=(r.length>=1000);C.busy=0;
    try{toast(r.length?('اتحمّل '+r.length+' صف وحدات كمان'):'مفيش وحدات أكتر')}catch(e){}
    try{render()}catch(e){}
    return r;
   }).catch(function(){C.busy=0;try{toast('تعذّر تحميل باقي الوحدات')}catch(e){};return null});
  },
  reload:function(){C.ready=false;C.busy=0;C.rows=null;C.map={};try{load()}catch(e){}},ready:function(){return C.ready}};
 try{load()}catch(e){}
}catch(e){}})();(function(){try{if(window.__SRC86)return;window.__SRC86=1;var rpcOld=rpc;
 rpc=function(f,b){
  if(f==='post_return'&&b&&b.kind==='s'&&!b.source_invoice_id&&b.party_id){
   var keep=b;
   var lookup=api('/rest/v1/sales?select=id,no,created_at,items&customer_id=eq.'+encodeURIComponent(b.party_id)+'&order=created_at.desc&limit=20')
    .then(function(rows){
     var best=null,bestN=0,bestMap=null;
     (rows||[]).forEach(function(s){
      if(!s||!s.items||!s.items.length)return;
      if(s.cancelled===true)return;
      var map={},n=0;
      (s.items||[]).forEach(function(l,i){var k=String(l.pid);if(map[k]===undefined)map[k]=i});
      (b.items||[]).forEach(function(l){if(map[String(l.pid)]!==undefined)n++});
      if(n>bestN){bestN=n;best=s;bestMap=map}
     });
     if(!best||!bestN)return keep;
     var nb=Object.assign({},b);
     nb.source_invoice_id=best.id;
     nb.items=(b.items||[]).map(function(l){var i=bestMap[String(l.pid)];return (i===undefined)?l:Object.assign({},l,{source_line:i})});
     return nb;
    }).catch(function(){return keep});
   return lookup.then(function(nb){return rpcOld(f,nb)});
  }
  return rpcOld(f,b);
 };
}catch(e){}})();window.window.__MK={};try{window.AG80=AG80}catch(e){}try{window.INVT80=INVT80}catch(e){}try{window.__CAN80=can80}catch(e){}try{window.__CAN53=can53}catch(e){}try{window.__MK.render=render}catch(e){}try{window.__MK.rrHead=rrHead}catch(e){}try{window.__MK.esc=esc}catch(e){}try{window.__MK.n=n}catch(e){}try{window.__MK.api=api}catch(e){}try{window.__MK.toast=toast}catch(e){}try{window.__MK.X=X}catch(e){}try{window.__MK.ST=ST}catch(e){}try{window.__MK.A=A}catch(e){}try{window.__MK.RR=RR}catch(e){}try{window.__MK.rpc=rpc}catch(e){}try{window.__MK.loadAll=loadAll}catch(e){}try{window.__MK.loadRR=loadRR}catch(e){}try{window.__MK.vUsers=vUsers}catch(e){}try{window.__MK.vRep=vRep}catch(e){}try{window.__MK.inlineWindow69=inlineWindow69}catch(e){}/* patch190: منع الأسعار والمبالغ السالبة + تنبيه توفر واحد محدّث لكل سطر */
(function(){
 try{
  if(window.__P190)return; window.__P190=1;
  function num(x){var v=Number(x);return isFinite(v)?v:0}
  function paint190(m){
   try{
    var pg=document.querySelector('.page');if(!pg)return;
    var b=pg.querySelector('div.err');
    if(m){
     if(b){if(b.textContent!==m)b.textContent=m}
     else{var d=document.createElement('div');d.className='err';d.textContent=m;pg.insertBefore(d,pg.firstChild)}
    }else if(b&&/^(الكمية غير متاحة|المخزون مش كفاية)/.test(String(b.textContent||''))){
     if(b.parentNode)b.parentNode.removeChild(b);
    }
   }catch(e){}
  }
  function pend190(){
   try{
    if(!ST||ST.tab!=='sale')return null;
    var w=document.querySelector('[data-puqwrap]');if(!w)return null;
    var pid=String(w.getAttribute('data-puqwrap')||'').split(':')[1];if(!pid)return null;
    var q=document.getElementById('pos_qty');var qv=Number(q&&q.value);if(!(qv>0))return null;
    var u='c';
    var on=document.querySelector('#pos_unit button.on');
    if(on)u=/كرتونة/.test(String(on.textContent||''))?'c':'p';
    var p=(ST.prods||[]).filter(function(x){return String(x.id)===String(pid)})[0];
    return {pid:pid,u:u,q:qv,price:Number(p&&p.price||0)};
   }catch(e){return null}
  }
  function avail190(paint){
   try{
    if(!ST||ST.tab!=='sale')return '';
    if(!X||!X.nv)return '';
    var items=(X.nv.items||[]).slice();
    /* v402: التحقق على سطور الفاتورة الفعلية فقط — مفيش سطر وهمي */
    if(!items.length)return '';
    var m='';
    try{m=String(whMsg29(items)||'')}catch(e){m=''}
    if(m&&m.indexOf('لحظة')===0)m='';
    if(!m){
     try{
      var b=saleStock64(items);
      if(b&&b.length)m='الكمية غير متاحة. '+b.map(function(nm){var p=(ST.prods||[]).filter(function(x){return x.name===nm})[0];return nm+': المتاح '+n(Number(p&&p.stock||0))+' قطعة'}).join(' • ')+'. قلّل الكمية أو غيّر الوحدة قبل الحفظ.';
     }catch(e){}
    }
    var own=String(window.__AV190||'');
    if(m){
     if(!ST.err||ST.err===own||/^(الكمية غير متاحة|المخزون مش كفاية)/.test(String(ST.err)))ST.err=m;
     window.__AV190=m;
    }else{
     if(ST.err&&(ST.err===own||/^(الكمية غير متاحة|المخزون مش كفاية)/.test(String(ST.err))))ST.err='';
     window.__AV190='';
    }
    if(paint&&own!==m)paint190(m);
    return m;
   }catch(e){return ''}
  }
  function dedupe190(){
   try{
    if(!ST||ST.tab!=='sale')return;
    var pg=document.querySelector('.page');if(!pg)return;
    var all=pg.querySelectorAll('div.err');if(all.length<2)return;
    var first=String(all[0].textContent||'');
    for(var i=1;i<all.length;i++){if(String(all[i].textContent||'')===first&&all[i].parentNode)all[i].parentNode.removeChild(all[i])}
   }catch(e){}
  }
  window.__AVAIL190=avail190;
  window.__AVAIL190P=function(){return avail190(true)};
  var r190=render;
  render=function(){try{avail190(false)}catch(e){}var _r=r190.apply(this,arguments);try{if(ST&&ST.tab==='sale')setTimeout(dedupe190,0)}catch(e){}return _r};
  try{window.render=render;if(window.__MK)window.__MK.render=render}catch(e){}
  var s190=posSave;
  posSave=function(){
   try{
    if(X&&X.nv){
     var bad='',items=X.nv.items||[],tot=0;
     items.forEach(function(l){var q=num(l.q),pr=num(l.price);if(pr<0)bad='السعر مش ممكن يكون بالسالب. صحّح سعر السطر قبل الحفظ.';if(q<0)bad='الكمية مش ممكن تكون بالسالب. صحّح الكمية قبل الحفظ.';tot=tot+q*pr});
     if(!bad&&num(X.nv.disc)<0)bad='الخصم مش ممكن يكون بالسالب.';
     if(!bad&&num(X.nv.paid)<0)bad='المدفوع مش ممكن يكون بالسالب.';
     if(!bad&&tot<0)bad='إجمالي الفاتورة بالسالب. صحّح الأسعار قبل الحفظ.';
     if(bad){ST.err=bad;try{toast(bad)}catch(e){}try{render()}catch(e){}return}
    }
   }catch(e){}
   return s190.apply(this,arguments);
  };
  document.addEventListener('click',function(){
   try{if(ST&&ST.tab==='sale')setTimeout(function(){avail190(true)},0)}catch(e){}
  },true);
  document.addEventListener('input',function(e){
   try{
    var el=e.target;if(!el||!el.getAttribute)return;
    var c=String(el.getAttribute('data-ch')||'');
    if(/^(nv|nb):\d+:(price|q)$/.test(c)||/^(nvf|nbf):(disc|paid)$/.test(c)){
     var v=String(el.value==null?'':el.value).trim();
     if(v!==''&&Number(v)<0){
      el.value='0';
      ST.err='مش ممكن تكتب رقم بالسالب هنا.';
      try{toast(ST.err)}catch(x){}
      try{el.dispatchEvent(new Event('change',{bubbles:true}))}catch(x){}
      return;
     }
    }
    if(/^nv:/.test(c))avail190(true);
   }catch(e){}
  },true);
  document.addEventListener('change',function(e){
   try{
    var el=e.target;if(!el||!el.getAttribute)return;
    var c=String(el.getAttribute('data-ch')||'');
    if(/^nv:/.test(c)||/^nvf:/.test(c))avail190(true);
   }catch(e){}
  },true);
 }catch(e){}
})();

/* patch196: حفظ العميل — إغلاق النموذج + رسالة نجاح + تحديث القائمة، وأي رفض يقول سببه */
(function(){
 try{
  if(window.__P196)return; window.__P196=1;
  function failMsg(er){var m=String((er&&(er.message||er))||'');if(/duplicate|23505|unique/i.test(m))return 'الموبايل أو الاسم مسجل بالفعل';if(/permission|42501|not allowed/i.test(m))return 'مش مسموح لك بالإضافة';if(/null value|23502|not-null/i.test(m))return 'فيه خانة مطلوبة فاضية';if(/jwt|expired/i.test(m))return 'انتهت جلستك — سجّل الدخول من جديد';return m||'الحفظ مافيش اتأكد — جرّب تاني'}
  function show(m){try{ST.err=m}catch(e){};try{render()}catch(e){}}
  function okClose(msg){try{ST.ecu=null;ST.err=''}catch(e){};try{toast(msg||'تم الحفظ')}catch(e){};try{render()}catch(e){};try{loadAll().then(function(){try{render()}catch(e){}}).catch(function(){})}catch(e){}}
  // 1) وقف اللوب اللانهائي في فحص تكرار الموبايل لما الفحص نفسه يفشل
  try{
   var oldCheck=A.savecu;
  }catch(e){}
  var oldSave=A.savecu;
  try{window.__SAVECU_BASE=oldSave}catch(e){}
  A.savecu=function(){
    try{
      var _phv=String(val('u_phone')||'').replace(/[^0-9]/g,'');
      if(_phv){
        if(_phv.length<7||_phv.length>15){show('رقم الموبايل مش صحيح — اكتب من 7 لـ 15 رقم');return}
        if(/^01/.test(_phv)&&_phv.length!==11){show('رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01');return}
      }
    }catch(e){}
    try{
      var _limRaw=String(val('u_lim')==null?'':val('u_lim')).trim();
      if(_limRaw!==''){
        var _limN=Number(_limRaw);
        if(!isFinite(_limN)||_limN<0){show('حد الآجل لازم يكون صفر أو رقم موجب — مش ممكن يكون بالسالب');return}
      }
      var _openRaw=String(val('u_open')==null?'':val('u_open')).trim();
      if(_openRaw!==''&&!isFinite(Number(_openRaw))){show('الرصيد الافتتاحي لازم يكون رقم');return}
    }catch(e){}
    try{
      var now=Date.now();
      if(window.__SC196T&&now-window.__SC196T<1500)return;
      window.__SC196T=now;
      var nm=val('u_name');
      if(!String(nm||'').trim()){show('اكتب اسم العميل');return}
      ST.busy=true;
      var wasEdit=!!(ST.ecu&&(ST.ecu.lid||ST.ecu.pid));
      var r=oldSave.apply(this,arguments);
      var t=setTimeout(function(){if(ST.busy){ST.busy=false;if(!ST.err)show('الحفظ واخد وقت — راجع القائمة قبل ما تعيد')}},12000);
      if(r&&typeof r.then==='function'){
        return r.then(function(v){
          clearTimeout(t);ST.busy=false;
          if(ST.err){try{render()}catch(e){};return v}
          if(ST.ecu){try{render()}catch(e){};return v}
          okClose(wasEdit?'تم حفظ التعديل':'تم حفظ العميل')
          return v;
        },function(er){clearTimeout(t);ST.busy=false;show(failMsg(er));});
      }
      clearTimeout(t);ST.busy=false;
      return r;
    }catch(e){ST.busy=false;show('تعذر الحفظ: '+String(e&&e.message||e));}
  };
  try{window.__MK_A.savecu=A.savecu}catch(e){}
  function guard(name,label){
   try{
    var f=A[name];if(typeof f!=='function')return;
    A[name]=function(){
     try{
      var r=f.apply(this,arguments);
      if(r&&typeof r.then==='function'){
       return r.then(function(v){return v},function(er){if(!ST.err)show(failMsg(er));throw er});
      }
      return r;
     }catch(e){if(!ST.err)show(failMsg(e));}
    };
    try{window.__MK_A[name]=A[name]}catch(e){}
   }catch(e){}
  }
  guard('saveprod');guard('xnsup');guard('xexp');
 }catch(e){}
})();

(function(){try{
 if(window.__LOGKEEP354)return;window.__LOGKEEP354=1;
 var ids=['a_phone','a_email','a_pass'],mem={};
 var r0=render;
 render=function(){
  try{if(typeof ST!=='undefined'&&ST&&ST.sess)mem={}}catch(e){}
  try{ids.forEach(function(i){var e=document.getElementById(i);if(e&&e.value)mem[i]=e.value;});}catch(e){}
  var r=r0.apply(this,arguments);
  try{ids.forEach(function(i){var e=document.getElementById(i);if(e&&!e.value&&mem[i]){e.value=mem[i];}});}catch(e){}
  return r;
 };
}catch(e){}})();

/* 358: الإجمالي الكبير في شاشة البيع = بعد العروض، وسطر التفصيل تحته */
(function(){try{
 if(window.__PTOT358)return;window.__PTOT358=1;
 function _lsum358(list){var s=0;(list||[]).forEach(function(l){s+=Number(l.q||0)*Number(l.price||0)});return Math.round(s*100)/100}
 var _vns358=vNewSale;
 vNewSale=function(){
  var h=_vns358.apply(this,arguments);
  try{
   if(!X.nv||X.nv.eid)return h;
   var items=X.nv.items||[];
   var raw=sum(items);
   var off=raw;
   try{off=_lsum358((typeof mkApplyOffers==='function')?mkApplyOffers(items):items)}catch(e){off=_lsum358(items)}
   var disc=Number(X.nv.disc)||0;
   var net358=Math.max(0,Math.round((off-disc)*100)/100);
   var oldRow='<div class="row"><span class="sp">الإجمالي</span><b class="total">'+n(Math.max(0,raw-disc))+' ج</b></div>';
   var addRow=(Math.abs(off-_lsum358(items))>0.004)?'<div class="row mut"><span class="sp">بعد العروض</span><span>'+n(off)+' ج</span></div>':'';
   var newRow=addRow+'<div class="row"><span class="sp">الإجمالي</span><b class="total" data-tot358="1">'+n(net358)+' ج</b></div>';
   if(h.indexOf(oldRow)>=0)return h.replace(oldRow,newRow);
   return h.replace('<b class="total">','<b class="total" data-tot358="1">');
  }catch(e){return h}
 };
}catch(e){}})();

/* 361: الجداول بتتحمّل مرة واحدة في الدورة الواحدة — وأي كتابة بتلغي الكاش */
(function(){try{
 if(window.__DED361)return;window.__DED361=1;
 var gen=0,TTL=8000;
 window.__MKGEN361=function(){gen++};
 var _api361=api;
 api=function(path,o){
  try{var m=String((o&&o.method)||'GET').toUpperCase();if(m!=='GET')gen++;}catch(e){}
  return _api361.apply(this,arguments);
 };
 var _le361=loadExt,cache=null;
 loadExt=function(){
  if(cache&&cache.gen===gen&&(Date.now()-cache.at)<TTL)return cache.p;
  var g=gen,p;
  try{p=_le361.apply(this,arguments)}catch(e){throw e}
  if(!p||typeof p.then!=='function')return p;
  cache={gen:g,at:Date.now(),p:p};
  return p;
 };
 var _done361=done;
 done=function(){gen++;return _done361.apply(this,arguments)};
}catch(e){}})();

/* 370: تحذير ظاهر لو وحدات الأصناف لسه مش محمّلة كلها */
window.__UCM370=function(){
 try{
  var M=window.__UC84;
  var _un=(window.__UN&&window.__UN.usedMore);
  if(!(M&&M.more&&M.more())&&!_un)return '';
  return '<div class="box" style="border:2px solid #b45309"><b style="color:#b45309">فيه وحدات لسه مش محمّلة</b>'
   +'<div class="mut" style="font-size:12px;margin:4px 0 8px">اتحمّل 1000 صف وحدات بس. وحدات وأسعار الأصناف اللي بعدهم مش ظاهرة لحد ما تحمّلهم.</div>'
   +'<button class="btn" data-a="ucmore370">تحميل باقي الوحدات</button></div>';
 }catch(e){return ''}
};

A.ucmore370=function(){try{window.__UC84.loadMore()}catch(e){}};
A.psmore371=function(){try{window.__PSMORE371()}catch(e){}};
window.__MKREADY=1;
})();
/* v264: the unit chip on an invoice line opens the item's own units as a list */
(function(){
 try{
  var A=window.__MK_A||window.A; if(!A||!A.xu||A.__mkU264)return; A.__mkU264=1;
  var oldXu=A.xu;
  function S(){return window.ST||(window.__MK&&window.__MK.ST)||{}}
  function XX(){return (window.__MK&&window.__MK.X)||window.X||{}}
  function prod(pid){var ps=S().prods||[];for(var i=0;i<ps.length;i++){if(String(ps[i].id)===String(pid))return ps[i]}return null}
  function fmt(v){try{return Number(v).toLocaleString('ar-EG-u-nu-latn',{maximumFractionDigits:2})}catch(e){return String(v)}}
  function priceOf(p,u){
   try{var m=(window.__PU95&&window.__PU95.map)||{},r=m[String(p.id)];
    if(r&&r.length){for(var i=0;i<r.length;i++){if(r[i].unit===u&&r[i].price!=null&&r[i].price!=='')return Number(r[i].price)}}
   }catch(e){}
   try{if(typeof window.posPrice95==='function'){var v=window.posPrice95(p,u);if(v!=null&&isFinite(Number(v)))return Number(v)}}catch(e){}
   return Number(u==='c'?p.carton_price:p.piece_price)||0;
  }
  function rows(){return document.querySelectorAll('.mkwin .mkitems > .box')}
  function closePop(){var e=document.getElementById('mkup264');if(e&&e.parentNode)e.parentNode.removeChild(e)}
  function openPop(chip,kind,idx){
   closePop();
   var x=XX(),o=kind==='nv'?x.nv:x.nb,ln=o&&o.items&&o.items[+idx];if(!ln)return;
   var p=prod(ln.pid);if(!p)return;
   var us=Number(p.per)>1?['c','p']:['c'];
   var box=document.createElement('div');box.id='mkup264';
   box.setAttribute('data-k',kind);box.setAttribute('data-i',String(idx));
   var _cr=chip.getBoundingClientRect();var _tw=Math.min(300,Math.round(window.innerWidth-24));var _lf=Math.round(_cr.left);if(_lf+_tw>window.innerWidth-6)_lf=Math.max(6,Math.round(window.innerWidth-_tw-6));if(_lf<6)_lf=6;var _th=Math.min(240,Math.round(window.innerHeight*0.4));var _tp=Math.round(_cr.bottom+6);if(_tp+_th>window.innerHeight-8)_tp=Math.max(8,Math.round(_cr.top-6-_th));box.setAttribute('style','box-sizing:border-box!important;position:fixed!important;left:'+_lf+'px!important;top:'+_tp+'px!important;width:'+_tw+'px!important;max-height:'+_th+'px!important;overflow-y:auto!important;z-index:99999!important;display:flex!important;gap:6px!important;flex-wrap:wrap!important;padding:8px!important;border:1px solid #d3d6ea!important;border-radius:12px!important;background:#fff!important;box-shadow:0 10px 24px rgba(10,12,38,.18)!important');
   var html='';
   for(var i=0;i<us.length;i++){var u=us[i];var nm=(u==='c'?'كرتونة':'قطعة');
    html+='<button type="button" class="chip'+(ln.u===u?' on':'')+'" data-mkupick="'+u+'" style="flex:1 1 0!important;min-width:0!important;height:30px!important">'+nm+' · '+fmt(priceOf(p,u))+'</button>';}
   box.innerHTML=html;
   document.body.appendChild(box);
  }
  function apply(kind,idx,u){
   var x=XX(),o=kind==='nv'?x.nv:x.nb,ln=o&&o.items&&o.items[+idx];if(!ln)return;
   var p=prod(ln.pid);if(!p)return;
   ln.u=u;ln.price=priceOf(p,u);
   try{if(typeof window.posPcs95==='function'){var pc=window.posPcs95(p,u);if(pc)ln.pcs=pc}}catch(e){}
   var card=rows()[+idx];
   if(card){
    var pi=card.querySelector('input[data-ch$=":price"]');
    if(pi)pi.value=String(Math.round(ln.price*100)/100);
    var on=card.querySelector('.seg button.on');
    if(on)on.textContent=(u==='c'?'كرتونة':'قطعة');
    var qv=Number(ln.q)||0,tt=qv*ln.price;
    var tb=card.querySelector('.row.mut b');
    if(tb)tb.innerHTML=fmt(tt)+'<span class="mkcursym"> ج</span>';
    var g=0,items=o.items||[];
    for(var i=0;i<items.length;i++)g+=(Number(items[i].q)||0)*(Number(items[i].price)||0);
    if(o.disc)g=Math.max(0,g-Number(o.disc||0));
    var s=fmt(g)+' ج';
    var f=document.querySelector('.mkwin .mkwtot b');if(f)f.textContent=s;
    var m=document.querySelector('.mkwin .mktot b');if(m)m.textContent=s;
   }
   closePop();
  }
  window.__mkU264open=function(chip,k,i){try{openPop(chip,k,i)}catch(e){}};
  window.__mkU264apply=function(k,i,u){try{apply(k,i,u)}catch(e){}};
  A.xu=function(d){
   try{
    var chip=document.querySelector('.mkwin [data-a="xu"][data-k="'+d.k+'"][data-i="'+d.i+'"]');
    if(chip){openPop(chip,d.k,d.i);return}
   }catch(e){}
   return oldXu(d);
  };
  document.addEventListener('click',function(ev){
   try{
    var t0=ev.target;
    var ch=t0&&t0.closest?t0.closest('.mkwin [data-a="xu"]'):null;
    if(ch&&window.__mkU264open){ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();window.__mkU264open(ch,ch.getAttribute('data-k'),ch.getAttribute('data-i'));return}
    var t=ev.target;
    var pk=t&&t.closest?t.closest('[data-mkupick]'):null;
    if(pk){ev.preventDefault();ev.stopPropagation();var b=document.getElementById('mkup264');if(b)apply(b.getAttribute('data-k'),b.getAttribute('data-i'),pk.getAttribute('data-mkupick'));return}
    var box=document.getElementById('mkup264');
    if(box&&!box.contains(t)&&!(t&&t.closest&&t.closest('[data-a="xu"]')))closePop();
   }catch(e){}
  },true);
 }catch(e){}
})();

/* v266: the cash/credit chips toggle in place; the app's own handler is bypassed */
(function(){
 try{
  if(window.__mkPay266)return; window.__mkPay266=1;
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target;
    var b=t&&t.closest?t.closest('.mkwin [data-a="xpay"]'):null;
    if(!b)return;
    ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
    var v=b.getAttribute('data-v');
    var x=(window.__MK&&window.__MK.X)||window.X||{};
    if(x.nv)x.nv.pay=v;
    var ps=document.querySelectorAll('.mkwin [data-a="xpay"]');
    for(var i=0;i<ps.length;i++){ if(ps[i].getAttribute('data-v')===v)ps[i].classList.add('on'); else ps[i].classList.remove('on'); }
   }catch(e){}
  },true);
 }catch(e){}
})();


/* v271: the meta band is laid out as rows: customer, warehouse+date, payment+total */
(function(){
 try{
  if(window.__mkWh271)return; window.__mkWh271=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  window.__mkWh271=function(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var m=w.querySelector('.mkmeta');
    if(m){
     sp(m,'display','flex'); sp(m,'flex-direction','column'); sp(m,'gap','6px'); sp(m,'height','auto'); sp(m,'max-height','none'); sp(m,'overflow','visible');
     var p1=m.querySelector('.mkp1'), p2=m.querySelector('.mkp2'), p3=m.querySelector('.mkp3'), r2=m.querySelector('.mkrow2'), dt=m.querySelector('.mkdt'), lv=m.querySelector('.mklv'), tot=m.querySelector('.mktot'), cust=m.querySelector('.mkcust');
     if(cust)sp(cust,'width','100%');
     if(p1)sp(p1,'order','1');
     if(r2){ sp(r2,'display','flex'); sp(r2,'order','2'); sp(r2,'min-height','44px'); sp(r2,'height','auto'); sp(r2,'align-items','center'); sp(r2,'width','100%'); }
     if(p2)sp(p2,'display','none');
     if(dt){ sp(dt,'order','3'); sp(dt,'min-height','40px'); sp(dt,'display','flex'); sp(dt,'align-items','center'); }
     if(p3)sp(p3,'order','4');
     if(lv)sp(lv,'order','5');
     if(tot){ sp(tot,'order','0'); sp(tot,'min-height','40px'); }
     var wh=m.querySelector('.mkwh');
     if(wh){ sp(wh,'width','100%'); sp(wh,'min-height','44px'); sp(wh,'height','44px'); sp(wh,'display','flex'); sp(wh,'align-items','center');
      var bx=wh.querySelector('.box'); if(bx){ sp(bx,'min-height','44px'); sp(bx,'height','44px'); sp(bx,'padding','2px 6px'); sp(bx,'display','flex'); sp(bx,'align-items','center'); sp(bx,'width','100%'); sp(bx,'box-sizing','border-box'); }
      var se=wh.querySelector('select'); if(se){ sp(se,'display','block'); sp(se,'min-height','34px'); sp(se,'height','34px'); sp(se,'width','100%'); sp(se,'flex','1 1 auto'); sp(se,'font-size','12.5px'); sp(se,'padding','0 6px'); sp(se,'opacity','1'); sp(se,'visibility','visible'); }
     }
    }
    var tot2=w.querySelector('.mktot'); if(tot2){ var tb=tot2.querySelector('b'); if(tb){ sp(tb,'white-space','nowrap'); sp(tb,'overflow','visible'); } }
   }catch(e){}
  };
  window.__mkWh271();
 }catch(e){}
})();

/* v272: one units panel; the warehouse cell is text + chevron with its own picker */
(function(){
 try{
  if(window.__mkU272)return; window.__mkU272=1;
  function rmById(id){var e=document.querySelectorAll('#'+id);for(var i=0;i<e.length;i++){if(e[i].parentNode)e[i].parentNode.removeChild(e[i])}}
  window.__mkKillInlineUnit=function(){try{var w=document.querySelector('.mkwin');if(!w)return;var it=w.querySelector('.mkitems > .box');if(!it)return;var pu=w.querySelector('#pos_unit');if(pu&&pu.parentNode)pu.parentNode.removeChild(pu);}catch(e){}};
  function whName(){try{var s=document.querySelector('.mkwin .mkwh select');if(!s)return '';var o=s.options[s.selectedIndex];return o?o.text:''}catch(e){return ''}}
  function openWh(btn){
   rmById('mkwhpop272');
   var L=(window.__WH&&window.__WH.list)||[];
   if(!L.length)return;
   var r=btn.getBoundingClientRect();
   var box=document.createElement('div');box.id='mkwhpop272';
   var w=Math.min(260,Math.round(window.innerWidth-24));
   var left=Math.round(r.left); if(left+w>window.innerWidth-6)left=Math.max(6,window.innerWidth-w-6);
   box.setAttribute('style','box-sizing:border-box;position:fixed;left:'+left+'px;top:'+Math.round(r.bottom+6)+'px;width:'+w+'px;max-height:220px;overflow-y:auto;z-index:99999;display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid #d3d6ea;border-radius:12px;background:#fff;box-shadow:0 10px 24px rgba(10,12,38,.18)');
   var cur=whName(), html='';
   for(var i=0;i<L.length;i++){var x=L[i];var on=(x.name===cur)?' on':'';
    html+='<button type="button" class="chip'+on+'" data-mkwhpick="'+x.id+'" style="width:100%;height:34px;justify-content:center">'+x.name+'</button>';}
   box.innerHTML=html;
   document.body.appendChild(box);
  }
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target;
    var pk=t&&t.closest?t.closest('[data-mkwhpick]'):null;
    if(pk){ev.preventDefault();ev.stopPropagation();
     var id=pk.getAttribute('data-mkwhpick');
     try{if(window.whPick95)window.whPick95(id)}catch(e){}
     var s=document.querySelector('.mkwin .mkwh select'); if(s){for(var i=0;i<s.options.length;i++){if(String(s.options[i].value)===String(id)){s.selectedIndex=i;break;}}}
     rmById('mkwhpop272');
     var b=document.querySelector('.mkwhbtn272'); if(b){var sp=b.querySelector('span'); if(sp)sp.textContent=whName();}
     return;
    }
    var box=document.getElementById('mkwhpop272');
    if(box&&!box.contains(t)&&!(t&&t.closest&&t.closest('.mkwhbtn272')))rmById('mkwhpop272');
    if(t&&t.closest&&t.closest('.mkwin [data-a="xu"]')){rmById('mkup264');window.__mkKillInlineUnit();}
   }catch(e){}
  },true);
  window.__mkWh272=function(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var wh=w.querySelector('.mkwh'); if(!wh)return;
    var se=wh.querySelector('select');
    if(!se)return;
    var nm=whName();
    var b=wh.querySelector('.mkwhbtn272');
    if(!b){b=document.createElement('button');b.type='button';b.className='mkwhbtn272';
     b.setAttribute('style','display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;height:34px;padding:0 10px;border:1px solid #d3d6ea;border-radius:10px;background:#fff;font-size:12.5px;font-weight:700;color:#0a0c26');
     b.innerHTML='<span></span><span style="font-size:10px;opacity:.7">▾</span>';
     wh.appendChild(b);
     b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();openWh(b)},true);
    }
    var sp=b.querySelector('span'); if(sp&&sp.textContent!==nm)sp.textContent=nm;
    se.style.setProperty('display','none','important');
    se.style.setProperty('visibility','hidden','important');
   }catch(e){}
  };
  window.__mkWh272();
 }catch(e){}
})();

/* v272: one units panel; the warehouse cell is text + chevron with its own picker */
(function(){
 try{
  if(window.__mkU273)return; window.__mkU273=1;
  function rmById(id){var e=document.querySelectorAll('#'+id);for(var i=0;i<e.length;i++){if(e[i].parentNode)e[i].parentNode.removeChild(e[i])}}
  window.__mkKillInlineUnit=function(){try{var w=document.querySelector('.mkwin');if(!w)return;var it=w.querySelector('.mkitems > .box');if(!it)return;var pu=w.querySelector('#pos_unit');if(pu&&pu.parentNode)pu.parentNode.removeChild(pu);}catch(e){}};
  function whName(){try{var s=document.querySelector('.mkwin .mkwh select');if(!s)return '';var o=s.options[s.selectedIndex];return o?o.text:''}catch(e){return ''}}
  function openWh(btn){
   rmById('mkwhpop272');
   var L=(window.__WH&&window.__WH.list)||[];
   if(!L.length)return;
   var r=btn.getBoundingClientRect();
   var box=document.createElement('div');box.id='mkwhpop272';
   var w=Math.min(260,Math.round(window.innerWidth-24));
   var left=Math.round(r.left); if(left+w>window.innerWidth-6)left=Math.max(6,window.innerWidth-w-6);
   box.setAttribute('style','box-sizing:border-box;position:fixed;left:'+left+'px;top:'+Math.round(r.bottom+6)+'px;width:'+w+'px;max-height:220px;overflow-y:auto;z-index:99999;display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid #d3d6ea;border-radius:12px;background:#fff;box-shadow:0 10px 24px rgba(10,12,38,.18)');
   var cur=whName(), html='';
   for(var i=0;i<L.length;i++){var x=L[i];var on=(x.name===cur)?' on':'';
    html+='<button type="button" class="chip'+on+'" data-mkwhpick="'+x.id+'" style="width:100%;height:34px;justify-content:center">'+x.name+'</button>';}
   box.innerHTML=html;
   document.body.appendChild(box);
  }
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target;
    var pk=t&&t.closest?t.closest('[data-mkwhpick]'):null;
    if(pk){ev.preventDefault();ev.stopPropagation();
     var id=pk.getAttribute('data-mkwhpick');
     try{if(window.whPick95)window.whPick95(id)}catch(e){}
     var s=document.querySelector('.mkwin .mkwh select'); if(s){for(var i=0;i<s.options.length;i++){if(String(s.options[i].value)===String(id)){s.selectedIndex=i;break;}}}
     rmById('mkwhpop272');
     var b=document.querySelector('.mkwhbtn272'); if(b){var sp=b.querySelector('span'); if(sp)sp.textContent=whName();}
     return;
    }
    var box=document.getElementById('mkwhpop272');
    if(box&&!box.contains(t)&&!(t&&t.closest&&t.closest('.mkwhbtn272')))rmById('mkwhpop272');
    if(t&&t.closest&&t.closest('.mkwin [data-a="xu"]')){rmById('mkup264');window.__mkKillInlineUnit();}
   }catch(e){}
  },true);
  window.__mkWh273=function(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var wh=w.querySelector('.mkwh'); if(!wh)return;
    var se=wh.querySelector('select');
    if(!se)return;
    window.__mkKillInlineUnit();
    var nm=whName();
    var b=wh.querySelector('.mkwhbtn272');
    if(!b){b=document.createElement('button');b.type='button';b.className='mkwhbtn272';
     b.setAttribute('style','display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;height:34px;padding:0 10px;border:1px solid #d3d6ea;border-radius:10px;background:#fff;font-size:12.5px;font-weight:700;color:#0a0c26');
     b.innerHTML='<span></span><span style="font-size:10px;opacity:.7">▾</span>';
     wh.appendChild(b);
     b.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();openWh(b)},true);
    }
    var sp=b.querySelector('span'); if(sp&&sp.textContent!==nm)sp.textContent=nm;
    se.style.setProperty('display','none','important');
    se.style.setProperty('visibility','hidden','important');
   }catch(e){}
  };
  try{
   var mo273=new MutationObserver(function(){try{var e=document.querySelectorAll('#pos_unit');for(var i=0;i<e.length;i++){if(e[i].parentNode)e[i].parentNode.removeChild(e[i]);}}catch(e){}});
   mo273.observe(document.documentElement,{childList:true,subtree:true});
   window.__mkKillInlineUnit();
  }catch(e){}
  window.__mkWh273();
 }catch(e){}
})();
/* v274: warehouse button layout (full-width row) and readable chips in both floating panels */
(function(){
 try{
  if(window.__mkU274)return; window.__mkU274=1;
  function fixChips(){
   try{
    var ps=document.querySelectorAll('#mkup264 [data-mkupick], #mkwhpop272 [data-mkwhpick]');
    for(var i=0;i<ps.length;i++){var x=ps[i];var on=(String(x.className).indexOf('on')>=0);
     x.style.setProperty('background',on?'#1e2380':'#fff','important');
     x.style.setProperty('color',on?'#fff':'#1c1d2c','important');
     x.style.setProperty('border-color',on?'#1e2380':'#d3d6ea','important');
    }
   }catch(e){}
  }
  window.__mkFixChips274=fixChips;
  window.__mkWh274=function(){
   try{
    if(window.__mkWh273)window.__mkWh273();
    var w=document.querySelector('.mkwin'); if(!w)return;
    var m=w.querySelector('.mkmeta'); if(m)m.style.setProperty('grid-template-columns','1fr','important');
    var r2=w.querySelector('.mkrow2'); if(r2){r2.style.setProperty('width','100%','important');r2.style.setProperty('align-self','stretch','important');}
    var wh=w.querySelector('.mkwh'); if(wh)wh.style.setProperty('flex','1 1 0','important');
    var b=w.querySelector('.mkwhbtn272'); if(b)b.style.setProperty('white-space','nowrap','important');
    fixChips();
   }catch(e){}
  };
  var mo=new MutationObserver(function(){fixChips();});
  mo.observe(document.body,{childList:true,subtree:true});
  window.__mkWh274();
 }catch(e){}
})();
/* v275: warehouse row spans the full band; warehouse picker opens from the button with its own list */
(function(){
 try{
  if(window.__mkU275)return; window.__mkU275=1;
  function rm(id){var e=document.querySelectorAll('#'+id);for(var i=0;i<e.length;i++){if(e[i].parentNode)e[i].parentNode.removeChild(e[i]);}}
  function sel(){return document.querySelector('.mkwin .mkwh select');}
  function paint(x,on){x.style.setProperty('background',on?'#1e2380':'#fff','important');x.style.setProperty('color',on?'#fff':'#1c1d2c','important');x.style.setProperty('border-color',on?'#1e2380':'#d3d6ea','important');}
  function fix(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var r2=w.querySelector('.mkrow2'); if(r2)r2.style.setProperty('grid-column','1 / -1','important');
    var ps=document.querySelectorAll('#mkup264 [data-mkupick], #mkwhpop275 [data-mkwhpick]');
    for(var i=0;i<ps.length;i++){paint(ps[i],String(ps[i].className).indexOf('on')>=0);}
   }catch(e){}
  }
  window.__mkWh275=function(){try{if(window.__mkWh274)window.__mkWh274();fix();}catch(e){}};
  function openP(btn){
   rm('mkwhpop275');
   var s=sel(); if(!s)return;
   var r=btn.getBoundingClientRect();
   var box=document.createElement('div'); box.id='mkwhpop275';
   var w=Math.min(260,Math.round(window.innerWidth-24));
   var left=Math.round(r.left); if(left+w>window.innerWidth-6)left=Math.max(6,window.innerWidth-w-6);
   if(left<6)left=6;
   box.setAttribute('style','box-sizing:border-box;position:fixed;left:'+left+'px;top:'+Math.round(r.bottom+6)+'px;width:'+w+'px;max-height:220px;overflow-y:auto;z-index:99999;display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid #d3d6ea;border-radius:12px;background:#fff;box-shadow:0 10px 24px rgba(10,12,38,.18)');
   var html='';
   for(var i=0;i<s.options.length;i++){var o=s.options[i];var on=(i===s.selectedIndex)?' on':'';
    html+='<button type="button" class="chip'+on+'" data-mkwhpick="'+o.value+'" style="width:100%;height:34px;flex:0 0 auto;justify-content:center">'+o.text+'</button>';}
   box.innerHTML=html;
   document.body.appendChild(box);
   fix();
  }
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target; if(!t||!t.closest)return;
    var bt=t.closest('.mkwhbtn272');
    if(bt){ev.preventDefault();ev.stopPropagation();var ex=document.getElementById('mkwhpop275');if(ex){rm('mkwhpop275');}else{openP(bt);}return;}
    var pk=t.closest('[data-mkwhpick]');
    if(pk){ev.preventDefault();ev.stopPropagation();
     var id=pk.getAttribute('data-mkwhpick'); var s=sel();
     if(s){for(var i=0;i<s.options.length;i++){if(String(s.options[i].value)===String(id)){s.selectedIndex=i;break;}}
      try{s.dispatchEvent(new Event('change',{bubbles:true}));}catch(e){}
      var b=document.querySelector('.mkwhbtn272'); if(b){var sp=b.querySelector('span'); if(sp)sp.textContent=s.options[s.selectedIndex].text;}
     }
     rm('mkwhpop275'); return;}
    var box=document.getElementById('mkwhpop275'); if(box&&!box.contains(t))rm('mkwhpop275');
   }catch(e){}
  },true);
  new MutationObserver(fix).observe(document.body,{childList:true,subtree:true});
  fix();
 }catch(e){}
})();
/* v276: keep the warehouse row full width and the panel chips readable after every app re-render */
(function(){
 try{
  if(window.__mkU276)return; window.__mkU276=1;
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var r2=w.querySelector('.mkrow2'); if(r2&&r2.style.gridColumn!=='1 / -1')r2.style.setProperty('grid-column','1 / -1','important');
    var ps=document.querySelectorAll('#mkup264 [data-mkupick], #mkwhpop275 [data-mkwhpick]');
    for(var i=0;i<ps.length;i++){var x=ps[i];var on=String(x.className).indexOf('on')>=0;
     if(x.style.backgroundColor!==(on?'rgb(30, 35, 128)':'rgb(255, 255, 255)')){
      x.style.setProperty('background',on?'#1e2380':'#fff','important');
      x.style.setProperty('color',on?'#fff':'#1c1d2c','important');
      x.style.setProperty('border-color',on?'#1e2380':'#d3d6ea','important');
     }}
   }catch(e){}
  }
  window.__mkWh276=function(){try{if(window.__mkWh275)window.__mkWh275();tick();}catch(e){}};
  setInterval(tick,400);
  tick();
 }catch(e){}
})();
/* v277: picking a unit in the floating panel updates the four-cell row card too */
(function(){
 try{
  if(window.__mkU277)return; window.__mkU277=1;
  function XX(){return (window.__MK&&window.__MK.X)||window.X||{};}
  function S(){return window.ST||(window.__MK&&window.__MK.ST)||{};}
  function prod(pid){var ps=S().prods||[];for(var i=0;i<ps.length;i++){if(String(ps[i].id)===String(pid))return ps[i];}return null;}
  function fmt(v){try{return Number(v).toLocaleString('ar-EG-u-nu-latn',{maximumFractionDigits:2})}catch(e){return String(v)}}
  function priceOf(p,u){
   try{var m=(window.__PU95&&window.__PU95.map)||{},r=m[String(p.id)];
    if(r&&r.length){for(var i=0;i<r.length;i++){if(r[i].unit===u&&r[i].price!=null&&r[i].price!=='')return Number(r[i].price)}}}catch(e){}
   try{if(typeof window.posPrice95==='function'){var v=window.posPrice95(p,u);if(v!=null&&isFinite(Number(v)))return Number(v)}}catch(e){}
   return Number(u==='c'?p.carton_price:p.piece_price)||0;
  }
  function cards(){return document.querySelectorAll('.mkwin .mkitems > .box, .mkwin .mkitems > .mkline');}
  window.__mkLastPanel=null;
  setInterval(function(){try{var b=document.getElementById('mkup264');if(b)window.__mkLastPanel={k:b.getAttribute('data-k'),i:b.getAttribute('data-i')};}catch(e){}},150);
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target; if(!t||!t.closest)return;
    var pk=t.closest('[data-mkupick]'); if(!pk)return;
    var u=pk.getAttribute('data-mkupick'); var pi=window.__mkLastPanel; if(!pi)return;
    var x=XX(); var o=(pi.k==='nv')?x.nv:x.nb; if(!o||!o.items)return;
    var ln=o.items[+pi.i]; if(!ln)return;
    var p=prod(ln.pid); if(!p)return;
    ln.u=u; ln.price=priceOf(p,u);
    try{if(typeof window.posPcs95==='function'){var pc=window.posPcs95(p,u);if(pc)ln.pcs=pc}}catch(e){}
    var card=cards()[+pi.i];
    if(card){
     var pi2=card.querySelector('input[data-ch$=":price"]'); if(pi2)pi2.value=String(Math.round(ln.price*100)/100);
     var on=card.querySelector('.seg button.on'); if(on)on.textContent=(u==='c'?'كرتونة':'قطعة');
     var qv=Number(ln.q)||0,tt=qv*ln.price;
     var tb=card.querySelector('.row.mut b'); if(tb)tb.innerHTML=fmt(tt)+'<span class="mkcursym"> ج</span>';
     var g=0,items=o.items||[]; for(var i=0;i<items.length;i++)g+=(Number(items[i].q)||0)*(Number(items[i].price)||0);
     if(o.disc)g=Math.max(0,g-Number(o.disc||0));
     var s=fmt(g)+' ج';
     var f=document.querySelector('.mkwin .mkwtot b'); if(f)f.textContent=s;
     var m=document.querySelector('.mkwin .mktot b'); if(m)m.textContent=s;
    }
   }catch(e){}
  },true);
 }catch(e){}
})();
/* v278: the availability note follows the unit selected on the row */
(function(){
 try{
  if(window.__mkU278)return; window.__mkU278=1;
  function n(v){try{return Number(v).toLocaleString('ar-EG-u-nu-latn',{maximumFractionDigits:2})}catch(e){return String(v)}}
  function noteFix(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var X=(window.__MK&&window.__MK.X)||window.X||{};
    var ST=window.ST||(window.__MK&&window.__MK.ST)||{};
    var notes=w.querySelectorAll('.mkavail,.mut');
    for(var k=0;k<notes.length;k++){
     var e=notes[k]; if(e.children.length)continue;
     var tx=e.textContent||''; if(tx.indexOf('المتاح في المخزن')<0)continue;
     var card=e.closest?e.closest('.mkline,.box'):null;
     if(!card){var pv=e.previousElementSibling;var g=0;
      while(pv&&g<3){var cn=String(pv.className||'');if(cn.indexOf('mkline')>=0||cn.indexOf('box')>=0){card=pv;break;}pv=pv.previousElementSibling;g++;}}
     if(!card)continue;
     var rm=card.querySelector('[data-a="xrm"]'); if(!rm)continue;
     var i=+rm.getAttribute('data-i'); var ln=X.nv&&X.nv.items&&X.nv.items[i]; if(!ln)continue;
     var p=(ST.prods||[]).filter(function(x){return String(x.id)===String(ln.pid)})[0]; if(!p)continue;
     var per=Number(p.per)||1;
     var a=(window.__CNT&&window.__CNT.map)?window.__CNT.map[String(p.id)]:null;
     if(a===null||a===undefined)continue;
     var val;
     if(String(ln.u)==='p'&&per>1){val=n(a*per)+' قطعة';}
     else if(String(ln.u)==='c'){val=(window.__PUQ&&window.__PUQ.disp)?window.__PUQ.disp(p.id,a):n(a);}
     else{continue;}
     var cut=tx.lastIndexOf(': ');
     var nt=(cut>=0?tx.slice(0,cut+2):tx+': ')+val;
     if(nt!==tx)e.textContent=nt;
    }
   }catch(e){}
  }
  window.__mkNoteFix278=noteFix;
  setInterval(noteFix,400);
  noteFix();
 }catch(e){}
})();
/* v279: last pass keeps the warehouse row and the header total intact; header total shows the number only */
(function(){
 try{
  if(window.__mkU279)return; window.__mkU279=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    try{if(window.__mkWh272)window.__mkWh272();}catch(e){}
    var r2=w.querySelector('.mkrow2');
    if(r2){sp(r2,'display','flex');sp(r2,'min-height','44px');sp(r2,'order','2');sp(r2,'align-items','center');sp(r2,'width','100%');sp(r2,'grid-column','1 / -1');}
    var wh=w.querySelector('.mkwh');
    if(wh){sp(wh,'min-height','44px');sp(wh,'height','44px');sp(wh,'display','flex');sp(wh,'align-items','center');sp(wh,'width','100%');}
    var se=wh?wh.querySelector('select'):null;
    if(se){sp(se,'display','none');sp(se,'visibility','hidden');}
    var b=wh?wh.querySelector('.mkwhbtn272'):null;
    if(b&&se){var o=se.options[se.selectedIndex];var nm=o?o.text:'';var spn=b.querySelector('span');
     if(spn&&nm&&spn.textContent!==nm)spn.textContent=nm;
     sp(b,'white-space','nowrap');sp(b,'height','34px');}
    var t=w.querySelector('.mktot');
    if(t){sp(t,'flex','0 0 auto');sp(t,'min-width','104px');sp(t,'overflow','visible');sp(t,'white-space','nowrap');
     var cs=t.querySelectorAll('.mkcursym');for(var i=0;i<cs.length;i++)sp(cs[i],'display','none');
     var tb=t.querySelector('b');if(tb){sp(tb,'white-space','nowrap');sp(tb,'overflow','visible');}
    }
   }catch(e){}
  }
  window.__mkWh279=tick;
  setInterval(tick,350);
  tick();
 }catch(e){}
})();
/* v280: last pass keeps the warehouse row and the header total intact; header total shows the number only */
(function(){
 try{
  if(window.__mkU280)return; window.__mkU280=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    try{if(window.__mkWh272)window.__mkWh272();}catch(e){}
    var r2=w.querySelector('.mkrow2');
    if(r2){sp(r2,'display','flex');sp(r2,'min-height','44px');sp(r2,'order','2');sp(r2,'align-items','center');sp(r2,'width','100%');sp(r2,'grid-column','1 / -1');}
    var wh=w.querySelector('.mkwh');
    if(wh){sp(wh,'min-height','44px');sp(wh,'height','44px');sp(wh,'display','flex');sp(wh,'align-items','center');sp(wh,'width','100%');}
    var se=wh?wh.querySelector('select'):null;
    if(se){sp(se,'display','none');sp(se,'visibility','hidden');}
    var b=wh?wh.querySelector('.mkwhbtn272'):null;
    if(b&&se){var o=se.options[se.selectedIndex];var nm=o?o.text:'';var spn=b.querySelector('span');
     if(spn&&nm&&spn.textContent!==nm)spn.textContent=nm;
     sp(b,'white-space','nowrap');sp(b,'height','34px');}
    var t=w.querySelector('.mktot');
    if(t){sp(t,'flex','0 0 auto');sp(t,'min-width','104px');sp(t,'overflow','visible');sp(t,'white-space','nowrap');
     var cs=t.querySelectorAll('.mkcursym');for(var i=0;i<cs.length;i++)sp(cs[i],'display','none');
     var tb=t.querySelector('b');if(tb){sp(tb,'white-space','nowrap');sp(tb,'overflow','visible');var tx=String(tb.textContent||'');if(tx.indexOf('ج')>=0){var nt=tx.replace(/ج/g,'').replace(/s+/g,' ').trim();if(nt)tb.textContent=nt;}}
    }
   }catch(e){}
  }
  window.__mkWh280=tick;
  setInterval(tick,350);
  tick();
 }catch(e){}
})();
/* v281: last pass keeps the warehouse row and the header total intact; header total shows the number only */
(function(){
 try{
  if(window.__mkU281)return; window.__mkU281=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    try{if(window.__mkWh272)window.__mkWh272();}catch(e){}
    var r2=w.querySelector('.mkrow2');
    var m=w.querySelector('.mkmeta');
    if(m){sp(m,'display','flex');sp(m,'flex-direction','column');
     var p1=m.querySelector('.mkp1'),p3=m.querySelector('.mkp3'),lv=m.querySelector('.mklv'),p2=m.querySelector('.mkp2');
     if(p1)sp(p1,'order','0'); if(p3)sp(p3,'order','2'); if(lv)sp(lv,'order','3'); if(p2)sp(p2,'order','4');
    }
    if(r2){sp(r2,'display','flex');sp(r2,'min-height','44px');sp(r2,'order','1');sp(r2,'align-items','center');sp(r2,'width','100%');sp(r2,'grid-column','1 / -1');}
    var wh=w.querySelector('.mkwh');
    if(wh){sp(wh,'min-height','44px');sp(wh,'height','44px');sp(wh,'display','flex');sp(wh,'align-items','center');sp(wh,'width','100%');}
    var se=wh?wh.querySelector('select'):null;
    if(se){sp(se,'display','none');sp(se,'visibility','hidden');}
    var b=wh?wh.querySelector('.mkwhbtn272'):null;
    if(b&&se){var o=se.options[se.selectedIndex];var nm=o?o.text:'';var spn=b.querySelector('span');
     if(spn&&nm&&spn.textContent!==nm)spn.textContent=nm;
     sp(b,'white-space','nowrap');sp(b,'height','34px');}
    var t=w.querySelector('.mktot');
    if(t){sp(t,'flex','0 0 auto');sp(t,'min-width','104px');sp(t,'overflow','visible');sp(t,'white-space','nowrap');
     var cs=t.querySelectorAll('.mkcursym');for(var i=0;i<cs.length;i++)sp(cs[i],'display','none');
     var tb=t.querySelector('b');if(tb){sp(tb,'white-space','nowrap');sp(tb,'overflow','visible');var tx=String(tb.textContent||'');if(tx.indexOf('ج')>=0){var nt=tx.replace(/ج/g,'').replace(/s+/g,' ').trim();if(nt)tb.textContent=nt;}}
    }
   }catch(e){}
  }
  window.__mkWh281=tick;
  setInterval(tick,350);
  tick();
 }catch(e){}
})();
/* v282: keep the warehouse row directly above the pay row whatever container the app uses */
(function(){
 try{
  if(window.__mkU282)return; window.__mkU282=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var m=w.querySelector('.mkmeta'); if(!m)return;
    var wh=m.querySelector('.mkwh'); if(!wh)return;
    var row=wh; var guard=0; while(row&&row.parentNode!==m&&guard<6){row=row.parentNode;guard++;}
    if(!row||row.parentNode!==m)return;
    if(!row.__mkOrd282){try{var st=row.style;var orig=st.setProperty.bind(st);st.setProperty=function(p,v,pr){if(String(p)==='order')v='1';return orig(p,v,pr);};row.__mkOrd282=1;}catch(e){}}
    sp(row,'order','1');sp(row,'display','flex');sp(row,'min-height','44px');sp(row,'width','100%');sp(row,'align-items','center');
    var p1=m.querySelector('.mkp1'); if(p1)sp(p1,'order','0');
    var p3=m.querySelector('.mkp3'); if(p3)sp(p3,'order','2');
    var lv=m.querySelector('.mklv'); if(lv)sp(lv,'order','3');
    var kids=m.children; for(var i=0;i<kids.length;i++){var c=kids[i]; if(c!==row&&c!==p1&&c!==p3&&c!==lv)sp(c,'order','4');}
    sp(wh,'min-height','44px');sp(wh,'height','44px');sp(wh,'display','flex');sp(wh,'align-items','center');sp(wh,'width','100%');
    var se=wh.querySelector('select'); if(se){sp(se,'display','none');sp(se,'visibility','hidden');}
    var b=wh.querySelector('.mkwhbtn272'); if(b&&se){var o=se.options[se.selectedIndex];var nm=o?o.text:'';var spn=b.querySelector('span');if(spn&&nm&&spn.textContent!==nm)spn.textContent=nm;sp(b,'white-space','nowrap');sp(b,'height','34px');}
    var t=w.querySelector('.mktot');
    if(t){sp(t,'flex','0 0 auto');sp(t,'min-width','104px');sp(t,'overflow','visible');sp(t,'white-space','nowrap');
     var cs=t.querySelectorAll('.mkcursym');for(var j=0;j<cs.length;j++)sp(cs[j],'display','none');
     var tb=t.querySelector('b');if(tb){sp(tb,'white-space','nowrap');sp(tb,'overflow','visible');var tx=String(tb.textContent||'');if(tx.indexOf('ج')>=0){var nt=tx.replace(/ج/g,'').replace(/s+/g,' ').trim();if(nt)tb.textContent=nt;}}
    }
   }catch(e){}
  }
  window.__mkWh282=tick;
  setInterval(tick,350);
  tick();
 }catch(e){}
})();
/* v283: keep the warehouse row directly above the pay row whatever container the app uses */
(function(){
 try{
  if(window.__mkU283)return; window.__mkU283=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var m=w.querySelector('.mkmeta'); if(!m)return;
    var wh=m.querySelector('.mkwh'); if(!wh)return;
    var row=wh; var guard=0; while(row&&row.parentNode!==m&&guard<6){row=row.parentNode;guard++;}
    if(!row||row.parentNode!==m)return;
    if(!row.__mkOrd282){try{var st=row.style;var orig=st.setProperty.bind(st);st.setProperty=function(p,v,pr){if(String(p)==='order')v='1';return orig(p,v,pr);};row.__mkOrd282=1;}catch(e){}}
    sp(row,'order','1');sp(row,'display','flex');sp(row,'min-height','44px');sp(row,'width','100%');sp(row,'align-items','center');
    var p1=m.querySelector('.mkp1'); if(p1)sp(p1,'order','0');
    var p3=m.querySelector('.mkp3'); if(p3)sp(p3,'order','2');
    var lv=m.querySelector('.mklv'); if(lv)sp(lv,'order','3');
    var kids=m.children; for(var i=0;i<kids.length;i++){var c=kids[i]; if(c!==row&&c!==p1&&c!==p3&&c!==lv){
      var txt=String(c.innerText||'').trim(); var has=c.querySelectorAll('input,select,button').length;
      if(!txt&&!has){sp(c,'display','none');sp(c,'min-height','0');sp(c,'height','0');}
      else sp(c,'order','4');
     }}
    sp(wh,'min-height','44px');sp(wh,'height','44px');sp(wh,'display','flex');sp(wh,'align-items','center');sp(wh,'width','100%');
    var se=wh.querySelector('select'); if(se){sp(se,'display','none');sp(se,'visibility','hidden');}
    var b=wh.querySelector('.mkwhbtn272'); if(b&&se){var o=se.options[se.selectedIndex];var nm=o?o.text:'';var spn=b.querySelector('span');if(spn&&nm&&spn.textContent!==nm)spn.textContent=nm;sp(b,'white-space','nowrap');sp(b,'height','34px');}
    var t=w.querySelector('.mktot');
    if(t){sp(t,'flex','0 0 auto');sp(t,'min-width','104px');sp(t,'overflow','visible');sp(t,'white-space','nowrap');
     var cs=t.querySelectorAll('.mkcursym');for(var j=0;j<cs.length;j++)sp(cs[j],'display','none');
     var tb=t.querySelector('b');if(tb){sp(tb,'white-space','nowrap');sp(tb,'overflow','visible');var tx=String(tb.textContent||'');if(tx.indexOf('ج')>=0){var nt=tx.replace(/ج/g,'').replace(/s+/g,' ').trim();if(nt)tb.textContent=nt;}}
    }
   }catch(e){}
  }
  window.__mkWh283=tick;
  setInterval(tick,350);
  tick();
 }catch(e){}
})();

/* v305: new clears without saving, pay row loses the carton chip, bigger top buttons, entry area with name + unit list + qty */
(function(){
 try{
  if(window.__mkU305)return; window.__mkU305=1;
  function sp(el,p,v){try{if(el.style.getPropertyValue(p)===v&&el.style.getPropertyPriority(p)==='important')return;el.style.setProperty(p,v,'important')}catch(e){}}
  function rm(el){try{if(el&&el.parentNode)el.parentNode.removeChild(el)}catch(e){}}
  window.__mkKillInlineUnit=function(){};
  try{window.dataOk=function(){try{var STx=window.ST||(window.__MK&&window.__MK.ST);if(STx&&STx.prods&&STx.prods.length)return true;if(window.__CNT&&window.__CNT.map)return true;}catch(e){}return false;};}catch(e){}
  var chosen=false;
  window.__mkCqPass=false;
  document.addEventListener('input',function(ev){
   try{
    var t=ev.target;
    if(!t||t.id!=='cq')return;
    if(window.__mkCqPass)return;
    ev.stopImmediatePropagation();
   }catch(e){}
  },true);
  document.addEventListener('change',function(ev){
   try{
    var t=ev.target;
    if(!t||t.id!=='cq')return;
    window.__mkCqPass=true;
    try{t.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}
    window.__mkCqPass=false;
   }catch(e){}
  },true);
  document.addEventListener('keydown',function(ev){
   try{
    var t=ev.target;
    if(t&&t.id==='cq'&&ev.key==='Enter'){window.__mkCqPass=true;try{t.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}window.__mkCqPass=false;}
   }catch(e){}
  },true);
  document.addEventListener('click',function(ev){
   try{
    var t=ev.target; if(!t||!t.closest)return;
    var bt=t.closest('button');
    if(bt){
     var tx=(bt.innerText||'').replace(/\s+/g,' ').trim();
     if(tx==='جديدة'){ev.preventDefault();ev.stopPropagation();chosen=false;try{var A=window.__MK_A||window.A;if(A&&A.xnew)A.xnew();}catch(e){}return;}
    }
    var mu=t.closest('[data-mku305]');
    if(mu){ev.preventDefault();ev.stopPropagation();window.__mkU305unit=mu.getAttribute('data-mku305');try{var A2=window.__MK_A||window.A;if(A2&&A2.posunit)A2.posunit({u:window.__mkU305unit});}catch(e){}return;}
    if(t.closest('#pos_unit [data-a="posunit"]')){chosen=true;return;}
    if(t.closest('[data-a="poscancel"]')){chosen=false;return;}
   }catch(e){}
  },true);
  function wrapMeta(){
   try{
    window.__mkWr305=(window.__mkWr305||0)+1;
    var w=document.querySelector('.mkwin'); if(!w)return;
    var m=w.querySelector('.mkmeta'); if(!m)return;
    var wr=document.getElementById('mkwrap305');
    if(!wr){wr=document.createElement('div');wr.id='mkwrap305';wr.setAttribute('style','position:relative;height:136px;min-height:136px;overflow:visible;flex:0 0 auto;width:100%;box-sizing:border-box');if(m.parentNode)m.parentNode.insertBefore(wr,m);}
    if(m.parentNode!==wr){if(m.parentNode)m.parentNode.insertBefore(wr,m);wr.appendChild(m);}
    sp(m,'position','absolute');sp(m,'top','0');sp(m,'left','0');sp(m,'right','0');sp(m,'margin','0');
   }catch(e){}
  }
  function tick(){
   try{
    var w=document.querySelector('.mkwin'); if(!w)return;
    var lv=w.querySelectorAll('.mkp3 .mklv');
    for(var i=0;i<lv.length;i++)rm(lv[i]);
    var pay=w.querySelector('.mkp3 .mkpay');
    if(pay){sp(pay,'flex','1 1 auto');sp(pay,'display','flex');sp(pay,'overflow','visible');sp(pay,'width','auto');}
    var p1w=w.querySelector('.mkp1'); if(p1w){sp(p1w,'height','44px');sp(p1w,'min-height','44px');}
    var p3w=w.querySelector('.mkp3'); if(p3w){sp(p3w,'height','34px');sp(p3w,'min-height','34px');sp(p3w,'align-items','stretch');}
    if(pay){sp(pay,'height','34px');sp(pay,'min-height','34px');}
    var totw=w.querySelector('.mktot'); if(totw){sp(totw,'display','flex');sp(totw,'height','34px');sp(totw,'min-height','34px');sp(totw,'width','auto');sp(totw,'flex','0 0 auto');sp(totw,'min-width','104px');}
    var btns=w.querySelectorAll('button');
    for(var j=0;j<btns.length;j++){var b=btns[j];var tx=(b.innerText||'').replace(/\s+/g,' ').trim();
     if(tx==='جديدة'||tx.indexOf('حفظ')===0||tx.indexOf('استعلام')===0){
      var r=b.getBoundingClientRect();
      if(r.width>0&&r.height>0){sp(b,'height','44px');sp(b,'min-height','44px');sp(b,'font-size','13px');sp(b,'padding','0 8px');sp(b,'white-space','nowrap');}
     }}
    var pu=w.querySelector('#pos_unit');
    if(pu){
     sp(pu,'display','flex');sp(pu,'flex-direction','column');sp(pu,'gap','6px');sp(pu,'border','0');sp(pu,'padding','0');sp(pu,'margin','8px 0 4px');
     var cs=pu.querySelectorAll('button');
     for(var k=0;k<cs.length;k++){var c=cs[k];sp(c,'width','100%');sp(c,'height','40px');sp(c,'min-height','40px');sp(c,'font-size','14px');sp(c,'justify-content','center');
      if(!chosen&&c.classList.contains('on'))c.classList.remove('on');}
     var m=pu.querySelector('span.mut'); if(m)sp(m,'display','none');
    }
    var errs=[]; var allErr=w.querySelectorAll('.err');
    for(var q=0;q<allErr.length;q++){var tx2=allErr[q].textContent||'';if(tx2.indexOf('غير متاحة')>=0||tx2.indexOf('المتاح')>=0)errs.push(allErr[q]);}
    if(errs.length){
     var qIn=w.querySelector('.mkentry input[data-puq^="pos:"]');
     var qv=qIn?Number(String(qIn.value||'').replace(/[^0-9.]/g,'')):0;
     var keep=false;
     if(qv>0){
      try{var pp=String(qIn.getAttribute('data-puq')||'').split(':');var pid2=pp[1];var unit2=pp[2];
       var STq=window.ST||(window.__MK&&window.__MK.ST)||{};
       var prq=(STq.prods||[]).filter(function(x){return String(x.id)===String(pid2)})[0];
       var av=(window.__CNT&&window.__CNT.map)?window.__CNT.map[String(pid2)]:null;
       if(prq&&av!==null&&av!==undefined){var perq=Number(prq.per)||1;var base=(String(unit2)==='c')?Number(av):Number(av)*perq;keep=qv>base;}
      }catch(e){keep=true;}
     }
     for(var q2=0;q2<errs.length;q2++){if(keep&&q2===0)continue;rm(errs[q2]);}
    }
    var ent=w.querySelector('.mkentry');
    var puqAll=ent?ent.querySelectorAll('input[data-puq^="pos:"]'):null;
    var stale=document.querySelectorAll('[id^="mke2"]');
    for(var si=0;si<stale.length;si++){var st=stale[si];if(!ent||!ent.contains(st)||!puqAll||!puqAll.length)rm(st);}
    if(ent){
     var puq=ent.querySelector('input[data-puq^="pos:"]');
     var nm='';
     var bOld=ent.querySelector('.box b, b');
     if(bOld)nm=(bOld.textContent||'').trim();
     var box=document.getElementById('mke305');
     if(puq){
      var parts=String(puq.getAttribute('data-puq')||'').split(':');
      var pid=parts[1]||'';
      var STp=window.ST||(window.__MK&&window.__MK.ST)||{};
      var pr=(STp.prods||[]).filter(function(x){return String(x.id)===String(pid)})[0];
      var per=pr?(Number(pr.per)||1):1;
      if(!nm&&pr)nm=pr.name||'';
      if(!box){box=document.createElement('div');box.id='mke305';box.setAttribute('style','display:flex;flex-direction:column;gap:6px;margin:8px 0 6px;width:100%;box-sizing:border-box');var anchor=ent.querySelector('.mkrow97'); if(anchor&&anchor.parentNode===ent){ent.insertBefore(box,anchor.nextSibling);}else{ent.appendChild(box);}}
      var want=nm+'|'+(per>1?'2':'1')+'|'+String(window.__mkU305unit||'');
      if(box.getAttribute('data-sig')!==want){
       box.setAttribute('data-sig',want);
       var h='';
       if(nm)h+='<div style="font-size:15px;font-weight:800;color:#0a0c26;line-height:1.3;text-align:right">'+nm+'</div>';
       h+='<div style="display:flex;gap:6px;align-items:stretch">';
       h+='<div style="display:flex;gap:6px;flex:1 1 auto;min-width:0">';
       h+='<button type="button" data-mku305="c" class="chip'+((window.__mkU305unit==='c')?' on':'')+'" style="flex:1 1 0;min-width:0;height:38px;justify-content:center;font-size:13.5px">كرتونة</button>';
       if(per>1)h+='<button type="button" data-mku305="p" class="chip'+((window.__mkU305unit==='p')?' on':'')+'" style="flex:1 1 0;min-width:0;height:38px;justify-content:center;font-size:13.5px">قطعة</button>';
       h+='</div>';
       h+='<div id="mkq305" style="flex:0 0 96px;min-width:0;display:flex"></div>';
       h+='</div>';
       box.innerHTML=h;
      }
      var qs=document.getElementById('mkq305');
      if(qs&&puq&&puq.parentNode!==qs){try{qs.appendChild(puq);}catch(e){}}
      if(puq){sp(puq,'height','38px');sp(puq,'width','100%');sp(puq,'text-align','center');puq.setAttribute('placeholder','الكمية');}
     } else if(box) rm(box);
     var mutl=ent.querySelectorAll('.mut');
     for(var mi=0;mi<mutl.length;mi++){var mu=mutl[mi];var mtx=(mu.textContent||'').trim();if(mtx==='كرتونة'||mtx==='قطعة'){var pw=mu.parentNode;if(pw&&!pw.querySelector('input')){sp(mu,'display','none');sp(pw,'display','none');}}}
    }
   }catch(e){}
  }
  window.__mkWh305=function(){wrapMeta();tick();};
  function quick(){
   try{
    wrapMeta();
    var w=document.querySelector('.mkwin'); if(!w)return;
    var lv=w.querySelectorAll('.mkp3 .mklv'); for(var i=0;i<lv.length;i++)rm(lv[i]);
    var p1w=w.querySelector('.mkp1'); if(p1w){sp(p1w,'height','44px');sp(p1w,'min-height','44px');}
    var p3w=w.querySelector('.mkp3'); if(p3w){sp(p3w,'height','34px');sp(p3w,'min-height','34px');}
    var totq=w.querySelector('.mktot'); if(totq){sp(totq,'display','flex');sp(totq,'height','34px');sp(totq,'min-height','34px');sp(totq,'flex','0 0 auto');sp(totq,'min-width','104px');}
    var m2=w.querySelector('.mkmeta'); if(m2){sp(m2,'gap','0');
     var e2=m2.querySelector('.mkp2'); if(e2){sp(e2,'display','flex');sp(e2,'height','0');sp(e2,'min-height','0');sp(e2,'margin','0');sp(e2,'padding','0');sp(e2,'overflow','hidden');sp(e2,'border','0');}}
   }catch(e){}
  }
  try{new MutationObserver(quick).observe(document.body,{childList:true,subtree:true});}catch(e){}
  try{var prev276=window.__mkWh276; window.__mkWh276=function(){try{if(prev276)prev276();}catch(e){}tick();};}catch(e){}
  setInterval(tick,350);
  wrapMeta();
  tick();
 }catch(e){}
})();
