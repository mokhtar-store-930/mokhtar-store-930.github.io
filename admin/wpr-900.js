/* wpr-900 — أسعار المخازن في شاشة الصنف: تقرا وتكتب على جدول warehouse_prices مباشرة
   (بدل الدوال اللي مش موجودة على السيرفر)، وقسم واحد بس في الشاشة. */
(function () {
  if (window.__WPR900) return;
  window.__WPR900 = 1;

  var W = { pid: null, rows: null, busy: false, err: '', msg: '', saving: false, vals: {}, p: null };
  window.__WPR9 = W;

  function api() { try { return window.__MK.api; } catch (e) { return null; } }
  function esc9(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function numv(v) {
    var x = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, ''));
    return isFinite(x) ? x : null;
  }
  function whs() {
    try { return ((window.__WH && window.__WH.list) || []).filter(function (w) { return w && w.active !== false; }); }
    catch (e) { return []; }
  }
  function units(p) {
    var raw = null;
    try { if (window.__U4 && window.__U4.unitsOf) raw = window.__U4.unitsOf(p); } catch (e) {}
    var out = [], seen = {};
    if (raw && raw.length) {
      for (var i = 0; i < raw.length; i++) {
        var u = raw[i] && raw[i].unit;
        if (!u || seen[u]) continue;
        seen[u] = 1; out.push(u);
      }
    }
    if (!out.length) {
      var per = Number(p && p.per || 1);
      if (per > 1) out.push('c');
      out.push('p');
    }
    return out;
  }
  function uname(u) {
    try { if (typeof window.__UL === 'function') return window.__UL(u); } catch (e) {}
    return ({ c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة' })[u] || String(u);
  }
  function key(w, u) { return String(w) + '|' + String(u); }
  function stored(pid, w, u) {
    var r = (W.rows || []).filter(function (x) {
      return String(x.warehouse_id) === String(w) && String(x.unit || 'p') === String(u);
    })[0];
    if (!r) return '';
    var v = (r.price !== undefined && r.price !== null) ? r.price : r.piece_price;
    if (v === null || v === undefined || Number(v) === 0) return '';
    return String(v);
  }

  function load(p) {
    var pid = String(p && p.id || '');
    var a = api();
    if (!pid || !a) return;
    if (W.pid === pid && (W.rows || W.busy)) return;
    W.pid = pid; W.busy = true; W.err = ''; W.rows = null; W.vals = {};
    a('/rest/v1/warehouse_prices?product_id=eq.' + encodeURIComponent(pid) + '&select=warehouse_id,unit,price')
      .then(function (r) {
        W.rows = (r || []).map(function (x) {
          return { warehouse_id: x.warehouse_id, unit: x.unit || 'p', price: x.price };
        });
        try {
          var seen = {}, extra = [];
          W.rows.forEach(function (x) { if (x.unit && !seen[x.unit]) { seen[x.unit] = 1; extra.push(x.unit); } });
          window.__EXTRA_UNITS9 = window.__EXTRA_UNITS9 || {};
          window.__EXTRA_UNITS9[pid] = extra;
        } catch (e) {}
        W.busy = false;
        redraw();
      })
      .catch(function (e) {
        W.busy = false; W.rows = null;
        W.err = 'أسعار المخازن مش متاحة دلوقتي (' + String((e && e.message) || e || '') + ') — اضغط تحديث';
        redraw();
      });
  }

  function redraw() {
    try { if (typeof window.render === 'function') window.render(); } catch (e) {}
    setTimeout(dedupe, 30);
  }

  function save() {
    var p = W.p || window.__WPU3P || null;
    var pid = p && p.id ? String(p.id) : '';
    var a = api();
    if (!pid || !a) { W.msg = 'افتح صنف محفوظ الأول'; redraw(); return; }
    if (W.saving) return;
    var ins = [], del = [];
    Object.keys(W.vals || {}).forEach(function (k) {
      var parts = k.split('|'), w = parts[0], u = parts[1];
      var raw = String(W.vals[k] == null ? '' : W.vals[k]).trim();
      if (raw === '') {
        if (stored(pid, w, u) !== '') del.push({ w: w, u: u });
        return;
      }
      var v = numv(raw);
      if (v === null || v < 0) return;
      ins.push({ product_id: Number(pid), warehouse_id: isFinite(Number(w)) ? Number(w) : w, unit: u, price: v });
    });
    if (!ins.length && !del.length) { W.msg = 'اكتب سعر في خانة الأول'; redraw(); return; }
    W.saving = true; W.msg = 'جاري الحفظ…'; redraw();
    var jobs = [];
    if (ins.length) {
      jobs.push(a('/rest/v1/warehouse_prices?on_conflict=product_id,warehouse_id,unit', {
        method: 'POST', body: ins, prefer: 'resolution=merge-duplicates,return=minimal'
      }));
    }
    del.forEach(function (d) {
      jobs.push(a('/rest/v1/warehouse_prices?product_id=eq.' + encodeURIComponent(pid) +
        '&warehouse_id=eq.' + encodeURIComponent(d.w) + '&unit=eq.' + encodeURIComponent(d.u), { method: 'DELETE' }));
    });
    Promise.all(jobs).then(function () {
      W.saving = false; W.vals = {}; W.rows = null; W.pid = null;
      W.msg = 'اتحفظت أسعار المخازن';
      load(p);
      try { if (window.toast) toast('اتحفظت أسعار المخازن'); } catch (e) {}
      redraw();
    }).catch(function (e) {
      W.saving = false;
      W.msg = '';
      W.err = 'الأسعار ما اتحفظتش (' + String((e && e.message) || e || '') + ') — جرّب تاني';
      redraw();
    });
  }
  W.save = save;

  function body(p) {
    var us = units(p), l = whs();
    var h = '<div class="mut" style="font-weight:bold;font-size:12.5px;margin-bottom:2px">أسعار المخازن</div>';
    h += '<div class="mut" style="font-size:11px;margin-bottom:6px">سعر بيع كل وحدة في كل مخزن. الفاضي = سعر الصنف الأساسي.</div>';
    if (W.err) h += '<div class="err">' + esc9(W.err) + '</div>';
    if (!l.length) h += '<div class="mut">مفيش مخازن.</div>';
    else if (!W.rows && W.busy) h += '<div class="mut">جاري التحميل…</div>';
    else {
      l.forEach(function (w) {
        h += '<div style="margin-top:8px"><div style="font-weight:bold;font-size:12.5px;margin-bottom:4px">' + esc9(w.name) + '</div>';
        h += '<div style="display:flex;flex-wrap:wrap;gap:6px">';
        us.forEach(function (u) {
          var k = key(w.id, u);
          var v = (W.vals[k] !== undefined) ? W.vals[k] : stored(p.id, w.id, u);
          var wid = us.length > 2 ? '33.33' : '50';
          h += '<div style="width:calc(' + wid + '% - 4px);min-width:88px"><div class="mut" style="font-size:10.5px">' + esc9(uname(u)) + '</div>' +
            '<input class="wpuin" data-wh="' + esc9(w.id) + '" data-unit="' + esc9(u) + '" inputmode="decimal" value="' + esc9(v) + '" placeholder="—" style="width:100%;box-sizing:border-box"></div>';
        });
        h += '</div></div>';
      });
      if (p.id) h += '<button type="button" class="btn ghost" style="width:auto;padding:8px 14px;margin-top:10px" data-wpr9save="1">حفظ أسعار الوحدات</button>';
    }
    if (W.msg) h += '<div class="mut" style="margin-top:6px">' + esc9(W.msg) + '</div>';
    return h;
  }

  window.WPBLOCK = function (p) {
    if (!p) return '';
    window.__WPU3P = p;
    W.p = p;
    if (p.id) load(p);
    return '<div data-wpr9="1" style="margin:10px 0 6px;border:1px solid #e1e4f4;border-radius:10px;padding:10px;background:#f7f8fd">' + body(p) + '</div>';
  };

  /* قسم واحد بس: نخفي أي بلوك «أسعار المخازن» تاني في نفس الشاشة */
  function dedupe() {
    var mine = document.querySelector('[data-wpr9="1"]');
    if (!mine) return;
    var sheet = mine.parentNode;
    var all = (sheet || document).querySelectorAll('div');
    for (var i = 0; i < all.length; i++) {
      var d = all[i];
      if (d === mine || d.contains(mine) || mine.contains(d)) continue;
      var t = (d.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.indexOf('أسعار المخازن') !== 0) continue;
      if (d.querySelector('input,button,select')) {
        if (!d.querySelector('[data-wpr9="1"]')) d.style.setProperty('display', 'none', 'important');
      }
    }
  }

  /* الباركود الواحد القديم يتشال من الشاشة لما باركود الوحدات موجود (القيمة بتفضل في الصفحة للحفظ) */
  function hideOldBc() {
    try {
      var bc = document.getElementById('e_bc');
      if (!bc) return;
      if (!document.getElementById('ps_bc_p') && !document.getElementById('ps_bc_c')) return;
      var row = bc.closest ? bc.closest('.row') : null;
      if (row) row.style.setProperty('display', 'none', 'important');
      else bc.style.setProperty('display', 'none', 'important');
      var host = (row && row.parentNode) || bc.parentNode;
      if (host) {
        var lbls = host.querySelectorAll('label.lbl');
        for (var i = 0; i < lbls.length; i++) {
          var tx = (lbls[i].textContent || '');
          if (tx.indexOf('الباركود') >= 0 && tx.indexOf('باركود الوحدات') < 0) lbls[i].style.setProperty('display', 'none', 'important');
        }
      }
    } catch (e) {}
  }
  window.__WPR9HIDEBC = hideOldBc;
  window.__WPR9DEDUPE = dedupe;

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.classList || !t.classList.contains('wpuin')) return;
    var w = t.getAttribute('data-wh'), u = t.getAttribute('data-unit');
    if (!w || !u) return;
    W.vals[key(w, u)] = t.value;
  }, true);

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest('[data-wpr9save]')) { ev.preventDefault(); ev.stopPropagation(); save(); return; }
    if (t.closest('[data-wpr9reload]')) { ev.preventDefault(); ev.stopPropagation(); W.rows = null; W.pid = null; W.err = ''; load(W.p); return; }
  }, true);

  document.addEventListener('click', function () { setTimeout(dedupe, 60); setTimeout(hideOldBc, 120); setTimeout(dedupe, 400); }, false);
  setTimeout(hideOldBc, 800); setTimeout(hideOldBc, 2500);
})();
