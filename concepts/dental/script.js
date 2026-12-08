/* Émail — анимации и интерактив. Без библиотек. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, k) { return a + (b - a) * k; }

  /* ---------- Прелоадер ---------- */
  var loader = document.querySelector('.loader');
  var num = document.querySelector('.loader__num');
  body.classList.add('is-loading');
  function finishLoad() {
    loader.classList.add('is-done');
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    setTimeout(function () { loader.remove(); }, 1200);
  }
  if (reduce) { finishLoad(); } else {
    var t0 = performance.now(), dur = 1500;
    (function tick(t) {
      var k = clamp((t - t0) / dur, 0, 1);
      num.textContent = Math.round((1 - Math.pow(1 - k, 3)) * 100);
      if (k < 1) requestAnimationFrame(tick); else setTimeout(finishLoad, 200);
    })(t0);
  }

  /* ---------- Шапка: прячется вниз, появляется вверх ---------- */
  var header = document.querySelector('.header');
  var lastY = 0;

  /* ---------- Мобильное меню ---------- */
  var burger = document.querySelector('.burger');
  var mnav = document.querySelector('.mnav');
  burger.addEventListener('click', function () {
    var open = burger.getAttribute('aria-expanded') === 'true';
    burger.setAttribute('aria-expanded', String(!open));
    mnav.hidden = open;
    body.style.overflow = open ? '' : 'hidden';
  });
  mnav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { burger.click(); }
  });

  /* ---------- h2 по словам ---------- */
  document.querySelectorAll('.h2').forEach(function (h) {
    var i = 0;
    [].slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType === 3) {
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'wd';
          w.innerHTML = '<span style="--i:' + (i++) + '">' + part + '</span>';
          frag.appendChild(w);
        });
        h.replaceChild(frag, n);
      } else {
        var w2 = document.createElement('span'); w2.className = 'wd';
        var inner = document.createElement('span'); inner.style.setProperty('--i', i++);
        h.replaceChild(w2, n); inner.appendChild(n); w2.appendChild(inner);
      }
    });
  });

  /* ---------- Появление блоков ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.__onIn) e.target.__onIn();
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.h2, .tag, .stat, .card, .hoverlist li, .acc__item, .shade__view, .book__title, .form, .marquee').forEach(function (el) {
    el.classList.add('rv'); io.observe(el);
  });

  /* ---------- Манифест: слово за словом ---------- */
  var mtext = document.querySelector('[data-words]');
  var words = [];
  if (mtext) {
    mtext.innerHTML = mtext.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' ');
    words = [].slice.call(mtext.querySelectorAll('.w'));
  }

  /* ---------- Счётчики: «барабан» цифр ---------- */
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var target = el.getAttribute('data-count');
    var suffix = el.getAttribute('data-suffix') || '';
    var html = '';
    target.split('').forEach(function (d, i) {
      var spins = 10 + i * 10 + +d; // чем правее цифра, тем дольше крутится
      var col = '';
      for (var n = 0; n <= spins; n++) col += '<span>' + (n % 10) + '</span>';
      html += '<span class="col" data-to="' + spins + '">' + col + '</span>';
    });
    // пробелы-разделители тысяч для читаемости
    el.innerHTML = html + '<span>' + suffix.replace(/ /g, '&nbsp;') + '</span>';
    if (target.length > 3) {
      var cols = el.querySelectorAll('.col');
      cols[target.length - 4].insertAdjacentHTML('afterend', '<span>&thinsp;</span>');
    }
    el.parentElement.__onIn = function () {
      el.querySelectorAll('.col').forEach(function (c, i) {
        c.style.transitionDelay = (i * .08) + 's';
        c.style.transform = 'translateY(-' + (c.getAttribute('data-to') * 1.02) + 'em)';
      });
    };
  });

  /* ---------- Горизонтальные услуги ---------- */
  var services = document.querySelector('.services');
  var track = document.querySelector('.services__track');
  var sprog = document.querySelector('.services__progress');
  var horiz = false;
  function sizeServices() {
    horiz = !reduce && window.innerWidth > 700;
    if (!horiz) { services.style.removeProperty('--track'); track.style.transform = ''; return; }
    var dist = track.scrollWidth - window.innerWidth;
    services.style.setProperty('--track', Math.max(dist, 0) + 'px');
  }

  /* ---------- Первый визит: активный шаг ---------- */
  var steps = [].slice.call(document.querySelectorAll('.step'));
  var meter = document.querySelector('.visit__meter-num');

  /* ---------- Рисунок и панель записи ---------- */
  var lineart = document.querySelector('.lineart');
  var visit = document.querySelector('.visit');
  var dock = document.querySelector('.dock');
  var darkZones = [].slice.call(document.querySelectorAll('.services, .shade, .book, .footer'));

  /* ---------- Главный цикл скролла ---------- */
  var heroMedia = document.querySelector('[data-expand]');
  var heroFrame = document.querySelector('.hero__frame');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;

    header.classList.toggle('is-scrolled', y > 40);
    header.classList.toggle('is-hidden', y > lastY && y > 400 && burger.getAttribute('aria-expanded') !== 'true');
    lastY = y;

    // фото в hero раскрывается на весь экран
    if (!reduce) {
      var r = heroMedia.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - vh) * 1.4, 0, 1);
      heroFrame.style.setProperty('--p', p.toFixed(4));
    }

    // слова манифеста
    if (words.length) {
      var mr = mtext.getBoundingClientRect();
      var mp = clamp((vh * .85 - mr.top) / (mr.height + vh * .35), 0, 1);
      var on = Math.floor(mp * words.length);
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', i < on);
    }

    // горизонтальный трек
    if (horiz) {
      var sr = services.getBoundingClientRect();
      var sp = clamp(-sr.top / (sr.height - vh), 0, 1);
      var dist = track.scrollWidth - window.innerWidth;
      track.style.transform = 'translate3d(' + (-sp * dist) + 'px,0,0)';
      sprog.style.setProperty('--sp', sp.toFixed(4));
    }

    // активный шаг визита
    var active = 0;
    steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < vh * .55) active = i; });
    steps.forEach(function (s, i) { s.classList.toggle('is-active', i === active); });
    if (meter) meter.textContent = '0' + (active + 1);

    // линейный рисунок рисуется, пока листаем «Первый визит»
    if (lineart) {
      var vr = visit.getBoundingClientRect();
      lineart.style.setProperty('--draw', reduce ? 1 : clamp((vh * .8 - vr.top) / (vr.height * .7), 0, 1).toFixed(4));
    }

    // панель записи: появляется после первого экрана, прячется на форме
    var book = document.querySelector('#book').getBoundingClientRect();
    dock.classList.toggle('is-on', y > vh * .9 && book.top > vh * .6);
    var dy = vh - 50, dark = false;
    darkZones.forEach(function (z) { var zr = z.getBoundingClientRect(); if (zr.top < dy && zr.bottom > dy) dark = true; });
    dock.classList.toggle('on-dark', dark);

    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', function () { sizeServices(); onScroll(); });
  window.addEventListener('load', function () { sizeServices(); onScroll(); });
  sizeServices(); onScroll();

  /* ---------- Подбор оттенка ---------- */
  var view = document.querySelector('.shade__view');
  var range = document.querySelector('.shade__range');
  var tone = document.querySelector('.shade__img--tone');
  var hint = document.querySelector('.shade__hint');
  var lbl = document.querySelector('.shade__lbl--r b');
  var shades = [
    { n: 'A3', f: 'sepia(.45) saturate(1.15) brightness(.95)', t: 'A3 — тёплый натуральный. Часто встречается у людей старше 40 и любителей кофе.' },
    { n: 'A2', f: 'sepia(.28) saturate(1.05) brightness(.99)', t: 'A2 — мягкий тёплый. Хорошо смотрится на смуглой коже.' },
    { n: 'A1', f: 'sepia(.12) saturate(.95) brightness(1.03)', t: 'A1 — естественный светлый. Так выглядит большинство здоровых улыбок.' },
    { n: 'B1', f: 'sepia(.03) saturate(.85) brightness(1.07)', t: 'B1 — самый светлый природный оттенок. Подходит для отбеливания.' },
    { n: 'BL1', f: 'sepia(0) saturate(.7) brightness(1.12) contrast(1.02)', t: 'BL1 — «голливуд». Ярко, но на фото может выглядеть неестественно.' }
  ];
  function setShade(i) {
    document.querySelectorAll('.shade__scale button').forEach(function (b, j) { b.setAttribute('aria-checked', String(i === j)); });
    tone.style.setProperty('--tone', shades[i].f);
    hint.textContent = shades[i].t;
    lbl.textContent = shades[i].n;
  }
  document.querySelectorAll('.shade__scale button').forEach(function (b) {
    b.addEventListener('click', function () { setShade(+b.getAttribute('data-shade')); });
  });
  setShade(2);
  range.addEventListener('input', function () { view.style.setProperty('--x', range.value + '%'); });

  /* ---------- Всплывающие фото в списке ---------- */
  var float = document.querySelector('.hoverlist__float');
  var fimg = float.querySelector('img');
  var fx = 0, fy = 0, fcx = 0, fcy = 0;
  if (fine) {
    document.querySelectorAll('.hoverlist li').forEach(function (li) {
      li.addEventListener('mouseenter', function () { fimg.src = li.getAttribute('data-img'); float.classList.add('is-on'); });
      li.addEventListener('mouseleave', function () { float.classList.remove('is-on'); });
    });
    // подгрузим заранее, чтобы не мигало
    document.querySelectorAll('.hoverlist li').forEach(function (li) { new Image().src = li.getAttribute('data-img'); });
  }

  /* ---------- Курсор и магнитные кнопки ---------- */
  var cursor = document.querySelector('.cursor');
  var clabel = document.querySelector('.cursor__label');
  var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
  var bookBg = document.querySelector('.book__bg');
  if (fine && !reduce) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; fx = mx; fy = my; });
    document.querySelectorAll('[data-cursor]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { clabel.textContent = el.getAttribute('data-cursor'); cursor.classList.add('is-big'); });
      el.addEventListener('mouseleave', function () { cursor.classList.remove('is-big'); });
    });
    document.querySelectorAll('.magnetic').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .25 + 'px,' + (e.clientY - r.top - r.height / 2) * .35 + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
      b.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1), color .5s';
    });
    document.querySelector('.book').addEventListener('mousemove', function (e) {
      bookBg.style.setProperty('--mx', (e.clientX / innerWidth * 100) + '%');
      var br = this.getBoundingClientRect();
      bookBg.style.setProperty('--my', ((e.clientY - br.top) / br.height * 100) + '%');
    });
    (function loop() {
      cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2);
      cursor.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      fcx = lerp(fcx, fx, .12); fcy = lerp(fcy, fy, .12);
      float.style.left = fcx + 'px'; float.style.top = fcy + 'px';
      float.style.scale = float.classList.contains('is-on') ? '1' : '.6';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- FAQ: плавное раскрытие ---------- */
  document.querySelectorAll('.acc__item').forEach(function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (e) {
      e.preventDefault();
      if (d.classList.contains('is-open')) {
        d.classList.remove('is-open');
        setTimeout(function () { if (!d.classList.contains('is-open')) d.open = false; }, 600);
      } else {
        d.open = true;
        requestAnimationFrame(function () { d.classList.add('is-open'); });
      }
    });
  });
})();
