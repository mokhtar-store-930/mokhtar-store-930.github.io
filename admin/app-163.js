/* phone marker: set synchronously, before anything renders. screen size cannot lie about the device the way a layout viewport can. */
(function(){try{var w=Math.min(Number(screen.width)||0,Number(screen.height)||0);if(w>0&&w<=720)document.documentElement.classList.add('ovx-phone')}catch(e){}})();

/* Orvix 1 - patch140
   1) fast optimistic sale save (local number, background sync, auto retry)
   2) warehouse binding: validate against list, fall back to default, fix on server error
   3) Arabic messages for every server code (no English on screen)
   4) warehouse picker on sale / purchase / count / transfer
   5) per-user warehouses (users screen)
   6) all product units by name in the sale invoice + arrow navigation
   7) sale invoice as a window + fixed total bar
*/
(function () {
  try {
    var MK = window.__MK || {};
    var A = window.__MK_A || (window.__MK_A = {});
    var X = MK.X, ST = MK.ST;
    if (!X || !ST) return;

    var LS = window.localStorage;
    var rawToast = window.toast || MK.toast;
    var rawRender = window.render;
    var rawFetch = window.fetch;
    var rawApi = window.api || MK.api;

    function esc2(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }
    function num2(x) {
      var v = Number(x || 0);
      return v.toLocaleString('ar-EG-u-nu-latn', { maximumFractionDigits: 2 });
    }
    function safeRender() {
      try { if (typeof window.render === 'function') window.render(); } catch (e) {}
    }

    /* ------------------------------------------------------------------
       1) Arabic error text
    ------------------------------------------------------------------ */
    var AR = [
      [/count_negative/i, 'الكمية المجرودة أقل من صفر — اكتب صفر أو أكتر'],
      [/unit_conversion_missing/i, 'الوحدة دي مش متظبطة للصنف (عدد القطع ناقص) — راجع وحدات الصنف'],
      [/sale_not_posted/i, 'الفاتورة مش اتسجلت — اضغط حفظ تاني'],
      [/order_total_missing/i, 'إجمالي الطلب ناقص'],
      [/no_items/i, 'الفاتورة فاضية — ضيف صنف الأول'],
      [/product_required/i, 'اختار الصنف'],
      [/not_authenticated|not authenticated/i, 'الجلسة انتهت — سجّل دخول تاني'],
      [/bad_qty|bad qty/i, 'الكمية مش صحيحة'],
      [/bad_item|bad item/i, 'فيه صنف مش مظبوط في الفاتورة'],
      [/return_request_required/i, 'المرتجع لازم يكون جاي من فاتورة أصلية'],
      [/return_credit_party_required/i, 'المرتجع على الحساب لازم له عميل أو مورد'],
      [/count_empty/i, 'الجرد فاضي — اكتب كمية في صنف واحد على الأقل'],
      [/count_bad_pid/i, 'فيه صنف في الجرد مش موجود'],
      [/count_counted_missing/i, 'فيه صنف اتعدّى ومش موجود في المخزن'],
      [/unknown_product|unknown product/i, 'الصنف مش موجود أو اتحذف — احذف السطر من الفاتورة'],
      [/date_not_past/i, 'التاريخ لازم يكون النهاردة أو بعده'],
      [/bad_warehouses/i, 'اختار مخزنين مختلفين للتحويل'],
      [/same_warehouse/i, 'التحويل لازم يكون بين مخزنين مختلفين'],
      [/no_warehouse|warehouse_required/i, 'اختار المخزن الأول'],
      [/unknown warehouse|unknown_warehouse/i, 'المخزن اللي على الجهاز مش موجود — رجّعناه للمخزن الرئيسي'],
      [/bad name/i, 'اكتب الاسم'],
      [/bad code/i, 'اكتب الكود'],
      [/bad price|bad_price/i, 'السعر مش صحيح'],
      [/bad rows|bad_rows/i, 'البيانات مش مظبوطة'],
      [/paid_over_total/i, 'المدفوع أكبر من إجمالي الفاتورة'],
      [/open_cashier_shift_first/i, 'افتح وردية الأول من زر ورديتي'],
      [/warehouse_not_allowed/i, 'حسابك مش مربوط بمخزن — كلم الإدارة'],[/not allowed|not_allowed|42501|permission denied/i, 'مش مسموح لك بالعملية دي'],
      [/wh_first/i, 'المخزن لازم يستلم الفاتورة الأول'],
      [/insufficient|stock would go negative|رصيد|كمية/i, 'المخزون مش كفاية'],
      [/bad_rule/i, 'صلاحية غير معروفة'],
      [/not_authorized|unauthorized/i, 'مش مسموح لك بالعملية دي'],
      [/invalid_price|bad_price_value/i, 'السعر مش صحيح'],
      [/bad_customer|customer_required/i, 'اختار العميل الأول'],
      [/bad_supplier|supplier_required/i, 'اختار المورد الأول'],
      [/bad_date|invalid_date/i, 'التاريخ مش صحيح'],
      [/already_counted|count_locked/i, 'الجرد ده اتقفل خلاص'],
      [/bad_total|invalid_total/i, 'الإجمالي مش صحيح'],
      [/duplicate/i, 'مكرر — السجل موجود بالفعل'],
      [/not_found|does not exist/i, 'مش موجود'],
      [/invalid_save_result/i, 'السيرفر رد برد غير مفهوم'],
      [/request_payload_changed/i, 'الفاتورة اتغيرت قبل الحفظ — جرّب تاني'],
      [/duplicate key/i, 'مكرر — السجل موجود بالفعل'],
      [/violates|constraint/i, 'بيانات مش متوافقة مع القاعدة'],
      [/JWT|jwt expired|token/i, 'الجلسة انتهت — سجّل دخول تاني'],
      [/Failed to fetch|Load failed|NetworkError|network|timeout|aborted|mkq_dry/i, 'الشبكة قطعت'],
      [/base_unit_locked/i, 'الوحدة دي مستخدمة كوحدة أساسية لصنف — مش ممكن تتشال قبل ما تغيّر وحدة الأصناف اللي عليها'],
      [/unit_in_use|unit_locked/i, 'الوحدة مستخدمة في أصناف — شيلها من الأصناف الأول'],
      [/Invalid login/i, 'الإيميل أو كلمة السر غلط'],
      [/no user with/i, 'مفيش مستخدم بالإيميل ده'],
      [/unknown customer/i, 'العميل ده مش موجود'],
      [/unknown supplier/i, 'المورد ده مش موجود'],
      [/bad amount/i, 'اكتب مبلغ صحيح'],
      [/PGRST202|Could not find the function|schema cache/i, 'فيه خطوة قاعدة بيانات لسه ما اتعملتش'],
      [/HTTP 5\d\d|internal/i, 'خطأ في السيرفر — جرّب تاني']
    ];
    function mkAr(m) {
      var s = String(m == null ? '' : m).trim();
      if (!s) return 'حصل خطأ غير متوقع — اضغط تحديث وجرّب تاني، ولو اتكرر ابعت صورة الشاشة';
      if (/insufficient_warehouse_stock/i.test(s)) { var _wq = s.replace(/^[^:]*insufficient_warehouse_stock:?/i, '').trim(); return _wq || 'الكمية غير متاحة في المخزن المختار'; }
      for (var i = 0; i < AR.length; i++) { if (AR[i][0].test(s)) return AR[i][1]; }
      if (!/[\u0600-\u06FF]/.test(s)) return 'حصل خطأ غير متوقع ('+s.slice(0,60)+') — اضغط تحديث وجرّب تاني';
      return s;
    }
    window.__mkAr = mkAr;

    /* translate anything that reaches a toast, and any latin-only error box */
    function wrapToast() {
      if (typeof rawToast !== 'function') return;
      window.toast = function (t) {
        var msg = String(t == null ? '' : t);
        if (MKQ.silent) { MKQ.muted.push(msg); return; }
        if (!/[\u0600-\u06FF]/.test(msg) || /[A-Za-z_]{4,}\s*\(|_required|bad_|unknown_/i.test(msg)) msg = mkAr(msg);
        try { return rawToast.call(window, msg); } catch (e) {}
      };
    }
    function sweep() {
      try {
        var nodes = document.querySelectorAll('.err');
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          var t = (el.textContent || '').trim();
          if (t && !/[\u0600-\u06FF]/.test(t) && /[A-Za-z]{3,}/.test(t)) el.textContent = mkAr(t);
        }
      } catch (e) {}
    }

    /* ------------------------------------------------------------------
       2) warehouses
    ------------------------------------------------------------------ */
    var WHU = { map: null, loaded: false };   /* user -> [warehouse ids] */
    function whList() { return (window.__WH && window.__WH.list) || []; }
    function myIds() {
      if (!WHU.map) return null;
      var uid = (ST.prof && ST.prof.id) || (ST.sess && ST.sess.user && ST.sess.user.id) || '';
      if (ST.role === 'admin') return null;             /* admin sees every warehouse */
      var a = WHU.map[uid];
      return (a && a.length) ? a : null;
    }
    function allowed() {
      var all = whList();
      var mine = myIds();
      if (!mine) return all;
      var f = all.filter(function (w) { return mine.indexOf(w.id) >= 0; });
      return f.length ? f : all;
    }
    function defWh() {
      var a = allowed();
      var d = a.filter(function (w) { return w.d || w.is_default; })[0] || a[0];
      return d ? d.id : null;
    }
    function validWh() {
      var a = allowed(), cur = (window.__WH && window.__WH.id) || null;
      if (cur && a.some(function (w) { return w.id === cur; })) return cur;
      return defWh();
    }
    function syncWh() {
      var W = window.__WH;
      if (!W || !W.list || !W.list.length) return;
      var cur = W.id, a = allowed(), id = validWh();
      if (id && cur !== id) { W.id = id; }
      try { if (W.id) LS.setItem('mk_wh', W.id); } catch (e) {}
      if (cur !== W.id) { try { if (W.paint) W.paint(); } catch (e) {} safeRender(); }
    }
    window.__MKWH = { list: whList, allowed: allowed, valid: validWh, def: defWh, sync: syncWh, users: WHU };

    /* load the per-user map once (table may not exist yet -> ignore) */
    function loadWhUsers() {
      var p = rawApi ? rawApi('/rest/v1/user_warehouses?select=user_id,warehouse_id') : null;
      if (!p || !p.then) { WHU.loaded = true; return; }
      p.then(function (rows) {
        var m = {};
        (rows || []).forEach(function (r) { (m[r.user_id] = m[r.user_id] || []).push(r.warehouse_id); });
        WHU.map = m; WHU.loaded = true; syncWh();
      }).catch(function () { WHU.map = null; WHU.loaded = true; });
    }

    /* ------------------------------------------------------------------
       3) optimistic save queue
    ------------------------------------------------------------------ */
    var QKEY = 'mk_q140_';
    var MKQ = { armed: 0, cap: null, busy: 0, pumping: 0, silent: 0, muted: [], timer: null, min: false, refreshTimer: null };
    window.__MKQ = MKQ;
    function ukey() { return QKEY + ((ST.prof && ST.prof.id) || 'anon'); }
    var Q = [];
    try { Q = JSON.parse(LS.getItem(ukey()) || '[]') || []; } catch (e) { Q = []; }
    function persist() {
      try {
        var keep = Q.filter(function (e) { return e.status !== 'saved' || (e.at && Date.now() - e.at < 180000); });
        LS.setItem(ukey(), JSON.stringify(keep.slice(0, 200)));
      } catch (e) {}
    }
    function seqNext() {
      var n = Number(LS.getItem('mkqseq') || 0) + 1;
      try { LS.setItem('mkqseq', String(n)); } catch (e) {}
      return n;
    }
    function isNet(m) { return /Failed to fetch|Load failed|NetworkError|network|timeout|aborted|mkq_dry|ERR_|offline/i.test(String(m || '')); }
    function isWh(m) { return /unknown warehouse|unknown_warehouse|warehouse_required|no_warehouse/i.test(String(m || '')); }
    function backoff(n) { return Math.min(120000, 4000 * Math.pow(2, Math.max(0, n - 1))); }

    function setDateInCap(cap, d) {
      if (!d) return;
      try {
        var b = cap.init.body;
        if (typeof b === 'string') {
          var o = JSON.parse(b);
          if ('p_date' in o) { o.p_date = d; cap.init.body = JSON.stringify(o); }
          else if ('p_d' in o) { o.p_d = d; cap.init.body = JSON.stringify(o); }
        }
      } catch (e) {}
    }
    function setWhInCap(cap, id) {
      try {
        var b = cap.init.body;
        if (typeof b === 'string') {
          var o = JSON.parse(b);
          o.p_wh = id;
          cap.init.body = JSON.stringify(o);
        } else if (b && typeof b === 'object') { b.p_wh = id; }
      } catch (e) {}
    }
    function send(cap) {
      var init = { method: 'POST', headers: Object.assign({}, (cap.init && cap.init.headers) || {}), body: cap.init && cap.init.body };
      delete init.signal;
      try { if (ST && ST.sess && ST.sess.access_token) init.headers.Authorization = 'Bearer ' + ST.sess.access_token; } catch (e) {}
      return rawFetch.call(window, cap.url, init).then(function (r) {
        return r.text().then(function (t) {
          var j = null;
          try { j = t ? JSON.parse(t) : null; } catch (e) {}
          if (!r.ok) {
            var err = new Error((j && (j.message || j.msg || j.error_description)) || ('HTTP ' + r.status));
            err.status = r.status; err.body = j;
            throw err;
          }
          return j;
        });
      });
    }
    function snapshot(nv) {
      var items = (nv.items || []).map(function (l) {
        return { pid: l.pid, name: l.name, u: l.u, q: Number(l.q) || 0, price: Number(l.price) || 0, pcs: l.pcs };
      });
      return {
        items: items, customer_id: nv.cust ? nv.cust.id : '', custName: nv.cust ? nv.cust.name : '',
        pay: nv.pay, paid: Number(nv.paid) || 0, disc: Number(nv.disc) || 0, note: nv.note || '',
        d: (nv.date || window.__MKDATE())
      };
    }
    function entryTotal(e) {
      var t = 0;
      (e.doc.items || []).forEach(function (l) { t += (Number(l.q) || 0) * (Number(l.price) || 0); });
      return Math.max(0, t - (Number(e.doc.disc) || 0));
    }
    function applyLocal(e, r) {
      try {
        var doc = Object.assign({ t: 's', no: r.no, id: r.id, total: Number(r.total) || entryTotal(e) }, e.doc);
        if (Array.isArray(X.sales)) X.sales.unshift(doc);
      } catch (x) {}
      try {
        (e.doc.items || []).forEach(function (l) {
          var p = (Array.isArray(ST.prods)?ST.prods:[]).filter(function (y) { return String(y.id) === String(l.pid); })[0];
          if (!p) return;
          var pcs = Number(l.pcs) || 0;
          if (!pcs) {
            var u = (l.u === 'c' || l.u === 'p') ? l.u : 'p';
            pcs = (u === 'c') ? (Number(p.per) || 1) : 1;
          }
          p.stock = Number(p.stock || 0) - (Number(l.q) || 0) * pcs;
        });
      } catch (x) {}
    }

    function resetDraft() {
      try {
        X.nv = { cust: null, items: [], pay: 'cash', paid: 0, disc: 0, note: '', level: (ST.role === 'cashier' ? 'r' : 'w') };
        X.cq = ''; X.isq = '';
        ST.err = '';
        try { if (window.__DELQ && window.__DELQ.length) window.__DELQ.length = 0; } catch (e) {}
        var d = document.getElementById('__delbar');
        if (d) { d.innerHTML = ''; d.style.display = 'none'; }
      } catch (e) {}
    }

    function doSave(mode) {
      if (MKQ.busy) return;
      var _need = (X.nv && X.nv.eid) ? 'sales.edit' : 'sales.create';
      if (typeof window.__CAN53 === 'function' && !window.__CAN53(_need)) {
        ST.err = 'مش مسموح لك بالبيع';
        try { rawToast.call(window, 'مش مسموح لك بالبيع'); } catch (x) {}
        safeRender();
        return;
      }
      var nv = X.nv;
      if (!nv || !nv.items || !nv.items.length) { ST.err = 'ضيف صنف الأول'; safeRender(); return; }
      var _tot91 = 0; try { (nv.items || []).forEach(function (l) { _tot91 += Number(l.q || 0) * Number(l.price || 0); }); _tot91 = Math.round((_tot91 - (Number(nv.disc) || 0)) * 100) / 100; } catch (e) { _tot91 = 1; }
      if (_tot91 <= 0) { ST.err = 'إجمالي الفاتورة صفر. عدّل الخصم أو سعر الصنف قبل الحفظ.'; try { rawToast.call(window, ST.err); } catch (e) {} safeRender(); return; }
      if (nv.pay === 'credit' && !nv.cust) { ST.err = 'الآجل لازم له عميل'; safeRender(); return; }
      MKQ.busy = 1; MKQ.muted = []; MKQ.silent = 1; MKQ.cap = null; MKQ.armed = 1;
      var p = null;
      try { p = baseXsave.apply(A, [{ m: 'save' }]); } catch (e) {}
      MKQ.armed = 0;
      var done = function () {
        MKQ.silent = 0; MKQ.busy = 0;
        var cap = MKQ.cap; MKQ.cap = null;
        if (!cap) {
          var m = MKQ.muted; MKQ.muted = [];
          m.forEach(function (t) { try { rawToast.call(window, mkAr(t)); } catch (e) {} });
          safeRender();
          return;
        }
        setWhInCap(cap, validWh());
        try { setDateInCap(cap, (nv && nv.date) || ''); } catch (e) {}
        var e = {
          lid: 'L' + Date.now().toString(36) + Math.floor(Math.random() * 100),
          no: 'محلي-' + seqNext(), ts: Date.now(), status: 'pending', mode: mode,
          cap: cap, doc: snapshot(nv), tries: 0
        };
        Q.unshift(e); persist();
        resetDraft();
        paint(); safeRender();
        pump();
      };
      if (p && p.then) p.then(done, done); else setTimeout(done, 0);
    }

    function nextEntry() {
      for (var i = 0; i < Q.length; i++) {
        if (Q[i].status === 'pending' || Q[i].status === 'sync') return Q[i];
      }
      return null;
    }
    function scheduleWake(ms) {
      if (MKQ.timer) clearTimeout(MKQ.timer);
      MKQ.timer = setTimeout(function () { MKQ.timer = null; pump(); }, Math.max(800, ms || 3000));
    }
    function pump() {
      if (MKQ.pumping) return;
      var e = nextEntry();
      if (!e) { refreshSoon(); return; }
      if (e.next && e.next > Date.now()) { scheduleWake(e.next - Date.now()); return; }
      MKQ.pumping = 1;
      send(e.cap).then(function (r) {
        MKQ.pumping = 0;
        if (!r || !r.no) {
          e.status = 'sync'; e.tries++; e.next = Date.now() + backoff(e.tries);
          persist(); paint(); safeRender(); scheduleWake(backoff(e.tries)); return;
        }
        e.status = 'saved'; e.no = r.no; e.srv = { id: r.id, total: r.total }; e.err = ''; e.at = Date.now();
        persist(); if (e.kind === 'b' || e.kind === 'r') { } else applyLocal(e, r); paint(); safeRender();
        if (e.mode === 'print' && e.kind !== 'b' && e.kind !== 'r') {
          try { A.xprint({ k: 's' }, Object.assign({ t: 's' }, e.doc, { no: r.no, id: r.id, total: Number(r.total) || entryTotal(e) })); }
          catch (x) { try { rawToast('الفاتورة اتحفظت، اضغط إعادة طباعة من قائمة الفواتير'); } catch (y) {} }
        }
        pump();
      }).catch(function (err) {
        MKQ.pumping = 0;
        var m = String((err && err.message) || err || '');
        var st = Number(err && err.status) || 0;
        if (st >= 500 || st === 429 || /abort/i.test(m)) {
          e.status = 'sync'; e.tries++; e.next = Date.now() + backoff(e.tries); e.err = '';
          persist(); paint(); safeRender(); scheduleWake(backoff(e.tries)); return;
        }
        if (isNet(m)) {
          e.status = 'sync'; e.tries++; e.next = Date.now() + backoff(e.tries); e.err = '';
          persist(); paint(); safeRender(); scheduleWake(backoff(e.tries)); return;
        }
        if (isWh(m) && !e.whFixed) {
          e.whFixed = 1;
          var id = defWh();
          if (id) setWhInCap(e.cap, id);
          try { if (window.__WH && window.__WH.load) window.__WH.load(); } catch (x) {}
          e.status = 'pending'; e.next = Date.now() + 300;
          persist(); paint(); safeRender(); scheduleWake(300); return;
        }
        e.status = 'failed'; e.err = mkAr(m); e.raw = m; e.at = Date.now();
        persist(); paint();
        restoreFailed(e);
        safeRender();
      });
    }
    /* a save the server refused: bring the invoice back into the window, with the reason */
    function restoreFailed(e) {
      try {
        e.status = 'failed';
        persist(); paint(); safeRender();
        try { rawToast.call(window, 'الفاتورة ' + e.no + ' ما اتحفظتش. موجودة تحت لحد ما تتحفظ.'); } catch (x) {}
      } catch (x) {}
    }
    /* bring a refused invoice back into the form, on the user's own action */
    MKQ.open = function (lid) {
      var e = Q.filter(function (x) { return x.lid === lid; })[0];
      if (!e) return;
      var d = e.doc || {};
      var cust = null;
      if (d.customer_id) cust = (ST.custs || []).filter(function (c) { return String(c.id) === String(d.customer_id); })[0] || null;
      X.nv = { cust: cust, items: (d.items || []).map(function (l) { return Object.assign({}, l); }),
        pay: d.pay || 'cash', paid: d.paid || 0, disc: d.disc || 0, note: d.note || '', level: (ST.role === 'cashier' ? 'r' : 'w') };
      if (d.d) X.nv.date = d.d;
      ST.tab = 'sale'; X.sub = 'new'; ST.err = '';
      Q = Q.filter(function (x) { return x.lid !== lid; });
      persist(); paint(); safeRender();
      try { rawToast.call(window, 'الفاتورة رجعت للنموذج. راجعها واضغط حفظ.'); } catch (x) {}
    };
    function refreshSoon() {
      if (MKQ.refreshTimer) return;
      if (nextEntry()) return;
      MKQ.refreshTimer = setTimeout(function () {
        MKQ.refreshTimer = null;
        if (nextEntry()) return;
        if (typeof MK.loadAll !== 'function') return;
        MK.loadAll().then(function () { syncWh(); safeRender(); }).catch(function () {});
      }, 3500);
    }
    MKQ.retry = function (lid) {
      var e = Q.filter(function (x) { return x.lid === lid; })[0];
      if (!e) return;
      e.status = 'pending'; e.tries = 0; e.next = 0; e.err = '';
      persist(); paint(); safeRender(); pump();
    };
    MKQ.drop = function (lid) {
      Q = Q.filter(function (x) { return x.lid !== lid; });
      persist(); paint(); safeRender();
    };
    MKQ.pending = function () {
      return Q.filter(function (x) { return x.status === 'pending' || x.status === 'sync'; }).length;
    };

    /* capture the exact request the app builds, without touching the network */
    window.fetch = function (u, o) {
      try {
        if (MKQ.armed) {
          var s = typeof u === 'string' ? u : ((u && u.url) || '');
          if (o && String(o.method || '').toUpperCase() === 'POST' && /\/rpc\/(post_sale(_v2|_v3|_wh|_pos|_pos_wh)?|post_purchase(_pos)?|post_return(_wh)?)$/.test(s)) {
            MKQ.cap = { url: u, init: { method: o.method, headers: o.headers, body: o.body } };
            MKQ.armed = 0;
            /* this message matches the app's "real error" branch, so it clears its
               own busy/retry flags and never shows a network warning */
            return Promise.reject(new Error('bad capture'));
          }
        }
      } catch (e) {}
      return rawFetch.apply(window, arguments);
    };

    /* route every save button through the queue */
    var baseXsave = A.xsave;
    A.xsave = function (d) {
      var mode = (d && d.m) || 'save';
      return doSave(mode);
    };
    window.__MKQ.doSave = doSave;

    /* purchases and returns ride the same queue, so their screens never wait on the server */
    function snapOf(form, kind) {
      var items = [];
      if (kind === 'r' && form && form.sale) {
        (form.sale.items || []).forEach(function (l, i) {
          var q = Number((form.q || {})[i]) || 0;
          if (q > 0) items.push({ pid: l.pid, name: l.name, u: l.u, q: q, price: Number(l.price) || 0 });
        });
      } else if (form && form.items) {
        form.items.forEach(function (l) {
          items.push({ pid: l.pid, name: l.name, u: l.u, q: Number(l.q) || 0, price: Number(l.price != null ? l.price : l.cost) || 0, pcs: l.pcs });
        });
      }
      return { items: items, disc: Number((form && form.disc) || 0), d: window.__MKDATE(), note: (form && form.note) || '' };
    }
    function resetKind(kind) {
      try {
        if (kind === 'b') { X.bsub = 'list'; X.nb = null; X.isq = ''; }
        else { X.sub = 'list'; X.rt = null; }
        ST.err = '';
      } catch (e) {}
    }
    function retPayload(form) {
      var sale = form && form.sale;
      if (!sale || !sale.items || !sale.items.length) return null;
      var items = [], ok = true;
      sale.items.forEach(function (l, i) {
        var q = Number((form.q || {})[i]) || 0;
        if (q > 0) {
          if (q > Number(l.q || 0)) ok = false;
          items.push({ pid: l.pid, u: l.u, q: q, price: l.price, source_line: i });
        }
      });
      if (!ok || !items.length) return null;
      var wh = sale.warehouse_id || sale.wh_id || sale.default_warehouse_id || sale.cust_warehouse_id || '';
      return {
        p: { kind: 's', party_id: sale.customer_id, items: items, refund: form.refund, note: 'مرتجع ' + (sale.no || ''), source_invoice_id: sale.id },
        wh: wh
      };
    }
    var baseXsaveb = A.xsaveb, baseXsaveret = A.xsaveret;
    function doSaveKind(kind, mode) {
      if (MKQ.busy) return;
      var form = kind === 'b' ? X.nb : X.rt;
      if (!form) { safeRender(); return; }
      if (kind === 'b') {
        if (!form.sup) { ST.err = 'اختار المورد'; safeRender(); return; }
        if (!form.items || !form.items.length) { ST.err = 'ضيف صنف الأول'; safeRender(); return; }
      }
      MKQ.busy = 1; MKQ.muted = []; MKQ.silent = 1; MKQ.cap = null; MKQ.armed = 1;
      var p = null, ex = null, fallbackTried = false;
      var quickB = !!(ST.tab === 'buy' && X.bsub === 'new' && X.nb && !X.nb.eid);
      try {
        if (kind === 'b' && quickB && typeof A.bpretry62 === 'function') {
          /* الشاشة السريعة للشراء بتحفظ من نقطة الدخول بتاعتها، لأن A.xsaveb عليها غلاف بيمنع النداء */
          p = (mode === 'print' && typeof A.bpprintsave62 === 'function') ? A.bpprintsave62() : A.bpretry62();
        } else {
          p = (kind === 'b' ? baseXsaveb : baseXsaveret).apply(A, [{ m: mode || 'save' }]);
        }
      } catch (e) { ex = e; }
      MKQ.armed = 0;
      var done = function (err) {
        MKQ.silent = 0; MKQ.busy = 0;
        var cap = MKQ.cap; MKQ.cap = null;
        var reason = err || ex;
        /* المرتجع: لو إجراء البرنامج رجع من غير ما يبعت أي طلب، بنستخدم بوّابته هو نفسه */
        if (!cap && kind === 'r' && !fallbackTried && !reason) {
          fallbackTried = true;
          var pl = retPayload(form);
          if (pl) {
            MKQ.armed = 1; MKQ.silent = 1; MKQ.cap = null;
            var p2 = null, ex2 = null;
            try { p2 = window.__POSTRET103(pl.p, pl.wh); } catch (e) { ex2 = e; }
            MKQ.armed = 0;
            if (p2 && p2.then) { p2.then(function () { done(); }, function (e) { done(e); }); return; }
            reason = ex2;
          }
        }
        if (!cap) {
          var m = MKQ.muted; MKQ.muted = [];
          m.forEach(function (t) { try { rawToast.call(window, mkAr(t)); } catch (e) {} });
          if (reason) {
            var why = String((reason && reason.message) || reason || '');
            try { if (window.__MKQ.refuse) window.__MKQ.refuse(kind, why); else rawToast.call(window, why); } catch (e) {}
          }
          safeRender();
          return;
        }
        if (/\/rpc\/post_sale/.test(String(cap.url || ''))) setWhInCap(cap, validWh());
        var doc = null;
        try { doc = snapOf(form, kind); } catch (x) { doc = { items: [], disc: 0, d: '', note: '' }; }
        try {
          var e = {
            lid: 'L' + Date.now().toString(36) + Math.floor(Math.random() * 100),
            no: 'محلي-' + seqNext(), ts: Date.now(), status: 'pending', mode: mode || 'save', kind: kind,
            cap: cap, doc: doc, tries: 0
          };
          Q.unshift(e); persist();
        } catch (x) {}
        try { resetKind(kind); paint(); safeRender(); } catch (x) {}
        pump();
      };
      if (p && p.then) p.then(done, done); else setTimeout(done, 0);
    }
    function wrapB(d) { return doSaveKind('b', (d && d.m) || 'save'); }
    function wrapR(d) { return doSaveKind('r', (d && d.m) || 'save'); }
    if (typeof baseXsaveb === 'function') A.xsaveb = wrapB;
    if (typeof baseXsaveret === 'function') A.xsaveret = wrapR;
    /* لو سكربت تاني بعدنا غيّر الدالة، نرجّع الغلاف بدل ما الحفظ يتخطى الطابور */
    function reassert() {
      try {
        if (typeof A.xsaveb === 'function' && A.xsaveb !== wrapB) { baseXsaveb = A.xsaveb; A.xsaveb = wrapB; }
        if (typeof A.xsaveret === 'function' && A.xsaveret !== wrapR) { baseXsaveret = A.xsaveret; A.xsaveret = wrapR; }
      } catch (e) {}
    }
    try { setInterval(reassert, 2000); } catch (e) {}
    window.__MKQ.doSaveKind = doSaveKind;

    /* ------------------------------------------------------------------
       queue strip
    ------------------------------------------------------------------ */
    var STATUS = {
      pending: { t: 'جاري الحفظ', c: '#f59e0b' },
      sync: { t: 'مش مؤكد — في انتظار المزامنة', c: '#d97706' },
      saved: { t: 'محفوظ', c: '#0f9d58' },
      failed: { t: 'فشل — الفاتورة متسجلتش', c: '#b91c1c' }
    };
    function paint() {
      var old = document.getElementById('mkqstrip');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var rows = Q.filter(function (e) {
        /* بند ١٨: اللي اتحفظ خلاص مبيقعدش في الشريط — التأكيد بيظهر كتوست */
        return e.status !== 'saved';
      }).slice(0, 4);
      if (!rows.length) return;
      var app = document.querySelector('.app');
      if (!app) return;
      var page = null;
      var ps = app.querySelectorAll('.page');
      for (var i = 0; i < ps.length; i++) {
        if (ps[i].querySelector('[data-a="xsave"][data-m="new"]') || ps[i].querySelector('[data-a="xnew"]')) { page = ps[i]; break; }
      }
      if (!page) {
        var unsaved = rows.filter(function (e) { return e.status !== 'saved'; });
        if (!unsaved.length) return;
        if (ps.length) page = ps[0];
      }
      if (!page) return;
      var box = document.createElement('div');
      box.id = 'mkqstrip';
      var h = '';
      rows.forEach(function (e) {
        var s = STATUS[e.status] || STATUS.pending;
        var label = e.status === 'saved' ? ('محفوظ ' + e.no) : (e.no + ' • ' + s.t);
        h += '<div class="mkqrow">' +
          '<span class="mkqdot" style="background:' + s.c + '"></span>' +
          '<b>' + esc2(label) + '</b>' +
          '<span class="mkqamt">' + num2(entryTotal(e)) + ' ج</span>' +
          (e.err ? '<span class="mkqerr">' + esc2(e.err) + '</span>' : '') +
          (e.status === 'failed' || e.status === 'sync' ? '<button type="button" class="mkqb" data-mkq="retry" data-lid="' + e.lid + '">إعادة المحاولة</button>' : '') +
          (e.status === 'failed' ? '<button type="button" class="mkqb" data-mkq="open" data-lid="' + e.lid + '">راجعها</button>' : '') +
          (e.status === 'failed' ? '<button type="button" class="mkqb" data-mkq="drop" data-lid="' + e.lid + '">حذف</button>' : '') +
          '</div>';
      });
      box.innerHTML = h;
      var host = page;
      try {
        var win = document.querySelector('.mkwin');
        if (win && (ST.tab === 'sale' || ST.tab === 'buy')) {
          host = win;
          box.style.margin = '8px 6px 0';
          box.style.flexShrink = '0';
          box.style.maxHeight = '96px';
          box.style.overflow = 'auto';
          var ref = win.firstChild ? win.firstChild.nextSibling : null;
          win.insertBefore(box, ref);
          return;
        }
      } catch (x) {}
      host.insertBefore(box, host.firstChild.nextSibling || null);
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (t && t.closest && t.closest('[data-mksearch]')) {
        var q = document.querySelector('.mkentry input');
        if (q) { q.focus(); try { q.select(); } catch (x) {} }
        ev.preventDefault();
        return;
      }
      if (t && t.classList && t.classList.contains('mkmorebtn')) {
        var mv = document.querySelector('.mkmore');
        if (mv) mv.classList.toggle('mkopen');
        ev.preventDefault();
        return;
      }
      if (t && t.classList && t.classList.contains('mkscanbtn')) {
        var e = document.querySelector('.mkentry');
        if (e) {
          e.classList.toggle('mkopen');
          if (e.classList.contains('mkopen')) {
            var sc2 = e.querySelector('#pos_scan');
            if (sc2) setTimeout(function () { try { sc2.focus(); } catch (x) {} }, 60);
          }
        }
        ev.preventDefault();
        return;
      }
      if (t && t.closest && t.closest('[data-a="posadd"]')) {
        setTimeout(function () { var e2 = document.querySelector('.mkentry'); if (e2) e2.classList.add('mkopen'); }, 350);
      }
    }, true);

    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mkq]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      if (b.getAttribute('data-mkq') === 'retry') MKQ.retry(b.getAttribute('data-lid'));
      else MKQ.drop(b.getAttribute('data-lid'));
    }, true);

    /* ------------------------------------------------------------------
       4) units in the sale panel (all units, by name) + arrows
    ------------------------------------------------------------------ */
    function unitName(code) {
      var l = (window.__UN && window.__UN.list) || [];
      var u = l.filter(function (x) { return x.code === code; })[0];
      if (u && u.name) return u.name;
      if (code === 'p') return 'قطعة';
      if (code === 'c') return 'كرتونة';
      return code;
    }
    function bulkUnits() {
      try {
        if (!window.__PU95) window.__PU95 = { map: {}, busy: {}, cur: 'p' };
        var prods = ((window.ST && ST.prods) || []).slice(0);
        var ids = prods.map(function (p) { return Number(p.id); }).filter(function (x) { return x > 0; });
        if (!ids.length) {
          var seen = {};
          Array.prototype.slice.call(document.querySelectorAll('[data-pid]')).forEach(function (e) {
            var v = Number(e.getAttribute('data-pid'));
            if (v > 0 && !seen[v]) { seen[v] = 1; ids.push(v); }
          });
        }
        if (!ids.length) return;
        var map = window.__PU95.map, busy = window.__PU95.busy;
        var parts = [], i;
        for (i = 0; i < ids.length; i += 120) parts.push(ids.slice(i, i + 120));
        parts.forEach(function (part) {
          part.forEach(function (x) { busy[String(x)] = 1; });
          rawApi('/rest/v1/product_units?select=product_id,unit,pieces,price,active&product_id=in.(' + part.join(',') + ')')
            .then(function (r) {
              part.forEach(function (x) { map[String(x)] = []; });
              (r || []).forEach(function (x) {
                if (x.active === false) return;
                var kk = String(x.product_id);
                (map[kk] = map[kk] || []).push(x);
              });
              part.forEach(function (x) { delete busy[String(x)]; });
              try { safeRender(); } catch (e) {}
            })
            .catch(function () { part.forEach(function (x) { delete busy[String(x)]; }); });
        });
      } catch (e) {}
    }
    function unitRows(p) {
      var k = String(p.id);
      var m = (window.__PU95 && window.__PU95.map) || {};
      var rows = m[k];
      if (rows === undefined) {
        if (!window.__PU95BULK) { window.__PU95BULK = 1; bulkUnits(); return null; }
        if (!window.__PU95) window.__PU95 = { map: {}, busy: {}, cur: 'p' };
        if (!window.__PU95.busy[k] && rawApi) {
          window.__PU95.busy[k] = 1;
          rawApi('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.' + encodeURIComponent(p.id))
            .then(function (r) {
              window.__PU95.map[k] = (r || []).filter(function (x) { return x.active !== false; });
              delete window.__PU95.busy[k];
              safeRender();
            }).catch(function () { window.__LOADERR='وحدات الأصناف مش متاحة — أرصدة المخزون ناقصة';window.__PU95.map[k] = []; delete window.__PU95.busy[k]; });
        }
        return null;
      }
      return rows;
    }
    function unitCodes(p) {
      var rows = unitRows(p);
      var out = [];
      (rows || []).forEach(function (r) { if (out.indexOf(r.unit) < 0) out.push(r.unit); });
      if (out.indexOf('p') < 0) out.push('p');
      if (out.indexOf('c') < 0 && rows && rows.length === 0) out.push('c');
      if (out.indexOf('c') < 0 && (!rows || !rows.length)) out.push('c');
      return out;
    }
    function unitPrice(p, code) {
      var rows = unitRows(p) || [];
      var r = rows.filter(function (x) { return x.unit === code; })[0];
      if (r && Number(r.price) > 0) return Number(r.price);
      if (code === 'c') return Number(typeof WP === 'function' ? WP(p, 'c') : p.carton_price) || 0;
      if (code === 'p') return Number(typeof WP === 'function' ? WP(p, 'p') : p.piece_price) || 0;
      return 0;
    }
    function paintUnits() {
      var box = document.querySelector('[data-pid95]');
      if (!box) return;
      var pid = box.getAttribute('data-pid95');
      if (!pid) return;
      var p = (Array.isArray(ST.prods)?ST.prods:[]).filter(function (x) { return String(x.id) === String(pid); })[0];
      if (!p) return;
      var host = document.getElementById('pos_unit');
      if (!host || host.getAttribute('data-mkunits')) return;
      var codes = unitCodes(p);
      if (unitRows(p) === null && codes.length <= 2) return;
      var appChip = host.querySelector('[data-a="posunit"].on');
      var appU = appChip ? appChip.getAttribute('data-u') : null;
      var _puc = (window.__PU95 && window.__PU95.cur) ? String(window.__PU95.cur) : null;
      var cur = (_puc && codes.indexOf(_puc) >= 0) ? _puc : (appU || ((X.nv && X.nv.level === 'w') ? 'c' : 'p'));
      if (codes.indexOf(cur) < 0) cur = codes[0];
      if (window.__PU95) window.__PU95.cur = cur;
      var h = '';
      codes.forEach(function (c) {
        var _up = 0; try { _up = Number(unitPrice(p, c)) || 0 } catch (e) { _up = 0 }
        h += '<button type="button" class="chip ' + (c === cur ? 'on' : '') + '" data-mkunit="' + esc2(c) + '">' + esc2(unitName(c)) + (_up > 0 ? ' \u00b7 ' + _up : '') + '</button>';
      });
      h += '<span class="mut" style="font-size:11px">← → للتنقل بين الوحدات</span>';
      host.innerHTML = h;
      host.setAttribute('data-mkunits', '1');
    }
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mkunit]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      pickUnit(b.getAttribute('data-mkunit'));
    }, true);
    function pickUnit(code) {
      try {
        if (window.__PU95) window.__PU95.cur = code;
        if (typeof A.posunit === 'function') A.posunit({ u: code });
        else { if (X.nv) X.nv.level = (code === 'c' ? 'w' : 'r'); safeRender(); }
      } catch (e) {}
    }
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var box = document.querySelector('[data-pid95]');
      if (!box) return;
      var pid = box.getAttribute('data-pid95');
      if (!pid) return;
      var t = ev.target;
      if (t && t.tagName === 'INPUT' && t.type === 'number') return;   /* keep arrows inside number fields */
      var p = (Array.isArray(ST.prods)?ST.prods:[]).filter(function (x) { return String(x.id) === String(pid); })[0];
      if (!p) return;
      var codes = unitCodes(p);
      if (codes.length < 2) return;
      var cur = (window.__PU95 && window.__PU95.cur) || 'p';
      var i = codes.indexOf(cur);
      if (i < 0) i = 0;
      var n = ev.key === 'ArrowRight' ? (i + 1) % codes.length : (i - 1 + codes.length) % codes.length;
      ev.preventDefault();
      pickUnit(codes[n]);
    }, true);

    /* ------------------------------------------------------------------
       5) invoice window + fixed total bar
    ------------------------------------------------------------------ */
    function injectCss() {
      if (document.getElementById('mkqcss')) return;
      var s = document.createElement('style');
      s.id = 'mkqcss';
      s.textContent = [
        '.mkwin{position:fixed;inset:16px;z-index:820;background:#fff;border:1px solid #e3e7f3;border-radius:20px;box-shadow:0 24px 70px rgba(11,16,32,.28);overflow:auto;max-width:1120px;margin:auto;padding:0 0 4px}',
        '.mkwinback{position:fixed;inset:0;background:rgba(11,16,32,.42);z-index:810}',
        '.mkwinhead{position:sticky;top:0;z-index:7;display:flex;align-items:center;gap:8px;padding:6px 12px;background:#0a0c26;color:#fff;border-radius:19px 19px 0 0;flex-wrap:wrap}',
        '.mkwintitle{font-weight:800;font-size:15px}',
        '.mkwtabs{display:flex;gap:6px;overflow-x:auto;max-width:100%}',
        '.mkwtabs>div{position:static!important;background:transparent!important;padding:0!important}',
        '.mkbtn{background:#ffffff22;color:#fff;border:0;border-radius:10px;width:34px;height:34px;font-size:15px;cursor:pointer}',
        '.mkbtn.x{background:#e5484d}',
        '.mkwinfoot{position:sticky;bottom:0;z-index:7;display:flex;align-items:center;gap:10px;padding:6px 12px;background:#fff;border-top:2px solid #1e2380;border-radius:0 0 19px 19px;box-shadow:0 -6px 18px rgba(0,0,0,.07);flex-wrap:wrap}',
        '.mkwtot{display:flex;align-items:baseline;gap:8px}.mkwtot small{color:#666;font-size:12px}.mkwtot b{font-size:24px;color:#0a0c26}',
        '.mkwinacts{display:flex;gap:8px;flex:1;flex-wrap:wrap}.mkwinacts .btn{margin:0;flex:1;min-width:120px}',
        '.mkdupsave{display:none!important}',
        'body.mkrdy #netstatus78{display:none!important}',
        '.mkcntload .box{opacity:.35;pointer-events:none}',
        '#installgo73{display:none!important}',
        '.sheet{z-index:900!important}body:has(.sheet[data-a]){overflow:hidden}.sheet>div{max-height:calc(100vh - 16px)!important;max-height:calc(100dvh - 16px)!important;overflow-y:auto!important;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding-bottom:calc(14px + env(safe-area-inset-bottom))!important}.sheet>div>h2:first-child,.sheet>div>h3:first-child{position:sticky;top:-18px;z-index:5;background:inherit;margin:-18px -16px 8px!important;padding:14px 16px 8px!important}.sheet>div>.btn:last-of-type{position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom));z-index:5;box-shadow:0 -10px 14px -6px rgba(0,0,0,.12)}@media(min-width:821px){.sheet>div{max-height:calc(100dvh - 60px)!important}}',
        '@media(max-width:820px){html body .mkwin{position:fixed!important;top:8px!important;bottom:8px!important;left:8px!important;right:8px!important;inset:8px!important;width:auto!important;height:auto!important;max-height:calc(100vh - 16px)!important;max-height:calc(100dvh - 16px)!important;margin:0!important;box-sizing:border-box!important;max-width:none!important}html body .mkwinhead{position:sticky!important;top:0!important}}',
        '@media(max-width:1023px){.ovbn{position:fixed!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;transform:translateZ(0)!important;will-change:transform;backface-visibility:hidden;z-index:700!important;margin:0!important;padding-bottom:calc(6px + env(safe-area-inset-bottom))!important}.app.ovhasnav{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}.app{min-height:100vh;min-height:100dvh}}',
        '.mkwinmin{display:none!important}',
        '#mkwinchip{position:fixed;bottom:86px;left:16px;z-index:830;background:#0a0c26;color:#fff;border:0;border-radius:14px;padding:12px 16px;font-weight:800;box-shadow:0 10px 26px rgba(0,0,0,.3);cursor:pointer}',
        '#mkqstrip{margin:10px 12px;border:1px solid #e3e7f3;border-radius:14px;background:#f8f9ff;overflow:hidden}',
        '.mkqrow{display:flex;align-items:center;gap:8px;padding:8px 12px;font-size:13px;flex-wrap:wrap;border-bottom:1px solid #eceffa}',
        '.mkqrow:last-child{border-bottom:0}.mkqdot{width:9px;height:9px;border-radius:50%;flex:none}',
        '.mkqamt{color:#444;font-weight:700}.mkqerr{color:#b91c1c;font-size:12px}',
        '.mkqb{margin-right:auto;background:#fff;border:1px solid #c9cfe6;border-radius:9px;padding:5px 10px;font-size:12px;cursor:pointer}',
        '.mkwhpick{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:8px 0}',
        '[data-mkcount] select{display:none!important}',
        '[data-mkcount] .row:has(select){display:none!important}',
        '.mkmeta{display:grid;grid-template-columns:1fr 1fr auto;gap:8px;align-items:stretch;margin:6px 0}',
        'html.ovx-phone .mkmeta{display:flex!important;flex-direction:column!important;gap:6px!important;align-items:stretch!important}',
        'html.ovx-phone .mkmeta>*{grid-area:auto!important;width:100%!important;max-width:100%!important}',
        'html.ovx-phone .mkmeta .mktot{min-width:0!important}',
        '.mkmeta>.box{margin:0!important;padding:8px 10px!important;min-height:0!important}',
        '.mkmeta select{font-size:13px;padding:6px 8px;max-width:100%}',
        '.mkmeta input{font-size:13px;padding:6px 8px}',
        '.mkmeta .mktot{background:#0b1020;color:#fff;border-radius:12px;padding:6px 14px;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:118px}',
        '.mkmeta .mktot small{font-size:11px;opacity:.75}',
        '.mkmeta .mktot b{font-size:19px;line-height:1.1}',
        '.mkhint{margin:0 0 6px!important}',
        '.mkwinhead{background:#fff!important;color:#0b1020!important;border-bottom:1px solid #e3e7f3!important}',
        '.mkmeta{display:grid;grid-template-columns:1fr 1fr 150px;grid-template-areas:"cust lv tot" "wh pay tot" "dt . tot";gap:6px;align-items:stretch;margin:2px 0 4px}',
        '.mkmeta .mkcust{grid-area:cust;display:flex;align-items:center;gap:6px}',
        '.mkmeta .mkcust>.box{flex:1;min-width:0;margin:0!important;padding:4px 8px!important;min-height:0!important;display:flex;align-items:center;gap:6px}',
        '.mkmeta .mkcust>.box>.row{margin:0!important;display:flex;align-items:center;gap:6px;flex:1;min-width:0}',
        '.mkmeta .mkcust>.box .lbl{display:none!important}',
        '.mkmeta .mkcust>.box input,.mkmeta .mkcust>.box select{flex:1;min-width:0;padding:5px 8px!important;font-size:13px!important}',
        '.mkmeta .mkcust>.box #ncp,.mkmeta .mkcust>.box #ncn{display:block!important;width:32px!important;height:32px!important;padding:0!important;margin:0!important;border-radius:10px!important;flex:none}',
        '.mkmeta .mktot{grid-area:tot;width:auto;height:100%;min-height:104px;border-radius:18px;background:#0b1020;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:8px}',
        '.mkmeta .mktot small{font-size:11px;opacity:.75}',
        '.mkmeta .mktot b{font-size:22px;line-height:1.15;text-align:center}',
        '.mkmeta .mklv{grid-area:lv;display:flex;flex-direction:row;gap:8px;align-items:center;justify-content:flex-start}',
        '.mklvb,.mkmeta .mklv .opts button{width:auto!important;flex:0 0 auto!important;padding:8px 18px!important;font-size:12px!important;line-height:1.2!important;min-height:0!important;border-radius:12px!important;border:2px solid #e3e7f3!important;background:#fff!important;color:#0b1020!important;font-weight:700}',
        '.mkmeta .mklv .opts{display:flex!important;gap:8px!important;flex-wrap:nowrap!important}',
        '.mklvb.on,.mkmeta .mklv .opts button.on{background:#1e2380!important;border-color:#1e2380!important;color:#fff!important}',
        '.mkmeta .mkwh{grid-area:wh;min-width:0}',
        '.mkmeta .mkwh>.box{margin:0!important;padding:4px 8px!important;min-height:0!important;display:flex;align-items:center;gap:6px}',
        '.mkmeta .mkwh>.box .lbl{display:none!important}',
        '.mkmeta .mkwh>.box select{flex:1;min-width:0;padding:5px 8px!important;font-size:13px!important}',
        '.mkmeta>.box{margin:0!important;padding:6px 10px!important;min-height:0!important}',
        '.mkmeta select{font-size:13px;padding:6px 8px;max-width:100%}',
        '.mkmeta .mkdt{grid-area:dt;position:relative;background:#fff;border:1px solid #e3e7f3;border-radius:14px;padding:6px 10px;display:flex;align-items:center;gap:8px}',
        '.mkmeta .mkdt input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}',
        '.mkmeta .mkdt .mkdtv{font-size:13px;flex:1}',
        '.mkmeta .mkpay{grid-area:pay;display:flex;gap:8px;align-items:center}',
        '.mkmeta .mkpay button{flex:1;width:auto!important;padding:8px 8px!important;font-size:13px!important;background:#fff!important;border:2px solid #e3e7f3!important;border-radius:14px!important;color:#0b1020!important;font-weight:700}',
        '.mkmeta .mkpay button.on,.mkmeta .mkpay button.am,.mkmeta .mkpay button.sel{background:#1e2380!important;border-color:#1e2380!important;color:#fff!important}',
        '.mksavebar{display:flex;gap:8px;margin:4px 0 2px}',
        '.mksavebar{gap:6px!important}',
        '.mksavebar button{flex:1;width:auto!important;padding:7px 4px!important;font-size:12px!important;display:flex;align-items:center;justify-content:center;gap:6px}',
        '.mkkey{font-size:10px;font-weight:700;background:rgba(255,255,255,.3);border-radius:6px;padding:1px 5px}',
        '.mksavebar .btn.ghost .mkkey{background:#eef0fa;color:#1e2380}',
        '.mktblhead{display:grid;grid-template-columns:1.6fr .85fr .85fr .6fr .8fr;gap:6px;padding:4px 9px;font-size:11px;color:#6b7280;border-bottom:1px solid #eceffa}',
        '.box:has([data-a=xrm]){display:grid!important;grid-template-columns:1.6fr .85fr .85fr .6fr .8fr;align-items:center!important;gap:6px!important;padding:3px 9px!important;border-radius:0!important;box-shadow:none!important;border:0!important;border-bottom:1px solid #f1f3fa!important;margin:0!important;background:transparent!important}',
        '.box:has([data-a=xrm])>*{margin:0!important;min-width:0!important}',
        '.box:has([data-a=xrm])>*:nth-child(2){display:none!important}',
        '.box:has([data-a=xrm])>*:nth-child(6){display:none!important}',
        '.box:has([data-a=xrm]) .row{display:flex!important;gap:4px!important;margin:0!important;align-items:center!important}',
        '.box:has([data-a=xrm])>*:nth-child(4){display:contents!important}',
        '.box:has([data-a=xrm]) .seg{margin:0!important;width:100%!important}',
        '.box:has([data-a=xrm]) .seg button{padding:2px 6px!important;font-size:10px!important;border-radius:7px!important;line-height:1.3!important}',
        '.box:has([data-a=xrm]) .seg{gap:3px!important}',
        '.box:has([data-a=xrm]) input{width:100%!important;padding:3px 4px!important;font-size:12px!important;text-align:center!important;border-radius:8px!important}',
        '.box:has([data-a=xrm]) b{font-size:16px!important;font-weight:800!important}',
        '.box:has([data-a=xrm]) .pill[data-a=xrm]{padding:2px 6px!important;font-size:10px!important}',
        '.mkentry{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 8px!important;margin:2px 0 4px!important}',
        '.mkentry>label{display:block!important;flex:0 0 auto;font-size:11px!important;color:#6b7280!important;margin:0!important}',
        '.mkentry>.row .btn:not([data-a="scan"]){display:none!important}',
        '.mkentry>.row .btn[data-a="scan"]{padding:6px 9px!important;font-size:12px!important;width:auto!important}',
        '.mkentry.mkopen{display:flex!important}',
        '.mkscanbtn{width:auto!important;background:#eef0fa!important;border:1px dashed #c9cfe6!important;color:#1e2380!important;border-radius:12px!important;padding:8px 14px!important;font-size:13px!important;font-weight:700;margin:0 0 6px!important;cursor:pointer}',
        '.mkfootsave{width:auto!important;padding:10px 18px!important;font-size:13px!important;margin:0!important}',
        '.mkwinhead .mkbtn{background:#fff!important;color:#0b1020!important;border:1px solid #e3e7f3!important;border-radius:10px!important;box-shadow:0 1px 2px rgba(11,16,32,.06)!important}',
        '.mkwinhead .mkbtn.x{background:#fff!important;color:#0b1020!important}',
        '.mkmore{display:none!important}',
        '.mkmore.mkopen{display:block!important}',
        '.mkwinfoot{justify-content:space-between!important}',
        '.mkwtabs button,.mkwtabs .pill{padding:3px 8px!important;font-size:11px!important;border-radius:9px!important}',
        '.mkentry>button:first-child{display:none!important}',
        '.mkentry>label{display:none!important}',
        '.mkentry>input{flex:1 1 200px;margin:0!important;width:auto!important}',
        '.mkentry>.row{flex:0 0 auto;margin:0!important;display:flex;gap:6px;width:auto!important}',
        '.mkentry>.row .btn{padding:7px 10px!important;font-size:12px!important;width:auto!important}',
        '.mkentry>div:last-child{flex:0 0 auto;width:auto!important;margin:0!important}',
        '.mkentry .mut{display:none!important}',
        '.mkentry .btn{padding:7px 8px!important;font-size:12px!important}',
        '.mkentry .row{margin:0!important}',
        '.mkwinfoot .mkwinacts{display:none!important}',
        '.mklvb{width:100%!important;padding:8px 4px!important;font-size:11px!important;line-height:1.2!important;min-height:0!important}',
        '.mkshift{width:auto!important;align-self:flex-start;padding:0!important;margin:2px 0 6px!important;background:none!important;border:0!important}',
        '.mkshift button{width:auto!important;padding:6px 14px!important;font-size:12px!important;display:inline-block!important}',
        '.mkmeta .box #ncn,.mkmeta .box #ncp{display:none}',
        '.mkmeta .box.mkaddopen #ncn,.mkmeta .box.mkaddopen #ncp{display:block}',
        '.mkmeta .box .row{margin:0!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(1){grid-column:1!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(2){display:none!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(3){grid-column:2!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(4){display:contents!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(5){grid-column:3!important;grid-row:1!important;text-align:center;justify-content:center}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(4)>*:nth-child(1){grid-column:4!important;grid-row:1!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(4)>*:nth-child(2){grid-column:5!important;grid-row:1!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(6){display:none!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(n+6){display:none!important}',
        '.mkwin .box:has([data-a=xrm])>*:nth-child(5) span{display:none!important}',
        '.mkwin.mkwinmin{display:none!important}',
        'body.mkminmode .mkwinback{display:none!important}',
        '.mkerrbar{margin:4px 12px 2px;background:#fdecec;border:1px solid #f3b4b4;color:#b91c1c;border-radius:12px;padding:9px 12px;font-size:13px;font-weight:800}',
        '.mkwin{display:flex!important;flex-direction:column;height:calc(100vh - 32px)!important;height:calc(100dvh - 32px)!important;max-height:calc(100vh - 32px)!important;max-height:calc(100dvh - 32px)!important;overflow:hidden!important}',
        '.mkwin>.mkwinhead,.mkwin>.mksavebar,.mkwin>.mkmeta,.mkwin>.mkentry{flex:0 0 auto}',
        '.mkwin>.btn.ghost,.mkwin>.pill,.mkwin>.mkmorebtn{flex:0 0 auto;align-self:flex-start;width:auto!important}',

        '.mkitems{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;border-bottom:1px solid #eceffa}',
        '.mkitems>.mktblhead{position:sticky;top:0;background:#fff;z-index:2}',
        '.mkitems::-webkit-scrollbar{width:10px}',
        '.mkitems::-webkit-scrollbar-track{background:#f2f4fb}',
        '.mkitems::-webkit-scrollbar-thumb{background:#c3c9e0;border-radius:8px}',
        '.mkwin>.mkwinfoot{flex:0 0 auto;position:static!important;margin-top:0}',
        '.mkwin>.btn.ghost{display:inline-flex!important;align-self:flex-start;vertical-align:top;align-items:center;gap:4px;min-height:0!important;height:auto!important;padding:4px 10px!important;font-size:12px!important;margin:2px 0!important}',
        '@media(max-width:820px){.mkwin{inset:0;max-width:none}}',
        '@media(max-width:560px){.page:has([data-a="xapply"]) .box .row>.sp>b{white-space:nowrap!important;font-size:14px!important}.page:has([data-a="xapply"]){padding-bottom:12px!important}.page:has([data-a="xapply"]) .box[style*="sticky"]{bottom:64px!important}}',
        '@media(max-width:560px){.mkwin{overflow-x:hidden!important;box-sizing:border-box;inset:10px 8px 10px 8px!important;width:auto!important;height:calc(100dvh - 20px)!important;max-height:calc(100dvh - 20px)!important;border-radius:18px!important;border:1px solid #e3e7f3!important;box-shadow:0 20px 60px rgba(11,16,32,.45)!important}.mkwin *{box-sizing:border-box}.mkwinhead{border-radius:17px 17px 0 0!important;flex-wrap:nowrap!important}.mkwin>.mkwinfoot{margin-top:auto!important}.mkwinfoot{border-radius:0 0 17px 17px!important}.mkwinback{background:rgba(11,16,32,.6)!important}.mkwin .err{white-space:normal!important;overflow-wrap:anywhere;word-break:break-word;line-height:1.5}.mkwin .err .btn,.mkwin .mkerrbar .btn{white-space:normal!important;width:100%!important;height:auto!important;margin-top:8px!important;line-height:1.4}.mkerrbar{overflow-wrap:anywhere;white-space:normal}.mkwinhead{padding:6px 8px!important;gap:6px!important}.mkwinhead>*{min-width:0}.mkwintitle{font-size:14px!important}.mkmeta{grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;grid-template-areas:"cust cust" "lv tot" "wh pay" "dt dt"!important;padding:0 8px}.mkmeta .mktot{min-height:0!important;height:auto!important;padding:6px 8px!important;border-radius:14px!important}.mkmeta .mktot b{font-size:18px!important}.mkmeta .mkcust>.box>.row{flex-wrap:wrap!important}.mkmeta .mkcust>.box{flex-wrap:wrap!important}.mkmeta .mkcust>.box input,.mkmeta .mkcust>.box select{flex:1 1 110px!important;min-width:0!important}.mkmeta .mklv .opts{flex-wrap:wrap!important;gap:6px!important}.mklvb,.mkmeta .mklv .opts button{padding:7px 12px!important}.mkmeta .mkpay button{padding:7px 4px!important}.mkmeta .mkwh>.box select{max-width:100%}.mksavebar{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important;padding:0 8px}.mksavebar button{min-width:0!important;white-space:normal!important;line-height:1.25!important;padding:7px 4px!important}.mkentry{padding:4px 8px!important}.mkentry>input{flex:1 1 140px!important;min-width:0!important}.mkwinfoot{padding:6px 8px 12px!important;gap:6px!important}.mkwtot b{font-size:20px!important}.mkfootsave{padding:9px 12px!important}.mkqrow{padding:8px!important}}',
        
      ].join('\n');
      document.head.appendChild(s);
      try { if (!document.getElementById('mkqcss2')) { var s2 = document.createElement('style'); s2.id = 'mkqcss2'; s2.textContent = ['.ovx-phone .mkwin .mktblhead{display:none!important}',
        '.ovx-phone .mkwin .mkline{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;padding:8px!important;align-items:start!important;margin:0 0 8px!important;border:1px solid #e3e7f3!important;border-radius:14px!important;background:#fff!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(1){grid-column:1/-1!important;grid-row:1!important;display:flex!important;align-items:flex-start!important;gap:6px!important;margin:0!important;padding:0!important;border:0!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(1)>.sp{flex:1 1 auto!important;min-width:0!important;font-size:13px!important;line-height:1.45!important;overflow-wrap:anywhere!important;text-align:right!important;font-weight:800!important;color:var(--ink,#14231d)!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(1)>[data-a=xrm]{flex:0 0 auto!important;height:22px!important;padding:1px 6px!important;font-size:9px!important;line-height:1!important;border-radius:6px!important;margin:0!important;min-width:0!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(2){display:none!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(3){grid-column:1!important;grid-row:2!important;display:flex!important;align-items:center!important;margin:0!important;padding:0!important;border:0!important;min-width:0!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(3)>.seg{display:flex!important;flex-wrap:nowrap!important;gap:3px!important;margin:0!important;width:100%!important;overflow-x:auto!important;overflow-y:hidden!important;border:0!important;border-radius:12px!important;height:32px!important;align-items:center!important;padding:3px!important;background:#e1e3f2!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(3)>.seg>button{flex:0 0 auto!important;min-height:0!important;background:transparent!important;border:0!important;border-radius:9px!important;font:700 9px/1.2 inherit!important;padding:2px 4px!important;white-space:nowrap!important;color:var(--mut,#6b7a73)!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(3)>.seg>button.on{background:transparent!important;color:var(--g1,#0a0c26)!important;font-weight:800!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(4){display:contents!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(4)>[data-ch$=":q"]{grid-column:2!important;grid-row:2!important;width:auto!important;height:32px!important;min-width:0!important;margin:0!important;padding:0 2px!important;text-align:center!important;font-weight:700!important;font-size:12px!important;border:1px solid var(--line,#d3d6ea)!important;border-radius:10px!important;background:#fff!important}',
        '.ovx-phone .mkwin .mkline>.row:nth-child(4)>[data-ch$=":price"]{grid-column:3!important;grid-row:2!important;width:auto!important;height:32px!important;min-width:0!important;margin:0!important;padding:0 2px!important;text-align:center!important;font-weight:700!important;font-size:12px!important;border:1px solid var(--line,#d3d6ea)!important;border-radius:10px!important;background:#fff!important}',
        '.ovx-phone .mkwin .mkline>.row.mut{grid-column:4!important;grid-row:2!important;display:flex!important;align-items:center!important;justify-content:center!important;margin:0!important;padding:0!important;border:0!important;min-width:0!important}',
        '.ovx-phone .mkwin .mkline>.row.mut>span{display:none!important}',
        '.ovx-phone .mkwin .mkline>.row.mut>b{width:100%!important;height:32px!important;display:flex!important;align-items:center!important;justify-content:center!important;border:1px solid var(--g2,#1e2380)!important;border-radius:10px!important;background:#fff!important;color:var(--g1,#0a0c26)!important;font-size:11.5px!important;font-weight:800!important;letter-spacing:-.2px!important;font-variant-numeric:tabular-nums!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;padding:0 2px!important}',
        '.ovx-phone .mkwin .mkline>.row.mut>b>.mkcursym{display:none!important}',
        '.ovx-phone .mkwin .mkline>div.mut:not(.row){grid-column:1/-1!important;font-size:11px!important;margin:0!important}'].join('\n'); document.head.appendChild(s2); } } catch (e) {}
    }
    function winify() {
      /* already decorated and the chip matches the state: nothing to do, do not touch the DOM */
      try {
        var _w0 = document.querySelector('.page.mkwin');
        if (_w0 && _w0.querySelector('.mkwinhead') && _w0.querySelector('.mksavebar') && _w0.querySelector('.mkmeta .mkcust') && _w0.querySelector('.mkmeta .mkwh') && _w0.querySelector('.mkmeta .mkdt') && _w0.querySelector('.mkmeta .mkpay') && _w0.querySelector('.mkwinfoot') && _w0.querySelector('.mkitems')) {
          var _chip = document.getElementById('mkwinchip');
          if (MKQ.min ? _chip : !_chip) return;
        }
      } catch (e) {}
      var app = document.querySelector('.app');
      if (!app) return;
      var page = null;
      var ps = app.querySelectorAll('.page');
      for (var i = 0; i < ps.length; i++) {
        if (ps[i].querySelector('[data-a="xsave"][data-m="new"], [data-a="xsaveb"], [data-mkbuy]')) { page = ps[i]; break; }
      }
      var back = document.getElementById('mkwinback');
      if (!page) {
        if (back && back.parentNode) back.parentNode.removeChild(back);
        var chip0 = document.getElementById('mkwinchip');
        if (chip0 && chip0.parentNode) chip0.parentNode.removeChild(chip0);
        try { document.body.classList.remove('mkminmode'); } catch (e) {}
        return;
      }
      if (!back) {
        back = document.createElement('div');
        back.id = 'mkwinback'; back.className = 'mkwinback';
        app.insertBefore(back, app.firstChild);
      }
      page.classList.add('mkwin');
      /* purchase: the app's own save buttons are duplicates of the bar buttons. Remove them and leave a marker. */
      try {
        var dupB = page.querySelectorAll('[data-a="xsaveb"], [data-a="bpprintsave62"]');
        if (dupB.length) {
          if (!page.querySelector('[data-mkbuy]')) {
            var mk0 = document.createElement('i');
            mk0.setAttribute('data-mkbuy', '1'); mk0.hidden = true;
            page.insertBefore(mk0, page.firstChild);
          }
          for (var q0 = 0; q0 < dupB.length; q0++) { if (dupB[q0].parentNode) dupB[q0].parentNode.removeChild(dupB[q0]); }
        }
      } catch (e) {}
      /* header */
      var head = page.querySelector('.mkwinhead');
      if (!head) {
        head = document.createElement('div');
        head.className = 'mkwinhead';
        var isBuy = !!page.querySelector('[data-a="xsaveb"],[data-mkbuy]');
        head.innerHTML = '<span class="mkwintitle">' + (isBuy ? 'فاتورة مشتريات' : 'فاتورة مبيعات') + '</span><span class="sp" style="flex:1"></span>' +
          '<span class="mkwtabs"></span>' +
          '<button type="button" class="mkbtn ok" data-mkact="ok" title="حفظ وإغلاق">✓</button>' +
          '<button type="button" class="mkbtn" data-mkact="min" title="تصغير">—</button>' +
          '<button type="button" class="mkbtn x" data-mkact="close" title="إغلاق">✕</button>';
        page.insertBefore(head, page.firstChild);
      }
      var tabBtn = app.querySelector('[data-a="mtgo"]');
      if (tabBtn && tabBtn.parentNode && tabBtn.parentNode.parentNode !== head) {
        var strip = tabBtn.parentNode;
        head.querySelector('.mkwtabs').appendChild(strip);
      }
      /* total bar */
      if (!page.querySelector('.mkwinfoot')) {
        var isBuyF = !!page.querySelector('[data-a="xsaveb"],[data-mkbuy]');
        var bkF = isBuyF ? (X.nb || {}) : (X.nv || {});
        var cnt = 0, totNum = 0;
        try {
          cnt = bkF.items ? bkF.items.length : 0;
          (bkF.items || []).forEach(function (l) { totNum += Number(l.q || 0) * Number(l.price || 0); });
          if (bkF.disc) totNum = Math.max(0, totNum - Number(bkF.disc || 0));
        } catch (e) {}
        var tot = num2(totNum) + ' ج';
        var f = document.createElement('div');
        f.className = 'mkwinfoot';
        f.innerHTML = '<div class="mkwtot"><small>الإجمالي</small><b>' + esc2(tot) + '</b><small>' + cnt + ' صنف</small></div>' +
          '<div class="mkwinacts">' +
          '<button type="button" class="btn am" data-a="xsave" data-m="print">حفظ وطباعة</button>' +
          '<button type="button" class="btn" data-a="xsave" data-m="save">حفظ</button>' +
          '<button type="button" class="btn ghost" data-a="xsave" data-m="new">حفظ وجديدة</button>' +
          '</div>';
        page.appendChild(f);
      }
      /* hide the duplicate buttons inside the body */
      var btns = page.querySelectorAll('[data-a="xsave"]');
      for (var j = 0; j < btns.length; j++) {
        if (btns[j].closest && btns[j].closest('.mkwinfoot')) continue;
        btns[j].classList.add('mkdupsave');
      }
      try { var bb2 = page.querySelectorAll('[data-a="xbsub"][data-v="list"]'); for (var z0 = 0; z0 < bb2.length; z0++) bb2[z0].classList.add('mkdupsave'); } catch (e) {}
      var backBtn = page.querySelector('[data-a="xback"]');
      if (backBtn) backBtn.classList.add('mkdupsave');
      var h2 = page.querySelector('h2');
      if (h2) h2.classList.add('mkdupsave');
      if (MKQ.min) {
        page.classList.add('mkwinmin');
        try { document.body.classList.add('mkminmode'); } catch (e) {}
        var chip = document.getElementById('mkwinchip');
        if (!chip) {
          chip = document.createElement('button');
          chip.id = 'mkwinchip'; chip.type = 'button';
          document.body.appendChild(chip);
        }
        var t2 = page.querySelector('.mkwtot b');
        chip.textContent = 'فاتورة مفتوحة • ' + (t2 ? t2.textContent : '') + ' — اضغط للتكبير';
      } else {
        page.classList.remove('mkwinmin');
        try { document.body.classList.remove('mkminmode'); } catch (e) {}
        var c2 = document.getElementById('mkwinchip');
        if (c2 && c2.parentNode) c2.parentNode.removeChild(c2);
      }
    }

    /* زر الرجوع الحقيقي للشاشة: مبيعات xback، مشتريات xbsub=list */
    function winBackEl(pg) {
      if (!pg) return null;
      return pg.querySelector('[data-a="xback"]') ||
        pg.querySelector('[data-a="xbsub"][data-v="list"]') ||
        pg.querySelector('[data-a="xbsub"]');
    }
    function closeWin() {
      var pg = document.querySelector('.mkwin');
      if (!pg) return;
      var b = winBackEl(pg);
      if (b) { try { b.click(); } catch (e) {} return; }
      /* مفيش زر رجوع: اقفل بالطريقة اللي الشاشة بتفهمها */
      if (pg.querySelector('[data-a="xsaveb"],[data-mkbuy]')) { try { A.xbsub({ v: 'list' }); } catch (e) {} }
      else { try { X.sub = 'list'; X.nv = null; ST.err = ''; safeRender(); } catch (e) {} }
    }
    /* ✓ = حفظ وبعدين إغلاق. الحفظ في المبيعات بيدخل الطابور (مش بيرجع promise)،
       فبنستنى السلة تتفرّغ (معناها إن الحفظ اتقبل) وبعدها نقفل. */
    function saveAndClose() {
      var pg = document.querySelector('.mkwin');
      if (!pg) return;
      var isBuy = !!pg.querySelector('[data-a="xsaveb"],[data-mkbuy]');
      var before = isBuy ? ((X.nb && X.nb.items) || []).length : ((X.nv && X.nv.items) || []).length;
      try { ST.err = ''; } catch (e) {}   /* امسح رسالة المحاولة اللي فاتت قبل ما نجرّب */
      try {
        if (isBuy) A.xsaveb({ a: 'xsaveb', m: 'save' });
        else A.xsave({ a: 'xsave', m: 'save' });
      } catch (e) { return; }
      var tries = 0;
      (function tick() {
        tries++;
        var w2 = document.querySelector('.mkwin');
        if (!w2) return;                 /* اتقفل خلاص */
        if (ST.err) return;              /* الحفظ فشل: نسيب الفاتورة زي ما هي والرسالة توضح السبب */
        var now = isBuy ? ((X.nb && X.nb.items) || []).length : ((X.nv && X.nv.items) || []).length;
        if (before > 0 && now === 0) { closeWin(); return; }   /* الحفظ اتقبل */
        if (tries > 80) return;          /* ~12 ثانية ونسيبها مفتوحة */
        setTimeout(tick, 150);
      })();
    }
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mkact]') : null;
      if (b) {
        var act = b.getAttribute('data-mkact');
        var page = document.querySelector('.mkwin');
        if (act === 'min') { MKQ.min = true; winify(); }
        else if (act === 'ok') { saveAndClose(); }
        else if (act === 'max') { MKQ.min = false; if (page) page.classList.toggle('mkwinmax'); winify(); }
        else if (act === 'close') { MKQ.min = false; closeWin(); }
        ev.preventDefault(); ev.stopPropagation();
        return;
      }
      var chip = ev.target && ev.target.closest ? ev.target.closest('#mkwinchip') : null;
      if (chip) { MKQ.min = false; winify(); ev.preventDefault(); }
    }, true);

    /* ------------------------------------------------------------------
       6) warehouse pickers on every screen that moves stock
    ------------------------------------------------------------------ */
    function whChips() {
      var l = allowed();
      if (l.length < 1) return '';
      var cur = validWh();
      var h = '<div class="mkwhpick"><span class="mut" style="font-size:12px">المخزن</span>';
      l.forEach(function (w) {
        h += '<button type="button" class="chip ' + (w.id === cur ? 'on' : '') + '" data-mkwh="' + esc2(w.id) + '">' + esc2(w.name) + '</button>';
      });
      h += '</div>';
      return h;
    }
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mkwh]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      var id = b.getAttribute('data-mkwh');
      if (window.__WH) window.__WH.id = id;
      try { LS.setItem('mk_wh', id); } catch (e) {}
      /* keep the screen's own warehouse select in step, so the post uses it */
      try {
        [].slice.call(document.querySelectorAll('select')).forEach(function (s) {
          var has = false;
          [].slice.call(s.options).forEach(function (o) { if (o.value === id) has = true; });
          if (has && s.value !== id) { s.value = id; s.dispatchEvent(new Event('change', { bubbles: true })); }
        });
      } catch (e) {}
      if (window.__CNTLOAD) { try { window.__CNTLOAD(); } catch (e) {} }
      if (window.__WH && window.__WH.paint) { try { window.__WH.paint(); } catch (e) {} }
      safeRender();
    }, true);

    /* hide the screen's own warehouse select when our chips replace it */
    function hideNativeWh(scope) {
      var l = whList();
      [].slice.call(scope.querySelectorAll('select')).forEach(function (s) {
        if (s.getAttribute('data-mkwhhid')) return;
        var has = false;
        [].slice.call(s.options).forEach(function (o) {
          for (var i = 0; i < l.length; i++) { if (l[i].id === o.value) has = true; }
        });
        if (!has) return;
        var row = s.parentElement, best = s;
        while (row && row !== scope && row.querySelectorAll('select').length === 1 && (row.textContent || '').trim().length < 60) {
          best = row; row = row.parentElement;
        }
        best.setAttribute('data-mkwhhid', '1');
        best.style.display = 'none';
        s.setAttribute('data-mkwhhid', '1');
        /* and its little label, when the row holds just the label + the select */
        var par = best.parentElement;
        if (par && par !== scope) {
          var kids = [].slice.call(par.children).filter(function (c) {
            return c !== best && (c.textContent || '').trim();
          });
          if (kids.length === 1 && !kids[0].querySelector('input,select,button') && (kids[0].textContent || '').trim().length < 25) {
            kids[0].setAttribute('data-mkwhhid', '1');
            kids[0].style.display = 'none';
          }
        }
        /* nothing left inside: fold up the empty wrappers so no blank strip stays */
        var node = best.parentElement;
        while (node && node !== scope) {
          if ((node.innerText || '').trim() !== '') break;
          node.style.display = 'none';
          node = node.parentElement;
        }
      });
    }
    function hasWhSelect(scope) {
      var ok = false;
      try {
        var l = whList();
        [].slice.call(scope.querySelectorAll('select')).forEach(function (s) {
          if (ok) return;
          [].slice.call(s.options).forEach(function (o) {
            for (var i = 0; i < l.length; i++) { if (l[i].id === o.value) { ok = true; return; } }
          });
        });
      } catch (e) {}
      return ok;
    }
    function paintWhPickers() {
      var app = document.querySelector('.app');
      if (!app) return;
      /* count screen: its own warehouse picker */
      var cnt = null;
      var ps = app.querySelectorAll('.page');
      for (var i = 0; i < ps.length; i++) {
        if (ps[i].querySelector('[data-a="xapply"]') || /جرد/.test((ps[i].querySelector('h2') || {}).textContent || '')) { cnt = ps[i]; break; }
      }
      if (cnt && !cnt.querySelector('[data-mkwhcnt]')) {
        var box = document.createElement('div');
        box.setAttribute('data-mkwhcnt', '1');
        box.className = 'box';
        box.innerHTML = '<b>مخزن الجرد</b>' + whChips() + '<div class="mut" style="font-size:12px">الجرد ده لوحده على المخزن المختار — الكميات المتوقعة منه.</div>';
        cnt.setAttribute('data-mkcount', '1');
        cnt.insertBefore(box, cnt.firstChild.nextSibling || null);
        hideNativeWh(cnt);
      }
      /* sale + purchase: chips next to the top when the select is missing */
      var buy = null;
      for (var k = 0; k < ps.length; k++) {
        if (ps[k].querySelector('[data-a="xsaveb"],[data-mkbuy]')) { buy = ps[k]; break; }
      }
      if (cnt) { cnt.setAttribute('data-mkcount', '1'); hideNativeWh(cnt); }
      if (buy && !buy.querySelector('[data-mkwhbuy]') && !hasWhSelect(buy)) {
        var b2 = document.createElement('div');
        b2.setAttribute('data-mkwhbuy', '1');
        b2.className = 'box';
        b2.innerHTML = '<b>المخزن</b>' + whChips();
        buy.insertBefore(b2, buy.firstChild.nextSibling || null);
      }
    }

    /* close the warehouses dialog as soon as you leave the screen */
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-a="xgo"]') : null;
      if (!t) return;
      var d = document.getElementById('mkwhu');
      if (d && d.parentNode) d.parentNode.removeChild(d);
    }, true);

    /* ------------------------------------------------------------------
       7) per-user warehouses (users screen)
    ------------------------------------------------------------------ */
    function usersBox(uid, name) {
      var old = document.getElementById('mkwhu');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var el = document.createElement('div');
      el.id = 'mkwhu';
      el.style.cssText = 'position:fixed;inset:0;z-index:940;background:rgba(11,16,32,.5);display:flex;align-items:center;justify-content:center;padding:14px';
      var mine = (WHU.map && WHU.map[uid]) || [];
      var h = '<div style="background:#fff;border-radius:18px;max-width:520px;width:100%;max-height:86vh;overflow:auto;padding:16px">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="flex:1">مخازن ' + esc2(name || 'المستخدم') + '</b>' +
        '<button type="button" data-mkwhu="close" style="border:0;background:#eef0fa;border-radius:10px;padding:6px 10px">إغلاق</button></div>' +
        '<div class="mut" style="font-size:12px;margin:8px 0">المستخدم يشوف ويبيع من المخازن المختارة بس. سيبها فاضية = كل المخازن.</div>';
      if (!WHU.map) {
        h += '<div class="err" style="background:#fff4e5;color:#7a4a00">جدول مخازن المستخدمين لسه ما اتعملش. شغّل ملف <b>sql/orvix-user-warehouses.sql</b> في Supabase مرة واحدة.</div>';
      }
      h += whList().map(function (w) {
        var on = mine.indexOf(w.id) >= 0;
        return '<label style="display:flex;gap:8px;align-items:center;padding:10px;border:1px solid #e3e7f3;border-radius:12px;margin:6px 0">' +
          '<input type="checkbox" data-mkwid="' + esc2(w.id) + '" ' + (on ? 'checked' : '') + '>' +
          '<b>' + esc2(w.name) + '</b><span class="mut">' + esc2(w.code || '') + '</span></label>';
      }).join('');
      h += '<button type="button" data-mkwhu="save" data-uid="' + esc2(uid) + '" class="btn am" style="margin-top:10px">حفظ</button></div>';
      el.innerHTML = h;
      document.body.appendChild(el);
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var open = t.closest('[data-mkwhu-open]');
      if (open) { ev.preventDefault(); ev.stopPropagation(); usersBox(open.getAttribute('data-mkwhu-open'), open.getAttribute('data-name')); return; }
      var act = t.closest('[data-mkwhu]');
      if (act) {
        ev.preventDefault(); ev.stopPropagation();
        var a = act.getAttribute('data-mkwhu');
        if (a === 'close') { var el = document.getElementById('mkwhu'); if (el) el.remove(); return; }
        if (a === 'save') {
          var uid = act.getAttribute('data-uid');
          var ids = [];
          document.querySelectorAll('#mkwhu [data-mkwid]').forEach(function (c) { if (c.checked) ids.push(c.getAttribute('data-mkwid')); });
          rawApi('/rest/v1/rpc/admin_set_user_warehouses', { method: 'POST', body: { p_uid: uid, p_whs: ids } })
            .then(function () {
              if (!WHU.map) WHU.map = {};
              WHU.map[uid] = ids;
              var el2 = document.getElementById('mkwhu'); if (el2) el2.remove();
              try { rawToast('اتحفظت مخازن المستخدم'); } catch (e) {}
              syncWh();
            })
            .catch(function (e) { try { rawToast(mkAr(e.message)); } catch (x) {} });
        }
      }
    }, true);

    function paintUsers() {
      var app = document.querySelector('.app');
      if (!app) return;
      var cards = app.querySelectorAll('[data-a="uedit"]');
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (c.querySelector('[data-mkwhu-open]')) continue;
        var uid = c.getAttribute('data-id');
        var nm = (c.querySelector('b') || {}).textContent || '';
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pill';
        b.style.cssText = 'background:#00695c;border:0;margin-top:6px';
        b.textContent = '🏬 مخازن المستخدم';
        b.setAttribute('data-mkwhu-open', uid);
        b.setAttribute('data-name', nm);
        c.appendChild(b);
      }
    }

    /* ------------------------------------------------------------------
       returns: no customer on the invoice -> refund in cash, never on account
    ------------------------------------------------------------------ */
    function mkRetNote(host, txt) {
      var n = document.getElementById('mkretnote53');
      if (!txt) { if (n && n.parentNode) n.parentNode.removeChild(n); return; }
      if (!n) {
        n = document.createElement('div');
        n.id = 'mkretnote53';
        n.style.cssText = 'font-size:12px;margin-top:6px;color:#7a4a00;background:#fff4e5;border-radius:9px;padding:8px 10px';
      }
      if (n.textContent !== txt) n.textContent = txt;
      if (n.parentNode !== host) host.appendChild(n);
    }
    function mkRetFix() {
      var sel = document.getElementById('retrefund53');
      var party = document.getElementById('retparty53');
      if (sel && party) {
        if (!sel.getAttribute('data-mk')) {
          sel.setAttribute('data-mk', '1');
          party.addEventListener('change', function () { mkRetFix(); });
        }
        var none = !party.value;
        var opt = sel.querySelector('option[value="credit"]');
        if (opt) opt.disabled = none;
        if (none) sel.value = 'cash';
        mkRetNote(sel.parentNode, none ? 'مفيش عميل على المرتجع، فالقيمة هترجع نقداً.' : '');
      }
      var rt = X.rt;
      if (rt && rt.sale) {
        var cid = rt.sale.customer_id || rt.sale.party_id;
        if (!cid) {
          var cash = document.querySelector('[data-a="xrf"][data-v="cash"]');
          var on = document.querySelector('[data-a="xrf"].on');
          if (cash && on && on.getAttribute('data-v') !== 'cash') { cash.click(); return; }
          if (cash) mkRetNote(cash.parentNode.parentNode || cash.parentNode, 'الفاتورة دي ملهاش عميل، فالقيمة هترجع نقداً.');
        }
      }
    }

    /* ------------------------------------------------------------------
       10) compact invoice header
    ------------------------------------------------------------------ */
    /* the "+" opens the new-customer fields first, then adds on the second tap */
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-a="xnc"]') : null;
      if (!b) return;
      var box = b.closest('.mkmeta .box') || b.parentElement;
      if (!box || box.classList.contains('mkaddopen')) return;
      ev.preventDefault(); ev.stopPropagation();
      box.classList.add('mkaddopen');
      var ncn = box.querySelector('#ncn');
      if (ncn) { try { ncn.focus(); } catch (e) {} }
    }, true);

    function findHintBar(win) {
      var best = null, bestDepth = 1e9;
      [].slice.call(win.querySelectorAll('div')).forEach(function (d) {
        if (d.querySelector('input,select,textarea')) return;
        var t = (d.innerText || '').trim();
        if (!/بيع سريع|شراء سريع/.test(t) || t.length < 60 || t.length > 500) return;
        var depth = d.querySelectorAll('*').length;
        if (depth < bestDepth) { bestDepth = depth; best = d; }
      });
      return best;
    }
    function layoutSale() {
      var win = document.querySelector('.mkwin');
      if (!win) return;
      var head = win.querySelector('.mkwinhead');
      if (!head) return;

      var bar = findHintBar(win);
      if (bar) { bar.style.display = 'none'; bar.classList.add('mkhint'); }
      if (bar && head.nextElementSibling !== bar) win.insertBefore(bar, head.nextSibling);

      var scan = win.querySelector('#pos_scan') || win.querySelector('input[id*="scan"]');
      var scanBox = scan ? (scan.closest('.box') || scan.parentElement) : null;
      var sels = win.querySelectorAll('select');
      var whSel = win.querySelector('#whinv98');
      if (!whSel) {
        whSel = [].slice.call(sels).filter(function (s2) {
          var bx = s2.closest ? s2.closest('.box') : null;
          return bx && /\u0627\u0644\u0645\u062e\u0632\u0646/.test(bx.textContent || '');
        })[0] || null;
      }
      var whBox = whSel ? (whSel.closest('.box') || whSel.parentElement) : null;
      var cq = win.querySelector('#cq') || win.querySelector('#b_sup');
      var cqBox = cq ? (cq.closest('.box') || cq.parentElement) : (sels[1] ? (sels[1].closest('.box') || sels[1].parentElement) : null);
      if (cqBox === whBox) cqBox = null;

      var meta = win.querySelector('.mkmeta');
      var skeleton = '<div class="mkcust"></div>' +
        '<div class="mkwh"></div>' +
        '<div class="mktot"><small>الإجمالي</small><b>0 ج</b></div>' +
        '<div class="mklv"></div>' +
        '<div class="mkdt"><span style="font-size:15px">📅</span><span class="mkdtv"></span><input type="datetime-local" id="mkdate"></div>' +
        '<div class="mkpay"></div>';
      if (!meta) {
        meta = document.createElement('div');
        meta.className = 'mkmeta';
        meta.innerHTML = skeleton;
      } else if (!meta.querySelector('.mktot') || meta.querySelector('.mkside')) {
        meta.innerHTML = skeleton;
      }
      if (meta.parentNode !== win) {
        var anchor = bar && bar.parentNode === win ? bar.nextSibling : head.nextSibling;
        win.insertBefore(meta, anchor);
      }
      var c1 = meta.querySelector('.mkcust'), lv = meta.querySelector('.mklv'),
          tot = meta.querySelector('.mktot'), wcell = meta.querySelector('.mkwh'), dcell = meta.querySelector('.mkdt');

      if (lv && !lv.querySelector('[data-a="xlvl"]')) {
        var optsRow = cqBox ? cqBox.querySelector('.opts') : null;
        if (optsRow) lv.appendChild(optsRow);
        else {
          [].slice.call(cqBox ? cqBox.querySelectorAll('[data-a="xlvl"]') : []).forEach(function (b) { lv.appendChild(b); });
        }
      }
      if (cqBox && cqBox.parentElement !== c1) c1.appendChild(cqBox);
      /* purchases: a "+" to add a supplier without leaving the invoice */
      if (cqBox && /مشتريات/.test((head.textContent || '')) && !c1.querySelector('[data-mksup-open]')) {
        var plus = document.createElement('button');
        plus.type = 'button';
        plus.className = 'pill';
        plus.style.cssText = 'margin-top:6px;background:#0f766e;border:0;color:#fff;width:auto;padding:6px 12px';
        plus.textContent = '+ مورد جديد';
        plus.setAttribute('data-mksup-open', '1');
        c1.appendChild(plus);
      }
      if (whBox && wcell && whBox.parentElement !== wcell) wcell.appendChild(whBox);
      if (!whBox && wcell) wcell.style.display = 'none';
      else if (whBox && wcell && wcell.style.display === 'none') wcell.style.display = '';

      var di = dcell ? dcell.querySelector('input') : null;
      if (di) {
        if (!di.value) di.value = (X.nv && X.nv.date) || window.__MKDATE();
        var dv = dcell.querySelector('.mkdtv');
        var showDate = function () {
          if (!dv) return;
          var v = di.value || '';
          if (!v) { dv.textContent = 'اختار التاريخ والوقت'; return; }
          var parts = v.split('T');
          var ds = (parts[0] || '').split('-');
          var ar = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
          var mi = Number(ds[1] || 1) - 1;
          dv.textContent = (ds[2] || '') + ' ' + (ar[mi] || '') + ' ' + (ds[0] || '') + (parts[1] ? ' • ' + parts[1].slice(0, 5) : '');
        };
        if (!di.value) di.value = (X.nv && X.nv.date ? X.nv.date + 'T09:00' : (function(){try{var q=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).formatToParts(new Date()),o={};q.forEach(function(x){o[x.type]=x.value});return o.year+'-'+o.month+'-'+o.day+'T'+o.hour+':'+o.minute}catch(e){return new Date().toISOString().slice(0,16)}})());
        showDate();
        if (!di.getAttribute('data-mkwired')) {
          di.setAttribute('data-mkwired', '1');
          di.addEventListener('change', function () {
            try { if (X.nv) X.nv.date = (di.value || '').slice(0, 10); } catch (e) {}
            showDate();
          });
        }
      }

      var payCell = meta.querySelector('.mkpay');
      if (payCell && !payCell.querySelector('[data-a="xpay"],[data-a="xbpay"]')) {
        [].slice.call(win.querySelectorAll('[data-a="xpay"],[data-a="xbpay"]')).forEach(function (b) { payCell.appendChild(b); });
      }

      /* save buttons move up under the head */
      var SBHTML = '<button type="button" class="btn am" data-mksave="print">حفظ وطباعة<span class="mkkey">F5</span></button>' +
        '<button type="button" class="btn" data-mksave="save">حفظ<span class="mkkey">F4</span></button>' +
        '<button type="button" class="btn ghost" data-mksave="new">جديدة</button>' +
        '<button type="button" class="btn ghost" data-mksearch="1">استعلام<span class="mkkey">F1</span></button>';
      var sb = win.querySelector('.mksavebar');
      if (sb && !sb.querySelector('[data-mksearch]')) { sb.innerHTML = SBHTML; }
      if (!sb) {
        sb = document.createElement('div');
        sb.className = 'mksavebar';
        sb.innerHTML = SBHTML;
      }
      if (bar && bar.parentNode === win && bar.nextElementSibling !== sb) win.insertBefore(sb, bar.nextSibling);
      else if (!bar && head.nextElementSibling !== sb) win.insertBefore(sb, head.nextSibling);

      if (scanBox) {
        scanBox.classList.add('mkentry', 'mkopen');
        if (scanBox.__mkph !== 1) {
          scanBox.__mkph = 1;
          var si = scanBox.querySelector('input');
          if (si) { si.setAttribute('autocomplete', 'off'); }
        }
      }
      if (scanBox && scanBox.parentNode === win && meta.nextElementSibling !== scanBox) win.insertBefore(scanBox, meta.nextSibling);

      /* thin table header above the item rows, inside a scrolling list */
      try {
        [].slice.call(win.querySelectorAll('.mktblhead')).forEach(function (h) {
          if (h.parentNode && !(h.parentNode.classList && h.parentNode.classList.contains('mkitems'))) h.parentNode.removeChild(h);
        });
        var lines = [].slice.call(win.querySelectorAll('.box')).filter(function (b) { return b.querySelector('[data-a=xrm]'); });
        var wrap = win.querySelector('.mkitems');
        if (lines.length) {
          if (!wrap) { wrap = document.createElement('div'); wrap.className = 'mkitems'; }
          if (wrap.parentNode !== win) lines[0].parentNode.insertBefore(wrap, lines[0]);
          var hd = wrap.querySelector('.mktblhead');
          if (!hd) {
            hd = document.createElement('div');
            hd.className = 'mktblhead';
            hd.innerHTML = '<span>الصنف</span><span>الوحدة</span><span>الإجمالي</span><span>الكمية</span><span>السعر</span>';
          }
          if (wrap.firstChild !== hd) wrap.insertBefore(hd, wrap.firstChild);
          lines.forEach(function (l) { if (l.parentNode !== wrap) wrap.appendChild(l); });
          try { if (window.__MKA29) window.__MKA29(wrap, lines); } catch (e) {}
        } else if (wrap && wrap.parentNode === win) {
          wrap.parentNode.removeChild(wrap);
        }
      } catch (e) {}


      /* discount / note box collapses behind a small toggle */
      try {
        var moreBox = [].slice.call(win.querySelectorAll('.box')).filter(function (b) {
          return !b.closest('.mkmeta') && (b.querySelector('input[data-ch$=":disc"]') || /خصم على الفاتورة/.test(b.textContent || ''));
        })[0];
        if (moreBox && !moreBox.classList.contains('mkmore')) {
          moreBox.classList.add('mkmore');
          var mb = document.createElement('button');
          mb.type = 'button';
          mb.className = 'mkmorebtn mkscanbtn';
          mb.textContent = '+ خصم / ملاحظة';
          moreBox.parentNode.insertBefore(mb, moreBox);
        }
      } catch (e) {}

      var foot = win.querySelector('.mkwinfoot');
      if (foot && !foot.querySelector('.mkfootsave')) {
        var fb = document.createElement('button');
        fb.type = 'button';
        fb.className = 'btn am mkfootsave';
        fb.textContent = 'حفظ وطباعة';
        fb.setAttribute('data-mksave', 'print');
        foot.appendChild(fb);
      }

      try {
        var bk2 = win.querySelector('[data-a="xsaveb"],[data-mkbuy]') ? (X.nb || {}) : (X.nv || {});
        var c3 = bk2.items ? bk2.items.length : 0, t3 = 0;
        (bk2.items || []).forEach(function (l) { t3 += Number(l.q || 0) * Number(l.price || 0); });
        if (bk2.disc) t3 = Math.max(0, t3 - Number(bk2.disc || 0));
        var tw = win.querySelector('.mkwtot');
        if (tw) {
          var tb = tw.querySelector('b'); if (tb) tb.textContent = num2(t3) + ' ج';
          var ts = tw.querySelectorAll('small'); if (ts.length > 1) ts[ts.length - 1].textContent = c3 + ' صنف';
        }
      } catch (e) {}

      var ft = win.querySelector('.mkwtot b'), mt = tot ? tot.querySelector('b') : null;
      if (ft && mt && mt.textContent !== ft.textContent) mt.textContent = ft.textContent;
    }

    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mksave]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      var m = b.getAttribute('data-mksave');
      var pg2 = document.querySelector('.mkwin');
      var isBuySave = !!(pg2 && pg2.querySelector('[data-a="xsaveb"],[data-mkbuy]'));
      try {
        if (!isBuySave) { A.xsave({ a: 'xsave', m: m }); return; }
        /* المشتريات: A.xsaveb مبياخدش باراميتر طباعة. لو الشراء السريع شغال
           بنستخدم زراره هو اللي بيطبع فعلاً. */
        var quick = !!(ST.tab === 'buy' && X.bsub === 'new' && X.nb && !X.nb.eid);
        if (m === 'print' && quick && typeof A.bpprintsave62 === 'function') { A.bpprintsave62(); return; }
        var before = {};
        (X.buys || []).forEach(function (x) { before[x.id] = 1; });
        var draft = X.nb ? JSON.parse(JSON.stringify(X.nb)) : null;
        var p2 = (typeof A.xsaveb === 'function') ? A.xsaveb({ a: 'xsaveb', m: m }) : null;
        if (m === 'print' && p2 && typeof p2.then === 'function') {
          p2.then(function () {
            if (ST.err) return;
            var nw = (X.buys || []).filter(function (x) { return !before[x.id]; })[0];
            if (!nw) { try { rawToast.call(window, 'الفاتورة اتحفظت. لو الطباعة مظهرتش اطبعها من قائمة المشتريات.'); } catch (x) {} return; }
            var doc = Object.assign({}, nw, { t: 'b', items: (nw.items && nw.items.length) ? nw.items : ((draft && draft.items) || []) });
            try { A.xprint({ k: 'b' }, doc); } catch (x) {}
          }, function () {});
        }
      } catch (e) {}
    }, true);

    /* ------------------------------------------------------------------
       any ST.err must be visible: red bar under the save buttons + toast
    ------------------------------------------------------------------ */
    (function () {
      var lastErr = '';
      function paintErr() {
        var e = '';
        try { e = String(ST.err || ''); } catch (x) { e = ''; }
        var win = document.querySelector('.mkwin');
        var old = document.getElementById('mkerrbar');
        if (!e) {
          lastErr = '';
          if (old && old.parentNode) old.parentNode.removeChild(old);
          return;
        }
        if (e !== lastErr) {
          lastErr = e;
          try { rawToast.call(window, e); } catch (x) {}
        }
        if (!win) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
        var bar = old;
        if (!bar) { bar = document.createElement('div'); bar.id = 'mkerrbar'; bar.className = 'mkerrbar'; }
        if (bar.textContent !== e) bar.textContent = e;
        var anchor = win.querySelector('.mksavebar') || win.querySelector('.mkwinhead');
        if (anchor && anchor.parentNode && bar.previousElementSibling !== anchor) {
          anchor.parentNode.insertBefore(bar, anchor.nextSibling);
        }
      }
      setInterval(paintErr, 350);
      setTimeout(paintErr, 900);
    })();

    /* reload refused because an invoice is open: say it once, not every time */
    (function () {
      var base = window.mkSafeReload80;
      if (typeof base !== 'function') return;
      var warnedAt = 0;
      window.mkSafeReload80 = function () {
        var hasDraft = false;
        try { hasDraft = !!(X.nv && X.nv.items && X.nv.items.length); } catch (e) {}
        if (hasDraft) {
          if (Date.now() - warnedAt < 300000) return;
          warnedAt = Date.now();
          try { rawToast('فيه فاتورة مفتوحة. التحديث مستني لحد ما تحفظ أو تقفلها — شغلك مش هيضيع.'); } catch (e) {}
          return;
        }
        return base.apply(window, arguments);
      };
    })();

    /* ---- quick add supplier inside the purchase invoice ---- */
    function supBox() {
      var old = document.getElementById('mksup');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var el = document.createElement('div');
      el.id = 'mksup';
      el.style.cssText = 'position:fixed;inset:0;z-index:947;background:rgba(11,16,32,.5);display:flex;align-items:center;justify-content:center;padding:14px';
      el.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:420px;width:100%;padding:16px">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="flex:1">مورد جديد</b>' +
        '<button type="button" data-mksup="close" style="border:0;background:#eef0fa;border-radius:10px;padding:6px 10px">إغلاق</button></div>' +
        '<label class="lbl" style="margin-top:10px">اسم المورد</label><input id="mksupname" placeholder="اسم المورد">' +
        '<label class="lbl">الموبايل</label><input id="mksupphone" inputmode="tel" placeholder="01xxxxxxxxx">' +
        '<div id="mksupmsg" class="err" style="display:none"></div>' +
        '<button type="button" data-mksup="save" class="btn am" style="margin-top:10px">حفظ</button></div>';
      document.body.appendChild(el);
      var i = document.getElementById('mksupname');
      if (i) { try { i.focus(); } catch (e) {} }
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var op = t.closest('[data-mksup-open]');
      if (op) { ev.preventDefault(); ev.stopPropagation(); supBox(); return; }
      var act = t.closest('[data-mksup]');
      if (!act) return;
      ev.preventDefault(); ev.stopPropagation();
      var a = act.getAttribute('data-mksup');
      if (a === 'close') { var d0 = document.getElementById('mksup'); if (d0 && d0.parentNode) d0.parentNode.removeChild(d0); return; }
      if (a === 'save') {
        var nm = (document.getElementById('mksupname') || {}).value || '';
        var ph = (document.getElementById('mksupphone') || {}).value || '';
        var msg = document.getElementById('mksupmsg');
        if (!nm.trim()) { if (msg) { msg.textContent = 'اكتب اسم المورد'; msg.style.display = 'block'; } return; }
        act.disabled = true;
        api('/rest/v1/suppliers', { method: 'POST', headers: { Prefer: 'return=representation' }, body: { name: nm.trim(), phone: ph.trim() } })
          .then(function (r) {
            act.disabled = false;
            var row = (r && r[0]) || null;
            try { rawToast('اتضاف المورد'); } catch (e) {}
            var d1 = document.getElementById('mksup'); if (d1 && d1.parentNode) d1.parentNode.removeChild(d1);
            try { if (row && Array.isArray(ST.sups)) ST.sups.push(row); } catch (e) {}
            if (typeof MK.loadAll === 'function') MK.loadAll().then(function () { safeRender(); }).catch(function () { safeRender(); });
            else safeRender();
          })
          .catch(function (e) {
            act.disabled = false;
            var m = String((e && e.message) || e);
            if (/duplicate/i.test(m)) m = 'المورد ده موجود بالفعل';
            else m = mkAr(m);
            if (msg) { msg.textContent = m; msg.style.display = 'block'; } else { try { rawToast(m); } catch (x) {} }
          });
      }
    }, true);

    /* ---- selling permissions ---- */
    var FL = { map: null, loaded: false, busy: 0 };
    function flagsLoad() {
      if (FL.busy) return;
      FL.busy = 1;
      api('/rest/v1/profiles?select=id,allow_credit,price_mode').then(function (rows) {
        var m = {};
        (rows || []).forEach(function (r) { m[String(r.id)] = r; });
        FL.map = m; FL.loaded = true; FL.busy = 0;
        flagsRepaint();
      }).catch(function () { FL.map = {}; FL.loaded = true; FL.busy = 0; FL.missing = true; flagsRepaint(); });
    }
    function flagsRepaint() {
      try { [].slice.call(document.querySelectorAll('[data-mkuf-open]')).forEach(function (b) { if (b.parentNode) b.parentNode.removeChild(b); }); } catch (e) {}
      safeRender();
    }
    function flagsOf(uid) {
      var d = { allow_credit: true, price_mode: 'both' };
      var r = FL.map ? FL.map[String(uid)] : null;
      if (!r) {
        var u = ((window.ST && ST.users) || []).filter(function (x) { return String(x.id) === String(uid); })[0];
        if (u && (u.allow_credit !== undefined || u.price_mode !== undefined)) r = u;
      }
      if (!r) return d;
      var ac = r.allow_credit;
      var credit = !(ac === false || ac === 'false' || ac === 0 || ac === '0');
      return { allow_credit: credit, price_mode: r.price_mode || 'both' };
    }
    function myFlags() {
      var uid = (ST.prof && ST.prof.id) || (ST.sess && ST.sess.user && ST.sess.user.id) || '';
      var f = flagsOf(uid);
      /* admins and managers always keep cash + credit */
      var r = String((ST.role || (ST.prof && ST.prof.role) || '')).toLowerCase();
      if (r === 'admin' || r === 'manager') f.allow_credit = true;
      return f;
    }
    function applyFlags() {
      var win = document.querySelector('.mkwin');
      if (!win) return;
      if (!FL.loaded) flagsLoad();
      var f = myFlags();
      [].slice.call(win.querySelectorAll('[data-a="xpay"]')).forEach(function (b) {
        var isCredit = b.getAttribute('data-v') === 'credit';
        b.style.display = (isCredit && !f.allow_credit) ? 'none' : '';
      });
      if (!f.allow_credit && FL.loaded && X.nv && X.nv.pay === 'credit' && win.querySelector('[data-a="xpay"][data-v="cash"]')) {
        X.nv.pay = 'cash'; safeRender();
      }
      var lv = win.querySelector('.mklv');
      if (!lv) return;
      [].slice.call(lv.querySelectorAll('[data-a="xlvl"]')).forEach(function (b) {
        var t = (b.textContent || '');
        var isW = /جملة/.test(t), isR = /قطاعي/.test(t);
        var show = f.price_mode === 'both' || (f.price_mode === 'wholesale' && isW) || (f.price_mode === 'retail' && isR);
        b.style.display = show ? '' : 'none';
      });
    }

    function paintUserFlags() {
      var btns = document.querySelectorAll('[data-mkwhu-open]');
      if (!btns.length) return;
      if (!FL.loaded) { flagsLoad(); return; }   /* no default values before the real ones arrive */
      [].slice.call(btns).forEach(function (wb) {
        var host = wb.parentElement;
        if (!host || host.querySelector('[data-mkuf-open]')) return;
        var uid = wb.getAttribute('data-mkwhu-open');
        try{var _u0=(ST.reps||[]).filter(function(x){return String(x.id)===String(uid)})[0];if(_u0&&String(_u0.role||'').toLowerCase()==='rep')return}catch(e){}
        var f = flagsOf(uid);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'pill';
        b.style.cssText = 'margin:4px 4px 0 0;background:#1e2380;border:0;color:#fff';
        b.textContent = '⚙️ ' + (f.allow_credit ? 'أجل مسموح' : 'كاش فقط') + ' • ' +
          (f.price_mode === 'both' ? 'جملة وقطاعي' : f.price_mode === 'wholesale' ? 'جملة بس' : 'قطاعي بس');
        b.setAttribute('data-mkuf-open', uid);
        b.setAttribute('data-mkuf-name', wb.getAttribute('data-name') || '');
        host.insertBefore(b, wb.nextSibling);
      });
    }
    function userFlagsBox(uid, name) {
      var old = document.getElementById('mkuf');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var f = flagsOf(uid);
      var el = document.createElement('div');
      el.id = 'mkuf';
      el.style.cssText = 'position:fixed;inset:0;z-index:946;background:rgba(11,16,32,.5);display:flex;align-items:center;justify-content:center;padding:14px';
      el.innerHTML = '<div style="background:#fff;border-radius:18px;max-width:440px;width:100%;padding:16px">' +
        '<div style="display:flex;align-items:center;gap:8px"><b style="flex:1">صلاحيات البيع: ' + esc2(name || '') + '</b>' +
        '<button type="button" data-mkuf="close" style="border:0;background:#eef0fa;border-radius:10px;padding:6px 10px">إغلاق</button></div>' +
        '<label class="lbl" style="margin-top:10px"><input type="checkbox" id="mkufcredit" style="width:auto" ' + (f.allow_credit ? 'checked' : '') + '> يبيع بالأجل (كاش وآجل)</label>' +
        '<label class="lbl">أسعار البيع</label>' +
        '<select id="mkufmode">' +
        '<option value="both"' + (f.price_mode === 'both' ? ' selected' : '') + '>جملة وقطاعي</option>' +
        '<option value="wholesale"' + (f.price_mode === 'wholesale' ? ' selected' : '') + '>جملة بس</option>' +
        '<option value="retail"' + (f.price_mode === 'retail' ? ' selected' : '') + '>قطاعي بس</option>' +
        '</select>' +
        (FL.missing ? '<div class="err" style="background:#fff4e5;color:#7a4a00">أعمدة allow_credit / price_mode لسه ما اتعملوش في profiles.</div>' : '') +
        '<div id="mkufmsg" class="err" style="display:none"></div>' +
        '<button type="button" data-mkuf="save" data-uid="' + esc2(uid) + '" class="btn am" style="margin-top:10px">حفظ</button></div>';
      document.body.appendChild(el);
    }
    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var open = t.closest('[data-mkuf-open]');
      if (open) { ev.preventDefault(); ev.stopPropagation(); userFlagsBox(open.getAttribute('data-mkuf-open'), open.getAttribute('data-mkuf-name')); return; }
      var act = t.closest('[data-mkuf]');
      if (!act) return;
      ev.preventDefault(); ev.stopPropagation();
      var a = act.getAttribute('data-mkuf');
      if (a === 'close') { var d0 = document.getElementById('mkuf'); if (d0 && d0.parentNode) d0.parentNode.removeChild(d0); return; }
      if (a === 'save') {
        var uid = act.getAttribute('data-uid');
        var cb = document.getElementById('mkufcredit'), md = document.getElementById('mkufmode'), msg = document.getElementById('mkufmsg');
        act.disabled = true;
        api('/rest/v1/rpc/admin_set_user_flags', { method: 'POST', body: { p_uid: uid, p_allow_credit: !!(cb && cb.checked), p_price_mode: md ? md.value : 'both' } })
          .then(function () {
            act.disabled = false;
            if (FL.map) FL.map[String(uid)] = { allow_credit: !!(cb && cb.checked), price_mode: md ? md.value : 'both' };
            try { rawToast('اتحفظت صلاحيات البيع'); } catch (e) {}
            var d1 = document.getElementById('mkuf'); if (d1 && d1.parentNode) d1.parentNode.removeChild(d1);
            safeRender();
          })
          .catch(function (e) {
            act.disabled = false;
            var m = String((e && e.message) || e);
            if (/PGRST202|Could not find the function|schema cache/i.test(m)) m = 'دالة admin_set_user_flags لسه ما اتركبتش في القاعدة';
            else if (/allow_credit|price_mode/i.test(m)) m = 'أعمدة allow_credit / price_mode لسه ما اتعملوش في profiles';
            else m = mkAr(m);
            if (msg) { msg.textContent = m; msg.style.display = 'block'; } else { try { rawToast(m); } catch (x) {} }
          });
      }
    }, true);

    /* ---- three Enters: pick item -> unit -> quantity -> line ---- */
    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Enter' || ev.altKey || ev.ctrlKey || ev.shiftKey) return;
      var t = ev.target;
      if (!t || !t.id) return;
      if (t.id === 'pos_scan') {
        var tries = 0;
        var tick = function () {
          tries++;
          var u = document.getElementById('pos_unit');
          var chips = u ? u.querySelectorAll('[data-mkunit]') : [];
          var q = document.getElementById('pos_qty');
          if (chips.length > 1) { try { u.setAttribute('tabindex', '0'); u.focus(); } catch (e) {} return; }
          if (chips.length === 1) { if (q) { try { q.focus(); q.select(); } catch (e) {} } return; }
          if (tries < 12) { setTimeout(tick, 100); return; }
          if (q) { try { q.focus(); q.select(); } catch (e) {} }
        };
        setTimeout(tick, 120);
        return;
      }
      if (t.id === 'pos_unit') {
        ev.preventDefault();
        try {
          var u2 = document.getElementById('pos_unit');
          var on = u2 ? (u2.querySelector('[data-mkunit].on') || u2.querySelector('[data-mkunit]')) : null;
          if (on) on.click();
        } catch (e) {}
        var q2 = document.getElementById('pos_qty');
        if (q2) { try { q2.focus(); q2.select(); } catch (e) {} }
        return;
      }
      if (t.id === 'pos_qty') {
        setTimeout(function () {
          var s2 = document.getElementById('pos_scan');
          if (s2) { try { s2.value = ''; s2.focus(); } catch (e) {} }
        }, 320);
        return;
      }
    }, true);

    /* ------------------------------------------------------------------
       after-render hooks
    ------------------------------------------------------------------ */
    /* ---- warehouse list per user in the invoice screen ---- */
    window.whSel95 = function () {
      var l = allowed();
      if (!l.length) return '';
      var cur = validWh() || '', o = '';
      for (var i = 0; i < l.length; i++) {
        o += '<option value="' + esc2(l[i].id) + '"' + (l[i].id === cur ? ' selected' : '') + '>' + esc2(l[i].name || '') + '</option>';
      }
      var one = l.length === 1;
      return '<div class="box" style="padding:10px;display:flex;gap:8px;align-items:center">' +
        '<span class="mut" style="font-size:13px;white-space:nowrap">المخزن</span>' +
        '<select id="whinv98" ' + (one ? 'disabled ' : '') + 'style="margin:0;flex:1;min-width:0;min-height:42px" onchange="try{window.whPick95(this.value)}catch(e){}">' + o + '</select></div>';
    };

    /* ---- warehouse transfer: a real item in the side menu under المخزون ---- */
    function paintTransferTab() {
      [].slice.call(document.querySelectorAll('.dov [data-a="xgo"][data-v="whadm"]')).forEach(function (b) {
        var nx = b.nextElementSibling;
        if (nx && nx.getAttribute && nx.getAttribute('data-mktr')) return;
        var t = document.createElement('button');
        t.type = 'button'; t.className = b.className.replace(/\bon\b/, '').trim();
        t.setAttribute('data-mktr', '1');
        t.textContent = 'تحويل بين المخازن';
        b.parentNode.insertBefore(t, b.nextSibling);
      });
    }
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-mktr]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      try {
        if (!window.matchMedia('(min-width:1024px)').matches && X.menu) { X.menu = false; safeRender(); }
        if(window.__TRO)window.__TRO();else if(window.__WHT&&typeof window.__WHT.open==='function')window.__WHT.open();
      } catch (e) {}
    }, true);

    /* staff menu: transfer between warehouses opens the transfer window */
    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-key="stock.adjust#tr"]') : null;
      if (!b) return;
      ev.preventDefault(); ev.stopPropagation();
      try { X.menu = false; safeRender(); if(window.__TRO)window.__TRO();else if(window.__WHT&&typeof window.__WHT.open==='function')window.__WHT.open(); } catch (e) {}
    }, true);

    /* ---- list counter: say how many are not cancelled ---- */
    function fixListCount() {
      var isB = ST.tab === 'buy' && X.bsub === 'list';
      if (!isB && (ST.tab !== 'sale' || X.sub !== 'list')) return;
      var divs = document.querySelectorAll('.page div');
      for (var i = 0; i < divs.length; i++) {
        var d = divs[i];
        if (d.children.length) continue;
        var m = /^(\d+)\s*فاتورة مطابقة/.exec((d.textContent || '').trim());
        if (!m) continue;
        var N = Number(m[1]), all = (isB ? X.buys : X.sales) || [];
        if (all.length === N) {
          var ok = all.filter(function (x) { return !x.cancelled; }).length;
          d.textContent = ok + ' فاتورة غير ملغية، القائمة أسفل على صفحات';
        }
        break;
      }
    }

    /*MKPHONE-START*/
    var MK_PHONE_CSS = ''
      + 'html.ovx-phone .mkwin{overflow-x:hidden !important}'
      + 'html.ovx-phone .mkwin>*{max-width:100% !important;box-sizing:border-box !important}'
      + 'html.ovx-phone .mkwin .mksavebar>*{flex:1 1 0 !important;min-width:0 !important;height:34px !important;font-size:11px !important;padding:0 4px !important;white-space:nowrap !important}'
      + 'html.ovx-phone .mkwin .mkcust{display:flex !important;gap:6px !important;align-items:center !important;width:100% !important}'
      + 'html.ovx-phone .mkwin .mkcust>.box{flex:1 1 auto !important;min-width:0 !important;display:block !important;border:0 !important;background:transparent !important;padding:0 !important;margin:0 !important}'
      + 'html.ovx-phone .mkwin .mkcust [data-mksearch]{flex:0 0 70px !important;width:70px !important;height:34px !important;padding:0 2px !important;font-size:11px !important;margin:0 !important}'
      + 'html.ovx-phone .mkwin .mkcust .mkncbtn{flex:0 0 28px !important;width:28px !important;height:34px !important;padding:0 !important;margin:0 !important}'
      + 'html.ovx-phone .mkwin .mkcust input#cq{width:100% !important;height:34px !important;box-sizing:border-box !important;font-size:12.5px !important}'
      + 'html.ovx-phone .mkwin .mkp1,html.ovx-phone .mkwin .mkp2,html.ovx-phone .mkwin .mkp3{display:flex !important;gap:6px !important;align-items:center !important;width:100% !important}'
      + 'html.ovx-phone .mkwin .mkp1>*{flex:1 1 auto !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin .mkp2>*,html.ovx-phone .mkwin .mkp3>*{flex:1 1 0 !important;min-width:0 !important;white-space:nowrap !important;overflow:hidden !important}'
      + 'html.ovx-phone .mkwin .mkp2 select,html.ovx-phone .mkwin .mkp2 button,html.ovx-phone .mkwin .mkp2 input{font-size:10.5px !important;white-space:nowrap !important;min-width:0 !important;width:100% !important}'
      + 'html.ovx-phone .mkwin .mkp3 button,html.ovx-phone .mkwin .mkp3 .pill{font-size:10px !important;padding:0 1px !important;white-space:nowrap !important;overflow:hidden !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin .mkp2>*,html.ovx-phone .mkwin .mkp3>*{flex:1 1 0 !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin .mkp2 select,html.ovx-phone .mkwin .mkp2 input,html.ovx-phone .mkwin .mkp3 select,html.ovx-phone .mkwin .mkp3 button{height:34px !important;width:100% !important;font-size:12px !important;box-sizing:border-box !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin .mktot{position:static !important;inset:auto !important;left:auto !important;right:auto !important;top:auto !important;bottom:auto !important;transform:none !important;box-shadow:none !important;margin:0 !important;height:34px !important;width:auto !important;display:flex !important;align-items:center !important;justify-content:center !important;border:1px solid #1e2380 !important;border-radius:10px !important;background:#fff !important;color:#0a0c26 !important;font-size:12px !important;font-weight:800 !important;padding:0 4px !important;overflow:hidden !important}'
      + 'html.ovx-phone .mkwin .mktot *{color:#0a0c26 !important;background:transparent !important;font-size:12px !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr)) !important;gap:6px !important;padding:8px !important;height:auto !important;max-height:none !important;align-items:center !important;background:#fff !important;border:1px solid #e3e6f5 !important;border-radius:14px !important;margin:0 0 8px !important;width:100% !important;max-width:100% !important;box-sizing:border-box !important;flex-wrap:nowrap !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>*{grid-area:auto !important;flex:none !important;min-width:0 !important;margin:0 !important;box-sizing:border-box !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(1){grid-column:1/4 !important;grid-row:1 !important;white-space:normal !important;overflow:visible !important;text-overflow:clip !important;font-size:13px !important;line-height:1.45 !important;font-weight:800 !important;text-align:right !important;height:auto !important;max-height:none !important;display:block !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(2){grid-column:1 !important;grid-row:2 !important;display:block !important;width:100% !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(2)>*{display:flex !important;width:100% !important;min-width:0 !important;box-sizing:border-box !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(3){grid-column:2 !important;grid-row:2 !important;height:32px !important;padding:0 2px !important;border:1px solid #d3d6ea !important;border-radius:10px !important;text-align:center !important;font-weight:700 !important;font-size:12px !important;background:#fff !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(4){grid-column:3 !important;grid-row:2 !important;height:32px !important;padding:0 2px !important;border:1px solid #d3d6ea !important;border-radius:10px !important;text-align:center !important;font-weight:700 !important;font-size:12px !important;background:#fff !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(5){grid-column:4 !important;grid-row:2 !important;height:32px !important;padding:0 2px !important;border:1px solid #1e2380 !important;border-radius:10px !important;display:flex !important;align-items:center !important;justify-content:center !important;font-size:11.5px !important;font-weight:800 !important;color:#0a0c26 !important;background:#fff !important;white-space:nowrap !important;overflow:hidden !important}'
      + 'html.ovx-phone .mkwin [data-exp-line]>:nth-child(6){grid-column:4 !important;grid-row:1 !important;justify-self:end !important;align-self:start !important;height:22px !important;min-height:0 !important;padding:1px 6px !important;font-size:9px !important;line-height:1.1 !important;border-radius:6px !important;width:auto !important;min-width:0 !important}'
      + 'html.ovx-phone .mkwin [data-exp-line] .exnm{white-space:normal !important;overflow:visible !important;text-overflow:clip !important}'
      + 'html.ovx-phone .mkwin [data-exp-line] .seg{display:flex !important;width:100% !important;gap:2px !important;padding:2px !important;height:32px !important;align-items:center !important;border-radius:10px !important;background:#e1e3f2 !important;overflow:hidden !important;justify-content:center !important}'
      + 'html.ovx-phone .mkwin [data-exp-line] .seg>*{flex:1 1 0 !important;min-width:0 !important;padding:3px 1px !important;font-size:9.5px !important;line-height:1.15 !important;border:0 !important;border-radius:7px !important;background:transparent !important;white-space:nowrap !important;overflow:hidden !important;text-align:center !important}'
      + 'html.ovx-phone .mkwin [data-exp-line] .seg>.on{background:#0a0c26 !important;color:#fff !important}'
      + 'html.ovx-phone .mkwin [data-exp-line] input{height:30px !important;padding:0 2px !important;font-size:12px !important;border:0 !important;background:transparent !important;width:100% !important;text-align:center !important;font-weight:700 !important}';
    function mkPhoneStyle() {
      try {
        if (document.getElementById('mkphonestyle')) return;
        var st = document.createElement('style');
        st.id = 'mkphonestyle';
        st.textContent = MK_PHONE_CSS;
        (document.head || document.documentElement).appendChild(st);
      } catch (e) {}
    }
    function mkPhoneRow(b) {
      try {
        if (!document.documentElement.classList.contains('ovx-phone')) return;
        var win = document.querySelector('.mkwin.mkphoneframe');
        if (!win) return;
        mkPhoneStyle();
        if (b.removeAttribute) b.removeAttribute('style');
        var i, k = b.children, gi, gc;
        for (i = 0; i < k.length; i++) {
          if (k[i].removeAttribute) k[i].removeAttribute('style');
          gc = k[i].children || [];
          for (gi = 0; gi < gc.length; gi++) { if (gc[gi].removeAttribute) gc[gi].removeAttribute('style'); }
        }
        var u2 = k[1];
        if (u2 && u2.style) {
          u2.style.setProperty('width', '100%', 'important');
          u2.style.setProperty('display', 'block', 'important');
          var sg = u2.firstElementChild;
          if (sg && sg.style) {
            sg.style.setProperty('width', '100%', 'important');
            sg.style.setProperty('display', 'flex', 'important');
            sg.style.setProperty('min-width', '0', 'important');
          }
        }
        var list = win.querySelector('.mkphonelist');
        if (!list) {
          list = document.createElement('div');
          list.className = 'mkphonelist';
          var en = win.querySelector('.mkentry'), ft = win.querySelector('.mkwinfoot');
          if (en && en.parentNode === win) { win.insertBefore(list, en.nextSibling); }
          else if (ft && ft.parentNode === win) { win.insertBefore(list, ft); }
          else { win.appendChild(list); }
        }
        list.style.setProperty('display', 'flex', 'important');
        list.style.setProperty('flex-direction', 'column', 'important');
        list.style.setProperty('width', '100%', 'important');
        if (b.parentNode !== list) list.appendChild(b);
        b.classList.add('mkline');
        var S2 = function (el, p, v) { try { el.style.setProperty(p, v, 'important'); } catch (e) {} };
        S2(b, 'display', 'grid');
        S2(b, 'grid-template-columns', 'repeat(4,minmax(0,1fr))');
        S2(b, 'gap', '6px'); S2(b, 'padding', '8px'); S2(b, 'align-items', 'center');
        S2(b, 'border', '1px solid #e3e6f5'); S2(b, 'border-radius', '14px'); S2(b, 'background', '#fff');
        S2(b, 'margin', '0 0 8px'); S2(b, 'width', '100%'); S2(b, 'max-width', '100%');
        S2(b, 'box-sizing', 'border-box'); S2(b, 'height', 'auto'); S2(b, 'max-height', 'none');
        var c1 = k[0], c2 = k[1], c3 = k[2], c4 = k[3], c5 = k[4], c6 = k[5];
        if (c1) { S2(c1, 'grid-column', '1/4'); S2(c1, 'grid-row', '1'); S2(c1, 'display', 'block');
          S2(c1, 'white-space', 'normal'); S2(c1, 'overflow', 'visible'); S2(c1, 'font-size', '13px');
          S2(c1, 'line-height', '1.45'); S2(c1, 'font-weight', '800'); S2(c1, 'text-align', 'right'); S2(c1, 'height', 'auto'); }
        if (c2) { S2(c2, 'grid-column', '1'); S2(c2, 'grid-row', '2'); S2(c2, 'display', 'block'); S2(c2, 'width', '100%'); }
        if (c3) { S2(c3, 'grid-column', '2'); S2(c3, 'grid-row', '2'); S2(c3, 'height', '32px'); S2(c3, 'border', '1px solid #d3d6ea');
          S2(c3, 'border-radius', '10px'); S2(c3, 'text-align', 'center'); S2(c3, 'background', '#fff'); S2(c3, 'font-weight', '700'); S2(c3, 'font-size', '12px'); }
        if (c4) { S2(c4, 'grid-column', '3'); S2(c4, 'grid-row', '2'); S2(c4, 'height', '32px'); S2(c4, 'border', '1px solid #d3d6ea');
          S2(c4, 'border-radius', '10px'); S2(c4, 'text-align', 'center'); S2(c4, 'background', '#fff'); S2(c4, 'font-weight', '700'); S2(c4, 'font-size', '12px'); }
        if (c5) { S2(c5, 'grid-column', '4'); S2(c5, 'grid-row', '2'); S2(c5, 'height', '32px'); S2(c5, 'border', '1px solid #1e2380');
          S2(c5, 'border-radius', '10px'); S2(c5, 'display', 'flex'); S2(c5, 'align-items', 'center'); S2(c5, 'justify-content', 'center');
          S2(c5, 'background', '#fff'); S2(c5, 'color', '#0a0c26'); S2(c5, 'font-weight', '800'); S2(c5, 'font-size', '11.5px'); S2(c5, 'overflow', 'hidden'); }
        if (c6) { S2(c6, 'grid-column', '4'); S2(c6, 'grid-row', '1'); S2(c6, 'justify-self', 'end'); S2(c6, 'align-self', 'start');
          S2(c6, 'height', '22px'); S2(c6, 'padding', '1px 6px'); S2(c6, 'font-size', '9px'); S2(c6, 'border-radius', '6px'); S2(c6, 'width', 'auto'); }
        if (c2) {
          var sg2 = c2.firstElementChild;
          if (sg2 && sg2.style) {
            S2(sg2, 'display', 'flex'); S2(sg2, 'width', '100%'); S2(sg2, 'gap', '2px'); S2(sg2, 'padding', '2px');
            S2(sg2, 'height', '32px'); S2(sg2, 'align-items', 'center'); S2(sg2, 'justify-content', 'center');
            S2(sg2, 'border-radius', '10px'); S2(sg2, 'background', '#e1e3f2'); S2(sg2, 'box-sizing', 'border-box');
            [].forEach.call(sg2.children, function (btn) {
              S2(btn, 'flex', '1 1 0'); S2(btn, 'min-width', '0'); S2(btn, 'padding', '2px 1px');
              S2(btn, 'font-size', '9.5px'); S2(btn, 'line-height', '1.1'); S2(btn, 'border', '0');
              S2(btn, 'border-radius', '7px'); S2(btn, 'white-space', 'nowrap'); S2(btn, 'overflow', 'hidden');
              if (btn.classList && btn.classList.contains('on')) { S2(btn, 'background', '#0a0c26'); S2(btn, 'color', '#fff'); }
              else { S2(btn, 'background', 'transparent'); S2(btn, 'color', '#6b7a73'); }
            });
          }
        }
      } catch (e) {}
    }
    /*MKPHONE-END*/
    /*MKFRAME-START*/
    function mkPhoneFrame() {
      try {
        if (!document.documentElement.classList.contains('ovx-phone')) return;
        var win = document.querySelector('.mkwin');
        if (!win) return;
        var head = win.querySelector('.mkwinhead'), bar = win.querySelector('.mksavebar'),
            meta = win.querySelector('.mkmeta'), entry = win.querySelector('.mkentry'),
            items = win.querySelector('.mkitems'), foot = win.querySelector('.mkwinfoot');
        if (!head || !bar || !meta || !foot) return;
        win.classList.add('mkphoneframe');
        mkPhoneStyle();
        var S = function (el, p, v) { try { el.style.setProperty(p, v, 'important'); } catch (e) {} };
        var hide = function (el) { if (el) S(el, 'display', 'none'); };
        [].forEach.call(win.querySelectorAll('.mkwtabs,.mkhint,.mkmini,.mkscanbtn,.mkmore,[data-exp-hd]'), hide);
        [].forEach.call(win.querySelectorAll('button,.pill,.btn,.tab,span,div'), function (b) {
          if (b.closest && b.closest('.mksavebar')) return;
          var t = (b.textContent || '').trim();
          if (t && t.length < 26 && (t.indexOf('ميزان') >= 0)) { hide(b); return; }
          if (t === 'الكاميرا' || t === 'طباعة' || t.indexOf('⤢') >= 0) hide(b);
        });
        S(head, 'display', 'flex'); S(head, 'flex-wrap', 'nowrap'); S(head, 'align-items', 'center');
        S(bar, 'display', 'flex'); S(bar, 'flex-wrap', 'nowrap'); S(bar, 'gap', '6px');
        [].forEach.call(bar.children, function (b) { S(b, 'flex', '1 1 0'); S(b, 'min-width', '0'); });
        var cust = meta.querySelector('.mkcust'), wh = meta.querySelector('.mkwh'), dt = meta.querySelector('.mkdt'),
            pay = meta.querySelector('.mkpay'), lv = meta.querySelector('.mklv'), tot = meta.querySelector('.mktot');
        S(meta, 'display', 'flex'); S(meta, 'flex-direction', 'column'); S(meta, 'gap', '6px'); S(meta, 'width', '100%');
        var mk = function (cls) {
          var r = meta.querySelector('.' + cls);
          if (!r) { r = document.createElement('div'); r.className = cls; }
          return r;
        };
        var r1 = mk('mkp1'), r2 = mk('mkp2'), r3 = mk('mkp3');
        [cust].forEach(function (x) { if (x && x.parentNode !== r1) r1.appendChild(x); });
        [wh, dt].forEach(function (x) { if (x && x.parentNode !== r2) r2.appendChild(x); });
        [pay, lv, tot].forEach(function (x) { if (x && x.parentNode !== r3) r3.appendChild(x); });
        meta.appendChild(r1); meta.appendChild(r2); meta.appendChild(r3);
        [r1, r2, r3].forEach(function (rr) { S(rr, 'display', 'flex'); S(rr, 'width', '100%'); S(rr, 'flex-wrap', 'nowrap'); S(rr, 'align-items', 'center'); S(rr, 'gap', '6px'); });
        [].forEach.call(r3.children, function (el) { S(el, 'flex', '1 1 0'); S(el, 'min-width', '0'); S(el, 'width', '0'); S(el, 'overflow', 'hidden'); S(el, 'white-space', 'nowrap'); S(el, 'font-size', '10px'); S(el, 'padding', '0 2px'); });
        if (pay) { S(pay, 'display', 'flex'); S(pay, 'gap', '4px');
          [].forEach.call(pay.children, function (el) { S(el, 'flex', '1 1 0'); S(el, 'min-width', '0'); S(el, 'padding', '0 1px'); S(el, 'font-size', '10px'); S(el, 'white-space', 'nowrap'); }); }
        [].forEach.call(r2.children, function (el, ix) { S(el, 'flex', ix === 0 ? '1 1 0' : '1.7 1 0'); S(el, 'min-width', '0'); S(el, 'white-space', 'nowrap'); S(el, 'font-size', '10px'); });
        if (dt) { S(dt, 'overflow', 'hidden'); S(dt, 'text-overflow', 'clip'); }
        if (lv) {
          var lt = (lv.textContent || '').trim();
          var shortLbl = /\u0643\u0631\u062a\u0648\u0646\u0629/.test(lt) ? '\u0643\u0631\u062a\u0648\u0646\u0629' : ((/\u0642\u0637\u0627\u0639\u064a|\u0642\u0637\u0639\u0629/.test(lt)) ? '\u0642\u0637\u0627\u0639\u064a' : lt);
          if (lt !== shortLbl) lv.textContent = shortLbl;
          S(lv, 'font-size', '10.5px'); S(lv, 'padding', '0 2px'); S(lv, 'white-space', 'nowrap');
          S(lv, 'overflow', 'hidden'); S(lv, 'text-overflow', 'clip'); S(lv, 'border-radius', '10px');
        }
        if (tot) { S(tot, 'font-size', '11px'); }
        if (cust) { S(cust, 'flex', '1 1 auto'); S(cust, 'min-width', '0'); }
        if (cust) {
          var q = win.querySelector('[data-mksearch]');
          var plus = r1.querySelector('.mkncbtn[data-mkplus]');
          if (!plus) { plus = cust.querySelector('.mkncbtn') || win.querySelector('.mkncbtn'); if (plus) plus.setAttribute('data-mkplus', '1'); }
          [].forEach.call(r1.querySelectorAll('.mkncbtn'), function (b) { if (b !== plus) S(b, 'display', 'none'); });
          hide(cust.querySelector('.row'));
          hide(cust.querySelector('.lbl'));
          if (q && q.parentNode !== r1) r1.insertBefore(q, r1.firstChild);
          if (plus && plus.parentNode !== r1) r1.insertBefore(plus, q ? q.nextSibling : r1.firstChild);
          [].forEach.call(r1.children, function (ch) { if (ch !== q && ch !== plus && ch !== cust && ch.className && String(ch.className).indexOf('mkncbtn') >= 0) S(ch, 'display', 'none'); });
          if (cust.parentNode !== r1) r1.appendChild(cust);
          if (q) { S(q, 'flex', '0 0 70px'); S(q, 'width', '70px'); S(q, 'height', '34px'); S(q, 'padding', '0 2px');
            S(q, 'font-size', '11px'); S(q, 'white-space', 'nowrap'); S(q, 'overflow', 'hidden'); S(q, 'margin', '0'); }
          if (plus) { S(plus, 'flex', '0 0 28px'); S(plus, 'width', '28px'); S(plus, 'height', '34px'); S(plus, 'padding', '0'); S(plus, 'margin', '0'); }
          S(cust, 'flex', '1 1 auto'); S(cust, 'min-width', '0'); S(cust, 'display', 'block');
          var ci = cust.querySelector('#cq'); if (ci) { S(ci, 'width', '100%'); S(ci, 'height', '34px'); }
        }
        var dtv = win.querySelector('.mkdtv'), dti = win.querySelector('.mkdt input');
        if (dtv && dti && dti.value) {
          var mm = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(dti.value);
          if (mm) {
            var sh = mm[3] + '/' + mm[2] + ' ' + mm[4] + ':' + mm[5];
            if ((dtv.textContent || '').trim() !== sh) dtv.textContent = sh;
            S(dtv, 'font-size', '11px'); S(dtv, 'white-space', 'nowrap');
          }
        }
        win.appendChild(head);
        win.appendChild(bar);
        win.appendChild(meta);
        if (entry) { S(entry, 'width', '100%'); win.appendChild(entry); }
        var list = win.querySelector('.mkphonelist');
        if (!list) { list = document.createElement('div'); list.className = 'mkphonelist'; }
        win.appendChild(list);
        if (items) { S(items, 'width', '100%'); S(items, 'overflow', 'visible'); S(items, 'border', '0'); S(items, 'padding', '0'); win.appendChild(items); }
        win.appendChild(foot);
        [].forEach.call(win.querySelectorAll('[data-exp-line]'), function (r) { list.appendChild(r); });
      } catch (e) {}
    }
    /*MKFRAME-END*/
    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var mt = win.querySelector('.mkmeta');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '') + '|' + (mt ? getComputedStyle(mt).display : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          var mt2 = win.querySelector('.mkmeta');
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '') + '|' + (mt2 ? getComputedStyle(mt2).display : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var mt = win.querySelector('.mkmeta');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '') + '|' + (mt ? getComputedStyle(mt).display : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          var mt2 = win.querySelector('.mkmeta');
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '') + '|' + (mt2 ? getComputedStyle(mt2).display : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rows[0] ? (rows[0].getAttribute('style') || '').length : 0) + '|' + (rows[0] ? getComputedStyle(rows[0]).gridTemplateColumns : '');
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0) + '|' + (rs[0] ? (rs[0].getAttribute('style') || '').length : 0) + '|' + (rs[0] ? getComputedStyle(rs[0]).gridTemplateColumns : '');
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0);
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0);
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/    /*MKHOOK-START*/
    (function () {
      var lastSig = '';
      var timer = null;
      var mo = null;
      function run() {
        try {
          if (!document.documentElement.classList.contains('ovx-phone')) return;
          var win = document.querySelector('.mkwin');
          if (!win) return;
          var rows = win.querySelectorAll('[data-exp-line]');
          var sig = rows.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0);
          if (sig === lastSig) return;
          if (mo) mo.disconnect();
          mkPhoneFrame();
          var i, rs = win.querySelectorAll('[data-exp-line]');
          for (i = 0; i < rs.length; i++) mkPhoneRow(rs[i]);
          lastSig = rs.length + '|' + win.querySelectorAll('.mkline').length + '|' + (win.classList.contains('mkphoneframe') ? 1 : 0);
          if (mo) mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) { if (mo) { try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e2) {} } }
      }
      function sched() { if (timer) return; timer = setTimeout(function () { timer = null; run(); }, 80); }
      function start() {
        try {
          mo = new MutationObserver(sched);
          mo.observe(document.body, { childList: true, subtree: true });
        } catch (e) {}
        sched();
        setInterval(run, 1500);
      }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
      else start();
      window.__mkRun = run;
    })();
    /*MKHOOK-END*/   var MO140 = null, APPEL = null;
    function afterRender() {
      if (afterRender.busy) return;
      afterRender.busy = 1;
      try { if (MO140) MO140.disconnect(); } catch (e) {}
      try {
      injectCss();
      try { sweep(); } catch (e) {}
      try { syncWh(); } catch (e) {}
      try { winify(); } catch (e) {}
      try { mkPhoneFrame(); } catch (e) {}
      try { [].slice.call(document.querySelectorAll('.mkwin .box')).forEach(function (b) { if (b.querySelector('[data-a="xrm"]')) { b.classList.add('mkline'); mkPhoneRow(b); } }); } catch (e) {}
      try { paintWhPickers(); } catch (e) {}
      try { paintUnits(); } catch (e) {}
      try { paint(); } catch (e) {}
      try { paintUsers(); } catch (e) {}
      try { mkRetFix(); } catch (e) {}
      try { layoutSale(); } catch (e) {}
      try { paintCustWh(); } catch (e) {}
      try { applyFlags(); } catch (e) {}
      try { paintUserFlags(); } catch (e) {}
      try { paintTransferTab(); } catch (e) {}
      try { fixListCount(); } catch (e) {}
      } finally {
        try { if (MO140 && APPEL) MO140.observe(APPEL, { childList: true }); } catch (e) {}
        afterRender.busy = 0;
      }
    }
    if (typeof rawRender === 'function') {
      window.render = function () {
        var r = rawRender.apply(this, arguments);
        try { afterRender(); } catch (e) {}
        try { if (MO140 && MO140.takeRecords) MO140.takeRecords(); } catch (e) {}
        return r;
      };
    }
    /* fallback: any DOM swap in the app re-applies the hooks */
    try {
      MO140 = new MutationObserver(function () {
        if (MKQ.moBusy) return;
        MKQ.moBusy = 1;
        setTimeout(function () { MKQ.moBusy = 0; try { afterRender(); } catch (e) {} }, 30);
      });
      var appEl = document.querySelector('.app');
      APPEL = appEl;
      if (appEl) MO140.observe(appEl, { childList: true });
    } catch (e) {}

    /* ------------------------------------------------------------------
       boot
    ------------------------------------------------------------------ */
    wrapToast();
    try { if (window.__WH && window.__WH.load) { var l0 = window.__WH.load; window.__WH.load = function () { var p = l0.apply(this, arguments); if (p && p.then) p.then(function () { syncWh(); }); return p; }; } } catch (e) {}
    loadWhUsers();
    /* reload the per-user map + warehouse list whenever the signed-in user changes */
    var whUid = '';
    function curUid() { return (ST.sess && ST.sess.user && ST.sess.user.id) || ''; }
    setInterval(function () {
      try {
        var u = curUid();
        if (u === whUid) return;
        whUid = u;
        WHU.map = null; WHU.loaded = false;
        if (!u) return;
        loadWhUsers();
        if (window.__WH && window.__WH.load) { window.__WH.load(); }
      } catch (e) {}
    }, 2000);
    /* rep delivery: send the warehouse (falls back to the old call if the new function is not installed) */
    try {
      var rpcPrev = window.rpc || rpc;
      var rpcWrap = function (f, b) {
        if (f === 'rep_set_status' && b && b.p_status === 'delivered' && !b.p_wh) {
          var wid = null;
          try { wid = validWh() || (window.__WH && window.__WH.id) || null; } catch (e) {}
          if (wid) {
            var nb = { p_id: b.p_id, p_status: b.p_status, p_wh: wid };
            return rpcPrev('rep_set_status_v2', nb).catch(function (er) {
              var m = String((er && er.message) || '');
              if (/PGRST202|Could not find|schema cache|not find the function|404/i.test(m)) return rpcPrev(f, b);
              throw er;
            });
          }
        }
        return rpcPrev.apply(this, arguments);
      };
      rpc = rpcWrap; window.rpc = rpcWrap;
    } catch (e) {}
    /* stock-changing calls: make the per-warehouse stocktake map reload */
    try {
      var fetchPrev = window.fetch;
      window.fetch = function (u, init) {
        var args = arguments;
        try {
          var url0 = String((u && u.url) || u || '');
          var m0 = String((init && init.method) || (u && u.method) || 'GET').toUpperCase();
          if (m0 === 'GET' && !(init && init.signal) && /supabase\.co/.test(url0) && window.AbortController) {
            var ac = new AbortController();
            setTimeout(function () { try { ac.abort(); } catch (e) {} }, 90000);
            args = [u, Object.assign({}, init || {}, { signal: ac.signal })];
          }
        } catch (e) {}
        var p = fetchPrev.apply(this, args);
        try {
          var url = String((u && u.url) || u || '');
          if (/\/rpc\/(post_|apply_count|stock_adjust|admin_add_opening)/.test(url)) {
            p.then(function (r) { if (r && r.ok && window.__CNT) { window.__CNT.wh = null; } }).catch(function () {});
          }
        } catch (e) {}
        return p;
      };
    } catch (e) {}
    /* login: always show why it failed */
    try {
      var lgAt = 0, lgPrev = A.login;
      if (typeof lgPrev === 'function') {
        A.login = function () { lgAt = Date.now(); return lgPrev.apply(this, arguments); };
        setInterval(function () {
          try {
            if (!lgAt || Date.now() - lgAt < 1500) return;
            if (Date.now() - lgAt > 20000) { lgAt = 0; return; }
            if (ST.sess || ST.busy || ST.err) { if (ST.sess || ST.err) lgAt = 0; return; }
            try { if (localStorage.getItem('mk_asess') || localStorage.getItem('mk_sess')) { lgAt = 0; return; } } catch (e) {}
            var onLogin = document.getElementById('a_email') && document.getElementById('a_pass');
            if (!onLogin) return;
            var rep = /دخول المندوب/.test((document.querySelector('.app') || document.body).textContent.slice(0, 400));
            ST.err = rep ? 'الحساب ده مش حساب مندوب أو لسه متفعلش. كلّم الإدارة.' : (window.__ROLE_FILE_LOCK ? ('الصفحة دي مخصصة لدور '+({cashier:'الكاشير',manager:'المدير',storekeeper:'أمين المخزن',accountant:'المحاسب',orderclerk:'مسؤول الطلبات'}[window.__ROLE_FILE_LOCK]||window.__ROLE_FILE_LOCK)+' — الحساب اللي دخلت بيه دور تاني. سجّل خروج وافتح صفحة دورك: ./'+window.__ROLE_FILE_LOCK+'/') : 'الحساب ده مش مسموح له يدخل من الصفحة دي، أو الإيميل وكلمة السر مش مظبوطين.');
            lgAt = 0; safeRender();
          } catch (e) {}
        }, 700);
      }
    } catch (e) {}
    /* stocktake: every warehouse has its own counts. Switching warehouse clears the typed values and reloads that warehouse's numbers. */
    var cntWhLast = null;
    function cntReload(id) {
      var C = window.__CNT;
      if (!C || !rawApi || !id) return;
      C.wh = id; C.map = null; C.loading = true;
      rawApi('/rest/v1/product_stock?warehouse_id=eq.' + id + '&select=product_id,qty').then(function (rows) {
        if (C.wh !== id) return;
        var m = {};
        (rows || []).forEach(function (r) { m[r.product_id] = r.qty; });
        C.map = m; C.loading = false; C.err = 0; if (window.__LOADERR && /أرصدة المخزن/.test(window.__LOADERR)) window.__LOADERR = ''; safeRender();
      }).catch(function (e) {
        if (C.wh !== id) return;
        C.map = null; C.loading = false; C.err = 1;
        window.__LOADERR = 'أرصدة المخزن مش متاحة (' + String((e && e.message) || e || '') + ')';
        safeRender();
      });
    }
    setInterval(function () {
      try {
        var id = (window.__WH && window.__WH.id) || '';
        if (id !== cntWhLast) {
          var first = cntWhLast === null;
          cntWhLast = id;
          if (!first) {
            X.cnt = {}; ST.err = '';
            cntReload(id);
            safeRender();
          }
        }
        document.querySelectorAll('.err').forEach(function (e) {
          if (e.textContent.indexOf('تعذّر تحميل البيانات كاملة') > -1 && !e.querySelector('button')) {
            e.insertAdjacentHTML('beforeend', ' <button class="btn" data-a="reload" style="margin-top:8px">تحديث</button>');
          }
        });
        var C2 = window.__CNT, pg = document.querySelector('.app .page');
        if (pg) pg.classList.toggle('mkcntload', !!(C2 && C2.loading && pg.querySelector('[data-a="xapply"]')));
      } catch (e) {}
    }, 2000);
    /* tamper log: invoices a cashier discarded before saving */
    var DSC = { rows: null, users: [], busy: false, err: '', per: '7', user: '' };
    function dscRange() {
      var d = new Date(), pad = function (x) { return (x < 10 ? '0' : '') + x; };
      function iso(t) { return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()); }
      if (DSC.per === 'all') return [null, null];
      var f = new Date(d);
      if (DSC.per === '7') f.setDate(f.getDate() - 6);
      if (DSC.per === 'm') f.setDate(1);
      return [iso(f), iso(d)];
    }
    function dscLoad() {
      if (DSC.busy) return;
      DSC.busy = true; DSC.err = '';
      var r = dscRange(), rpc = window.__MK && window.__MK.rpc;
      var key = DSC.per + '|' + DSC.user;
      DSC.key = key;
      Promise.all([
        rpc('admin_draft_discards', { p_from: r[0], p_to: r[1], p_user: (DSC.user && DSC.user !== '__none') ? DSC.user : null, p_limit: 501 }),
        rpc('draft_discard_users', {}).catch(function () { return DSC.users; })
      ]).then(function (v) {
        DSC.busy = false;
        if (DSC.key !== key) { DSC.rows = null; return safeRender(); }
        DSC.rows = Array.isArray(v[0]) ? v[0] : []; if (DSC.user === '__none') DSC.rows = DSC.rows.filter(function (x) { return !x.user_id }); if (DSC.rows.length > 500) { DSC.rows = DSC.rows.slice(0, 500); try { toast('فيه حركات أقدم من كده — ضيّق المدى أو اختار مستخدم معيّن') } catch (e) {} } DSC.users = Array.isArray(v[1]) ? v[1] : [];
        safeRender();
      }).catch(function (e) {
        DSC.busy = false; DSC.rows = [];
        DSC.err = /function|not_allowed|permission|schema cache/i.test(String(e && e.message)) ? 'السجل لسه مش متفعّل على السيرفر' : 'تعذّر تحميل السجل. جرّب تاني';
        safeRender();
      });
    }
    function dEsc(t) { return String(t == null ? '' : t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    var DSCK={draft_discard:'فاتورة اتحذفت قبل الحفظ',payment_cancel:'إلغاء دفعة',payment_cancelled:'إلغاء دفعة',payment_deleted:'حذف دفعة',receipt_deleted:'حذف سند قبض',receipt_cancelled:'إلغاء سند قبض',receipt_cancel:'إلغاء سند قبض',count_deleted:'حذف جرد',transfer_deleted:'حذف تحويل',draft_discarded:'فاتورة اتحذفت قبل الحفظ',shift_deleted:'حذف وردية',user_deleted:'حذف مستخدم',product_deleted:'حذف صنف',expense_deleted:'حذف مصروف',return_deleted:'حذف مرتجع',sale_deleted:'حذف فاتورة بيع',purchase_deleted:'حذف فاتورة شراء',purchase_cancelled:'إلغاء فاتورة شراء',sale_cancelled:'إلغاء فاتورة بيع',item_removed:'حذف صنف من فاتورة',invoice_removed:'حذف فاتورة غير محفوظة',order_cancelled:'إلغاء طلب',handin_reversed:'عكس تسليم مندوب',shift_deleted:'حذف وردية'};
    function dscKind(t){var x=String(t==null?'':t),k=Object.keys(DSCK);for(var i=0;i<k.length;i++){if(x===k[i])return DSCK[k[i]];x=x.split(k[i]).join(DSCK[k[i]])}return x}
    function dNum(v) { return Number(v || 0).toLocaleString('ar-EG-u-nu-latn'); }
    window.__DSCRESET = function () { DSC.rows = null; DSC.busy = false; };
    window.__vDsc = function () {
      if (DSC.rows === null && !DSC.busy) setTimeout(dscLoad, 0);
      var chips = [['today', 'اليوم'], ['7', '7 أيام'], ['m', 'الشهر'], ['all', 'كل الفترات']].map(function (x) {
        return '<button class="chip ' + (DSC.per === x[0] ? 'on' : '') + '" data-a="dscper" data-v="' + x[0] + '">' + x[1] + '</button>';
      }).join('');
      var us = '<select id="dscu"><option value="">كل الموظفين</option><option value="__none"' + (DSC.user === '__none' ? ' selected' : '') + '>من غير موظف</option>' + (DSC.users || []).map(function (u) {
        return '<option value="' + dEsc(u.id) + '" ' + (String(u.id) === String(DSC.user) ? 'selected' : '') + '>' + dEsc(u.name || '') + (u.count != null ? ' (' + dNum(u.count) + ')' : '') + '</option>';
      }).join('') + '</select>';
      var body;
      if (DSC.rows === null || DSC.busy) body = '<div class="mut" style="text-align:center;padding:14px">جاري التحميل…</div>';
      else if (DSC.err) body = '<div class="err">' + dEsc(DSC.err) + '</div>';
      else if (!DSC.rows.length) body = '<div class="mut" style="text-align:center;padding:14px">مفيش سجلات في الفترة دي</div>';
      else body = DSC.rows.map(function (r) {
        var t = r.ts, who = r.user_name || '—', wh = r.warehouse_name || '';
        return '<div class="box" style="padding:12px"><div class="row"><b class="sp">' + dEsc(who) + '</b><span class="mut" style="font-size:12px">' + (t ? dEsc(new Date(t).toLocaleString('ar-EG-u-nu-latn', { dateStyle: 'medium', timeStyle: 'short' })) : '—') + '</span></div>'
          + '<div class="row" style="gap:12px;margin-top:6px;font-size:13px;flex-wrap:wrap">' + (wh ? '<span>المخزن: <b>' + dEsc(wh) + '</b></span>' : '') + '<span>الإجمالي: <b>' + (r.total == null ? '—' : dNum(r.total) + ' ج') + '</b></span><span>الأصناف: <b>' + (r.items_count == null ? '—' : dNum(r.items_count)) + '</b></span></div>'
          + (r.note ? '<div class="mut" style="font-size:12px;margin-top:6px">' + dEsc(dscKind(r.note)) + '</div>' : '') + '</div>';
      }).join('');
      return '<div class="page"><h2>سجل التلاعب</h2><div class="mut" style="margin-bottom:8px">فواتير محفوظة اتلغت</div><div class="chips" style="padding:0 0 8px">' + chips + '</div><div class="box">' + us + '</div>' + body + '</div>';
    };
    if (window.__MK_A) {
      window.__MK_A.dscper = function (d) { DSC.per = d.v; DSC.rows = null; DSC.busy = false; safeRender(); };
    }
    document.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.id === 'dscu') { DSC.user = t.value; DSC.rows = null; DSC.busy = false; safeRender(); }
    });
    /* load unit names once */
    if (!(window.__UN && window.__UN.list && window.__UN.list.length) && rawApi) {
      rawApi('/rest/v1/units?select=code,name,pieces,active&order=sort_no').then(function (r) {
        window.__UN = window.__UN || {};
        window.__UN.list = (r || []).filter(function (x) { return x.active !== false; });
        window.__UN.loaded = true;
        safeRender();
      }).catch(function () {});
    }
    window.addEventListener('online', function () { pump(); });
    setTimeout(function () { syncWh(); afterRender(); pump(); }, 1200);
  } catch (e) {
    try { console.error('[patch140]', e && e.message); } catch (x) {}
  }
})();


