/* neg-900 — تقرير «الأصناف السالبة»: كل صنف رصيده أقل من صفر في المخزن المختار،
   بالوحدات (كرتونة + قطعة + علبة)، مع القيمة بسعر البيع والتكلفة، وفلتر المخزن. */
(function () {
  if (window.__NEG900) return;
  var N = { isOpen: false, wh: null, map: null, all: null, loading: false, err: '', q: '', whs: null };
  window.__NEG900 = N;

  function STx() { return (window.__MK && window.__MK.ST) || window.ST || null; }
  function api() { try { return window.__MK.api; } catch (e) { return null; } }
  function num(x) {
    var v = Number(x || 0);
    if (!isFinite(v)) v = 0;
    var s = Math.abs(v).toFixed(2);
    if (s.slice(-3) === '.00') s = s.slice(0, -3);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '-' : '') + p.join('.');
  }
  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A')
      .replace(/\u0624/g, '\u0648').replace(/\u0629/g, '\u0647')
      .replace(/[^\w\u0600-\u06FF0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function whList() {
    if (N.whs && N.whs.length) return N.whs;
    try { return (window.__WH && window.__WH.list) || []; } catch (e) { return []; }
  }
  function whName(id) {
    var l = whList();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i].name;
    return '';
  }
  function unitsOf(p) {
    var raw = null;
    try { if (window.__U4 && window.__U4.unitsOf) raw = window.__U4.unitsOf(p); } catch (e) {}
    var out = [], seen = {};
    if (raw && raw.length) {
      for (var i = 0; i < raw.length; i++) {
        var u = raw[i] && raw[i].unit;
        if (!u || seen[u]) continue;
        seen[u] = 1; out.push({ unit: u, pieces: Number(raw[i].pieces) || 1 });
      }
    }
    if (!out.length) {
      var per = Number(p && p.per || 1);
      if (per > 1) out.push({ unit: 'c', pieces: per });
      out.push({ unit: 'p', pieces: 1 });
    }
    out.sort(function (a, b) { return Number(b.pieces) - Number(a.pieces); });
    return out;
  }
  function uname(u) {
    try { if (typeof window.__UL === 'function') return window.__UL(u); } catch (e) {}
    return ({ c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة' })[u] || String(u);
  }
  function inUnits(p, pcs) {
    if (pcs === null || pcs === undefined || !isFinite(Number(pcs))) return '—';
    var v = Number(pcs), neg = v < 0, left = Math.max(0, Math.round(Math.abs(v)));
    var us = unitsOf(p), parts = [];
    for (var i = 0; i < us.length; i++) {
      var sz = Number(us[i].pieces) || 1, q = Math.floor(left / sz);
      left -= q * sz;
      if (q > 0) parts.push(q + ' ' + uname(us[i].unit));
    }
    if (!parts.length) parts.push('0 ' + uname(us[us.length - 1].unit));
    return (neg ? '−' : '') + parts.join(' + ');
  }

  function css() {
    if (document.getElementById('neg9css')) return;
    var st = document.createElement('style');
    st.id = 'neg9css';
    st.textContent = [
      '#neg900{position:fixed;inset:0;z-index:100070;background:#f4f6f5;display:none;overflow:auto;-webkit-overflow-scrolling:touch;direction:rtl}',
      '#neg900.on{display:block}',
      '#neg900 .n9top{position:sticky;top:0;background:#1e2380;color:#fff;padding:10px 12px;display:flex;align-items:center;gap:8px;z-index:2}',
      '#neg900 .n9top b{flex:1 1 auto;font-size:15px}',
      '#neg900 .n9top button{border:0;border-radius:10px;padding:7px 12px;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer}',
      '#neg900 .n9back{background:#ffffff26;color:#fff}',
      '#neg900 .n9rf{background:#26c6a8;color:#06352c}',
      '#neg900 .n9body{padding:10px 10px 30px}',
      '#neg900 .n9bar{display:flex;align-items:center;gap:8px;margin-bottom:8px}',
      '#neg900 .n9wh{flex:1 1 auto;min-width:0;background:#fff;border:1px solid #d7dcee;border-radius:999px;padding:8px 12px;font:inherit;font-size:12.5px;font-weight:700;color:#1e2380;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#neg900 .n9sum{background:#fff;border:1px solid #e6e9f6;border-radius:14px;padding:10px 12px;margin-bottom:8px}',
      '#neg900 .n9row{display:flex;align-items:center;gap:8px;padding:3px 0;font-size:12.5px}',
      '#neg900 .n9row .sp{flex:1 1 auto;min-width:0;color:#6b7080}',
      '#neg900 .n9row b{color:#0a0c26}',
      '#neg900 .n9q{background:#fff;border:1px solid #d7dcee;border-radius:999px;padding:9px 12px;width:100%;font:inherit;font-size:13px;margin-bottom:8px}',
      '#neg900 .n9item{background:#fff;border:1px solid #e6e9f6;border-radius:14px;padding:9px 11px;margin-bottom:8px}',
      '#neg900 .n9i1{display:flex;align-items:center;gap:6px}',
      '#neg900 .n9i1 b{flex:1 1 auto;min-width:0;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#neg900 .n9bad{flex:0 0 auto;background:#fdecec;color:#b71c1c;border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:800;white-space:nowrap}',
      '#neg900 .n9i2{display:flex;align-items:center;gap:8px;margin-top:3px;font-size:11px;color:#6b7080}',
      '#neg900 .n9i2 .sp{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#neg900 .n9empty{text-align:center;color:#6b7080;padding:26px 10px;font-size:13px}',
      '#neg900 .n9err{background:#fdecec;color:#8e1b1b;border:1px solid #f6c9c9;border-radius:12px;padding:9px 11px;margin-bottom:8px;font-size:12.5px}',
      '#neg9panel{position:fixed;z-index:100080;background:#fff;border:1px solid #d7dcee;border-radius:14px;box-shadow:0 10px 30px #0a0c2633;display:none;min-width:200px;max-width:88vw;max-height:60vh;overflow:auto}',
      '#neg9panel div[data-neg9wh]{display:flex;align-items:center;gap:8px;padding:11px 12px;border-bottom:1px solid #f1f3fa;font-size:13px}',
      '#neg9panel div[data-neg9wh]:last-child{border-bottom:0}'
    ].join('');
    document.head.appendChild(st);
  }

  function host() {
    var w = document.getElementById('neg900');
    if (w) return w;
    w = document.createElement('div');
    w.id = 'neg900';
    w.innerHTML = '<div class="n9top"><button type="button" class="n9back" data-neg9close="1">رجوع</button>' +
      '<b>الأصناف السالبة</b>' +
      '<button type="button" class="n9rf" data-neg9rf="1">تحديث</button></div>' +
      '<div class="n9body"><div class="n9bar"><button type="button" class="n9wh" data-neg9open="1">المخزن: كل المخازن ⌄</button></div>' +
      '<div id="neg9sum"></div><input class="n9q" id="neg9q" placeholder="بحث بالاسم أو الباركود" autocomplete="off">' +
      '<div id="neg9list"><div class="n9empty">جاري التحميل…</div></div></div>';
    document.body.appendChild(w);
    return w;
  }

  function rows() {
    var st = STx();
    var prods = (st && st.prods) || [];
    var out = [];
    if (!N.map) return out;
    for (var i = 0; i < prods.length; i++) {
      var p = prods[i];
      if (!p) continue;
      var q = N.map[String(p.id)];
      if (q === undefined || q === null) continue;
      q = Number(q) || 0;
      if (q < 0) out.push({ p: p, q: q });
    }
    out.sort(function (a, b) { return a.q - b.q; });
    return out;
  }

  function shown(list) {
    var nq = norm(N.q);
    if (!nq) return list;
    return list.filter(function (x) {
      return norm(x.p.name + ' ' + (x.p.barcode || '')).indexOf(nq) >= 0;
    });
  }

  function paint() {
    var w = document.getElementById('neg900');
    if (!w) return;
    var t = w.querySelector('[data-neg9open]');
    var lb = 'المخزن: ' + (N.wh ? (whName(N.wh) || '—') : 'كل المخازن') + ' ⌄';
    if (t && t.textContent !== lb) t.textContent = lb;
    var sum = document.getElementById('neg9sum');
    var lst = document.getElementById('neg9list');
    if (N.err) {
      sum.innerHTML = '<div class="n9err">' + String(N.err) + '</div>';
      lst.innerHTML = '';
      return;
    }
    if (!N.map) { sum.innerHTML = ''; lst.innerHTML = '<div class="n9empty">جاري التحميل…</div>'; return; }
    var all = rows(), list = shown(all);
    var tp = 0, tv = 0, tc = 0;
    for (var i = 0; i < list.length; i++) {
      var a = Math.abs(list[i].q);
      tp += a;
      tv += a * (Number(list[i].p.piece_price) || 0);
      tc += a * (Number(list[i].p.cost) || 0);
    }
    sum.innerHTML = '<div class="n9sum">' +
      '<div class="n9row"><span class="sp">عدد الأصناف السالبة</span><b>' + num(list.length) + '</b></div>' +
      '<div class="n9row"><span class="sp">إجمالي النقص</span><b>' + num(tp) + ' قطعة</b></div>' +
      '<div class="n9row"><span class="sp">قيمته بسعر البيع</span><b>' + num(tv) + ' ج</b></div>' +
      '<div class="n9row"><span class="sp">تكلفته</span><b>' + num(tc) + ' ج</b></div>' +
      '</div>';
    if (!list.length) {
      lst.innerHTML = '<div class="n9empty">' + (all.length ? 'مفيش أصناف مطابقة للبحث' : 'مفيش أصناف سالبة — كل الأرصدة سليمة') + '</div>';
      return;
    }
    var h = '';
    for (var k = 0; k < list.length; k++) {
      var p = list[k].p, q = list[k].q, ab = Math.abs(q);
      h += '<div class="n9item"><div class="n9i1"><b>' + String(p.name || '') + '</b>' +
        '<span class="n9bad">' + inUnits(p, q) + '</span></div>' +
        '<div class="n9i2"><span class="sp">' + String(p.cat || 'عام') + ' • ' + num(ab) + ' قطعة</span>' +
        '<span>قيمة ' + num(ab * (Number(p.piece_price) || 0)) + ' ج</span>' +
        '<span>تكلفة ' + num(ab * (Number(p.cost) || 0)) + ' ج</span></div></div>';
    }
    lst.innerHTML = h;
  }

  function load() {
    var a = api();
    N.err = ''; N.map = null; paint();
    if (!a) { N.err = 'التطبيق لسه بيحمّل — جرّب تاني'; paint(); return; }
    if (N.loading) return;
    N.loading = true;
    var url = N.wh
      ? '/rest/v1/product_stock?warehouse_id=eq.' + N.wh + '&select=product_id,qty'
      : '/rest/v1/product_stock?select=product_id,qty';
    a(url).then(function (rs) {
      var m = {};
      (rs || []).forEach(function (r) {
        var k = String(r.product_id);
        m[k] = (m[k] || 0) + (Number(r.qty) || 0);
      });
      N.map = m; N.loading = false; paint();
    }).catch(function (e) {
      N.loading = false; N.map = null;
      N.err = 'تعذر تحميل أرصدة المخزن (' + String((e && e.message) || e || '') + ')';
      paint();
    });
  }

  function whsReady(cb) {
    var l = whList();
    if (l && l.length) { N.whs = l; cb(); return; }
    var a = api();
    if (!a) { cb(); return; }
    a('/rest/v1/warehouses?select=id,name,code,is_default,active&order=name').then(function (r) {
      N.whs = (r || []).filter(function (w) { return w.active !== false; });
      cb();
    }).catch(function () { cb(); });
  }

  function openPanel(btn) {
    var l = whList(), p = document.getElementById('neg9panel');
    if (!p) { p = document.createElement('div'); p.id = 'neg9panel'; document.body.appendChild(p); }
    if (!l.length) { try { window.toast('مفيش مخازن متاحة'); } catch (e) {} return; }
    var h = '<div data-neg9wh=""><span style="flex:1">كل المخازن</span>' + (!N.wh ? '<span style="font-size:11px;color:#0f7a4d">الحالي</span>' : '') + '</div>';
    for (var i = 0; i < l.length; i++) {
      h += '<div data-neg9wh="' + l[i].id + '"><span style="flex:1">' + String(l[i].name) + '</span>' +
        (String(l[i].id) === String(N.wh) ? '<span style="font-size:11px;color:#0f7a4d">الحالي</span>' : '') + '</div>';
    }
    p.innerHTML = h;
    var r = btn.getBoundingClientRect();
    p.style.top = Math.round(r.bottom + 4) + 'px';
    p.style.right = Math.round(Math.max(8, Math.min(window.innerWidth - r.right, window.innerWidth - 8))) + 'px';
    p.style.left = 'auto';
    p.style.display = 'block';
  }

  N.open = function () {
    css();
    var w = host();
    w.classList.add('on');
    N.isOpen = true;
    whsReady(function () {
      paint();
      load();
    });
  };
  N.close = function () {
    var w = document.getElementById('neg900');
    if (w) w.classList.remove('on');
    var p = document.getElementById('neg9panel');
    if (p) p.style.display = 'none';
    N.isOpen = false;
  };

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-neg9close]')) { ev.preventDefault(); N.close(); return; }
    if (t.closest('[data-neg9rf]')) { ev.preventDefault(); load(); return; }
    var op = t.closest('[data-neg9open]');
    if (op) {
      ev.preventDefault();
      var p = document.getElementById('neg9panel');
      if (p && p.style.display === 'block') { p.style.display = 'none'; return; }
      openPanel(op);
      return;
    }
    var it = t.closest('[data-neg9wh]');
    if (it) {
      ev.preventDefault();
      N.wh = it.getAttribute('data-neg9wh') || null;
      var pp = document.getElementById('neg9panel');
      if (pp) pp.style.display = 'none';
      load();
      return;
    }
    var pn = document.getElementById('neg9panel');
    if (pn && pn.style.display === 'block' && !t.closest('#neg9panel')) pn.style.display = 'none';
  }, true);

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t && t.id === 'neg9q') { N.q = t.value; paint(); }
  }, true);
})();
