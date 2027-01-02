/* pwh-900 — شاشة المنتجات: اختيار المخزن بضغطة، والكمية المتاحة للمخزن المختار بس.
   نفس عنصر اختيار المخزن اللي في شاشة الجرد. + كارت المنتج في سطرين وكل الوحدات. */
(function () {
  if (window.__PWH900) return;
  window.__PWH900 = 1;

  var P = { id: null, map: null, loading: false, err: 0, whs: null };
  window.__PWH = P;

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
  function whList() {
    if (P.whs && P.whs.length) return P.whs;
    try { return (window.__WH && window.__WH.list) || []; } catch (e) { return []; }
  }
  function whName(id) {
    var l = whList();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i].name;
    return '';
  }

  /* الكمية المعروضة للصنف: المخزن المختار لو محدد، وإلا إجمالي المخازن */
  window.__PSTK = function (p) {
    if (!p) return 0;
    if (!P.id) return Number(p.stock) || 0;
    if (!P.map) return Number(p.stock) || 0;
    var v = P.map[String(p.id)];
    return (v === undefined || v === null) ? 0 : Number(v) || 0;
  };

  function save() { try { localStorage.setItem('mk_pwh9', P.id ? String(P.id) : ''); } catch (e) {} }
  function restore() {
    try {
      var v = localStorage.getItem('mk_pwh9');
      if (v) P.id = v;
    } catch (e) {}
  }

  function load(cb) {
    var a = api();
    var st = STx();
    if (!st || !st.sess) { if (cb) cb(); return; }
    if (!P.id) { P.map = null; P.err = 0; if (cb) cb(); return; }
    if (!a || P.loading) { if (cb && !P.loading) cb(); return; }
    P.loading = true; P.err = 0;
    a('/rest/v1/product_stock?warehouse_id=eq.' + P.id + '&select=product_id,qty')
      .then(function (rows) {
        var m = {};
        (rows || []).forEach(function (r) { m[String(r.product_id)] = Number(r.qty) || 0; });
        P.map = m; P.loading = false;
        if (cb) cb();
      })
      .catch(function () { P.loading = false; P.err = 1; P.map = null; if (cb) cb(); });
  }

  /* ---------- الشكل ---------- */
  function css() {
    if (document.getElementById('pwh9css')) return;
    var st = document.createElement('style');
    st.id = 'pwh9css';
    st.textContent = [
      '.pwh9bar{display:flex;align-items:center;gap:8px;margin:0 0 8px}',
      '.pwh9bar .cnt9wh{flex:1 1 auto;min-width:0;background:#fff;border:1px solid #d7dcee;border-radius:999px;padding:7px 12px;font:inherit;font-size:12.5px;font-weight:700;color:#1e2380;text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.pwh9bar .pwh9tag{font-size:11px;color:#6b7080;white-space:nowrap}',
      '#pwh9panel{position:fixed;z-index:100060;background:#fff;border:1px solid #d7dcee;border-radius:14px;box-shadow:0 10px 30px #0a0c2633;display:none;min-width:200px;max-width:88vw;max-height:60vh;overflow:auto}',
      '#pwh9panel div[data-pwh9wh]{display:flex;align-items:center;gap:8px;padding:11px 12px;border-bottom:1px solid #f1f3fa;font-size:13px}',
      '#pwh9panel div[data-pwh9wh]:last-child{border-bottom:0}',
      '.p9c{padding:9px 11px !important}',
      '.p9r1{display:flex;align-items:center;gap:6px;min-width:0}',
      '.p9r1 .p9n{flex:1 1 auto;min-width:0;font-size:13.5px;line-height:1.35;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}',
      '.p9r1 .p9s{flex:0 0 auto;font-size:11.5px;white-space:nowrap;max-width:52%;overflow:hidden;text-overflow:ellipsis}',
      '.p9r2{display:flex;align-items:center;gap:4px;margin-top:3px}',
      '.p9r2 .p9m{flex:1 1 auto;min-width:0;font-size:11px;color:#6b7080;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.p9r2 .p9k{flex:0 0 auto;border:0;background:#eef0fa;color:#1e2380;border-radius:9px;padding:3px 7px;font-size:12px;line-height:1.2;cursor:pointer}',
      '.p9a{display:none;align-items:center;gap:6px;margin-top:7px;flex-wrap:wrap}',
      '.p9a.on{display:flex}',
      '.p9w{color:#b45309;font-size:11.5px;font-weight:700;margin-top:4px}'
    ].join('');
    document.head.appendChild(st);
  }

  function prodPage() {
    var st = STx();
    if (!st || st.tab !== 'prod') return null;
    var pages = document.querySelectorAll('.page');
    for (var i = 0; i < pages.length; i++) {
      if (pages[i].querySelector('input#pq') || pages[i].querySelector('[data-a="newprod"]')) return pages[i];
    }
    return null;
  }

  function label() {
    if (!P.id) return 'المخزن: كل المخازن ⌄';
    return 'المخزن: ' + (whName(P.id) || '—') + ' ⌄';
  }

  function ensure() {
    css();
    var page = prodPage();
    var old = document.getElementById('pwh9bar');
    if (!page) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    var b = old;
    if (!b || b.parentNode !== page) {
      b = document.createElement('div');
      b.id = 'pwh9bar';
      b.className = 'pwh9bar';
      b.innerHTML = '<button type="button" class="cnt9wh" data-pwh9open="1">' + label() + '</button>';
      page.insertBefore(b, page.firstChild);
    }
    var t = b.querySelector('[data-pwh9open]');
    if (t && t.textContent !== label()) t.textContent = label();
  }

  /* ---------- لوحة المخازن ---------- */
  function panel() {
    var p = document.getElementById('pwh9panel');
    if (p) return p;
    p = document.createElement('div');
    p.id = 'pwh9panel';
    document.body.appendChild(p);
    return p;
  }
  function openPanel(btn) {
    var l = whList(), p = panel();
    if (!l.length) { try { window.toast('مفيش مخازن متاحة'); } catch (e) {} return; }
    var h = '<div data-pwh9wh="">' +
      '<span style="flex:1">كل المخازن</span>' + (!P.id ? '<span style="font-size:11px;color:#0f7a4d">الحالي</span>' : '') + '</div>';
    for (var i = 0; i < l.length; i++) {
      h += '<div data-pwh9wh="' + l[i].id + '"><span style="flex:1">' + String(l[i].name) + '</span>' +
        (String(l[i].id) === String(P.id) ? '<span style="font-size:11px;color:#0f7a4d">الحالي</span>' : '') + '</div>';
    }
    p.innerHTML = h;
    var r = btn.getBoundingClientRect();
    p.style.top = Math.round(r.bottom + 4) + 'px';
    p.style.right = Math.round(Math.max(8, Math.min(window.innerWidth - r.right, window.innerWidth - 8))) + 'px';
    p.style.left = 'auto';
    p.style.display = 'block';
  }
  function closePanel() { var p = document.getElementById('pwh9panel'); if (p) p.style.display = 'none'; }

  function pick(id) {
    P.id = id || null;
    save();
    closePanel();
    var t = document.querySelector('[data-pwh9open]');
    if (t) t.textContent = label();
    load(function () {
      try { if (typeof window.render === 'function') window.render(); } catch (e) {}
      setTimeout(ensure, 40);
    });
  }

  /* ---------- أحداث ---------- */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var op = t.closest('[data-pwh9open]');
    if (op) {
      ev.preventDefault(); ev.stopPropagation();
      var p = document.getElementById('pwh9panel');
      if (p && p.style.display === 'block') { closePanel(); return; }
      openPanel(op);
      return;
    }
    var it = t.closest('[data-pwh9wh]');
    if (it) { ev.preventDefault(); ev.stopPropagation(); pick(it.getAttribute('data-pwh9wh')); return; }
    var card = t.closest('[data-p9card]');
    if (card) {
      ev.preventDefault(); ev.stopPropagation();
      try {
        var A = (window.__MK && window.__MK.A) || window.A || {};
        if (A.xcard) A.xcard({ id: card.getAttribute('data-p9card') });
      } catch (e) {}
      return;
    }
    var more = t.closest('[data-p9more]');
    if (more) {
      ev.preventDefault(); ev.stopPropagation();
      var id = more.getAttribute('data-p9more');
      var act = document.querySelector('[data-p9act="' + id + '"]');
      if (act) act.classList.toggle('on');
      return;
    }
    if (t.closest('[data-p9act]')) { ev.stopPropagation(); return; }
    var pn = document.getElementById('pwh9panel');
    if (pn && pn.style.display === 'block' && !t.closest('#pwh9panel')) closePanel();
  }, true);

  /* أي تفاعل في التطبيق يعيد الرسم — نتأكد إن الشريط موجود */
  document.addEventListener('click', function () { setTimeout(ensure, 60); setTimeout(ensure, 900); }, false);
  document.addEventListener('change', function () { setTimeout(ensure, 60); }, false);
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t && t.id === 'pq') setTimeout(ensure, 60);
  }, true);

  try {
    var _r = window.render;
    if (typeof _r === 'function') {
      window.render = function () {
        var out = _r.apply(this, arguments);
        try { ensure(); } catch (e) {}
        return out;
      };
    }
  } catch (e) {}

  restore();
  setTimeout(function () {
    var l = whList();
    if (!l.length) {
      var a = api();
      if (a) a('/rest/v1/warehouses?select=id,name,code,is_default,active&order=name').then(function (r) {
        P.whs = (r || []).filter(function (w) { return w.active !== false; });
        if (!P.id && P.whs.length === 1) P.id = String(P.whs[0].id);
        load(function () { try { if (typeof window.render === 'function') window.render(); } catch (e) {} });
        ensure();
      }).catch(function () {});
    } else {
      load(function () {});
      ensure();
    }
  }, 1200);
  setTimeout(ensure, 2600);
  setTimeout(ensure, 5000);
})();
