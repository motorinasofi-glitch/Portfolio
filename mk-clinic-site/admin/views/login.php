<!DOCTYPE html>
<html lang="ru"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Вход · управление сайтом</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="admin.css?v=<?= filemtime(__DIR__ . '/../admin.css') ?>"></head>
<body class="login">
  <form class="login__card" method="post">
    <div class="brand brand--dark"><?= LOGO_MARK ?><div><b><?= e(section('general')['name']) ?></b><small>управление сайтом</small></div></div>
    <?php if ($err): ?><p class="alert alert--err"><?= e($err) ?></p><?php endif; ?>
    <label>Логин<input name="login" autocomplete="username" required autofocus></label>
    <label>Пароль<input name="pass" type="password" autocomplete="current-password" required></label>
    <button class="btn">Войти</button>
    <?php if (uses_temp_password()): temp_password_hash(); ?><p class="muted small-note">Первый вход: временный пароль лежит в файле <code>data/.ht-first-password.txt</code> — откройте его в файловом менеджере хостинга.</p><?php endif; ?>
  </form>
</body></html>