/* patch141: full sale/purchase screen for every staff role.
   app_flags.staff_full_sale_screen: missing row or 'on' = full screen, 'off' = old per-role permissions. */
(function(){
 try{
  window.__FULL=!window.__ROLE_FILE_LOCK;
  var settled=false;
  function apply(off){
   var v=!off;
   if(window.__FULL===v)return;
   window.__FULL=v;
   try{render()}catch(e){}
  }
  function check(){
   if(typeof api!=='function')return;
   if(window.__ROLE_FILE_LOCK){settled=true;window.__FULL=false;return}
   if(!window.ST||!ST.sess||!ST.role)return;
   if(ST.role==='admin'||ST.role==='rep'){settled=true;return}
   if(ST.role!=='manager'){settled=true;apply(true);return}
   api('/rest/v1/app_flags?select=v&k=eq.staff_full_sale_screen').then(function(r){
    settled=true;apply(!!(r&&r[0]&&r[0].v==='off'));
   }).catch(function(e){settled=true;apply(true);window.__LOADERR='تعذر قراءة إعداد الشاشة الكاملة — الصلاحيات مقفولة لحد ما التحميل ينجح ('+String((e&&e.message)||e||'')+')';});
  }
  setTimeout(check,80);setTimeout(check,600);
  setInterval(function(){if(!settled)check()},4000);
  function prn(t){return '<button type="button" class="btn ghost" style="width:auto;padding:10px 16px;margin:0 0 10px" data-a="pgprint" data-t="'+t+'">🖨️ طباعة</button>'}
  function inject(h,t){
   if(!window.__FULL||!window.ST||ST.role==='admin'||ST.role==='rep')return h;
   if(h.indexOf('data-a="pgprint"')>=0)return h;
   var i=h.indexOf('<div class="page">');
   if(i<0)return h;
   return h.slice(0,i+18)+prn(t)+h.slice(i+18);
  }
  try{var _can=can53;can53=function(k){try{if(window.__FULL&&window.ST&&ST.role&&ST.role==='manager'&&/^(sales|purchases)\./.test(String(k)))return true}catch(e){}return _can.apply(this,arguments)}}catch(e){}
  function putPrint(){
   try{
    if(!window.__FULL||!window.ST||ST.role==='admin'||ST.role==='rep')return;
    var w=document.querySelector('.mkwin');if(!w)return;
    if(w.querySelector('[data-a="pgprint"]'))return;
    var a=w.querySelector('[data-pid95]');
    if(!a||!a.parentNode)return;
    var t=(ST.tab==='buy')?'فواتير الشراء':'فواتير البيع';
    var btn=document.createElement('button');btn.type='button';btn.className='btn ghost';
    btn.setAttribute('style','width:auto;padding:10px 16px;margin:0 0 10px');
    btn.setAttribute('data-a','pgprint');btn.setAttribute('data-t',t);btn.textContent='🖨️ طباعة';
    a.parentNode.insertBefore(btn,a.nextSibling);
   }catch(e){}
  }
  var _r=render;
  render=function(){
   var h=_r.apply(null,arguments);
   try{
    if(window.__FULL&&window.ST&&ST.role&&ST.role!=='admin'&&ST.role!=='rep'&&h.indexOf('data-a="xhelp"')<0){
     var mark='<button class="pill" data-a="xmenu">☰</button>';
     if(h.indexOf(mark)>=0)h=h.replace(mark,mark+'<span class="sp"></span><button class="pill" data-a="xhelp">؟ مساعدة</button> <button class="pill" data-a="reload">تحديث</button>');
    }
   }catch(e){}
   try{if(window.__FULL)setTimeout(putPrint,0)}catch(e){}
   return h;
  };
 }catch(e){}
})();


