<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

$guestsFile = __DIR__ . '/../guests.json';

if (file_exists($guestsFile)) {
    $content = file_get_contents($guestsFile);
    $guests = json_decode($content, true) ?: [];
    
    echo json_encode([
        'success' => true,
        'guests' => $guests,
        'total' => count($guests)
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
} else {
    echo json_encode([
        'success' => true,
        'guests' => [],
        'total' => 0
    ], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
}
?>
