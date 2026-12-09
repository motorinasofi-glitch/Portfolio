<?php
require __DIR__ . '/app/bootstrap.php';
require __DIR__ . '/app/icons.php';
$g = section('general'); $h = section('hero'); $s = section('surgeon'); $d = section('day');
$sec = section('second'); $p = section('prices'); $pl = section('plan'); $f = section('fear');
$fam = section('family'); $r = section('reviews'); $gu = section('guar'); $cl = section('clinic');
$faq = section('faq'); $b = section('book');
$wa = e($g['whatsapp']);
?><!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($g['seo_title']) ?></title>
  <meta name="description" content="<?= e($g['seo_desc']) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,200;0,300;0,400;0,500;1,600&family=Inter:wght@400;500;600&display=swap&subset=cyrillic" rel="stylesheet">
  <link rel="stylesheet" href="assets/style.css?v=<?= filemtime(__DIR__ . '/assets/style.css') ?>">
</head>
<body>

<header class="header">
  <div class="wrap header__in">
    <a class="logo" href="#top" aria-label="<?= e($g['name']) ?>, наверх"><?= LOGO_MARK ?><span><?= e($g['name']) ?><small><?= e($g['tagline']) ?></small></span></a>
    <span class="header__addr"><?= e($g['address']) ?> · <?= e($g['hours']) ?></span>
    <a class="phone" href="<?= tel($g['phone']) ?>"><?= e($g['phone']) ?></a>
    <nav class="socials" aria-label="Мессенджеры">
      <?php if ($g['max']): ?><a href="<?= e($g['max']) ?>" aria-label="Написать в MAX"><?= ICON_MAX ?></a><?php endif; ?>
      <?php if ($g['telegram']): ?><a href="<?= e($g['telegram']) ?>" aria-label="Написать в Telegram"><?= ICON_TG ?></a><?php endif; ?>
      <?php if ($g['whatsapp']): ?><a href="<?= $wa ?>" aria-label="Написать в WhatsApp"><?= ICON_WA ?></a><?php endif; ?>
    </nav>
    <a class="btn btn--main btn--sm" href="#book">Записаться</a>
  </div>
</header>