/* patch142: staff can write through the tables once orvix_staff_all is live; RPC stays as the fallback. */
(function(){
 try{
  function is403(e){return /not_allowed|not allowed|permission|42501|403|forbidden/i.test(String(e&&e.message||e))}
  window.__ORD=function(id,f){
   var b={};if(f&&f.status)b.status=f.status;if(f&&f.rep)b.rep_id=f.rep;if(f&&f.slot)b.delivery_slot=f.slot;
   return api('/rest/v1/orders?id=eq.'+id,{method:'PATCH',body:b}).catch(function(e){
    var p={p_id:id,p_status:(f&&f.status)||'assigned'};if(f&&f.rep)p.p_rep=f.rep;if(f&&f.slot)p.p_slot=f.slot;
    return rpc('admin_set_order',p);
   });
  };
  window.__WHSAVE=function(id,name,code,active){
   if(id)return api('/rest/v1/warehouses?id=eq.'+id,{method:'PATCH',body:{name:name,code:code,active:!!active}}).catch(function(e){
    if(/23505|duplicate|unique/i.test(String((e&&e.message)||e)))throw e;return rpc('admin_save_warehouse',{p_id:id,p_name:name,p_code:code,p_active:!!active,p_default:false});
   });
   return api('/rest/v1/warehouses',{method:'POST',body:{name:name,code:code,active:true,is_default:false}}).catch(function(e){
    if(/23505|duplicate|unique/i.test(String((e&&e.message)||e)))throw e;return rpc('admin_save_warehouse',{p_id:null,p_name:name,p_code:code,p_active:true,p_default:false});
   });
  };
  window.__WHDEF=function(id){
   return api('/rest/v1/warehouses?id=neq.'+id,{method:'PATCH',body:{is_default:false}})
    .then(function(){return api('/rest/v1/warehouses?id=eq.'+id,{method:'PATCH',body:{is_default:true}})})
    .catch(function(){return rpc('admin_set_default_warehouse',{p_id:id})});
  };
  window.__WPPRICE=function(pid,rows){
   var list=(rows||[]).filter(function(r){return (r.piece_price!==''&&r.piece_price!=null)||(r.carton_price!==''&&r.carton_price!=null)}).map(function(r){
    return {product_id:pid,warehouse_id:r.warehouse_id,unit:'p',piece_price:r.piece_price===''||r.piece_price==null?null:Number(r.piece_price),carton_price:r.carton_price===''||r.carton_price==null?null:Number(r.carton_price)};
   });
   if(!list.length)return Promise.resolve(null);
   return api('/rest/v1/warehouse_prices?on_conflict=product_id,warehouse_id,unit',{method:'POST',body:list,prefer:'resolution=merge-duplicates,return=representation'}).catch(function(e){
    return rpc('admin_save_product_prices',{p_pid:pid,p_rows:rows});
   });
  };
 }catch(e){}
})();


