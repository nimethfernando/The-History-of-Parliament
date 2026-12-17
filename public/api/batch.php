<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    hop_json_response(['error' => 'Method not allowed'], 405);
}

$body = hop_read_json_body();
$action = (string)($body['action'] ?? '');

if ($action === 'reset-seed') {
    $seed = hop_load_seed_articles();
    $saved = hop_save_articles($seed);
    hop_json_response(['action' => 'reset-seed', 'count' => count($saved)]);
}

if ($action === 'clear') {
    hop_save_articles([]);
    hop_json_response(['action' => 'clear', 'count' => 0]);
}

if ($action === 'import') {
    $incoming = $body['articles'] ?? null;
    if (!is_array($incoming) || count($incoming) === 0) {
        hop_json_response(['error' => 'Invalid batch payload', 'details' => ['Provide a non-empty articles array.']], 400);
    }

    foreach ($incoming as $idx => $item) {
        if (!is_array($item)) {
            hop_json_response(['error' => 'Invalid batch payload', 'details' => ["Item #$idx must be an object."]], 400);
        }
        $errs = hop_validate_article_input($item, false);
        if (!empty($errs)) {
            hop_json_response(['error' => 'Invalid batch payload', 'details' => $errs], 400);
        }
    }

    $articles = hop_load_articles();
    $created = 0;
    $updated = 0;

    foreach ($incoming as $item) {
        $candidateSlug = hop_slugify((string)($item['slug'] ?? $item['title'] ?? ''));
        $matchedIdx = null;
        if ($candidateSlug !== '') {
            foreach ($articles as $idx => $existing) {
                if (($existing['slug'] ?? '') === $candidateSlug) {
                    $matchedIdx = $idx;
                    break;
                }
            }
        }

        if ($matchedIdx !== null) {
            $existing = $articles[$matchedIdx];
            $nextContent = trim((string)$item['content']);
            $articles[$matchedIdx] = array_merge($existing, $item, [
                'id' => $existing['id'],
                'slug' => $existing['slug'],
                'readingTimeMinutes' => hop_estimate_reading_time($nextContent),
                'isSampleSeed' => false,
            ]);
            $updated++;
        } else {
            $newArt = hop_build_new_article($item, $articles);
            array_unshift($articles, $newArt);
            $created++;
        }
    }

    hop_save_articles($articles);
    hop_json_response([
        'action' => 'import',
        'created' => $created,
        'updated' => $updated,
    ]);
}

hop_json_response(['error' => 'Invalid batch action'], 400);