<main id="top">

  <section class="hero">
    <div class="wrap hero__grid">
      <div class="hero__copy">
        <p class="kicker"><?= e($h['kicker']) ?></p>
        <h1 class="hero__title">
          <?php foreach (lines($h['title']) as $ln): ?><span class="line"><span><?= rich($ln, 'mark') ?></span></span>
          <?php endforeach; ?>
        </h1>
        <p class="hero__sub"><?= e($h['sub']) ?></p>
        <div class="hero__btns">
          <a class="btn btn--main btn--lg" href="#book"><?= e($h['btn']) ?></a>
          <a class="btn btn--ghost btn--lg" href="<?= $wa ?>"><?= e($h['btn2']) ?></a>
        </div>
        <ul class="facts">
          <?php foreach ($h['facts'] as $it): ?><li><b><?= e($it['b'] ?? '') ?></b><span><?= e($it['t'] ?? '') ?></span></li>
          <?php endforeach; ?>
        </ul>
      </div>
      <div class="hero__media">
        <div class="scan">
          <?php if ($h['image']): ?><img src="<?= img($h['image']) ?>" alt="<?= e($h['image_alt']) ?>" fetchpriority="high"><?php endif; ?>
          <div class="scan__beam" aria-hidden="true"></div>
          <div class="scan__grid" aria-hidden="true"></div>
          <span class="scan__lbl"><?= e($h['scan_lbl']) ?></span>
        </div>
        <div class="estimate" aria-label="Пример сметы">
          <p class="estimate__head"><?= e($h['est_head']) ?> <span><?= e($h['est_sub']) ?></span></p>
          <ul class="estimate__rows">
            <?php foreach ($h['est_rows'] as $it): ?><li><span><?= e($it['n'] ?? '') ?></span><b><?= e($it['p'] ?? '') ?></b></li>
            <?php endforeach; ?>
          </ul>
          <p class="estimate__foot"><i class="tick" aria-hidden="true"></i><?= e($h['est_foot']) ?></p>
        </div>
      </div>
    </div>
    <div class="wrap"><p class="warn"><?= e($g['warn']) ?></p></div>
  </section>

  <section class="surgeon">
    <div class="wrap surgeon__grid">
      <div class="surgeon__photo">
        <?php if ($s['image']): ?><img src="<?= img($s['image']) ?>" alt="<?= e($s['image_alt']) ?>" loading="lazy"><?php endif; ?>
        <span class="surgeon__badge"><b><?= e($s['badge_num']) ?></b> <?= nl2br(e($s['badge_txt'])) ?></span>
      </div>
      <div class="surgeon__copy">
        <p class="kicker"><?= e($s['kicker']) ?></p>
        <h2 class="h2"><?= rich($s['title']) ?></h2>
        <p class="surgeon__name"><?= e($s['name']) ?></p>
        <p class="muted"><?= e($s['desc']) ?></p>
        <ul class="ticks"><?php foreach (lines($s['ticks']) as $ln): ?><li><?= e($ln) ?></li><?php endforeach; ?></ul>
        <div class="row">
          <a class="btn btn--main" href="#book"><?= e($s['btn']) ?></a>
          <a class="link" href="#reviews">Читать отзывы →</a>
        </div>
      </div>
    </div>
  </section>

  <section class="day" id="day">
    <div class="wrap day__grid">
      <div class="day__clock" aria-hidden="true">
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="88" class="day__track"/><circle cx="100" cy="100" r="88" class="day__arc" pathLength="1"/></svg>
        <div class="day__num"><b data-count="<?= (int)$d['num'] ?>">0</b><span><?= e($d['unit']) ?></span></div>
      </div>
      <div class="day__copy">
        <p class="kicker kicker--light"><?= e($d['kicker']) ?></p>
        <h2 class="h2"><?= rich($d['title']) ?></h2>
        <p><?= e($d['text']) ?></p>
        <ol class="day__steps"><?php foreach ($d['steps'] as $it): ?><li><b><?= e($it['t'] ?? '') ?></b><?= e($it['d'] ?? '') ?></li><?php endforeach; ?></ol>
        <p class="day__honest"><?= e($d['honest']) ?></p>
      </div>
    </div>
  </section>

  <section class="second wrap">
    <div class="second__card">
      <div>
        <p class="kicker"><?= e($sec['kicker']) ?></p>
        <h2 class="h2"><?= rich($sec['title']) ?></h2>
        <p class="muted"><?= e($sec['text']) ?></p>
      </div>
      <div class="second__list">
        <?php foreach (lines($sec['chips']) as $ln): ?><div class="doc-chip"><?= e($ln) ?></div><?php endforeach; ?>
        <a class="btn btn--main" href="#book"><?= e($sec['btn']) ?></a>
      </div>
    </div>
  </section>

  <section class="prices wrap" id="prices">
    <p class="kicker"><?= e($p['kicker']) ?></p>
    <?php if ($p['ghost']): ?><p class="ghost" aria-hidden="true"><?= e($p['ghost']) ?></p><?php endif; ?>
    <h2 class="h2"><?= rich($p['title']) ?></h2>
    <div class="ptable">
      <div class="prow prow--head"><span><?= e($p['h1']) ?></span><span><?= e($p['h2']) ?></span><b><?= e($p['h3']) ?></b></div>
      <?php foreach ($p['rows'] as $it): ?><div class="prow"><span><?= e($it['n'] ?? '') ?></span><span><?= e($it['c'] ?? '') ?></span><b><?= e($it['p'] ?? '') ?></b></div>
      <?php endforeach; ?>
    </div>
    <div class="note">
      <p><?= rich($p['note'], 'b') ?></p>
      <a class="btn btn--dark" href="#book"><?= e($p['btn']) ?></a>
    </div>
    <p class="warn warn--inline"><?= e($g['warn']) ?></p>
  </section>

  <section class="plan">
    <div class="wrap">
      <p class="kicker"><?= e($pl['kicker']) ?></p>
      <h2 class="h2"><?= rich($pl['title']) ?></h2>
      <div class="tabs" role="tablist">
        <button role="tab" aria-selected="true" data-tab="p1"><?= e($pl['tab1']) ?></button>
        <button role="tab" aria-selected="false" data-tab="p2"><?= e($pl['tab2']) ?></button>
      </div>
      <?php foreach (['p1' => $pl['steps1'], 'p2' => $pl['steps2']] as $id => $steps): ?>
      <ol class="steps" id="<?= $id ?>"<?= $id === 'p2' ? ' hidden' : '' ?>>
        <?php foreach ($steps as $i => $it): ?><li><span><?= $i + 1 ?></span><b><?= e($it['t'] ?? '') ?></b><p><?= e($it['d'] ?? '') ?></p></li>
        <?php endforeach; ?>
      </ol>
      <?php endforeach; ?>
    </div>
  </section>

  <section class="fear wrap">
    <div class="fear__card">
      <h2 class="h2"><?= rich($f['title']) ?></h2>
      <div class="fear__grid"><?php foreach ($f['items'] as $it): ?><p><b><?= e($it['t'] ?? '') ?></b> <?= e($it['d'] ?? '') ?></p><?php endforeach; ?></div>
      <a class="btn btn--wa" href="<?= $wa ?>"><?= ICON_WA ?><?= e($f['btn']) ?></a>
    </div>
  </section>

  <section class="family wrap">
    <div class="family__copy">
      <p class="kicker"><?= e($fam['kicker']) ?></p>
      <h2 class="h2"><?= rich($fam['title']) ?></h2>
      <ul class="ticks"><?php foreach (lines($fam['ticks']) as $ln): ?><li><?= e($ln) ?></li><?php endforeach; ?></ul>
      <a class="btn btn--main" href="#book"><?= e($fam['btn']) ?></a>
    </div>
    <div class="family__img"><?php if ($fam['image']): ?><img src="<?= img($fam['image']) ?>" alt="<?= e($fam['image_alt']) ?>" loading="lazy"><?php endif; ?></div>
  </section>

  <section class="reviews wrap" id="reviews">
    <div class="rev">
      <div class="rev__score"><b><?= e($r['score']) ?></b><span class="stars" aria-hidden="true">★★★★★</span><small><?= e($r['count']) ?></small></div>
      <div class="rev__list">
        <?php foreach ($r['items'] as $it): ?><article class="rcard"><header><b><?= e($it['n'] ?? '') ?></b><span class="stars" aria-hidden="true">★★★★★</span></header><p><?= e($it['t'] ?? '') ?></p><small><?= e($it['s'] ?? '') ?></small></article>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <section class="guar wrap">
    <h2 class="h2"><?= rich($gu['title']) ?></h2>
    <div class="guar__grid"><?php foreach ($gu['items'] as $it): ?><div><b><?= e($it['t'] ?? '') ?></b><p><?= e($it['d'] ?? '') ?></p></div><?php endforeach; ?></div>
  </section>

  <section class="clinic wrap" id="contacts">
    <div class="clinic__info">
      <p class="kicker"><?= e($cl['kicker']) ?></p>
      <h2 class="h2"><?= rich($cl['title']) ?></h2>
      <p><b><?= e($cl['address']) ?></b><br><?= e($cl['details']) ?></p>
      <a class="btn btn--dark" href="<?= e($cl['route']) ?>" target="_blank" rel="noopener">Построить маршрут</a>
    </div>
    <?php if (trim((string)$cl['map']) !== ''): ?>
      <div class="map map--embed"><?= $cl['map'] /* код виджета из админки */ ?></div>
    <?php else: ?>
      <div class="map" aria-label="Карта: <?= e($cl['address']) ?>"><div class="map__pin"></div><span class="map__lbl"><?= e($g['name']) ?> · <?= e($g['address']) ?></span></div>
    <?php endif; ?>
  </section>

  <section class="faq wrap">
    <h2 class="h2"><?= rich($faq['title']) ?></h2>
    <?php foreach ($faq['items'] as $it): ?><details class="acc"><summary><?= e($it['q'] ?? '') ?></summary><p><?= e($it['a'] ?? '') ?></p></details>
    <?php endforeach; ?>
  </section>

  <section class="book" id="book">
    <div class="wrap book__grid">
      <div>
        <h2 class="book__title"><?= rich($b['title']) ?></h2>
        <ol class="book__what"><?php foreach (lines($b['steps']) as $ln): ?><li><?= e($ln) ?></li><?php endforeach; ?></ol>
      </div>
      <form class="form" id="leadForm" action="lead.php" method="post">
        <input type="text" name="name" placeholder="Как вас зовут" required aria-label="Как вас зовут" maxlength="100">
        <input type="tel" name="phone" placeholder="Телефон" required aria-label="Телефон" maxlength="30">
        <select name="time" aria-label="Удобное время"><option value="">Удобное время звонка</option><?php foreach (lines($b['times']) as $ln): ?><option><?= e($ln) ?></option><?php endforeach; ?></select>
        <label class="check"><input type="checkbox" name="has_ct" value="1"> <?= e($b['check']) ?></label>
        <label class="check"><input type="checkbox" name="consent" value="1" required> <?= e($b['consent']) ?></label>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <button class="btn btn--main btn--lg" type="submit"><?= e($b['btn']) ?></button>
        <p class="form__ok"><?= e($b['ok']) ?></p>
        <p class="form__err">Не получилось отправить. Позвоните нам: <?= e($g['phone']) ?></p>
      </form>
    </div>
  </section>
