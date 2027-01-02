/* sale-900 — شاشة فاتورة المبيعات، مبنية من الأول.
   قواعد:
   - الشاشة بتترسم مرة واحدة (innerHTML مرة واحدة بس عند أول فتح).
   - بعد كده كل حاجة بتتغير في مكانها: textContent / className / value فقط.
   - مفيش setInterval ولا MutationObserver.
   - منطق البيع نفسه من التطبيق (A.xsave / A.xpay / A.xu / A.xrm) — الشاشة شكل بس.
*/
(function () {
  if (window.__SALE900) return;
  window.__SALE900 = 1;

  var MK = window.__MK || {};
  function STx() { return (window.__MK && window.__MK.ST) || window.ST || null; }
  function Xx() { return (window.__MK && window.__MK.X) || window.X || null; }
  function Ax() { return (window.__MK && window.__MK.A) || window.A || (window.__MK_A || null); }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function num(x) {
    var v = Number(x || 0);
    if (!isFinite(v)) v = 0;
    var s = v.toFixed(2);
    if (s.slice(-3) === '.00') s = s.slice(0, -3);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return p.join('.');
  }
  /* ---------- بحث عربي متسامح (همزات/تاء مربوطة/ى/تشكيل + النقط كاحتياطي) ---------- */
  var _ARC = {};
  function arn(s) {
    var k = String(s == null ? '' : s);
    if (_ARC[k] !== undefined) return _ARC[k];
    var r = k.toLowerCase()
      .replace(/[\u0623\u0625\u0622\u0671\u0672\u0673\u0675]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A').replace(/\u0624/g, '\u0648')
      .replace(/\u0629/g, '\u0647')
      .replace(/[\u064B-\u0656\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[^\w\u0600-\u06FF0-9]+/g, ' ')
      .replace(/\s+/g, ' ').trim();
    _ARC[k] = r;
    return r;
  }
  function ard(s) {
    return arn(s).replace(/[\u0628\u062A\u062B]/g, '\u0628').replace(/[\u062C\u062D\u062E]/g, '\u062D')
      .replace(/[\u062F\u0630]/g, '\u062F').replace(/[\u0631\u0632]/g, '\u0631')
      .replace(/[\u0633\u0634]/g, '\u0633').replace(/[\u0635\u0636]/g, '\u0635')
      .replace(/[\u0637\u0638]/g, '\u0637').replace(/[\u0639\u063A]/g, '\u0639')
      .replace(/[\u0641\u0642]/g, '\u0641');
  }
  function ahas(hay, q) {
    var t = arn(q);
    if (!t) return true;
    if (arn(hay).indexOf(t) >= 0) return true;
    return ard(hay).indexOf(ard(q)) >= 0;
  }

  function prod(id) {
    var st = STx(); if (!st || !st.prods) return null;
    for (var i = 0; i < st.prods.length; i++) if (String(st.prods[i].id) === String(id)) return st.prods[i];
    return null;
  }
  var UNAMES900 = { c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة', d: 'دستة' };
  function unitName(u) { var k = String(u || ''); return UNAMES900[k] || k; }
  function brk(p, pcs) {
    var us = null;
    try { if (window.__U4 && window.__U4.unitsOf) us = window.__U4.unitsOf(p); } catch (e) {}
    if (!us || !us.length) us = unitsOf(p);
    us = (us || []).slice().sort(function (a, b) { return (Number(b.pieces) || 0) - (Number(a.pieces) || 0); });
    if (!us.length) us = [{ unit: 'p', pieces: 1 }];
    var left = Math.max(0, Math.round(Number(pcs) || 0)), parts = [];
    for (var i = 0; i < us.length; i++) {
      var sz = Number(us[i].pieces) || 1;
      var q = Math.floor(left / sz);
      left -= q * sz;
      if (q > 0) {
        var nm = unitName(us[i].unit);
        try { if (typeof window.__UL === 'function') nm = window.__UL(us[i].unit); } catch (e) {}
        parts.push(q + ' ' + nm);
      }
    }
    if (!parts.length) {
      var last = unitName(us[us.length - 1].unit);
      try { if (typeof window.__UL === 'function') last = window.__UL(us[us.length - 1].unit); } catch (e) {}
      parts.push('0 ' + last);
    }
    return parts.join(' + ');
  }
  function unitsRaw(p) {
    var raw = null;
    try { if (window.__U4 && window.__U4.unitsOf) raw = window.__U4.unitsOf(p); } catch (e) {}
    return raw;
  }
  function unitsReady(p) { var r = unitsRaw(p); return !!(r && r.length); }
  function unitsOf(p) {
    if (!p) return [];
    var raw = unitsRaw(p);
    var out = [], seen = {};
    if (raw && raw.length) {
      for (var i = 0; i < raw.length; i++) {
        var u = raw[i] && raw[i].unit;
        if (!u || seen[u]) continue;
        seen[u] = 1;
        out.push({ unit: u, pieces: Number(raw[i].pieces) || 1 });
      }
    }
    if (!out.length) {
      var per = Number(p.per || 1);
      if (per > 1) out.push({ unit: 'c', pieces: per });
      out.push({ unit: 'p', pieces: 1 });
    }
    out.sort(function (a, b) { return Number(b.pieces) - Number(a.pieces); });
    return out;
  }
  function priceOf(p, u) {
    if (!p) return 0;
    try { if (typeof window.posPrice95 === 'function') { var v = window.posPrice95(p, u); if (v != null && isFinite(Number(v))) return Number(v); } } catch (e) {}
    try { if (typeof window.WP === 'function') { var w = window.WP(p, u); if (w != null && isFinite(Number(w))) return Number(w); } } catch (e) {}
    return Number(u === 'c' ? p.carton_price : p.piece_price) || 0;
  }
  function whPieces(p) {
    if (!p) return 0;
    try {
      var W = window.__WH || {};
      if (S.whready && S.whstock) {
        var v = S.whstock[String(p.id)];
        return (v === undefined || v === null) ? 0 : Number(v) || 0;
      }
      if (W.id && typeof window.__PSTK === 'function') {
        var q = Number(window.__PSTK(p));
        if (isFinite(q)) return q;
      }
    } catch (e) {}
    return Number(p.stock) || 0;
  }

  function loadWhStock(then) {
    var W = window.__WH || {};
    var id = W.id;
    if (!id) { S.whstock = null; S.whready = 0; S.whloadedFor = null; if (then) then(); return; }
    if (String(S.whloadedFor) === String(id) && S.whready) { if (then) then(); return; }
    S.whloadedFor = id;
    var api = window.api || null;
    if (!api) { S.whready = 0; S.whstock = null; if (then) then(); return; }
    try {
      api('/rest/v1/product_stock?warehouse_id=eq.' + encodeURIComponent(id) + '&select=product_id,qty').then(function (rows) {
        var m = {};
        (rows || []).forEach(function (r) { m[String(r.product_id)] = Number(r.qty) || 0; });
        S.whstock = m; S.whready = 1;
        if (then) then();
      }).catch(function () { S.whready = 0; S.whstock = null; if (then) then(); });
    } catch (e) { S.whready = 0; S.whstock = null; if (then) then(); }
  }

  function stockOf(p) {
    try { if (typeof window.__WH201 === 'function') return window.__WH201(p, p.stock); } catch (e) {}
    return p ? p.stock : '';
  }
  function whName() {
    try {
      var W = window.__WH;
      if (W && W.list && W.list.length) {
        for (var i = 0; i < W.list.length; i++) if (String(W.list[i].id) === String(W.id)) return W.list[i].name;
        return W.list[0].name;
      }
    } catch (e) {}
    return 'المخزن الرئيسي';
  }
  function nowLabel() {
    var d = new Date();
    function z(n) { return (n < 10 ? '0' : '') + n; }
    return z(d.getHours()) + ':' + z(d.getMinutes()) + ' ' + z(d.getDate()) + '/' + z(d.getMonth() + 1);
  }
  function nv() { var x = Xx(); return x ? x.nv : null; }
  function sumTotal(b) {
    var t = 0, l = (b && b.items) || [];
    for (var i = 0; i < l.length; i++) t += Number(l[i].q || 0) * Number(l[i].price || 0);
    return t;
  }
  function normalizeQty(v) {
    var n = Number(String(v == null ? '' : v).replace(/[^\d.\-]/g, ''));
    if (!isFinite(n) || n < 0) n = 0;
    return Math.round(n * 1000) / 1000;
  }

  /* the app's global sheets repaint buttons at runtime, so the colours are set inline with !important */
  var TONE = {
    navy: ['#1e2a78', '#fff', '#1e2a78'],
    white: ['#ffffff', '#0b1020', '#d7dcee'],
    gold: ['linear-gradient(180deg,#f7cf63,#e0a11a)', '#3a2600', '#e0a11a'],
    ok: ['#0f7a4d', '#ffffff', '#0f7a4d']
  };
  function setTone(el, tone) {
    if (!el || !TONE[tone]) return;
    var t = TONE[tone];
    try {
      if (el.style.getPropertyValue('background') !== t[0] || el.style.getPropertyPriority('background') !== 'important') el.style.setProperty('background', t[0], 'important');
      if (el.style.getPropertyValue('color') !== t[1] || el.style.getPropertyPriority('color') !== 'important') el.style.setProperty('color', t[1], 'important');
      if (el.style.getPropertyValue('border-color') !== t[2] || el.style.getPropertyPriority('border-color') !== 'important') el.style.setProperty('border-color', t[2], 'important');
      if (tone === 'navy' || tone === 'gold' || tone === 'ok') { if (el.style.getPropertyValue('font-weight') !== '800') el.style.setProperty('font-weight', '800'); }
    } catch (e) {}
  }

  /* ---------- state that belongs to the screen only ---------- */
  var S = {
    whstock: null,    // {pid: pieces} للمخزن المختار
    whready: 0,
    whloadedFor: null,
    mounted: 0,
    root: null,
    cards: {},        // pid -> node
    order: [],        // pids in display order
    entry: null,      // {p, u, q}
    sugg: [],
    suggIx: 0,
    min: 0
  };

  var CSS = [
    '#sale900{position:fixed!important;inset:0!important;z-index:940!important;background:#fff!important;display:flex!important;flex-direction:column!important;direction:rtl!important;',
    'font-family:system-ui,"Segoe UI",Tahoma,Arial,sans-serif;color:#0b1020;box-sizing:border-box!important;overflow:hidden!important;margin:0!important;padding:0!important}',
    '#sale900 *{box-sizing:border-box!important}',
    '#sale900 input:focus,#sale900 button:focus{outline:none!important;box-shadow:none!important}',
    '#sale900 input{outline:none!important}',
    '#sale900 .s9head{flex:0 0 auto!important;display:flex!important;align-items:center!important;gap:6px!important;padding:6px 8px!important;border-bottom:1px solid #e6e9f4!important;background:#fff!important;height:46px!important}',
    '#sale900 .s9title{font-weight:800!important;font-size:15px!important;color:#0b1020!important;background:none!important;border:0!important;padding:0!important}',
    '#sale900 .s9sp{flex:1 1 auto!important}',
    '#sale900 .s9hbtn{width:34px!important;height:30px!important;min-height:0!important;border-radius:9px!important;border:1px solid #d7dcee!important;background:#fff!important;font-size:15px!important;line-height:1!important;',
    'color:#0b1020!important;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font-weight:700!important}',
    '#sale900 .s9hbtn.ok{background:#0f7a4d!important;border-color:#0f7a4d!important;color:#fff!important;font-weight:800!important}',
    '#sale900 .s9body{flex:0 0 auto!important;padding:6px 8px 0!important;display:flex!important;flex-direction:column!important;gap:6px!important;background:#fff!important}',
    '#sale900 .s9row{display:flex!important;gap:6px!important}',
    '#sale900 .s9b{flex:1 1 0!important;min-width:0!important;width:auto!important;height:40px!important;min-height:0!important;border-radius:11px!important;border:1px solid #d7dcee!important;background:#fff!important;color:#0b1020!important;',
    'font-size:13.5px!important;font-weight:700!important;font-family:inherit!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0 6px!important;margin:0!important}',
    '#sale900 .s9b.navy{background:#1e2a78!important;border-color:#1e2a78!important;color:#fff!important}',
    '#sale900 .s9b.gold{background:linear-gradient(180deg,#f7cf63,#e0a11a)!important;border-color:#e0a11a!important;color:#3a2600!important}',
    '#sale900 .s9b.sm{height:34px!important;font-size:12.5px!important;font-weight:600!important}',
    '#sale900 .s9cbal{display:none;font-size:11px;font-weight:700;margin:2px 2px 4px;padding:0 2px}',
    '#sale900 .s9cust{width:100%!important;height:38px!important;min-height:0!important;border-radius:11px!important;border:1px solid #d7dcee!important;background:#fff!important;padding:0 10px!important;',
    'font-size:13px!important;font-family:inherit!important;color:#0b1020!important;margin:0!important}',
    '#sale900 .s9meta{display:flex!important;align-items:center!important;gap:8px!important;font-size:11.5px!important;color:#5b6480!important;padding:0 2px!important;height:18px!important;background:#fff!important}',
    '#sale900 .s9wh{border:0!important;background:transparent!important;font-family:inherit!important;font-size:11.5px!important;color:#1e2a78!important;font-weight:700!important;padding:0!important;height:auto!important;min-height:0!important;flex:0 0 50%!important;width:50%!important;max-width:50%!important;text-align:start!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#sale900 .s9meta .s9sp{display:none!important}',
    '#sale900 .s9pay{display:flex!important;gap:6px!important}',
    '#sale900 .s9pay .s9b{height:34px!important;font-size:13px!important}',
    '#sale900 .s9search{display:flex!important;gap:6px!important;align-items:center!important}',
    '#sale900 .s9cam{width:42px!important;height:40px!important;min-height:0!important;flex:0 0 42px!important;border-radius:11px!important;border:1px solid #d7dcee!important;background:#fff!important;font-size:17px!important;padding:0!important}',
    '#sale900 .s9q{flex:1 1 auto!important;width:auto!important;min-width:0!important;height:40px!important;min-height:0!important;border-radius:11px!important;border:1px solid #d7dcee!important;background:#fff!important;padding:0 10px!important;',
    'font-size:13.5px!important;font-family:inherit!important;color:#0b1020!important;margin:0!important}',
    '#sale900 .s9entry{flex:0 0 auto!important;height:78px!important;margin:6px 8px 0!important;border:1px dashed #dfe3f0!important;border-radius:12px!important;padding:5px 7px!important;',
    'display:flex!important;flex-direction:column!important;justify-content:center!important;gap:4px!important;overflow:hidden!important;background:#fbfcff!important}',
    '#sale900 .s9en{display:flex!important;align-items:center!important;gap:6px!important;height:20px!important}',
    '#sale900 .s9enname{flex:1 1 auto!important;min-width:0!important;font-size:12.5px!important;font-weight:700!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#sale900 .s9enx{width:22px!important;height:20px!important;min-height:0!important;border-radius:7px!important;border:0!important;background:#fde1df!important;color:#a12622!important;font-size:11px!important;padding:0!important;line-height:1!important}',
    '#sale900 .s9en2{display:flex!important;align-items:center!important;gap:6px!important;height:36px!important}',
    '#sale900 .s9uslot{flex:1 1 auto!important;display:flex!important;gap:4px!important;overflow:hidden!important;min-width:0!important}',
    '#sale900 .s9u{flex:1 1 0!important;min-width:0!important;width:auto!important;height:34px!important;min-height:0!important;border-radius:9px!important;border:1px solid #d7dcee!important;background:#fff!important;color:#4a5270!important;',
    'font-size:11px!important;font-family:inherit!important;padding:0 2px!important;white-space:nowrap!important;overflow:hidden!important;margin:0!important}',
    '#sale900 .s9u.on{background:#1e2a78!important;border-color:#1e2a78!important;color:#fff!important;font-weight:800!important}',
    '#sale900 .s9ugap{flex:0 0 8px!important}',
    '#sale900 .s9addb{flex:0 0 auto!important;height:34px!important;min-height:0!important;padding:0 12px!important;border-radius:9px!important;border:1px solid #1e2380!important;background:#1e2380!important;color:#fff!important;font-weight:800!important;font-size:12.5px!important;font-family:inherit!important;white-space:nowrap!important}',
    '#sale900 .s9eq{flex:0 0 44px!important;width:44px!important;height:34px!important;min-height:0!important;border-radius:9px!important;border:1px solid #1e2a78!important;background:#fff!important;text-align:center!important;',
    'font-size:13px!important;font-family:inherit!important;font-weight:700!important;color:#0b1020!important;padding:0 2px!important;margin:0!important}',
    '#sale900 .s9cols{flex:0 0 auto!important;display:flex!important;align-items:center!important;gap:6px!important;margin:6px 8px 0!important;padding:0 9px!important;height:20px!important;',
    'font-size:10.5px!important;color:#8a92ab!important;font-weight:600!important;background:#fff!important}',
    '#sale900 .s9cols .c1{flex:0 0 120px!important;text-align:center!important}',
    '#sale900 .s9cols .c2{flex:0 0 30px!important}',
    '#sale900 .s9cols .c3{flex:0 0 44px!important;text-align:center!important}',
    '#sale900 .s9cols .c4{flex:0 0 52px!important;text-align:center!important}',
    '#sale900 .s9cols .c5{flex:1 1 auto!important;text-align:left!important}',
    '#sale900 .s9list{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important;overflow-x:hidden!important;padding:4px 8px 6px!important;border-top:1px solid #eef1f8!important;background:#fff!important}',
    '#sale900 .s9card{display:flex!important;flex-direction:column!important;gap:4px!important;border:1px solid #e3e7f3!important;border-radius:12px!important;padding:6px 8px!important;margin:0 0 6px!important;background:#fff!important}',
    '#sale900 .s9c1{display:flex!important;align-items:center!important;gap:6px!important;height:20px!important}',
    '#sale900 .s9cname{flex:1 1 auto!important;min-width:0!important;font-size:12.5px!important;font-weight:700!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    '#sale900 .s9cx{width:22px!important;height:20px!important;min-height:0!important;border-radius:7px!important;border:0!important;background:#fde1df!important;color:#a12622!important;font-size:11px!important;padding:0!important;line-height:1!important;flex:0 0 22px!important}',
    '#sale900 .s9c2{display:flex!important;align-items:center!important;gap:6px!important;height:34px!important}',
    '#sale900 .s9cq{flex:0 0 44px!important;width:44px!important;height:32px!important;min-height:0!important;border-radius:9px!important;border:1px solid #d7dcee!important;background:#fff!important;text-align:center!important;font-size:13px!important;',
    'font-family:inherit!important;font-weight:700!important;color:#0b1020!important;padding:0 2px!important;margin:0!important}',
    '#sale900 .s9cp{flex:0 0 52px!important;width:52px!important;height:32px!important;min-height:0!important;border-radius:9px!important;border:1px solid #d7dcee!important;background:#fff!important;text-align:center!important;font-size:12.5px!important;',
    'font-family:inherit!important;color:#0b1020!important;padding:0 2px!important;margin:0!important}',
    '#sale900 .s9ct{flex:1 1 auto!important;min-width:0!important;text-align:left!important;font-size:14px!important;font-weight:800!important;color:#0b1020!important;white-space:nowrap!important;overflow:hidden!important}',
    '#sale900 .s9empty{color:#98a0b8!important;font-size:12px!important;text-align:center!important;padding:18px 0!important}',
    '#sale900 .s9foot{flex:0 0 auto!important;border-top:1px solid #e6e9f4!important;background:#fff!important;padding:5px 8px 7px!important}',
    '#sale900 .s9err{height:16px!important;line-height:16px!important;font-size:11px!important;color:#b91c1c!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0 0 3px!important}',
    '#sale900 .s9frow{display:flex!important;align-items:center!important;gap:6px!important;margin-bottom:5px!important}',
    '#sale900 .s9disc{border:1px solid #d7dcee!important;background:#fff!important;border-radius:9px!important;height:26px!important;min-height:0!important;font-size:11.5px!important;font-family:inherit!important;color:#1e2a78!important;padding:0 9px!important;width:auto!important}',
    '#sale900 .s9bar{display:flex!important;align-items:center!important;gap:8px!important;flex-wrap:nowrap!important}',
    '#sale900 .s9save{flex:0 0 auto!important;height:40px!important;min-height:0!important;padding:0 14px!important;border-radius:11px!important;border:1px solid #e0a11a!important;',
    'background:linear-gradient(180deg,#f7cf63,#e0a11a)!important;color:#3a2600!important;font-weight:800!important;font-size:13.5px!important;font-family:inherit!important;width:auto!important}',
    '#sale900 .s9cnt{flex:0 0 auto!important;font-size:11.5px!important;color:#5b6480!important}',
    '#sale900 .s9tot{flex:1 1 auto!important;text-align:left!important;font-size:15px!important;font-weight:800!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;color:#0b1020!important}',
    '#sale900 .s9drop{position:absolute!important;z-index:960!important;left:8px!important;right:8px!important;top:0!important;background:#fff!important;border:1px solid #dfe3f0!important;border-radius:12px!important;',
    'box-shadow:0 14px 34px rgba(11,16,32,.18)!important;overflow:hidden!important;display:none;margin:0!important;padding:0!important}',
    '#sale900 .s9it{display:flex!important;align-items:center!important;gap:8px!important;padding:7px 10px!important;border-bottom:1px solid #f1f3fa!important;cursor:pointer!important;background:#fff!important}',
    '#sale900 .s9it.on{background:#eef1fd!important}',
    '#sale900 .s9it:last-child{border-bottom:0!important}',
    '#sale900 .s9in{flex:1 1 auto!important;min-width:0!important}',
    '#sale900 .s9inm{font-size:12.5px!important;font-weight:700!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;color:#0b1020!important}',
    '#sale900 .s9isub{font-size:10.5px!important;color:#8a92ab!important;margin-top:1px!important}',
    '#sale900 .s9ist{font-size:10.5px!important;color:#0f7a4d!important;white-space:nowrap!important}',
    '#sale900 .s9dn{position:absolute!important;z-index:970!important;left:8px!important;right:8px!important;background:#fff!important;border:1px solid #dfe3f0!important;border-radius:12px!important;',
    'box-shadow:0 14px 34px rgba(11,16,32,.2)!important;padding:10px!important;display:none;margin:0!important}',
    '#sale900 .s9dn label{display:block!important;font-size:11px!important;color:#5b6480!important;margin:6px 0 3px!important}',
    '#sale900 .s9dn input{width:100%!important;height:34px!important;min-height:0!important;border-radius:9px!important;border:1px solid #d7dcee!important;padding:0 8px!important;font-family:inherit!important;font-size:13px!important;margin:0!important;background:#fff!important;color:#0b1020!important}',
    '#sale900 .s9chip{position:fixed!important;left:8px!important;right:8px!important;bottom:8px!important;z-index:939!important;height:46px!important;border-radius:14px!important;border:0!important;background:#1e2a78!important;',
    'color:#fff!important;font-family:inherit!important;font-size:13px!important;font-weight:700!important;display:none;align-items:center!important;justify-content:center!important;width:auto!important}',
    '#sale900.s9min{display:none!important}',
    'html.s9open #lbl443fab,html.s9open #alAdmFab,html.s9open #mkscale_host,html.s9open .ovbn,html.s9open #mkwinchip{display:none!important}',
    'html.s9open .mkwin,html.s9open #mkwinback,html.s9open #mkup264,html.s9open .mkup264{display:none!important}'
  ].join('');

  function styleOnce() {
    if (document.getElementById('sale900css')) return;
    var s = document.createElement('style');
    s.id = 'sale900css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- markup: built ONCE ---------- */
  function markup() {
    return '' +
      '<div class="s9head">' +
        '<span class="s9title">فاتورة مبيعات</span><span class="s9sp"></span>' +
        '<button type="button" class="s9hbtn ok" data-s9="ok" title="حفظ وإغلاق">✓</button>' +
        '<button type="button" class="s9hbtn" data-s9="min" title="تصغير">−</button>' +
        '<button type="button" class="s9hbtn" data-s9="close" title="إغلاق">✕</button>' +
      '</div>' +
      '<div class="s9body">' +
        '<div class="s9row">' +
          '<button type="button" class="s9b navy" data-s9="save">حفظ F4</button>' +
          '<button type="button" class="s9b gold" data-s9="print">حفظ وطباعة F5</button>' +
        '</div>' +
        '<div class="s9row">' +
          '<button type="button" class="s9b sm" data-s9="find">استعلام F1</button>' +
          '<button type="button" class="s9b sm" data-s9="new">جديدة</button>' +
        '</div>' +
        '<input id="s9cust" class="s9cust" placeholder="العميل: اسم او موبايل (فاضي = نقدي)" autocomplete="off">' +
        '<div id="s9cbal" class="s9cbal"></div>' +
        '<div class="s9meta"><button type="button" class="s9wh" data-s9="wh" id="s9wh">المخزن الرئيسي ⌄</button>' +
          '<span class="s9sp" style="flex:1"></span><span id="s9date" dir="ltr"></span></div>' +
        '<div class="s9pay">' +
          '<button type="button" class="s9b" data-s9="pay" data-v="cash">كاش</button>' +
          '<button type="button" class="s9b" data-s9="pay" data-v="credit">آجل</button>' +
        '</div>' +
        '<div class="s9search">' +
          '<input id="s9q" class="s9q" placeholder="اسم الصنف أو الباركود" autocomplete="off">' +
          '<button type="button" class="s9cam" data-s9="cam" title="كاميرا">📷</button>' +
        '</div>' +
      '</div>' +
      '<div class="s9entry" id="s9entry">' +
        '<div class="s9en"><span class="s9enname" id="s9enname">اختار صنف من البحث</span>' +
          '<button type="button" class="s9enx" data-s9="enx" style="display:none">✕</button></div>' +
        '<div class="s9en2">' +
          '<div class="s9uslot" id="s9uslot" tabindex="0"></div>' +
          '<div class="s9ugap"></div>' +
          '<input id="s9eq" class="s9eq" inputmode="numeric" value="" placeholder="كمية" tabindex="0">' +
          '<button type="button" class="s9addb" data-s9="add" aria-label="إضافة">إضافة</button>' +
        '</div>' +
      '</div>' +
      '<div class="s9cols"><span class="c1">الوحدات</span><span class="c2"></span><span class="c3">الكمية</span>' +
        '<span class="c4">السعر</span><span class="c5">الإجمالي</span></div>' +
      '<div class="s9list" id="s9list"><div class="s9empty" id="s9empty">مفيش أصناف في الفاتورة</div></div>' +
      '<div class="s9foot">' +
        '<div class="s9frow"><button type="button" class="s9disc" data-s9="disc">+ خصم / ملاحظة</button></div>' +
        '<div class="s9err" id="s9err"></div>' +
        '<div class="s9bar"><button type="button" class="s9save" data-s9="print">حفظ وطباعة</button>' +
          '<span class="s9cnt" id="s9cnt">0 صنف</span>' +
          '<span class="s9tot" id="s9tot">الإجمالي 0 ج</span></div>' +
      '</div>' +
      '<div class="s9drop" id="s9drop"></div>' +
      '<div class="s9dn" id="s9dn">' +
        '<label>خصم على الفاتورة</label><input id="s9disc" inputmode="decimal" value="0">' +
        '<label>ملاحظة</label><input id="s9note" value="">' +
        '<div style="display:flex;gap:6px;margin-top:9px"><button type="button" class="s9b navy sm" data-s9="dnok">تم</button></div>' +
      '</div>';
  }

  function build() {
    styleOnce();
    var old = document.getElementById('sale900');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var w = document.createElement('div');
    w.id = 'sale900';
    w.setAttribute('dir', 'rtl');
    w.innerHTML = markup();
    document.body.appendChild(w);
    S.root = w;
    S.cards = {}; S.order = []; S.entry = null; S.sugg = []; S.suggIx = 0;
    S.mounted = 1;
    try { loadWhStock(function () { try { if (S.sugg && S.sugg.length) paintSugg(); } catch (e) {} }); } catch (e) {}
    try { document.documentElement.classList.add('s9open'); } catch (e) {}
    wire(w);
    S.list = w.querySelector('#s9list');
    S.empty = w.querySelector('#s9empty');
    S.drop = w.querySelector('#s9drop');
    S.dn = w.querySelector('#s9dn');
    S.q = w.querySelector('#s9q');
    S.cust = w.querySelector('#s9cust');
    S.cbal = w.querySelector('#s9cbal');
    S.enname = w.querySelector('#s9enname');
    S.uslot = w.querySelector('#s9uslot');
    S.eq = w.querySelector('#s9eq');
    S.enx = w.querySelector('[data-s9="enx"]');
    S.tot = w.querySelector('#s9tot');
    S.cnt = w.querySelector('#s9cnt');
    S.whBtn = w.querySelector('#s9wh');
    S.date = w.querySelector('#s9date');
    S.date.textContent = nowLabel();
    S.whBtn.textContent = whName() + ' ⌄';
    S.entryBtns = [];
    var w2 = S.root;
    [].forEach.call(w2.querySelectorAll('.s9b.gold,.s9save'), function (e) { setTone(e, 'gold'); });
    [].forEach.call(w2.querySelectorAll('.s9b.navy'), function (e) { setTone(e, 'navy'); });
    var okb = w2.querySelector('.s9hbtn.ok'); if (okb) setTone(okb, 'ok');
    [].forEach.call(w2.querySelectorAll('[data-s9="pay"]'), function (e) { setTone(e, 'white'); });
  }

  function destroy() {
    var w = document.getElementById('sale900');
    if (w && w.parentNode) w.parentNode.removeChild(w);
    try { document.documentElement.classList.remove('s9open'); } catch (e) {}
    S.mounted = 0; S.root = null; S.cards = {}; S.order = [];
    S.entry = null; S.sugg = [];
  }

  /* ---------- entry area ---------- */
  function paintEntry() {
    var e = S.entry;
    if (!e) {
      S.enname.textContent = 'اختار صنف من البحث';
      S.enname.style.color = '#98a0b8';
      S.enx.style.display = 'none';
      S.uslot.innerHTML = '';
      S.entryBtns = [];
      S.eq.value = '';
      S.eq.disabled = true;
      S.eq.style.setProperty('visibility','hidden','important');
      return;
    }
    S.enname.textContent = e.p.name;
    S.enname.style.color = '#0b1020';
    S.enx.style.display = '';
    S.eq.disabled = false;
    S.eq.style.setProperty('visibility','visible','important');
    var list = unitsOf(e.p);
    var html = '';
    for (var i = 0; i < list.length && i < 3; i++) {
      var u = list[i].unit;
      html += '<button type="button" class="s9u' + (u === e.u ? ' on' : '') + '" data-s9="u" data-u="' + esc(u) + '" tabindex="' + (u === e.u ? '0' : '-1') + '">' + esc(unitName(u)) + '</button>';
    }
    S.uslot.innerHTML = html;
    S.entryBtns = [].slice.call(S.uslot.querySelectorAll('[data-s9="u"]'));
    S.entryBtns.forEach(function (b) { setTone(b, b.classList.contains('on') ? 'navy' : 'white'); });
    S.eq.value = e.q == null ? '' : String(e.q);
  }

  function setEntryUnit(u) {
    if (!S.entry) return;
    S.entry.u = u;
    var bs = S.entryBtns || [];
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-u') === u;
      if (on) { if (!bs[i].classList.contains('on')) bs[i].classList.add('on'); bs[i].setAttribute('tabindex', '0'); }
      else { if (bs[i].classList.contains('on')) bs[i].classList.remove('on'); bs[i].setAttribute('tabindex', '-1'); }
      setTone(bs[i], on ? 'navy' : 'white');
    }
  }

  /* ---------- suggestions ---------- */
  var UBC95 = {};
  function loadUBC95() {
    try {
      if (window.__UBC95L) return;
      window.__UBC95L = 1;
      var R = rpc();
      if (!R) return;
      R('pos_unit_barcodes', {}).then(function (rows) {
        (rows || []).forEach(function (x) { if (x && x.b) UBC95[String(x.b)] = { pid: x.p, unit: x.u }; });
        try { window.__UBC95 = UBC95; } catch (e) {}
      }, function () {});
    } catch (e) {}
  }
  function matchProds(q) {
    var st = STx(); if (!st || !st.prods) return [];
    q = String(q || '').trim();
    if (!q) return [];
    var out = [], i, p;
    var _ub = UBC95[q];
    if (_ub) {
      for (i = 0; i < st.prods.length; i++) {
        if (String(st.prods[i].id) === String(_ub.pid)) { S.bcUnit = _ub.unit; out.unshift(st.prods[i]); break; }
      }
      if (out.length) return out.slice(0, 8);
    }
    for (i = 0; i < st.prods.length; i++) {
      p = st.prods[i];
      if (p.active === false) continue;
      if (String(p.id) === q) { out.unshift(p); continue; }
      if (p.barcode && String(p.barcode) === q) { out.unshift(p); continue; }
      if (p.name && ahas(p.name, q)) { out.push(p); continue; }
      if (p.barcode && String(p.barcode).indexOf(q) >= 0) { out.push(p); continue; }
    }
    return out.slice(0, 8);
  }

  function paintSugg() {
    var l = S.sugg;
    S.dropMode = 'prod';
    if (!l.length) { if (S.dropMode !== 'cust') { S.drop.style.display = 'none'; S.drop.innerHTML = ''; } return; }
    var h = '';
    for (var i = 0; i < l.length; i++) {
      var p = l[i], us = unitsOf(p), sub = '', avail = '';
      var _pcs = 0;
      _pcs = whPieces(p);
      for (var k = 0; k < us.length && k < 3; k++) {
        if (k) sub += ' · ';
        sub += unitName(us[k].unit) + ' ' + num(priceOf(p, us[k].unit)) + ' ج';
      }
      avail = '<div>' + (_pcs > 0 ? esc(brk(p, _pcs)) : 'غير متوفر') + '</div>';
      h += '<div class="s9it' + (i === S.suggIx ? ' on' : '') + '" data-s9="pick" data-i="' + i + '">' +
        '<div class="s9in"><div class="s9inm">' + esc(p.name) + '</div><div class="s9isub">' + esc(sub) + '</div></div>' +
        '<div class="s9ist" style="line-height:1.5">' + avail + '</div></div>';
    }
    S.drop.innerHTML = h;
    S.drop.style.display = 'block';
    var q = S.q.getBoundingClientRect(), r = S.root.getBoundingClientRect();
    var foot = S.root.querySelector('.' + 's9' + 'foot');
    var fb = foot ? foot.getBoundingClientRect().top : r.bottom;
    var topPx = Math.round(q.bottom - r.top + 2);
    var maxH = Math.max(140, Math.round(fb - q.bottom - 10));
    S.drop.style.setProperty('top', topPx + 'px', 'important');
    S.drop.style.setProperty('bottom', 'auto', 'important');
    S.drop.style.setProperty('max-height', maxH + 'px', 'important');
    S.drop.style.setProperty('overflow-y', 'auto', 'important');
    S.drop.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
  }

  function pickProduct(p) {
    if (!p) return;
    try { S.stockAsked = S.stockAsked || {}; if (p.id != null && !S.stockAsked[String(p.id)]) { S.stockAsked[String(p.id)] = 1; if (window.whuRows) window.whuRows(p.id); } } catch (e) {}
    var us = unitsOf(p);
    var u = us.length ? us[0].unit : 'p';
    if (S.bcUnit) { for (var _z = 0; _z < us.length; _z++) { if (String(us[_z].unit) === String(S.bcUnit)) { u = S.bcUnit; break; } } S.bcUnit = null; }
    try { var x = Xx(); if (x && x.nv && x.nv.level === 'r') u = 'p'; } catch (e) {}
    S.entry = { p: p, u: u, q: 1 };
    S.q.value = '';
    S.sugg = []; S.suggIx = 0;
    S.drop.style.display = 'none'; S.drop.innerHTML = ''; S.dropMode = '';
    paintEntry();
    var b = (S.entryBtns || []).filter(function (x) { return x.getAttribute('data-u') === u; })[0] || S.entryBtns[0];
    if (b) { try { b.focus(); } catch (e) {} }
  }

  /* ---------- lines ---------- */
  function cardHtml(l, i) {
    var p = prod(l.pid) || { id: l.pid, name: l.name, per: 1 };
    var us = unitsOf(p), h = '';
    for (var k = 0; k < us.length && k < 3; k++) {
      h += '<button type="button" class="s9u' + (us[k].unit === l.u ? ' on' : '') + '" data-s9="lu" data-i="' + i + '" data-u="' + esc(us[k].unit) + '">' + esc(unitName(us[k].unit)) + '</button>';
    }
    return '<div class="s9card" data-pid="' + esc(l.pid) + '">' +
      '<div class="s9c1"><button type="button" class="s9cx" data-s9="del" data-i="' + i + '">✕</button>' +
        '<span class="s9cname">' + esc(l.name) + '</span></div>' +
      '<div class="s9c2"><div class="s9uslot">' + h + '</div><div class="s9ugap"></div>' +
        '<input class="s9cq" inputmode="numeric" data-s9="lq" data-i="' + i + '" value="' + esc(l.q) + '">' +
        '<input class="s9cp" inputmode="decimal" data-s9="lp" data-i="' + i + '" value="' + esc(num(l.price)) + '">' +
        '<span class="s9ct">' + num(Number(l.q || 0) * Number(l.price || 0)) + ' ج</span></div>' +
    '</div>';
  }

  function syncList() {
    var b = nv(); if (!b) return;
    var items = b.items || [];
    var seen = {};
    for (var i = 0; i < items.length; i++) {
      var l = items[i], key = String(l.pid) + '|' + String(l.u);
      seen[key] = 1;
      var node = S.cards[key];
      if (!node) {
        var tmp = document.createElement('div');
        tmp.innerHTML = cardHtml(l, i);
        node = tmp.firstChild;
        S.cards[key] = node;
        [].forEach.call(node.querySelectorAll('[data-s9="lu"]'), function (b) { setTone(b, b.classList.contains('on') ? 'navy' : 'white'); });
        S.list.appendChild(node);
      } else {
        var q = node.querySelector('[data-s9="lq"]');
        if (q && q !== document.activeElement && String(q.value) !== String(Number(l.q) > 0 ? l.q : '')) q.value = (Number(l.q) > 0 ? l.q : '');
        var pr = node.querySelector('[data-s9="lp"]');
        if (pr && pr !== document.activeElement && String(pr.value) !== String(num(l.price))) pr.value = num(l.price);
        var t = node.querySelector('.s9ct');
        if (t) t.textContent = num(Number(l.q || 0) * Number(l.price || 0)) + ' ج';
        var bs = node.querySelectorAll('[data-s9="lu"]');
        for (var k = 0; k < bs.length; k++) {
          var on = bs[k].getAttribute('data-u') === l.u;
          if (on && !bs[k].classList.contains('on')) bs[k].classList.add('on');
          if (!on && bs[k].classList.contains('on')) bs[k].classList.remove('on');
          setTone(bs[k], on ? 'navy' : 'white');
        }
        node.querySelectorAll('[data-s9="del"],[data-s9="lq"],[data-s9="lp"],[data-s9="lu"]').forEach(function (e) { e.setAttribute('data-i', String(i)); });
      }
      if (S.list.lastChild !== node) S.list.appendChild(node);
    }
    Object.keys(S.cards).forEach(function (k) {
      if (!seen[k]) { var n = S.cards[k]; if (n && n.parentNode) n.parentNode.removeChild(n); delete S.cards[k]; }
    });
    if (S.empty) S.empty.style.display = items.length ? 'none' : '';
    if (S.empty && items.length && S.empty.parentNode === S.list) S.list.appendChild(S.empty);
  }

  function syncTotals() {
    var b = nv(); if (!b) return;
    var t = sumTotal(b) - Number(b.disc || 0);
    if (t < 0) t = 0;
    S.tot.textContent = 'الإجمالي ' + num(t) + ' ج';
    S.cnt.textContent = (b.items || []).length + ' صنف';
    var cash = S.root.querySelector('[data-s9="pay"][data-v="cash"]');
    var cred = S.root.querySelector('[data-s9="pay"][data-v="credit"]');
    if (cash && cred) {
      var isCash = b.pay !== 'credit';
      cash.classList.toggle('navy', isCash);
      cred.classList.toggle('navy', !isCash);
      setTone(cash, isCash ? 'navy' : 'white');
      setTone(cred, isCash ? 'white' : 'navy');
    }
    if (S.cust && S.cust !== document.activeElement) {
      var want = b.cust ? b.cust.name : '';
      if (S.cust.value !== want) S.cust.value = want;
    }
    if (S.cbal) {
      var _c = null;
      try { var _b = b.cust; if (_b && _b.id != null) { var _st = STx(); var _l = (_st && _st.custs) || []; for (var _i = 0; _i < _l.length; _i++) { if (String(_l[_i].id) === String(_b.id)) { _c = _l[_i]; break; } } if (!_c) _c = _b; } } catch (e) {}
      if (!_c) { S.cbal.style.display = 'none'; S.cbal.textContent = ''; }
      else {
        var _v = Number(_c.balance || 0);
        var _lbl = _v > 0 ? 'مدين' : (_v < 0 ? 'دائن' : '');
        S.cbal.textContent = _v ? ('رصيد ' + num(Math.abs(_v)) + ' ج ' + _lbl) : 'الرصيد 0 — مسدد';
        S.cbal.style.color = _v > 0 ? '#15803d' : (_v < 0 ? '#b91c1c' : '#6b7280');
        S.cbal.style.display = 'block';
      }
    }
  }

  function dedupeItems() {
    var b = nv(); if (!b) return;
    var arr = b.items || [], out = [], map = {};
    for (var i = 0; i < arr.length; i++) {
      var l = arr[i]; if (!l) continue;
      var k = String(l.pid) + '|' + String(l.u);
      if (map[k]) { map[k].q = Number(map[k].q || 0) + Number(l.q || 0); continue; }
      map[k] = l; out.push(l);
    }
    if (out.length !== arr.length) b.items = out;
  }

  function update() {
    if (!S.mounted || !nv()) return;
    dedupeItems();
    try {
      var bb = nv();
      S.stockAsked = S.stockAsked || {};
      (bb.items || []).forEach(function (l) {
        var k = String(l.pid);
        if (S.stockAsked[k]) return;
        S.stockAsked[k] = 1;
        if (l.pid != null && window.whuRows) window.whuRows(l.pid);
      });
    } catch (e) {}
    syncList();
    syncTotals();
    if (S.whBtn) { var wn = whName() + ' ⌄'; if (S.whBtn.textContent !== wn) S.whBtn.textContent = wn; }
    var er = document.getElementById('s9err');
    if (er) {
      var msg = '';
      try { var st = STx(); msg = (st && st.err) ? String(st.err) : ''; } catch (e) {}
      if (/البيانات كاملة/.test(msg)) msg = '';
      if (er.textContent !== msg) er.textContent = msg;
    }
  }

  /* ---------- actions ---------- */
  function isEnt(ev) {
    if (!ev) return false;
    return ev.key === 'Enter' || ev.key === 'Go' || ev.key === 'Done' || ev.keyCode === 13 || ev.which === 13;
  }

  function addEntry() {
    var e = S.entry, b = nv(), A = Ax();
    if (!e || !b || !A) return;
    var q = normalizeQty(S.eq.value);
    if (!(q > 0)) { try { S.eq.focus(); S.eq.select(); } catch (x) {} return; }
    var price = priceOf(e.p, e.u);
    var line = null, i;
    for (i = 0; i < b.items.length; i++) {
      if (String(b.items[i].pid) === String(e.p.id) && b.items[i].u === e.u) { line = b.items[i]; break; }
    }
    if (line) line.q = Number(line.q || 0) + q;
    else b.items.push({ pid: e.p.id, name: e.p.name, u: e.u, q: q, price: price });
    S.entry = null; paintEntry();
    update();
    try { S.q.value = ''; S.q.focus(); } catch (x) {}
  }

  function watchSave() {
    var n = 0;
    var t = setInterval(function () {
      n++;
      try { sync(); } catch (e) {}
      var b = nv();
      if (b && !(b.items || []).length && S.mounted) { try { update(); } catch (e) {} }
      if (n > 150) clearInterval(t);
    }, 200);
    try { setTimeout(function () { clearInterval(t); try { sync(); } catch (e) {} }, 32000); } catch (e) {}
  }

  function restoreItems(snap) {
    try {
      var b = nv(); if (!b) return;
      if (!(b.items || []).length) {
        var arr = [];
        try { arr = JSON.parse(snap || '[]'); } catch (e) { arr = []; }
        if (arr && arr.length) { b.items = arr; try { update(); } catch (e) {} }
      }
    } catch (e) {}
  }

  function doSave(mode) {
    var A = Ax(); if (!A || !A.xsave) return;
    var b = nv(); if (!b) return;
    if (S.entry && normalizeQty(S.eq.value) > 0) addEntry();
    dedupeItems();
    b = nv(); if (!b) return;
    try {
      var _snap = JSON.stringify((b && b.items) || []);
      var _done = false;
      var _r = A.xsave({ a: 'xsave', m: mode });
      watchSave();
      var _guard = setTimeout(function () {
        if (_done) return;
        try { var st = STx(); if (st) { st.busy = false; st.err = 'رد السيرفر اتأخر — الفاتورة زي ما هي. اضغط حفظ تاني.'; } } catch (e) {}
        try { window.__STBUSY = 0; } catch (e) {}
        restoreItems(_snap);
        try { update(); } catch (e) {}
      }, 20000);
      var _clear = function () { _done = true; try { clearTimeout(_guard); } catch (e) {} };
      if (_r && typeof _r.then === 'function') {
        _r.then(function () { _clear(); try { sync(); } catch (e) {} setTimeout(function () { try { sync(); } catch (e) {} }, 60); },
                function () { _clear(); restoreItems(_snap); });
      }
    } catch (e) { try { window.toast(String(e.message || e)); } catch (x) {} }
  }

  function setDiscNote() {
    var b = nv(); if (!b) return;
    var d = document.getElementById('s9disc'), n = document.getElementById('s9note');
    b.disc = normalizeQty(d.value);
    b.note = n.value;
    S.dn.style.display = 'none';
    update();
  }

  function openDisc() {
    var b = nv(); if (!b) return;
    document.getElementById('s9disc').value = b.disc == null ? '0' : String(b.disc);
    document.getElementById('s9note').value = b.note || '';
    S.dn.style.top = Math.round(S.root.getBoundingClientRect().bottom - 210) + 'px';
    S.dn.style.display = 'block';
  }

  function openWh() {
    var W = window.__WH;
    if (!W || !W.list || !W.list.length) { try { window.toast('مفيش مخازن متاحة'); } catch (e) {} return; }
    var h = '';
    for (var i = 0; i < W.list.length; i++) {
      h += '<div class="s9it" data-s9="whpick" data-id="' + esc(W.list[i].id) + '"><div class="s9in"><div class="s9inm">' +
        esc(W.list[i].name) + '</div></div>' + (String(W.list[i].id) === String(W.id) ? '<div class="s9ist">الحالي</div>' : '') + '</div>';
    }
    S.drop.innerHTML = h; S.drop.style.display = 'block';
    var r = S.whBtn.getBoundingClientRect(), rr = S.root.getBoundingClientRect();
    S.drop.style.top = Math.round(r.bottom - rr.top + 3) + 'px';
    S.drop.dataset.mode = 'wh';
  }

  function pickWh(id) {
    var W = window.__WH;
    if (W) {
      W.id = id;
      try { if (W.paint) W.paint(); } catch (e) {}
      try { localStorage.setItem('mk_wh_id', String(id)); } catch (e) {}
    }
    S.drop.style.display = 'none'; S.drop.dataset.mode = '';
    S.whBtn.textContent = whName() + ' ⌄';
    S.whstock = null; S.whready = 0; S.whloadedFor = null;
    loadWhStock(function () { try { if (String(S.q.value || '').trim()) doSearch(); } catch (e) {} });
    update();
  }

  function camera() {
    try {
      if (window.MKScan && window.MKScan.open) { window.MKScan.open(function (code) { S.q.value = code; doSearch(); }); return; }
    } catch (e) {}
    try { var A = Ax(); if (A && A.scan) A.scan({ t: 'is:nv' }); } catch (e) {}
  }

  function killUpick() {
    try {
      var els = document.querySelectorAll('[data-mkupick]');
      for (var i = 0; i < els.length; i++) {
        var box = els[i].parentElement;
        if (box && box.parentElement && box !== document.body) box.parentElement.removeChild(box);
      }
    } catch (e) {}
  }

  var _lastAdd = 0;
  function commitQty(ev) {
    var t = Date.now();
    if (t - _lastAdd < 320) { if (ev && ev.preventDefault) try { ev.preventDefault(); } catch (e) {} return; }
    _lastAdd = t;
    if (ev) { try { if (ev.preventDefault) ev.preventDefault(); } catch (e) {} try { if (ev.stopPropagation) ev.stopPropagation(); } catch (e) {} }
    addEntry();
  }

  /* ---------- wiring ---------- */
  function wire(root) {
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      var b = t && t.closest ? t.closest('[data-s9]') : null;
      if (!b) {
        if (!t.closest || !t.closest('#s9dn')) { if (S.dn) S.dn.style.display = 'none'; }
        if (!t.closest || !t.closest('#s9drop')) { if (S.drop && S.drop.dataset.mode !== 'wh') { S.drop.style.display = 'none'; S.dropMode = ''; } }
        return;
      }
      var act = b.getAttribute('data-s9');
      ev.preventDefault(); ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      var A = Ax(), b2 = nv();
      switch (act) {
        case 'ok': doSave('save'); break;
        case 'close': if (A && A.xback) A.xback(); break;
        case 'min':
          S.min = 1;
          root.classList.add('s9min');
          var chip = document.getElementById('s9chip');
          if (!chip) { chip = document.createElement('button'); chip.id = 's9chip'; chip.className = 's9chip'; chip.type = 'button'; document.body.appendChild(chip); }
          chip.textContent = 'فاتورة مفتوحة • ' + (b2 ? num(sumTotal(b2) - Number(b2.disc || 0)) : '0') + ' ج — اضغط للتكبير';
          chip.style.display = 'flex';
          break;
        case 'save': doSave('new'); break;
        case 'print': doSave('print'); break;
        case 'new': if (A && A.xnew) A.xnew(); break;
        case 'find': if (A && A.possearch) A.possearch(); else { S.q.focus(); } break;
        case 'pay': if (A && A.xpay) A.xpay({ a: 'xpay', v: b.getAttribute('data-v') }); syncTotals(); break;
        case 'pick': pickProduct(S.sugg[Number(b.getAttribute('data-i'))]); break;
        case 'cpick': pickCust(S.csugg[Number(b.getAttribute('data-i'))]); break;
        case 'u': setEntryUnit(b.getAttribute('data-u')); killUpick(); setTimeout(killUpick, 0); setTimeout(killUpick, 120); try { b.focus(); } catch (e) {} break;
        case 'enx': S.entry = null; paintEntry(); S.q.focus(); break;
        case 'add': commitQty(null); break;
        case 'del': if (A && A.xrm) A.xrm({ a: 'xrm', k: 'nv', i: Number(b.getAttribute('data-i')) }); else if (b2) { b2.items.splice(Number(b.getAttribute('data-i')), 1); update(); } break;
        case 'lu': if (A && A.xu) A.xu({ a: 'xu', k: 'nv', i: Number(b.getAttribute('data-i')), u: b.getAttribute('data-u') }); update(); killUpick(); setTimeout(killUpick, 0); setTimeout(killUpick, 120); break;
        case 'disc': openDisc(); break;
        case 'dnok': setDiscNote(); break;
        case 'wh': openWh(); break;
        case 'whpick': pickWh(b.getAttribute('data-id')); break;
        case 'cam': camera(); break;
      }
    }, true);

    var chip = document.getElementById('s9chip');
    if (!chip) {
      chip = document.createElement('button');
      chip.id = 's9chip'; chip.className = 's9chip'; chip.type = 'button';
      chip.addEventListener('click', function () {
        S.min = 0;
        var r = document.getElementById('sale900');
        if (r) r.classList.remove('s9min');
        chip.style.display = 'none';
      });
      document.body.appendChild(chip);
    }

    try { loadUBC95(); } catch (e) {}
    var q = root.querySelector('#s9q');
    q.addEventListener('input', doSearch);
    q.addEventListener('keydown', function (ev) {
      if (isEnt(ev)) {
        ev.preventDefault(); ev.stopPropagation();
        var p = S.sugg[S.suggIx];
        if (!p) { var l = matchProds(q.value); if (l.length === 1) p = l[0]; }
        if (p) pickProduct(p);
        return;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        if (!S.sugg.length) return;
        ev.preventDefault(); ev.stopPropagation();
        S.suggIx = Math.max(0, Math.min(S.sugg.length - 1, S.suggIx + (ev.key === 'ArrowDown' ? 1 : -1)));
        paintSugg();
      }
    }, true);

    var slot = root.querySelector('#s9uslot');
    slot.addEventListener('keydown', function (ev) {
      if (!S.entry) return;
      var bs = S.entryBtns || [];
      var ix = -1, i;
      for (i = 0; i < bs.length; i++) if (bs[i].getAttribute('data-u') === S.entry.u) ix = i;
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault(); ev.stopPropagation();
        if (!bs.length) return;
        var step = ev.key === 'ArrowRight' ? -1 : 1;   // RTL: right = previous
        var ni = Math.max(0, Math.min(bs.length - 1, ix + step));
        setEntryUnit(bs[ni].getAttribute('data-u'));
        try { bs[ni].focus(); } catch (e) {}
        return;
      }
      if (isEnt(ev) || ev.key === ' ') {
        ev.preventDefault(); ev.stopPropagation();
        var e = S.eq; if (e) { try { e.focus(); e.select(); } catch (x) {} }
      }
    }, true);

    var eq = root.querySelector('#s9eq');
    eq.addEventListener('keydown', function (ev) {
      if (isEnt(ev) || ev.key === 'Tab') { commitQty(ev); return; }
    }, true);
    eq.addEventListener('keyup', function (ev) { if (isEnt(ev)) commitQty(ev); }, true);
    eq.addEventListener('beforeinput', function (ev) {
      var ty = String((ev && ev.inputType) || '');
      if (ty === 'insertLineBreak' || ty === 'insertParagraph') commitQty(ev);
    }, true);
    eq.addEventListener('compositionend', function (ev) {
      if (/[\n\r]/.test(String((ev && ev.data) || ''))) commitQty(ev);
    }, true);
    eq.addEventListener('input', function (ev) {
      if (/[\n\r]/.test(String((ev && ev.data) || ''))) { commitQty(ev); return; }
      var v = String(eq.value || '').replace(/[^\d.]/g, '');
      if (v !== eq.value) eq.value = v;
    }, true);
    document.addEventListener('keyup', function (ev) {
      var ae = document.activeElement;
      if (ae && ae.id === 's9eq' && isEnt(ev)) commitQty(ev);
    }, true);


    var cust = root.querySelector('#s9cust');
    cust.addEventListener('input', function () { custSugg(); });
    cust.addEventListener('keydown', function (ev) {
      if (isEnt(ev) || ev.key === 'Tab') {
        ev.preventDefault(); ev.stopPropagation();
        var list = S.csugg || [];
        if (list.length) { pickCust(list[S.custIx || 0]); return; }
        cust.blur();
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        var l2 = S.csugg || [];
        if (!l2.length) return;
        ev.preventDefault(); ev.stopPropagation();
        S.custIx = Math.max(0, Math.min(l2.length - 1, (S.custIx || 0) + (ev.key === 'ArrowDown' ? 1 : -1)));
        custSugg();
      }
    }, true);
    cust.addEventListener('change', function () {
      var b = nv(); if (!b) return;
      var v = String(cust.value || '').trim();
      if (!v) { b.cust = null; update(); return; }
      var st = STx(), list = (st && st.custs) || [];
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].name).trim() === v || String(list[i].phone || '').trim() === v) { b.cust = list[i]; update(); return; }
      }
      for (i = 0; i < list.length; i++) {
        if (ahas(list[i].name || '', v) || String(list[i].phone || '').indexOf(v) >= 0) { b.cust = list[i]; update(); return; }
      }
    });

    // qty / price inside a line card
    root.addEventListener('input', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      var a = t.getAttribute('data-s9');
      if (a !== 'lq' && a !== 'lp') return;
      var b = nv(); if (!b) return;
      var i = Number(t.getAttribute('data-i'));
      var line = (b.items || [])[i]; if (!line) return;
      if (a === 'lq') { var raw = String(t.value == null ? '' : t.value).trim(); line.q = raw === '' ? 0 : normalizeQty(raw); }
      else { var pv0 = Number(String(t.value == null ? '' : t.value).replace(/[^\d.]/g, '')); line.price = (isFinite(pv0) && pv0 >= 0) ? pv0 : 0; }
      var card = t.closest ? t.closest('.s9card') : null;
      var tot = card ? card.querySelector('.s9ct') : null;
      if (tot) tot.textContent = num(Number(line.q || 0) * Number(line.price || 0)) + ' ج';
      try { syncTotals(); } catch (e) {}
    }, true);
    root.addEventListener('change', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      var a = t.getAttribute('data-s9');
      var b = nv(); if (!b) return;
      var i = Number(t.getAttribute('data-i'));
      if (a === 'lq') {
        var _raw = String(t.value == null ? '' : t.value).trim();
        var qv = _raw === '' ? 0 : normalizeQty(_raw);
        if (!isFinite(qv) || qv < 0) qv = 0;
        b.items[i].q = qv;
        if (qv === 0) { t.value = ''; } else { t.value = String(qv); }
        update();
      } else if (a === 'lp') {
        var pv = Number(String(t.value).replace(/[^\d.]/g, ''));
        if (!isFinite(pv) || pv < 0) pv = 0;
        b.items[i].price = pv; t.value = num(pv); update();
      }
    }, true);
    root.addEventListener('keydown', function (ev) {
      var t = ev.target;
      if (!t || !t.getAttribute) return;
      var a = t.getAttribute('data-s9');
      if ((a === 'lq' || a === 'lp') && isEnt(ev)) {
        ev.preventDefault(); ev.stopPropagation();
        try { t.blur(); } catch (e) {}
        try { S.q.focus(); } catch (e) {}
      }
    }, true);
  }

  function custSugg() {
    var st = STx(), q = String(S.cust.value || '').trim();
    var list = (st && st.custs) || [];
    S.csugg = [];
    if (q) {
      for (var i = 0; i < list.length && S.csugg.length < 6; i++) {
        var c = list[i];
        if (ahas(c.name || '', q) || String(c.phone || '').indexOf(q) >= 0) S.csugg.push(c);
      }
    }
    if (!S.csugg.length) { if (S.dropMode === 'cust') { S.drop.style.display = 'none'; S.dropMode = ''; } return; }
    if (S.custIx == null) S.custIx = 0;
    if (S.custIx > S.csugg.length - 1) S.custIx = 0;
    var h = '';
    for (var k = 0; k < S.csugg.length; k++) {
      var cc = S.csugg[k];
      h += '<div class="s9it' + (k === S.custIx ? ' on' : '') + '" data-s9="cpick" data-i="' + k + '">' +
        '<div class="s9in"><div class="s9inm">' + esc(cc.name) + '</div><div class="s9isub">' + esc(cc.phone || '') + '</div></div>' +
        '<div class="s9ist" style="color:' + (Number(cc.balance || 0) > 0 ? '#15803d' : (Number(cc.balance || 0) < 0 ? '#b91c1c' : '#6b7280')) + '">' + (Number(cc.balance || 0) ? 'رصيد ' + num(Math.abs(cc.balance)) + ' ج ' + (Number(cc.balance) > 0 ? 'مدين' : 'دائن') : 'الرصيد 0 — مسدد') + '</div></div>';
    }
    S.drop.innerHTML = h;
    S.drop.style.display = 'block';
    S.dropMode = 'cust';
    var q2 = S.cust.getBoundingClientRect(), r2 = S.root.getBoundingClientRect();
    S.drop.style.top = Math.round(q2.bottom - r2.top + 3) + 'px';
  }

  function pickCust(c) {
    var b = nv();
    if (!b || !c) return;
    b.cust = c;
    S.cust.value = c.name;
    S.csugg = []; S.custIx = 0; S.dropMode = '';
    S.drop.style.display = 'none'; S.drop.innerHTML = '';
    try { S.q.focus(); } catch (e) {}
    update();
  }

  function doSearch() {
    S.sugg = matchProds(S.q.value);
    S.suggIx = 0;
    paintSugg();
  }

  /* ---------- sync with the app (no timers, no observers) ---------- */
  function isOpen() {
    var st = STx(), x = Xx();
    return !!(st && x && st.tab === 'sale' && x.sub === 'new' && x.nv);
  }

  function sync() {
    try {
      var _ae = document.activeElement;
      var _aa = (_ae && _ae.getAttribute) ? String(_ae.getAttribute('data-s9') || '') : '';
      if (_aa === 'lq' || _aa === 'lp') return;
      if (isOpen()) {
        if (!S.mounted) { build(); }
        update();
        return;
      }
      if (S.mounted) destroy();
      var chip = document.getElementById('s9chip');
      if (chip) chip.style.display = 'none';
      S.min = 0;
    } catch (e) {
      try { window.__SALE900ERR = String(e && e.message || e); } catch (x) {}
    }
  }

  /* the app's own click/keyboard handlers run first, then we look at the state */
  /* الإضافة من أي حدث Enter/Mobile-Go — مستمع على الصفحة كلها مش على الحقل */
  function qtyTarget() {
    try {
      var a = document.activeElement;
      if (a && a.id === 's9eq') return a;
      if (S.mounted) { var e = document.getElementById('s9eq'); if (e && e === a) return e; }
    } catch (e) {}
    return null;
  }
  function pageQtyKey(ev) {
    if (!S.mounted || !S.entry) return;
    var el = qtyTarget();
    if (!el) return;
    var k = ev && (ev.key || '');
    var code = ev && (ev.keyCode || ev.which);
    if (k === 'Enter' || k === 'Go' || k === 'Done' || code === 13) {
      if (ev) { try { ev.preventDefault(); } catch (e) {} try { ev.stopPropagation(); } catch (e) {} }
      commitQty(ev);
    }
  }
  function pageQtyBefore(ev) {
    if (!S.mounted || !S.entry) return;
    var el = qtyTarget();
    if (!el) return;
    var ty = String((ev && ev.inputType) || '');
    if (ty === 'insertLineBreak' || ty === 'insertParagraph') {
      try { ev.preventDefault(); } catch (e) {}
      commitQty(ev);
    }
  }
  document.addEventListener('keydown', pageQtyKey, true);
  document.addEventListener('keyup', pageQtyKey, true);
  document.addEventListener('keypress', pageQtyKey, true);
  document.addEventListener('beforeinput', pageQtyBefore, true);
  document.addEventListener('compositionend', function (ev) {
    if (!S.mounted || !S.entry) return;
    if (!qtyTarget()) return;
    if (/[\n\r]/.test(String((ev && ev.data) || ''))) commitQty(ev);
  }, true);
  document.addEventListener('submit', function (ev) {
    if (!S.mounted) return;
    if (qtyTarget()) { try { ev.preventDefault(); } catch (e) {} commitQty(ev); }
  }, true);
  document.addEventListener('click', function () { setTimeout(sync, 0); }, false);
  document.addEventListener('keydown', function () { setTimeout(sync, 0); }, false);
  document.addEventListener('change', function () { setTimeout(sync, 0); }, false);

  /* and wrap the sale actions so the screen follows them at once */
  function followUp(qid) {
    var n = 0;
    var tick = function () { try { sync(); } catch (e) {} if (n++ < 8) setTimeout(tick, 120); };
    setTimeout(tick, 0);
    var grab = function () {
      try {
        if (!isOpen()) return;
        var q = document.getElementById(qid);
        if (q) { q.focus(); if (q.setSelectionRange) { var v = String(q.value || '').length; try { q.setSelectionRange(v, v); } catch (e) {} } }
      } catch (e) {}
    };
    setTimeout(grab, 180); setTimeout(grab, 620); setTimeout(grab, 1200);
  }

  function wrapA() {
    var A = Ax();
    if (!A || A.__s9wrapped) return;
    var names = ['xnew', 'xnewgo', 'xback', 'xsave', 'xpay', 'xu', 'xrm', 'xadd', 'xlvl', 'xcs', 'xcc', 'xnc'];
    names.forEach(function (k) {
      var f = A[k];
      if (typeof f !== 'function') return;
      A[k] = function () {
        var r = f.apply(this, arguments);
        try { sync(); } catch (e) {}
        if (k === 'xsave' || k === 'xsaveb' || k === 'xnew' || k === 'xnewb' || k === 'xnewgo' || k === 'xnewbgo') followUp('s9q');
        return r;
      };
    });
    A.__s9wrapped = 1;
  }
  wrapA();
  setTimeout(wrapA, 800);
  setTimeout(wrapA, 2500);

  window.__SALE900API = { update: update, build: build, destroy: destroy, sync: sync, state: S };
})();
