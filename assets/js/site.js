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

  // Seamless gallery loop: duplicate the strip
  var strip = document.getElementById('strip');
  if (strip) strip.innerHTML += strip.innerHTML;

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();
})();