/* patch143: offers and slots through their tables, RPC kept as fallback. */
(function(){
 try{
  function ofMap(p){
   var b={};
   if(p.p_product!=null)b.product_id=p.p_product;
   if(p.p_price!=null)b.price=p.p_price===''?null:Number(p.p_price);
   if(p.p_price_c!=null)b.price_c=p.p_price_c===''?null:Number(p.p_price_c);
   if(p.p_max_qty!=null)b.max_qty=Number(p.p_max_qty)||0;
   if(p.p_total_qty!=null)b.total_qty=Number(p.p_total_qty)||0;
   if(p.p_starts)b.starts_at=p.p_starts;
   if(p.p_ends)b.ends_at=p.p_ends;
   if(p.p_audience)b.audience=p.p_audience;
   if(p.p_show_top!=null)b.show_top=!!p.p_show_top;
   if(p.p_active!=null)b.active=!!p.p_active;
   if(p.p_unit)b.unit=p.p_unit;
   return b;
  }
  window.__OFSAVE=function(p){
   if(p&&p.p_id)return api('/rest/v1/offers?id=eq.'+p.p_id,{method:'PATCH',body:ofMap(p)}).catch(function(e){return rpc('admin_save_offer',p)});
   return api('/rest/v1/offers',{method:'POST',body:ofMap(p)}).catch(function(e){return rpc('admin_save_offer',p)});
  };
  window.__OFDEL=function(id){return api('/rest/v1/offers?id=eq.'+id,{method:'DELETE'}).catch(function(e){return rpc('admin_del_offer',{p_id:id})})};
  window.__SLSAVE=function(p){
   var b={label:p.p_label,capacity:Number(p.p_capacity)||0,active:!!p.p_active,sort:Number(p.p_sort)||0};
   if(p&&p.p_id)return api('/rest/v1/delivery_slots?id=eq.'+p.p_id,{method:'PATCH',body:b}).catch(function(e){return rpc('admin_save_slot',p)});
   return api('/rest/v1/delivery_slots',{method:'POST',body:b}).catch(function(e){return rpc('admin_save_slot',p)});
  };
  window.__SLDEL=function(id){return api('/rest/v1/delivery_slots?id=eq.'+id,{method:'DELETE'}).catch(function(e){return rpc('admin_del_slot',{p_id:id})})};
 }catch(e){}
})();


