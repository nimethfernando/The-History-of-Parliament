<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    hop_json_response(['error' => 'Method not allowed'], 405);
}

$articles = hop_load_articles();
hop_json_response(hop_taxonomy_summary($articles));
