<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Обработка preflight запроса
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Только POST запросы
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit();
}

// Настройки Telegram
$TELEGRAM_BOT_TOKEN = '8356732213:AAEnDDPFhtNcTau6Sj9K8A2I2fkU3jluVNE';
$TELEGRAM_CHAT_ID = '354452925';

// Получение данных
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Invalid JSON']);
    exit();
}

// Валидация
$name = isset($data['name']) ? trim($data['name']) : '';
$attendance = isset($data['attendance']) ? trim($data['attendance']) : '';
$guestsCount = isset($data['guestsCount']) ? intval($data['guestsCount']) : 1;
$comment = isset($data['comment']) ? trim($data['comment']) : '';

if (empty($name) || empty($attendance)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Name and attendance are required']);
    exit();
}

// Сохранение в файл
$guest = [
    'name' => $name,
    'attendance' => $attendance,
    'guests_count' => $guestsCount,
    'comment' => $comment,
    'timestamp' => date('c')
];

$guestsFile = __DIR__ . '/../guests.json';
$guests = [];

if (file_exists($guestsFile)) {
    $content = file_get_contents($guestsFile);
    $guests = json_decode($content, true) ?: [];
}

$guests[] = $guest;
file_put_contents($guestsFile, json_encode($guests, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

// Форматирование статуса
$attendanceText = [
    'yes' => '✅ Да, приду',
    'with-partner' => '✅ Да, с партнёром',
    'no' => '❌ Не смогу прийти'
];

$statusText = isset($attendanceText[$attendance]) ? $attendanceText[$attendance] : $attendance;

// Формирование сообщения для Telegram
$message = "🎊 <b>Новое подтверждение участия!</b>\n\n";
$message .= "👤 <b>Имя:</b> " . htmlspecialchars($name) . "\n";
$message .= "📋 <b>Статус:</b> " . $statusText . "\n";
$message .= "👥 <b>Количество гостей:</b> " . $guestsCount . "\n";
$message .= "💬 <b>Комментарий:</b> " . (empty($comment) ? '—' : htmlspecialchars($comment)) . "\n\n";
$message .= "🕐 <i>" . date('d.m.Y H:i') . "</i>";

// Отправка в Telegram
$telegramUrl = "https://api.telegram.org/bot{$TELEGRAM_BOT_TOKEN}/sendMessage";
$telegramData = [
    'chat_id' => $TELEGRAM_CHAT_ID,
    'text' => $message,
    'parse_mode' => 'HTML'
];

$options = [
    'http' => [
        'header'  => "Content-type: application/x-www-form-urlencoded\r\n",
        'method'  => 'POST',
        'content' => http_build_query($telegramData),
        'timeout' => 10
    ]
];

$context = stream_context_create($options);
$telegramResult = @file_get_contents($telegramUrl, false, $context);
$telegramSent = $telegramResult !== false;

// Ответ
echo json_encode([
    'success' => true,
    'message' => 'Ваш ответ сохранён!',
    'telegram_sent' => $telegramSent
], JSON_UNESCAPED_UNICODE);
?>
