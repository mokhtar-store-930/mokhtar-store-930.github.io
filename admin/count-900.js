/* count-900 — شاشة الجرد: رأس مضغوط + كارت قصير بسطرين، خانة عدد لكل وحدة،
   المتاح بالوحدات بالظبط، الفرق بعد تحويل كل وحدة، وبحث عربي/باركود. */
(function () {
  if (window.__COUNT900) return;
  window.__COUNT900 = 1;

  function STx() { return (window.__MK && window.__MK.ST) || window.ST || null; }
  function Xx() { return (window.__MK && window.__MK.X) || window.X || null; }
  function Ax() { return (window.__MK && window.__MK.A) || window.A || null; }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0626/g, '\u064A')
      .replace(/\u0624/g, '\u0648')
      .replace(/\u0629/g, '\u0647')
      .replace(/[^\w\u0600-\u06FF0-9]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function dless(s) {
    return norm(s).replace(/[\u0628\u062A\u062B]/g, '\u0628').replace(/[\u062C\u062D\u062E]/g, '\u062D')
      .replace(/[\u062F\u0630]/g, '\u062F').replace(/[\u0631\u0632]/g, '\u0631')
      .replace(/[\u0633\u0634]/g, '\u0633').replace(/[\u0635\u0636]/g, '\u0635')
      .replace(/[\u0637\u0638]/g, '\u0637').replace(/[\u0639\u063A]/g, '\u0639')
      .replace(/[\u0641\u0642]/g, '\u0641');
  }
  function toks(q) { var n = norm(q); return n ? n.split(' ') : []; }

  function unitsOf(p) {
    if (!p) return [{ unit: 'p', pieces: 1 }];
    var raw = null;
    try { if (window.__U4 && window.__U4.unitsOf) raw = window.__U4.unitsOf(p); } catch (e) {}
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
  var UNAMES = { c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة', d: 'دستة' };
  function unitName(u) { var k = String(u || ''); return UNAMES[k] || ''; }
  function num(x) {
    var v = Number(x || 0);
    if (!isFinite(v)) v = 0;
    var s = Math.abs(v).toFixed(2);
    if (s.slice(-3) === '.00') s = s.slice(0, -3);
    var p = s.split('.');
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (v < 0 ? '-' : '') + p.join('.');
  }
  function piecesOf(p) {
    var v = null;
    try { if (typeof window.WHSTK === 'function') v = window.WHSTK(p); } catch (e) {}
    if (v === null || v === undefined || !isFinite(Number(v))) return null;
    return Number(v);
  }
  function inUnits(p, pcs) {
    if (pcs === null) return '—';
    var us = unitsOf(p), left = Math.max(0, Math.round(pcs)), parts = [];
    for (var i = 0; i < us.length; i++) {
      var sz = Number(us[i].pieces) || 1;
      var q = Math.floor(left / sz);
      left -= q * sz;
      if (q > 0) parts.push(q + ' ' + unitName(us[i].unit));
    }
    if (!parts.length) parts.push('0 ' + unitName(us[us.length - 1].unit));
    return parts.join(' + ');
  }

  function whList() { try { return (window.__WH && window.__WH.list) || []; } catch (e) { return []; } }
  function whId() { try { return (window.__WH || {}).id; } catch (e) { return null; } }
  function whName() {
    var l = whList(), id = whId();
    for (var i = 0; i < l.length; i++) if (String(l[i].id) === String(id)) return l[i].name;
    return l.length ? l[0].name : '—';
  }

  var CSS = [
    'html body .page .cnt9old{display:none!important}',
    'html body .app .cnt9old{display:none!important}',
    'html body #cnt9bar .cnt9whsel{color:#1e2380!important;-webkit-text-fill-color:#1e2380!important;background:#fff!important;border:1px solid #d7dcee!important;border-radius:999px!important;padding:6px 10px!important;font-size:13px!important;font-weight:700!important;height:36px!important;min-height:0!important;opacity:1!important}',
    'html body #cnt9bar .cnt9chip{background:#eef1fb!important;color:#1e2380!important;border:1px solid #d7dcee!important;border-radius:999px!important;padding:5px 11px!important;font-size:12px!important;font-weight:700!important;white-space:nowrap!important}',
    'html body #cnt9bar .cnt9chip.on{background:#1e2380!important;color:#fff!important}',
    'html body .cnt9old{display:none!important}',
    'html body .cnt9bar{display:flex!important;align-items:center;gap:6px;margin:0 0 7px;flex-wrap:nowrap}',
    'html body .cnt9wh{flex:1 1 auto;min-width:0;background:#fff;border:1px solid #d7dcee;border-radius:999px;padding:6px 11px;',
    'font-size:11.5px;font-family:inherit;color:#1e2a78;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}',
    'html body .cnt9mini{flex:0 0 auto;background:#fff;border:1px solid #d7dcee;border-radius:999px;padding:6px 11px;font-size:11.5px;font-family:inherit;color:#3a4260}',
    'html body .cnt9filt{display:flex!important;flex-direction:column!important;align-items:stretch!important;gap:6px!important;width:100%!important;margin:0 0 6px!important}',
    'html body .cnt9filt input{flex:1 1 auto!important;min-width:0!important;height:36px!important;min-height:0!important;border:1px solid #d7dcee!important;border-radius:11px!important;background:#fff!important;font-size:12.5px!important;font-family:inherit!important;padding:0 10px!important;box-sizing:border-box!important}',
    'html body .cnt9filt select{flex:0 0 auto!important;width:100%!important;height:36px!important;min-height:0!important;border:1px solid #d7dcee!important;border-radius:11px!important;background:#fff!important;font-size:12.5px!important;font-family:inherit!important;padding:0 6px!important;box-sizing:border-box!important}',
    'html body .cnt9bar{flex-wrap:wrap!important}',
    'html body .cnt9filter{display:flex!important;align-items:center!important;gap:6px!important;margin:0 0 6px!important;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important;flex-wrap:nowrap!important}',
    'html body .cnt9filter input,html body .cnt9filter select{height:36px!important;min-height:0!important;border:1px solid #d7dcee!important;border-radius:11px!important;background:#fff!important;font-size:12.5px!important;font-family:inherit!important;padding:0 10px!important;box-sizing:border-box!important}',
    'html body .cnt9filter input{flex:1 1 auto!important;min-width:0!important}',
    'html body .cnt9filter select{flex:0 0 108px!important;width:108px!important}',
    'html body .cnt9filter .lbl,html body .cnt9filter label{display:none!important}',
    'html body .cnt9card{background:#fff!important;border:1px solid #e6e9f4!important;border-radius:11px!important;padding:6px 8px!important;margin:0 0 6px!important;',
    'height:70px!important;min-height:70px!important;max-height:70px!important;display:flex!important;flex-direction:column!important;justify-content:space-between!important;gap:2px!important;overflow:hidden!important}',
    'html body .cnt9r1{display:flex!important;align-items:flex-start!important;gap:8px!important;height:30px!important;min-height:30px!important;overflow:hidden!important}',
    'html body .cnt9nm{flex:1 1 auto!important;min-width:0!important}',
    'html body .cnt9nm b{display:block!important;font-size:12px!important;line-height:15px!important;height:15px!important;font-weight:700!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;margin:0!important}',
    'html body .cnt9nm small{display:block!important;font-size:9px!important;line-height:11px!important;height:11px!important;color:#8a92ab!important;margin:1px 0 0!important}',
    'html body .cnt9sys{flex:0 0 auto!important;text-align:left!important;font-size:10px!important;line-height:12px!important;color:#5b6480!important;max-width:150px!important;height:26px!important;overflow:hidden!important}',
    'html body .cnt9sys b{color:#0b1020!important;font-size:10.5px!important;font-weight:700!important}',
    'html body .cnt9r2{display:flex!important;align-items:center!important;gap:10px!important;height:30px!important;min-height:30px!important;overflow:hidden!important}',
    'html body .cnt9u{display:flex!important;align-items:center!important;gap:5px!important}',
    'html body .cnt9u .lb{font-size:11.5px!important;color:#4b5563!important;font-weight:700!important;white-space:nowrap!important}',
    'html body .cnt9r1 .cnt9nm b{font-size:12.5px!important;line-height:18px!important;height:18px!important}',
    'html body .cnt9sys{font-size:10.5px!important;line-height:18px!important;height:18px!important;white-space:nowrap!important;max-width:none!important}',
    'html body .cnt9u{gap:4px!important}',
    'html body .cnt9u input{width:58px!important;height:30px!important;min-height:0!important;border:1.5px solid #1e2a78!important;border-radius:9px!important;font-size:13px!important;font-weight:700!important;text-align:center!important;background:#fbfcff!important}',
    'text-align:center!important;font-size:12.5px!important;font-weight:700!important;font-family:inherit!important;color:#0b1020!important;background:#fff!important;padding:0 2px!important;margin:0!important}',
    'html body .cnt9u input::placeholder{color:#b8bfd4!important;font-weight:600!important}',
    'html body .cnt9dif{flex:1 1 auto!important;min-width:0!important;text-align:left!important;font-size:10.5px!important;line-height:14px!important;color:#98a0b8!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}',
    'html body .cnt9dif.neg{color:#b91c1c!important;font-weight:700!important}',
    'html body .cnt9empty{padding:16px!important;text-align:center!important;color:#98a0b8!important;font-size:12px!important}',
    'html body #cnt9host{padding-bottom:250px}',
    /* شاشة الجرد: نشيل العنوان الكبير وزرار الطباعة القديم عشان ٨ كروت يظهروا في الشاشة */
    'html body .page.cnt9on h2{display:none!important}',
    'html body .page.cnt9on>button{display:none!important}',
    'html body .page.cnt9on [data-a="stprint"]{display:none!important}',
    'html body .page.cnt9on>.row>button{min-height:0!important;height:34px!important;padding:0 10px!important;font-size:12px!important}',
    'html body .page.cnt9on .cnt9bar{margin:2px 0 5px!important}',
    'html body .cnt9card{margin:0 0 4px!important;padding:4px 8px 6px!important;height:auto!important;min-height:64px!important;max-height:none!important;overflow:visible!important}',
    'html body .cnt9r1{height:24px!important;min-height:24px!important}',
    'html body .cnt9r2{height:32px!important;min-height:32px!important}',
    'html body .cnt9u input{height:26px!important}',
    'html body #cnt9bar900{position:fixed!important;z-index:960!important;left:10px!important;right:10px!important;background:#fff!important;border:1px solid #dfe3f0!important;',
    'border-radius:12px!important;box-shadow:0 14px 34px rgba(11,16,32,.2)!important;overflow:hidden!important;display:none}'
  ].join('');
  function css() {
    if (document.getElementById('count900css')) return;
    var s = document.createElement('style');
    s.id = 'count900css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function countPage() {
    var st = STx();
    if (!st || st.tab !== 'count') return null;
    var x = Xx();
    if (x && x.csub === 'log') return null;
    return document.querySelector('.app .page');
  }

  /* hide the tall app blocks: warehouse box, print box, caption, long hint */
  function hideOld(page) {
    try { page.classList.add('cnt9on'); } catch (e) {}
    var boxes = page.querySelectorAll('.box');
    for (var i = 0; i < boxes.length; i++) {
      var bx = boxes[i];
      if (bx.classList.contains('cnt9card')) continue;
      var t = bx.innerText || '';
      var hasInp = bx.querySelector('input[data-ch^="cnt"]');
      var isFilter = !!bx.querySelector('input[data-ch^="cntq"],select[data-ch^="cntc"],input[data-ch^="cntc"]');
      if (isFilter) {
        if (!bx.classList.contains('cnt9filter')) bx.classList.add('cnt9filter');
        try {
          var si = bx.querySelector('input[data-ch^="cntq"]');
          if (si && !si.placeholder) si.placeholder = 'ابحث باسم الصنف أو الباركود';
        } catch (e) {}
        continue;
      }
      var isPrint = (t.indexOf('طباعة') >= 0 && !hasInp && t.length < 30);
      if (hasInp || t.indexOf('بالسيستم') >= 0 || t.indexOf('مخزن الجرد') >= 0 || isPrint) {
        if (!bx.classList.contains('cnt9old')) bx.classList.add('cnt9old');
      }
    }
    var bts = page.querySelectorAll('button,[data-a]');
    for (var q = 0; q < bts.length; q++) {
      var bt = bts[q];
      if (bt.closest('#cnt9bar')) continue;
      var btx = bt.innerText || '';
      if (btx.indexOf('طباعة') >= 0 && btx.length < 20) {
        if (!bt.classList.contains('cnt9old')) bt.classList.add('cnt9old');
        try { bt.style.setProperty('display', 'none', 'important'); } catch (e) {}
      }
    }
    try {
      var kids2 = page.children;
      for (var z3 = 0; z3 < kids2.length; z3++) {
        var el3 = kids2[z3];
        if (!el3 || !el3.tagName) continue;
        if (el3.id === 'cnt9bar' || el3.id === 'cnt9host') continue;
        if (el3.tagName === 'H2') continue;
        if (el3.querySelector && el3.querySelector('[data-cntsum]')) continue;
        var t3 = el3.innerText || '';
        if (t3.indexOf('جرد جديد') >= 0 && t3.length < 80) continue;
        if (!el3.classList.contains('cnt9old')) el3.classList.add('cnt9old');
      }
    } catch (e) {}
    try {
      var stray = page.querySelectorAll('input');
      for (var z = 0; z < stray.length; z++) {
        var si2 = stray[z];
        if (si2.closest('#cnt9bar') || si2.closest('.cnt9card')) continue;
        var ch = si2.getAttribute('data-ch') || '';
        if (ch) continue;
        if (!String(si2.placeholder || '').trim() && !String(si2.value || '').trim()) {
          try { si2.style.setProperty('display', 'none', 'important'); } catch (e) {}
          if (si2.parentElement && si2.parentElement.children.length === 1) {
            try { si2.parentElement.style.setProperty('display', 'none', 'important'); } catch (e) {}
          }
        }
      }
    } catch (e) {}
    var ms = page.querySelectorAll('.mut');
    for (var k = 0; k < ms.length; k++) {
      var mt = ms[k].innerText || '';
      if (mt.indexOf('الفرق بيتطبق') >= 0 || mt.indexOf('الكمية اللي في السيستم') >= 0) {
        if (!ms[k].classList.contains('cnt9old')) ms[k].classList.add('cnt9old');
      }
    }
  }

  function printAct() {
    var page = countPage();
    if (!page) return null;
    var bs = page.querySelectorAll('button[data-a]');
    for (var i = 0; i < bs.length; i++) {
      var t = bs[i].innerText || '';
      if (t.indexOf('طباعة') >= 0) return bs[i].getAttribute('data-a');
    }
    return null;
  }

  function bar(page) {
    var b = document.getElementById('cnt9bar');
    if (b && b.parentNode === page) return b;
    b = document.createElement('div');
    b.id = 'cnt9bar';
    b.className = 'cnt9bar';
    var cats = ['الكل'];
    try {
      var st0 = STx();
      (st0 && st0.prods || []).forEach(function (pp) {
        var c = String((pp && pp.cat) || 'عام');
        if (cats.indexOf(c) < 0) cats.push(c);
      });
    } catch (e) {}
    var catOpts = cats.map(function (c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
    var whs = [];
    try { whs = whList() || []; } catch (e) { whs = []; }
    var whOpts = whs.map(function (w) {
      var sel = (String(w.id) === String(whId())) ? ' selected' : '';
      return '<option value="' + esc(String(w.id)) + '"' + sel + '>' + esc(String(w.name || '')) + '</option>';
    }).join('');
    if (!whOpts) whOpts = '<option value="">المخزن: —</option>';
    var curCat = 'الكل';
    try { var x0 = Xx(); curCat = String((x0 && x0.cc) || 'الكل'); } catch (e) {}
    var chips = cats.map(function (c) {
      var on = (String(c) === curCat) ? ' on' : '';
      return '<button type="button" class="cnt9chip' + on + '" data-cnt9cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
    b.innerHTML = '<div class="cnt9row1" style="display:flex;gap:6px;align-items:center;width:100%">'
      + '<button type="button" class="cnt9wh" data-cnt9wh="1" style="flex:1 1 auto;min-width:0;text-align:right;height:36px;min-height:0">المخزن: ' + esc(whName()) + ' ⌄</button>'
      + '<button type="button" class="cnt9mini" data-cnt9print="1">🖨️ طباعة</button></div>'
      + '<div class="cnt9filt"><input id="cnt9q" placeholder="ابحث باسم الصنف أو الباركود" autocomplete="off"></div>'
      + '<div class="cnt9cats" style="display:flex;gap:6px;overflow-x:auto;padding:2px 0 4px;width:100%">' + chips + '</div>';
    var anchor = null, kids = page.children;
    for (var i = 0; i < kids.length; i++) {
      var t = kids[i].innerText || '';
      if (t.indexOf('جرد جديد') >= 0) { anchor = kids[i]; break; }
    }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    else page.insertBefore(b, page.firstChild);
    return b;
  }

  function host(page) {
    var h = document.getElementById('cnt9host');
    if (h && h.parentNode === page) return h;
    h = document.createElement('div');
    h.id = 'cnt9host';
    var anchor = null, kids = page.children;
    for (var i = 0; i < kids.length; i++) {
      var t = kids[i].innerText || '';
      if (t.indexOf('جرد جديد') >= 0) { anchor = kids[i]; break; }
    }
    var bb = document.getElementById('cnt9bar');
    if (bb && bb.parentNode === page && bb.nextSibling) { page.insertBefore(h, bb.nextSibling); return h; }
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(h, anchor.nextSibling);
    else page.appendChild(h);
    return h;
  }

  function filt() {
    var st = STx(), x = Xx();
    if (!st || !st.prods) return [];
    var q = toks((x && x.cnq) || '');
    var out = [];
    for (var i = 0; i < st.prods.length; i++) {
      var p = st.prods[i];
      if (!p || p.active === false) continue;
      if (x && x.cc && x.cc !== 'الكل' && (p.cat || 'عام') !== x.cc) continue;
      if (q.length) {
        var t = norm(p.name) + ' ' + norm(p.barcode || '');
        var ok = true, k = 0;
        for (k = 0; k < q.length; k++) if (t.indexOf(q[k]) < 0) { ok = false; break; }
        if (!ok) {
          var t2 = dless(p.name) + ' ' + dless(p.barcode || '');
          ok = true;
          for (k = 0; k < q.length; k++) if (t2.indexOf(dless(q[k])) < 0) { ok = false; break; }
        }
        if (!ok) continue;
      }
      out.push(p);
    }
    return out.slice(0, 150);
  }

  function rowHtml(p) {
    var us = unitsOf(p), pcs = piecesOf(p), h = '';
    for (var i = 0; i < us.length; i++) {
      var _un = unitName(us[i].unit);
      h += '<div class="cnt9u">' + (_un ? '<span class="lb">' + _un + '</span>' : '') +
        '<input inputmode="numeric" data-cnt9u="' + us[i].unit + '" data-pid="' + p.id + '" placeholder="—"></div>';
    }
    return '<div class="cnt9card" data-cnt9card="' + p.id + '">' +
      '<div class="cnt9r1"><div class="cnt9nm"><b>' + String(p.name || '') + '</b></div>' +
        '<div class="cnt9sys">بالسيستم <b>' + inUnits(p, pcs) + '</b></div></div>' +
      '<div class="cnt9r2">' + h + '</div>' +
      '<div class="cnt9dif" data-cnt9dif="' + p.id + '" style="display:block !important;width:100% !important;height:auto !important;min-height:18px !important;line-height:1.7 !important;overflow:visible !important;margin:6px 0 0;padding-top:6px;border-top:1px dashed #e2e8f0;font-size:13px;font-weight:700;color:#64748b">الفرق —</div>' +
    '</div>';
  }

  var W9 = { wired: false };
  function wireFilter() {
    if (W9.wired) return;
    var q = document.getElementById('cnt9q');
    var c = document.getElementById('cnt9cat');
    if (!q || !c) return;
    W9.wired = true;
    q.addEventListener('input', function () {
      try { var x = Xx(); if (x) x.cnq = q.value; } catch (e) {}
      forcePaint();
    }, false);
    c.addEventListener('change', function () {
      try { var x = Xx(); if (x) x.cc = c.value; } catch (e) {}
      forcePaint();
    }, false);
  }
  function forcePaint() {
    try {
      var h = document.getElementById('cnt9host');
      if (h) h.setAttribute('data-sig', '');
    } catch (e) {}
    try { paint(); } catch (e) {}
  }

  function paint() {
    var page = countPage();
    if (!page) {
      var o = document.getElementById('cnt9host'); if (o && o.parentNode) o.parentNode.removeChild(o);
      var b0 = document.getElementById('cnt9bar'); if (b0 && b0.parentNode) b0.parentNode.removeChild(b0);
      return;
    }
    css();
    hideOld(page);
    var b = bar(page);
    try { wireFilter(); } catch (e) {}
    try {
      var q0 = document.getElementById('cnt9q'), c0 = document.getElementById('cnt9cat');
      var xx = Xx() || {};
      if (q0 && document.activeElement !== q0 && String(q0.value) !== String(xx.cnq || '')) q0.value = String(xx.cnq || '');
      if (c0 && String(c0.value) !== String(xx.cc || 'الكل')) { try { c0.value = String(xx.cc || 'الكل'); } catch (e) {} }
    } catch (e) {}
    var wl = b.querySelector('[data-cnt9wh]');
    var label = 'المخزن: ' + whName() + ' ⌄';
    if (wl && wl.textContent !== label) wl.textContent = label;
    var h = host(page);
    var list = filt();
    var sig = list.map(function (p) { return p.id; }).join(',');
    if (h.getAttribute('data-sig') !== sig) {
      var html = '';
      for (var i = 0; i < list.length; i++) html += rowHtml(list[i]);
      if (!list.length) html = '<div class="cnt9empty">مفيش أصناف مطابقة</div>';
      h.innerHTML = html;
      h.setAttribute('data-sig', sig);
      var x = Xx(), cnt = (x && x.cnt) || {};
      var inputs = h.querySelectorAll('input[data-cnt9u]');
      for (var k = 0; k < inputs.length; k++) {
        var pid = inputs[k].getAttribute('data-pid');
        var pcs2 = cnt[pid];
        if (pcs2 === undefined || pcs2 === '' || pcs2 === null) continue;
        var p = productById(pid);
        var parts = splitPieces(p, Number(pcs2));
        var uu = inputs[k].getAttribute('data-cnt9u');
        if (parts[uu]) inputs[k].value = parts[uu];
        paintDiff(pid);
        try { syncStrip(); } catch (e) {}
      }
    }
  }

  function productById(id) {
    var st = STx();
    if (!st || !st.prods) return null;
    for (var i = 0; i < st.prods.length; i++) if (String(st.prods[i].id) === String(id)) return st.prods[i];
    return null;
  }
  function splitPieces(p, pcs) {
    var us = unitsOf(p), left = Math.max(0, Math.round(pcs)), out = {};
    for (var i = 0; i < us.length; i++) {
      var sz = Number(us[i].pieces) || 1;
      var q = Math.floor(left / sz);
      left -= q * sz;
      out[us[i].unit] = q ? String(q) : '';
    }
    return out;
  }
  function countedPieces(pid) {
    var card = document.querySelector('[data-cnt9card="' + pid + '"]');
    if (!card) return null;
    var p = productById(pid);
    if (!p) return null;
    var us = unitsOf(p), total = 0, any = false;
    var inputs = card.querySelectorAll('input[data-cnt9u]');
    for (var i = 0; i < inputs.length; i++) {
      var u = inputs[i].getAttribute('data-cnt9u');
      var v = String(inputs[i].value || '').replace(/[^\d.]/g, '');
      if (v !== '') any = true;
      var sz = 1;
      for (var k = 0; k < us.length; k++) if (us[k].unit === u) sz = Number(us[k].pieces) || 1;
      total += (Number(v) || 0) * sz;
    }
    return any ? total : null;
  }
  function paintDiff(pid) {
    var p = productById(pid), el = document.querySelector('[data-cnt9dif="' + pid + '"]');
    if (!p || !el) return;
    var counted = countedPieces(pid), sys = piecesOf(p);
    try {
      el.style.setProperty('display', 'block', 'important');
      el.style.setProperty('width', '100%', 'important');
      el.style.setProperty('height', 'auto', 'important');
      el.style.setProperty('min-height', '18px', 'important');
      el.style.setProperty('line-height', '1.7', 'important');
      el.style.setProperty('overflow', 'visible', 'important');
      el.style.setProperty('flex', '0 0 100%', 'important');
    } catch (e) {}
    if (counted === null || sys === null) { el.textContent = 'الفرق —'; el.className = 'cnt9dif'; try { el.style.color = '#64748b'; } catch (e) {} return; }
    var d = counted - sys;
    if (!d) { el.textContent = 'مطابق ✓'; el.className = 'cnt9dif'; try { el.style.color = '#166534'; } catch (e) {} return; }
    var money = d * Number(p.cost || 0);
    el.textContent = 'الفرق ' + (d > 0 ? '+' : '−') + inUnits(p, Math.abs(d)) + (p.cost ? ' • ' + num(Math.abs(money)) + ' ج' : '');
    el.className = 'cnt9dif' + (d < 0 ? ' neg' : '');
    try { el.style.color = d < 0 ? '#b91c1c' : '#b45309'; } catch (e) {}
  }
  function syncStrip() {
    var box = document.querySelector('[data-cntsum]');
    if (!box) return;
    var ins = document.querySelectorAll('input[data-cnt9u]');
    var seen = {}, filled = 0, dn = 0, tot = 0;
    for (var i = 0; i < ins.length; i++) {
      var pid = String(ins[i].getAttribute('data-pid') || '');
      if (!pid || seen[pid]) continue;
      var total = countedPieces(pid);
      if (total === null) continue;
      seen[pid] = 1;
      var p = productById(pid);
      if (!p) continue;
      var sys = piecesOf(p);
      filled++;
      var d = (sys === null) ? 0 : (total - sys);
      if (d) dn++;
      tot += d * (Number(p.cost) || 0);
    }
    var f1 = box.querySelector('[data-cntsum-fill]'), f2 = box.querySelector('[data-cntsum-dn]'), f3 = box.querySelector('[data-cntsum-tot]');
    if (f1) f1.textContent = String(filled);
    if (f2) f2.textContent = String(dn);
    if (f3) { f3.textContent = num(tot) + ' ج'; try { f3.style.color = tot < 0 ? '#b91c1c' : '#1e2380'; } catch (e) {} }
    var btn = box.querySelector('[data-a="xapply"]');
    if (btn) {
      try { btn.disabled = !filled; } catch (e) {}
      btn.textContent = 'اعتماد الجرد وتسوية المخزون (' + filled + ' صنف)';
    }
    var err = box.querySelector('.err');
    if (err && filled > 0) { try { err.style.display = 'none'; err.textContent = ''; } catch (e) {} }
    var st = STx();
    if (st && filled > 0 && st.err === 'اكتب كميات الأول') { try { st.err = ''; } catch (e) {} }
  }
  function setCnt(pid, val) {
    var x = Xx();
    if (!x) return;
    x.cnt = x.cnt || {};
    if (val === null) delete x.cnt[pid];
    else x.cnt[pid] = val;
  }

  /* ---------- warehouse panel ---------- */
  function panel() {
    var p = document.getElementById('cnt9bar900');
    if (p) return p;
    p = document.createElement('div');
    p.id = 'cnt9bar900';
    document.body.appendChild(p);
    return p;
  }
  function openWh(btn) {
    var l = whList(), p = panel();
    if (!l.length) { try { window.toast('مفيش مخازن متاحة'); } catch (e) {} return; }
    var h = '';
    for (var i = 0; i < l.length; i++) {
      h += '<div data-cntwh="' + l[i].id + '" style="display:flex;align-items:center;gap:8px;padding:11px 12px;border-bottom:1px solid #f1f3fa;font-size:13px">' +
        '<span style="flex:1">' + String(l[i].name) + '</span>' +
        (String(l[i].id) === String(whId()) ? '<span style="font-size:11px;color:#0f7a4d">الحالي</span>' : '') + '</div>';
    }
    p.innerHTML = h;
    var r = btn.getBoundingClientRect();
    p.style.top = Math.round(r.bottom + 4) + 'px';
    p.style.display = 'block';
  }
  function pickWh(id) {
    try {
      if (window.__WH) window.__WH.id = id;
      try { localStorage.setItem('mk_wh_id', String(id)); } catch (e) {}
      var x = Xx();
      if (x) { x.cnt = {}; x.cntWh = id; }
      if (window.__WH && window.__WH.paint) { try { window.__WH.paint(); } catch (e) {} }
      window.__RFORCE = 1; window.__CLICKT = Date.now();
      try { if (typeof window.render === 'function') window.render(); } catch (e) {}
    } catch (e) {}
    var p = document.getElementById('cnt9bar900');
    if (p) p.style.display = 'none';
    setTimeout(paint, 80); setTimeout(paint, 1600); setTimeout(paint, 3300);
  }

  /* ---------- events ---------- */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || !t.id || t.id !== 'cnt9whsel') return;
    var v = String(t.value || '');
    if (!v) return;
    try { pickWh(v); } catch (e) {}
    setTimeout(function () { try { paint(); } catch (e) {} }, 400);
  }, true);

  document.addEventListener('input', function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) return;
    if (t.getAttribute('data-ch') === 'cnq:') {
      var x = Xx(); if (x) x.cnq = t.value;
      clearTimeout(S.tq); S.tq = setTimeout(paint, 40);
      return;
    }
    var u = t.getAttribute('data-cnt9u');
    if (u) {
      var pid = t.getAttribute('data-pid');
      var v = String(t.value || '').replace(/[^\d.]/g, '');
      if (v !== t.value) t.value = v;
      setCnt(pid, countedPieces(pid));
      paintDiff(pid);
      try { syncStrip(); } catch (e) {}
    }
  }, true);

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    /* اعتماد الجرد: نبعت القيم من الشاشة نفسها، مش من موديل التطبيق */
    var ap = t.closest('[data-a="xapply"]');
    if (ap) {
      ev.preventDefault(); ev.stopPropagation(); if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      applyFromScreen();
      return;
    }
    var ct = t.closest('[data-cnt9cat]');
    if (ct) {
      ev.preventDefault(); ev.stopPropagation();
      var xc = Xx();
      if (xc) xc.cc = ct.getAttribute('data-cnt9cat') || 'الكل';
      try { paint(); } catch (e) {}
      return;
    }
    var wh = t.closest('[data-cnt9wh]');
    if (wh) {
      ev.preventDefault(); ev.stopPropagation();
      var p = document.getElementById('cnt9bar900');
      if (p && p.style.display === 'block') { p.style.display = 'none'; return; }
      openWh(wh);
      return;
    }
    var pr = t.closest('[data-cnt9print]');
    if (pr) {
      ev.preventDefault(); ev.stopPropagation();
      var act = printAct(), A = Ax();
      if (act && A && A[act]) { try { A[act]({ a: act }); } catch (e) {} }
      return;
    }
    var it = t.closest('[data-cntwh]');
    if (it) { ev.preventDefault(); ev.stopPropagation(); pickWh(it.getAttribute('data-cntwh')); return; }
    var p2 = document.getElementById('cnt9bar900');
    if (p2 && p2.style.display === 'block' && !t.closest('#cnt9bar900')) p2.style.display = 'none';
  }, true);

  function screenCounts() {
    var out = [], seen = {};
    /* الشاشة القديمة بتحط خانة لكل وحدة باسم cntu:<pid>:<unit> */
    var uins = document.querySelectorAll('input[data-ch^="cntu:"]');
    if (uins.length) {
      var mm = {};
      for (var ui = 0; ui < uins.length; ui++) {
        var uel = uins[ui];
        var udc = String(uel.getAttribute('data-ch') || '');
        var ups = udc.split(':');
        var upid = ups[1], uu = ups.slice(2).join(':');
        var uv = String(uel.value == null ? '' : uel.value).trim();
        if (!upid || uv === '') continue;
        var uf = 1;
        try {
          var UL = ((window.__CNTU || {}).lst || {})[upid] || [];
          for (var li = 0; li < UL.length; li++) { if (String(UL[li].unit) === String(uu)) { uf = Number(UL[li].pieces) || 1; break; } }
        } catch (e) {}
        mm[upid] = (mm[upid] || 0) + (Number(uv) || 0) * uf;
      }
      Object.keys(mm).forEach(function (k) { out.push({ pid: Number(k), counted: Math.round(mm[k] * 1000) / 1000 }); });
      if (out.length) return out;
    }
    var ins = document.querySelectorAll('input[data-cnt9u]');
    for (var i = 0; i < ins.length; i++) {
      var pid = String(ins[i].getAttribute('data-pid') || '');
      if (!pid || seen[pid]) continue;
      var total = countedPieces(pid);
      if (total === null) continue;
      seen[pid] = 1;
      out.push({ pid: Number(pid), counted: Math.round(total * 1000) / 1000 });
    }
    return out;
  }
  function applyFromScreen() {
    var rows = screenCounts();
    var st = STx();
    if (rows.length && st && st.err === 'اكتب كميات الأول') { try { st.err = ''; } catch (e) {} }
    if (!rows.length) {
      try { if (st) { st.err = 'اكتب كميات الأول'; st.busy = false; } } catch (e) {}
      try { if (window.render) window.render(); } catch (e) {}
      try { if (window.toast) toast('اكتب كميات الأول'); } catch (e) {}
      return;
    }
    // زامن موديل التطبيق كمان (لو الشاشة القديمة هي اللي هتحفظ)
    try {
      var x1 = Xx(); if (x1) { x1.cnt = x1.cnt || {}; rows.forEach(function (r) { x1.cnt[String(r.pid)] = String(r.counted); }); } 
      var x2 = window.X; if (x2 && x2 !== x1) { x2.cnt = x2.cnt || {}; rows.forEach(function (r) { x2.cnt[String(r.pid)] = String(r.counted); }); }
    } catch (e) {}
    var A9 = Ax();
    if (window.__CNT79_payload && A9 && typeof A9.xapply === 'function') {
      try { A9.xapply({ a: 'xapply' }); return; } catch (e) {}
    }
    if (!confirm('تعديل المخزون حسب الجرد؟')) return;
    try { if (st) { st.busy = true; st.err = ''; } } catch (e) {}
    var A0 = Ax();
    if (A0 && typeof A0.xapply === 'function') { try { A0.xapply({ a: 'xapply' }); return; } catch (e) {} }
    var R = (window.__MK && window.__MK.rpc) || window.rpc;
    if (typeof R !== 'function') { try { if (window.toast) toast('مش قادر أوصل للسيرفر'); } catch (e) {} return; }
    R('apply_count', { p_counts: rows }).then(function () {
      try { if (st) { st.busy = false; st.err = ''; } } catch (e) {}
      try { var x3 = Xx(); if (x3) x3.cnt = {}; } catch (e) {}
      try { if (window.toast) toast('تم الجرد — اتسجل ' + rows.length + ' صنف'); } catch (e) {}
      try { forcePaint(); } catch (e) {}
      try { if (window.render) window.render(); } catch (e) {}
    }).catch(function (e) {
      var m = String((e && e.message) || e || '');
      try { if (st) { st.busy = false; st.err = /bad_counted/.test(m) ? 'الجرد بيقبل أعداد صحيحة بس — شيل الكسر' : (/would go negative/.test(m) ? 'الكمية أكبر من المتاح' : ('الجرد ماتحفظش: ' + m.slice(0, 120))); } } catch (x) {}
      try { if (window.toast) toast('الجرد ماتحفظش'); } catch (x) {}
      try { if (window.render) window.render(); } catch (x) {}
    });
  }

  try {
    if (!window.__CNT9_PAYLOAD) {
      window.__CNT9_PAYLOAD = 1;
      var _origPayload = window.__CNT79_payload;
      window.__CNT79_payload = function () {
        try {
          if (document.getElementById('cnt9host')) {
            var mine = screenCounts();
            if (mine && mine.length) return mine;
          }
        } catch (e) {}
        try { return _origPayload ? _origPayload() : []; } catch (e) { return []; }
      };
    }
  } catch (e) {}

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var btn = t.closest('[data-a="xapply"]');
    if (!btn) return;
    if (!document.getElementById('cnt9host')) return;
    ev.preventDefault();
    ev.stopPropagation();
    try { applyFromScreen(); } catch (e) {}
  }, true);
  try {
    if (!window.__CNT9_RENDER_HOOK) {
      window.__CNT9_RENDER_HOOK = 1;
      var _cnt9_render = window.render;
      if (typeof _cnt9_render === 'function') {
        window.render = function () {
          var out = _cnt9_render.apply(this, arguments);
          try {
            var st = STx();
            if (st && st.tab === 'count') {
              setTimeout(function () { try { paint(); } catch (e) {} }, 30);
              setTimeout(function () { try { paint(); } catch (e) {} }, 900);
            }
          } catch (e) {}
          return out;
        };
      }
    }
  } catch (e) {}

  var S = { tq: 0 };
  document.addEventListener('click', function () { setTimeout(paint, 60); setTimeout(paint, 1500); setTimeout(paint, 3200); }, false);
  document.addEventListener('change', function () { setTimeout(paint, 60); }, false);
  setTimeout(paint, 900);
  setTimeout(paint, 2600);
  window.__COUNT900PAINT = paint;

  /* keep what the user typed alive across every re-render of the count screen */
  function restoreCnt315() {
    try {
      var S = window.__CNTU;
      if (!S || !S.m) return;
      var ins = document.querySelectorAll('input[data-ch^="cntu:"]');
      var touched = null;
      for (var i = 0; i < ins.length; i++) {
        var el = ins[i];
        var dc = String(el.getAttribute('data-ch') || '');
        var ps = dc.split(':');
        var pid = ps[1], u = ps.slice(2).join(':');
        var m = S.m[pid];
        if (!m) continue;
        var v = m[u];
        if (v === undefined || v === null) continue;
        if (String(el.value) !== String(v)) { el.value = v; touched = el; }
      }
      if (touched) {
        try { touched.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      }
    } catch (e) {}
  }
  window.__CNTRESTORE315 = restoreCnt315;
  setInterval(function () {
    try {
      var st = (window.__MK && window.__MK.ST) || window.ST || {};
      if (String(st.tab || '') !== 'count') return;
      restoreCnt315();
    } catch (e) {}
  }, 200);
  document.addEventListener('click', function () { setTimeout(restoreCnt315, 80); setTimeout(restoreCnt315, 600); }, false);
})();
