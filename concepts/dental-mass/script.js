/* MK Clinic — сдержанные анимации для массовой аудитории. Без библиотек. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  // Запуск анимаций первого экрана после загрузки шрифтов
  function ready() { document.body.classList.add('is-ready'); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { requestAnimationFrame(ready); });
  else window.addEventListener('load', ready);
  setTimeout(ready, 1200);

  // Появление блоков
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.__onIn) e.target.__onIn();
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.h2, .surgeon__photo, .second__card, .ptable, .note, .fear__card, .family__img, .rev, .guar__grid > div, .map, .acc, .form').forEach(function (el) {
    el.classList.add('rv'); io.observe(el);
  });
  document.querySelectorAll('.steps').forEach(function (el) { io.observe(el); });

  // Счётчик «24 часа»
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var to = +el.getAttribute('data-count');
    el.parentElement.parentElement.__onIn = function () {
      if (reduce) { el.textContent = to; return; }
      var t0 = performance.now(), dur = 1600;
      (function tick(t) {
        var k = clamp((t - t0) / dur, 0, 1);
        el.textContent = Math.round((1 - Math.pow(1 - k, 3)) * to);
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    };
    io.observe(el.parentElement.parentElement);
  });

  // Шапка и круг «24 часа» на скролле
  var header = document.querySelector('.header');
  var clock = document.querySelector('.day__clock');
  var day = document.querySelector('.day');
  var ticking = false;
  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    var r = day.getBoundingClientRect(), vh = window.innerHeight;
    clock.style.setProperty('--draw', reduce ? 1 : clamp((vh - r.top) / (vh * .9), 0, 1).toFixed(3));
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Вкладки плана лечения
  var tabs = document.querySelectorAll('.tabs button');
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      tabs.forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', String(on));
        var panel = document.getElementById(x.getAttribute('data-tab'));
        panel.hidden = !on;
        if (on) { panel.classList.remove('is-in'); requestAnimationFrame(function () { panel.classList.add('is-in'); }); }
      });
    });
  });
})();
