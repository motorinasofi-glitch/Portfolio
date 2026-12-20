<?php
// Приём заявки с сайта: сохраняем в базу (сервер в России — 152-ФЗ) и по желанию шлём письмо.
require __DIR__ . '/app/bootstrap.php';
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST' || !empty($_POST['website'])) { echo json_encode(['ok' => false]); exit; }
$name  = trim(mb_substr((string)($_POST['name'] ?? ''), 0, 100));
$phone = trim(mb_substr((string)($_POST['phone'] ?? ''), 0, 30));
$time  = trim(mb_substr((string)($_POST['time'] ?? ''), 0, 50));
$hasCt = !empty($_POST['has_ct']) ? 1 : 0;
if ($name === '' || strlen(preg_replace('/\D/', '', $phone)) < 6 || empty($_POST['consent'])) { echo json_encode(['ok' => false]); exit; }

db()->prepare('INSERT INTO leads (name, phone, time, has_ct, created_at) VALUES (?, ?, ?, ?, ?)')
    ->execute([$name, $phone, $time, $hasCt, date('Y-m-d H:i')]);

if (LEADS_EMAIL !== '') {
    $body = "Имя: $name\nТелефон: $phone\nВремя: $time\nЕсть КТ: " . ($hasCt ? 'да' : 'нет');
    @mail(LEADS_EMAIL, '=?UTF-8?B?' . base64_encode('Новая заявка с сайта') . '?=', $body, "Content-Type: text/plain; charset=UTF-8");
}
echo json_encode(['ok' => true]);
