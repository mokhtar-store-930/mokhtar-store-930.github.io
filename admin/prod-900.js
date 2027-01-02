/* prod-900 — شاشة الصنف الجديدة (بنفس أسلوب sale-900 / buy-900)
   الشاشة القديمة تفضل في الـDOM مخفية، وبنكتب فيها القيم قبل الحفظ عشان منطق السيرفر يفضل زي ما هو. */
(function () {
  if (window.__PROD900) return;
  window.__PROD900 = 1;

  function STx() { return (window.__MK && window.__MK.ST) || window.ST || null; }
  function Xx() { return (window.__MK && window.__MK.X) || window.X || null; }
  function Ax() { return (window.__MK && window.__MK.A) || window.A || null; }
  function api() { try { return window.__MK.api; } catch (e) { return null; } }
  function rpc() { try { return window.__MK.rpc; } catch (e) { return null; } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(x) { var v = Number(x || 0); if (!isFinite(v)) v = 0; return (Math.round(v * 100) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }); }
  function nm(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; }

  var S = { root: null, mounted: false, pid: null, rows: [], prices: {}, whp: [], busy: false, msg: '', err: '', loadedFor: null, noUnitBc: false, bcChecked: false };

  var DEF = { c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة' };
  function ulist() {
    var l = ((window.__UN && window.__UN.list) || []).filter(function (u) { return u && u.code && u.active !== false; });
    if (!l.length) l = [{ code: 'c', name: 'كرتونة' }, { code: 'b', name: 'علبة' }, { code: 'p', name: 'قطعة' }];
    return l;
  }
  function uname(c) { var u = ulist().filter(function (x) { return x.code === c; })[0]; return u ? (u.name || DEF[u.code] || u.code) : (DEF[c] || c); }
  function whList() { try { return ((window.__WH || {}).list) || []; } catch (e) { return []; } }
  function whId() { try { return (window.__WH || {}).id; } catch (e) { return null; } }

  var CSS = ''
    + '#prod900{position:fixed;inset:0;z-index:9600;background:#eef1f8;display:none;flex-direction:column;font-family:Tahoma,Arial,sans-serif}'
    + '#prod900.on{display:flex}'
    + '#prod900 .p9h{background:#1e2380;color:#fff;display:flex;align-items:center;gap:8px;padding:10px 12px;flex:none}'
    + '#prod900 .p9t{flex:1;font-weight:bold;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#prod900 .p9x{width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.45);background:transparent;color:#fff;font-size:16px;line-height:1}'
    + '#prod900 .p9save{height:34px;padding:0 14px;border-radius:10px;border:1px solid #e0a11a;background:#f2b51d;color:#1e2380;font-weight:bold;font-size:13px}'
    + '#prod900 .p9b{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 10px 90px}'
    + '#prod900 .p9sec{background:#fff;border:1px solid #e3e7f2;border-radius:14px;padding:10px;margin-bottom:10px}'
    + '#prod900 .p9st{font-weight:bold;font-size:13px;color:#1e2380;margin-bottom:8px;display:flex;align-items:center;gap:6px}'
    + '#prod900 .p9st b{font-weight:bold}'
    + '#prod900 input,#prod900 select{width:100%;height:38px;border:1px solid #d7dcee;border-radius:10px;background:#fff;padding:0 9px;font-size:13px;font-family:inherit;box-sizing:border-box}'
    + '#prod900 input:focus,#prod900 select:focus{outline:none;border-color:#1e2380}'
    + '#prod900 .p9lb{font-size:11px;color:#6b7280;margin:6px 2px 3px;display:block}'
    + '#prod900 .p9u{background:#f7f8fd;border:1px solid #e3e7f2;border-radius:12px;padding:8px;margin-bottom:8px}'
    + '#prod900 .p9ur{display:flex;gap:6px;align-items:center;margin-bottom:6px}'
    + '#prod900 .p9ur:last-child{margin-bottom:0}'
    + '#prod900 .p9ur .sp{flex:1;min-width:0}'
    + '#prod900 .p9f{flex:0 0 86px;width:86px}'
    + '#prod900 .p9cam{flex:0 0 40px;width:40px;height:38px;border-radius:10px;border:1px solid #d7dcee;background:#fff;font-size:15px}'
    + '#prod900 .p9del{flex:0 0 34px;width:34px;height:38px;border-radius:10px;border:1px solid #f0c9c9;background:#fdf3f3;color:#b91c1c;font-weight:bold}'
    + '#prod900 .p9add{width:100%;height:40px;border-radius:11px;border:1px dashed #1e2380;background:#fff;color:#1e2380;font-weight:bold;font-size:13px;margin-top:2px}'
    + '#prod900 .p9big{height:52px!important;font-size:22px!important;font-weight:bold;text-align:center}'
    + '#prod900 .p9hint{font-size:11px;color:#4b5563;margin-top:6px;line-height:1.5}'
    + '#prod900 .p9whp{display:grid;gap:5px 6px;align-items:center;margin-top:4px}'
    + '#prod900 .p9whph{font-size:11px;font-weight:700;color:#1e2380;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#prod900 .p9whpn{font-size:11px;font-weight:700;color:#1e2380;white-space:normal;line-height:1.25;word-break:break-word}'
    + '#prod900 .p9whp input{width:100%;height:34px;min-height:0;text-align:center;font-size:12.5px;font-weight:700;padding:0 4px}'
    + '#prod900 .p9row{display:flex;gap:6px}'
    + '#prod900 .p9row>div{flex:1;min-width:0}'
    + '#prod900 .p9btn{height:40px;border-radius:11px;border:1px solid #1e2380;background:#1e2380;color:#fff;font-weight:bold;font-size:13px;padding:0 12px}'
    + '#prod900 .p9btn.g{background:#fff;color:#1e2380}'
    + '#prod900 .p9msg{font-size:12px;font-weight:bold;margin-top:8px}'
    + '#prod900 .p9pv{width:74px;height:74px;border-radius:12px;border:1px dashed #c9bfa5;background:#dfe1f2 center/cover no-repeat;flex:none}'
    + '#prod900 .p9up{display:flex;gap:8px;align-items:center}'
    + 'body.ovx-p9-on .sheet{display:none!important}'
    + 'body.ovx-p9-on .mkwin .sheet{display:none!important}';

  function styleOnce() {
    if (document.getElementById('prod900css')) return;
    var st = document.createElement('style');
    st.id = 'prod900css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function isOpen() {
    var st = STx();
    return !!(st && st.edit);
  }

  function unitRowHtml(r, i) {
    var opts = ulist().map(function (u) {
      return '<option value="' + esc(u.code) + '"' + (u.code === r.unit ? ' selected' : '') + '>' + esc(u.name || DEF[u.code] || u.code) + '</option>';
    }).join('');
    return '<div class="p9u" data-u3row="' + i + '">'
      + '<div class="p9ur"><input id="p9bc_' + i + '" dir="ltr" inputmode="numeric" placeholder="باركود ' + esc(uname(r.unit)) + '" value="' + esc(r.barcode || '') + '">'
      + '<button type="button" class="p9cam" data-p9="scan" data-i="' + i + '" title="مسح باركود">📷</button>'
      + '<button type="button" class="p9del" data-p9="del" data-i="' + i + '" title="حذف الوحدة">✕</button></div>'
      + '<div class="p9ur"><div class="sp"><span class="p9lb">الوحدة</span><input list="p9ulist" data-p9="unit" data-i="' + i + '" value="' + esc(uname(r.unit || '')) + '" placeholder="اسم الوحدة"></div>'
      + '<div class="p9f"><span class="p9lb">فيها كام</span><input id="p9f_' + i + '" inputmode="decimal" value="' + esc((r.par != null && r.par !== '') ? r.par : (r.factor == null ? '' : r.factor)) + '" placeholder="—"></div>'
      + '<div class="p9f"><span class="p9lb">السعر</span><input id="p9pr_' + i + '" inputmode="decimal" value="' + esc(r.price == null ? '' : r.price) + '"></div></div>'
      + '</div>';
  }

  function bodyHtml(p) {
    var cats = [];
    (STx() && STx().prods || []).forEach(function (x) { if (x.cat && cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat);
    var catOpts = cats.map(function (c) { return '<option value="' + esc(c) + '"' + (String(p.cat) === String(c) ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
    var ws = whList();
    var whOpts = ws.map(function (w) { return '<option value="' + esc(w.id) + '"' + (String(w.id) === String(whId()) ? ' selected' : '') + '>' + esc(w.name) + '</option>'; }).join('');
    var uOpts = ulist().map(function (u) { return '<option value="' + esc(u.code) + '">' + esc(u.name || DEF[u.code]) + '</option>'; }).join('');
    var h = '';
    h += '<div class="p9sec"><span class="p9lb">اسم الصنف</span><input id="p9name" value="' + esc(p.name || '') + '">';
    h += '<span class="p9lb">القسم</span><select id="p9cat">' + catOpts + '<option value="__new">+ قسم جديد</option></select>';
    h += '<input id="p9catnew" placeholder="اسم القسم الجديد" style="display:none;margin-top:6px">';
    h += '</div>';

    h += '<div class="p9sec"><div class="p9st">صورة المنتج</div><div class="p9up">'
      + '<div class="p9pv" id="e_img900_pv"' + (p.image_url ? ' style="background-image:url(\'' + esc(p.image_url) + '\');border-style:solid"' : '') + '></div>'
      + '<div style="flex:1;min-width:0"><div class="p9row" style="margin-bottom:6px">'
      + '<div><label class="p9btn g" style="display:block;text-align:center;line-height:38px;height:38px;cursor:pointer">🖼 المعرض<input type="file" accept="image/*" data-up="e_img900" data-f="products" style="display:none"></label></div>'
      + '<div><label class="p9btn g" style="display:block;text-align:center;line-height:38px;height:38px;cursor:pointer">📷 كاميرا<input type="file" accept="image/*" capture="environment" data-up="e_img900" data-f="products" style="display:none"></label></div>'
      + '</div><input id="e_img900" dir="ltr" placeholder="أو الصق رابط صورة" value="' + esc(p.image_url || '') + '"></div></div>'
      + '<div class="p9msg" id="e_img900_st" style="color:#6b7280"></div></div>';

    h += '<div class="p9sec"><div class="p9st">الوحدات <b style="font-size:11px;color:#6b7280;font-weight:normal">(الوحدة، الكرتونة فيها كام، السعر)</b></div>';
    h += '<div class="p9ur" style="margin-bottom:8px"><div class="sp"><span class="p9lb">باركود الصنف</span><input id="p9bcprod" dir="ltr" inputmode="numeric" placeholder="باركود البحث" value="' + esc((STx() && STx().edit && STx().edit.barcode) || '') + '"></div></div>';
    h += '<datalist id="p9ulist">' + ulist().map(function (u) { var _nm = u.name || DEF[u.code] || u.code; return '<option value="' + esc(_nm) + '">' + esc(_nm) + '</option>'; }).join('') + '</datalist>';
    h += '<div id="p9units">';
    for (var i = 0; i < S.rows.length; i++) h += unitRowHtml(S.rows[i], i);
    h += '</div><button type="button" class="p9add" data-p9="add">+ وحدة</button>';
    h += '<div class="p9hint" id="p9sum"></div></div>';

    h += '<div class="p9sec"><div class="p9st">المخزون</div>';
    if (ws.length > 1) { h += '<span class="p9lb">المخزن</span><select id="p9wh">' + whOpts + '</select>'; }
    h += '<div class="p9row" style="margin-top:6px"><div style="flex:0 0 96px"><span class="p9lb">الوحدة</span><select id="p9stku">' + uOpts + '</select></div>'
      + '<div style="flex:1"><span class="p9lb">الكمية</span><input id="p9qty" class="p9big" inputmode="decimal" placeholder="0"></div></div>'
      + '<div class="p9hint" id="p9conv"></div>'
      + '<div class="p9row" style="margin-top:8px"><div><button type="button" class="p9btn" data-p9="adjust" style="width:100%">تعديل المخزون</button></div>'
      + '<div><button type="button" class="p9btn g" data-p9="opening" style="width:100%">رصيد افتتاحي</button></div></div>'
      + '<div class="p9msg" id="p9stkmsg"></div></div>';

    h += '<div class="p9sec"><div class="p9st">أسعار المخازن</div><div id="p9whp"></div></div>';

    h += '<div class="p9sec"><div class="p9row"><div><span class="p9lb">تكلفة القطعة</span><input id="p9cost" inputmode="decimal" value="' + esc(p.cost || '') + '"></div>'
      + '<div><span class="p9lb">حد الطلب</span><input id="p9min" inputmode="numeric" value="' + esc(p.min_stock || 0) + '"></div></div>'
      + '<div class="p9row" style="margin-top:6px"><div><span class="p9lb">تاريخ الصلاحية</span><input id="p9exp" type="date" value="' + esc(p.exp || '') + '"></div>'
      + '<div><span class="p9lb">مميز</span><label style="display:flex;align-items:center;gap:6px;height:38px;font-size:12px"><input type="checkbox" id="p9feat" style="width:auto"' + (p.featured ? ' checked' : '') + '> منتج مميز</label></div></div>'
      + '<span class="p9lb">وصف (اختياري)</span><textarea id="p9desc" rows="2" style="width:100%;border:1px solid #d7dcee;border-radius:10px;padding:8px;font-size:13px;font-family:inherit">' + esc(p.description || '') + '</textarea>'
      + '<div class="p9msg" id="p9err" style="color:#b91c1c"></div></div>';
    return h;
  }

  function build() {
    var p = STx() && STx().edit;
    if (!p) return;
    styleOnce();
    var w = document.getElementById('prod900');
    if (!w) {
      w = document.createElement('div');
      w.id = 'prod900';
      document.body.appendChild(w);
    }
    w.innerHTML = '<div class="p9h"><span class="p9t">' + (p.id ? 'تعديل صنف' : 'صنف جديد') + '</span>'
      + '<button type="button" class="p9save" data-p9="save">حفظ</button>'
      + '<button type="button" class="p9x" data-p9="close">✕</button></div>'
      + '<div class="p9b" id="p9body">' + bodyHtml(p) + '</div>';
    S.root = w;
    S.mounted = true;
    w.classList.add('on');
    document.body.classList.add('ovx-p9-on');
    paintUnits();
    paintWhp();
    paintConv();
    wire(w);
  }

  function destroy() {
    var w = document.getElementById('prod900');
    if (w) { w.classList.remove('on'); w.innerHTML = ''; }
    S.mounted = false;
    S.root = null;
    S.loadedFor = null;
    document.body.classList.remove('ovx-p9-on');
  }

  function paintUnits() {
    var host = document.getElementById('p9units');
    if (!host) return;
    var h = '';
    for (var i = 0; i < S.rows.length; i++) h += unitRowHtml(S.rows[i], i);
    host.innerHTML = h;
    var sum = document.getElementById('p9sum');
    if (sum) {
      var s = '';
      if (S.rows.length) {
        var parts = [];
        for (var k = 0; k < S.rows.length - 1 && k < 3; k++) {
          var _pv = nm(S.rows[k].par);
          if (!(_pv > 0)) _pv = nm(S.rows[k].factor);
          parts.push(uname(S.rows[k].unit) + ' = ' + num(_pv || 1) + ' ' + uname(S.rows[k + 1].unit));
        }
        s = parts.join(' · ');
      }
      sum.textContent = s;
    }
  }

  function paintConv() {
    var el = document.getElementById('p9conv');
    if (!el) return;
    var u = (document.getElementById('p9stku') || {}).value || 'c';
    var q = nm((document.getElementById('p9qty') || {}).value);
    var per = 1, found = false;
    for (var _i = 0; _i < S.rows.length; _i++) {
      if (String(S.rows[_i].unit) === String(u)) { per = piecesOf(_i) || 1; found = true; break; }
    }
    if (!found && S.rows.length) per = piecesOf(0) || 1;
    var pieces = q * per;
    var txt = '';
    if (q) txt = num(q) + ' ' + uname(u) + ' = ' + num(pieces) + ' ' + uname('p');
    var cur = '';
    try { if (typeof window.__PSTK === 'function') cur = ' • المتاح: ' + num(window.__PSTK(STx().edit)) + ' ' + uname('p'); } catch (e) {}
    el.textContent = txt + cur;
  }

  function readWhp() {
    try {
      var ws = whList();
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i];
        var row = null;
        for (var k = 0; k < S.whp.length; k++) { if (String(S.whp[k].warehouse_id) === String(w.id)) { row = S.whp[k]; break; } }
        if (!row) { row = { warehouse_id: w.id }; S.whp.push(row); }
        for (var j = 0; j < S.rows.length; j++) {
          var inp = document.querySelector('[data-whp="' + w.id + '"][data-u="' + S.rows[j].unit + '"]');
          if (inp) row[S.rows[j].unit] = String(inp.value || '');
        }
      }
    } catch (e) {}
  }

  function paintWhp() {
    var host = document.getElementById('p9whp');
    if (!host) return;
    var ws = whList();
    if (!ws.length) { host.innerHTML = '<div class="p9hint">مفيش مخازن متاحة.</div>'; return; }
    var us = S.rows.map(function (r) { return r.unit; });
    if (!us.length) us = ['c'];
    var cols = '88px ' + us.map(function () { return '1fr'; }).join(' ');
    var h = '<div class="p9whp" style="grid-template-columns:' + cols + '">';
    h += '<span></span>';
    for (var u = 0; u < us.length; u++) h += '<b class="p9whph">' + esc(uname(us[u])) + '</b>';
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i];
      var row = null;
      for (var k = 0; k < S.whp.length; k++) { if (String(S.whp[k].warehouse_id) === String(w.id)) { row = S.whp[k]; break; } }
      row = row || {};
      h += '<span class="p9whpn">' + esc(w.name) + '</span>';
      for (var j = 0; j < us.length; j++) {
        var v = row[us[j]];
        h += '<input data-whp="' + esc(w.id) + '" data-u="' + esc(us[j]) + '" inputmode="decimal" placeholder="—" value="' + esc(v == null ? '' : v) + '">';
      }
    }
    h += '</div>';
    host.innerHTML = h;
  }

  function loadData(p) {
    if (!p || !p.id) { S.rows = [{ unit: 'c', factor: '', price: p && p.carton_price || '', barcode: '' }]; if (p && Number(p.per) > 1) S.rows.push({ unit: 'p', factor: Number(p.per), price: p.piece_price || '', barcode: '' }); return Promise.resolve(); }
    if (String(S.loadedFor) === String(p.id)) return Promise.resolve();
    var f = api();
    var jobs = [];
    S.pars = {};
    jobs.push(f('/rest/v1/app_flags?select=v&k=eq.' + encodeURIComponent('unit_par:' + String(p.id))).then(function (r) {
      var v = (r && r[0] && r[0].v) || '';
      try { S.pars = v ? (typeof v === 'string' ? JSON.parse(v) : v) : {}; } catch (e) { S.pars = {}; }
      if (!S.pars || typeof S.pars !== 'object') S.pars = {};
    }).catch(function () { S.pars = {}; }));
    jobs.push(f('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.' + encodeURIComponent(p.id)).then(function (r) {
      var rows = (r || []).filter(function (x) { return x.active !== false; }).sort(function (a, b) { return Number(b.pieces || 0) - Number(a.pieces || 0); });
      var _rel = relFactors(rows);
      S.rows = rows.map(function (x, i) {
        var _p = (S.pars && S.pars[String(x.unit)] != null) ? S.pars[String(x.unit)] : _rel[i];
        return { unit: x.unit, factor: _p, par: _p, pieces: Number(x.pieces) || 1, price: x.price == null ? '' : x.price, barcode: '' };
      });
      if (!S.rows.length) S.rows = [{ unit: 'c', factor: '', price: p.carton_price || '', barcode: '' }];
      S.loadedFor = p.id;
    }).catch(function () {
      S.rows = [{ unit: 'c', factor: '', price: p.carton_price || '', barcode: '' }];
      S.loadedFor = null;
      S.err = 'وحدات الصنف ما اتقريتش — قفل الشاشة وافتحها تاني';
    }));
    jobs.push(f('/rest/v1/warehouse_prices?select=warehouse_id,unit,carton_price,piece_price,wholesale_price&unit=neq.__&product_id=eq.' + encodeURIComponent(p.id)).then(function (r) {
      var m = [];
      (r || []).forEach(function (x) {
        var row = m.filter(function (y) { return String(y.warehouse_id) === String(x.warehouse_id); })[0];
        if (!row) { row = { warehouse_id: x.warehouse_id }; m.push(row); }
        var v;
        if (String(x.unit) === 'c') { v = x.carton_price; if (v == null) v = x.piece_price; }
        else { v = x.piece_price; if (v == null) v = x.carton_price; }
        if (v == null) v = x.wholesale_price;
        row[x.unit] = v;
      });
      S.whp = m;
    }).catch(function () { S.whp = []; }));
    var R = rpc();
    return Promise.all(jobs).then(function () {
      if (!R) return;
      var _flagKey = 'unit_bc:' + String(p.id);
      var _flagRead = function (cb) {
        f('/rest/v1/app_flags?select=v&k=eq.' + encodeURIComponent(_flagKey)).then(function (r) {
          var v = (r && r[0] && r[0].v) || '';
          var m = {};
          try { m = v ? (typeof v === 'string' ? JSON.parse(v) : v) : {}; } catch (e) { m = {}; }
          cb(m || {});
        }).catch(function () { cb({}); });
      };
      var _put = function (m) {
        var any = false;
        S.rows.forEach(function (row) { if (m[String(row.unit)]) { row.barcode = m[String(row.unit)]; any = true; } });
        if (!any && p.barcode && S.rows.length) S.rows[0].barcode = String(p.barcode);
      };
      var _bcProbe = function () {
        if (S.bcChecked) return;
        S.bcChecked = true;
        var R0 = rpc();
        if (!R0) { S.noUnitBc = true; return; }
        Promise.resolve(R0('admin_unit_barcodes', { p_product: 0 })).then(function () { S.noUnitBc = false; }).catch(function (e) {
          var m0 = String((e && (e.message || e.error || e.hint)) || e || '');
          if (/PGRST202|PGRST205|42P01|does not exist|schema cache|Could not find the function/i.test(m0)) { S.noUnitBc = true; try { paint(); } catch (x) {} }
          else { S.noUnitBc = false; }
        });
      };
      try { _bcProbe(); } catch (e) {}
      return R('admin_unit_barcodes', { p_product: Number(p.id) }).then(function (r) {
        var m = {};
        (r || []).forEach(function (x) { var _u = String((x && (x.unit || x.unit_code)) || ''); if (_u && x.barcode) m[_u] = String(x.barcode); });
        if (Object.keys(m).length) { _put(m); return; }
        return _flagRead(function (fm) { if (Object.keys(fm).length) _put(fm); });
        return f('/rest/v1/unit_barcodes?select=unit,barcode&product_id=eq.' + encodeURIComponent(p.id)).then(function (rows) {
          var m2 = {};
          (rows || []).forEach(function (x) { if (x && x.unit) m2[String(x.unit)] = x.barcode; });
          _put(m2);
        }).catch(function () {});
      }).catch(function () {
        return f('/rest/v1/unit_barcodes?select=unit,barcode&product_id=eq.' + encodeURIComponent(p.id)).then(function (rows) {
          var m2 = {};
          (rows || []).forEach(function (x) { if (x && x.unit) m2[String(x.unit)] = x.barcode; });
          _put(m2);
        }).catch(function () {});
      });
    });
  }

  function readRows() {
    for (var i = 0; i < S.rows.length; i++) {
      var bc = document.getElementById('p9bc_' + i);
      var sel = document.querySelector('[data-p9="unit"][data-i="' + i + '"]');
      var f = document.getElementById('p9f_' + i);
      var pr = document.getElementById('p9pr_' + i);
      if (bc) S.rows[i].barcode = String(bc.value || '').trim();
      if (sel) {
        var _t = String(sel.value || '').trim();
        var _c = _t;
        try {
          var _known = ulist() || [];
          for (var _z = 0; _z < _known.length; _z++) {
            var _n = String(_known[_z].name || DEF[_known[_z].code] || _known[_z].code);
            if (_n === _t) { _c = String(_known[_z].code); break; }
          }
        } catch (e) {}
        S.rows[i].unit = _c;
      }
      if (f) { S.rows[i].par = f.value; S.rows[i].factor = f.value; }
      if (pr) S.rows[i].price = pr.value;
    }
  }

  function relFactors(rows) {
    var pcs = (rows || []).map(function (x) { return Number(x.pieces || 0) || 1; });
    var cum = true;
    for (var q = 1; q < pcs.length; q++) if (pcs[q] > pcs[q - 1]) { cum = false; break; }
    return pcs.map(function (v, i) {
      if (i >= pcs.length - 1) return 1;
      return cum ? (pcs[i + 1] ? Math.round((v / pcs[i + 1]) * 1000) / 1000 : 1) : v;
    });
  }

  function piecesOf(i) {
    var pcs = 1;
    for (var k = S.rows.length - 1; k >= i; k--) {
      var v = nm((S.rows[k] || {}).par);
      if (!(v > 0)) v = nm((S.rows[k] || {}).factor);
      if (!(v > 0)) v = 1;
      pcs *= v;
    }
    return pcs;
  }

  function hasChanges() {
    try {
      var p = STx() && STx().edit;
      var name = String((document.getElementById('p9name') || {}).value || '').trim();
      if (name && (!p || String(name) !== String(p.name || ''))) return true;
      for (var i = 0; i < S.rows.length; i++) {
        if (String(S.rows[i].barcode || '').trim()) return true;
        if (String(S.rows[i].price || '').trim()) return true;
      }
      var q = document.getElementById('p9qty');
      if (q && String(q.value || '').trim()) return true;
      var img = document.getElementById('e_img900');
      if (img && String(img.value || '').trim()) return true;
    } catch (e) {}
    return false;
  }

  function closeScreen() {
    var p = STx() && STx().edit;
    var fresh = !(p && p.id);
    if (fresh && hasChanges()) {
      var ok = true;
      try { ok = window.confirm('تخرج من غير حفظ؟'); } catch (e) { ok = true; }
      if (!ok) return;
    }
    try { var st = STx(); if (st) st.edit = null; } catch (e) {}
    destroy();
    try { var A = Ax(); if (A && A.closest) A.closest({ a: 'closest' }); } catch (e) {}
    try { if (window.__MK && window.__MK.render) window.__MK.render(); } catch (e) {}
  }

  function syncOldUnits() {
    try {
      var pp = 0;
      for (var k = 0; k < S.rows.length; k++) {
        if (String(S.rows[k].unit) === 'p') { pp = nm(S.rows[k].price); break; }
      }
      if (!pp) {
        var top = S.rows[0] || {};
        var per = S.rows.length ? piecesOf(0) : 1;
        pp = per > 1 ? Math.round((nm(top.price) / per) * 1000) / 1000 : nm(top.price);
      }
      for (var i = 0; i < 3; i++) {
        var sel = document.getElementById('u3_n_' + i);
        if (!sel) break;
        var r = S.rows[i];
        if (r) {
          try { sel.value = r.unit; } catch (e) {}
          var pr = document.getElementById('u3_p_' + i);
          if (pr) pr.value = String(nm(r.price) || '');
          var f = document.getElementById('u3_f_' + i);
          if (f) f.value = (nm(r.factor) > 0 ? String(nm(r.factor)) : '');
        } else {
          var pr2 = document.getElementById('u3_p_' + i);
          if (pr2) pr2.value = String(pp || '');
          var f2 = document.getElementById('u3_f_' + i);
          if (f2 && i > 0) f2.value = '1';
        }
      }
    } catch (e) {}
  }

  function doSave() {
    var A = Ax(), p = STx() && STx().edit;
    if (!A || !A.saveprod || !p) return;
    readRows();
    var name = String((document.getElementById('p9name') || {}).value || '').trim();
    var err = document.getElementById('p9err');
    if (!name) { if (err) { err.textContent = 'اكتب اسم الصنف'; err.style.color = '#b91c1c'; } return; }
    var catSel = document.getElementById('p9cat');
    var catNew = document.getElementById('p9catnew');
    var cat = catSel ? catSel.value : '';
    if (cat === '__new') cat = String((catNew || {}).value || '').trim() || 'عام';
    var pid = p.id || null;
    var top = S.rows[0] || {};
    var prow = S.rows.filter(function (r) { return String(r.unit) === 'p'; })[0] || null;
    var per = prow ? (nm(prow.factor) || 1) : (S.rows.length ? piecesOf(0) : 1);
    var cp = nm(top.price);
    var pp = prow ? nm(prow.price) : (per > 1 ? Math.round((cp / per) * 100) / 100 : cp);
    var bcTop = '';
    for (var i = 0; i < S.rows.length; i++) { if (String(S.rows[i].unit) === 'p' && String(S.rows[i].barcode || '').trim()) bcTop = String(S.rows[i].barcode).trim(); }
    if (!bcTop) bcTop = String(top.barcode || '').trim();

    function put(id, v) { var e = document.getElementById(id); if (e) e.value = v; }
    put('e_name', name);
    put('e_cat', cat || 'عام');
    put('e_cp', cp);
    put('e_pp', pp);
    put('e_per', Math.max(1, Math.round(per)));
    put('e_cost', nm((document.getElementById('p9cost') || {}).value));
    put('e_min', Math.round(nm((document.getElementById('p9min') || {}).value)) || 0);
    put('e_exp', String((document.getElementById('p9exp') || {}).value || ''));
    put('e_desc', String((document.getElementById('p9desc') || {}).value || ''));
    var imgEl = document.getElementById('e_img900');
    put('e_img', imgEl ? String(imgEl.value || '') : '');
    var feat = document.getElementById('p9feat');
    var oldFeat = document.getElementById('e_feat');
    if (oldFeat) oldFeat.checked = !!(feat && feat.checked);
    var oldCatSel = document.getElementById('e_cat_sel');
    if (oldCatSel) { try { oldCatSel.value = cat; } catch (e) {} }

    /* الباركود العام: نحطه صريح عشان الحفظ ما يولدش باركود جديد كل مرة */
    try {
      var bcIn = document.getElementById('e_bc');
      if (!bcIn) {
        bcIn = document.createElement('input');
        bcIn.type = 'hidden';
        bcIn.id = 'e_bc';
        (document.querySelector('.sheet') || document.body).appendChild(bcIn);
      }
      bcIn.value = String(p.barcode || bcTop || '');
    } catch (e) {}

    syncOldUnits();

    /* صنف جديد: الكمية الافتتاحية بالقطع تروح لحقل الرصيد الافتتاحي القديم */
    if (!pid) {
      try {
        var qv = nm((document.getElementById('p9qty') || {}).value);
        var qu = (document.getElementById('p9stku') || {}).value || 'c';
        var qi = 0;
        for (var z = 0; z < S.rows.length; z++) { if (String(S.rows[z].unit) === String(qu)) { qi = z; break; } }
        var pcsOut = Math.round(qv * (S.rows.length ? piecesOf(qi) : 1) * 1000) / 1000;
        put('e_stock', pcsOut > 0 ? String(pcsOut) : '0');
        var wsel2 = document.getElementById('p9wh');
        if (wsel2) put('e_stock_wh', wsel2.value);
      } catch (e) {}
    }

    /* بلوك الوحدات القديم ملوش لازمة دلوقتي — نوقفه وقت الحفظ */
    var _u3save = null;
    try { if (window.__U3 && window.__U3.save) { _u3save = window.__U3.save; window.__U3.save = function () {}; } } catch (e) {}

    var btn = document.querySelector('#prod900 [data-p9="save"]');
    if (btn) { btn.disabled = true; btn.textContent = 'بيحفظ...'; }
    if (err) { err.textContent = ''; }

    try { A.saveprod(); } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = 'حفظ'; }
      if (err) err.textContent = 'الحفظ فشل: ' + String(e && e.message || e);
      return;
    }
    var tries = 0;
    var tick = setInterval(function () {
      tries++;
      var still = STx() && STx().edit;
      if (!still || tries > 40) {
        clearInterval(tick);
        if (btn) { btn.disabled = false; btn.textContent = 'حفظ'; }
        if (still) {
          var e1 = document.getElementById('p9err');
          if (e1) { e1.style.color = '#b91c1c'; e1.textContent = (STx() && STx().err) || 'الصنف ماتحفظش — جرّب تاني'; }
          return;
        }
        try { if (_u3save && window.__U3) window.__U3.save = _u3save; } catch (e) {}
        if (pid) { saveUnits(pid, bcTop); return; }
        var f2 = api();
        if (!f2 || !bcTop) { done('اتحفظ الصنف'); return; }
        f2('/rest/v1/products?barcode=eq.' + encodeURIComponent(bcTop) + '&select=id').then(function (rr) {
          var nid = rr && rr[0] && rr[0].id;
          if (!nid) { done('اتحفظ الصنف'); return; }
          saveUnits(nid, bcTop);
        }).catch(function () { done('اتحفظ الصنف'); });
      }
    }, 200);
  }

  var UNAMES_ALL = { c: 'كرتونة', b: 'علبة', p: 'قطعة', dz: 'دستة', d: 'دستة' };
  function ensureUnits(codes, cb) {
    var f = api();
    if (!f || !codes.length) { cb(); return; }
    var jobs = codes.map(function (code) {
      return f('/rest/v1/units?select=code&code=eq.' + encodeURIComponent(code)).then(function (r) {
        if (r && r.length) return null;
        return f('/rest/v1/units', {
          method: 'POST',
          prefer: 'resolution=merge-duplicates,return=minimal',
          body: [{ code: code, name: UNAMES_ALL[code] || code, active: true }]
        }).catch(function () { return null; });
      }).catch(function () { return null; });
    });
    Promise.all(jobs).then(function () { cb(); }, function () { cb(); });
  }
  try { window.__ensureUnits900 = ensureUnits; } catch (e) {}
  try {
    window.__savePU900 = function (pid, rows) {
      var _badRows = false;
      (rows || []).forEach(function (r) { if (!r || !String(r.unit || '').trim()) _badRows = true; });
      if (_badRows) return Promise.resolve();
      var codes = [];
      (rows || []).forEach(function (r) { if (r && r.unit && codes.indexOf(r.unit) < 0) codes.push(r.unit); });
      return new Promise(function (res) { ensureUnits(codes, function () { res(); }); }).then(function () {
        var R = rpc();
        return R('admin_save_product_units', { p_pid: Number(pid), p_rows: rows });
      });
    };
  } catch (e) {}

  function saveUnits(pid, bcTop) {
    var R = rpc(), f = api();
    if (!R || !pid) { done('اتحفظ الصنف'); return; }
    var _badPcs = '';
    var rows = S.rows.slice(0, 8).map(function (r, i) {
      var f2 = piecesOf(i);
      f2 = Math.round(Number(f2) * 1000) / 1000;
      if (!(f2 > 0) || Math.abs(f2 - Math.round(f2)) > 0.0001) _badPcs = uname(r.unit);
      return { unit: r.unit, pieces: f2, price: (nm(r.price) || null), active: true };
    }).filter(function (r) { return r.unit; });
    if (_badPcs) {
      var _e0 = document.getElementById('p9err');
      var _m0 = 'كمية الوحدة «' + _badPcs + '» لازم تكون عدد صحيح أكبر من صفر — راجع خانات «فيها كام» قبل الحفظ';
      if (_e0) { _e0.style.color = '#b91c1c'; _e0.textContent = _m0; }
      try { if (window.toast) toast(_m0); } catch (x) {}
      return;
    }
    if (!rows.length) { done('اتحفظ الصنف'); return; }
    var codes = [];
    var _dup = '';
    rows.forEach(function (r) {
      if (!r.unit) { _dup = 'فاضي'; return; }
      if (codes.indexOf(r.unit) >= 0) { if (!_dup) _dup = r.unit; return; }
      codes.push(r.unit);
    });
    if (_dup) {
      var _e1 = document.getElementById('p9err');
      var _m1 = (_dup === 'فاضي') ? 'اكتب اسم لكل وحدة' : ('الوحدة «' + _dup + '» مكررة في نفس الصنف — اكتب اسم مختلف لكل وحدة');
      if (_e1) { _e1.style.color = '#b91c1c'; _e1.textContent = _m1; }
      try { if (window.toast) toast(_m1); } catch (x) {}
      return;
    }
    var _parMap = {};
    S.rows.forEach(function (r) { var v = nm(r.par); if (r.unit && v > 0) _parMap[String(r.unit)] = v; });
    ensureUnits(codes, function () {
    var _flagKey = 'unit_par:' + String(pid);
    var _flagVal = JSON.stringify(_parMap);
    try {
      f('/rest/v1/app_flags?k=eq.' + encodeURIComponent(_flagKey), { method: 'PATCH', body: { v: _flagVal }, prefer: 'return=representation' }).then(function (r) {
        if (r && r.length) return r;
        return f('/rest/v1/app_flags', { method: 'POST', body: { k: _flagKey, v: _flagVal }, prefer: 'return=representation' });
      }).catch(function () {});
    } catch (e) {}
    R('admin_save_product_units', { p_pid: Number(pid), p_rows: rows }).then(function () {
      try {
        f('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.' + encodeURIComponent(pid)).then(function (got) {
          var sent = rows.map(function (r) { return String(r.unit); });
          var have = (got || []).map(function (r) { return String(r.unit); });
          var lost = sent.filter(function (u) { return have.indexOf(u) < 0; });
          if (lost.length) {
            var e1 = document.getElementById('p9err');
            var msg = 'الوحدات دي ماتحفظتش على السيرفر: ' + lost.join(', ') + ' — المحفوظ فعلاً: ' + (have.join(', ') || 'مفيش');
            if (e1) e1.textContent = msg;
            try { if (window.toast) toast(msg); } catch (x) {}
          }
        }).catch(function () {});
      } catch (e) {}
      var _pbcEl = document.getElementById('p9bcprod');
      var _pbc = _pbcEl ? String(_pbcEl.value || '').trim() : '';
      if (_pbc) {
        f('/rest/v1/products?id=eq.' + encodeURIComponent(pid), { method: 'PATCH', body: { barcode: _pbc } }).then(function () {
          return f('/rest/v1/products?select=id,barcode&id=eq.' + encodeURIComponent(pid));
        }).then(function (got) {
          var pr = (got || [])[0];
          if (pr && String(pr.barcode || '').trim() === _pbc) {
            try { if (window.toast) toast('باركود الصنف اتحفظ: ' + _pbc); } catch (x) {}
          } else {
            var e1 = document.getElementById('p9err');
            if (e1) { e1.style.color = '#b91c1c'; e1.textContent = 'باركود الصنف ما اتحفظش — السيرفر رجّع: ' + String((pr && pr.barcode) || 'فاضي'); }
          }
        }).catch(function (e) {
          var e1 = document.getElementById('p9err');
          var m1 = String((e && (e.message || e.error || e.hint)) || e || '');
          if (e1) { e1.style.color = '#b91c1c'; e1.textContent = 'باركود الصنف ما اتحفظش — السبب: ' + m1.slice(0, 140); }
        });
      }
      if (S.noUnitBc) { saveWhp(pid, f, function () { done('اتحفظ الصنف ووحداته'); }); return; }
      S.rows.forEach(function (r) {
        var bc = String(r.barcode || '').trim();
        if (!bc) return;
        R('admin_set_unit_barcode', { p_product: Number(pid), p_unit: r.unit, p_barcode: bc }).then(function () {
          try {
            f('/rest/v1/product_units?select=unit,barcode&product_id=eq.' + encodeURIComponent(pid) + '&unit=eq.' + encodeURIComponent(r.unit)).then(function (got) {
              var row = (got || [])[0];
              if (row && String(row.barcode || '').trim() !== bc && !_bcerr) {
                _bcerr = 'السيرفر رجّع باركود مختلف للوحدة ' + r.unit;
                var e1 = document.getElementById('p9err');
                if (e1) e1.textContent = 'باركود الوحدة ' + r.unit + ' ماتحفظش — ' + _bcerr;
              }
            }).catch(function () {});
          } catch (x) {}
        }).catch(function (e) {
          var _m0 = String((e && (e.message || e.error || e.hint)) || e || '');
          f('/rest/v1/unit_barcodes', { method: 'POST', prefer: 'resolution=merge-duplicates', body: [{ product_id: Number(pid), unit: r.unit, barcode: bc }] }).then(function () {
            return f('/rest/v1/unit_barcodes?select=unit,barcode&product_id=eq.' + encodeURIComponent(pid) + '&unit=eq.' + encodeURIComponent(r.unit));
          }).then(function (got) {
            var row = (got || [])[0];
            if (row && String(row.barcode || '').trim() === bc) return;
            if (_bcerr) return;
            _bcerr = 'جدول unit_barcodes رد ' + (row ? ('باركود: ' + String(row.barcode || 'فاضي')) : 'مفيش صف');
            var e1 = document.getElementById('p9err');
            if (e1) e1.textContent = 'باركود الوحدة ' + r.unit + ' ماتحفظش — ' + _bcerr;
          }).catch(function (e2) {
            var _m2 = String((e2 && (e2.message || e2.error || e2.hint)) || e2 || '');
            // مفيش مكان لباركود لكل وحدة → نحفظ باركود الصنف نفسه (ده اللي البحث بيقراه)
            f('/rest/v1/products?id=eq.' + encodeURIComponent(pid), { method: 'PATCH', body: { barcode: bc } }).then(function () {
              return f('/rest/v1/products?select=id,barcode&id=eq.' + encodeURIComponent(pid));
            }).then(function (got) {
              var pr = (got || [])[0];
              if (pr && String(pr.barcode || '').trim() === bc) {
                try { if (window.toast) toast('باركود الصنف اتحفظ: ' + bc); } catch (x) {}
                return;
              }
              if (_bcerr) return;
              _bcerr = 'باركود الصنف ما اتحفظش';
              var e1 = document.getElementById('p9err');
              if (e1) e1.textContent = 'الباركود ما اتحفظش — السبب: ' + _m2.slice(0, 120);
            }).catch(function (e3) {
              if (_bcerr) return;
              _bcerr = String((e3 && (e3.message || e3.error || e3.hint)) || e3 || '');
              var e1 = document.getElementById('p9err');
              if (e1) e1.textContent = 'الباركود ما اتحفظش — السبب: ' + _bcerr.slice(0, 140);
              try { if (window.toast) toast('الباركود ما اتحفظش'); } catch (x) {}
            });
          });
        });
      });
      saveWhp(pid, f, function () {
        try {
          f('/rest/v1/product_units?select=unit,pieces,price,active&product_id=eq.' + encodeURIComponent(pid)).then(function (got) {
            var rows = (got || []).filter(function (x) { return x && x.unit && x.active !== false; }).sort(function (a, b) { return Number(b.pieces || 0) - Number(a.pieces || 0); });
            if (!rows.length) return;
            var keepBc = {};
            S.rows.forEach(function (r) { keepBc[String(r.unit)] = r.barcode || ''; });
            var _rel2 = relFactors(rows);
            S.rows = rows.map(function (x, i) {
              return {
                unit: x.unit,
                factor: _rel2[i],
                price: x.price == null ? '' : x.price,
                barcode: keepBc[String(x.unit)] || ''
              };
            });
            try { paint(); } catch (e) {}
          }).catch(function () {});
        } catch (e) {}
        done('اتحفظ الصنف ووحداته');
      });
    }).catch(function (e) {
      var msg = String((e && (e.message || e.error || e.hint)) || e);
      var m = document.getElementById('p9err');
      if (m) { m.style.color = '#b91c1c'; m.textContent = 'الصنف اتحفظ، لكن الوحدات ما اتحفظتش: ' + msg; }
      try { if (window.toast) window.toast('الوحدات ما اتحفظتش: ' + msg.slice(0, 80)); } catch (x) {}
      done('الصنف اتحفظ — الوحدات لأ');
    });
    });
  }

  function _showErr(msg) {
    try {
      var e1 = document.getElementById('p9err');
      if (e1) { e1.style.color = '#b91c1c'; e1.textContent = String(msg || '').slice(0, 220); }
      if (window.toast) toast(String(msg || '').slice(0, 90));
    } catch (e) {}
  }

  function saveWhp(pid, f, ok) {
    var ws = whList(), R = rpc();
    if (!R || !ws.length) { ok(); return; }
    var jobs = [], _sent = [], _errs = [];
    ws.forEach(function (w) {
      S.rows.forEach(function (r) {
        var inp = document.querySelector('[data-whp="' + w.id + '"][data-u="' + r.unit + '"]');
        if (!inp) return;
        var raw = String(inp.value || '').trim();
        if (!raw) return;
        var pv = nm(raw);
        if (!(pv >= 0)) return;
        _sent.push({ wh: String(w.id), unit: r.unit, price: pv });
        var _patchRow = function () {
          var body = {};
          if (String(r.unit) === 'c') body.carton_price = pv; else body.piece_price = pv;
          var q = '/rest/v1/warehouse_prices?product_id=eq.' + encodeURIComponent(pid) + '&warehouse_id=eq.' + encodeURIComponent(w.id) + '&unit=eq.' + encodeURIComponent(r.unit);
          return f(q, { method: 'PATCH', body: body, prefer: 'return=representation' }).then(function (got) {
            if (got && got.length) return got;
            var ins = { product_id: Number(pid), warehouse_id: w.id, unit: String(r.unit) };
            if (String(r.unit) === 'c') ins.carton_price = pv; else ins.piece_price = pv;
            return f('/rest/v1/warehouse_prices', { method: 'POST', body: ins, prefer: 'return=representation' });
          });
        };
        jobs.push(Promise.resolve(R('admin_save_unit_price', { p_pid: Number(pid), p_wh: String(w.id), p_unit: r.unit, p_price: pv }))
          .then(function () { return _patchRow(); })
          .catch(function (e) {
            return _patchRow().catch(function (e2) { _errs.push(r.unit + '@' + w.id + ': ' + String((e && (e.message || e.hint)) || e || '').slice(0, 60)); });
          }));
      });
    });
    Promise.all(jobs).then(function () {
      var failed = _sent.length - (jobs.length - _errs.length);
      if (!_sent.length) { if (_errs.length) _showErr('أسعار المخازن ما اتحفظتش — السبب: ' + _errs.join(' · ').slice(0, 140)); ok(); return; }
      if (_errs.length || failed > 0) {
        _showErr('أسعار المخازن دي ماتحفظتش: ' + _sent.map(function (x) { return x.unit + '@' + x.wh; }).join(', ') + (_errs.length ? (' — السبب: ' + _errs.join(' · ').slice(0, 110)) : ''));
        ok(); return;
      }
      try {
        var e1 = document.getElementById('p9err');
        if (e1) { e1.style.color = '#0f7a4d'; e1.textContent = 'اتأكدت من السيرفر: ' + _sent.length + ' سعر مخزن اتحفظ (' + _sent.map(function (x) { return x.unit + ' ' + num(x.price); }).join(' · ') + ')'; }
      } catch (x) {}
      ok();
    }, function () { ok(); });
  }


  function done(msg) {
    try { if (window.toast) window.toast(msg); } catch (e) {}
    destroy();
    try { var st = STx(); if (st) st.edit = null; } catch (e) {}
    try { if (window.__MK && window.__MK.render) window.__MK.render(); } catch (e) {}
  }

  function stockMove(kind) {
    var p = STx() && STx().edit;
    if (!p || !p.id) { var m = document.getElementById('p9stkmsg'); if (m) { m.style.color = '#b91c1c'; m.textContent = 'احفظ الصنف الأول بعدين ظبط المخزون'; } return; }
    var q = nm((document.getElementById('p9qty') || {}).value);
    var u = (document.getElementById('p9stku') || {}).value || 'c';
    var wsel = document.getElementById('p9wh');
    var wh = wsel ? wsel.value : whId();
    var m = document.getElementById('p9stkmsg');
    if (!q) { if (m) { m.style.color = '#b91c1c'; m.textContent = 'اكتب الكمية'; } return; }
    readRows();
    var idx = 0;
    for (var i = 0; i < S.rows.length; i++) if (String(S.rows[i].unit) === String(u)) { idx = i; break; }
    var pieces = q * piecesOf(idx);
    pieces = Math.round(pieces * 1000) / 1000;
    var R = rpc();
    if (!R) return;
    var call = wh ? R('stock_adjust_wh', { p_pid: p.id, p_delta: pieces, p_type: 'adjustment', p_note: (kind === 'opening' ? 'رصيد افتتاحي' : 'تعديل يدوي'), p_wh: wh })
      : R('stock_adjust', { p_pid: p.id, p_delta: pieces, p_type: 'adjustment', p_note: (kind === 'opening' ? 'رصيد افتتاحي' : 'تعديل يدوي') });
    if (m) { m.style.color = '#1e2380'; m.textContent = 'بيحفظ...'; }
    call.then(function (r) {
      if (r && r.error) throw new Error(String(r.error));
      if (m) { m.style.color = '#15803d'; m.textContent = (kind === 'opening' ? 'اتسجل رصيد افتتاحي ' : 'اتعدل المخزون ') + num(pieces) + ' ' + uname('p'); }
      try { if (window.toast) window.toast('تم'); } catch (e) {}
      try { var A = Ax(); if (A && A.reload) A.reload(); } catch (e) {}
    }).catch(function (e) {
      if (m) { m.style.color = '#b91c1c'; m.textContent = 'ما اتحفظش: ' + String(e && e.message || e); }
    });
  }

  function wire(w) {
    if (w.__p9wired) return;
    w.__p9wired = 1;
    w.addEventListener('click', function (ev) {
      var t = ev.target;
      var b = t && t.closest ? t.closest('[data-p9]') : null;
      if (!b) return;
      var a = b.getAttribute('data-p9');
      ev.preventDefault();
      if (a === 'close') { closeScreen(); return; }
      if (a === 'save') { doSave(); return; }
      if (a === 'add') {
        readRows();
        var used = S.rows.map(function (r) { return String(r.unit); });
        var pick = ulist().filter(function (u) { return used.indexOf(u.code) < 0; })[0] || ulist()[0];
        readWhp();
        S.rows.push({ unit: pick.code, factor: '', price: '', barcode: '' });
        paintUnits();
        paintWhp();
        try { var el = document.getElementById('p9bc_' + (S.rows.length - 1)); if (el) { el.focus(); el.scrollIntoView({ block: 'center' }); } } catch (e) {}
        return;
      }
      if (a === 'del') {
        readRows();
        var i = Number(b.getAttribute('data-i'));
        if (S.rows.length <= 1) { S.rows[0].barcode = ''; paintUnits(); paintWhp(); return; }
        readWhp();
        S.rows.splice(i, 1);
        paintUnits();
        paintWhp();
        return;
      }
      if (a === 'scan') {
        var ix = Number(b.getAttribute('data-i'));
        var inp = document.getElementById('p9bc_' + ix);
        try {
          if (window.MKScan && window.MKScan.open) { window.MKScan.open(function (code) { if (inp) { inp.value = code; } }); return; }
        } catch (e) {}
        if (inp) { inp.focus(); }
        return;
      }
      if (a === 'adjust') { stockMove('adjust'); return; }
      if (a === 'opening') { stockMove('opening'); return; }
    }, false);
    w.addEventListener('change', function (ev) {
      var t = ev.target;
      if (t && t.id === 'p9cat' && t.value === '__new') { var n = document.getElementById('p9catnew'); if (n) { n.style.display = 'block'; n.focus(); } }
      if (t && t.id === 'p9stku') paintConv();
      if (t && t.getAttribute && t.getAttribute('data-p9') === 'unit') { readRows(); readWhp(); paintUnits(); paintWhp(); paintConv(); }
    }, false);
    w.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && (t.id === 'p9qty' || t.id === 'p9f_0' || t.id === 'p9f_1' || t.id === 'p9f_2')) paintConv();
    }, false);
  }

  function sync() {
    try {
      var p = STx() && STx().edit;
      if (!p) { if (S.mounted) destroy(); return; }
      if (!S.mounted || String(S.pid) !== String(p.id || 'new')) {
        S.pid = p.id || 'new';
        S.rows = [];
        S.whp = [];
        S.loadedFor = null;
        build();
        loadData(p).then(function () {
          if (!S.mounted) return;
          paintUnits();
          paintWhp();
          paintConv();
        });
        return;
      }
    } catch (e) { try { window.__PROD900ERR = String(e && e.message || e); } catch (x) {} }
  }

  document.addEventListener('click', function () { setTimeout(sync, 0); }, false);
  document.addEventListener('keydown', function () { setTimeout(sync, 0); }, false);
  document.addEventListener('change', function () { setTimeout(sync, 0); }, false);
  setInterval(function () { if (S.mounted || (STx() && STx().edit)) sync(); }, 700);

  window.__PROD900API = { sync: sync, destroy: destroy, state: S };
})();
