// M&H Logistics: site interactions
(function () {
  'use strict';

  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var WA_DEFAULT = '94774101095';

  /* ---------------- Year ---------------- */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------------- Header ---------------- */
  var header = $('#header');
  var burger = $('#burger');
  var nav = $('#nav');

  function updateHeader() {
    header.classList.toggle('is-solid', window.scrollY > 40 || nav.classList.contains('is-open'));
  }
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    updateHeader();
  }
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 1024) setMenu(false); });

  /* ---------------- Active nav link ---------------- */
  var navLinks = $$('.nav > a[href^="#"]');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------------- Reveal on scroll ---------------- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) {
      // stagger siblings that share a parent
      var sibs = $$('.reveal', el.parentElement).filter(function (s) { return s.parentElement === el.parentElement; });
      el.style.transitionDelay = Math.min(sibs.indexOf(el), 5) * 80 + 'ms';
      revIO.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- WhatsApp FAB: hide over the contact form ---------------- */
  var fab = $('.wa-fab');
  var contact = $('#contact');
  if (fab && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      fab.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.25 }).observe(contact);
  }

  /* ---------------- Mobile action bar: appears after the hero ---------------- */
  var mbar = $('#mbar');
  var hero = $('.hero');
  function updateBar() {
    if (!mbar) return;
    var past = window.scrollY > hero.offsetHeight * 0.55;
    mbar.classList.toggle('is-visible', past && !nav.classList.contains('is-open'));
  }
  window.addEventListener('scroll', updateBar, { passive: true });
  burger.addEventListener('click', updateBar);
  updateBar();

  /* ---------------- Helpers ---------------- */
  function openWhatsApp(number, lines) {
    var url = 'https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
  }

  var form = $('#quoteForm');

  function goToForm(opts) {
    if (opts.mode) {
      var r = $('input[name="mode"][value="' + opts.mode + '"]', form);
      if (r) r.checked = true;
    }
    if (opts.dest) {
      $$('.js-dest-select').forEach(function (sel) {
        for (var i = 0; i < sel.options.length; i++) {
          if (sel.options[i].text === opts.dest) { sel.selectedIndex = i; break; }
        }
      });
    }
    $('#contact').scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.classList.remove('is-flash');
    void form.offsetWidth;
    form.classList.add('is-flash');
    setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 700);
  }

  $$('.js-quote-mode').forEach(function (b) {
    b.addEventListener('click', function () { goToForm({ mode: b.dataset.mode }); });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.js-quote-dest');
    if (b) goToForm({ dest: b.dataset.dest });
  });

  /* ---------------- Item category + "Other" ---------------- */
  var CATEGORIES = [
    'Clothing & fashion',
    'Shoes & bags',
    'Electronics & gadgets',
    'Mobile phones & accessories',
    'Home & kitchen items',
    'Furniture',
    'Cosmetics & beauty products',
    'Toys & baby products',
    'Fabrics & textiles',
    'Auto parts & accessories',
    'Machinery & tools',
    'Building & hardware materials',
    'Sports & fitness equipment',
    'Mixed general goods'
  ];
  var OTHER = 'Other';

  $$('.js-cat-select').forEach(function (sel) {
    var first = document.createElement('option');
    first.value = '';
    first.textContent = 'Select a category';
    sel.appendChild(first);
    CATEGORIES.concat(OTHER).forEach(function (c) {
      var o = document.createElement('option');
      o.textContent = c;
      sel.appendChild(o);
    });
    var other = $('.js-cat-other', sel.form);
    var otherInput = $('input', other);
    sel.addEventListener('change', function () {
      sel.classList.remove('is-invalid');
      sel.closest('.quick__field') && sel.closest('.quick__field').classList.remove('is-invalid');
      var on = sel.value === OTHER;
      other.hidden = !on;
      if (on) otherInput.focus();
    });
    otherInput.addEventListener('input', function () {
      otherInput.classList.remove('is-invalid');
      other.classList.remove('is-invalid');
    });
  });

  // Returns the chosen category text, '' if none, or null if "Other" was picked but left empty
  function categoryOf(sel, otherInput) {
    if (sel.value !== OTHER) return sel.value;
    var txt = otherInput.value.trim();
    return txt ? 'Other: ' + txt : null;
  }

  function sizeLine(l, w, h) {
    var v = [l, w, h].map(function (x) { return String(x || '').trim(); });
    if (!v[0] && !v[1] && !v[2]) return '';
    return v.map(function (x) { return x || '?'; }).join(' x ') + ' cm';
  }

  function cargoLines(cat, size, count, weight) {
    var out = [];
    if (cat) out.push('Item category: ' + cat);
    if (size) out.push('Box size: ' + size);
    if (count) out.push('Number of boxes: ' + count);
    if (weight) out.push('Approx. weight: ' + weight + ' kg');
    return out;
  }

  /* ---------------- Quick quote (hero) ---------------- */
  var quick = $('#quickQuote');
  quick.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = quick.elements;
    var cat = categoryOf(q.qcat, q.qcatOther);
    if (cat === null) {
      $('.quick__other', quick).classList.add('is-invalid');
      q.qcatOther.focus();
      return;
    }
    var lines = [
      'Hello M&H Logistics, I would like a price.',
      '',
      'Method: ' + $('input[name="qmode"]:checked', quick).value,
      'Route: China to ' + q.qdest.value
    ].concat(cargoLines(cat, sizeLine(q.qlen.value, q.qwid.value, q.qhei.value), q.qcount.value, q.qweight.value));
    openWhatsApp(WA_DEFAULT, lines);
  });

  /* ---------------- Full quote form ---------------- */
  var error = $('#formError');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements;
    var name = f.name.value.trim();
    var goods = f.goods.value.trim();
    var cat = categoryOf(f.category, f.categoryOther);
    var otherMissing = cat === null;
    f.name.classList.toggle('is-invalid', !name);
    f.category.classList.toggle('is-invalid', !cat && !otherMissing);
    f.categoryOther.classList.toggle('is-invalid', otherMissing);
    if (!name || !cat) {
      error.textContent = otherMissing ? 'Please tell us what the item is.' : 'Please add your name and choose an item category.';
      error.hidden = false;
      (!name ? f.name : otherMissing ? f.categoryOther : f.category).focus();
      return;
    }
    error.hidden = true;

    var lines = ['Hello M&H Logistics, I would like a shipping quote.', '', 'Name: ' + name];
    if (f.phone.value.trim()) lines.push('Phone: ' + f.phone.value.trim());
    lines.push('Route: China to ' + f.destination.value);
    lines.push('Method: ' + $('input[name="mode"]:checked', form).value);
    lines = lines.concat(cargoLines(cat, sizeLine(f.len.value, f.wid.value, f.hei.value), f.count.value, f.weight.value));
    if (goods) lines.push('Notes: ' + goods);
    openWhatsApp(f.sendTo.value, lines);
  });
  ['name'].forEach(function (n) {
    form.elements[n].addEventListener('input', function () { this.classList.remove('is-invalid'); });
  });

  /* ---------------- Route explorer ---------------- */
  var map = $('#worldMap');
  if (!map) return;
  var SVGNS = 'http://www.w3.org/2000/svg';

  function proj(lon, lat) { return [(lon + 180) * 1000 / 360, (90 - lat) * 500 / 180]; }
  function el(tag, attrs) {
    var n = document.createElementNS(SVGNS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  // Simplified land outlines [lon, lat], only used to draw the dotted map
  var LAND = [
    [[-168,66],[-162,70],[-140,70],[-125,70],[-110,73],[-95,72],[-85,70],[-80,63],[-90,58],[-82,52],[-78,57],[-77,62],[-70,61],[-62,58],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,35],[-81,31],[-80,26],[-82,26],[-84,30],[-90,29],[-94,29],[-97,26],[-97,21],[-95,18],[-91,19],[-87,21],[-88,16],[-84,15],[-83,10],[-79,9],[-77,8],[-80,7],[-85,10],[-92,15],[-98,16],[-105,20],[-106,23],[-110,24],[-112,29],[-114,31],[-117,32],[-120,34],[-124,40],[-124,46],[-123,49],[-128,51],[-133,56],[-140,60],[-150,61],[-158,57],[-165,60],[-165,64]],
    [[-55,60],[-43,60],[-22,70],[-18,77],[-30,83],[-60,82],[-72,78],[-58,75],[-52,68]],
    [[-24,64],[-22,66.4],[-15,66.5],[-13.5,65],[-18,63.4]],
    [[-77,8],[-72,12],[-62,11],[-52,5],[-50,0],[-44,-2],[-35,-5],[-39,-15],[-41,-22],[-48,-26],[-53,-34],[-58,-38],[-62,-39],[-65,-45],[-68,-52],[-72,-54],[-75,-48],[-73,-40],[-71,-30],[-70,-18],[-76,-14],[-81,-6],[-80,0],[-78,3]],
    [[-10,36],[-9,43],[-2,43.5],[-4,48],[2,51],[5,53],[8,54],[8,57],[11,58],[11,56],[13,55],[20,55],[21,57],[24,59],[28,60],[24,61],[21,63],[25,65],[21,66],[17,63],[18,60],[13,56],[11,59],[6,58],[5,62],[12,66],[18,70],[25,71],[30,70],[40,67],[30,60],[28,50],[30,46],[28,41],[26,40],[24,38],[22,37],[21,40],[19,42],[16,41],[18,40],[16,38],[12,42],[9,44],[5,43],[3,42],[0,39],[-2,37],[-5,36]],
    [[-10,51.5],[-6,52],[-6,55],[-8,55.3],[-10,54]],
    [[-5.5,50],[1.5,51],[1.7,52.8],[0,53.5],[-2,55.5],[-2,57.5],[-3.5,58.6],[-6,58.3],[-5.5,56],[-4.8,54.8],[-3,54],[-4.5,53.3],[-4,51.6]],
    [[-17,15],[-17,21],[-13,27],[-10,30],[-9,33],[-6,36],[0,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[38,22],[43,12],[51,12],[48,5],[42,-1],[40,-10],[36,-20],[33,-26],[28,-33],[20,-35],[18,-32],[14,-23],[12,-17],[13,-8],[9,-1],[9,4],[4,6],[-4,5],[-8,4],[-13,8],[-15,11]],
    [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
    [[26,40],[36,36],[35,33],[32,31],[35,28],[39,21],[43,13],[45,13],[52,16],[57,19],[59,22],[56,26],[51,24.5],[50,27],[48,30],[52,28],[57,26],[62,25],[67,24],[70,21],[73,17],[75,12],[77,8],[80,13],[80,16],[87,21],[90,22],[92,21],[94,17],[97,16],[98,10],[100,7],[103,1.5],[104,3],[100,13],[103,11],[105,9],[109,12],[108,17],[106,20],[110,21],[114,22],[117,24],[120,27],[122,30],[121,32],[120,35],[122,37],[118,38],[121,40],[125,40],[126,37],[129,35],[129,38],[130,42],[135,44],[141,48],[141,53],[135,55],[140,60],[150,59],[156,58],[162,61],[170,60],[180,65],[180,72],[150,72],[140,73],[120,74],[110,77],[100,77],[80,73],[70,73],[60,70],[45,68],[40,66],[30,60],[28,50],[30,46],[40,44],[42,42],[36,41],[30,41]],
    [[79.8,6],[81.8,6.5],[81.9,8.5],[80.2,9.8],[79.7,8]],
    [[95,5.5],[98,4],[104,-2],[106,-6],[114,-8],[115,-8.7],[106,-7],[101,-4],[96,2]],
    [[109,1],[110,-2],[114,-4],[117,-1],[119,1],[117,7],[115,5],[111,2]],
    [[131,-1],[141,-2.5],[148,-6],[151,-10.5],[143,-9],[138,-8],[133,-4]],
    [[120,18],[122,18],[124,13],[126,7],[122,7],[121,13]],
    [[130,31],[131,34],[135,34],[139,35],[141,37],[142,40],[141,41.5],[140,40],[138,37],[136,36],[133,35.5],[130,33.5]],
    [[140,42],[143,42],[145,43.5],[142,45.5],[140,43.5]],
    [[114,-22],[115,-34],[118,-35],[123,-34],[130,-31.5],[135,-34.5],[138,-35],[140,-38],[146,-39],[150,-37.5],[153,-31],[153,-25],[149,-21],[146,-19],[145,-15],[142,-10.7],[141,-13],[141,-17],[138,-16],[136,-12],[132,-11],[129,-15],[126,-14],[122,-17],[120,-20]],
    [[172.6,-34.4],[175,-36.5],[178.5,-37.7],[177,-39.5],[175,-41.6],[173,-41],[171,-44],[169,-46.6],[166.5,-46],[168,-44],[171,-41.5],[173.5,-39],[174.5,-37]]
  ];

  function inPoly(x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  // Dotted land
  var dotsG = $('#mapDots');
  var frag = document.createDocumentFragment();
  for (var lat = 74; lat >= -48; lat -= 2.4) {
    for (var lon = -128; lon <= 180; lon += 2.4) {
      for (var p = 0; p < LAND.length; p++) {
        if (inPoly(lon, lat, LAND[p])) {
          var xy = proj(lon, lat);
          frag.appendChild(el('circle', { cx: xy[0].toFixed(1), cy: xy[1].toFixed(1), r: 2, 'class': 'map-dot' }));
          break;
        }
      }
    }
  }
  dotsG.appendChild(frag);

  // Destinations
  var HUB = { name: 'China', lon: 113.3, lat: 23.1 };
  var DEST = [
    { id: 'lk', name: 'Sri Lanka', lon: 79.9, lat: 6.9, main: true, lab: [10, 16, 'start'] },
    { id: 'mv', name: 'Maldives', lon: 73.5, lat: 4.2, lab: [-10, 14, 'end'] },
    { id: 'qa', name: 'Qatar', lon: 51.2, lat: 25.3, lab: [-10, 4, 'end'] },
    { id: 'ae', name: 'United Arab Emirates', short: 'UAE', lon: 55.3, lat: 25.2, lab: [6, 18, 'start'] },
    { id: 'gb', name: 'United Kingdom', short: 'UK', lon: -0.1, lat: 51.5, lab: [-10, -8, 'end'] },
    { id: 'us', name: 'United States', short: 'USA', lon: -95.7, lat: 37.1, lab: [0, 22, 'middle'] },
    { id: 'jp', name: 'Japan', lon: 139.7, lat: 35.7, lab: [10, 4, 'start'] },
    { id: 'au', name: 'Australia', lon: 151.2, lat: -33.9, lab: [-12, 4, 'end'] },
    { id: 'nz', name: 'New Zealand', short: 'NZ', lon: 174.8, lat: -36.8, lab: [0, 22, 'middle'] }
  ];

  var hub = proj(HUB.lon, HUB.lat);
  var lastApex = null;

  function arc(to) {
    var dx = to[0] - hub[0], dy = to[1] - hub[1];
    var dist = Math.sqrt(dx * dx + dy * dy);
    var nx = -dy / dist, ny = dx / dist;
    if (ny > 0) { nx = -nx; ny = -ny; } // always bend upwards
    var k = Math.min(dist * 0.28, 150);
    var cx = (hub[0] + to[0]) / 2 + nx * k, cy = (hub[1] + to[1]) / 2 + ny * k;
    lastApex = [0.25 * hub[0] + 0.5 * cx + 0.25 * to[0], 0.25 * hub[1] + 0.5 * cy + 0.25 * to[1]];
    return 'M' + hub[0].toFixed(1) + ' ' + hub[1].toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + to[0].toFixed(1) + ' ' + to[1].toFixed(1);
  }

  var routesG = $('#mapRoutes'), nodesG = $('#mapNodes');
  var active = $('#activeRoute'), motion = $('#planeMotion');
  var list = $('#routeList');

  DEST.forEach(function (d) {
    d.xy = proj(d.lon, d.lat);
    d.path = arc(d.xy);
    d.apex = lastApex;
    routesG.appendChild(el('path', { d: d.path, 'class': 'map-route' }));

    var node = el('circle', { cx: d.xy[0], cy: d.xy[1], r: 5, 'class': 'map-node', tabindex: '-1' });
    node.addEventListener('click', function () { select(d.id, true); });
    var label = el('text', { x: d.xy[0] + d.lab[0], y: d.xy[1] + d.lab[1], 'text-anchor': d.lab[2], 'class': 'map-label' });
    label.textContent = (d.short || d.name).toUpperCase();
    nodesG.appendChild(node);
    nodesG.appendChild(label);
    d.node = node; d.label = label;

    var li = document.createElement('li');
    var btn = document.createElement('button');
    btn.className = 'route-tab';
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', 'false');
    btn.dataset.id = d.id;
    btn.innerHTML = '<img src="https://flagcdn.com/w80/' + d.id + '.png" alt="" width="28" height="18"><span>' + d.name + '</span>' + (d.main ? '<span class="route-tab__tag">Main</span>' : '');
    btn.addEventListener('click', function () {
      select(d.id, true);
      if (isPhone()) list.scrollTo({ left: li.offsetLeft - 18, behavior: 'smooth' });
    });
    li.appendChild(btn);
    list.appendChild(li);
    d.tab = btn;
  });

  // Hub on top
  nodesG.appendChild(el('circle', { cx: hub[0], cy: hub[1], r: 7, 'class': 'map-pulse' }));
  nodesG.appendChild(el('circle', { cx: hub[0], cy: hub[1], r: 7, 'class': 'map-hub' }));
  var hubLabel = el('text', { x: hub[0] + 12, y: hub[1] - 10, 'class': 'map-label map-label--hub' });
  hubLabel.textContent = 'CHINA';
  nodesG.appendChild(hubLabel);

  // Keyboard: arrow keys move between tabs
  list.addEventListener('keydown', function (e) {
    var tabs = $$('.route-tab', list);
    var i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    var next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (next) { e.preventDefault(); next.focus(); next.click(); }
  });

  var rc = { flag: $('#rcFlag'), name: $('#rcName'), badge: $('#rcBadge'), btn: $('#rcBtn') };

  /* Map framing: whole world on larger screens, zoom to the chosen route on phones */
  var WORLD = [190, 60, 820, 330];
  var PHONE_RATIO = 1.25; // width / height of the map on phones
  var vb = WORLD.slice(), vbAnim = null, current = null;
  function isPhone() { return window.matchMedia('(max-width: 720px)').matches; }

  function frameFor(d) {
    if (!isPhone()) return WORLD.slice();
    var xs = [hub[0], d.xy[0], d.apex[0]], ys = [hub[1], d.xy[1], d.apex[1]];
    var pad = 46;
    var x0 = Math.min.apply(null, xs) - pad, x1 = Math.max.apply(null, xs) + pad + 24; // room for the CHINA label
    var y0 = Math.min.apply(null, ys) - pad, y1 = Math.max.apply(null, ys) + pad;
    var w = Math.max(x1 - x0, 260), h = Math.max(y1 - y0, w / PHONE_RATIO);
    w = Math.max(w, h * PHONE_RATIO); h = w / PHONE_RATIO;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return [cx - w / 2, cy - h / 2, w, h];
  }

  function applyVB(v) {
    map.setAttribute('viewBox', v.map(function (n) { return n.toFixed(1); }).join(' '));
    // keep labels a readable on-screen size whatever the zoom level
    var px = map.getBoundingClientRect().width || 340;
    var size = isPhone() ? 11.5 * v[2] / px : 11;
    map.style.setProperty('--lbl', size.toFixed(2) + 'px');
  }

  function zoomTo(target, animate) {
    if (vbAnim) cancelAnimationFrame(vbAnim);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var sameShape = Math.abs(vb[2] / vb[3] - target[2] / target[3]) < 0.01;
    if (!animate || reduce || !sameShape) { vb = target; applyVB(vb); return; }
    var from = vb.slice(), t0 = performance.now(), dur = 750;
    (function step(now) {
      var t = Math.min((now - t0) / dur, 1);
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      vb = from.map(function (f, i) { return f + (target[i] - f) * e; });
      applyVB(vb);
      if (t < 1) vbAnim = requestAnimationFrame(step);
    })(t0);
  }

  var resizeT;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { if (current) zoomTo(frameFor(current), false); }, 120);
  });

  function select(id, animate) {
    DEST.forEach(function (d) {
      var on = d.id === id;
      d.tab.setAttribute('aria-selected', String(on));
      d.tab.tabIndex = on ? 0 : -1;
      d.node.classList.toggle('is-active', on);
      d.node.setAttribute('r', on ? 7 : 5);
      d.label.classList.toggle('is-active', on);
      if (on) {
        active.setAttribute('d', d.path);
        rc.flag.src = 'https://flagcdn.com/w80/' + d.id + '.png';
        rc.name.textContent = d.name;
        rc.badge.hidden = !d.main;
        rc.btn.dataset.dest = d.name;
        current = d;
        zoomTo(frameFor(d), animate);
      }
    });
    if (motion && motion.beginElement) { try { motion.beginElement(); } catch (err) { /* ignore */ } }
  }

  select('lk', false);
})();
