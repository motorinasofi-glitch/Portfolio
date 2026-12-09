/* © 2026 Софья Моторина. Все права защищены.
   Скролл «раскрытие»: закреплённая секция, три фото (бутон → цветок → букет).
   Скролл ведёт кадр как видео: медленный наезд камеры, следующий кадр раскрывается кругом из центра цветка.
   Подписи меняются по третям, счётчик 01 / 03. На телефоне и при «меньше движения» — одна картинка и подписи подряд. */
(() => {
  const reel = document.getElementById('reel');
  const frames = [...document.querySelectorAll('.frame')];
  const caps = [...document.querySelectorAll('.cap')];
  const counter = document.getElementById('counter');
  const bar = document.getElementById('bar');

  const isStatic = matchMedia('(max-width: 760px), (prefers-reduced-motion: reduce)');
  document.documentElement.classList.toggle('is-static', isStatic.matches);
  isStatic.addEventListener('change', () => location.reload());
  if (isStatic.matches) return;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const progress = () => { const r = reel.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight), 0, 1); };

  let cur = 0, last = -1;
  function tick() {
    const target = progress();
    cur += (target - cur) * 0.1;
    if (Math.abs(target - cur) < 0.0005) cur = target;

    frames.forEach((f, k) => {
      // своя «дорожка» кадра: от момента появления до конца следующей трети
      const start = k / 3 - 0.1, local = clamp((cur - start) / (1 / 3 + 0.2), 0, 1);
      const scale = 1.18 - 0.18 * local;                       // наезд камеры назад, цветок «раскрывается»
      const reveal = k === 0 ? 1 : smooth(k / 3 - 0.09, k / 3 + 0.07, cur);
      f.style.transform = `scale(${scale.toFixed(4)})`;
      f.style.clipPath = reveal >= 1 ? 'none' : `circle(${(reveal * 80).toFixed(2)}% at ${f.dataset.cx} ${f.dataset.cy})`;
      f.style.filter = reveal >= 1 ? 'none' : `blur(${((1 - reveal) * 14).toFixed(1)}px) brightness(${(0.7 + reveal * 0.3).toFixed(2)})`;
      f.style.visibility = reveal <= 0 ? 'hidden' : 'visible';
    });
    bar.style.transform = `scaleX(${cur})`;

    const idx = Math.min(2, Math.floor(cur * 3));
    if (idx !== last) {
      caps.forEach((c, i) => { c.classList.toggle('is-on', i === idx); c.setAttribute('aria-hidden', i !== idx); });
      counter.textContent = '0' + (idx + 1);
      last = idx;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