</main>

<footer class="footer">
  <div class="wrap">
    <p class="warn warn--dark"><?= e($g['warn']) ?></p>
    <div class="footer__row">
      <span><?= nl2br(e($g['footer'])) ?></span>
      <span>© <?= date('Y') ?> <?= e($g['name']) ?></span>
    </div>
  </div>
</footer>

<nav class="mbar" aria-label="Быстрые действия">
  <a href="<?= tel($g['phone']) ?>">Позвонить</a>
  <a class="mbar__wa" href="<?= $wa ?>"><?= ICON_WA ?>WhatsApp</a>
  <a class="mbar__main" href="#book">Записаться</a>
</nav>

<script src="assets/script.js?v=<?= filemtime(__DIR__ . '/assets/script.js') ?>"></script>
<script>
document.getElementById('leadForm').addEventListener('submit', function (ev) {
  ev.preventDefault();
  var f = this, btn = f.querySelector('button');
  btn.disabled = true; f.classList.remove('is-error');
  fetch(f.action, { method: 'POST', body: new FormData(f) })
    .then(function (r) { return r.json(); })
    .then(function (j) { if (j.ok) { f.classList.add('is-sent'); f.reset(); } else { throw 0; } })
    .catch(function () { f.classList.add('is-error'); })
    .finally(function () { btn.disabled = false; });
});
</script>
</body>
</html>