/* patch144: opening balances through opening_balance_entries. */
(function(){
 try{
  window.__OPEN=function(kind,party,amount,note){
   var b={kind:String(kind),party_id:Number(party)||0,amount:Number(amount)||0,note:String(note||'')};
   return rpc('admin_add_opening',{p_kind:b.kind,p_party:b.party_id,p_amount:b.amount,p_note:b.note}).then(function(t){
    return {total:(t==null?null:Number(t))};
   }).catch(function(e){
    var m=String((e&&e.message)||e||'');
    if(/not allowed|42501|permission/i.test(m))throw new Error('مالكش صلاحية تسجيل رصيد افتتاحي — كلّم المسؤول');
    if(/bad amount/i.test(m))throw new Error('المبلغ لازم يكون أكبر من صفر');
    if(/bad kind/i.test(m))throw new Error('نوع الرصيد غير صحيح');
    throw new Error('تعذّر حفظ الرصيد الافتتاحي — ما اتسجلش أي حاجة ('+m+')');
   });
  };;
 }catch(e){}
})();


/* patch145: budget screen with a period selector (today / 7d / month / last month / year / custom). */
(function(){
 try{
  var P={per:'m',from:'',to:''};
  window.__BGP=P;
  function ds(x){var _p=function(a,b,c){return a+'-'+('0'+b).slice(-2)+'-'+('0'+c).slice(-2)};var d=String((x&&x.d)||'').trim();var m=d.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return _p(m[1],m[2],m[3]);var m2=d.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);if(m2)return _p(m2[3],m2[2],m2[1]);var c=String((x&&x.created_at)||'');var m3=c.match(/^(\d{4})-(\d{2})-(\d{2})/);if(m3)return m3[1]+'-'+m3[2]+'-'+m3[3];var t=c?new Date(c):null;if(t&&!isNaN(t.getTime()))return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);return ''}
  function dsr2(d){var p=function(v){return ('0'+v).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
  function range(){
   var now=new Date(),t=dsr2(now);
   if(P.per==='t')return [t,t];
   if(P.per==='w'){var x=new Date(now);x.setDate(x.getDate()-6);return [dsr2(x),t]}
   if(P.per==='m')return [t.slice(0,7)+'-01',t];
   if(P.per==='pm'){var f=new Date(now.getFullYear(),now.getMonth()-1,1),l=new Date(now.getFullYear(),now.getMonth(),0);return [dsr2(f),dsr2(l)]}
   if(P.per==='y')return [t.slice(0,4)+'-01-01',t];
   if(P.per==='c')return [P.from||'',P.to||''];
   return ['',''];
  }
  function inside(x,r){if(!r[0]&&!r[1])return true;var s=ds(x);if(!s)return false;if(r[0]&&s<r[0])return false;if(r[1]&&s>r[1])return false;return true}
  function sum(list,fn,r){var t=0;(list||[]).forEach(function(x){if(!inside(x,r))return;t+=Number(fn(x)||0)});return t}
  function money(v){try{return n(v)}catch(e){return String(v)}}
  function cnt(list){var r=range(),k=0;(list||[]).forEach(function(x){if(inside(x,r))k++});return k}
  var CACHE=null;
  function bkey(){return X.bgt?String(X.bgt):'now'}
  function tsv(v){if(!v)return 0;var t=new Date(v).getTime();return isNaN(t)?0:t}
  function pageAll(path){
   var PS=1000,out=[],MAX=80000,W=4;
   function one(off){return api('/rest/v1/'+path+'&limit='+PS+'&offset='+off).then(function(r){return r||[]})}
   function wave(start){
    var q=[];for(var i=0;i<W;i++)q.push(one(start+i*PS));
    return Promise.all(q).then(function(rs){
     var full=0;
     for(var i=0;i<rs.length;i++){var r=rs[i];for(var j=0;j<r.length;j++)out.push(r[j]);if(r.length>=PS)full++;else break}
     if(full<rs.length||out.length>=MAX)return out;
     return wave(start+W*PS);
    });
   }
   return one(0).then(function(first){
    for(var i=0;i<first.length;i++)out.push(first[i]);
    if(first.length<PS)return out;
    return wave(PS);
   });
  }
  function fullRead(path){return api('/rest/v1/'+path).then(function(r){return r||[]})}
  function load(){
   var k=bkey();
   if(CACHE&&CACHE.key===k&&(CACHE.done||CACHE.busy||CACHE.err))return;
   CACHE={key:k,busy:true};
   var tm=setTimeout(function(){
    if(CACHE&&CACHE.busy&&CACHE.key===k){CACHE={key:k,err:'timeout'};try{window.__RFORCE=1;render()}catch(e){}}
   },20000);
   var DENY=[];
   var L=function(n,p){return p.then(function(v){return {rows:v||[]}}).catch(function(e){var m=String((e&&e.message)||e);if(/permission denied|42501|insufficient privilege|not allowed|row-level security|JWT/i.test(m)){DENY.push(n);return {rows:[],denied:true}}throw new Error(n+': '+m)})};
   Promise.all([
    L('sales',pageAll('sales?select=id,d,total,paid,cancelled,created_at&order=id.asc')),
    L('buys',pageAll('buys?select=id,d,total,paid,cancelled,created_at&order=id.asc')),
    L('payments',pageAll('payments?select=amount,kind,no,party_id,created_at,cancelled,cancelled_at&order=created_at.asc')),
    L('expenses',pageAll('expenses?select=amount,no,cat,created_at&order=created_at.asc')),
    L('returns',pageAll('returns?select=total,kind,refund,no,party_id,created_at,cancelled,cancelled_at&order=created_at.asc')),
    L('shifts',(window.rpc?window.rpc('shift56_search',{p_cashier:null,p_from:null,p_to:null}):Promise.resolve({rows:[]})).then(function(r){return (r&&r.rows)||[]})),
    L('opening',pageAll('opening_balance_entries?select=id,kind,party_id,amount,created_at&kind=eq.c&order=id.asc'))
   ]).then(function(a){
    clearTimeout(tm);
    CACHE={key:k,done:true,sales:a[0].rows,buys:a[1].rows,pays:a[2].rows,exps:a[3].rows,rets:a[4].rows,shifts:a[5].rows,opening:a[6].rows,denied:DENY};
    try{window.__RFORCE=1;render()}catch(e){}
   }).catch(function(e){
    clearTimeout(tm);
    CACHE={key:k,err:(e&&e.message)||'تعذّر التحميل'};
    try{window.__RFORCE=1;render()}catch(e2){}
   });
  }
  window.__BGRETRY=function(){CACHE=null;try{window.__RFORCE=1;render()}catch(e){}};
  vBudget=function(){
   try{
    load();
    var cutT=X.bgt?tsv(X.bgt):Infinity;
    var per=[['t','اليوم'],['w','٧ أيام'],['m','الشهر'],['pm','الشهر الماضي'],['y','السنة'],['c','فترة مخصصة']];
    var chips=per.map(function(p){return '<button class="btn '+(P.per===p[0]?'':'ghost')+'" style="width:auto;padding:8px 12px" data-a="bgper" data-v="'+p[0]+'">'+p[1]+'</button>'}).join(' ');
    var r=range();
    var __tpk=(r[0]||'')+'|'+(r[1]||'');
    if(!window.__TP||window.__TP.k!==__tpk){
     if(!window.__TPB){window.__TPB=1;(function(kk,ff,tt){try{rpc('treasury_period',{p_from:ff||null,p_to:tt||null}).then(function(x){window.__TP={k:kk,d:x||{}};window.__TPB=0;try{window.__RFORCE=1;render()}catch(e){}}).catch(function(){window.__TP={k:kk,d:{}};window.__TPB=0;try{window.__RFORCE=1;render()}catch(e){}})}catch(e){window.__TP={k:kk,d:{}};window.__TPB=0}})(__tpk,r[0],r[1]);}
     var out0='<div class="page"><h2>الميزانية العامة</h2><div class="box mut">جاري حساب الفترة من السيرفر...</div></div>';return out0;
    }
    var out='<div class="page"><h2>الميزانية العامة</h2>';
    out+='<div class="box"><div class="mut" style="font-size:11px">الوقت (سيبه فاضي = دلوقتي)</div><input type="datetime-local" id="bg_t" value="'+(X.bgt?_loc(X.bgt):'')+'"><div class="row" style="gap:8px;margin-top:8px"><button class="btn" data-a="bgset">احسب اللحظة دي</button><button class="btn gh" data-a="bgreset">لآخر لحظة</button></div><div class="mut" style="margin-top:8px">'+(X.bgt?'الحساب على الوضع لغاية '+esc(_loc(X.bgt).replace('T',' ')):'الحساب على الوضع الحالي دلوقتي')+'</div></div>';
    var box='<div class="box"><b>الفترة</b><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">'+chips+'</div>';
    if(P.per==='c')box+='<div class="row" style="gap:6px;margin-top:8px"><div class="sp"><label class="lbl">من</label><input type="date" id="bg_from" value="'+esc(P.from)+'" onchange="__BGP.from=this.value"></div><div class="sp"><label class="lbl">إلى</label><input type="date" id="bg_to" value="'+esc(P.to)+'" onchange="__BGP.to=this.value"></div></div><button class="btn ghost" style="margin-top:8px" data-a="bgapply">احسب الفترة</button>';
    box+='<div class="mut" style="margin-top:8px">'+(r[0]?'من '+r[0]+' إلى '+r[1]:'كل الفترات')+'</div></div>';
    out+=box;
    if(!CACHE||(CACHE.busy&&!CACHE.done)){
     out+='<div class="box mut">جاري حساب المركز من كل المستندات...</div></div>';
     return out;
    }
    if(CACHE.err){
     out+='<div class="box"><div class="err">'+(CACHE.err==='timeout'?'الحساب أخد وقت أطول من المسموح، فوقفناه بدل ما الصفحة تعلّق. جرّب تاني.':'تعذّر تحميل المستندات: '+esc(CACHE.err))+'</div><button class="btn" style="margin-top:10px" onclick="window.__BGRETRY&&window.__BGRETRY()">إعادة المحاولة</button></div></div>';
     return out;
    }
    var S=CACHE.sales,B=CACHE.buys,PA=CACHE.pays,EX=CACHE.exps,RE=CACHE.rets,SH=CACHE.shifts,OB=CACHE.opening||[];
    var DN=CACHE.denied||[];
    if(DN.length){var _bn={sales:'المبيعات',buys:'المشتريات',payments:'السندات',expenses:'المصروفات',returns:'المرتجعات',shifts:'الورديات'};out+='<div class="box" style="padding:10px 14px"><div class="mut" style="font-size:12px">'+DN.map(function(x){return esc(_bn[x]||x)+' مش متاحة لصلاحيتك'}).join('<br>')+'</div><div class="mut" style="font-size:11px;margin-top:4px">الحساب ماشي بالباقي.</div></div>'}
    var TRE=window.__BGTRE||(window.__BGTRE={k:'#',d:null,busy:false,err:''});
    var cutS=X.bgt?String(_loc(X.bgt)).slice(0,10):'';
    if(TRE.k!==cutS&&!TRE.busy){
     var TRF=window.__TRLED;
     if(typeof TRF==='function'){
      TRE.busy=true;TRE.err='';
      TRF(null,cutS||null,1).then(function(d){TRE.busy=false;TRE.k=cutS;TRE.d=d||null;try{window.__RFORCE=1;render()}catch(e){}}).catch(function(e){TRE.busy=false;TRE.k=cutS;TRE.d=null;TRE.err=String((e&&e.message)||e);try{window.__RFORCE=1;render()}catch(e2){}});
     }else{TRE.k=cutS;TRE.d=null;TRE.err='كشف الخزنة مش متاح'}
    }
    if(TRE.k!==cutS||TRE.busy){
     out+='<div class="box mut">جاري قراءة رصيد الخزنة...</div></div>';return out;
    }
    if(!TRE.d){
     out+='<div class="box"><div class="err">تعذر قراءة رصيد الخزنة: '+esc(TRE.err||'')+'</div><button class="btn" style="margin-top:10px" onclick="try{window.__BGTRE.k=\'#\';window.__BGTRE.d=null;render()}catch(e){}">إعادة المحاولة</button></div></div>';
     return out;
    }
    var __tp=window.__TP.d||{};
    var salesT=Number(__tp.salesT||0),salesPaid=Number(__tp.salesPaid||0),buysT=Number(__tp.buysT||0),buysPaid=Number(__tp.buysPaid||0),exps=Number(__tp.exps||0),coll=Number(__tp.coll||0),supPay=Number(__tp.supPay||0),retS=Number(__tp.retS||0),retCash=Number(__tp.retCash||0);
    var netP=salesT-buysT-exps;
    out+='<div class="box"><b>حركة الفترة</b>'
     +'<div class="row"><span class="sp">المبيعات</span><b>'+money(salesT)+' ج</b></div>'
     +'<div class="row mut"><span class="sp">المحصّل من المبيعات</span><span>'+money(salesPaid)+' ج</span></div>'
     +'<div class="row"><span class="sp">المشتريات</span><b>'+money(buysT)+' ج</b></div>'
     +'<div class="row mut"><span class="sp">المدفوع للموردين</span><span>'+money(buysPaid)+' ج</span></div>'
     +'<div class="row"><span class="sp">المصروفات</span><b>'+money(exps)+' ج</b></div>'
     +'<div class="row"><span class="sp">تحصيل من العملاء (سندات)</span><b>'+money(coll)+' ج</b></div>'
     +'<div class="row mut"><span class="sp">مرتجعات مبيعات</span><span>'+money(retS)+' ج</span></div>'
     +'<div class="row mut" style="font-size:12px;padding-right:8px"><span class="sp">منها كاش</span><span>'+money(retCash)+' ج</span></div>'
     +'<div class="row" style="border-top:1px solid #e6e9f6;margin-top:6px;padding-top:6px"><span class="sp">صافي الحركة (مبيعات − مشتريات − مصروفات)</span><b>'+money(netP)+' ج</b></div>'
     +'<div class="row mut"><span class="sp">داخل الخزينة</span><span>'+money(__tp.in!=null?Number(__tp.in):(salesPaid+coll))+' ج</span></div>'
     +'<div class="row mut"><span class="sp">خارج الخزينة</span><span>'+money(__tp.out!=null?Number(__tp.out):(buysPaid+exps+supPay+retCash))+' ج</span></div>'
     +'<div class="mut" style="margin-top:8px;font-size:12px">محسوبة على مستندات الفترة (بدون الملغي): '+cnt(S.filter(function(x){return !x.cancelled}))+' بيع · '+cnt(B.filter(function(x){return !x.cancelled}))+' شراء · '+cnt(PA.filter(function(x){return !x.cancelled}))+' سند · '+cnt(EX.filter(function(x){return !x.cancelled}))+' مصروف · '+cnt(RE.filter(function(x){return (typeof retCancelled27==='function')?!retCancelled27(x):!x.cancelled}))+' مرتجع</div>'
     +'</div>';
    var best=null,first=null;
    SH.forEach(function(s){
     var tc=tsv(s.closed_at),to=tsv(s.opened_at);
     if(tc&&tc<=cutT&&s.actual_cash!=null&&(!best||tc>best.t))best={t:tc,c:Number(s.actual_cash),w:s};
     if(to&&to<=cutT&&(!first||to<first.t))first={t:to,c:Number(s.opening_cash||0),w:s};
    });
    var an=best||first||{t:0,c:0,w:null};
    function mvs(rows,fn){var s2=0;(rows||[]).forEach(function(x){var t=tsv(x.created_at);if(t<=an.t||t>cutT)return;s2+=Number(fn(x)||0)});return s2}
    function tot(rows,fn){var s2=0;(rows||[]).forEach(function(x){var t=tsv(x.created_at);if(t>cutT)return;s2+=Number(fn(x)||0)});return s2}
    var cash=Number(TRE.d.closing||0);
    var dInv=0;
    if(cutT!==Infinity&&Array.isArray(ST.mv)){var C=_pcost();ST.mv.forEach(function(m){if(tsv(m.created_at)>cutT)dInv+=Number(m.delta||0)*Number(C[m.product_id]||0)})}
    var inv=(ST.prods||[]).reduce(function(a,p){return a+Number(p.stock||0)*Number(p.cost||0)},0)-dInv;
    var recv=tot(S,function(x){return x.cancelled?0:Number(x.total||0)-Number(x.paid||0)})-tot(PA,function(x){return x.kind==='c'?x.amount:0})-tot(RE,function(x){return (x.kind==='s'&&x.refund!=='cash'&&!x.cancelled&&!x.cancelled_at&&!x.__c27)?x.total:0})+tot(OB,function(x){return (ST.custs||[]).some(function(c){return String(c.id)===String(x.party_id)})?(Number(x.amount)||0):0});
    var payCalc=tot(B,function(x){return x.cancelled?0:Number(x.total||0)-Number(x.paid||0)})-tot(PA,function(x){return x.kind==='s'?x.amount:0})-tot(RE,function(x){return ((x.kind==='b'||x.kind==='c')&&!x.cancelled&&!x.cancelled_at&&!x.__c27)?x.total:0});
    var pay=payCalc;
    if(!X.bgt){if(Array.isArray(X.sbal)&&X.sbal.length)pay=X.sbal.reduce(function(a,s){return a+Math.max(0,Number(s.balance)||0)},0);else pay=tot(B,function(x){return x.cancelled?0:Number(x.total||0)-Number(x.paid||0)})}
    var assets=cash+inv+recv,net=assets-pay;
    var prov='نفس رقم رصيد الخزنة في كشف الخزنة'+(X.bgt?' لغاية '+esc(_loc(X.bgt).replace('T',' ')):'');
    out+='<div class="box" style="background:linear-gradient(135deg,#0a0c26,#1e2380);color:#fff"><div class="mut" style="color:#bfe9d8">صافي مركز الشركة</div><div class="total" style="color:#22d3ee;font-size:30px">'+n(net)+' ج</div><div class="mut" style="color:#bfe9d8">الأصول '+n(assets)+' − الخصوم '+n(pay)+'</div></div>';
    out+='<div class="box"><div class="row"><b class="sp">الأصول</b><b>'+n(assets)+' ج</b></div><div class="row mut"><span class="sp">الكاش في الخزينة</span><span>'+n(cash)+'</span></div><div class="mut" style="font-size:12px;padding-right:8px">'+prov+'</div><div class="row mut"><span class="sp">قيمة المخزون بالتكلفة</span><span>'+n(inv)+'</span></div><div class="row mut"><span class="sp">الفلوس اللي على العملاء</span><span>'+n(recv)+'</span></div></div>';
    out+='<div class="box"><div class="row"><b class="sp">الخصوم</b><b>'+n(pay)+' ج</b></div><div class="row mut"><span class="sp">المستحق للموردين</span><span>'+n(pay)+'</span></div></div>';
    if(ST.err)out+='<div class="err">'+esc(ST.err)+'</div>';
    out+='</div>';
    return out;
   }catch(e){return '<div class="page"><h2>الميزانية العامة</h2></div>'}
  };
  try{window.__BGCLEAR=function(){CACHE=null}}catch(e){}
  try{if(A&&typeof A.tab==='function'&&!A.__bgw){var _bgT=A.tab;A.tab=function(d){try{if(!(d&&d.v==='budget'))CACHE=null}catch(e){}return _bgT.apply(this,arguments)};A.__bgw=1}}catch(e){}
  A.bgper=function(d){P.per=d.v;render()};
  A.bgapply=function(){try{var f=document.getElementById('bg_from'),t=document.getElementById('bg_to');if(f)P.from=f.value;if(t)P.to=t.value}catch(e){}render()};
 }catch(e){}
})();

