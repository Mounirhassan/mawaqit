/* Mawaqit - prayer times (Arabic / English). No trackers, no cookies. */
(function () {
  'use strict';

  var BASE = '/mawaqit';
  var API = 'https://api.aladhan.com/v1';
  var CACHE_TTL = 6 * 60 * 60 * 1000;

  var CITIES = [
    { s:'cairo', ar:'القاهرة', en:'Cairo', c:'Cairo', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'alexandria', ar:'الإسكندرية', en:'Alexandria', c:'Alexandria', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'ismailia', ar:'الإسماعيلية', en:'Ismailia', c:'Ismailia', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'giza', ar:'الجيزة', en:'Giza', c:'Giza', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'mansoura', ar:'المنصورة', en:'Mansoura', c:'Mansoura', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'tanta', ar:'طنطا', en:'Tanta', c:'Tanta', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'port-said', ar:'بورسعيد', en:'Port Said', c:'Port Said', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'suez', ar:'السويس', en:'Suez', c:'Suez', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'luxor', ar:'الأقصر', en:'Luxor', c:'Luxor', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'aswan', ar:'أسوان', en:'Aswan', c:'Aswan', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'asyut', ar:'أسيوط', en:'Asyut', c:'Asyut', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'minya', ar:'المنيا', en:'Minya', c:'Minya', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'sohag', ar:'سوهاج', en:'Sohag', c:'Sohag', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'fayoum', ar:'الفيوم', en:'Fayoum', c:'Fayoum', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'zagazig', ar:'الزقازيق', en:'Zagazig', c:'Zagazig', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'damietta', ar:'دمياط', en:'Damietta', c:'Damietta', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'sharm-el-sheikh', ar:'شرم الشيخ', en:'Sharm El Sheikh', c:'Sharm El Sheikh', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'hurghada', ar:'الغردقة', en:'Hurghada', c:'Hurghada', k:'Egypt', kar:'مصر', m:5, g:'eg' },
    { s:'makkah', ar:'مكة المكرمة', en:'Makkah', c:'Makkah', k:'Saudi Arabia', kar:'السعودية', m:4, g:'ar' },
    { s:'madinah', ar:'المدينة المنورة', en:'Madinah', c:'Madinah', k:'Saudi Arabia', kar:'السعودية', m:4, g:'ar' },
    { s:'riyadh', ar:'الرياض', en:'Riyadh', c:'Riyadh', k:'Saudi Arabia', kar:'السعودية', m:4, g:'ar' },
    { s:'jeddah', ar:'جدة', en:'Jeddah', c:'Jeddah', k:'Saudi Arabia', kar:'السعودية', m:4, g:'ar' },
    { s:'dubai', ar:'دبي', en:'Dubai', c:'Dubai', k:'United Arab Emirates', kar:'الإمارات', m:16, g:'ar' },
    { s:'doha', ar:'الدوحة', en:'Doha', c:'Doha', k:'Qatar', kar:'قطر', m:10, g:'ar' },
    { s:'kuwait-city', ar:'مدينة الكويت', en:'Kuwait City', c:'Kuwait City', k:'Kuwait', kar:'الكويت', m:9, g:'ar' },
    { s:'amman', ar:'عمّان', en:'Amman', c:'Amman', k:'Jordan', kar:'الأردن', m:23, g:'ar' },
    { s:'beirut', ar:'بيروت', en:'Beirut', c:'Beirut', k:'Lebanon', kar:'لبنان', m:3, g:'ar' },
    { s:'casablanca', ar:'الدار البيضاء', en:'Casablanca', c:'Casablanca', k:'Morocco', kar:'المغرب', m:21, g:'ar' },
    { s:'istanbul', ar:'إسطنبول', en:'Istanbul', c:'Istanbul', k:'Turkey', kar:'تركيا', m:13, g:'world' },
    { s:'london', ar:'لندن', en:'London', c:'London', k:'United Kingdom', kar:'المملكة المتحدة', m:3, g:'world' },
    { s:'paris', ar:'باريس', en:'Paris', c:'Paris', k:'France', kar:'فرنسا', m:12, g:'world' },
    { s:'new-york', ar:'نيويورك', en:'New York', c:'New York', k:'United States', kar:'الولايات المتحدة', m:2, g:'world' },
    { s:'toronto', ar:'تورونتو', en:'Toronto', c:'Toronto', k:'Canada', kar:'كندا', m:2, g:'world' },
    { s:'sydney', ar:'سيدني', en:'Sydney', c:'Sydney', k:'Australia', kar:'أستراليا', m:3, g:'world' },
    { s:'kuala-lumpur', ar:'كوالالمبور', en:'Kuala Lumpur', c:'Kuala Lumpur', k:'Malaysia', kar:'ماليزيا', m:17, g:'world' },
    { s:'karachi', ar:'كراتشي', en:'Karachi', c:'Karachi', k:'Pakistan', kar:'باكستان', m:1, g:'world' }
  ];

  var PRAYERS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var TABLE_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

  var T = {
    ar: {
      brand: 'مواقيت الصلاة', next: 'الصلاة القادمة', choose: 'اختر مدينتك',
      geo: 'استخدم موقعي', locating: 'جارٍ تحديد موقعك…',
      myLocation: 'موقعك الحالي', back: 'العودة إلى', today: 'اليوم',
      upcoming: 'مواقيت الأيام القادمة', loading: 'جارٍ تحميل المواقيت…',
      err: 'تعذّر تحميل المواقيت الآن. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.',
      retry: 'إعادة المحاولة', method: 'طريقة الحساب', source: 'المصدر',
      tableHead: ['اليوم', 'الفجر', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
      names: { Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' },
      units: { h: 'س', m: 'د', s: 'ث' }, am: 'ص', pm: 'م',
      geoErr: 'لم نتمكن من قراءة موقعك. يمكنك اختيار مدينتك من القائمة.',
      hijriNote: 'التاريخ الهجري حسب تقويم أم القرى وقد يختلف يومًا عن رؤية الهلال محليًا.',
      honest: 'المواقيت محسوبة فلكيًا وقد تختلف بدقيقة أو دقيقتين عن مسجدك.',
      homeTitle: 'مواقيت الصلاة اليوم في مصر والعالم'
    },
    en: {
      brand: 'Prayer Times', next: 'Next prayer', choose: 'Choose your city',
      geo: 'Use my location', locating: 'Finding your location…',
      myLocation: 'Your location', back: 'Back to', today: 'Today',
      upcoming: 'The coming days', loading: 'Loading prayer times…',
      err: 'Could not load the prayer times right now. Check your connection and try again.',
      retry: 'Try again', method: 'Calculation method', source: 'Source',
      tableHead: ['Day', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'],
      names: { Fajr: 'Fajr', Sunrise: 'Sunrise', Dhuhr: 'Dhuhr', Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha' },
      units: { h: 'h', m: 'm', s: 's' }, am: 'AM', pm: 'PM',
      geoErr: 'We could not read your location. You can pick your city from the list.',
      hijriNote: 'Hijri date follows Umm al-Qura and can differ by a day from local moon sighting.',
      honest: 'Times are calculated and may differ by a minute or two from your local mosque.',
      homeTitle: 'Prayer times today in Egypt and worldwide'
    }
  };

  var METHOD_BY_COUNTRY = { EG:5, SA:4, AE:16, QA:10, KW:9, JO:23, MA:21, TN:18, DZ:19, TR:13, FR:12, US:2, CA:2, MY:17, PK:1, IN:1, BD:1, ID:20 };

  var lang = 'ar';
  var state = { city: null, tz: 'Africa/Cairo', days: [], todayIdx: 0, method: '', geo: null };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function t(k) { return T[lang][k]; }

  function store(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  /* ---------- time helpers ---------- */
  function cityNowSeconds(tz) {
    var parts;
    try {
      parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    } catch (e) {
      parts = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(new Date());
    }
    var o = {};
    for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
    return ((parseInt(o.hour, 10) % 24) * 3600) + (parseInt(o.minute, 10) * 60) + parseInt(o.second, 10);
  }

  function cityDateKey(tz) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  function hm(str) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(str || ''));
    return m ? { h: parseInt(m[1], 10), m: parseInt(m[2], 10) } : null;
  }
  function secs(str) { var p = hm(str); return p ? p.h * 3600 + p.m * 60 : null; }
  function fmt(str) {
    var p = hm(str); if (!p) return '--:--';
    var h = p.h % 12; if (h === 0) h = 12;
    var mm = p.m < 10 ? '0' + p.m : p.m;
    return h + ':' + mm + ' ' + (p.h < 12 ? t('am') : t('pm'));
  }
  function dmyToKey(s) { var p = String(s).split('-'); return p[2] + '-' + p[1] + '-' + p[0]; }

  /* ---------- data ---------- */
  function cacheKey(parts) { return 'mw1:' + parts + ':' + new Date().toISOString().slice(0, 10); }

  function getJSON(url, key) {
    var raw = key ? load(key) : null;
    if (raw) {
      try {
        var c = JSON.parse(raw);
        if (c && c.at && (Date.now() - c.at) < CACHE_TTL && c.data) return Promise.resolve(c.data);
      } catch (e) {}
    }
    return fetch(url, { headers: { 'Accept': 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.code !== 200 || !j.data) throw new Error('bad response');
      if (key) { try { store(key, JSON.stringify({ at: Date.now(), data: j.data })); } catch (e) {} }
      return j.data;
    });
  }

  function cityQuery(city, y, m) {
    var q = '?city=' + encodeURIComponent(city.c) + '&country=' + encodeURIComponent(city.k) + '&method=' + city.m + '&school=0';
    return API + '/calendarByCity/' + y + '/' + m + q;
  }
  function geoQuery(lat, lon, method, y, m) {
    return API + '/calendar/' + y + '/' + m + '?latitude=' + lat + '&longitude=' + lon + '&method=' + method + '&school=0';
  }

  function loadMonth(source) {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1;
    var url = source.kind === 'city' ? cityQuery(source.city, y, m) : geoQuery(source.lat, source.lon, source.method, y, m);
    var key = cacheKey(source.kind + ':' + (source.kind === 'city' ? source.city.s : source.lat.toFixed(2) + ',' + source.lon.toFixed(2)) + ':' + y + '-' + m);
    return getJSON(url, key).then(function (days) {
      return { days: days, y: y, m: m };
    });
  }

  function needNextMonth(days, tz) {
    var key = cityDateKey(tz);
    for (var i = 0; i < days.length; i++) {
      if (dmyToKey(days[i].date.gregorian.date) === key) return (days.length - i) < 7;
    }
    return true;
  }

  function loadAll(source) {
    return loadMonth(source).then(function (res) {
      var tz = (res.days[0] && res.days[0].meta && res.days[0].meta.timezone) || 'Africa/Cairo';
      state.tz = tz;
      state.days = res.days.slice();
      if (needNextMonth(state.days, tz)) {
        var ny = res.m === 12 ? res.y + 1 : res.y;
        var nm = res.m === 12 ? 1 : res.m + 1;
        var url = source.kind === 'city' ? cityQuery(source.city, ny, nm) : geoQuery(source.lat, source.lon, source.method, ny, nm);
        var key = cacheKey(source.kind + ':' + (source.kind === 'city' ? source.city.s : source.lat.toFixed(2) + ',' + source.lon.toFixed(2)) + ':' + ny + '-' + nm);
        return getJSON(url, key).then(function (more) {
          state.days = state.days.concat(more);
          return state.days;
        }).catch(function () { return state.days; });
      }
      return state.days;
    });
  }

  /* ---------- rendering ---------- */
  function findToday() {
    var key = cityDateKey(state.tz);
    for (var i = 0; i < state.days.length; i++) {
      if (dmyToKey(state.days[i].date.gregorian.date) === key) return i;
    }
    return 0;
  }

  function renderDateLine(day) {
    var node = $('#dateLine'); if (!node) return;
    var g = day.date.gregorian, h = day.date.hijri;
    var gText;
    try {
      var d = new Date(Date.UTC(
        parseInt(g.year, 10), parseInt(g.month.number, 10) - 1, parseInt(g.day, 10), 12));
      gText = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB',
        { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
    } catch (e) { gText = g.date; }
    var hText = lang === 'ar'
      ? (h.day + ' ' + h.month.ar + ' ' + h.year + ' هـ')
      : (h.day + ' ' + h.month.en + ' ' + h.year + ' AH');
    node.textContent = gText + ' · ' + hText;
  }

  function renderGrid(day, activeIdx) {
    var wrap = $('#times'); if (!wrap) return;
    wrap.textContent = '';
    PRAYERS.forEach(function (p, i) {
      var cell = el('div', 't' + (i === activeIdx ? ' now' : ''));
      cell.appendChild(el('span', 'n', t('names')[p]));
      cell.appendChild(el('span', 'v', fmt(day.timings[p])));
      wrap.appendChild(cell);
    });
  }

  function prayerTable(days, startIdx) {
    var box = $('#upcoming'); if (!box) return;
    box.textContent = '';
    box.appendChild(el('h2', null, t('upcoming')));
    var table = el('table');
    var thead = el('thead'), trh = el('tr');
    var head = t('tableHead');
    head.forEach(function (h) { trh.appendChild(el('th', null, h)); });
    thead.appendChild(trh); table.appendChild(thead);
    var tb = el('tbody');
    var n = Math.min(days.length - startIdx, 7);
    for (var i = 0; i < n; i++) {
      var day = days[startIdx + i];
      var tr = el('tr', i === 0 ? 'today' : '');
      var g = day.date.gregorian;
      var label;
      if (i === 0) label = t('today');
      else {
        try {
          var d = new Date(Date.UTC(parseInt(g.year, 10), parseInt(g.month.number, 10) - 1, parseInt(g.day, 10), 12));
          label = new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(d);
        } catch (e) { label = g.date; }
      }
      tr.appendChild(el('td', null, label));
      TABLE_PRAYERS.forEach(function (p) { tr.appendChild(el('td', null, fmt(day.timings[p]))); });
      tb.appendChild(tr);
    }
    table.appendChild(tb);
    box.appendChild(table);
  }

  function renderMethod(day) {
    var node = $('#methodLine'); if (!node) return;
    var m = day.meta && day.meta.method && day.meta.method.name ? day.meta.method.name : '';
    state.method = m;
    node.textContent = '';
    node.appendChild(document.createTextNode(t('method') + ': ' + (m || '—') + ' · '));
    var a = el('a', null, lang === 'ar' ? 'طرق الحساب' : 'Calculation methods');
    a.href = 'https://aladhan.com/calculation-methods';
    a.rel = 'noopener';
    a.target = '_blank';
    node.appendChild(a);
  }

  var timer = null;
  function startCountdown(day, nextDay) {
    if (timer) { clearInterval(timer); timer = null; }
    var items = PRAYERS.map(function (p) { return { name: p, sec: secs(day.timings[p]) }; }).filter(function (x) { return x.sec != null; });
    var nowCity = cityNowSeconds(state.tz);
    var baseReal = Date.now();
    var target = null, prevSec = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].sec > nowCity) { target = items[i]; prevSec = i === 0 ? 0 : items[i - 1].sec; break; }
    }
    if (!target) {
      var fajrNext = nextDay ? secs(nextDay.timings.Fajr) : null;
      target = { name: 'Fajr', sec: (fajrNext != null ? fajrNext : secs(day.timings.Fajr)) + 86400 };
      prevSec = items.length ? items[items.length - 1].sec : 0;
    }
    var nameNode = $('#nextName'), timeNode = $('#nextTime'), cdNode = $('#countdown'), barNode = $('#bar');
    if (nameNode) nameNode.textContent = t('names')[target.name] || target.name;
    if (timeNode) {
      var hh = Math.floor((target.sec % 86400) / 3600), mm = Math.floor((target.sec % 3600) / 60);
      timeNode.textContent = fmt((hh < 10 ? '0' + hh : hh) + ':' + (mm < 10 ? '0' + mm : mm));
    }
    function tick() {
      var cur = nowCity + (Date.now() - baseReal) / 1000;
      var left = Math.max(0, Math.round(target.sec - cur));
      if (cdNode) {
        var h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
        var pad = function (x) { return x < 10 ? '0' + x : '' + x; };
        cdNode.textContent = pad(h) + ':' + pad(m) + ':' + pad(s);
      }
      if (barNode) {
        var span = target.sec - prevSec;
        var pct = span > 0 ? Math.min(100, Math.max(0, ((cur - prevSec) / span) * 100)) : 0;
        barNode.style.width = pct.toFixed(1) + '%';
      }
      if (left <= 0) { clearInterval(timer); timer = null; setTimeout(refresh, 1500); }
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  function highlightNow(day) {
    var nowCity = cityNowSeconds(state.tz);
    var idx = -1;
    PRAYERS.forEach(function (p, i) { if (secs(day.timings[p]) <= nowCity) idx = i; });
    renderGrid(day, idx);
  }

  function renderAll() {
    var i = findToday();
    state.todayIdx = i;
    var day = state.days[i];
    if (!day) return;
    renderDateLine(day);
    highlightNow(day);
    startCountdown(day, state.days[i + 1]);
    prayerTable(state.days, i);
    renderMethod(day);
    var mnode = $('#methodName');
    if (mnode) mnode.textContent = state.method;
    var err = $('#err'); if (err) err.remove();
    var load = $('#loading'); if (load) load.remove();
    applyLabels();
  }

  function applyLabels() {
    document.querySelectorAll('[data-i18n]').forEach(function (n) {
      var k = n.getAttribute('data-i18n');
      if (T[lang][k] && typeof T[lang][k] === 'string') n.textContent = T[lang][k];
    });
    var btn = $('#langBtn'); if (btn) btn.textContent = lang === 'ar' ? 'English' : 'العربية';
    var g = $('#geoBtn'); if (g) g.textContent = t('geo');
    var sel = $('#citySelect');
    if (sel) {
      var label = $('#cityLabel');
      if (label) label.textContent = t('choose');
      fillSelect(sel);
    }
    var body = document.body;
    var city = state.city;
    var h1 = $('#pageTitle');
    if (h1 && city) {
      if (state.geo) {
        h1.textContent = (lang === 'ar' ? 'مواقيت الصلاة في موقعك: ' : 'Prayer times at your location: ') + state.geo;
      } else {
        h1.textContent = document.body.getAttribute('data-home') === '1'
          ? (lang === 'ar' ? 'مواقيت الصلاة اليوم في مصر والعالم' : 'Prayer times today in Egypt and worldwide')
          : (lang === 'ar' ? 'مواقيت الصلاة في ' + city.ar : 'Prayer times in ' + city.en);
      }
    }
    var sub = $('#cityCountry');
    if (sub && city) sub.textContent = lang === 'ar' ? city.kar : city.k;
    document.title = lang === 'ar'
      ? (document.body.getAttribute('data-title-ar') || document.title)
      : (document.body.getAttribute('data-title-en') || document.title);
    var appLink = $('#appLink');
    if (appLink) appLink.textContent = lang === 'ar' ? 'تطبيق أندرويد' : 'Android app';
    var back = $('#backTo');
    if (back && city) back.textContent = t('back') + ' ' + (lang === 'ar' ? city.ar : city.en);
    var geoLabel = $('#geoLabel');
    if (geoLabel && state.geo) geoLabel.textContent = state.geo;
  }

  function fillSelect(sel) {
    var keep = sel.value;
    sel.textContent = '';
    var groups = { eg: lang === 'ar' ? 'مصر' : 'Egypt', ar: lang === 'ar' ? 'دول عربية' : 'Arab countries', world: lang === 'ar' ? 'مدن عالمية' : 'World cities' };
    Object.keys(groups).forEach(function (g) {
      var og = document.createElement('optgroup');
      og.label = groups[g];
      CITIES.filter(function (c) { return c.g === g; }).forEach(function (c) {
        var o = document.createElement('option');
        o.value = c.s;
        o.textContent = lang === 'ar' ? c.ar : c.en;
        og.appendChild(o);
      });
      sel.appendChild(og);
    });
    if (keep) sel.value = keep;
  }

  function showError() {
    var main = $('main'); if (!main) return;
    var box = $('#err');
    if (!box) { box = el('div', 'err'); box.id = 'err'; main.insertBefore(box, main.firstChild.nextSibling); }
    box.textContent = t('err') + ' ';
    var b = el('button', 'ghost', t('retry'));
    b.type = 'button';
    b.addEventListener('click', function () { box.remove(); refresh(); });
    box.appendChild(b);
  }

  function refresh() {
    var source = state.source;
    if (!source) return;
    var loading = $('#loading');
    if (loading) loading.textContent = t('loading');
    loadAll(source).then(function () {
      renderAll();
    }).catch(function (e) {
      var l = $('#loading'); if (l) l.remove();
      showError();
    });
  }

  function setSource(source) {
    state.source = source;
    refresh();
  }

  /* ---------- geolocation ---------- */
  function countryMethod(code) {
    return METHOD_BY_COUNTRY[String(code || '').toUpperCase()] || 3;
  }

  function useMyLocation() {
    var btn = $('#geoBtn');
    var status = $('#geoStatus');
    if (!navigator.geolocation) { if (status) status.textContent = t('geoErr'); return; }
    if (btn) { btn.disabled = true; btn.textContent = t('locating'); }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lon = pos.coords.longitude;
      var label = t('myLocation');
      var method = 3;
      fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=' + lat + '&longitude=' + lon + '&localityLanguage=' + (lang === 'ar' ? 'ar' : 'en'))
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (j) {
            var name = j.city || j.locality || j.principalSubdivision;
            if (name) label = name;
            method = countryMethod(j.countryCode);
          }
        })
        .catch(function () {})
        .then(function () {
          state.geo = label;
          setSource({ kind: 'geo', lat: lat, lon: lon, method: method });
          var back = $('#backRow'); if (back) back.style.display = '';
          if (btn) { btn.disabled = false; btn.textContent = t('geo'); }
          if (status) status.textContent = t('myLocation') + ': ' + label;
        });
    }, function () {
      if (btn) { btn.disabled = false; btn.textContent = t('geo'); }
      if (status) status.textContent = t('geoErr');
    }, { timeout: 12000, maximumAge: 600000 });
  }

  /* ---------- boot ---------- */
  function init() {
    lang = load('mw-lang') === 'en' ? 'en' : 'ar';
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    var slug = document.body.getAttribute('data-city') || 'cairo';
    var city = CITIES.filter(function (c) { return c.s === slug; })[0] || CITIES[0];
    state.city = city;

    var sel = $('#citySelect');
    if (sel) {
      fillSelect(sel);
      sel.value = city.s;
      sel.addEventListener('change', function () { location.href = BASE + '/' + sel.value + '/'; });
    }

    var langBtn = $('#langBtn');
    if (langBtn) langBtn.addEventListener('click', function () {
      lang = lang === 'ar' ? 'en' : 'ar';
      store('mw-lang', lang);
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      applyLabels();
      if (state.days.length) renderAll(); else refresh();
    });

    var geoBtn = $('#geoBtn');
    if (geoBtn) geoBtn.addEventListener('click', useMyLocation);

    var backBtn = $('#backBtn');
    if (backBtn) backBtn.addEventListener('click', function (e) {
      e.preventDefault();
      state.geo = null;
      var row = $('#backRow'); if (row) row.style.display = 'none';
      var st = $('#geoStatus'); if (st) st.textContent = '';
      applyLabels();
      setSource({ kind: 'city', city: city });
    });

    applyLabels();
    setSource({ kind: 'city', city: city });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
