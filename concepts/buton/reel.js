/* © 2026 Софья Моторина. Все права защищены.
   Видео-скролл «сборка»: закреплённая секция, video.currentTime = прогресс × длительность (через rAF).
   Подписи меняются по третям, счётчик 01 / 03. На телефоне и при «меньше движения» — статичная картинка. */
(() => {
  const reel = document.getElementById('reel');
  const video = document.getElementById('reelVideo');
  const caps = [...document.querySelectorAll('.cap')];
  const counter = document.getElementById('counter');
  const bar = document.getElementById('bar');

  const isStatic = matchMedia('(max-width: 760px), (prefers-reduced-motion: reduce)');
  const apply = () => {
    document.documentElement.classList.toggle('is-static', isStatic.matches);
    if (isStatic.matches) { video.querySelectorAll('source').forEach(s => s.remove()); video.load(); }
  };
  apply(); isStatic.addEventListener('change', () => location.reload());
  if (isStatic.matches) return;

  let target = 0, current = 0, last = -1;
  const progress = () => {
    const r = reel.getBoundingClientRect();
    return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
  };

  // iOS/Safari не даёт перематывать, пока видео ни разу не «играло»
  video.play().then(() => video.pause()).catch(() => {});

  function tick() {
    target = progress();
    current += (target - current) * 0.12;          // мягкое догоняние, без рывков
    if (Math.abs(target - current) < 0.0005) current = target;

    if (video.duration) {
      const t = current * (video.duration - 0.05);
      if (Math.abs(video.currentTime - t) > 0.01) video.currentTime = t;
    }
    bar.style.transform = `scaleX(${current})`;

    const idx = Math.min(2, Math.floor(current * 3));
    if (idx !== last) {
      caps.forEach((c, i) => { c.classList.toggle('is-on', i === idx); c.setAttribute('aria-hidden', i !== idx); });
      counter.textContent = '0' + (idx + 1);
      last = idx;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
