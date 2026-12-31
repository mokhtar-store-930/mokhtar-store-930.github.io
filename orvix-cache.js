/* =====================================================================
   Orvix — one device cache for every app (customer, admin, manager,
   accountant, storekeeper, order clerk, rep, cashier).

   What it does for every role:
     1) keeps the reads each screen needs on the device and answers them
        from there while the first screen paints, then refreshes in the
        background and re-renders once with fresh data
     2) when the net is down it keeps answering from the device instead
        of showing an error screen

   What only the cashier gets (his offline selling):
     3) a queue for sales rung up with the net down, uploaded one at a
        time when it returns, each sale carrying one request id so a lost
        reply can never post twice
     4) a local stock ledger (last synced stock minus what is still queued)
     5) the offline strip and the pending-invoice panel

   Test hooks (never used in normal running):
     ?__slow=<ms>   delay every Supabase call, to measure a slow link
     ?__nocache=1   switch the device cache off, for a before/after reading
   ===================================================================== */
(function () {
  var Q = new URLSearchParams(location.search || '');
  var SLOW = Number(Q.get('__slow') || 0);
  var NOCACHE = Q.get('__nocache') === '1';
  if (window.__OFFC1) return;
  window.__OFFC1 = 1;

  function roleOf() {
    var p = location.pathname || '';
    var m = p.match(/\/(admin|manager|accountant|storekeeper|orderclerk|cashier)(\.html|\/|$)/);
    if (m) return m[1];
    if (/\/rep\.html$/.test(p)) return 'rep';
    return 'customer';
  }
  var ROLE = roleOf();
  var CASHIER = ROLE === 'cashier';

  var LS = window.localStorage;
  var SBRE = /zoexikmlibhtibyngwcy\.supabase\.co/;
  var APIKEY = 'sb_publishable_HGKljCD25kQ69RBeL2Le4w_bbc8WqJ6';
  var CK = 'oc1c_', QK = 'oc1q_', SK = 'oc1s_';
  var OF = window.fetch.bind(window);
  var T0 = (window.performance && performance.now) ? performance.now() : 0;

  function jp(s) { try { return JSON.parse(s); } catch (e) { return null; } }
  function uid() { try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) {} return 'q' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function h32(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function off() { return navigator.onLine === false || window.__OFFC_FORCE === 1; }

  var SKEYS = ['mk_role_' + ROLE + '_mk_asess', 'mk_asess', 'mk_sess'];
  function sessKey() {
    var i, o;
    for (i = 0; i < SKEYS.length; i++) { o = jp(LS.getItem(SKEYS[i])); if (o && o.access_token && o.user) return SKEYS[i]; }
    return SKEYS[0];
  }
  function sess() { return jp(LS.getItem(sessKey())) || null; }
  function me() { var s = sess(); return (s && s.user && s.user.id) || 'anon'; }

  /* ---------------- read cache ---------------- */
  function isRead(u, m) {
    if (!SBRE.test(u)) return false;
    if (m === 'GET') return /\/rest\/v1\//.test(u) || /\/auth\/v1\/user$/.test(u);
    if (m === 'POST') return /\/rpc\/(admin_exists|catalog_staff79|catalog_staff80|shift54_list|shift56_search)$/.test(u);
    return false;
  }
  function ck(u, m, b) { return CK + me() + '_' + h32(m + '|' + u + '|' + (b ? String(b) : '')); }
  function cget(k) { var o = jp(LS.getItem(k)); return o && typeof o.b === 'string' ? o : null; }
  function cput(k, t) {
    try { LS.setItem(k, JSON.stringify({ t: Date.now(), b: t })); }
    catch (e) { prune(); try { LS.setItem(k, JSON.stringify({ t: Date.now(), b: t })); } catch (x) {} }
  }
  function prune() {
    var ks = [], i, k, o;
    for (i = 0; i < LS.length; i++) { k = LS.key(i); if (k && k.indexOf(CK) === 0) { o = jp(LS.getItem(k)); ks.push([k, (o && o.t) || 0]); } }
    ks.sort(function (a, b) { return a[1] - b[1]; });
    for (i = 0; i < ks.length && i < 6; i++) { try { LS.removeItem(ks[i][0]); } catch (e) {} }
  }
  function serve(c) { return new Response(c.b, { status: 200, headers: { 'Content-Type': 'application/json', 'X-Offline': '1' } }); }

  /* first-paint window: answer from the device while the screen paints */
  var START_AT = Date.now(), bootWindow = 4000, served = 0, refreshMode = 0, refreshDone = 0;
  function swrAllowed() { return !NOCACHE && !off() && !refreshMode && (Date.now() - START_AT) < bootWindow && served < 80; }

  /* ---------------- cashier: queue + stock ---------------- */
  function qload() { return jp(LS.getItem(QK + me())) || []; }
  function qsave(a) { try { LS.setItem(QK + me(), JSON.stringify(a)); } catch (e) {} }
  function seq() { var n = Number(LS.getItem('oc1seq') || 0) + 1; try { LS.setItem('oc1seq', String(n)); } catch (e) {} return n; }
  function resv() { return jp(LS.getItem(SK + me())) || {}; }
  function rsave(o) { try { LS.setItem(SK + me(), JSON.stringify(o)); } catch (e) {} }
  function prods() { try { var M = window.__MK || {}; return (M.ST && M.ST.prods) || []; } catch (e) { return []; } }
  function prodOf(pid) { var a = prods(), i; for (i = 0; i < a.length; i++) if (String(a[i].id) === String(pid)) return a[i]; return null; }
  function perOf(pid) { var p = prodOf(pid); return p ? (Number(p.per) || 1) : 1; }
  function pcsOf(l) { return (Number(l.q) || 0) * ((l.u === 'c') ? perOf(l.pid) : 1); }

  function stockCheck(p) {
    var r = resv(), bad = [];
    (p.items || []).forEach(function (l) {
      var pr = prodOf(l.pid);
      if (!pr) return;
      if (pr.stock === undefined || pr.stock === null || pr.stock === '' || isNaN(Number(pr.stock))) return;
      var avail = (Number(pr.stock) || 0) - (Number(r[l.pid]) || 0);
      var need = pcsOf(l);
      if (need > avail + 1e-9) bad.push({ name: pr.name || l.pid, need: need, avail: avail });
    });
    return bad;
  }
  function saleTotal(p) {
    var t = 0;
    (p.items || []).forEach(function (l) { t += (Number(l.q) || 0) * (Number(l.price) || 0); });
    return Math.max(0, Math.round((t - (Number(p.disc) || 0)) * 100) / 100);
  }
  function enqueue(url, bodyStr) {
    var o = jp(bodyStr) || {}, p = o.p || o;
    if (!p.req) { p.req = uid(); o.p = p; bodyStr = JSON.stringify(o); }
    var e = {
      id: p.req, url: url, body: bodyStr, at: Date.now(), no: 'محلي-' + seq(),
      total: saleTotal(p), status: 'pending', tries: 0, err: '',
      items: (p.items || []).map(function (l) { return { pid: l.pid, u: l.u, q: Number(l.q) || 0 }; })
    };
    var q = qload(); q.push(e); qsave(q);
    var r = resv();
    e.items.forEach(function (l) { r[l.pid] = (Number(r[l.pid]) || 0) + pcsOf(l); });
    rsave(r);
    paint();
    setTimeout(flush, 40);
    return new Response(JSON.stringify({ no: e.no, id: 'local-' + e.id, total: e.total, offline: 1 }),
      { status: 200, headers: { 'Content-Type': 'application/json', 'X-Offline': '1' } });
  }

  var flushing = 0;
  function backoff(n) { return Math.min(120000, 3000 * Math.pow(2, Math.max(0, n - 1))); }
  function SB() { return 'https://zoexikmlibhtibyngwcy.supabase.co'; }

  function refreshToken(cb) {
    var s = sess(); if (!s || !s.refresh_token) return cb(false);
    OF(SB() + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: APIKEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) { return r.text(); }).then(function (t) {
      var n = jp(t);
      if (n && n.access_token) { try { LS.setItem(sessKey(), JSON.stringify(n)); } catch (e) {} cb(true); }
      else cb(false);
    }).catch(function () { cb(false); });
  }

  function done(e, res) {
    var q = qload(), i;
    for (i = 0; i < q.length; i++) if (q[i].id === e.id) { q[i].status = 'saved'; q[i].srvNo = res.no; q[i].savedAt = Date.now(); }
    qsave(q);
    var r = resv();
    (e.items || []).forEach(function (l) {
      var pcs = pcsOf(l);
      r[l.pid] = Math.max(0, (Number(r[l.pid]) || 0) - pcs);
      if (!r[l.pid]) delete r[l.pid];
      var pr = prodOf(l.pid);
      if (pr) pr.stock = (Number(pr.stock) || 0) - pcs;
    });
    rsave(r);
    toast('فاتورة ' + e.no + ' اترفعت — رقمها ' + res.no);
    paint();
    try { window.__MK && window.__MK.render && window.__MK.render(); } catch (x) {}
    setTimeout(function () { qsave(qload().filter(function (x) { return x.id !== e.id; })); paint(); }, 9000);
  }
  function fail(e, msg) {
    var q = qload(), i;
    for (i = 0; i < q.length; i++) if (q[i].id === e.id) { q[i].status = 'rejected'; q[i].err = msg || 'مرفوضة'; }
    qsave(q);
    var r = resv();
    (e.items || []).forEach(function (l) { r[l.pid] = Math.max(0, (Number(r[l.pid]) || 0) - pcsOf(l)); if (!r[l.pid]) delete r[l.pid]; });
    rsave(r);
    toast('فاتورة ' + e.no + ' السيرفر رفضها: ' + (msg || '') + ' — موجودة في الشريط العلوي');
    paint();
  }
  function flush() {
    if (!CASHIER || flushing || off()) return;
    var q = qload(), e = null, i;
    for (i = 0; i < q.length; i++) if (q[i].status === 'pending') { e = q[i]; break; }
    if (!e) { paint(); return; }
    flushing = 1;
    var s = sess() || {};
    OF(e.url, {
      method: 'POST',
      headers: { apikey: APIKEY, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (s.access_token || APIKEY) },
      body: e.body
    }).then(function (r) {
      return r.text().then(function (t) { return { s: r.status, t: t }; });
    }).then(function (x) {
      flushing = 0;
      var body = jp(x.t) || {};
      if (x.s >= 200 && x.s < 300 && body && body.no) { done(e, body); return; }
      if (x.s === 401) { refreshToken(function (ok) { setTimeout(flush, ok ? 400 : 5000); }); return; }
      if (x.s >= 400 && x.s < 500) { fail(e, body.message || body.msg || ('HTTP ' + x.s)); return; }
      var qq = qload(); for (var k = 0; k < qq.length; k++) if (qq[k].id === e.id) qq[k].tries = (qq[k].tries || 0) + 1;
      qsave(qq); setTimeout(flush, backoff((e.tries || 0) + 1));
    }).catch(function () {
      flushing = 0;
      var qq = qload(); for (var k = 0; k < qq.length; k++) if (qq[k].id === e.id) qq[k].tries = (qq[k].tries || 0) + 1;
      qsave(qq); setTimeout(flush, backoff((e.tries || 0) + 1));
    });
  }

  function toast(m) {
    try { if (window.toast) return window.toast(m); } catch (e) {}
    try {
      var d = document.createElement('div');
      d.textContent = m;
      d.style.cssText = 'position:fixed;bottom:18px;right:12px;left:12px;z-index:100000;background:#12142b;color:#fff;padding:12px 14px;border-radius:14px;font:700 13px system-ui;direction:rtl;text-align:center';
      document.body.appendChild(d);
      setTimeout(function () { try { d.remove(); } catch (e) {} }, 4000);
    } catch (e) {}
  }

  function paint() {
    if (!CASHIER) return;
    var q = qload();
    var pend = q.filter(function (e) { return e.status === 'pending'; });
    var rej = q.filter(function (e) { return e.status === 'rejected'; });
    var mkq = 0;
    try { mkq = (window.__MKQ && window.__MKQ.pending && window.__MKQ.pending()) || 0; } catch (e) {}
    var el = document.getElementById('oc1bar');
    if (!off() && !pend.length && !rej.length && !mkq) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'oc1bar';
      el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:9998;display:flex;gap:8px;align-items:center;justify-content:center;direction:rtl;font:700 12.5px system-ui,sans-serif;padding:8px 10px;box-shadow:0 2px 10px rgba(0,0,0,.12)';
      document.body.appendChild(el);
    }
    var bg = '#b45309', txt = '';
    if (off()) { bg = '#b45309'; txt = 'مفيش نت — البيع شغال، والفواتير بتتحفظ على الجهاز' + (pend.length ? ' (' + pend.length + ')' : ''); }
    else if (rej.length) { bg = '#b91c1c'; txt = rej.length + ' فاتورة السيرفر رفضها — راجعها'; }
    else { bg = '#1e2380'; txt = 'بترفع ' + (pend.length + mkq) + ' فاتورة…'; }
    el.style.background = bg; el.style.color = '#fff';
    var total = 0; pend.concat(rej).forEach(function (e) { total += Number(e.total) || 0; });
    el.innerHTML = '<span>' + txt + '</span>' + ((pend.length + rej.length) ? '<span style="opacity:.85">• ' + total.toLocaleString('en-US') + ' ج</span><button id="oc1more" style="background:rgba(255,255,255,.2);border:0;color:#fff;border-radius:9px;padding:4px 10px;font:inherit;font-weight:800">تفاصيل</button>' : '');
    var b = document.getElementById('oc1more');
    if (b) b.onclick = panel;
  }
  function panel() {
    var old = document.getElementById('oc1panel');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var q = qload();
    var o = document.createElement('div');
    o.id = 'oc1panel';
    o.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,12,38,.55);display:flex;align-items:flex-start;justify-content:center;padding:56px 12px;direction:rtl;overflow:auto';
    var rows = q.map(function (e) {
      var st = e.status === 'saved' ? 'اترفعت ' + (e.srvNo || '') : e.status === 'rejected' ? 'مرفوضة: ' + e.err : 'مستنية النت';
      var col = e.status === 'saved' ? '#0f9d58' : e.status === 'rejected' ? '#b91c1c' : '#b45309';
      return '<div style="border:1px solid #e2e5f2;border-radius:12px;padding:9px 11px;margin-bottom:8px">' +
        '<div style="display:flex;gap:8px;align-items:center"><b style="flex:1">' + e.no + '</b><b>' + (Number(e.total) || 0).toLocaleString('en-US') + ' ج</b></div>' +
        '<div style="color:' + col + ';font-size:12px;margin-top:4px">' + st + '</div>' +
        (e.status === 'rejected' ? '<button data-oc1="drop" data-id="' + e.id + '" style="margin-top:6px;background:#fff;border:1.5px solid #e2e5f2;border-radius:10px;padding:5px 12px;font:inherit;font-weight:700">شيلها من القائمة</button>' : '') +
        (e.status === 'pending' ? '<button data-oc1="now" data-id="' + e.id + '" style="margin-top:6px;background:#fff;border:1.5px solid #e2e5f2;border-radius:10px;padding:5px 12px;font:inherit;font-weight:700">جرّب الرفع دلوقتي</button>' : '') +
        '</div>';
    }).join('') || '<div style="color:#666c8c">مفيش فواتير معلّقة</div>';
    o.innerHTML = '<div style="background:#fff;border-radius:18px;padding:16px;max-width:460px;width:100%">' +
      '<div style="display:flex;align-items:center;margin-bottom:10px"><b style="flex:1;font-size:16px">فواتير الكاشير</b>' +
      '<button id="oc1x" style="background:#f4f6fc;border:0;border-radius:10px;padding:6px 12px;font:inherit;font-weight:800">إغلاق</button></div>' +
      rows + '</div>';
    document.body.appendChild(o);
    o.querySelector('#oc1x').onclick = function () { o.remove(); };
    o.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t === o) { o.remove(); return; }
      var a = t.getAttribute && t.getAttribute('data-oc1');
      if (!a) return;
      var id = t.getAttribute('data-id');
      if (a === 'drop') { qsave(qload().filter(function (x) { return x.id !== id; })); o.remove(); paint(); }
      if (a === 'now') { o.remove(); flush(); }
    });
  }

  /* ---------------- the fetch layer ---------------- */
  function slowWrap(p) {
    if (!SLOW) return p;
    return new Promise(function (res, rej) { setTimeout(function () { p.then(res, rej); }, SLOW); });
  }

  window.fetch = function (u, o) {
    var url = typeof u === 'string' ? u : ((u && u.url) || '');
    var m = ((o && o.method) || 'GET').toUpperCase();
    var body = o && o.body;
    try { if (o && o.headers && o.headers.apikey) APIKEY = o.headers.apikey; } catch (e) {}
    if (!SBRE.test(url)) return OF.apply(window, arguments);

    /* offline token refresh keeps the cashier in; other roles just wait */
    if (CASHIER && off() && /\/auth\/v1\/token\?grant_type=refresh_token/.test(url)) {
      var s0 = sess();
      if (s0 && s0.access_token) return Promise.resolve(new Response(JSON.stringify(s0), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    }

    if (CASHIER) {
      var sale = (m === 'POST' && /\/rpc\/post_sale(_v2|_v3|_wh|_pos|_pos_wh)?$/.test(url));
      var armed = 0;
      try { armed = (window.__MKQ && window.__MKQ.armed) ? 1 : 0; } catch (e) {}
      if (sale && !armed && !flushing) {
        var pj = jp(body) || {}, p = pj.p || pj;
        var bad = stockCheck(p);
        if (bad.length && off()) {
          var msg = 'insufficient_warehouse_stock: ' + bad.map(function (b) { return b.name + ' (متاح ' + Math.round(b.avail * 1000) / 1000 + ')'; }).join(' · ');
          return Promise.resolve(new Response(JSON.stringify({ message: msg, code: 'P0001' }), { status: 400, headers: { 'Content-Type': 'application/json' } }));
        }
        if (off()) return Promise.resolve(enqueue(url, typeof body === 'string' ? body : JSON.stringify(pj)));
        return OF.apply(window, arguments).catch(function (err) {
          var s = String((err && err.message) || err || '');
          if (/Failed to fetch|Load failed|NetworkError|network error|ERR_|offline|timeout|aborted/i.test(s)) return enqueue(url, typeof body === 'string' ? body : JSON.stringify(pj));
          throw err;
        });
      }
    }

    var k = isRead(url, m) ? ck(url, m, body) : null;

    if (k && !NOCACHE) {
      var c = cget(k);
      if (c && (off() || swrAllowed())) {
        served++;
        if (!off()) {                                   /* refresh this one in the background */
          slowWrap(OF.call(window, u, o)).then(function (r) {
            if (r && r.ok) { try { r.clone().text().then(function (t) { if (t && t.length < 400000) cput(k, t); }); } catch (e) {} }
          }).catch(function () {});
        }
        return Promise.resolve(serve(c));
      }
    }
    return slowWrap(OF.call(window, u, o)).then(function (r) {
      if (k && r && r.ok) { try { r.clone().text().then(function (t) { if (t && t.length < 400000) cput(k, t); }); } catch (e) {} }
      return r;
    }, function (err) {
      if (k) { var c2 = cget(k); if (c2) return serve(c2); }
      throw err;
    });
  };

  /* ---------------- first paint, then refresh in the background ---------------- */
  function refreshInBackground() {
    if (refreshMode || refreshDone || off() || NOCACHE) return;
    refreshMode = 1; refreshDone = 1;
    try {
      var M = window.__MK || {};
      if (typeof M.loadAll === 'function') {
        M.loadAll().then(function () {
          try { if (M.render) M.render(); } catch (e) {}
        }).catch(function () {});
      }
    } catch (e) {}
  }
  function armRefresh() {
    var delay = 500;
    if (document.readyState === 'complete') setTimeout(refreshInBackground, delay);
    else window.addEventListener('load', function () { setTimeout(refreshInBackground, delay); });
    setTimeout(refreshInBackground, 3500);            /* fallback if load never fires */
  }
  armRefresh();

  if (CASHIER) {
    window.addEventListener('online', function () { paint(); setTimeout(flush, 600); });
    window.addEventListener('offline', function () { paint(); });
    setInterval(function () { paint(); if (!off()) flush(); }, 15000);
    setTimeout(function () { paint(); if (!off()) flush(); }, 1500);
  }

  window.__OFFC = {
    role: ROLE, cashier: CASHIER, flush: flush, queue: qload, paint: paint, panel: panel,
    forceOff: function (v) { window.__OFFC_FORCE = v ? 1 : 0; paint(); },
    reserved: resv,
    stats: function () { return { role: ROLE, off: off(), queue: qload().length, reserved: resv(), served: served, refreshMode: refreshMode }; },
    perf: function () { return { firstDataMs: window.__OFFC_FIRST_DATA || null, t0: T0 }; }
  };
  /* first screen with data: the moment the app has real data in memory and a frame has painted */
  (function () {
    var t = 0;
    function dataReady() {
      var M = window.__MK || {}, ST = M.ST || {};
      var n = (ST.prods || []).length + (ST.sales || []).length + (ST.custs || []).length +
              (ST.orders || []).length + (ST.reps || []).length + (ST.cacc || []).length;
      return n > 0;
    }
    function tick() {
      if (window.__OFFC_FIRST_DATA) return;
      if (dataReady()) {
        requestAnimationFrame(function () {
          if (!window.__OFFC_FIRST_DATA) {
            window.__OFFC_FIRST_DATA = Math.round(window.performance && performance.now ? performance.now() : 0);
            window.__OFFC_MARK_LABEL = 'data';
          }
        });
        return;
      }
      if (t++ < 400) setTimeout(tick, 40);
    }
    tick();
  })();

  window.__OFFC_MARK = function (label) {
    if (!window.__OFFC_FIRST_DATA) {
      window.__OFFC_FIRST_DATA = Math.round((window.performance && performance.now ? performance.now() : 0));
      window.__OFFC_MARK_LABEL = label || '';
    }
  };
})();
