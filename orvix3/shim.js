// Orvix 3 local engine: real Orvix SQL on PGlite (in-browser Postgres) + PostgREST-style fetch shim.
import {PGlite} from './pglite/index.js';
import {pgcrypto} from './pglite/contrib/pgcrypto.js';
const ADMIN='00000000-0000-0000-0000-000000000001';
const ID=/^[A-Za-z_][A-Za-z0-9_]*$/;
const q=s=>{if(!ID.test(s))throw new Error('bad identifier '+s);return '"'+s+'"'};
export const SBHOST='zoexikmlibhtibyngwcy.supabase.co';
let db=null,ready=null,onProg=()=>{};
export function setProgress(f){onProg=f}
async function build(){
  onProg('تجهيز قاعدة البيانات لأول مرة (مرة واحدة فقط)…');
  const sc=await (await fetch('./schema.json')).json();
  // wipe any half-built state from an interrupted first boot, so this is always a clean build
  for(const x of ['drop publication if exists supabase_realtime','drop schema if exists public cascade','drop schema if exists auth cascade','drop schema if exists storage cascade','create schema public','grant all on schema public to public']){try{await db.exec(x)}catch(e){console.warn('reset',e.message)}}
  try{await db.exec(sc.pre)}catch(e){console.warn('pre',e.message);throw e}
  const n=sc.stmts.length;let i=0;
  for(const s of sc.stmts){try{await db.exec(s)}catch(e){console.warn('schema stmt',e.message)}
    if(++i%20==0)onProg('تجهيز قاعدة البيانات… '+Math.round(i*100/n)+'%')}
  await db.exec("insert into auth.users(id,email,email_confirmed_at) values('"+ADMIN+"','admin@orvix3.local',now()) on conflict do nothing");
  await db.exec("insert into public.profiles(id,role,name,active) values('"+ADMIN+"','admin','المدير',true) on conflict (id) do update set role='admin'");
  await db.exec("insert into public.settings(id) values(1) on conflict do nothing").catch(()=>{});
  await db.exec("create table if not exists public.local_meta(k text primary key,v text)");
  await db.exec("insert into public.local_meta values('built','1') on conflict do nothing");
}

