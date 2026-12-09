<!DOCTYPE html>
<html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Управление сайтом · <?= e(section('general')['name']) ?></title><meta name="robots" content="noindex">
<link rel="stylesheet" href="admin.css?v=<?= filemtime(__DIR__ . '/../admin.css') ?>"></head>
<body>
<aside class="side" id="side">
  <div class="brand"><?= LOGO_MARK ?><div><b><?= e(section('general')['name']) ?></b><small>управление сайтом</small></div></div>
  <nav class="nav">
    <a href="./" class="<?= $page === 'home' ? 'is-on' : '' ?>">Обзор</a>
    <a href="?p=leads" class="<?= $page === 'leads' ? 'is-on' : '' ?>">Заявки<?php if ($newLeads): ?><i class="badge"><?= $newLeads ?></i><?php endif; ?></a>
    <p class="nav__group">Разделы сайта</p>
    <?php foreach (SCHEMA as $k => $sdef): ?>
      <a href="?p=edit&amp;s=<?= $k ?>" class="<?= $page === 'edit' && ($_GET['s'] ?? '') === $k ? 'is-on' : '' ?>"><?= e($sdef['label']) ?></a>
    <?php endforeach; ?>
    <p class="nav__group">Прочее</p>
    <a href="?p=photos" class="<?= $page === 'photos' ? 'is-on' : '' ?>">Фотографии</a>
    <a href="?p=settings" class="<?= $page === 'settings' ? 'is-on' : '' ?>">Настройки</a>
    <a href="?p=help" class="<?= $page === 'help' ? 'is-on' : '' ?>">Помощь</a>
  </nav>
  <div class="side__foot"><a href="../" target="_blank">Открыть сайт →</a><a href="?p=logout" class="muted">Выйти</a></div>
</aside>
<button class="burger" onclick="document.getElementById('side').classList.toggle('is-open')" aria-label="Меню">☰</button>
<main class="main">
  <?php if ($m = flash()): ?><p class="alert alert--ok"><?= e($m) ?></p><?php endif; ?>
  <?php if (uses_temp_password()): ?><p class="alert alert--err">Вы входите с временным паролем. Смените его в разделе <a href="?p=settings">«Настройки»</a>.</p><?php endif; ?>
  <?php include __DIR__ . "/$page.php"; ?>
</main>
<script src="admin.js?v=<?= filemtime(__DIR__ . '/../admin.js') ?>"></script>
</body></html>
