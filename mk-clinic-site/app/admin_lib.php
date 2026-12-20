<?php
// Вход, защита форм, загрузка фото — для админки.

function start_session(): void {
    if (session_status() === PHP_SESSION_ACTIVE) return;
    session_name('mkadmin');
    session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict', 'secure' => !empty($_SERVER['HTTPS'])]);
    session_start();
}

function is_logged_in(): bool { return !empty($_SESSION['admin']); }

function uses_temp_password(): bool { return setting('admin_hash') === null; }

/** Временный пароль: случайный для каждой установки, лежит в data/.ht-first-password.txt. */
function temp_password_hash(): string {
    $hash = setting('temp_hash');
    if ($hash === null) {
        $pass = substr(strtr(base64_encode(random_bytes(12)), '+/=', 'xyz'), 0, 14);
        file_put_contents(DATA_DIR . '/.ht-first-password.txt', "Временный пароль для входа в /admin: $pass\nПосле входа смените его в «Настройках» и удалите этот файл.\n");
        set_setting('temp_hash', $hash = password_hash($pass, PASSWORD_DEFAULT));
    }
    return $hash;
}

function check_password(string $login, string $pass): bool {
    if (!hash_equals(ADMIN_LOGIN, $login)) return false;
    $hash = setting('admin_hash') ?? temp_password_hash();
    return password_verify($pass, $hash);
}

function csrf(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(16));
    return $_SESSION['csrf'];
}
function csrf_field(): string { return '<input type="hidden" name="csrf" value="' . csrf() . '">'; }
function check_csrf(): void {
    if (!hash_equals($_SESSION['csrf'] ?? '', (string)($_POST['csrf'] ?? ''))) { http_response_code(400); exit('Форма устарела. Обновите страницу.'); }
}

function flash(?string $msg = null): ?string {
    if ($msg !== null) { $_SESSION['flash'] = $msg; return null; }
    $m = $_SESSION['flash'] ?? null; unset($_SESSION['flash']); return $m;
}

/** Сохраняет загруженное фото: проверяет, уменьшает до 2000 px, пишет в /uploads. Возвращает имя файла. */
function save_upload(array $file, string $title = ''): ?string {
    if (($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) return null;
    $info = @getimagesize($file['tmp_name']);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) return null;
    if (!is_dir(UPLOAD_DIR)) mkdir(UPLOAD_DIR, 0775, true);
    $src = match ($info[2]) {
        IMAGETYPE_JPEG => imagecreatefromjpeg($file['tmp_name']),
        IMAGETYPE_PNG  => imagecreatefrompng($file['tmp_name']),
        IMAGETYPE_WEBP => imagecreatefromwebp($file['tmp_name']),
    };
    if (!$src) return null;
    [$w, $h] = [$info[0], $info[1]];
    $max = 2000;
    if ($w > $max || $h > $max) {
        $k = $max / max($w, $h);
        $nw = (int)round($w * $k); $nh = (int)round($h * $k);
        $dst = imagecreatetruecolor($nw, $nh);
        imagealphablending($dst, false); imagesavealpha($dst, true);
        imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
        imagedestroy($src); $src = $dst;
    }
    $name = date('Ymd-His') . '-' . bin2hex(random_bytes(3));
    if ($info[2] === IMAGETYPE_PNG) { $name .= '.png'; imagepng($src, UPLOAD_DIR . "/$name", 7); }
    else { $name .= '.jpg'; imagejpeg($src, UPLOAD_DIR . "/$name", 84); }
    imagedestroy($src);
    db()->prepare('INSERT INTO photos (file, title, created_at) VALUES (?, ?, ?)')->execute([$name, $title ?: $file['name'], date('Y-m-d H:i')]);
    return $name;
}

/** Приводит присланные поля раздела к виду, который хранится в базе. */
function clean_section(string $key, array $in, array $files): array {
    $out = [];
    foreach (SCHEMA[$key]['fields'] as $name => $def) {
        $type = $def[0];
        if ($type === 'list') {
            $items = [];
            foreach ((array)($in[$name] ?? []) as $row) {
                $row = array_map(fn($v) => trim((string)$v), array_intersect_key((array)$row, $def[2]));
                if (implode('', $row) !== '') $items[] = $row;
            }
            $out[$name] = $items;
        } elseif ($type === 'image') {
            $val = trim((string)($in[$name] ?? ''));
            if (!empty($files['name'][$name])) {
                $one = ['name' => $files['name'][$name], 'tmp_name' => $files['tmp_name'][$name], 'error' => $files['error'][$name]];
                $saved = save_upload($one, $def[1]);
                if ($saved) $val = $saved;
            }
            $out[$name] = $val;
        } else {
            $out[$name] = trim(str_replace("\r\n", "\n", (string)($in[$name] ?? '')));
        }
    }
    return $out;
}
