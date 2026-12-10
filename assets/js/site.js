(function () {
  var root = document.documentElement;
  var KEY = 'cmhop-lang';

  // Language: English first; remember choice; ?lang=th also works
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  setLang(q === 'th' || q === 'en' ? q : (saved || 'en'));

  function setLang(l) {
    root.setAttribute('lang', l);
    try { localStorage.setItem(KEY, l); } catch (e) {}
  }
  document.getElementById('langToggle').addEventListener('click', function () {
    setLang(root.getAttribute('lang') === 'en' ? 'th' : 'en');
  });

  // Mobile menu (closes on link tap or tap outside)
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = menu.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('click', function (e) {
    if (menu.classList.contains('open') && !menu.contains(e.target)) closeMenu();
  });

  // Logo goes home: smooth-scroll to top on this page, clear any #section
  document.querySelector('.brand').addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
    closeMenu();
  });

  // Solid nav after scrolling
  var nav = document.querySelector('.nav');
  function onScroll() { nav.classList.toggle('solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // Highlights sweep in when visible (and again after a language switch)
  var hls = document.querySelectorAll('mark.hl');
  if ('IntersectionObserver' in window) {
    var hio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && en.target.offsetParent !== null) {
          var el = en.target;
          setTimeout(function () { el.classList.add('on'); }, 350);
          hio.unobserve(el);
        }
      });
    }, { threshold: 0.6 });
    hls.forEach(function (el) { hio.observe(el); });
    document.getElementById('langToggle').addEventListener('click', function () {
      hls.forEach(function (el) { el.classList.remove('on'); hio.observe(el); });
    });
  } else { hls.forEach(function (el) { el.classList.add('on'); }); }

  // Horizontal photo carousel: arrows scroll one view at a time
  var mos = document.getElementById('mosaic');
  if (mos) {
    var prevB = document.querySelector('.car-prev'), nextB = document.querySelector('.car-next');
    function upd() {
      prevB.disabled = mos.scrollLeft < 8;
      nextB.disabled = mos.scrollLeft + mos.clientWidth >= mos.scrollWidth - 8;
    }
    prevB.addEventListener('click', function () { mos.scrollBy({ left: -mos.clientWidth * 0.85, behavior: 'smooth' }); });
    nextB.addEventListener('click', function () { mos.scrollBy({ left: mos.clientWidth * 0.85, behavior: 'smooth' }); });
    mos.addEventListener('scroll', upd, { passive: true });
    mos.addEventListener('keydown', function (e) {
      if (e.target !== mos) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); nextB.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prevB.click(); }
    });
    window.addEventListener('resize', upd); upd();
  }

  // Mosaic lightbox: open, prev/next, keyboard arrows, swipe
  var tiles = Array.prototype.slice.call(document.querySelectorAll('.tile'));
  var lb = document.getElementById('lb');
  if (lb && tiles.length) {
    var lbImg = document.getElementById('lbImg'), lbCount = document.getElementById('lbCount');
    var cur = 0, lastFocus = null;
    function show(i) {
      cur = (i + tiles.length) % tiles.length;
      var src = tiles[cur].querySelector('img');
      lbImg.src = src.getAttribute('src'); lbImg.alt = src.alt;
      lbCount.textContent = (cur + 1) + ' / ' + tiles.length;
    }
    function open(i) { lastFocus = document.activeElement; show(i); lb.hidden = false; document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }
    function close() { lb.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    tiles.forEach(function (t, i) { t.addEventListener('click', function () { open(i); }); });
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'Escape') close();
    });
    var x0 = null;
    lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