/* Orvix 1 - patch146: treasury screen reads the tables directly (no treasury_ledger rpc) */
(function(){
 try{
  function ds3(d){var p=function(v){return('0'+v).slice(-2)};return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}
  function ts3(v){if(!v)return 0;var t=new Date(v).getTime();return isNaN(t)?0:t}
  function dt3(x){var v=x&&(x.d||x.created_at);if(!v)return '';try{return x.d?String(x.d).slice(0,10):window.__MKDATE(new Date(v))}catch(e){return String(v).slice(0,10)}}
  function nm(list,id){if(id==null)return '';var f=(list||[]).filter(function(c){return String(c.id)===String(id)||String(c.ledger_id)===String(id)})[0];return f?(f.name||''):''}
  function pageAll3(path){
   var PS=1000,out=[],MAX=80000,W=4;
   function one(off){return api('/rest/v1/'+path+'&limit='+PS+'&offset='+off).then(function(r){return r||[]})}
   function wave(start){
    var q=[];for(var i=0;i<W;i++)q.push(one(start+i*PS));
    return Promise.all(q).then(function(rs){
     var full=0;
     for(var i=0;i<rs.length;i++){var r=rs[i];for(var j=0;j<r.length;j++)out.push(r[j]);if(r.length>=PS)full++;else break}
     if(full<rs.length||out.length>=MAX)return out;
     return wave(start+W*PS);
    });
   }
   return one(0).then(function(first){
    for(var i=0;i<first.length;i++)out.push(first[i]);
    if(first.length<PS)return out;
    return wave(PS);
   });
  }
  var CACHE=null,BUSY=null,DENY3=[];
  try{window.__TRCLEAR=function(){CACHE=null}}catch(e){}
  function S3(n,p){
   return p.then(function(v){return v||[]}).catch(function(e){
    var m=String((e&&e.message)||e);
    if(/permission denied|42501|insufficient privilege|not allowed|row-level security|JWT/i.test(m)){if(DENY3.indexOf(n)<0)DENY3.push(n);return []}
    throw e;
   });
  }
  function build(){
   if(!(window.X&&window.X.ms==='tr'))return;
   if(document.querySelector('.page.mkwin'))return;
   DENY3=[];
   var _stale=(CACHE&&CACHE.__at&&(Date.now()-CACHE.__at)<45000)?CACHE:null;
   if(BUSY)return _stale?Promise.resolve(_stale):BUSY;
   BUSY=Promise.all([
    S3('mv',(window.rpc?window.rpc('treasury_moves',{p_from:null,p_to:null,p_limit:5000}):Promise.resolve(null))),
    S3('opening',pageAll3('opening_balance_entries?select=id,kind,party_id,amount,note,d,created_at&order=id.asc')),
    S3('shifts',(window.rpc?window.rpc('shift56_search',{p_cashier:null,p_from:null,p_to:null}).catch(function(){return window.rpc('shift54_list',{p_all:false}).then(function(r){return {rows:r||[]}})}):Promise.resolve({rows:[]})).then(function(r){return (r&&r.rows)||[]}))
   ]).then(function(a){
    CACHE={mv:(a[0]&&a[0].rows)||null,open:a[1],shifts:a[2],denied:DENY3.slice(0)};
    try{window.__TRDENY=DENY3.slice(0)}catch(e){}
    BUSY=null;CACHE.__at=Date.now();if(_stale){try{if(window.X&&window.X.ms==='tr')render()}catch(e){}}return CACHE;
   }).catch(function(e){BUSY=null;throw e});
   if(_stale)return Promise.resolve(_stale);
   return BUSY;
  }
  function openSum(C){
   var s=0,seen={};
   (C.open||[]).forEach(function(x){
    if(String(x.kind||'')!=='k')return;
    if(x.party_id&&Number(x.party_id)!==0)return;
    var a=Number(x.amount||0);
    try{seen[String(x.d||'').slice(0,10)+'|'+a]=1}catch(e){}
    s+=a;
   });
   return s;
  }
  function openInfo(C){
   var arr=[],s=0;
   (C.open||[]).forEach(function(x){
    if(String(x.kind||'')!=='k')return;
    if(x.party_id&&Number(x.party_id)!==0)return;
    arr.push({a:Number(x.amount||0),d:String(x.d||'').slice(0,10)});
    s+=Number(x.amount||0);
   });
   arr.sort(function(p,q){return String(p.d).localeCompare(String(q.d))});
   return {n:arr.length,sum:s,d:arr.map(function(x){return x.d}).join(', ')};
  }
  function moves(C){
   try{window.T253&&window.T253('moves')}catch(e){}
   if(C.mv&&C.mv.length!==undefined){var o2=[];for(var i2=0;i2<C.mv.length;i2++){var x2=C.mv[i2];o2.push({k:x2.k,a:Number(x2.a)||0,d:String(x2.d||'').slice(0,10),ref:x2.ref||'',party:x2.party||'',t:(x2.t?Date.parse(x2.t):0)})}return o2}
   var out=[];
   var _repS={};(C.colls||[]).forEach(function(c){if(c&&c.sale_no)_repS[String(c.sale_no)]=1});
   var _asg={};(C.ords||[]).forEach(function(o){if(o&&o.rep_id&&String(o.status||'')!=='delivered'&&String(o.status||'')!=='cancelled'&&String(o.status||'')!=='problem'&&String(o.status||'')!=='returned')_asg[String(o.id)]=1});
   (C.sales||[]).forEach(function(x){if(x.cancelled)return;if(x.no&&_repS[String(x.no)])return;if(x.order_id&&_asg[String(x.order_id)])return;var p=Number(x.paid||0);if(p>0)out.push({k:'sale',a:p,d:dt3(x),ref:x.no,party:nm(ST.custs,x.customer_id),t:ts3(x.created_at)})});
   (C.hands||[]).forEach(function(x){var a=Number(x.amount||0);if(!a)return;out.push({k:'deposit',a:a,d:dt3(x),ref:'توريد #'+x.id,party:'',t:ts3(x.created_at)})});
   (C.pays||[]).forEach(function(x){if(x.cancelled===true||x.cancelled_at)return;var a=Number(x.amount||0);if(!a)return;var inc=x.kind==='c';out.push({k:inc?'receipt':'pay',a:inc?a:-a,d:dt3(x),ref:x.no,party:nm(inc?ST.custs:X.sbal,x.party_id),t:ts3(x.created_at)})});
   (C.buys||[]).forEach(function(x){if(x.cancelled)return;var p=Number(x.paid||0);if(p>0)out.push({k:'buy',a:-p,d:dt3(x),ref:x.no,party:nm(X.sbal,x.supplier_id),t:ts3(x.created_at)})});
   (C.exps||[]).forEach(function(x){var a=Number(x.amount||0);if(!a)return;out.push({k:'expense',a:-a,d:dt3(x),ref:x.no,party:x.cat||'',t:ts3(x.created_at)})});
   (C.rets||[]).forEach(function(x){var t=Number(x.total||0);if(!t)return;if(x.cancelled===true||x.cancelled_at)return;
    if(x.kind==='s'&&x.refund==='cash')out.push({k:'sret',a:-t,d:dt3(x),ref:x.no,party:nm(ST.custs,x.party_id),t:ts3(x.created_at)});
    else if(x.kind==='b'&&x.refund==='cash')out.push({k:'bret',a:t,d:dt3(x),ref:x.no,party:nm(X.sbal,x.party_id),t:ts3(x.created_at)});
    else if(x.kind==='c')out.push({k:'bret',a:t,d:dt3(x),ref:x.no,party:nm(X.sbal,x.party_id),t:ts3(x.created_at)});
   });
   out.sort(function(p,q){return (p.t-q.t)||String(p.d).localeCompare(String(q.d))});
   return out;
  }
  /* v575: the treasury screen re-asked treasury_ledger on every render — 17 calls per open,
     each a full history scan. Memoise per (from,to,limit) and dedupe the in-flight call. */
  var __LGC={},__LGB={};
  function ledger(args){
    args=args||{};
    var f0=args.p_from?String(args.p_from).slice(0,10):'';
    var t0=args.p_to?String(args.p_to).slice(0,10):ds3(new Date());
    var l0=Number(args.p_limit||500)||500;
    var _k=f0+'|'+t0+'|'+l0;
    if(__LGC[_k])return Promise.resolve(__LGC[_k]);
    if(__LGB[_k])return __LGB[_k];
    var rp=(typeof window.rpc==='function')?window.rpc:null;
    if(!rp)return ledgerOld(args);
    var _p=rp('treasury_ledger',{p_from:f0||null,p_to:t0,p_limit:l0}).then(function(j){
      if(!j||j.closing==null)throw new Error('no_ledger');
      var _res={balance_all:Number(j.balance_all||0),opening:Number(j.opening||0),
              total_in:Number(j.total_in||0),total_out:Number(j.total_out||0),
              closing:Number(j.closing||0),rows:j.rows||[],from:f0,to:t0,limit:l0,
              obN:Number(j.obN||0),obD:j.obD||''};
      __LGC[_k]=_res;delete __LGB[_k];return _res;
    }).catch(function(e){
      delete __LGB[_k];
      try{window.__LOADERR='\u0643\u0634\u0641 \u0627\u0644\u062e\u0632\u064a\u0646\u0629: \u062a\u0639\u0630\u0651\u0631 \u0627\u0644\u062a\u062c\u0645\u064a\u0639 \u0645\u0646 \u0627\u0644\u0633\u064a\u0631\u0641\u0631 \u2014 '+String((e&&e.message)||e)}catch(x){}
      return ledgerOld(args);
    });
    __LGB[_k]=_p;
    return _p;
  }
  function ledgerOld(args){
   args=args||{};
   var from=args.p_from?String(args.p_from).slice(0,10):'';
   var to=args.p_to?String(args.p_to).slice(0,10):ds3(new Date());
   var lim=Number(args.p_limit||500)||500;
   var rp2=(typeof window.rpc==='function')?window.rpc:null;
   if(rp2)return Promise.all([
    rp2('treasury_moves',{p_from:from||null,p_to:to,p_limit:Math.max(lim,1000)}),
    api('/rest/v1/opening_balance_entries?select=id,kind,party_id,amount,note,d,created_at&order=id.asc').catch(function(){return []})
   ]).then(function(a){
    var j=a[0]||{},ob=a[1]||[],obR=[];
    ob.forEach(function(x){if(String(x.kind||'')!=='k')return;if(x.party_id&&Number(x.party_id)!==0)return;obR.push({a:Number(x.amount||0),d:String(x.d||'').slice(0,10)})});
    obR.sort(function(p,q){return String(p.d).localeCompare(String(q.d))});
    var opening=Number(j.opening||0),mv=(j.rows||[]),rows=[],b=opening;
    for(var i=0;i<mv.length;i++){var r=mv[i];b+=Number(r.a||0);rows.push({kind:r.k,amt:Number(r.a||0),d:String(r.d||'').slice(0,10),ref:r.ref||'',party:r.party||'',bal:b})}
    if(rows.length>lim)rows=rows.slice(rows.length-lim);
    var cl=opening+Number(j.net||0);
    return {balance_all:cl,opening:opening,total_in:Number(j.total_in||0),total_out:Number(j.total_out||0),closing:cl,rows:rows,from:from,to:to,limit:lim,obN:obR.length,obD:obR.map(function(x){return x.d}).join(', ')};
   });
   return build().then(function(C){
    var all=moves(C),opening=openSum(C),obi=openInfo(C),inP=[];
    all.forEach(function(r){
     if(!r.d)return;
     if(from&&r.d<from){opening+=r.a;return}
     if(r.d>to)return;
     inP.push(r);
    });
    var bal=opening,tin=0,tout=0;
    inP.forEach(function(r){bal+=r.a;if(r.a>0)tin+=r.a;else tout+=-r.a});
    var rows=[],b=opening;
    inP.forEach(function(r){b+=r.a;rows.push({kind:r.k,amt:r.a,d:r.d,ref:r.ref,party:r.party,bal:b})});
    if(rows.length>lim)rows=rows.slice(rows.length-lim);
    return {balance_all:bal,opening:opening,total_in:tin,total_out:tout,closing:bal,rows:rows,from:from,to:to,limit:lim,obN:obi.n,obD:obi.d};
   });
  }
  function _trNote(){
   try{
    var D=(window.__TRDENY||[]);
    if(!D.length)return;
    var h3=[].slice.call(document.querySelectorAll('.app h3')).filter(function(x){return /كشف الخزنة/.test(x.textContent||'')})[0];
    if(!h3||document.getElementById('trdeny1'))return;
    var NM={sales:'المبيعات',buys:'المشتريات',payments:'السندات',expenses:'المصروفات',returns:'المرتجعات',opening:'الأرصدة الافتتاحية',shifts:'الورديات',colls:'تحصيلات المناديب',hands:'توريدات المناديب'};
    var d=document.createElement('div');d.id='trdeny1';d.className='box';d.style.padding='10px 14px';d.style.marginBottom='8px';
    d.innerHTML='<div class="mut" style="font-size:12px">'+D.map(function(x){return esc(NM[x]||x)+' مش متاحة لصلاحيتك'}).join('<br>')+'</div><div class="mut" style="font-size:11px;margin-top:4px">الكشف ماشي بالباقي.</div>';
    h3.parentNode.insertBefore(d,h3);
   }catch(e){}
  }
  try{new MutationObserver(_trNote).observe(document.body,{childList:true,subtree:true})}catch(e){}
  setTimeout(_trNote,300);
  window.__TRLED=function(from,to,lim){var o={p_from:from||null,p_to:to||null,p_limit:lim||500};var f=(typeof rpcB==='function')?rpcB:null;if(!f)return ledger(o);return f('treasury_ledger',o).catch(function(){return ledger(o)})};
  /* v577: the opening balance is a constant between writes — memoise it and dedupe the in-flight call
   so a render cannot start another treasury_ledger round. */
  var __TRO={v:null,at:0,busy:null};
  window.__TROPEN=function(){
   var _now=Date.now();
   if(__TRO.v!==null&&_now-__TRO.at<60000)return Promise.resolve(__TRO.v);
   if(__TRO.busy)return __TRO.busy;
   var f=(typeof rpcB==='function')?rpcB:null;
   var p=(!f)?build().then(function(C){return openSum(C)}):f('treasury_ledger',{p_from:null,p_to:null,p_limit:1}).then(function(r){return Number((r&&r.ob_sum)||0)}).catch(function(){return build().then(function(C){return openSum(C)})});
   __TRO.busy=p.then(function(v){__TRO.v=v;__TRO.at=Date.now();__TRO.busy=null;return v},function(e){__TRO.busy=null;throw e});
   return __TRO.busy;
  };
  var rpcB=window.rpc;
  window.rpc=function(name,args){
   try{
    if(name==='treasury_ledger')return rpcB('treasury_ledger',args);
    if(name==='get_opening'&&args&&String(args.p_kind)==='k'&&(!args.p_party||Number(args.p_party)===0)){
     return rpcB('treasury_ledger',{p_from:null,p_to:null,p_limit:1}).then(function(r){return {amount:Number((r&&r.ob_sum)||0)}}).catch(function(){return build().then(function(C){return {amount:openSum(C)}})});
    }
   }catch(e){}
   return rpcB.apply(this,arguments);
  };
 }catch(e){}
})();

