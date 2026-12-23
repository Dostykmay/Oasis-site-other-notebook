<?php
/* =====================================================
   ПРИЁМ ЗАЯВОК С ФОРМЫ НА СТРАНИЦЕ «КОНТАКТЫ»
   Отправляет заявку письмом на почту компании
   ===================================================== */
header('Content-Type: application/json; charset=utf-8');
date_default_timezone_set('Europe/Moscow');

// ---- НАСТРОЙКИ ----
$TO   = 'info@oasis-seeds.su';      // куда приходят заявки
$FROM = 'no-reply@oasis-seeds.su';  // от кого письмо (адрес на вашем домене)

$TOPICS = [
    'buy'      => 'Купить семена',
    'consult'  => 'Консультация агронома',
    'services' => 'Наши услуги',
    'partner'  => 'Сотрудничество',
    'other'    => 'Другое',
];

function reply($ok, $message = '') {
    echo json_encode(['ok' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Берём поле из формы, обрезаем пробелы и лишнюю длину
function field($key, $max, $multiline = false) {
    $v = isset($_POST[$key]) ? trim((string)$_POST[$key]) : '';
    $v = str_replace("\0", '', $v);
    if (!$multiline) $v = str_replace(["\r", "\n"], ' ', $v);
    return mb_substr($v, 0, $max, 'UTF-8');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    reply(false, 'Метод не разрешён');
}

// ---- ЗАЩИТА ОТ БОТОВ ----
// скрытое поле заполняют только боты
if (!empty($_POST['website'])) reply(true);
// человек не успевает заполнить форму быстрее 3 секунд
$elapsed = isset($_POST['elapsed']) ? (int)$_POST['elapsed'] : 0;
if ($elapsed < 3000) reply(true);

// ---- ДАННЫЕ ----
$name    = field('name', 60);
$phone   = field('phone', 30);
$email   = field('email', 100);
$region  = field('region', 80);
$topic   = field('topic', 20);
$message = field('message', 1000, true);
$consent = isset($_POST['consent']) && $_POST['consent'] === 'yes';

$digits = preg_replace('/\D/', '', $phone);

// ---- ПРОВЕРКА ----
if (mb_strlen($name, 'UTF-8') < 2)                                 reply(false, 'Укажите имя');
if (strlen($digits) !== 11)                                         reply(false, 'Укажите телефон');
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL))    reply(false, 'Проверьте почту');
if (!isset($TOPICS[$topic]))                                        reply(false, 'Выберите тему');
if (!$consent)                                                      reply(false, 'Нет согласия');

// ---- ПИСЬМО ----
$date = date('d.m.Y H:i');

$body  = "Новая заявка с сайта oasis-seeds.su\n\n";
$body .= "Тема: {$TOPICS[$topic]}\n";
$body .= "Имя: {$name}\n";
$body .= "Телефон: {$phone}\n";
$body .= "E-mail: " . ($email !== '' ? $email : '—') . "\n";
$body .= "Регион: " . ($region !== '' ? $region : '—') . "\n\n";
$body .= "Комментарий:\n" . ($message !== '' ? $message : '—') . "\n\n";
$body .= "Согласие на обработку персональных данных: дано ({$date})\n";

$subject = '=?UTF-8?B?' . base64_encode('Заявка с сайта: ' . $TOPICS[$topic]) . '?=';

$headers  = "From: =?UTF-8?B?" . base64_encode('Сайт О.А.З.И.С') . "?= <{$FROM}>\r\n";
if ($email !== '') $headers .= "Reply-To: {$email}\r\n";
$headers .= "MIME-Version: 1.0\r\n";
$headers .= "Content-Type: text/plain; charset=UTF-8\r\n";
$headers .= "Content-Transfer-Encoding: 8bit\r\n";

$sent = mail($TO, $subject, $body, $headers, '-f' . $FROM);

reply($sent, $sent ? '' : 'Ошибка отправки');