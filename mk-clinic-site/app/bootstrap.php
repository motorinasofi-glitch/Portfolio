<?php
// Общий старт: база SQLite, содержимое сайта, помощники для шаблона.
declare(strict_types=1);

define('ROOT', dirname(__DIR__));
define('DATA_DIR', ROOT . '/data');
define('UPLOAD_DIR', ROOT . '/uploads');

require ROOT . '/app/config.php';
require ROOT . '/app/schema.php';
require ROOT . '/app/defaults.php';

function db(): PDO {
    static $pdo = null;
    if ($pdo) return $pdo;
    if (!is_dir(DATA_DIR)) mkdir(DATA_DIR, 0775, true);
    $pdo = new PDO('sqlite:' . DATA_DIR . '/.ht.site.sqlite');
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->exec('PRAGMA journal_mode = WAL');
    $pdo->exec('CREATE TABLE IF NOT EXISTS content (section TEXT PRIMARY KEY, data TEXT NOT NULL, updated_at TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS leads (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, phone TEXT, time TEXT, has_ct INTEGER, comment TEXT, status TEXT DEFAULT "new", created_at TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS photos (id INTEGER PRIMARY KEY AUTOINCREMENT, file TEXT, title TEXT, created_at TEXT)');
    $pdo->exec('CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)');
    return $pdo;
}

function setting(string $key, ?string $default = null): ?string {
    $st = db()->prepare('SELECT value FROM settings WHERE key = ?');
    $st->execute([$key]);
    $v = $st->fetchColumn();
    return $v === false ? $default : $v;
}

function set_setting(string $key, string $value): void {
    db()->prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')->execute([$key, $value]);
}

/** Содержимое раздела: сохранённое в базе поверх значений по умолчанию. */
function section(string $name): array {
    static $cache = [];
    if (isset($cache[$name])) return $cache[$name];
    $data = DEFAULTS[$name] ?? [];
    $st = db()->prepare('SELECT data FROM content WHERE section = ?');
    $st->execute([$name]);
    $row = $st->fetchColumn();
    if ($row) {
        $saved = json_decode($row, true);
        if (is_array($saved)) $data = array_replace($data, $saved);
    }
    return $cache[$name] = $data;
}

function save_section(string $name, array $data): void {
    db()->prepare('INSERT INTO content (section, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(section) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at')
        ->execute([$name, json_encode($data, JSON_UNESCAPED_UNICODE), date('c')]);
}

function e(?string $s): string { return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8'); }

/** Текст с акцентом: *слова* становятся курсивным выделением. */
function rich(?string $s, string $tag = 'em'): string {
    return preg_replace('/\*(.+?)\*/u', "<$tag>$1</$tag>", e($s));
}

/** Строки текста в список (по одной на строку). */
function lines(?string $s): array {
    return array_values(array_filter(array_map('trim', preg_split('/\R/u', (string)$s)), 'strlen'));
}

function tel(?string $phone): string { return 'tel:' . preg_replace('/[^\d+]/', '', (string)$phone); }

/** Путь к картинке: загруженный файл или внешняя ссылка. */
function img(?string $src): string {
    $src = (string)$src;
    if ($src === '' ) return '';
    if (preg_match('~^https?://~', $src)) return e($src);
    return e(base_url() . 'uploads/' . basename($src));
}

function base_url(): string {
    $dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    if (str_ends_with($dir, '/admin')) $dir = substr($dir, 0, -6);
    return $dir . '/';
}