/* Orvix 1 - patch147: hide the bottom bar while the side menu is open; stop duplicate customers */
(function(){
 try{
  var st=document.createElement('style');
  st.id='mkdrawer148';
  st.textContent='@media (max-width:1023px){body.mkdrawer148 .ovbn{display:none!important}}';
  document.head.appendChild(st);
  function sync(){
   try{
    var open=!!document.querySelector('.dov');
    var b=document.body;
    if(!b)return;
    if(open){if(!b.classList.contains('mkdrawer148'))b.classList.add('mkdrawer148')}
    else if(b.classList.contains('mkdrawer148'))b.classList.remove('mkdrawer148');
   }catch(e){}
  }
  try{new MutationObserver(sync).observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
  setInterval(sync,500);
  sync();
 }catch(e){}

 try{
  var rawF=window.fetch;
  var inflight={};
  var doneMap={};
  function digits(v){return String(v==null?'':v).replace(/[^0-9]/g,'')}
  function custs(){try{return (window.ST&&window.ST.custs)||[]}catch(e){return []}}
  function findDup(b){
   var ph=digits(b&&b.phone),nm=String((b&&b.name)||'').trim();
   if(!ph&&!nm)return null;
   var list=custs();
   for(var i=0;i<list.length;i++){
    var c=list[i]||{};
    var cp=digits(c.phone);
    if(ph&&cp&&cp===ph)return c;
    if(!ph&&nm&&String(c.name||'').trim()===nm)return c;
   }
   return null;
  }
  function shim(t,status,ok){
   return {ok:ok,status:status,
    text:function(){return Promise.resolve(t)},
    json:function(){try{return Promise.resolve(JSON.parse(t))}catch(e){return Promise.resolve(null)}},
    headers:{get:function(){return null}}};
  }
  window.fetch=function(u,o){
   try{
    var s=typeof u==='string'?u:((u&&u.url)||'');
    if(o&&String(o.method||'').toUpperCase()==='POST'&&/\/rest\/v1\/customers(\?|$)/.test(s)){
     var body=typeof o.body==='string'?o.body:'';
     var key='c:'+body;
     var d0=doneMap[key];
     if(d0&&Date.now()-d0.at<8000)return d0.rep;
     if(inflight[key])return inflight[key].rep;
     var b={};
     try{b=JSON.parse(body)||{}}catch(e){}
     var dup=findDup(b);
     if(dup){
      var err=new Error('العميل «'+String(dup.name||'')+'» موجود بالفعل بنفس الاسم أو الرقم. اختاره من القائمة.');
      err.status=409;err.dup=dup;
      return Promise.reject(err);
     }
     var pr=rawF.apply(window,arguments);
     var first=pr.then(function(r){try{return r.clone()}catch(e){return r}});
     var rep=pr.then(function(r){
      return r.text().then(function(t){
       try{
        var rows=JSON.parse(t);
        var row=rows&&rows[0];
        if(row&&row.id!=null){
         var L=custs();
         if(!L.some(function(c){return String(c.id)===String(row.id)}))L.push(row);
        }
       }catch(e){}
       return shim(t,r.status,r.ok);
      });
     });
     inflight[key]={rep:rep};
     var clr=function(){try{delete inflight[key]}catch(e){}};
     pr.then(function(){doneMap[key]={at:Date.now(),rep:rep};clr()},clr);
     return first;
    }
   }catch(e){}
   return rawF.apply(window,arguments);
  };
 }catch(e){}
})();

/* Orvix 1 - patch148: admin switch for units_v1 inside the units screen */
(function(){
 try{
  var u0=window.unitsTab94;
  if(typeof u0!=='function')return;
  window.unitsTab94=function(){
   var h=u0.apply(this,arguments);
   try{
    if(!h||h.indexOf('الوحدات')<0)return h;
    var on=!!window.__UN95READY;
    var box='<div class="box"><div class="row"><b class="sp">البيع بالوحدات</b><b style="color:'+(on?'#0f9d58':'#b91c1c')+'">'+(on?'شغال':'مقفول')+'</b></div>'
     +'<div class="mut" style="font-size:12px;margin-top:6px">'+(on?'الكاشير بيختار الوحدة (كرتونة/دستة/قطعة) في سطر البيع، والفاتورة بتتسجل بالوحدة.':'البيع دلوقتي بالقطعة/الكرتونة بس. لما يتشغّل، أي وحدة متعرّفة على الصنف تبقى قابلة للبيع.')+'</div>'
     +(on?'<button class="btn ghost" style="margin-top:8px" data-a="unflag95" data-v="off">إيقاف البيع بالوحدات</button>':'<button class="btn am" style="margin-top:8px" data-a="unflag95" data-v="on">تشغيل البيع بالوحدات</button>')
     +'</div>';
    var i=h.indexOf('</h2>');
    if(i<0)return h;
    return h.slice(0,i+5)+box+h.slice(i+5);
   }catch(e){return h}
  };
 }catch(e){}
})();

/* patch149: units v2 - up to 3 units per product, names list only, chain factors */
(function(){
 try{
  var U3=window.__U3=window.__U3||{pid:null,rows:[],busy:false,err:'',msg:'',pending:null};
  function e3(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  var DEF={c:'كرتونة',b:'علبة',p:'قطعة',dz:'دستة'};
  function defName(c){return DEF[c]||c}
  function ulist(){
   var l=((window.__UN&&window.__UN.list)||[]).filter(function(u){return u&&u.code&&u.active!==false});
   if(!l.length)l=[{code:'c',name:'كرتونة'},{code:'b',name:'علبة'},{code:'p',name:'قطعة'}];
   return l;
  }
  function nm(c){var u=ulist().filter(function(x){return x.code===c})[0];return u?(u.name||defName(u.code)):defName(c)}
  function num(v){var x=parseFloat(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(x)?x:null}
  function chain(rows){
   var n=rows.length,pcs=[],i;
   if(!n)return [];
   pcs[n-1]=1;
   for(i=n-2;i>=0;i--)pcs[i]=pcs[i+1]*(num(rows[i+1].f)||1);
   return pcs;
  }
  function sumText(rows){
   var pcs=chain(rows),n=rows.length;
   if(!n)return '';
   if(n===1)return 'الوحدة: '+nm(rows[0].unit);
   var s=nm(rows[0].unit);
   for(var i=1;i<n;i++)s+=' = '+(i===n-1?pcs[0]+' '+nm(rows[i].unit):(num(rows[i].f)||1)+' '+nm(rows[i].unit));
   return s;
  }
  function stash(){
   try{
    var p=window.ST&&ST.edit;if(!p)return;
    var g=function(id){var x=document.getElementById(id);return x?x.value:null},v;
    if((v=g('e_name'))!==null)p.name=v;
    if((v=g('e_cost'))!==null)p.cost=v;
    if((v=g('e_min'))!==null)p.min_stock=v;
    if((v=g('e_bc'))!==null)p.barcode=v;
    if((v=g('e_desc'))!==null)p.description=v;
    if((v=g('e_stock'))!==null)p.stock_open=v;
    if((v=g('e_adj'))!==null)p.adj=v;
    if((v=g('e_exp'))!==null)p.exp=v;
    if((v=g('e_stock_wh'))!==null)p.stock_wh=v;
    if((v=g('e_cat'))!==null&&v)p.cat=v;
   }catch(e){}
  }
  function readDom(){
   (U3.rows||[]).forEach(function(r,i){
    var s=document.getElementById('u3_n_'+i),p=document.getElementById('u3_p_'+i),f=document.getElementById('u3_f_'+i);
    if(s&&s.value)r.unit=s.value;
    if(p)r.price=p.value;
    if(f)r.f=f.value;
   });
  }
  function seed(p){
   var per=Number(p&&p.per||1),rows=[];
   if(per>1){rows.push({unit:'c',price:(p.carton_price||''),f:''});rows.push({unit:'p',price:(p.piece_price||''),f:per});}
   else{rows.push({unit:'c',price:(p.carton_price||''),f:''});}
   return rows;
  }
  function load(pid,p){
   if(U3.pid===pid)return;
   U3.pid=pid;U3.busy=true;U3.err='';U3.msg='';U3.rows=[];
   api('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.'+encodeURIComponent(pid)).then(function(r){
    var rows=(r||[]).filter(function(x){return x.active!==false}).sort(function(a,b){return Number(b.pieces||0)-Number(a.pieces||0)});
    U3.rows=rows.map(function(x,i){
     var prev=rows[i-1];
     return {unit:x.unit,price:(x.price==null?'':x.price),f:(i===0?'':(Number(prev.pieces||1)/Number(x.pieces||1)))};
    });
    if(!U3.rows.length){U3.rows=seed(p);U3.basePcs=Number(p&&p.per||1)||1}
    else{U3.basePcs=Number((rows[rows.length-1]||{}).pieces||1)||1}
    U3.busy=false;
   }).catch(function(e){U3.busy=false;U3.err=String(e&&e.message||e);U3.rows=seed(p)})
   .then(function(){try{render()}catch(x){}});
  }
  window.UNITSBLOCK=function(p){
   var pid=p&&p.id?p.id:null;
   if(pid)load(pid,p);
   else if(p&&!p.__u3s){p.__u3s=1;U3.pid=null;U3.rows=seed(p);U3.basePcs=Number(p&&p.per||1)||1;}
   var rows=(U3.rows&&U3.rows.length)?U3.rows:(pid?[]:seed(p));
   if(!rows.length&&!U3.busy){rows=seed(p);U3.rows=rows}
   var h='<div class="box" style="margin-top:10px;background:#f6f7fb">';
   h+='<div class="row"><span class="sp" style="font-weight:bold">وحدات الصنف</span><b class="mut" style="font-size:12px">3 كحد أقصى</b></div>';
   h+='<div class="mut" style="font-size:12px;margin:4px 0 8px">اسم كل وحدة من «إدارة الوحدات»، وسعرها، وكام وحدة من اللي تحتها فيها.</div>';
   if(U3.err)h+='<div class="err">'+e3(U3.err)+'</div>';
   if(!rows.length){h+='<div class="mut">جاري تحميل وحدات الصنف...</div></div>';return h}
   rows.forEach(function(r,i){
    var t=i===0?'الوحدة الأولى':(i===1?'الوحدة التانية':'الوحدة التالتة');
    h+='<div style="margin-top:8px;padding:10px;background:#fff;border:1px solid #e5e7f0;border-radius:12px">';
    h+='<div class="row"><b class="sp">'+t+'</b>'+(i>0?'<button type="button" class="btn ghost" style="width:34px;padding:0;height:32px" onclick="try{__U3.rm('+i+')}catch(e){}">✕</button>':'')+'</div>';
    h+='<div class="row" style="gap:6px">';
    h+='<div class="sp"><label class="lbl" style="margin-top:0">الوحدة</label><select id="u3_n_'+i+'">'+ulist().map(function(u){return '<option value="'+e3(u.code)+'"'+(u.code===r.unit?' selected':'')+'>'+e3(u.name||defName(u.code))+'</option>'}).join('')+'</select></div>';
    h+='<div style="width:100px"><label class="lbl" style="margin-top:0">السعر ('+e3(nm(r.unit))+')</label><input id="u3_p_'+i+'" inputmode="decimal" value="'+e3(r.price)+'" placeholder="0"></div>';
    h+='</div>';
    if(i>0){
     h+='<div style="margin-top:8px">';
     h+='<label class="lbl" style="margin-top:0">كم '+e3(nm(r.unit))+' في '+e3((function(s){return /^ال/.test(s)?s:'ال'+s})(nm(rows[i-1].unit)))+'؟</label>';
     h+='<input id="u3_f_'+i+'" inputmode="numeric" value="'+e3(r.f)+'" placeholder="مثال: 12">';
     h+='</div>';
    }
    h+='</div>';
   });
   h+='<div class="mut" id="u3_sum" style="font-size:12px;margin-top:8px">'+e3(sumText(rows))+'</div>';
   if(rows.length<3)h+='<button type="button" class="btn ghost" style="width:auto;padding:8px 14px;margin-top:8px" onclick="try{__U3.add()}catch(e){}">+ وحدة</button>';
   h+='<div class="row" style="gap:8px;margin-top:8px"><button type="button" class="btn am" style="width:auto;padding:10px 16px" onclick="try{__U3.save()}catch(e){}">حفظ الوحدات</button></div>';
   if(U3.msg)h+='<div class="mut" style="margin-top:6px">'+e3(U3.msg)+'</div>';
   h+='</div>';
   return h;
  };
  function absNow(){
   var rows=U3.rows||[],n=rows.length,out=[];
   if(!n)return out;
   out[n-1]=Number(U3.basePcs||1)||1;
   for(var i=n-2;i>=0;i--)out[i]=out[i+1]*(num(rows[i+1].f)||1);
   return out;
  }
  function setF(rows,abs){
   rows.forEach(function(r,j){r.f=(j===0?'':String(Math.round(((abs[j-1]||1)/(abs[j]||1))*1000)/1000))});
  }
  U3.add=function(){
   readDom();stash();
   if(!U3.rows||!U3.rows.length){U3.rows=[{unit:'c',price:'',f:''}];U3.basePcs=1}
   if(U3.rows.length>=3)return;
   var abs=absNow();
   var used=U3.rows.map(function(r){return r.unit});
   var pick=ulist().filter(function(u){return used.indexOf(u.code)<0})[0]||ulist()[0];
   var lastAbs=abs.length?abs[abs.length-1]:1;
   U3.rows.push({unit:pick.code,price:'',f:''});
   U3.basePcs=1;
   U3.msg='';
   try{render()}catch(e){}
  };
  U3.rm=function(i){
   readDom();stash();
   var rows=(U3.rows||[]).slice(),abs=absNow();
   if(i<0||i>=rows.length)return;
   rows.splice(i,1);abs.splice(i,1);
   if(!rows.length){rows=[{unit:'c',price:'',f:''}];abs=[1]}
   U3.basePcs=abs[abs.length-1]||1;
   setF(rows,abs);
   U3.rows=rows;U3.msg='';try{render()}catch(e){}
  };
  U3.save=function(){
   readDom();stash();
   var rows=(U3.rows||[]).slice(0,3),pcs=absNow();
   if(!rows.length){U3.err='حدد وحدة واحدة على الأقل';return render()}
   var out=rows.map(function(r,i){return {unit:r.unit,pieces:pcs[i],price:(num(r.price)==null?null:num(r.price)),active:true}});
   var pid=U3.pid||((window.ST&&ST.edit&&ST.edit.id)||null);
   var top=rows[0].unit,last=rows[rows.length-1].unit,tp=num(rows[0].price),lp=num(rows[rows.length-1].price);
   var body={};
   if(top==='c'){var _pi89=-1;for(var _j89=0;_j89<rows.length;_j89++)if(String(rows[_j89].unit)==='p'){_pi89=_j89;break}body.per=(_pi89>=0?Math.round((pcs[0]/(pcs[_pi89]||1))*1000)/1000:pcs[0]);if(tp!=null)body.carton_price=tp}
   var _pp91=null,_prow91=-1,_i91;for(_i91=0;_i91<rows.length;_i91++)if(String(rows[_i91].unit)==='p'){_prow91=_i91;break}
   if(_prow91>=0){var _pv91=num(rows[_prow91].price);if(_pv91!=null&&_pv91>0)_pp91=_pv91}
   if(_pp91==null){var _cp91=(body.carton_price!=null?body.carton_price:tp),_pr91=Number(body.per);if(_cp91!=null&&_pr91>1)_pp91=Math.round(_cp91/_pr91*100)/100}
   if(_pp91!=null)body.piece_price=_pp91;
   var hp=document.getElementById('e_pp'),hc=document.getElementById('e_cp'),hr=document.getElementById('e_per');
   void 0;
   void 0;
   void 0;
   if(!pid){U3.pending={rows:out,rows0:rows};U3.msg='هتتحفظ مع الصنف';return render()}
   U3.busy=true;U3.err='';U3.msg='';
   rpc('admin_save_product_units',{p_pid:Number(pid),p_rows:out}).then(function(){
    if(Object.keys(body).length)api('/rest/v1/products?id=eq.'+encodeURIComponent(pid),{method:'PATCH',body:body}).then(function(){U3.patchErr=0}).catch(function(e){U3.patchErr=1;window.__LOADERR='وحدات الصنف اتحفظت، لكن سعر/حجم الكرتونة في الصنف ماتحدثش ('+String((e&&e.message)||e||'')+')';try{toast('تحذير: بيانات الكرتونة في الصنف ماتحدثتش')}catch(x){}});
    try{if(window.__PU95)window.__PU95.map={}}catch(e){};try{if(window.__UC84&&window.__UC84.reload)window.__UC84.reload()}catch(e){}
    try{(window.ST.prods||[]).forEach(function(pp){if(String(pp.id)===String(pid)){if(body.per)pp.per=body.per;if(body.carton_price!=null)pp.carton_price=body.carton_price;if(body.piece_price!=null)pp.piece_price=body.piece_price}})}catch(e){}
    U3.busy=false;U3.msg='اتحفظت وحدات الصنف';U3.pid=pid;try{verify89(pid,out).then(function(miss){if(!miss)return;U3.msg='الوحدات اتحفظت ما عدا: '+miss.map(function(r){return nm(r.unit)}).join('، ')+' — جرّب تحفظ تاني';try{render()}catch(e){}})}catch(e){}try{window.__PU95&&(window.__PU95.map={})}catch(e){};
   }).catch(function(e){U3.busy=false;U3.err=String(e&&e.message||e)})
   .then(function(){try{render()}catch(x){}});
  };
  function verify89(pid,rows){
   try{
    return api('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.'+encodeURIComponent(pid)).then(function(got){
     var have={};(got||[]).filter(function(x){return x.active!==false}).forEach(function(x){have[String(x.unit)]=1});
     var miss=(rows||[]).filter(function(r){return !have[String(r.unit)]});
     if(!miss.length)return null;
     var ins=miss.map(function(r){return {product_id:Number(pid),unit:r.unit,pieces:r.pieces,price:r.price,active:true}});
     return api('/rest/v1/product_units',{method:'POST',body:ins}).then(function(){return null}).catch(function(){return miss});
    }).catch(function(){return null});
   }catch(e){return null}
  }
  window.__U3VERIFY89=verify89;
  U3.applyTo=function(id){
   var p=U3.pending;if(!p||!id)return;
   U3.pending=null;U3.pid=id;U3.rows=p.rows0;
   return rpc('admin_save_product_units',{p_pid:Number(id),p_rows:p.rows}).then(function(){U3.saveErr=0}).catch(function(e){U3.saveErr=1;window.__LOADERR='وحدات الصنف الجديد ماتحفظتش ('+String((e&&e.message)||e||'')+')';try{toast('تحذير: وحدات الصنف الجديد ماتحفظتش')}catch(x){}});
  };
  function collect(){
   if(U3.pid)return;
   readDom();stash();
   var rows=(U3.rows||[]).slice(0,3);if(!rows.length)return;
   var pcs=chain(rows);
   var out=rows.map(function(r,i){return {unit:r.unit,pieces:pcs[i],price:(num(r.price)==null?null:num(r.price)),active:true}});
   var top=rows[0].unit,last=rows[rows.length-1].unit,tp=num(rows[0].price),lp=num(rows[rows.length-1].price);
   var hp=document.getElementById('e_pp'),hc=document.getElementById('e_cp'),hr=document.getElementById('e_per');
   void 0;
   void 0;
   void 0;
   U3.pending={rows:out,rows0:rows};
  }
  U3.collect=collect;
  try{var _A=window.__MK_A;if(_A&&_A.saveprod&&!_A.__u3wrap){var _sp=_A.saveprod;_A.saveprod=function(){try{collect()}catch(e){};return _sp.apply(this,arguments)};_A.__u3wrap=1}}catch(e){}
  document.addEventListener('input',function(ev){
   var t=ev.target;if(!t||!t.id)return;
   if(t.id.indexOf('e_')===0||t.id.indexOf('u3_')===0)stash();
   if(t.id.indexOf('u3_')!==0)return;
   readDom();var el=document.getElementById('u3_sum');if(el)el.textContent=sumText(U3.rows);
  });
  document.addEventListener('change',function(ev){
   var t=ev.target;if(!t||!t.id)return;
   if(t.id.indexOf('e_')===0||t.id.indexOf('u3_')===0)stash();
   if(t.id.indexOf('u3_')!==0)return;
   readDom();
   if(t.id.indexOf('u3_n_')===0){try{render()}catch(e){return}}
   var el=document.getElementById('u3_sum');if(el)el.textContent=sumText(U3.rows);
  });
  /* units management tab: names only */
  window.__UN2TAB=function(){
   var U=window.__UN||{list:[],used:{},loaded:false,busy:false,err:'',msg:'',editing:null};
   if(!U.loaded&&!U.busy&&!U.err&&typeof U.load==='function')U.load();
   var _w370=(window.__UCM370?window.__UCM370():'');
   var list=(U.list||[]).filter(function(u){return u.active!==false}).slice().sort(function(a,b){return (a.sort_no||0)-(b.sort_no||0)});
   var h='<div class="page">'+_w370;
   h+='<div class="box" style="padding:14px"><div style="display:flex;align-items:center;gap:10px">';
   h+='<div style="flex:1;min-width:0"><div style="font-weight:bold;font-size:16px">إدارة الوحدات</div>';
   h+='<div class="mut" style="font-size:12px;margin-top:3px">أسماء الوحدات اللي بتختار منها في نموذج الصنف. عدد القطع بيتحدد جوه كل صنف.</div></div>';
   h+='<span style="background:#eef1ff;color:#1e2380;font-weight:bold;font-size:12px;padding:6px 12px;border-radius:20px;white-space:nowrap">'+list.length+' وحدات</span>';
   h+='</div></div>';
   if(U.err)h+='<div class="box" style="margin-top:10px"><div class="err">'+e3(U.err)+'</div></div>';
   if(!U.loaded){h+='<div class="box" style="margin-top:10px"><div class="mut">جاري تحميل الوحدات...</div></div>';}
   else if(!list.length){h+='<div class="box" style="margin-top:10px;text-align:center;padding:26px 14px"><div style="font-size:30px;line-height:1">📦</div><div class="mut" style="margin-top:8px">مفيش وحدات لسه</div><div class="mut" style="font-size:12px">ابدأ بإضافة «كرتونة» و«علبة» و«قطعة».</div></div>';}
   else{
    h+='<div class="box" style="margin-top:10px;padding:6px 12px">';
    list.forEach(function(u,idx){
     var _usedRaw=(window.__UC84&&window.__UC84.usedOf(u.code)!=null)?window.__UC84.usedOf(u.code):((U.used&&U.used[u.code])||null);
     var used=(_usedRaw==null?-1:Number(_usedRaw)||0);
     var nmz=u.name||defName(u.code);
     h+='<div style="display:flex;align-items:center;gap:10px;padding:12px 0'+(idx<list.length-1?';border-bottom:1px solid #eef0f6':'')+'">';
     h+='<div style="width:36px;height:36px;border-radius:11px;background:#f2f4fb;color:#1e2380;font-weight:bold;font-size:14px;display:flex;align-items:center;justify-content:center;flex:0 0 auto">'+e3(String(nmz).slice(0,1))+'</div>';
     h+='<div style="flex:1;min-width:0"><div style="font-weight:bold;font-size:14px;display:flex;align-items:center;gap:6px">'+e3(nmz);
     if(u.is_base)h+='<span style="background:#eaf7ee;color:#0f9d58;font-size:10.5px;font-weight:bold;padding:2px 8px;border-radius:12px">الأساس</span>';
     h+='</div><div class="mut" style="font-size:11.5px;margin-top:2px">'+(used<0?'جاري حساب الاستخدام…':(used>0?('مستخدمة في '+used+' صنف'):'مش مستخدمة في أي صنف'))+'</div></div>';
     h+='<button type="button" class="btn ghost" style="width:auto;padding:7px 12px;font-size:12px;flex:0 0 auto" onclick="try{__UN2.edit(\''+e3(u.code)+'\')}catch(e){}">تعديل</button>';
     if(!u.is_base)h+='<button type="button" class="btn ghost" style="width:auto;padding:7px 12px;font-size:12px;color:#b91c1c;border-color:#f3d6d6;flex:0 0 auto" onclick="try{__UN.del(\''+e3(u.code)+'\','+used+')}catch(e){}">حذف</button>';
     h+='</div>';
    });
    h+='</div>';
   }
   var ed=U.editing;
   if(ed){
    var code=ed.new?('u'+Math.random().toString(36).slice(2,6)):ed.code;
    h+='<div class="box" style="margin-top:10px;padding:14px;background:#f7f8fd">';
    h+='<div style="font-weight:bold;font-size:14px;margin-bottom:10px">'+(ed.new?'وحدة جديدة':'تعديل اسم الوحدة')+'</div>';
    h+='<label class="lbl">اسم الوحدة</label><input id="u_name" value="'+e3(ed.name||'')+'" placeholder="مثال: دستة">';
    h+='<input type="hidden" id="u_code" value="'+e3(code)+'"><input type="hidden" id="u_pieces" value="1">';
    h+='<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="btn am" style="flex:1" onclick="try{__UN.save()}catch(e){}">حفظ</button><button type="button" class="btn ghost" style="flex:0 0 90px" onclick="try{__UN.cancel()}catch(e){}">إلغاء</button></div>';
    h+='</div>';
   }else{
    h+='<button type="button" class="btn am" style="margin-top:12px" onclick="try{__UN2.add()}catch(e){}">+ إضافة وحدة</button>';
   }
   if(U.msg)h+='<div class="mut" style="margin-top:10px;text-align:center">'+e3(U.msg)+'</div>';
   h+='</div>';
   var on=!!window.__UN95READY;
   h+='<div class="box" style="margin-top:10px;padding:14px"><div class="row"><b class="sp" style="font-size:13px">البيع بالوحدات</b><b style="font-size:12px;color:'+(on?'#0f9d58':'#b91c1c')+'">'+(on?'شغال':'مقفول')+'</b></div>';
   h+='<div class="mut" style="font-size:12px;margin-top:6px">'+(on?'الكاشير بيختار الوحدة في سطر البيع، والفاتورة بتتحسب بسعر الوحدة.':'البيع بيستخدم سعر القطعة/الكرتونة القديم.')+'</div>';
   h+='<button type="button" class="btn ghost" style="margin-top:8px" data-a="unflag95" data-v="'+(on?'off':'on')+'">'+(on?'إيقاف البيع بالوحدات':'تشغيل البيع بالوحدات')+'</button>';
   h+='</div>';
   h+='</div>';
   return h;
  };
  window.__UN2={add:function(){var U=window.__UN;if(!U)return;U.msg='';U.err='';U.editing={new:true,code:'',name:'',pieces:1,active:true};try{render()}catch(e){}},
   edit:function(code){var U=window.__UN;if(!U)return;var u=(U.list||[]).filter(function(x){return x.code===code})[0];if(!u)return;U.msg='';U.err='';U.editing={new:false,code:u.code,name:u.name||'',pieces:1,active:u.active!==false};try{render()}catch(e){}}};
  window.unitsTab94=function(){return window.__UN2TAB()};
 }catch(e){}
})();

/* patch150: units in sale/buy/count screens - product units only, count-in-units chips */
(function(){
 try{
  var MK=window.__MK||{};var ST=MK.ST||window.ST;var X=MK.X||window.X;
  function e4(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function nm(code){
   var l=(window.__UN&&window.__UN.list)||[];
   var u=l.filter(function(x){return x.code===code})[0];
   if(u&&u.name)return u.name;
   if(code==='p')return 'قطعة';
   if(code==='c')return 'كرتونة';
   if(code==='b')return 'علبة';
   return code;
  }
  function prod(pid){return ((ST&&ST.prods)||[]).filter(function(x){return String(x.id)===String(pid)})[0]}
  function mapOf(){if(!window.__PU95)window.__PU95={map:{},busy:{},cur:'p'};return window.__PU95}
  function fetchPU(p){
   var C=mapOf(),k=String(p.id);
   if(C.map[k]!==undefined)return C.map[k];
   /* v576: this used to fire one request PER PRODUCT and call render() on every reply.
      With 154 products on the count screen that was ~154 requests and ~154 full re-renders
      (the ~900 mutations/s shake). One table read fills the whole map, then a single render. */
   if(C.all!==1&&typeof api==='function'){
    C.all=1;
    api('/rest/v1/product_units?select=unit,pieces,price,active,product_id&limit=4999').then(function(rows){
     var by={};
     (rows||[]).forEach(function(r){if(!r||r.active===false)return;var pid=String(r.product_id);(by[pid]=by[pid]||[]).push(r)});
     Object.keys(by).forEach(function(pid){C.map[pid]=by[pid]});
     try{((window.ST&&ST.prods)||[]).forEach(function(pp){var kk=String(pp.id);if(C.map[kk]===undefined)C.map[kk]=[]})}catch(e){}
     C.all=2;
     try{render()}catch(e){}
    }).catch(function(e){C.all=0;window.__LOADERR='وحدات الأصناف مش متاحة — '+String((e&&e.message)||e||'')+' — أرصدة المخزون ناقصة'});
   }
   return undefined;
  }
  function unitsOf(p){
   if(!p)return [];
   var C=mapOf(),k=String(p.id),rows=C.map[k];
   if(rows===undefined){fetchPU(p);return null}
   if(rows&&rows.length){
    return rows.slice().sort(function(a,b){return Number(b.pieces||0)-Number(a.pieces||0)}).map(function(x){return {unit:x.unit,pieces:Number(x.pieces)||1}});
   }
   var per=Number(p.per||1),out=[];
   if(per>1)out.push({unit:'c',pieces:per});
   out.push({unit:'p',pieces:1});
   return out;
  }
  window.__U4={unitsOf:unitsOf,nm:nm};
  window.unitsChips95=function(l,kind,i){
   var p=prod(l.pid);
   var list=unitsOf(p);
   if(list===null)list=(l.u==='c'?[{unit:'c',pieces:Number(p&&p.per||1)},{unit:'p',pieces:1}]:[{unit:'p',pieces:1}]);
   if(!list.length)list=[{unit:'p',pieces:1}];
   var cur=l.u;
   if(!list.some(function(x){return x.unit===cur}))cur=list[0].unit;
   return list.map(function(x){
    return '<button class="'+(x.unit===cur?'on':'')+'" data-a="xu" data-k="'+kind+'" data-i="'+i+'" data-u="'+x.unit+'">'+e4(nm(x.unit))+'</button>';
   }).join('');
  };
  function injectCount(){
   try{
    return;
    if(!ST||ST.tab!=='count')return;
    if(document.querySelector('input[data-ch^="cntu:"]'))return;
    if(X&&X.csub==='log')return;
    var inputs=[].slice.call(document.querySelectorAll('input[data-ch^="cnt"]'));
    var seen={};
    inputs.forEach(function(inp){
     var dc=inp.getAttribute('data-ch')||'';
     var m=dc.match(/^cnt[c|p]?:([^:]+)$/); if(!m)return;
     var pid=m[1];
     if(seen[pid])return; seen[pid]=1;
     var box=inp.closest?inp.closest('.box'):null;
     if(!box||box.getAttribute('data-cnt4'))return;
     var p=prod(pid);if(!p)return;
     var list=unitsOf(p);
     if(list===null)return;
     var per=Number(p.per||1);
     box.setAttribute('data-cnt4','1');
     var d=document.createElement('div');
     d.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;width:100%';
     var lab=document.createElement('div');
     lab.className='mut';lab.style.cssText='font-size:11px;width:100%';lab.textContent='عدّ سريع بالوحدة:';
     d.appendChild(lab);
     function curPieces(){
      var ci=box.querySelector('input[data-ch="cntc:'+pid+'"]'),pi=box.querySelector('input[data-ch="cntp:'+pid+'"]'),si=box.querySelector('input[data-ch="cnt:'+pid+'"]');
      var v=(X&&X.cnt)?X.cnt[pid]:undefined,k=Number(v);
      if(v!==undefined&&v!==''&&isFinite(k))return k;
      if(ci&&pi&&per>1)return (Number(ci.value)||0)*per+(Number(pi.value)||0);
      if(si)return Number(si.value)||0;
      return 0;
     }
     function writePieces(total){
      try{if(X){X.cnt=X.cnt||{};X.cnt[pid]=String(total)}}catch(e){}
      try{
       var q1=box.querySelector('input[data-ch="cntc:'+pid+'"]'),q2=box.querySelector('input[data-ch="cntp:'+pid+'"]'),q3=box.querySelector('input[data-ch="cnt:'+pid+'"]');
       if(q1&&q2&&per>1){q1.value=String(Math.floor(total/per));q2.value=String(total%per)}else if(q3){q3.value=String(total)}
      }catch(e){}
      try{window.render()}catch(e){}
      try{setTimeout(function(){try{injectCount()}catch(e){}},80);setTimeout(function(){try{injectCount()}catch(e){}},700)}catch(e){}
     }

     list.forEach(function(u){
      var b=document.createElement('button');
      b.type='button';b.className='chip';
      b.textContent='+ '+nm(u.unit);
      b.onclick=function(ev){ev.preventDefault();
       try{var inp=box.querySelector('input[data-ch="cntu:'+pid+':'+u.unit+'"]');
        if(inp){var cur=Number(inp.value)||0;inp.value=String(cur+1);inp.dispatchEvent(new Event('input',{bubbles:true}));return}
       }catch(e){}
       writePieces(curPieces()+Number(u.pieces||1))};
      d.appendChild(b);
     });
     box.appendChild(d);
    });
   }catch(e){}
  }
  try{
   var _r=render;
   if(typeof _r==='function'&&!_r.__u4){
    render=function(){var out=_r.apply(this,arguments);try{injectCount()}catch(e){}return out};
    render.__u4=1;
   }
  }catch(e){}
 }catch(e){}
})();

/* patch151: product form section styling */
(function(){
 try{
  if(document.getElementById('pf151'))return;
  var st=document.createElement('style');st.id='pf151';
  st.textContent=[
   '.pfs{background:#fff;border:1px solid #e9ecf6;border-radius:14px;padding:12px 12px 8px;margin-top:10px;box-shadow:0 1px 2px rgba(16,27,77,.04)}',
   '.pfsT{font-weight:bold;font-size:13px;color:#1e2380;margin:0 0 4px;display:flex;align-items:center;gap:6px}',
   '.pfsT:before{content:"";width:4px;height:14px;border-radius:3px;background:#f5b301;display:inline-block}',
   '.pfs .lbl{margin-top:10px}',
   '.pfs .lbl:first-of-type{margin-top:4px}',
   '.pfsF{position:sticky;bottom:0;z-index:5;background:#fff;border-top:1px solid #eef0f6;padding:10px 0 4px;margin-top:14px}',
   '.pfsF .btn{width:100%}'
  ].join('\n');
  document.head.appendChild(st);
 }catch(e){}
})();
/* patch152: organize the product form into titled sections (DOM post-process) */
(function(){
 try{
  if(window.__PFS2)return; window.__PFS2=1;
  function has(node,sel){try{return !!(node.querySelector&&node.querySelector(sel))}catch(e){return false}}
  function txt(node){try{return (node.textContent||'').replace(/\s+/g,' ').trim()}catch(e){return ''}}
  function secOf(node){
   var id=node.id||'';
   if(id==='e_name'||id==='e_cat_sel'||id==='e_cat'||id==='e_desc'||id==='e_pp'||id==='e_cp'||id==='e_per')return 'basic';
   if(id==='e_cost'||id==='u3_n_0'||id==='u3_p_0')return 'units';
   if(id==='e_bc'||id==='e_img'||id==='e_feat'||id==='bcsug')return 'bc';
   if(id==='e_min'||id==='e_exp'||id==='e_adj'||id==='e_ostock'||id==='e_stock')return 'stock';
   if(has(node,'#e_name,#e_cat_sel,#e_cat,#e_desc'))return 'basic';
   if(has(node,'#e_cost')||has(node,'#u3_n_0'))return 'units';
   if(/وحدات الصنف/.test(txt(node)))return 'units';
   if(/أسعار المخازن/.test(txt(node)))return 'wh';
   if(has(node,'#e_bc,#e_img,#e_feat')||has(node,'#bcsug'))return 'bc';
   if(has(node,'#e_min,#e_exp,#e_adj,#e_ostock,#e_stock'))return 'stock';
   if(/رصيد الصنف في كل مخزن/.test(txt(node)))return 'stock';
   return '';
  }
  function build(){
   var sheet=document.querySelector('.sheet');
   if(!sheet)return;
   var cont=sheet.firstElementChild;
   if(!cont||cont.getAttribute('data-pfs'))return;
   var kids=[].slice.call(cont.children);
   if(!kids.length)return;
   var saveBtn=cont.querySelector('[data-a="saveprod"]');
   var h2=cont.querySelector('h2');
   var groups={basic:[],wh:[],units:[],bc:[],stock:[]},pending=[],last='basic';
   kids.forEach(function(k){
    if(k===saveBtn||k.contains&&k.contains(saveBtn))return;
    if(k.tagName==='LABEL'&&!k.querySelector('input')){pending.push(k);return}
    var s=secOf(k)||last;
    last=s;
    if(pending.length){pending.forEach(function(l){groups[s].push(l)});pending=[]}
    groups[s].push(k);
   });
   if(pending.length)pending.forEach(function(l){groups[last].push(l)});
   var titles={basic:'البيانات الأساسية',wh:'أسعار المخازن',units:'الوحدات والأسعار',bc:'الباركود والصورة',stock:'المخزون والتنبيهات'};
   var frag=document.createDocumentFragment();
   ['basic','wh','units','bc','stock'].forEach(function(key){
    var items=groups[key];
    if(!items.length)return;
    var card=document.createElement('div');
    card.className='pfs2';
    var h=document.createElement('div');
    h.className='pfs2T';
    h.textContent=titles[key];
    card.appendChild(h);
    items.forEach(function(el){card.appendChild(el)});
    if(key==='wh'){var dup=card.querySelector('div.mut');if(dup&&/أسعار المخازن/.test(dup.textContent||''))dup.style.display='none'}
    frag.appendChild(card);
   });
   cont.innerHTML='';
   if(h2){h2.style.margin='2px 6px 10px';h2.style.fontSize='18px';cont.appendChild(h2)}
   cont.appendChild(frag);
   if(saveBtn){
    var foot=document.createElement('div');
    foot.className='pfs2F';
    saveBtn.style.width='100%';
    foot.appendChild(saveBtn);
    cont.appendChild(foot);
   }
   cont.setAttribute('data-pfs','1');
  }
  try{
   var _r=render;
   if(typeof _r==='function'&&!_r.__pfs2){
    render=function(){var out=_r.apply(this,arguments);try{build()}catch(e){}return out};
    render.__pfs2=1;
   }
  }catch(e){}
  var st=document.createElement('style');
  st.textContent='.pfs2{background:#fff;border:1px solid #e9ecf6;border-radius:14px;padding:12px 12px 8px;margin:0 0 10px}'
   +'.pfs2T{font-weight:bold;font-size:13px;color:#1e2380;margin-bottom:6px;display:flex;align-items:center;gap:6px}'
   +'.pfs2T:before{content:"";width:4px;height:14px;border-radius:3px;background:#f5b301;display:inline-block}'
   +'.pfs2 .lbl{margin-top:10px}.pfs2 .lbl:first-of-type{margin-top:4px}'
   +'.pfs2F{position:sticky;bottom:0;background:#fff;border-top:1px solid #eef0f6;padding:10px 0 4px;margin-top:6px}';
  document.head.appendChild(st);
 }catch(e){}
})();
/* patch153: warehouse prices per product unit (wh_unit_prices / admin_save_unit_price) */
(function(){
 try{
  var S=window.__WPU3=window.__WPU3||{pid:null,rows:null,un:null,busy:false,err:'',msg:'',saving:false,vals:{}};
  S.vals=S.vals||{};
  if(!window.__WPU3RL){window.__WPU3RL=1;document.addEventListener('click',function(ev){var t=ev.target;if(t&&t.getAttribute&&t.getAttribute('data-wpu3reload')){ev.preventDefault();S.failed=false;S.err='';S.rows=null;S.pid=null;S.tries=0;try{render()}catch(e){}}},true);}
  function e6(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function nm(code){
   var l=(window.__UN&&window.__UN.list)||[];
   var u=l.filter(function(x){return x.code===code})[0];
   if(u&&u.name)return u.name;
   return ({c:'كرتونة',b:'علبة',p:'قطعة'})[code]||code;
  }
  function norm(r){
   var a=r;
   if(typeof a==='string'){try{a=JSON.parse(a)}catch(e){a=[]}}
   if(a&&!Array.isArray(a)&&Array.isArray(a.data))a=a.data;
   if(a&&!Array.isArray(a)&&Array.isArray(a.rows))a=a.rows;
   return Array.isArray(a)?a:[];
  }
  function formUnits(p){
   var U=window.__U3;
   if(!U||!U.rows||!U.rows.length)return null;
   var same=p&&p.id?String(U.pid)===String(p.id):(U.pid==null);
   if(!same)return null;
   var out=[];
   U.rows.forEach(function(r){if(r&&r.unit&&out.indexOf(r.unit)<0)out.push(r.unit)});
   return out.length?out:null;
  }
  function loadUnits(p){
   var pid=String(p&&p.id||'');
   if(!pid)return;
   if(S.un&&S.un.pid===pid)return;
   S.un={pid:pid,list:null};
   api('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.'+encodeURIComponent(pid)).then(function(r){
    var rows=(r||[]).filter(function(x){return x&&x.active!==false});
    rows.sort(function(a,b){return Number(b.pieces||0)-Number(a.pieces||0)});
    var l=rows.map(function(x){return x.unit}).filter(Boolean);
    if(l.length){S.un={pid:pid,list:l};try{render()}catch(x){}}
   }).catch(function(){});
  }
  function units(p){
   var f=formUnits(p);
   if(f)return f;
   var pid=String(p&&p.id||'');
   if(S.un&&S.un.pid===pid&&S.un.list)return S.un.list;
   var C=window.__PU95&&window.__PU95.map?window.__PU95.map[pid]:undefined;
   if(C&&C.length)return C.slice().sort(function(a,b){return Number(b.pieces||0)-Number(a.pieces||0)}).map(function(x){return x.unit});
   var per=Number(p&&p.per||1),out=[];
   if(per>1)out.push('c');
   out.push('p');
   return out;
  }
  function load(p){
   var pid=String(p&&p.id||'');
   if(!pid||(S.pid===pid&&(S.rows||S.failed||S.busy)))return;
   S.pid=pid;S.busy=true;S.err='';S.rows=null;S.failed=false;S.tries=0;
   (function go(){
    S.tries=(S.tries||0)+1;
    rpc('wh_unit_prices',{p_pid:Number(pid)}).then(function(r){
     S.rows=norm(r);S.busy=false;S.failed=false;
    }).catch(function(e){
     var m=String(e&&e.message||e);
     if(S.tries<3){setTimeout(function(){if(S.pid===pid&&!S.rows&&!S.failed)go()},S.tries===1?300:900);return}
     S.busy=false;S.failed=true;S.err='أسعار المخازن مش متاحة دلوقتي — جرّب تحديث';
     try{console.warn('wh_unit_prices',m)}catch(x){}
    }).then(function(){try{window.__WPU3REDRAW()}catch(x){};try{render()}catch(x){}});
   })();
  }
  function saved(pid,wh,unit){
   var r=(S.rows||[]).filter(function(x){return String(x.warehouse_id)===String(wh)&&String(x.unit||'p')===String(unit)})[0];
   if(!r)return '';
   var v=(r.price!==undefined&&r.price!==null)?r.price:r.piece_price;
   if(v===null||v===undefined||Number(v)===0)return '';
   return String(v);
  }
  function wpbody(p){
   if(!p)return '';
   var us=units(p);
   var whs=((window.__WH&&__WH.list)||[]).filter(function(w){return w&&w.active!==false});
   var h='';
   h+='<div class="mut" style="font-weight:bold;font-size:12.5px;margin-bottom:4px">أسعار المخازن</div>';
   h+='<div class="mut" style="font-size:11px;margin-bottom:6px">سعر بيع كل وحدة في كل مخزن. الفاضي = سعر الصنف الأساسي.</div>';
   var _isNew=!p.id;
   if(_isNew){h+='<div class="mut" style="font-size:11px;margin-bottom:6px">دي صنف جديد، الأسعار دي هتتحفظ مع الصنف أول ما تحفظه.</div>'}
   else{load(p);loadUnits(p);}
   if(S.err)h+='<div class="err">'+e6(S.err)+'</div>';
   if(S.failed)h+='<div style="margin-top:6px"><button class="btn ghost" style="width:auto;padding:8px 12px" data-wpu3reload="1">تحديث أسعار المخازن</button></div>';
   if(!whs.length)h+='<div class="mut">مفيش مخازن.</div>';
   else if(!S.rows&&S.busy)h+='<div class="mut">جاري التحميل...</div>';
   else{
    whs.forEach(function(w){
     h+='<div style="margin-top:8px"><div style="font-weight:bold;font-size:12.5px;margin-bottom:4px">'+e6(w.name)+'</div>';
     h+='<div style="display:flex;flex-wrap:wrap;gap:6px">';
     us.forEach(function(u){
      var k=String(w.id)+'|'+String(u);
      var v=(S.vals[k]!==undefined)?S.vals[k]:(_isNew?'':saved(p.id,w.id,u));
      var wid=us.length>2?'33.33':'50';
      h+='<div style="width:calc('+wid+'% - 4px);min-width:88px"><div class="mut" style="font-size:10.5px">'+e6(nm(u))+'</div>';
      h+='<input class="wpuin" data-wh="'+e6(w.id)+'" data-unit="'+e6(u)+'" inputmode="decimal" value="'+e6(v)+'" placeholder="—" style="width:100%;box-sizing:border-box"></div>';
     });
     h+='</div></div>';
    });
    if(!_isNew)h+='<button type="button" class="btn ghost" style="width:auto;padding:8px 14px;margin-top:10px" onclick="try{__WPU3.save() }catch(e){}">حفظ أسعار الوحدات</button>';
   }
   if(S.msg)h+='<div class="mut" style="margin-top:6px">'+e6(S.msg)+'</div>';
   return h;
  }
  window.WPBLOCK=function(p){
   if(!p)return '';
   window.__WPU3P=p;
   return '<div data-wp3="1" style="margin:10px 0 6px;border:1px solid #e1e4f4;border-radius:10px;padding:10px;background:#f7f8fd">'+wpbody(p)+'</div>';
  };
  function unitsNow(){
   var U=window.__U3;
   if(!U||!U.rows)return null;
   var out=[];
   U.rows.forEach(function(r){if(r&&r.unit&&out.indexOf(r.unit)<0)out.push(r.unit)});
   return out;
  }
  function unitsSaved(pid){
   var k=String(pid);
   var C=window.__PU95&&window.__PU95.map?window.__PU95.map[k]:undefined;
   if(C&&C.length)return C.map(function(x){return x.unit});
   if(S.un&&String(S.un.pid)===k&&S.un.list)return S.un.list;
   return null;
  }
  function purgeRemoved(pid){
   var now=unitsNow();
   if(!now)return Promise.resolve();
   var k=String(pid);
   var known=unitsSaved(pid);
   var ready=known?Promise.resolve(known):api('/rest/v1/product_units?select=unit&product_id=eq.'+encodeURIComponent(pid))
     .then(function(r){return (r||[]).map(function(x){return x.unit}).filter(Boolean)})
     .catch(function(){return []});
   return ready.then(function(old){
    var removed=(old||[]).filter(function(u){return now.indexOf(u)<0});
    if(!removed.length)return null;
    var whs=((window.__WH&&__WH.list)||[]).filter(function(w){return w&&w.active!==false});
    var jobs=[];
    removed.forEach(function(u){
     whs.forEach(function(w){
      jobs.push(rpc('admin_save_unit_price',{p_pid:Number(pid),p_wh:w.id,p_unit:u,p_price:null}).catch(function(e){window.__LOADERR='تنظيف سعر وحدة محذوفة فشل ('+String((e&&e.message)||e||'')+')';}));
     });
    });
    return Promise.all(jobs);
   });
  }
  window.__WPU3PURGE=purgeRemoved;
  window.__WPU3REDRAW=function(){
   try{
    var box=document.querySelector('[data-wp3]');
    var p=window.__WPU3P;
    if(!box||!p||!p.id)return;
    box.innerHTML=wpbody(p);
   }catch(e){}
  };
  (function(){
   var U=window.__U3;
   if(!U)return;
   ['add','rm'].forEach(function(k){
    if(typeof U[k]!=='function'||U[k].__wp3r)return;
    var f=U[k];
    U[k]=function(){
     var r=f.apply(this,arguments);
     try{setTimeout(function(){try{window.__WPU3REDRAW()}catch(e){}},50)}catch(e){}
     return r;
    };
    U[k].__wp3r=1;
   });
  })();
  if(window.__U3&&typeof window.__U3.save==='function'&&!window.__U3.__wp3){
   var _s3=window.__U3.save;
   window.__U3.save=function(){
    var pid=window.__U3.pid;
    var self=this,args=arguments;
    if(!pid)return _s3.apply(self,args);
    return purgeRemoved(pid).then(function(){return _s3.apply(self,args)}).catch(function(){return _s3.apply(self,args)});
   };
   window.__U3.save.__wp3=1;
  }
  if(!window.__WPU3CL){
   window.__WPU3CL=1;
   document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-a]'):null;
    if(!t)return;
    var a=t.getAttribute('data-a');
    if(a==='editprod'||a==='newprod'||a==='closeedit'){
     if(e.target&&e.target.closest&&e.target.closest('[data-pfs]'))return;
     S.rows=null;S.pid=null;S.vals={};S.msg='';S.err='';S.un=null;
    }
   },true);
  }
  if(!window.__WPU3IN){
   window.__WPU3IN=1;
   document.addEventListener('input',function(e){
    var t=e.target;
    if(!t||!t.classList||!t.classList.contains('wpuin'))return;
    var k=String(t.getAttribute('data-wh'))+'|'+String(t.getAttribute('data-unit'));
    S.vals[k]=t.value;
   });
  }
  function flushNew(pid){
   if(!pid)return Promise.resolve();
   var vals=S.vals||{},jobs=[];
   Object.keys(vals).forEach(function(k){
    var parts=String(k).split('|'),wh=parts[0],unit=parts[1];
    var raw=String(vals[k]==null?'':vals[k]).trim();
    if(raw===''||!wh||!unit)return;
    var v=Number(raw);
    if(!isFinite(v)||v<0)return;
    jobs.push(rpc('admin_save_unit_price',{p_pid:Number(pid),p_wh:wh,p_unit:unit,p_price:v}).catch(function(){}));
   });
   if(!jobs.length)return Promise.resolve();
   return Promise.all(jobs).then(function(){S.vals={};S.msg='اتحفظت أسعار المخازن'}).catch(function(){});
  }
  try{
   if(window.__U3&&typeof window.__U3.applyTo==='function'&&!window.__U3.__wp3p){
    var _ap=window.__U3.applyTo;
    window.__U3.applyTo=function(id){
     var r=_ap.apply(this,arguments);
     return Promise.resolve(r).then(function(){return flushNew(id)}).catch(function(){});
    };
    window.__U3.applyTo.__wp3p=1;
   }
  }catch(e){}
  S.save=function(){
   var pid=S.pid||((window.ST&&ST.edit&&ST.edit.id)||null);if(!pid||S.saving)return;
   var ins=[].slice.call(document.querySelectorAll('input.wpuin'));
   if(!ins.length){S.msg='مفيش وحدات';return}
   var jobs=[];
   ins.forEach(function(el){
    var wh=el.getAttribute('data-wh'),unit=el.getAttribute('data-unit');
    if(!wh||!unit)return;
    var raw=String(el.value||'').trim();
    var v=raw===''?0:Number(raw);
    if(!isFinite(v)||v<0)return;
    var old=saved(pid,wh,unit);
    var ov=old===''?0:Number(old);
    if(ov===v)return;
    jobs.push({wh:wh,unit:unit,price:v});
   });
   if(!jobs.length){S.msg='مفيش تغيير';return}
   S.saving=true;S.err='';S.msg='';
   Promise.all(jobs.map(function(j){
    return rpc('admin_save_unit_price',{p_pid:Number(pid),p_wh:j.wh,p_unit:j.unit,p_price:j.price});
   })).then(function(){
    S.saving=false;S.msg='اتحفظت أسعار الوحدات';S.rows=null;S.vals={};
    try{if(window.__WHUPRESET)window.__WHUPRESET();if(window.__WHUPSYNC)window.__WHUPSYNC()}catch(e){}
   }).catch(function(e){
    var m=String(e&&e.message||e);
    if(/PGRST202|does not exist|not exist|schema cache/i.test(m))m='دالة admin_save_unit_price مش موجودة في القاعدة';
    S.saving=false;S.err=m;
   }).then(function(){try{window.__WPU3REDRAW()}catch(x){};try{render()}catch(x){}});
  };
 }catch(e){}
})();
/* patch154: piece cost from the purchase unit price */
(function(){
 try{
  function pcs(p,u){var q=0;try{q=Number(typeof posPcs95==='function'?(posPcs95(p,u)||0):0)}catch(e){q=0}if(!(q>0))q=(u==='c'?Number(p.per||1):1);return q>0?q:1}
  window.__costSync=function(items){return; /* count37: cost is now weighted-average in the database; the UI must never PATCH products.cost */
   var done=[];
   (items||[]).forEach(function(l){
    if(!l||l.pid==null)return;
    var p=((window.ST&&ST.prods)||[]).filter(function(x){return String(x.id)===String(l.pid)})[0];
    if(!p)return;
    var price=Number(l.price)||0;if(!(price>0))return;
    var c=Math.round((price/pcs(p,l.u))*10000)/10000;if(!(c>0))return;
    if(Number(p.cost||0)===c)return;
    try{api('/rest/v1/products?id=eq.'+encodeURIComponent(l.pid),{method:'PATCH',body:{cost:c}}).then(function(){p.cost=c;done.push(l.pid)}).catch(function(e){try{toast('تعذر تحديث تكلفة '+(p.name||l.pid)+' — التكلفة القديمة لسه متسجلة')}catch(x){};window.__LOADERR='تعذر تحديث تكلفة '+(p.name||l.pid)+' ('+String((e&&e.message)||e||'')+') — التكلفة القديمة لسه متسجلة';})}catch(e){}
   });
   return done;
  };
 }catch(e){}
})();
/* patch155: customer warehouse (customers.warehouse_id via admin_set_customer_warehouse) */
(function(){
 try{
  if(window.__CW155)return; window.__CW155=1;
  var S=window.__CW155S={cur:null,pid:null,msg:'',err:''};
  function e5(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  var L=window.__CW155L=window.__CW155L||{list:null,fetched:false};
  function whs(){var l=(window.__WH&&__WH.list)||L.list||[];return l.filter(function(w){return w&&w.active!==false})}
  function ensure(){
   if(whs().length||L.fetched)return;
   L.fetched=true;
   api('/rest/v1/warehouses?select=id,name,active&order=name').then(function(r){
    L.list=(r||[]).filter(function(w){return w&&w.active!==false});try{paint()}catch(e){}
   }).catch(function(){});
  }
  function paint(){
   var sel=document.getElementById('cw155sel');if(!sel)return;
   var v=S.cur||'';
   var gl=(window.__GCW28&&window.__GCW28.label)?window.__GCW28.label():'مخزن المحل';sel.innerHTML='<option value="">حسب الإعداد العام ('+gl+')</option>'+whs().map(function(w){
    return '<option value="'+e5(w.id)+'"'+(String(w.id)===String(v)?' selected':'')+'>'+e5(w.name)+'</option>';
   }).join('');
   var m=document.getElementById('cw155msg');
   if(m)m.innerHTML=e5(S.err||S.msg||('الفاضي = يتبع الإعداد العام ('+gl+'). طلبات العميل وحسابها على المخزن ده.'));
  }
  function load(lid){
   if(S.pid===String(lid))return paint();
   S.pid=String(lid);S.cur=null;S.err='';S.msg='';
   api('/rest/v1/customers?select=id,warehouse_id&id=eq.'+encodeURIComponent(lid)).then(function(r){
    var c=(r||[])[0];S.cur=c&&c.warehouse_id?String(c.warehouse_id):'';paint();
   }).catch(function(e){S.err=String(e&&e.message||e);paint()});
  }
  function save(lid,v){
   if(!lid)return;
   var m=document.getElementById('cw155msg');
   if(m)m.textContent='جاري الحفظ...';
   rpc('admin_set_customer_warehouse',{p_cid:Number(lid),p_wh:v||null}).then(function(){
    S.cur=v||'';S.err='';S.msg='اتحفظ مخزن العميل';paint();try{window.__GCWREFRESH&&window.__GCWREFRESH()}catch(e){}
   }).catch(function(e){
    var t=String(e&&e.message||e);
    if(/PGRST202|does not exist|schema cache/i.test(t))t='شغّل ملف orvix-customer-warehouse.sql الأول';
    else if(/not_authorized/.test(t))t='مش مسموح';
    S.err=t;S.msg='';paint();
   });
  }
  function build(){
   try{
    ensure();
    var sheet=document.querySelector('.sheet');if(!sheet)return;
    var name=document.getElementById('u_name'),addr=document.getElementById('u_addr');
    if(!name||!addr)return;
    var e=(window.ST&&ST.ecu)||null;
    if(!e||!e.lid)return;
    if(!whs().length)return;
    if(!document.getElementById('cw155')){
     var box=document.createElement('div');box.id='cw155';
     box.innerHTML='<label class="lbl">مخزن العميل (لتطبيق العميل)</label><select id="cw155sel"></select><div class="mut" id="cw155msg" style="font-size:11px;margin-top:2px"></div>';
     var host=addr.parentNode||addr;host.insertBefore(box,addr.nextSibling);
     var sel=box.querySelector('#cw155sel');
     sel.addEventListener('change',function(){save(e.lid,sel.value)});
    }
    load(e.lid);
   }catch(x){}
  }
  var _r=render;
  render=function(){var out=_r.apply(this,arguments);try{setTimeout(build,0)}catch(e){}return out};
  render.__cw155=1;
  try{setInterval(function(){try{build()}catch(e){}},500)}catch(e){}
 }catch(e){}
})();
/* patch156: unit price follows the invoice warehouse (wh_unit_prices) */
(function(){
 try{
  var W=window.__WHUP=window.__WHUP||{map:{},busy:{},done:{}};
  function norm(r){
   var a=r;
   if(typeof a==='string'){try{a=JSON.parse(a)}catch(e){a=[]}}
   if(a&&!Array.isArray(a)&&Array.isArray(a.data))a=a.data;
   if(a&&!Array.isArray(a)&&Array.isArray(a.rows))a=a.rows;
   return Array.isArray(a)?a:[];
  }
  function priceNoWh(p,u){
   var w=window.__WH&&window.__WH.id,out=null;
   try{if(window.__WH)window.__WH.id=null;out=window.posPrice95?Number(window.posPrice95(p,u)):null}
   catch(e){out=null}
   finally{if(window.__WH)window.__WH.id=w}
   return out;
  }
  function syncLines(){
   try{
    var o=window.__MK&&window.__MK.X?window.__MK.X.nv:null;
    if(!o||!o.items||!o.items.length)return false;
    var prods=(window.__MK&&window.__MK.ST?window.__MK.ST.prods:[])||[];
    var changed=false;
    o.items.forEach(function(l){
     if(!l||l.pid==null||!l.u)return;
     var p=prods.filter(function(x){return String(x.id)===String(l.pid)})[0];
     if(!p)return;
     var whp=window.whuPrice(p,l.u);
     if(whp==null)return;
     var base=priceNoWh(p,l.u);
     if(base!=null&&Number(l.price)===Number(base)&&Number(l.price)!==Number(whp)){l.price=whp;changed=true}
    });
    if(changed){try{render()}catch(e){}}
    return changed;
   }catch(e){return false}
  }
  window.__WHUPSYNC=syncLines;
  window.__WHUPRESET=function(){W.map={};W.done={};W.busy={}};
  window.whuRows=function(pid){
   var k=String(pid==null?'':pid);
   if(!k)return null;
   if(W.done[k])return W.map[k]||[];
   if(W.busy[k])return null;
   W.busy[k]=1;
   rpc('wh_unit_prices',{p_pid:Number(pid)}).then(function(r){
    W.map[k]=norm(r);W.done[k]=1;delete W.busy[k];
    try{syncLines()}catch(e){}
    try{render()}catch(e){}
    flush(k);
   }).catch(function(e){W.map[k]=[];W.done[k]=1;W.err=W.err||{};if(!W.err[k]){W.err[k]=1;window.__LOADERR='أسعار المخازن مش متاحة — الأسعار المعروضة عامة مش أسعار المخزن'}delete W.busy[k];flush(k)});
   return null;
  };
  W.cbs=W.cbs||{};
  function flush(k){var q=W.cbs[k];delete W.cbs[k];if(q)q.forEach(function(f){try{f()}catch(e){}})}
  window.whuWhen=function(pid,fn){
   var k=String(pid==null?'':pid);
   if(!k){try{fn()}catch(e){}return}
   if(W.done[k]){try{fn()}catch(e){};return}
   (W.cbs[k]=W.cbs[k]||[]).push(fn);
   window.whuRows(pid);
  };
  window.whuPrice=function(p,u){
   var wh=(window.__WH&&window.__WH.id)||null;
   if(!wh||!p||p.id==null)return null;
   var r=window.whuRows(p.id);
   if(!r)return null;
   var x=r.filter(function(y){return String(y.warehouse_id)===String(wh)&&String(y.unit||'p')===String(u)})[0];
   if(!x)return null;
   var v=Number(x.price);
   return (isFinite(v)&&v>0)?v:null;
  };
 }catch(e){}
})();

/* patch157: customer picker - tap selects before the keyboard blur re-render, Enter/ArrowDown select too */
(function(){
 try{
  if(window.__CUS157)return; window.__CUS157=1;
  function normCusts(){
   try{
    var cs=(window.__MK&&window.__MK.ST?window.__MK.ST.custs:[])||[];
    cs.forEach(function(c){if(c&&c.id==null&&c.customer_id!=null)c.id=c.customer_id});
   }catch(e){}
  }
  try{
   var _r157=render;
   if(typeof _r157==='function'&&!_r157.__cus157){
    render=function(){
     normCusts();
     var out=_r157.apply(this,arguments);
     try{
      [].slice.call(document.querySelectorAll('[data-a="xcs"]')).forEach(function(el){
       if(el.getAttribute('data-cus157'))return;
       el.setAttribute('data-cus157','1');
       el.style.display='flex';el.style.alignItems='center';el.style.gap='8px';
       el.insertAdjacentHTML('beforeend','<span class="pill" style="background:#eef0ff;border:0;color:#1e2380;margin-inline-start:auto">اختار</span>');
      });
     }catch(e){}
     return out;
    };
    render.__cus157=1;
   }
  }catch(e){}
  function items(){return [].slice.call(document.querySelectorAll('[data-a="xcs"]'))}
  function pick(el){
   if(!el)return false;
   var id=el.getAttribute('data-id'),cust=null,cs=[];
   try{cs=(window.__MK&&window.__MK.ST?window.__MK.ST.custs:[])||[]}catch(e){cs=[]}
   try{cust=cs.filter(function(c){return (c.id!=null&&String(c.id)===String(id))||(c.customer_id!=null&&String(c.customer_id)===String(id))})[0]}catch(e){}
   if(!cust){try{var b=el.querySelector('b'),nm=b?String(b.textContent||'').trim():'';if(nm)cust=cs.filter(function(c){return String(c.name||'').trim()===nm})[0]}catch(e){}}
   if(!cust)return false;
   if(cust.id==null&&cust.customer_id!=null)cust.id=cust.customer_id;
   try{window.__MK.X.nv.cust=cust;window.__MK.X.cq=''}catch(e){}
   try{render()}catch(e){}
   return true;
  }
  document.addEventListener('pointerdown',function(e){
   var t=e.target&&e.target.closest?e.target.closest('[data-a="xcs"]'):null;
   if(!t)return;
   if(pick(t)){e.preventDefault();e.stopPropagation()}
  },true);
  document.addEventListener('keydown',function(e){
   if(!e.target||e.target.id!=='cq')return;
   if(e.key!=='Enter'&&e.key!=='ArrowDown')return;
   var l=items();
   if(!l.length)return;
   e.preventDefault();
   if(pick(l[0]))e.stopPropagation();
  },true);
  var st=document.createElement('style');
  st.id='cus157';
  st.textContent='[data-a="xcs"]{cursor:pointer;-webkit-tap-highlight-color:rgba(30,35,128,.10)}[data-a="xcs"]:active{background:#eef0ff}';
  (document.head||document.documentElement).appendChild(st);
 }catch(e){}
})();

/* patch158: a return qty bigger than the invoice qty gets a clear message instead of a silent no-op */
(function(){
 try{
  if(window.__RET158)return; window.__RET158=1;
  function block(m){
   try{toast(m)}catch(e){}
   try{window.__MK.ST.err=m}catch(e){}
   try{render()}catch(e){}
  }
  function overLine(lines,qtyAt){
   var bad=null;
   (lines||[]).forEach(function(l,i){
    if(bad)return;
    var q=Number(qtyAt(i))||0;
    if(q>Number(l.q))bad={name:l.name,q:q,avail:Number(l.q)};
   });
   return bad;
  }
  function msg(b){return 'ما ينفعش ترجّع الكمية دي — المتاح '+b.avail+' '+(b.name||'')}
  var _pr=A.retsave53;
  if(typeof _pr==='function'&&!_pr.__ret158){
   A.retsave53=function(){
    try{
     var r=(typeof RET53!=='undefined'?RET53:null);
     if(r&&r.sourceDoc&&r.sourceDoc.items){
      var b=overLine(r.sourceDoc.items,function(i){return (r.qty79||{})[i]});
      if(b){block(msg(b));return}
     }
    }catch(e){}
    return _pr.apply(this,arguments);
   };
   A.retsave53.__ret158=1;
  }
  var _sr=A.xsaveret;
  if(typeof _sr==='function'&&!_sr.__ret158){
   A.xsaveret=function(){
    try{
     var r=(window.__MK&&window.__MK.X?window.__MK.X.rt:null);
     if(r&&r.sale&&r.sale.items){
      var b=overLine(r.sale.items,function(i){return (r.q||{})[i]});
      if(b){block(msg(b));return}
     }
    }catch(e){}
    return _sr.apply(this,arguments);
   };
   A.xsaveret.__ret158=1;
  }
 }catch(e){}
})();

/* patch159: suppliers - no duplicate phone, edit, and a safe delete that refuses when the supplier has movement */
(function(){
 try{
  if(window.__SUP159)return; window.__SUP159=1;
  function dg(v){return String(v==null?'':v).replace(/[^0-9]/g,'')}
  function stt(){return (window.__MK&&window.__MK.ST)||{}}
  function xs(){return (window.__MK&&window.__MK.X)||{}}
  function sups(){var x=xs();return (x.sups||[]).concat(x.sbal||[])}
  function say(m){try{toast(m)}catch(e){};try{stt().err=m}catch(e){};try{render()}catch(e){}}
  function find(id){return sups().filter(function(x){return String(x.id)===String(id)})[0]||null}
 function refSup(){return Promise.all([api('/rest/v1/suppliers?select=*&order=name').then(function(r){try{xs().sups=r||[]}catch(e){}}).catch(function(){}),api('/rest/v1/supplier_balances?select=*&order=name').then(function(r){try{xs().sbal=r||[]}catch(e){}}).catch(function(){})])}
  document.addEventListener('click',function(e){
   var t=e.target&&e.target.closest?e.target.closest('[data-a]'):null;
   if(!t)return;
   var a=t.getAttribute('data-a');
   if(a==='supdel159'){
    e.preventDefault();e.stopPropagation();
    var s3=find(t.getAttribute('data-id'));
    if(!s3)return say('المورد مش موجود');
    if(!confirm('حذف المورد '+s3.name+'؟'))return;
    Promise.all([
     api('/rest/v1/buys?select=id&supplier_id=eq.'+encodeURIComponent(s3.id)+'&limit=1').catch(function(){return null}),
     api('/rest/v1/payments?select=id&kind=eq.s&party_id=eq.'+encodeURIComponent(s3.id)+'&limit=1').catch(function(){return null}),
     api('/rest/v1/returns?select=id&kind=eq.b&party_id=eq.'+encodeURIComponent(s3.id)+'&limit=1').catch(function(){return null})
    ]).then(function(r){
     if(r[0]===null||r[1]===null||r[2]===null)return say('مش قادر أتأكد إن المورد عليه حركة — مش هحذفه. جرّب تاني بعد ما الشبكة ترجع.');
     var used=(r[0]&&r[0].length)||(r[1]&&r[1].length)||(r[2]&&r[2].length);
     if(used)return say('المورد عليه حركة (فواتير أو مدفوعات أو مرتجعات) فمش هيتحذف. تقدر تعدّل بياناته.');
     return api('/rest/v1/suppliers?id=eq.'+encodeURIComponent(s3.id),{method:'DELETE'})
      .then(function(){return refSup()}).then(function(){say('اتحذف المورد')})
      .catch(function(err){say('مش قادر أحذف: '+String(err&&err.message||err))});
    }).catch(function(err){say(String(err&&err.message||err))});
    return;
   }
  },true);
 }catch(e){}
})();
/* patch157: «حفظ» يحفظ الوحدات وأسعار المخازن مع نفس الضغطة، ويرفض صنف بدون سعر قطعة */
(function(){
 try{
  if(window.__SP157)return; window.__SP157=1;
  function n157(v){var x=parseFloat(String(v==null?'':v).replace(/[^\d.\-]/g,''));return isFinite(x)?x:null}
  function rows157(){
   var rows=[],i;
   for(i=0;i<3;i++){
    var s=document.getElementById('u3_n_'+i);if(!s)break;
    var p=document.getElementById('u3_p_'+i),f=document.getElementById('u3_f_'+i);
    rows.push({unit:s.value,price:(p?String(p.value||'').trim():''),f:(i===0?'':(f?String(f.value||'').trim():''))});
   }
   return rows;
  }
  function pcs157(rows){
   var n=rows.length,pcs=[],i;if(!n)return [];
   pcs[n-1]=1;
   for(i=n-2;i>=0;i--)pcs[i]=pcs[i+1]*(n157(rows[i+1].f)||1);
   return pcs;
  }
  function setv(id,v){var e=document.getElementById(id);if(e)e.value=v}
  window.__SAVEPROD157=function(){
   var rows=rows157();
   if(!rows.length)return {};
   var i,f;
   for(i=1;i<rows.length;i++){f=n157(rows[i].f);if(!(f>0))return {err:'اكتب عدد القطع في الوحدة رقم '+(i+1)+' قبل الحفظ'}}
   var _pi91=-1,_ib91;for(_ib91=0;_ib91<rows.length;_ib91++)if(String(rows[_ib91].unit)==='p'){_pi91=_ib91;break}
   var last=rows[_pi91>=0?_pi91:rows.length-1],lp=n157(last.price);    if(lp==null||!(lp>0)){var _tp=n157(rows[0].price),_pc=pcs157(rows),_topPcs=Number(_pc&&_pc.length?_pc[0]:0)||0;if(_tp>0&&_topPcs>0){lp=Math.round((_tp/_topPcs)*1000)/1000;last.price=String(lp);setv('e_pp',String(lp))}else{return {err:'اكتب سعر القطعة — أو اكتب سعر الكرتونة وعدد القطع وهنحسبها.'}}}
   var pcs=pcs157(rows);
   setv('e_pp',String(lp));
   var top=rows[0];
   if(top.unit==='c'){var _pi89=-1;for(var _j89=0;_j89<rows.length;_j89++)if(String(rows[_j89].unit)==='p'){_pi89=_j89;break}setv('e_per',String(_pi89>=0?Math.round((pcs[0]/(pcs[_pi89]||1))*1000)/1000:(Math.round(pcs[0])||1)));var tp=n157(top.price);if(tp!=null)setv('e_cp',String(tp))}
   return {rows:rows,pcs:pcs,piece:lp};
  };
  var A=window.__MK_A;
  if(!A||!A.saveprod||A.saveprod.__sp157)return;
  var _sp=A.saveprod;
  A.saveprod=function(){
   var v=null;
   try{v=window.__SAVEPROD157()}catch(e){v=null}
   if(v&&v.err){var _nm30=String(((document.getElementById('e_name')||{}).value)||'').trim();ST.err=_nm30?v.err:'اكتب اسم الصنف';try{render()}catch(e){};return}
   var p=(window.ST&&window.ST.edit)||null,pid=(p&&p.id)?p.id:null;
   var r=_sp.apply(this,arguments);
   if(pid&&v&&v.rows&&v.rows.length){
    var out=v.rows.map(function(x,i){return {unit:x.unit,pieces:v.pcs[i],price:(n157(x.price)==null?null:n157(x.price)),active:true}});
    rpc('admin_save_product_units',{p_pid:Number(pid),p_rows:out}).then(function(){
     var vals=(window.__WPU3&&window.__WPU3.vals)||{},jobs=[];
     Object.keys(vals).forEach(function(k){
      var a=String(k).split('|'),w=a[0],u=a[1],raw=String(vals[k]==null?'':vals[k]).trim();
      if(raw===''||!w||!u)return;
      var n=Number(raw);if(!isFinite(n)||n<0)return;
      jobs.push(rpc('admin_save_unit_price',{p_pid:Number(pid),p_wh:w,p_unit:u,p_price:n}).catch(function(){}));
     });
     if(!jobs.length)return null;
     return Promise.all(jobs).then(function(){try{window.__WPU3.vals={};window.__WPU3.rows=null;window.__WPU3.msg='اتحفظت أسعار المخازن'}catch(e){}});
    }).catch(function(){}).then(function(){try{render()}catch(e){}});
    try{if(window.__U3VERIFY89)window.__U3VERIFY89(pid,out).then(function(miss){if(!miss)return;try{toast('الوحدات اتحفظت ما عدا: '+miss.map(function(r){return r.unit}).join('، ')+' — جرّب تحفظ تاني')}catch(e){}})}catch(e){}
   }
   return r;
  };
  A.saveprod.__sp157=1;
 }catch(e){}
})();
/* patch158: staff status changes are written into orders.history so the timeline matches the title */
(function(){
 try{
  if(window.__ORDH158)return; window.__ORDH158=1;
  var _ord=window.__ORD;
  if(typeof _ord!=='function')return;
  window.__ORD=function(id,f){
   var st=f&&f.status;
   if(!st)return _ord.apply(this,arguments);
   var o=null;
   try{o=(window.ST&&ST.orders||[]).filter(function(x){return String(x.id)===String(id)})[0]}catch(e){}
   var hist=[];
   try{hist=Array.isArray(o&&o.history)?o.history.slice():[]}catch(e){hist=[]}
   var last=hist[hist.length-1];
   if(!last||String(last.st)!==String(st))hist.push({st:String(st),ts:new Date().toISOString()});
   var b={status:st};
   if(f&&f.rep)b.rep_id=f.rep;
   if(f&&f.slot)b.delivery_slot=f.slot;
   function verify76(){
    if(!(f&&f.rep))return Promise.resolve(null);
    return api('/rest/v1/orders?select=id,status,rep_id&id=eq.'+encodeURIComponent(id)).then(function(rows){
     var r0=(rows||[])[0];
     if(!r0||String(r0.status)!==String(st)||String(r0.rep_id||'')!==String(f.rep))throw Error('save_not_applied');
     return r0;
    });
   }
   /* patch99: نداء واحد بس — الحالة والسجل في نفس الـPATCH، ولو فشل نداء واحد للـrpc */
   var body1={status:st,history:hist};
   if(f&&f.rep)body1.rep_id=f.rep;
   if(f&&f.slot)body1.delivery_slot=f.slot;
   return api('/rest/v1/orders?id=eq.'+id,{method:'PATCH',body:body1}).then(function(r){
    return verify76().then(function(){return r});
   }).catch(function(e){
    var p={p_id:id,p_status:st};
    if(f&&f.rep)p.p_rep=f.rep;
    if(f&&f.slot)p.p_slot=f.slot;
    return rpc('admin_set_order',p).then(function(r2){
     return verify76().then(function(){return r2});
    });
   });
  };
 }catch(e){}
})();

/* patch159: the assign picker must say why it is empty instead of showing a bare dropdown */
(function(){
 try{
  if(window.__REP159)return; window.__REP159=1;
  if(typeof render!=='function')return;
  var r0=render;
  render=function(){
   var out=r0.apply(this,arguments);
   try{
    var sels=document.querySelectorAll('select[id^="rep_"]');
    for(var i=0;i<sels.length;i++){
     var s=sels[i]; if(!s||!s.parentNode)continue;
     if(s.options&&s.options.length>1)continue;
     var host=s.parentNode;
     if(host.querySelector('.repnone159'))continue;
     var all=[]; try{all=(ST.reps||[]).filter(function(r){return r&&r.role==='rep'})}catch(e){}
     var d=document.createElement('div');
     d.className='mut repnone159';
     d.style.marginTop='6px';
     d.textContent=all.length
       ?('فيه '+all.length+' حساب مندوب بس مش مفعّل. فعّله من «الفريق» الأول.')
       :'مفيش حساب مندوب متاح. أضف مندوب من «الفريق» الأول.';
     host.insertBefore(d,s.nextSibling);
     var b=host.querySelector('[data-a="assign"]');
     if(b){b.disabled=true;b.style.opacity='.55'}
    }
   }catch(e){}
   return out;
  };
 }catch(e){}
})();