async function readV3(){
  try{
    if(!indexedDB.databases)return null;
    const dbs=await indexedDB.databases();if(!dbs.some(d=>d.name==='orvix_admin_local'))return null;
    const idb=await new Promise((ok,no)=>{const r=indexedDB.open('orvix_admin_local');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
    const out={};
    for(const n of ['products','suppliers','buys','payments','expenses','cats','moves','customers','sales','returns','reps','counts','edits']){
      if(!idb.objectStoreNames.contains(n))continue;
      out[n]=await new Promise(ok=>{const q=idb.transaction(n).objectStore(n).getAll();q.onsuccess=()=>ok(q.result);q.onerror=()=>ok([])});
    }
    idb.close();
    const has=Object.values(out).some(a=>a.length);return has?out:null;
  }catch(e){return null}
}
async function importV3(old){
  // safety copy first
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(old)],{type:'application/json'}));a.download='orvix3-v3-data-backup.json';document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),2000)}catch(e){}
  const cols=async t=>new Set((await db.query("select column_name from information_schema.columns where table_schema='public' and table_name=$1",[t])).rows.map(r=>r.column_name));
  let cnt={};
  for(const [t,rows] of [['suppliers',old.suppliers],['customers',old.customers],['products',old.products]]){
    if(!rows||!rows.length)continue;const cs=await cols(t);cnt[t]=0;
    for(const r of rows){
      const o={};for(const k in r){if(cs.has(k)&&k!=='id'&&r[k]!==null&&r[k]!==undefined&&typeof r[k]!=='object')o[k]=r[k]}
      if(!o.name)continue;
      try{await db.query(`insert into public.${q(t)}(${Object.keys(o).map(q).join(',')}) select ${Object.keys(o).map(q).join(',')} from json_populate_record(null::public.${q(t)},$1::json)`,[JSON.stringify(o)]);cnt[t]++}catch(e){console.warn('v3 import',t,e.message)}
    }
  }
  await db.exec("insert into public.local_meta values('v3import',$$"+JSON.stringify(cnt)+"$$) on conflict do nothing");
  window.__v3import=cnt;
}
const DBNAME='orvix3db';
function delIdb(n){return new Promise(ok=>{try{const r=indexedDB.deleteDatabase(n);r.onsuccess=r.onerror=r.onblocked=()=>ok()}catch(e){ok()}})}
export async function resetLocal(){await delIdb('/pglite/'+DBNAME);await delIdb('/pglite/orvix3');await delIdb('pglite-'+DBNAME);try{localStorage.removeItem('o3_db_ok')}catch(e){}}
export function init(){
  if(ready)return ready;
  ready=(async()=>{
    let fresh=false;try{fresh=localStorage.getItem('o3_db_ok')!=='1'}catch(e){}
    const opts={extensions:{pgcrypto}};
    let seeded=false;
    if(fresh){
      onProg('تنزيل ملفات القاعدة (مرة واحدة)…');
      await resetLocal();
      try{const r=await fetch('./seed.tgz');if(r.ok){opts.loadDataDir=await r.blob();seeded=true}}catch(e){console.warn('seed',e)}
    }
    onProg(seeded?'تشغيل القاعدة (مرة واحدة)…':'تشغيل المحرك…');
    await new Promise(r=>setTimeout(r,30));
    db=new PGlite('idb://'+DBNAME,opts);
    await db.waitReady;
    if(fresh){
      let built=false;
      try{const r=await db.query("select v from public.local_meta where k='built'");built=r.rows.length>0}catch(e){}
      if(!built)await build();
      onProg('نقل بيانات النسخة القديمة…');
      const old=await readV3();if(old)await importV3(old);
      await db.syncToFs();
      try{localStorage.setItem('o3_db_ok','1')}catch(e){}
    }
    await db.exec('set search_path = "$user", public, extensions');
    onProg('');
    window.__db=db;
    return db;
  })();
  ready.catch(()=>{ready=null});
  return ready;
}
const fnCache={};
async function fnInfo(name,keys){
  const key=name+'|'+keys.slice().sort().join(',');
  if(fnCache[key])return fnCache[key];
  const r=await db.query(`select p.proretset, p.proargnames, p.pronargs, p.pronargdefaults, p.prorettype::regtype::text rt, (select array_agg(format_type(t,null)) from unnest(p.proargtypes) t) ats
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=$1`,[name]);
  let best=null;
  for(const row of r.rows){
    const names=(row.proargnames||[]).slice(0,row.pronargs);
    if(!keys.every(k=>names.includes(k)))continue;
    const req=row.pronargs-row.pronargdefaults;
    if(names.slice(0,req).some(n=>!keys.includes(n)))continue;
    if(!best||row.pronargs<best.pronargs)best={...row,names};
  }
  if(!best){ // zero-arg or unnamed
    const z=r.rows.find(x=>x.pronargs===0);if(z)best={...z,names:[]};
  }
  if(!best)throw Object.assign(new Error('Could not find the function public.'+name),{status:404});
  return fnCache[key]=best;
}
function parseFilters(sp,params){
  const where=[];let or=null;
  for(const [k,v] of sp){
    if(['select','order','limit','offset','on_conflict','columns'].includes(k))continue;
    if(k==='or'){or=v;continue}
    where.push(cond(k,v,params));
  }
  if(or){
    let inner=or.trim();if(inner[0]==='(')inner=inner.slice(1,-1);
    const parts=[];let d=0,cur='';
    for(const ch of inner){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&d===0){parts.push(cur);cur=''}else cur+=ch}
    if(cur)parts.push(cur);
    const cs=parts.map(p=>{const i=p.indexOf('.');return cond(p.slice(0,i),p.slice(i+1),params)});
    if(cs.length)where.push('('+cs.join(' or ')+')');
  }
  return where;
}
function cond(col,v,params){
  const c=q(col);
  const i=v.indexOf('.');const op=v.slice(0,i),val=v.slice(i+1);
  let neg=false,o=op;
  if(op==='not'){const j=val.indexOf('.');neg=true;o=val.slice(0,j);return '(not '+cond2(c,o,val.slice(j+1),params)+')'}
  return cond2(c,o,val,params);
}
function cond2(c,o,val,params){
  const P=x=>{params.push(x);return '$'+params.length};
  switch(o){
    case 'eq':return `${c}=${P(val)}`;
    case 'neq':return `${c}<>${P(val)}`;
    case 'gt':return `${c}>${P(val)}`;
    case 'gte':return `${c}>=${P(val)}`;
    case 'lt':return `${c}<${P(val)}`;
    case 'lte':return `${c}<=${P(val)}`;
    case 'like':return `${c}::text like ${P(val.replace(/\*/g,'%'))}`;
    case 'ilike':return `${c}::text ilike ${P(val.replace(/\*/g,'%'))}`;
    case 'is':return `${c} is ${/^(null|true|false)$/i.test(val)?val:'null'}`;
    case 'in':{const l=val.replace(/^\(|\)$/g,'');const arr=l.length?l.split(',').map(s=>s.replace(/^"|"$/g,'')):[];return `${c}::text = any(${P(arr)}::text[])`}
    default:throw new Error('unsupported filter '+o);
  }
}
function orderBy(s){
  if(!s)return '';
  return ' order by '+s.split(',').map(p=>{const a=p.split('.');let r=q(a[0]);for(const x of a.slice(1)){if(x==='desc')r+=' desc';else if(x==='asc')r+=' asc';else if(x==='nullsfirst')r+=' nulls first';else if(x==='nullslast')r+=' nulls last'}return r}).join(',');
}
function selList(s){
  if(!s||s==='*')return '*';
  return s.split(',').map(x=>x.trim()).filter(x=>ID.test(x)).map(q).join(',')||'*';
}
function pgErr(e){
  const m=(e&&e.message)||String(e);
  const st=/duplicate key|violates/.test(m)?409:/not allowed|permission|forbidden/i.test(m)?403:400;
  return {status:st,body:{message:m,code:e&&e.code||'P0001',details:e&&e.detail||null,hint:e&&e.hint||null}};
}
const nnCache={};
async function notNull(t){if(nnCache[t])return nnCache[t];const r=await db.query("select column_name from information_schema.columns where table_schema='public' and table_name=$1 and is_nullable='NO'",[t]);return nnCache[t]=new Set(r.rows.map(x=>x.column_name))}
function dropNulls(o,nn){const r={};for(const k in o){if(o[k]===null&&nn.has(k))continue;r[k]=o[k]}return r}
async function rest(method,table,sp,bodyText,headers){
  const prefer=(headers.prefer||headers.Prefer||'');
  const params=[];
  if(method==='GET'){
    const w=parseFilters(sp,params);
    let sql=`select coalesce(json_agg(t),'[]'::json) j from (select ${selList(sp.get('select'))} from ${q(table)}${w.length?' where '+w.join(' and '):''}${orderBy(sp.get('order'))}`;
    if(sp.get('limit'))sql+=' limit '+(parseInt(sp.get('limit'))||0);
    if(sp.get('offset'))sql+=' offset '+(parseInt(sp.get('offset'))||0);
    sql+=') t';
    const r=await db.query(sql,params);
    let out=r.rows[0].j;
    const res={status:200,body:out,headers:{}};
    if(/count=exact/.test(prefer)){const c=await db.query(`select count(*)::int n from ${q(table)}${w.length?' where '+w.join(' and '):''}`,params);res.headers['content-range']='0-'+Math.max(0,out.length-1)+'/'+c.rows[0].n}
    return res;
  }
  const rep=/return=representation/.test(prefer);
  let body=bodyText?JSON.parse(bodyText):null;
  if(body&&method!=='DELETE'){const nn=await notNull(table);body=Array.isArray(body)?body.map(o=>dropNulls(o,nn)):dropNulls(body,nn)}
  if(method==='POST'){
    const arr=Array.isArray(body)?body:[body];
    const keys=[...new Set(arr.flatMap(o=>Object.keys(o)))];
    if(!keys.length){const r=await db.query(`insert into ${q(table)} default values returning *`);return {status:rep?201:201,body:rep?r.rows:null}}
    // only keys present are inserted; defaults apply to the rest
    const cols=keys.map(q).join(',');
    let conflict='';
    if(/resolution=merge-duplicates/.test(prefer)&&sp.get('on_conflict')){const oc=sp.get('on_conflict').split(',').map(q).join(',');conflict=` on conflict (${oc}) do update set ${keys.filter(k=>!sp.get('on_conflict').split(',').includes(k)).map(k=>q(k)+'=excluded.'+q(k)).join(',')}`}
    else if(/resolution=ignore-duplicates/.test(prefer))conflict=' on conflict do nothing';
    const sql=`with ins as (insert into ${q(table)}(${cols}) select ${cols} from json_populate_recordset(null::${q(table)},$1::json)${conflict} returning *) select coalesce(json_agg(ins),'[]'::json) j from ins`;
    const r=await db.query(sql,[JSON.stringify(arr)]);
    return {status:201,body:rep?r.rows[0].j:null};
  }
  if(method==='PATCH'){
    const keys=Object.keys(body);
    const w=parseFilters(sp,params);
    params.push(JSON.stringify(body));const bp='$'+params.length;
    const set=keys.map(k=>`${q(k)}=r.${q(k)}`).join(',');
    const sql=`with up as (update ${q(table)} set ${set} from json_populate_record(null::${q(table)},${bp}::json) r${w.length?' where '+w.map(x=>x).join(' and '):''} returning ${q(table)}.*) select coalesce(json_agg(up),'[]'::json) j from up`;
    const r=await db.query(sql,params);
    return {status:200,body:rep?r.rows[0].j:null};
  }
  if(method==='DELETE'){
    const w=parseFilters(sp,params);
    const sql=`with d as (delete from ${q(table)}${w.length?' where '+w.join(' and '):''} returning *) select coalesce(json_agg(d),'[]'::json) j from d`;
    const r=await db.query(sql,params);
    return {status:200,body:rep?r.rows[0].j:null};
  }
  throw new Error('unsupported method '+method);
}
async function rpc(name,bodyText){
  const body=bodyText?JSON.parse(bodyText):{};
  const keys=Object.keys(body||{});
  const f=await fnInfo(name,keys);
  const args=[],params=[];
  keys.forEach(k=>{const idx=f.names.indexOf(k);const t=f.ats[idx];params.push(JSON.stringify(body[k]));const p='$'+params.length;
    if(t==='json'||t==='jsonb')args.push(`${q(k)} => (${p}::jsonb)::${t}`);
    else if(/\[\]$/.test(t))args.push(`${q(k)} => (select array_agg(x) from jsonb_array_elements_text(${p}::jsonb) x)::${t}`);
    else args.push(`${q(k)} => (${p}::jsonb->>0)::${t}`)});
  // scalar json value: use jsonb_build_array to unwrap
  const call=`public.${q(name)}(${args.join(',')})`;
  let sql;
  // wrap each param as a one-element array so ->>0 works for scalars
  const wrapped=params.map(p=>p);
  const prm=keys.map(k=>JSON.stringify([body[k]]));
  const args2=keys.map((k,i)=>{const idx=f.names.indexOf(k);const t=f.ats[idx];const p='$'+(i+1);
    if(t==='json'||t==='jsonb')return `${q(k)} => (${p}::jsonb->0)::${t}`;
    if(/\[\]$/.test(t))return `${q(k)} => (select array_agg(x) from jsonb_array_elements_text(${p}::jsonb->0) x)::${t}`;
    return `${q(k)} => (${p}::jsonb->>0)::${t}`});
  const call2=`public.${q(name)}(${args2.join(',')})`;
  if(f.proretset)sql=`select coalesce(json_agg(t),'[]'::json) j from ${call2} t`;
  else if(f.rt==='void')sql=`select ${call2}, null::json j`;
  else sql=`select to_json(${call2}) j`;
  const r=await db.query(sql,prm);
  return {status:200,body:f.rt==='void'?null:r.rows[0].j};
}
const SESS=()=>({access_token:'local-admin',token_type:'bearer',expires_in:315360000,refresh_token:'local',user:{id:ADMIN,email:'admin@orvix3.local',role:'authenticated',user_metadata:{name:'المدير'}}});
export async function handle(url,opt){
  const u=new URL(url);const method=(opt&&opt.method||'GET').toUpperCase();
  const headers={};if(opt&&opt.headers){const h=opt.headers;if(h.forEach&&!Array.isArray(h))h.forEach((v,k)=>headers[k.toLowerCase()]=v);else for(const k in h)headers[k.toLowerCase()]=h[k]}
  const bodyText=opt&&opt.body&&typeof opt.body==='string'?opt.body:null;
  try{
    await init();
    const p=u.pathname;
    if(p.startsWith('/auth/v1/')){
      if(/token|signup|verify/.test(p))return {status:200,body:SESS()};
      if(/user/.test(p))return {status:200,body:SESS().user};
      return {status:200,body:{}};
    }
    if(p.startsWith('/storage/v1/'))return await storage(p,method,opt);
    let m=/^\/rest\/v1\/rpc\/([A-Za-z0-9_]+)/.exec(p);
    if(m){const r=await rpc(m[1],bodyText);await db.syncToFs();return r}
    m=/^\/rest\/v1\/([A-Za-z0-9_]+)/.exec(p);
    if(m){const r=await rest(method,m[1],u.searchParams,bodyText,headers);if(method!=='GET')await db.syncToFs();return r}
    return {status:404,body:{message:'not found'}};
  }catch(e){console.warn('local api error',url,e);return pgErr(e)}
}
// ---- media (product images) kept in a simple IndexedDB store readable by the service worker
function mediaDB(){return new Promise((res,rej)=>{const r=indexedDB.open('orvix3-media',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function mput(k,blob){const d=await mediaDB();return new Promise((res,rej)=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(blob,k);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)})}
async function mdel(k){const d=await mediaDB();return new Promise(res=>{const t=d.transaction('f','readwrite');t.objectStore('f').delete(k);t.oncomplete=()=>res()})}
async function mlist(){const d=await mediaDB();return new Promise(res=>{const t=d.transaction('f');const r=t.objectStore('f').getAllKeys();r.onsuccess=()=>res(r.result)})}
async function storage(p,method,opt){
  let m;
  if(m=/^\/storage\/v1\/object\/list\/media/.exec(p)){const ks=await mlist();return {status:200,body:ks.map(k=>({name:k,id:k,metadata:{}}))}}
  if(m=/^\/storage\/v1\/object\/media\/(.+)$/.exec(p)){
    const k=decodeURIComponent(m[1]);
    if(method==='DELETE'){await mdel(k);return {status:200,body:{}}}
    let b=opt.body;if(!(b instanceof Blob)){if(b instanceof FormData){b=b.get('') || [...b.values()][0]}else b=new Blob([b])}
    await mput(k,b);return {status:200,body:{Key:'media/'+k}};
  }
  if(/^\/storage\/v1\/bucket\/media/.test(p))return {status:200,body:{id:'media',name:'media',public:true}};
  return {status:200,body:{}};
}
export function install(){
  const real=window.fetch.bind(window);
  window.fetch=function(input,opt){
    const url=typeof input==='string'?input:(input&&input.url)||'';
    if(url.includes(SBHOST)){
      return handle(url,opt).then(r=>{
        const h=new Headers({'Content-Type':'application/json'});for(const k in (r.headers||{}))h.set(k,r.headers[k]);
        return new Response(r.body==null||r.status===204?'':JSON.stringify(r.body),{status:r.status,headers:h});
      });
    }
    return real(input,opt);
  };
}
