<?php
require dirname(__DIR__) . '/app/bootstrap.php';
require dirname(__DIR__) . '/app/admin_lib.php';
require dirname(__DIR__) . '/app/icons.php';
start_session();
header('X-Frame-Options: DENY');

$page = $_GET['p'] ?? 'home';

// ── Вход и выход ──
if ($page === 'logout') { $_SESSION = []; session_destroy(); header('Location: ./'); exit; }
if (!is_logged_in()) {
    $err = '';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (check_password((string)($_POST['login'] ?? ''), (string)($_POST['pass'] ?? ''))) {
            session_regenerate_id(true); $_SESSION['admin'] = 1; header('Location: ./'); exit;
        }
        sleep(1); $err = 'Неверный логин или пароль';
    }
    include __DIR__ . '/views/login.php'; exit;
}

// ── Действия ──
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    check_csrf();
    $act = $_POST['act'] ?? '';
    if ($act === 'save' && isset(SCHEMA[$_POST['s'] ?? ''])) {
        $s = $_POST['s'];
        save_section($s, clean_section($s, $_POST['f'] ?? [], $_FILES['f'] ?? []));
        flash('Сохранено. Изменения уже на сайте.');
        header('Location: ?p=edit&s=' . urlencode($s)); exit;
    }
    if ($act === 'reset' && isset(SCHEMA[$_POST['s'] ?? ''])) {
        db()->prepare('DELETE FROM content WHERE section = ?')->execute([$_POST['s']]);
        flash('Раздел возвращён к исходным текстам.');
        header('Location: ?p=edit&s=' . urlencode($_POST['s'])); exit;
    }
    if ($act === 'upload') {
        $n = 0;
        foreach ((array)($_FILES['photos']['name'] ?? []) as $i => $nm) {
            $one = ['name' => $nm, 'tmp_name' => $_FILES['photos']['tmp_name'][$i], 'error' => $_FILES['photos']['error'][$i]];
            if (save_upload($one)) $n++;
        }
        flash($n ? "Загружено фото: $n" : 'Не удалось загрузить. Подходят JPG, PNG и WebP.');
        header('Location: ?p=photos'); exit;
    }
    if ($act === 'photo_del') {
        $st = db()->prepare('SELECT file FROM photos WHERE id = ?'); $st->execute([(int)$_POST['id']]);
        if ($file = $st->fetchColumn()) { @unlink(UPLOAD_DIR . '/' . basename($file)); db()->prepare('DELETE FROM photos WHERE id = ?')->execute([(int)$_POST['id']]); }
        flash('Фото удалено.'); header('Location: ?p=photos'); exit;
    }
    if ($act === 'lead_status') {
        db()->prepare('UPDATE leads SET status = ? WHERE id = ?')->execute([$_POST['status'] === 'done' ? 'done' : 'new', (int)$_POST['id']]);
        header('Location: ?p=leads'); exit;
    }
    if ($act === 'lead_del') {
        db()->prepare('DELETE FROM leads WHERE id = ?')->execute([(int)$_POST['id']]);
        flash('Заявка удалена.'); header('Location: ?p=leads'); exit;
    }
    if ($act === 'password') {
        $p1 = (string)($_POST['p1'] ?? ''); $p2 = (string)($_POST['p2'] ?? '');
        if (!check_password(ADMIN_LOGIN, (string)($_POST['old'] ?? ''))) flash('Текущий пароль указан неверно.');
        elseif (mb_strlen($p1) < 8) flash('Новый пароль должен быть не короче 8 символов.');
        elseif ($p1 !== $p2) flash('Пароли не совпадают.');
        else { set_setting('admin_hash', password_hash($p1, PASSWORD_DEFAULT)); @unlink(DATA_DIR . '/.ht-first-password.txt'); flash('Пароль изменён.'); }
        header('Location: ?p=settings'); exit;
    }
}

// ── Выгрузка заявок в Excel (CSV) ──
if ($page === 'leads_csv') {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="zayavki-' . date('Y-m-d') . '.csv"');
    $out = fopen('php://output', 'w'); fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, ['Дата', 'Имя', 'Телефон', 'Время звонка', 'Есть КТ', 'Статус'], ';');
    foreach (db()->query('SELECT * FROM leads ORDER BY id DESC') as $l)
        fputcsv($out, [$l['created_at'], $l['name'], $l['phone'], $l['time'], $l['has_ct'] ? 'да' : 'нет', $l['status'] === 'done' ? 'обработана' : 'новая'], ';');
    exit;
}

$views = ['home', 'edit', 'leads', 'photos', 'settings', 'help'];
if (!in_array($page, $views, true)) $page = 'home';
if ($page === 'edit' && !isset(SCHEMA[$_GET['s'] ?? ''])) $page = 'home';
$newLeads = (int)db()->query("SELECT COUNT(*) FROM leads WHERE status = 'new'")->fetchColumn();
include __DIR__ . '/views/layout.php';
