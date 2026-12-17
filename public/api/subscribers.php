<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET') {
    $subscribers = hop_load_subscribers();
    hop_json_response([
        'subscribers' => $subscribers,
        'total' => count($subscribers),
    ]);
}

if ($method === 'POST') {
    $body = hop_read_json_body();
    $email = strtolower(trim((string)($body['email'] ?? '')));
    if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        hop_json_response(['error' => 'Please enter a valid email address'], 400);
    }

    $subscribers = hop_load_subscribers();
    foreach ($subscribers as $sub) {
        if (strtolower((string)($sub['email'] ?? '')) === $email) {
            hop_json_response([
                'subscriber' => $sub,
                'alreadySubscribed' => true,
                'message' => 'You are already subscribed to dispatch updates.',
            ], 200);
        }
    }

    $newSub = [
        'id' => 'sub-' . time() . '-' . substr(bin2hex(random_bytes(2)), 0, 4),
        'email' => $email,
        'subscribedAt' => gmdate('c'),
    ];
    if (!empty($body['name'])) {
        $newSub['name'] = trim((string)$body['name']);
    }

    array_unshift($subscribers, $newSub);
    hop_save_subscribers($subscribers);

    hop_json_response([
        'subscriber' => $newSub,
        'alreadySubscribed' => false,
        'message' => 'Subscribed to The History of Parliament editorial dispatch.',
    ], 201);
}

hop_json_response(['error' => 'Method not allowed'], 405);
