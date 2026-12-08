/* YASNO MEDIA · site behaviour: preloader, HUD, scroll story, swipe rows, tunnel (large screens), stacking process cards, form. */
(function () {
  "use strict";
  var doc = document.documentElement;
  var YM = window.YM || (window.YM = { heroP: 0, intro: 0 });
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  var anim = hasGSAP && !reduce;
  if (anim) { doc.classList.add('anim'); gsap.registerPlugin(ScrollTrigger); }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var tcFrom = function (sec) { var f = Math.floor((sec % 1) * 25), s = Math.floor(sec); return pad2(Math.floor(s / 3600)) + ':' + pad2(Math.floor(s / 60) % 60) + ':' + pad2(s % 60) + ':' + pad2(f); };
  var WINE = '#883E53', BUTTER = '#F3DFA2';
  var VIDS = {
    'cafe-sol': { title: 'קפה סול', loop: 'media/v/cafe-sol-loop.mp4', poster: 'media/v/cafe-sol.jpg' },
    'zen': { title: 'זן פילאטיס', loop: 'media/v/zen-promo.mp4', poster: 'media/v/zen-promo.jpg' },
    'reel': { title: 'שואוריל', loop: 'media/v/reel-loop.mp4', poster: 'media/v/reel.jpg' }
  };
  YM.VIDS = VIDS;
  /* ---------- works: one list, in the order Yasno chose. For a new video add one line: [file name, client name, categories, length] ---------- */
  // the works open on business promotion; there is no "all" tab
  var CATS = [['biz', 'קידום עסקים'], ['events', 'אירועים'], ['ai', 'AI'], ['music', 'מוזיקאים']], START_CAT = 'biz';
  var WORKS = [
    ['guitar-purple', 'דור בן חיים', 'music', '0:35'],
    ['tzabi', 'Tzabi', 'music', '0:14'],
    ['hr', 'שמש השמות', 'biz', '0:26'],
    ['bigbrother', 'האח הגדול', 'events', '0:35'],
    ['song-garden', 'אור מרציאנו', 'music', '0:41'],
    ['sansan', 'Sansan', 'music', '0:41'],
    ['song-guitar', 'Oldtimer', 'music', '0:41'],
    ['zen-review', 'זן פילאטיס', 'biz', '0:21'],
    ['finance', 'גילי מש', 'biz', '0:50'],
    ['pride', 'מצעד הגאווה 2026', 'events', '1:02'],
    ['ai-cosmetics', 'סופרפארם', 'ai', '0:19'],
    ['castro', 'H&M', 'ai', '0:11'],
    ['matzman-ai', 'מצמן את מירוץ', 'ai', '0:38'],
    ['itay-tour', 'איתי פרל', 'music', '1:01'],
    ['yoga', 'הדבשת', 'events', '0:23'],
    ['landscape', 'באדיבות הנוף', 'biz', '0:45'],
    ['kitchens', 'זיו טופ', 'biz', '0:19'],
    ['social-centers', 'מרכזים לצדק חברתי', 'events', '0:32'],
    ['rossmann', 'רוסמן מרקט', 'biz', '0:24'],
    ['hiring', 'בית יציב', 'biz', '0:48'],
    ['kids-show', 'המופע של פרופסור לקס', 'events', '0:34'],
    ['kindergarten', 'פתיחת גן שקמים', 'events', '0:59'],
    ['wine-fest', 'פסטיבל היין', 'events', '0:40'],
    ['photo-booth', 'עיריית באר שבע', 'biz', '1:04'],
    ['bbb', 'BBB', 'biz', '0:13'],
    ['west-design', 'West Design', 'biz', '0:22'],
    ['yossi-hai', 'יוסי חי', 'biz', '0:38'],
    ['canaan-center', 'כנען סנטר', 'biz', '0:32'],
    ['mega-lock-tour', 'מגה לוק מיגון', 'biz', '0:56'],
    ['daniel-furniture', 'רהיטי דניאל', 'biz', '0:52'],
    ['youth-stage', 'אגף הנוער', 'events', '0:30'],
    ['monolyt', 'Monolyt', 'music', '0:22'],
    ['cafe-sol', 'קפה סול', 'biz', '0:21'],
    ['zen', 'זן פילאטיס', 'biz', '0:19'],
    ['gaia', 'גאיה אולמות אירועים', 'biz', '0:26'],
    ['gaia-party', 'גאיה אולמות אירועים', 'events', '0:17'],
    ['desserts', 'גאיה אולמות אירועים', 'biz', '0:15'],
    ['studio-mod', 'סטודיו מוד', 'biz', '0:15'],
    ['avisror-center', 'אביסרור סנטר', 'biz', '0:11'],
    ['medical-ofir', 'מדיקל אופיר', 'ai', '0:45'],
    ['argaz-ai', 'הארגז', 'ai', '1:00'],
    ['mega-lock', 'מגה לוק מיגון', 'ai', '0:38'],
    ['bbb-ai-1', 'BBB', 'ai', '0:09'],
    ['bbb-ai-2', 'BBB', 'ai', '0:20']
  ].map(function (w) { return { id: w[0], title: w[1], cat: w[2], dur: w[3] }; });
  // a separate order for each tab, chosen in the editing page; a tab that isn't listed follows the main list
  var CAT_ORDER = {"ai": ["ai-cosmetics", "castro", "bbb-ai-1", "medical-ofir", "argaz-ai", "mega-lock", "bbb-ai-2", "matzman-ai"], "biz": ["hiring", "cafe-sol", "finance", "zen", "canaan-center", "avisror-center", "west-design", "hr", "mega-lock-tour", "gaia", "yossi-hai", "rossmann", "photo-booth", "daniel-furniture", "landscape", "studio-mod", "zen-review", "kitchens", "bbb", "desserts"], "events": ["wine-fest", "pride", "bigbrother", "gaia-party", "social-centers", "youth-stage", "yoga", "kids-show", "kindergarten"], "music": ["guitar-purple", "tzabi", "song-garden", "song-guitar", "itay-tour", "sansan", "monolyt"]};
  WORKS.forEach(function (w) { if (!VIDS[w.id]) VIDS[w.id] = { title: w.title, loop: 'media/v/' + w.id + '.mp4', poster: 'media/v/' + w.id + '.jpg' }; });
  function inCat(w, f) { return f === 'all' || w.cat === f; }
  function orderFor(f) {
    var list = WORKS.filter(function (w) { return inCat(w, f); }), ids = CAT_ORDER[f];
    if (!ids) return list;
    var rank = {}; ids.forEach(function (id, i) { rank[id] = i; });
    var r = function (w) { return w.id in rank ? rank[w.id] : 1e4 + WORKS.indexOf(w); };
    return list.slice().sort(function (a, b) { return r(a) - r(b); });
  }
  var SND_SVG = '<svg class="i-off" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg><svg class="i-on" viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  function workSlot(w, ar, vidClass) {
    var v = VIDS[w.id];
    return '<figure class="slot slot--vid slot--work" style="--ar:' + ar + '"><video class="' + vidClass + '" muted loop playsinline preload="none" data-poster="' + v.poster + '" src="' + v.loop + '"></video><span class="crn"></span><span class="phone-sound snd" aria-hidden="true">' + SND_SVG + '<span class="sound-lab">הפעלת סאונד</span></span><span class="who"><i class="who-line"></i><b data-t="' + w.title + '">' + w.title + '</b></span><button class="vbtn" type="button" data-video="' + w.id + '" aria-pressed="false" aria-label="הפעלת סאונד לסרטון ' + w.title + '"></button></figure>';
  }
  var FSTOPS = ['f/1.4', 'f/2', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11', 'f/16'];

  /* ---------- grain: 8 frames of static, stacked in one strip; the CSS flips through them in place, like an old TV ---------- */
  (function () {
    try {
      var T = 128, N = 8, c = document.createElement('canvas'); c.width = T; c.height = T * N;
      var x = c.getContext('2d'), img = x.createImageData(T, T * N), d = img.data;
      for (var i = 0; i < d.length; i += 4) { var v = Math.random() * 255 | 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
      x.putImageData(img, 0, 0);
      // the noise lives under each section's content (backgrounds only), never on top of the videos
      // handed over as a short blob address: a long inline image address made every style update that touches it slow
      var setG = function (u) { document.documentElement.style.setProperty('--grain', 'url(' + u + ')'); };
      if (c.toBlob && window.URL && URL.createObjectURL) c.toBlob(function (bl) { setG(bl ? URL.createObjectURL(bl) : c.toDataURL('image/png')); }, 'image/png');
      else setG(c.toDataURL('image/png'));
    } catch (e) {}
  })();

  /* the static gets its own layer in each dark section and flips frames by moving it (see .tvn in the CSS): no repainting */
  $$('.band, .works, .hero-stage').forEach(function (s) { var n = document.createElement('div'); n.className = 'tvn'; n.setAttribute('aria-hidden', 'true'); n.appendChild(document.createElement('i')); s.appendChild(n); });
  doc.classList.add('tvn-on');

  /* ---------- always open at the top (browsers otherwise return to where you stopped) ---------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true }); } });

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    try {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      if (hasGSAP) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
      else { var rafL = function (t) { lenis.raf(t); requestAnimationFrame(rafL); }; requestAnimationFrame(rafL); }
    } catch (e) { lenis = null; }
  }
  function scrollToEl(el, offset) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: offset || 0, duration: 1.5 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function scrollToY(y) { if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var el = document.getElementById(id.slice(1)); if (!el) return;
    e.preventDefault();
    var t = el;
    if (el.id === 'about' && window.ScrollTrigger && heroST) { scrollToY(heroST.end + 2); return; }
    scrollToEl(t, 0);
  });

  /* ---------- preloader ---------- */
  function preloader(done) {
    var pre = $('#pre');
    if (!pre || reduce || !hasGSAP) { if (pre) pre.remove(); doc.classList.add('loaded'); done(); setTimeout(boot3D, 300); return; }
    if (lenis) lenis.stop(); else doc.style.overflow = 'hidden';
    var bar = $('#preBar'), num = $('#preNum'), start = performance.now(), p = 0;
    (function step(now) {
      // the page opens as soon as the fonts are in; the 3D camera joins right after the reveal
      var el = Math.max(0, now - start), ready = YM.fok || !document.fonts || el > 1200;
      var target = ready ? 1 : Math.min(0.88, el / 900);
      p += (target - p) * 0.2;
      bar.style.setProperty('--p', p.toFixed(3));
      num.textContent = Math.max(0, Math.round(p * 100)) + '%';
      if ((p > 0.985 && el > 450) || el > 1800) { open(); return; }
      requestAnimationFrame(step);
    })(start);
    function open() {
      var R = Math.hypot(innerWidth, innerHeight) / 2 + 30, o = { r: 0 };
      bar.style.setProperty('--p', '1'); num.textContent = '100%';
      // start downloading the 3D library while the opening animation plays
      var pl = document.createElement('link'); pl.rel = 'preload'; pl.as = 'script'; pl.href = 'js/vendor/three.min.js'; document.head.appendChild(pl);
      doc.classList.add('loaded');
      gsap.to(o, { r: R, duration: 0.75, ease: 'expo.inOut', onUpdate: function () { pre.style.setProperty('--r', o.r + 'px'); }, onComplete: function () { pre.remove(); boot3D(); } });
      if (lenis) lenis.start(); else doc.style.overflow = '';
      done();
    }
  }

  /* ---------- timecode ---------- */
  // only touch the page when the shown value changes (25 times a second, not on every frame)
  var tcEl = $('#tc'), t0 = performance.now(), tcLast = '';
  (function tick() { var v = tcFrom((performance.now() - t0) / 1000); if (v !== tcLast) { tcLast = v; tcEl.textContent = v; } if (!reduce) requestAnimationFrame(tick); })();

  /* ---------- HUD tone, scene, camera readout ---------- */
  var sceneN = $('#sceneN'), sceneT = $('#sceneT'), floatCta = $('#floatCta'), mbar = $('#mbar'), contact = $('#contact');
  var readout = $('#readout'), rF = $('#rF'), rS = $('#rS'), rI = $('#rI'), rL = $('#rL'), fBig = $('#fBig'), paperfill = $('#paperfill');
  var navLinks = $$('.hud-nav a'), lastCam = '';
  // where each section sits on the page, measured only when sizes change (not on every scroll frame)
  // scroll position and screen height are read when they change (in the scroll/resize events), not in the frame callback, where reading them forces extra layout
  var toneSecs = $$('main [data-tone]'), geo = [], contactTop = 1e9, sY = window.scrollY || 0, vh = innerHeight;
  function measureGeo() {
    var sy = sY = window.scrollY || 0; vh = innerHeight;
    geo = toneSecs.map(function (s) { var r = s.getBoundingClientRect(); return { el: s, t: r.top + sy, b: r.bottom + sy }; });
    if (contact) contactTop = contact.getBoundingClientRect().top + sy;
  }
  function sectionAt(y) {
    var Y = sY + y, hit = null;
    for (var i = 0; i < geo.length; i++) if (Y >= geo[i].t && Y < geo[i].b) hit = geo[i].el;
    return hit;
  }
  // the hero timeline writes the fill's opacity inline, so read that instead of asking the browser for computed styles
  function arrived() { if (!paperfill) return false; var o = paperfill.style.opacity; return o !== '' && parseFloat(o) > 0.5; }
  function setD(k, v) { if (doc.dataset[k] !== v) doc.dataset[k] = v; }
  var hudQ = false, curNav = null;
  function updateHud() {
    hudQ = false;
    if (!geo.length) measureGeo();
    var top = sectionAt(34), bot = sectionAt(vh - 34), mid = sectionAt(vh / 2);
    var arr = arrived();
    if (top) { setD('tone', (top.id === 'top' && arr) ? 'dark' : top.dataset.tone); setD('top', (top.id === 'top' && !arr && (anim || sY < 60)) ? 'hero' : ''); }
    if (bot) setD('toneB', (bot.id === 'top' && arr) ? 'dark' : bot.dataset.tone);
    if (mid && mid.dataset.scene) {
      var p = mid.dataset.scene.split('|');
      if (sceneN.textContent !== p[0]) { sceneN.textContent = p[0]; sceneT.textContent = p[1]; }
      if (mid.dataset.cam && mid.dataset.cam !== lastCam && mid.id !== 'top') {
        lastCam = mid.dataset.cam; var c = lastCam.split('|');
        rF.textContent = c[0]; rS.textContent = c[1]; rI.textContent = c[2]; rL.textContent = c[3];
        readout.classList.remove('flick'); void readout.offsetWidth; readout.classList.add('flick');
      }
      if (curNav !== mid.id) { curNav = mid.id; navLinks.forEach(function (a) { a.setAttribute('aria-current', a.getAttribute('href') === '#' + mid.id ? 'true' : 'false'); }); }
    }
    var inHero = top && top.id === 'top';
    var nearEnd = (contactTop - sY) < vh * 0.72;
    floatCta.classList.toggle('is-hidden', inHero || nearEnd);
    mbar.classList.toggle('is-hidden', (inHero && !arr) || nearEnd);
  }
  function queueHud() { if (!hudQ) { hudQ = true; requestAnimationFrame(updateHud); } }
  function remeasure() { measureGeo(); queueHud(); }
  if ('ResizeObserver' in window) { var geoRO = new ResizeObserver(remeasure); toneSecs.forEach(function (s) { geoRO.observe(s); }); }
  if (hasGSAP) ScrollTrigger.addEventListener('refresh', remeasure);
  window.addEventListener('load', remeasure);
  window.addEventListener('scroll', function () { sY = window.scrollY || 0; queueHud(); }, { passive: true });
  window.addEventListener('resize', remeasure);
  if (lenis) lenis.on('scroll', queueHud);
  setTimeout(updateHud, 80);
  function heroReadout(p) {
    var i = Math.round(lerp(7, 0, smooth(0.1, 0.56, p)));
    var f = FSTOPS[i]; if (fBig.textContent !== f) fBig.textContent = f;
    if (doc.dataset.top === 'hero' && rF.textContent !== f) { rF.textContent = f; rS.textContent = '1/50'; rI.textContent = 'ISO 800'; rL.textContent = '35mm'; lastCam = ''; }
  }

  /* ---------- pointer (shared) ---------- */
  var P = { x: -9999, y: -9999 };
  window.addEventListener('pointermove', function (e) { P.x = e.clientX; P.y = e.clientY; }, { passive: true });
  window.addEventListener('pointerdown', function (e) { P.x = e.clientX; P.y = e.clientY; }, { passive: true });
  doc.addEventListener('pointerleave', function () { P.x = P.y = -9999; });
  window.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') setTimeout(function () { P.x = P.y = -9999; }, 380); }, { passive: true });

  /* ---------- thin stripes on deep wine, parting around the pointer ---------- */
  function Field(cv) { this.cv = cv; this.ctx = cv.getContext('2d'); this.visible = false; this.lines = []; this.sx = -9999; this.sy = -9999; this.resize(); }
  Field.prototype.resize = function () {
    var r = this.cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.W = Math.max(1, r.width); this.H = Math.max(1, r.height);
    this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr); this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var small = this.W < 700, gap = small ? 16 : 19, step = small ? 22 : 28, n = Math.ceil(this.H / gap) + 2, pts = Math.ceil(this.W / step) + 3;
    this.lines = [];
    for (var i = 0; i < n; i++) this.lines.push({ base: (i - 1) * gap, step: step, pts: pts, disp: new Float32Array(pts), acc: (i % 5 === 2) });
  };
  Field.prototype.draw = function (t) {
    var c = this.ctx, W = this.W, H = this.H, r = this.cv.getBoundingClientRect(), tx = P.x - r.left, ty = P.y - r.top;
    var on = P.x > -1000 && tx > -80 && tx < W + 80 && ty > -80 && ty < H + 80;
    if (on) { if (this.sx < -1000) { this.sx = tx; this.sy = ty; } this.sx = lerp(this.sx, tx, 0.2); this.sy = lerp(this.sy, ty, 0.2); } else { this.sx = -9999; this.sy = -9999; }
    var R = W < 700 ? 110 : 160, A = Math.min(34, H * 0.05), f = 2 * Math.PI / (W * 0.9);
    c.clearRect(0, 0, W, H);
    var glow = null;
    if (this.sx > -1000) { glow = c.createRadialGradient(this.sx, this.sy, 0, this.sx, this.sy, R * 1.5); glow.addColorStop(0, 'rgba(243,223,162,.62)'); glow.addColorStop(1, 'rgba(243,223,162,0)'); }
    for (var li = 0; li < this.lines.length; li++) {
      var L = this.lines[li], px = 0, py = 0, ph = L.base * 0.0035;
      c.beginPath();
      for (var k = 0; k < L.pts; k++) {
        var x = (k - 1) * L.step, y = L.base + A * Math.sin(x * f + t * 0.00016 + ph) + A * 0.35 * Math.sin(x * f * 2.1 - t * 0.00011 + ph * 1.7), target = 0;
        if (this.sx > -1000) { var dx = x - this.sx, dy = y - this.sy, d = Math.sqrt(dx * dx + dy * dy); if (d < R) { var q = 1 - d / R; target = (dy >= 0 ? 1 : -1) * q * q * R * 0.5; } }
        L.disp[k] += (target - L.disp[k]) * 0.085; y += L.disp[k];
        if (k === 0) c.moveTo(x, y); else c.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
        px = x; py = y;
      }
      c.lineTo(px, py); c.lineWidth = 1; c.strokeStyle = L.acc ? 'rgba(243,223,162,.14)' : 'rgba(245,242,235,.09)'; c.stroke();
      if (glow) { c.strokeStyle = glow; c.lineWidth = 1.3; c.stroke(); }
    }
  };
  var fields = $$('canvas.field').map(function (cv) { return new Field(cv); });
  if ('IntersectionObserver' in window) {
    var fio = new IntersectionObserver(function (es) { es.forEach(function (e) { fields.forEach(function (f) { if (f.cv === e.target) f.visible = e.isIntersecting; }); }); }, { rootMargin: '80px' });
    fields.forEach(function (f) { fio.observe(f.cv); });
  } else fields.forEach(function (f) { f.visible = true; });
  if (reduce) fields.forEach(function (f) { f.draw(0); });
  else (function loop(t) { if (!document.hidden) fields.forEach(function (f) { if (f.visible) f.draw(doc.classList.contains('paused') ? 0 : t); }); requestAnimationFrame(loop); })(0);

  /* ---------- tap to focus ---------- */
  function toneColor(el) {
    if (!el || !el.closest) return WINE;
    if (el.closest('.lead-form, .svc, .fact, .faq-list')) return WINE;
    if (el.closest('.slate-body, .slot--vid, .mon-ov, .vbox')) return BUTTER;
    var s = el.closest('[data-tone]');
    return (s && (s.dataset.tone === 'wine' || s.dataset.tone === 'dark') && !(s.id === 'top' && doc.dataset.tone === 'paper')) ? BUTTER : WINE;
  }
  // no focus squares on touch: a tap on the page is just a tap, and scrolling stays plain
  function bindSlot() {}


  /* ---------- fallback lens seams ---------- */
  (function () {
    var g = $('#fbSeams'); if (!g) return;
    var out = '';
    for (var k = 0; k < 9; k++) {
      var a = (-90 + k * 40) * Math.PI / 180, b = a + 52 * Math.PI / 180;
      out += '<path d="M' + (34 * Math.cos(a)).toFixed(2) + ' ' + (34 * Math.sin(a)).toFixed(2) + ' Q ' + (60 * Math.cos(a + 0.5)).toFixed(2) + ' ' + (60 * Math.sin(a + 0.5)).toFixed(2) + ' ' + (75 * Math.cos(b)).toFixed(2) + ' ' + (75 * Math.sin(b)).toFixed(2) + '"/>';
    }
    g.innerHTML = out;
  })();

  /* ---------- about: rotating line ---------- */
  (function () {
    var el = $('#rot'), line = $('#rotLine'), words = ['לומד אתכם', 'כותב תסריט', 'מצלם ועורך', 'מלווה אתכם'], i = 0;
    if (!el) return;
    // the second line never wraps: if the longest phrase would not fit, the whole line shrinks once, for every phrase alike
    function fit() {
      if (!line) return;
      line.style.setProperty('--rot-fs', '1em');
      var avail = line.clientWidth, widest = 0, keep = el.textContent;
      words.forEach(function (w) { el.textContent = w; widest = Math.max(widest, line.scrollWidth); });
      el.textContent = keep;
      if (widest > avail && avail > 0) line.style.setProperty('--rot-fs', (Math.floor(avail / widest * 1000) / 1000) + 'em');
    }
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    var fitT; window.addEventListener('resize', function () { clearTimeout(fitT); fitT = setTimeout(fit, 150); });
    if (reduce) return;
    // one chained timer: the word always comes back before the next change, even on a busy phone
    function cycle() {
      if (doc.classList.contains('paused')) { setTimeout(cycle, 1500); return; }
      el.classList.add('out');
      setTimeout(function () { i = (i + 1) % words.length; el.textContent = words[i]; el.classList.remove('out'); setTimeout(cycle, 1220); }, 280);
    }
    setTimeout(cycle, 1500);
  })();

  /* ---------- ring text and marquee ---------- */
  (function () {
    var host = $('#ringText'); if (!host) return;
    var chars = Array.from('בואו נכיר לעומק · סרטון היכרות · '), n = chars.length;
    var R = (host.getBoundingClientRect().width || 128) / 2 - 15;
    chars.forEach(function (ch, i) { var s = document.createElement('span'); s.textContent = ch; s.style.transform = 'rotate(' + (-i * (360 / n)) + 'deg) translate(-50%,' + (-R) + 'px)'; host.appendChild(s); });
  })();
  // client logos: a new random order on every visit, then doubled for the endless loop
  (function () {
    var tr = $('#marq'); if (!tr) return;
    var ul = tr.querySelector('ul'), li = Array.prototype.slice.call(ul.children);
    for (var i = li.length - 1; i > 0; i--) { var k = Math.random() * (i + 1) | 0, t = li[i]; li[i] = li[k]; li[k] = t; }
    li.forEach(function (x) { ul.appendChild(x); });
    tr.appendChild(ul.cloneNode(true));
    $$('img', tr).forEach(function (im) { im.draggable = false; });

    // it keeps moving on its own; a finger (or mouse) swipe moves it, and a fast swipe makes it run fast, then it settles back
    var box = tr.closest('.marquee'), x = 0, v = 0, half = 0, last = 0, drag = null, seen = true, hover = false;
    var small = matchMedia('(max-width: 640px)');
    tr.classList.add('js-run');
    function measure() { half = tr.scrollWidth / 2; }
    function base() { if (reduce || doc.classList.contains('paused') || hover) return 0; return half / (small.matches ? 60 : 70); }   // same pace as before
    v = 0;
    function wrap() { if (half > 0) { x = x % half; if (x < 0) x += half; } }
    function draw() { tr.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
    function frame(now) {
      requestAnimationFrame(frame);
      var dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now;
      if (!seen || drag || !half) return;
      var b = base();
      v += (b - v) * (1 - Math.exp(-dt / 0.9));    // settle back to the normal pace
      x += v * dt; wrap(); draw();
    }
    measure(); v = base(); draw(); requestAnimationFrame(frame);
    window.addEventListener('resize', function () { measure(); wrap(); draw(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    window.addEventListener('load', measure);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; last = 0; }).observe(box);
    box.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') hover = true; });
    box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') hover = false; });
    box.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, lx: e.clientX, lt: performance.now(), vs: 0 };
      try { box.setPointerCapture(e.pointerId); } catch (er) {}
      box.classList.add('is-drag');
    });
    box.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      var now = performance.now(), dx = e.clientX - drag.lx, dt = Math.max(1, now - drag.lt);
      x += dx; wrap(); draw();
      drag.vs = drag.vs * 0.6 + (dx / dt * 1000) * 0.4;    // recent swipe speed, px per second
      drag.lx = e.clientX; drag.lt = now;
    });
    function release(e) {
      if (!drag || (e && e.pointerId !== drag.id)) return;
      var fresh = performance.now() - drag.lt < 90;
      v = fresh ? Math.max(-4200, Math.min(4200, drag.vs)) : base();
      drag = null; last = 0; box.classList.remove('is-drag');
    }
    box.addEventListener('pointerup', release);
    box.addEventListener('pointercancel', release);
    box.addEventListener('lostpointercapture', release);
  })();
  $$('.slot').forEach(bindSlot);

  /* ---------- one-line headings shrink to fit the screen (phones may enlarge text) ---------- */
  function fitText() {
    $$('[data-fit]').forEach(function (el) {
      el.style.fontSize = '';
      var s = parseFloat(getComputedStyle(el).fontSize);
      for (var k = 0; k < 4 && el.scrollWidth > el.clientWidth + 1; k++) { s = Math.max(16, s * el.clientWidth / el.scrollWidth * 0.98); el.style.fontSize = s.toFixed(2) + 'px'; }
    });
  }
  fitText();
  window.addEventListener('resize', fitText);
  window.addEventListener('load', fitText);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitText);

  /* ---------- swipe rows: native horizontal scroll with snap and a depth focus ---------- */
  var rows = [];
  function warmVid(v, how) {
    if (!v || v._warm || !v.paused) return;
    v._warm = true;
    if (v.dataset.poster) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); }
    if (v.preload === 'none') v.preload = how || 'auto';
    // some phone browsers ignore the preload change on its own; asking again gets the download going
    setTimeout(function () { if (v.readyState === 0 && v.networkState !== 2 && v.paused) { try { v.load(); } catch (e) {} } }, 300);
  }
  function makeRow(root) {
    if (!root) return null;
    var track = root.querySelector('.wrow-track'), dotsEl = root.querySelector('.wdots'), cntEl = root.querySelector('.wcount');
    var prevB = root.querySelector('.wnav--prev'), nextB = root.querySelector('.wnav--next');
    var phone = window.matchMedia('(max-width: 900px)');
    var cards = [], nowEl = null, dots = [], barEl = null, active = -1, ticking = false, seen = false, nudged = false, last = 0, near = false;
    var row = { root: root, cards: cards, active: 0, sync: sync, refresh: refresh };
    // the cards that are showing right now (a category filter hides the rest)
    function setup() {
      $$('.wcard.is-active', track).forEach(function (c) { c.classList.remove('is-active'); });
      cards = $$('.wcard', track).filter(function (c) { return !c.hidden; }); row.cards = cards; last = cards.length - 1; active = -1;
      // up to 7 cards get dots; longer rows get a short progress line instead
      if (dotsEl) { var many = cards.length > 7; dotsEl.classList.toggle('is-bar', many); dotsEl.innerHTML = many ? '<b></b>' : cards.map(function () { return '<i></i>'; }).join(''); dots = many ? [] : $$('i', dotsEl); barEl = many ? dotsEl.firstChild : null; }
      if (cntEl) { cntEl.innerHTML = '<b>1</b> / ' + cards.length; nowEl = cntEl.querySelector('b'); }
    }
    function refresh() {
      $$('video.row-vid', track).forEach(function (v) { if (!v.paused) v.pause(); if (!v.muted && YM.muteVid) YM.muteVid(v); v._userPlay = false; });
      setup();
      root.classList.add('is-switching');
      track.scrollLeft = 0;
      requestAnimationFrame(function () { measure(); warmAround(); requestAnimationFrame(function () { root.classList.remove('is-switching'); }); });
    }
    setup();
    // phones: the current card sits at the right edge and the next one peeks in from the left
    function anchorRight() { var cs = getComputedStyle(track); return track.getBoundingClientRect().right - (parseFloat(cs.getPropertyValue('--edge')) || 16); }
    function measure() {
      ticking = false;
      var tr = track.getBoundingClientRect(), mid = tr.left + tr.width / 2, ar = anchorRight(), gap = parseFloat(getComputedStyle(track).columnGap) || 0, best = 1e9, bi = 0, ph = phone.matches;
      cards.forEach(function (c, k) {
        var r = c.getBoundingClientRect(), d = ph ? (ar - r.right) / ((r.width + gap) || 1) : (r.left + r.width / 2 - mid) / (r.width || 1), ad = Math.min(1, Math.abs(d));
        if (Math.abs(d) < best) { best = Math.abs(d); bi = k; }
        if (reduce) return;
        var inner = c.firstElementChild;
        if (ph) { inner.style.transformOrigin = d > 0 ? '100% 50%' : '0% 50%'; inner.style.transform = 'scale(' + (1 - ad * 0.08).toFixed(3) + ')'; inner.style.opacity = (1 - ad * 0.4).toFixed(3); }
        else { inner.style.transformOrigin = ''; inner.style.transform = 'perspective(900px) rotateY(' + (clamp(d, -1.4, 1.4) * -14).toFixed(2) + 'deg) scale(' + (1 - ad * 0.09).toFixed(3) + ')'; inner.style.opacity = (1 - ad * 0.38).toFixed(3); }
      });
      if (bi !== active) {
        active = bi; row.active = bi;
        cards.forEach(function (c, k) { c.classList.toggle('is-active', k === bi); });
        if (nowEl) nowEl.textContent = bi + 1;
        dots.forEach(function (d, k) { d.classList.toggle('on', k === bi); });
        if (barEl) barEl.style.transform = 'scaleX(' + ((bi + 1) / cards.length).toFixed(4) + ')';
        if (prevB) prevB.disabled = bi === 0;
        if (nextB) nextB.disabled = bi === last;
        root.classList.toggle('at-end', bi === last);
        sync();
        warmAround();
      }
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }
    function sync() {
      cards.forEach(function (c, k) {
        var v = c.querySelector('video.row-vid'); if (!v) return;
        var want = seen && k === active && !document.hidden && (v._userPlay || YM.rowSound || (!doc.classList.contains('paused') && !reduce));
        // the row remembers the sound choice: on stays on for the next video, off stays off
        if (want && YM.rowSound && v.muted && YM.setSound) { v.muted = false; v._userPlay = true; YM.setSound(v); }
        if (want && v.paused) {
          if (v.preload === 'none') v.preload = 'auto';
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () { if (!v.muted && YM.muteVid) { YM.muteVid(v); v.play().catch(function () {}); } });
        }
        else if (!want) { if (!v.paused) v.pause(); if (!v.muted && YM.muteVid) YM.muteVid(v); v._userPlay = false; }
      });
    }
    // the current video and the next one load ahead, so they start right away when they are reached
    function warmAround() {
      if (!near) return;
      [Math.max(active, 0), Math.max(active, 0) + 1].forEach(function (k) { var c = cards[k]; if (c) warmVid(c.querySelector('video.row-vid')); });
    }
    function goTo(k) {
      k = clamp(k, 0, last);
      if (phone.matches) track.scrollBy({ left: cards[k].getBoundingClientRect().right - anchorRight(), behavior: reduce ? 'auto' : 'smooth' });
      else { var cr = cards[k].getBoundingClientRect(), tr = track.getBoundingClientRect(); track.scrollBy({ left: (cr.left + cr.width / 2) - (tr.left + tr.width / 2), behavior: reduce ? 'auto' : 'smooth' }); }
    }
    function go(dir) { goTo(active + dir); }
    track.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    $$('[data-dir]', root).forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.dir === 'next' ? 1 : -1); }); });
    // tapping the peeking card brings it in, instead of turning on its sound
    track.addEventListener('click', function (e) {
      var c = e.target.closest('.wcard'), k = cards.indexOf(c);
      if (k < 0 || k === active) return;
      e.preventDefault(); e.stopPropagation(); goTo(k);
    }, true);
    track.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') { go(1); e.preventDefault(); } else if (e.key === 'ArrowRight') { go(-1); e.preventDefault(); } });
    // the first time the row shows up on a phone, it gives a small nudge toward the next card
    function nudge() {
      if (nudged || reduce || !phone.matches || active !== 0) return;
      nudged = true;
      setTimeout(function () { if (active !== 0) return; root.classList.add('nudge'); setTimeout(function () { root.classList.remove('nudge'); }, 2300); }, 650);
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; sync(); if (seen) nudge(); }, { threshold: 0.5 }).observe(track);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near = true; warmAround(); } }, { rootMargin: '120% 0px 120% 0px' }).observe(track);
    measure();
    rows.push(row);
    return row;
  }

  /* ---------- meet: the intro video invites a click ---------- */
  (function () {
    var btn = $('#meetVideo'), hint = $('#meetHint'), timer = null, count = 0;
    if (!btn) return;
    function press(n) { if (hint.classList.contains('hint-off')) return; btn.style.setProperty('--n', n); btn.classList.remove('press'); void btn.offsetWidth; btn.classList.add('press'); }
    btn.addEventListener('click', function () { hint.classList.add('hint-off'); btn.classList.add('is-soon'); clearTimeout(btn._t); btn._t = setTimeout(function () { btn.classList.remove('is-soon'); }, 2600); });
    if (!reduce && 'IntersectionObserver' in window) {
      hint.classList.add('hint-wait');
      var mio = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        var d = anim ? 700 : 200;
        setTimeout(function () { hint.classList.remove('hint-wait'); }, d);
        setTimeout(function () { press(2); timer = setInterval(function () { if (++count > 6 || hint.classList.contains('hint-off')) { clearInterval(timer); return; } press(1); }, 4200); }, d + 1650);
        mio.disconnect();
      }, { threshold: 0.55 });
      mio.observe(btn);
    }
  })();

  /* ---------- works: category chips, shared by the phone row and the large-screen tunnel ---------- */
  var workFilters = [];
  function setWorkFilter(f) {
    $$('.filters .chip-f').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.f === f ? 'true' : 'false'); });
    workFilters.forEach(function (fn) { fn(f); });
  }
  $$('.filters').forEach(function (box) {
    box.innerHTML = CATS.map(function (c) {
      var n = WORKS.filter(function (w) { return inCat(w, c[0]); }).length;
      return n ? '<button class="chip-f" type="button" aria-pressed="' + (c[0] === START_CAT) + '" data-f="' + c[0] + '">' + c[1] + '<small class="lat">' + n + '</small></button>' : '';
    }).join('');
    box.addEventListener('click', function (e) { var b = e.target.closest('.chip-f'); if (b && b.getAttribute('aria-pressed') !== 'true') setWorkFilter(b.dataset.f); });
  });

  /* ---------- works: a depth tunnel of frames ---------- */
  var tunnel = (function () {
    var sec = $('#works'), cam = $('#tunnelCam'), head = $('#worksHead'), endEl = $('#worksEnd'), prog = $('#tProg');
    if (!sec) return null;
    var items = WORKS.map(function (w) {
      var el = document.createElement('div'); el.className = 't-item';
      el.innerHTML = workSlot(w, '9/16', 'auto-vid');
      cam.appendChild(el); bindSlot(el.firstElementChild);
      return { el: el, w: w, x: 0, y: 0, z: 0, on: true, cw: 258, rank: WORKS.indexOf(w) };
    });
    var gap = 560, depth = 1, p = 0, tp = 0, grid = false, scale = 1, visible = false;
    function layout() {
      var W = innerWidth, H = innerHeight; scale = W < 640 ? 0.52 : W < 1060 ? 0.8 : 1;
      var on = items.filter(function (it) { return it.on; }).sort(function (a, b) { return a.rank - b.rank; });
      items.forEach(function (it) { it.el.style.setProperty('--tw', (it.cw * scale) + 'px'); });
      on.forEach(function (it, i) {
        var side = (i % 2 ? 1 : -1), spread = W < 640 ? W * 0.25 : Math.min(W * 0.25, 380);
        it.x = side * (spread + ((i * 37) % 5) * W * 0.012);
        it.y = (((i * 53) % 7) / 6 - 0.5) * H * (W < 640 ? 0.3 : 0.36);
        it.z = -i * gap * scale - 900 * scale;
      });
      depth = on.length * gap * scale + 700 * scale;
      render();
    }
    function render() {
      if (grid) return;
      var camZ = p * depth;
      items.forEach(function (it) {
        if (!it.on) { it.el.style.visibility = 'hidden'; return; }
        var z = it.z + camZ, o = 1;
        if (z > 220) o = Math.max(0, 1 - (z - 220) / 320); else if (z < -2400) o = Math.max(0, 1 - (-2400 - z) / 1000);
        it.el.style.visibility = o <= 0.01 ? 'hidden' : 'visible';
        it.el.style.opacity = o.toFixed(3);
        it.el.style.transform = 'translate3d(' + (it.x - it.cw * scale / 2).toFixed(1) + 'px,' + it.y.toFixed(1) + 'px,' + z.toFixed(1) + 'px) translateY(-50%)';
      });
      var h = 1 - Math.min(1, p / 0.09);
      head.style.opacity = h.toFixed(3); head.style.transform = 'scale(' + (1 + p * 1.4).toFixed(3) + ')'; head.style.visibility = h < 0.01 ? 'hidden' : 'visible';
      var e = clamp((p - 0.86) / 0.1, 0, 1);
      if (endEl) { endEl.style.opacity = e.toFixed(3); endEl.style.visibility = e > 0.01 ? 'visible' : 'hidden'; endEl.style.transform = 'translateY(' + ((1 - e) * 30).toFixed(1) + 'px)'; }
      prog.style.setProperty('--p', p.toFixed(3));
    }
    (function loop() { requestAnimationFrame(loop); if (!visible || grid) return; var np = lerp(p, tp, 0.12); if (Math.abs(np - p) > 0.0002) { p = np; render(); } })();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(sec);
    workFilters.push(function (f) {
      var ids = orderFor(f).map(function (w) { return w.id; });
      items.forEach(function (it) { it.rank = ids.indexOf(it.w.id); it.on = it.rank > -1; if (grid) it.el.hidden = !it.on; });
      if (grid) items.slice().sort(function (a, b) { return a.rank - b.rank; }).forEach(function (it) { cam.appendChild(it.el); });
      layout();
    });
    window.addEventListener('resize', layout);
    layout();
    return { set: function (v) { tp = v; }, gridMode: function () { grid = true; sec.classList.add('grid-mode'); items.forEach(function (it) { it.el.style.visibility = ''; it.el.style.opacity = ''; it.el.style.transform = ''; }); head.style.cssText = ''; endEl.style.cssText = ''; } };
  })();

  (function () {
    var track = $('#wkTrack'); if (!track) return;
    track.innerHTML = WORKS.map(function (w) { return '<div class="wcard" data-id="' + w.id + '"><div class="wcard-in">' + workSlot(w, '9/16', 'row-vid') + '</div></div>'; }).join('');
    var row = makeRow($('#wkRow'));
    workFilters.push(function (f) {
      var map = {};
      $$('.wcard', track).forEach(function (c) { map[c.dataset.id] = c; c.hidden = true; });
      orderFor(f).forEach(function (w) { var c = map[w.id]; if (c) { c.hidden = false; track.appendChild(c); } });
      row.refresh();
    });
  })();

  setWorkFilter(START_CAT);

  (function () {
    var sec = $('#works'); if (!sec) return;
    var near = false;
    function fill() {
      if (!near) return;
      ['#wkRow', '#tunnelCam'].forEach(function (sel) {
        var box = $(sel); if (!box || !box.getClientRects().length) return;
        $$('video[data-poster]', box).forEach(function (v) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); });
      });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) { near = true; fill(); } }, { rootMargin: '200% 0px 200% 0px' }).observe(sec);
    else { near = true; fill(); }
    window.addEventListener('resize', fill);
  })();

  /* ---------- process: cards stack as you scroll; each one claps when it lands ---------- */
  var slates = $$('#slates .slate');
  (function () {
    if (!slates.length) return;
    slates.forEach(function (s, k) { s.style.setProperty('--i', k); });
    if (!('IntersectionObserver' in window) || reduce) { slates.forEach(function (s) { s.classList.add('clapped'); }); return; }
    var cio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('clapped', e.isIntersecting || e.boundingClientRect.top < 0); }); }, { rootMargin: '0px 0px -52% 0px', threshold: 0 });
    slates.forEach(function (s) { cio.observe(s); });
    // the card underneath dims and steps back as the next one slides over it
    var on = false, tick = false;
    function dim() {
      tick = false;
      var vh = innerHeight;
      for (var k = 0; k < slates.length - 1; k++) {
        var next = slates[k + 1], nTop = next.getBoundingClientRect().top, stick = parseFloat(getComputedStyle(next).top) || 0;
        var p = clamp((vh - nTop) / Math.max(1, vh - stick), 0, 1);
        slates[k].style.setProperty('--dim', (p * 0.55).toFixed(3));
        slates[k].style.transform = 'scale(' + (1 - p * 0.05).toFixed(4) + ')';
      }
    }
    function onS() { if (on && !tick) { tick = true; requestAnimationFrame(dim); } }
    new IntersectionObserver(function (es) { on = es[0].isIntersecting; onS(); }).observe($('#slates'));
    window.addEventListener('scroll', onS, { passive: true });
  })();

  /* ---------- graphics: single posts and carousels, shown like Instagram posts. For new work add one line: client, logo file (or ''), slide files ---------- */
  var GFX = [
    { client: 'WEDESIGN', logo: 'wedesign', slides: ['wedesign-2'] },
    { client: 'מגה לוק מיגון', logo: 'megalock', slides: ['megalock-c1-1', 'megalock-c1-2', 'megalock-c1-3', 'megalock-c1-4', 'megalock-c1-5', 'megalock-c1-6'] },
    { client: 'באדיבות הטבע', logo: 'beadivut', slides: ['beadivut-c1-1', 'beadivut-c1-2', 'beadivut-c1-3', 'beadivut-c1-4', 'beadivut-c1-5', 'beadivut-c1-6'] },
    { client: 'מצמן באר שבע', logo: 'matzman', slides: ['matzman-c1-1', 'matzman-c1-2', 'matzman-c1-3', 'matzman-c1-4'] },
    { client: 'נתן בתי ספר לנהיגה', logo: 'natan', slides: ['natan-1'] }
  ];
  (function () {
    var track = $('#gfxTrack'); if (!track) return;
    var svg = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };
    var I = {
      heart: svg('M12 20.5s-7.6-4.5-9.6-9.2C1 7.9 3.3 4.5 6.9 4.5c2.1 0 3.7 1.2 5.1 3.1 1.4-1.9 3-3.1 5.1-3.1 3.6 0 5.9 3.4 4.5 6.8-2 4.7-9.6 9.2-9.6 9.2z'),
      comment: svg('M20.6 15.6A8.6 8.6 0 1 0 17 19.3L21 20.5l-.4-4.9z'),
      send: svg('M21.5 3 10.3 13.7M21.5 3l-6.8 18-4.4-7.3L3 9.7 21.5 3z'),
      save: svg('M18.5 20.5 12 15.6l-6.5 4.9V4.3c0-.5.4-.8.8-.8h11.4c.5 0 .8.4.8.8v16.2z'),
      prev: svg('M14.5 6 8.5 12l6 6'), next: svg('M9.5 6l6 6-6 6')
    };
    // made-up but steady counts per post (the same numbers on every visit): likes over 50, comments over 21, saves over 10
    function seeded(str) {
      var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      return function () { h += 0x6D2B79F5; var t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    function post(g) {
      var n = g.slides.length, multi = n > 1, r = seeded(g.slides[0]);
      var likes = 58 + Math.floor(r() * 95), comments = 22 + Math.floor(r() * 14), shares = 3 + Math.floor(r() * 12), saves = 11 + Math.floor(r() * 18);
      var el = document.createElement('article'); el.className = 'igp' + (multi ? ' igp--multi' : '');
      var av = g.logo ? '<img src="media/av/' + g.logo + '.png" alt="" width="240" height="240" loading="lazy" decoding="async">' : '<b>' + g.client.charAt(0) + '</b>';
      el.innerHTML =
        '<header class="igp-head"><span class="igp-av">' + av + '</span><span class="igp-id"><b>' + g.client + '</b><small>' + (multi ? 'קרוסלה · ' + n + ' שקופיות' : 'פוסט') + '</small></span><span class="igp-more" aria-hidden="true">•••</span></header>' +
        '<div class="igp-media"><div class="igp-track" dir="ltr" data-lenis-prevent' + (multi ? ' tabindex="0" aria-label="קרוסלה של ' + g.client + ', מחליקים על התמונה"' : '') + '>' +
        g.slides.map(function (s, i) { return '<img src="media/g/' + s + '.jpg" alt="' + g.client + (multi ? ', שקופית ' + (i + 1) + ' מתוך ' + n : '') + '" width="1000" height="1250" loading="lazy" decoding="async" draggable="false">'; }).join('') +
        '</div>' + (multi ? '<span class="igp-count lat" aria-hidden="true">1/' + n + '</span><button class="igp-nav igp-nav--prev" type="button" aria-label="השקופית הקודמת" disabled>' + I.prev + '</button><button class="igp-nav igp-nav--next" type="button" aria-label="השקופית הבאה">' + I.next + '</button>' : '') + '</div>' +
        (multi ? '<div class="igp-dotsrow" aria-hidden="true"><span class="igp-dots">' + g.slides.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('') + '</span></div>' : '') +
        '<footer class="igp-foot"><span class="igp-acts">' +
          '<button class="igp-like" type="button" aria-label="אהבתי" aria-pressed="false">' + I.heart + '<b class="igp-n lat">' + fmt(likes) + '</b></button>' +
          '<span class="igp-act">' + I.comment + '<b class="igp-n lat">' + fmt(comments) + '</b></span>' +
          '<span class="igp-act">' + I.send + '<b class="igp-n lat">' + fmt(shares) + '</b></span>' +
        '</span><span class="igp-act igp-save">' + I.save + '<b class="igp-n lat">' + fmt(saves) + '</b></span></footer>';
      var like = el.querySelector('.igp-like'), likeN = like.querySelector('.igp-n');
      like.addEventListener('click', function () {
        var on = like.getAttribute('aria-pressed') !== 'true';
        like.setAttribute('aria-pressed', on ? 'true' : 'false'); like.classList.toggle('on', on);
        likeN.textContent = fmt(likes + (on ? 1 : 0));
      });
      if (multi) {
        var tr = el.querySelector('.igp-track'), cnt = el.querySelector('.igp-count'), dots = el.querySelectorAll('.igp-dots i'), pv = el.querySelector('.igp-nav--prev'), nx = el.querySelector('.igp-nav--next'), cur = 0, tk = false;
        var at = function () { return Math.round(tr.scrollLeft / Math.max(1, tr.clientWidth)); };
        tr.addEventListener('scroll', function () {
          if (tk) return; tk = true;
          requestAnimationFrame(function () {
            tk = false; var k = clamp(at(), 0, n - 1); if (k === cur) return; cur = k;
            cnt.textContent = (k + 1) + '/' + n;
            dots.forEach(function (d, i) { d.classList.toggle('on', i === k); });
            pv.disabled = k === 0; nx.disabled = k === n - 1;
          });
        }, { passive: true });
        var go = function (d) { tr.scrollTo({ left: clamp(at() + d, 0, n - 1) * tr.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); };
        pv.addEventListener('click', function (e) { e.stopPropagation(); go(-1); });
        nx.addEventListener('click', function (e) { e.stopPropagation(); go(1); });
        // arrow keys inside a carousel move its slides only, not the row of posts
        tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); e.stopPropagation(); } else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); e.stopPropagation(); } });
      }
      return el;
    }
    track.innerHTML = '';
    GFX.forEach(function (g) {
      var card = document.createElement('div'); card.className = 'wcard';
      var inner = document.createElement('div'); inner.className = 'wcard-in';
      inner.appendChild(post(g)); card.appendChild(inner); track.appendChild(card);
    });
    makeRow($('#gfxRow'));
  })();

  /* ---------- videos: loops play silently while seen; a tap turns the sound on right there ---------- */
  var soundVid = null;
  function hostOf(v) { return v.closest('.reel, .phone, .slot--vid'); }
  function soundUI(v, on) {
    var host = hostOf(v); if (!host) return;
    host.classList.toggle('is-sound', on);
    var lab = host.querySelector('.sound-lab'); if (lab) lab.textContent = on ? 'השתקה' : 'הפעלת סאונד';
    var btn = host.matches('[data-video]') ? host : host.querySelector('[data-video]');
    if (btn) { var t = (VIDS[btn.dataset.video] || {}).title || ''; btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', (on ? 'השתקת הסרטון ' : 'הפעלת סאונד לסרטון ') + t); }
  }
  function muteVid(v) { if (!v) return; v.muted = true; soundUI(v, false); if (soundVid === v) soundVid = null; }
  YM.muteVid = muteVid;
  YM.setSound = function (v) { if (soundVid && soundVid !== v) muteVid(soundVid); soundVid = v; soundUI(v, true); };
  YM.rowSound = false;
  function syncAutoVid(v) {
    var want = v._seen && !document.hidden && (v._userPlay || (!doc.classList.contains('paused') && !reduce));
    if (want && v.paused) { if (v.preload === 'none') v.preload = 'auto'; var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
    else if (!want) { if (!v.paused) v.pause(); if (!v.muted) muteVid(v); v._userPlay = false; }
  }
  // showreel: plays only when tapped, with sound; stops when it leaves the screen
  (function () {
    var reel = $('#reel'), btn = $('#reelBtn'), v = $('#reelVid'); if (!v) return;
    var lab = reel.querySelector('.reel-play-lab');
    function ui(on) { reel.classList.toggle('is-playing', on); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.setAttribute('aria-label', on ? 'עצירת השואוריל' : 'צפייה בשואוריל'); }
    function play() {
      $$('video').forEach(function (o) { if (o !== v && !o.muted && YM.muteVid) YM.muteVid(o); });
      v.muted = false; if (v.preload === 'none') v.preload = 'auto';
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () { ui(false); });
      ui(true);
    }
    function pause() { v.pause(); ui(false); if (v.currentTime > 0.5 && !v.ended) lab.textContent = 'המשך צפייה'; }
    btn.addEventListener('click', function (e) { e.preventDefault(); if (v.paused) play(); else pause(); });
    v.addEventListener('ended', function () { ui(false); v.currentTime = 0; lab.textContent = 'צפייה חוזרת'; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting && !v.paused) pause(); }, { threshold: 0.15 }).observe(reel);
    if ('IntersectionObserver' in window) { var rio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { rio.disconnect(); warmVid(v, 'metadata'); } }, { rootMargin: '100% 0px 100% 0px' }); rio.observe(reel); }
    document.addEventListener('visibilitychange', function () { if (document.hidden && !v.paused) pause(); });
    // another video turns its sound on: the reel steps aside
    document.addEventListener('volumechange', function (e) { var t = e.target; if (t !== v && t.tagName === 'VIDEO' && !t.muted && !v.paused) pause(); }, true);
  })();
  var autoVids = $$('video.auto-vid');
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target._seen = e.isIntersecting; syncAutoVid(e.target); }); }, { threshold: 0.2 });
    autoVids.forEach(function (v) { vio.observe(v); });
  }
  YM.syncVids = function () { autoVids.forEach(syncAutoVid); rows.forEach(function (r) { r.sync(); }); };
  document.addEventListener('visibilitychange', YM.syncVids);
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-video]'); if (!b) return;
    e.preventDefault();
    var host = b.closest('.reel, .phone, .slot--vid') || b, v = host.querySelector('video'); if (!v) return;
    var inRow = v.classList.contains('row-vid');
    if (!v.muted) { muteVid(v); if (inRow) YM.rowSound = false; return; }
    if (inRow) YM.rowSound = true;
    if (soundVid && soundVid !== v) muteVid(soundVid);
    v.muted = false; v._userPlay = true;
    if (v.preload === 'none') v.preload = 'auto';
    var pr = v.play(); if (pr && pr.catch) pr.catch(function () { muteVid(v); });
    soundVid = v; soundUI(v, true);
  });

  /* ---------- copy helpers ---------- */
  function copyText(text, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = 'הועתק'; setTimeout(function () { btn.textContent = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallbackSelect(btn); });
    else fallbackSelect(btn);
  }
  function fallbackSelect(btn) {
    var li = btn.closest('li'), v = li ? li.querySelector('.v') : $('#msgPreview'); if (!v) return;
    var r = document.createRange(); r.selectNodeContents(v); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
    var o = btn.textContent; btn.textContent = 'סומן, אפשר להעתיק'; setTimeout(function () { btn.textContent = o; }, 2200);
  }
  $$('.copy').forEach(function (b) { b.addEventListener('click', function () { copyText(b.dataset.copy, b); }); });

  /* ---------- WhatsApp links and the lead form ---------- */
  var WA = 'https://wa.me/972544904858', hello = 'היי דניאל, הגעתי מהאתר ואשמח לשיחת היכרות.';
  /* every WhatsApp button opens a short form; "שליחת ההודעה בוואטסאפ" then opens WhatsApp with the message ready */
  (function () {
    var box = $('#ask'); if (!box) return;
    var card = box.querySelector('.ask-card'), send = $('#askSend'), opener = null, closeT;
    var nameIn = $('#a-name'), bizIn = $('#a-biz'), pkgIn = $('#a-pkg');
    function ok() { return { name: !!nameIn.value.trim() }; }
    function message() {
      var lines = [hello, '', 'שם: ' + nameIn.value.trim()];
      if (bizIn.value.trim()) lines.push('עסק: ' + bizIn.value.trim());
      lines.push('נושא הפנייה: ' + pkgIn.value);
      return lines.join('\n');
    }
    function setErr(id, bad) { $('#fld-a-' + id).classList.toggle('bad', bad); $('#err-a-' + id).hidden = !bad; $('#a-' + id).setAttribute('aria-invalid', bad ? 'true' : 'false'); }
    // the send link gets its WhatsApp address only once the name is in, so it can never open WhatsApp too early
    function refresh() {
      var s = ok();
      if (s.name) { send.href = WA + '?text=' + encodeURIComponent(message()); send.removeAttribute('data-wait'); }
      else { send.removeAttribute('href'); send.setAttribute('data-wait', ''); }
    }
    function open(from) {
      opener = from || null; clearTimeout(closeT);
      box.hidden = false; void box.offsetWidth; box.classList.add('open');
      if (lenis) lenis.stop(); doc.style.overflow = 'hidden';
      refresh();
      setTimeout(function () { if (matchMedia('(hover: hover)').matches) nameIn.focus(); else card.focus(); }, 60);
    }
    function close() {
      box.classList.remove('open');
      if (lenis) lenis.start(); doc.style.overflow = '';
      closeT = setTimeout(function () { box.hidden = true; }, 420);
      if (opener && opener.focus) opener.focus({ preventScroll: true });
    }
    document.addEventListener('click', function (e) { var a = e.target.closest('.wa-link'); if (!a) return; e.preventDefault(); open(a); });
    box.addEventListener('click', function (e) { if (e.target.closest('[data-ask-close]')) close(); });
    [nameIn, bizIn].forEach(function (inp) {
      inp.addEventListener('input', function () { if (inp === nameIn && nameIn.value.trim()) setErr('name', false); refresh(); });
      inp.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; e.preventDefault(); var order = [nameIn, bizIn]; var nx = order[order.indexOf(inp) + 1]; if (nx) nx.focus(); else inp.blur(); });
    });
    pkgIn.addEventListener('change', refresh);
    send.addEventListener('click', function (e) {
      var s = ok();
      if (!s.name || !send.getAttribute('href')) {
        e.preventDefault(); e.stopPropagation();
        setErr('name', true); nameIn.focus(); return;
      }
      refresh(); setTimeout(close, 300);
    });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('button, input, select, a[href]', card).filter(function (x) { return !x.hidden && x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  })();

  /* ---------- the 3D camera loads after the page has opened, so it never holds up the first view ---------- */
  var booted3D = false;
  function boot3D() {
    if (booted3D) return; booted3D = true;
    var ok = false;
    try { var c = document.createElement('canvas'); ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
    if (!ok) { doc.classList.add('nogl'); return; }
    var load = function (src, cb) { var sc = document.createElement('script'); sc.src = src; sc.onload = cb; sc.onerror = function () { doc.classList.add('nogl'); }; document.body.appendChild(sc); };
    load('js/vendor/three.min.js', function () { load('js/lens.js', function () { if (!YM.gl) setTimeout(function () { if (!YM.gl) doc.classList.add('nogl'); }, 2500); }); });
  }
  window.addEventListener('load', function () { setTimeout(boot3D, 2500); });

  /* ---------- pause motion ---------- */
  (function () {
    var b = $('#pauseBtn'); if (!b) return;
    b.addEventListener('click', function () {
      var on = !doc.classList.contains('paused'); doc.classList.toggle('paused', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.querySelector('span').textContent = on ? 'הפעלת תנועה' : 'עצירת תנועה';
      if (YM.syncVids) YM.syncVids();
    });
  })();

  /* ---------- the scroll story ---------- */
  var heroST = null;
  var rsT; window.addEventListener('resize', function () { clearTimeout(rsT); rsT = setTimeout(function () { fields.forEach(function (f) { f.resize(); if (reduce) f.draw(0); }); }, 150); });

  function intro() {
    if (!anim) { YM.intro = 1; return; }
    gsap.to(YM, { intro: 1, duration: 3.2, ease: 'none' });
    gsap.from(['.ht-1', '.ht-2', '.ht-3'], { y: 40, opacity: 0, filter: 'blur(10px)', duration: 1.2, ease: 'power3.out', stagger: 0.09, delay: 0.25, clearProps: 'filter' });
    gsap.delayedCall(2.1, function () { doc.classList.add('swash-go'); });   // the highlight under "זה חובה" draws about a second after the page has opened
    gsap.from(['.hero-fstop', '.cue'], { opacity: 0, duration: 1, delay: 1 });
  }

  if (anim) {
    // phones show and hide the address bar while scrolling; don't recalculate every time
    ScrollTrigger.config({ ignoreMobileResize: true });
    if (ScrollTrigger.clearScrollMemory) ScrollTrigger.clearScrollMemory('manual');
    var stage = $('#heroStage'), fb = $('#lensFallback');
    var fbDelta = function (axis) { var r = fb.getBoundingClientRect(); return axis === 'x' ? innerWidth / 2 - (r.left + r.width / 2) : stage.clientHeight / 2 - (r.top + r.height / 2); };
    var heroTl = gsap.timeline({
      onUpdate: function () { YM.heroP = heroTl.progress(); heroReadout(YM.heroP); queueHud(); },
      scrollTrigger: { trigger: '#top', start: 'top top', end: 'bottom bottom', scrub: 0.4, invalidateOnRefresh: true }
    });
    heroST = heroTl.scrollTrigger;
    heroTl.to('.cue', { opacity: 0, duration: 0.05 }, 0)
      .to('#heroCopy', { opacity: 0, y: -60, filter: 'blur(12px)', duration: 0.2, ease: 'power1.in' }, 0.02)
      .to('.lb', { scaleY: 1, duration: 0.12, ease: 'none' }, 0.06)
      .to('.hero-fstop', { opacity: 0, duration: 0.08 }, 0.6)
      .fromTo(fb, { x: 0, y: 0, scale: 1 }, { x: function () { return fbDelta('x'); }, y: function () { return fbDelta('y'); }, duration: 0.25, ease: 'power2.inOut', immediateRender: false }, 0.05)
      .to(fb, { scale: 26, duration: 0.4, ease: 'power3.in' }, 0.3)
      .to('#fbDot', { opacity: 0, duration: 0.12 }, 0.5)
      .to('#paperfill', { opacity: 1, duration: 0.06 }, 0.7)
      .fromTo('#arrive', { autoAlpha: 0, y: 40, filter: 'blur(12px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.1 }, 0.73)
      .to('.lb', { scaleY: 0, duration: 0.08, ease: 'none' }, 0.78)
      .to({}, { duration: 0.14 });

    // the studio sets: set words slide, bokeh drifts at its own depth
    $$('.set').forEach(function (set) {
      var sec = set.parentElement, word = set.querySelector('.set-word');
      if (word) gsap.fromTo(word, { xPercent: -38 }, { xPercent: -62, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
      $$('.bk', set).forEach(function (b) { gsap.fromTo(b, { y: 0 }, { y: parseFloat(b.dataset.depth || 0), ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } }); });
    });

    // about: lines settle in, the portrait drifts, the notes pin themselves around it
    gsap.from('.about-head > *, .about-text > *', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '#about', start: 'top 75%', once: true } });
    gsap.fromTo('.about-media', { y: 50 }, { y: -30, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: true } });



    // the seam between "about" and the screening room: the slit of light opens as you scroll into it
    // (the same slit of light also sits between the graphics and the contact section)
    $$('.seam').forEach(function (sm) {
      gsap.fromTo(sm.querySelector('.seam-line'), { scaleX: 0.08, opacity: 0.35 }, { scaleX: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sm, start: 'top bottom', end: 'bottom 45%', scrub: true } });
      gsap.fromTo(sm.querySelector('.seam-glow'), { scaleY: 0.2, opacity: 0 }, { scaleY: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: sm, start: 'top bottom', end: 'bottom 45%', scrub: true } });
    });
    gsap.fromTo('.seam-cone', { scaleX: 0.35, opacity: 0 }, { scaleX: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: '#works', start: 'top 95%', end: 'top 30%', scrub: true } });


    var mm = gsap.matchMedia();
    // works: fly through the screening room
    // works: the screening-room tunnel only on large screens; phones get a native swipe row
    mm.add('(min-width: 901px) and (min-height: 520px)', function () {
      var st = ScrollTrigger.create({ trigger: '#worksPin', start: 'top top', end: function () { return '+=' + Math.round(innerHeight * 3.2); }, pin: true, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: function (s) { if (tunnel) tunnel.set(s.progress); } });
      return function () { st.kill(); };
    });
    mm.add('(min-width: 901px) and (max-height: 519px)', function () { if (tunnel) tunnel.gridMode(); });
    mm.add('(max-width: 900px)', function () { $('#works').classList.add('swipe-mode'); return function () { $('#works').classList.remove('swipe-mode'); }; });


    // faq and contact
    gsap.from('.contact-copy > *', { y: 40, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: '#contact', start: 'top 70%', once: true } });
    gsap.from('.lead-form', { y: 80, rotateX: -14, opacity: 0, transformPerspective: 1200, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.lead-form', start: 'top 88%', once: true } });

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  } else {
    if (matchMedia('(max-width: 900px)').matches) $('#works').classList.add('swipe-mode');
    else if (tunnel) tunnel.gridMode();
  }

  window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.addEventListener('load', function () { if (!YM.userScrolled) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); } });
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { YM.userScrolled = true; }, { once: true, passive: true }); });
  preloader(intro);
})();
