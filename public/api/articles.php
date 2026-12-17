<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$body = in_array($method, ['POST', 'PATCH', 'PUT', 'DELETE'], true) ? hop_read_json_body() : [];

if ($method === 'POST') {
    $override = strtoupper((string)($_GET['_method'] ?? $body['_method'] ?? ''));
    if (in_array($override, ['PATCH', 'PUT', 'DELETE'], true)) {
        $method = $override;
    }
}

$articles = hop_load_articles();

if ($method === 'GET') {
    $slug = trim((string)($_GET['slug'] ?? ''));
    if ($slug !== '') {
        $found = null;
        foreach ($articles as $art) {
            if (($art['slug'] ?? '') === $slug) {
                $found = $art;
                break;
            }
        }
        if ($found === null) {
            hop_json_response(['error' => 'Article not found'], 404);
        }

        $published = array_values(array_filter($articles, static fn($a) => ($a['status'] ?? 'published') === 'published'));
        $previous = null;
        $next = null;
        foreach ($published as $idx => $art) {
            if (($art['slug'] ?? '') === $slug) {
                $next = $idx > 0 ? $published[$idx - 1] : null;
                $previous = $idx < count($published) - 1 ? $published[$idx + 1] : null;
                break;
            }
        }

        hop_json_response([
            'article' => $found,
            'previous' => $previous,
            'next' => $next,
        ]);
    }

    $statusParam = (string)($_GET['status'] ?? 'published');
    $filtered = array_values(array_filter($articles, static function (array $a) use ($statusParam): bool {
        $st = (string)($a['status'] ?? 'published');
        if ($statusParam === 'all') {
            return true;
        }
        if ($statusParam === 'draft') {
            return $st === 'draft';
        }
        return $st === 'published';
    }));

    $featuredParam = $_GET['featured'] ?? null;
    if ($featuredParam === 'true') {
        $filtered = array_values(array_filter($filtered, static fn($a) => !empty($a['featured'])));
    } elseif ($featuredParam === 'false') {
        $filtered = array_values(array_filter($filtered, static fn($a) => empty($a['featured'])));
    }

    $facetFilters = ['century', 'subject', 'state', 'theme', 'period', 'primeMinister', 'monarch', 'collection'];
    foreach ($facetFilters as $key) {
        $val = strtolower(trim((string)($_GET[$key] ?? '')));
        if ($val !== '' && $val !== 'all') {
            $filtered = array_values(array_filter(
                $filtered,
                static fn($a) => strtolower(trim((string)($a[$key] ?? ''))) === $val
            ));
        }
    }

    $q = strtolower(trim((string)($_GET['q'] ?? '')));
    if ($q !== '') {
        $filtered = array_values(array_filter($filtered, static function (array $a) use ($q): bool {
            $haystack = strtolower(implode(' ', [
                (string)($a['title'] ?? ''),
                (string)($a['subtitle'] ?? ''),
                (string)($a['excerpt'] ?? ''),
                (string)($a['content'] ?? ''),
                (string)($a['author']['name'] ?? ''),
                (string)($a['subject'] ?? ''),
                (string)($a['state'] ?? ''),
                (string)($a['theme'] ?? ''),
                (string)($a['period'] ?? ''),
                (string)($a['primeMinister'] ?? ''),
                (string)($a['monarch'] ?? ''),
                (string)($a['collection'] ?? ''),
                (string)($a['century'] ?? ''),
            ]));
            return str_contains($haystack, $q);
        }));
    }

    $total = count($filtered);
    $limit = max(1, min(100, (int)($_GET['limit'] ?? 50)));
    $totalPages = max(1, (int)ceil($total / $limit));
    $page = max(1, min($totalPages, (int)($_GET['page'] ?? 1)));
    $offset = ($page - 1) * $limit;

    hop_json_response([
        'items' => array_slice($filtered, $offset, $limit),
        'total' => $total,
        'page' => $page,
        'limit' => $limit,
        'totalPages' => $totalPages,
    ]);
}

if ($method === 'POST') {
    $errors = hop_validate_article_input($body, false);
    if (!empty($errors)) {
        hop_json_response(['error' => 'Validation failed', 'details' => $errors], 400);
    }

    $article = hop_build_new_article($body, $articles);
    array_unshift($articles, $article);
    hop_save_articles($articles);

    hop_json_response(['article' => $article], 201);
}

if ($method === 'PATCH' || $method === 'PUT') {
    $slug = trim((string)($_GET['slug'] ?? $body['slug'] ?? ''));
    if ($slug === '') {
        hop_json_response(['error' => 'Article slug is required'], 400);
    }

    $errors = hop_validate_article_input($body, true);
    if (!empty($errors)) {
        hop_json_response(['error' => 'Validation failed', 'details' => $errors], 400);
    }

    $updated = null;
    foreach ($articles as $idx => $existing) {
        if (($existing['slug'] ?? '') !== $slug) {
            continue;
        }
        $nextContent = array_key_exists('content', $body) ? trim((string)$body['content']) : (string)$existing['content'];
        $existingAuthor = is_array($existing['author'] ?? null) ? $existing['author'] : [];
        $patchAuthor = is_array($body['author'] ?? null) ? $body['author'] : null;

        $next = array_merge($existing, [
            'title' => array_key_exists('title', $body) ? trim((string)$body['title']) : $existing['title'],
            'subtitle' => array_key_exists('subtitle', $body) ? trim((string)$body['subtitle']) : ($existing['subtitle'] ?? ''),
            'excerpt' => array_key_exists('excerpt', $body) ? trim((string)$body['excerpt']) : $existing['excerpt'],
            'content' => $nextContent,
            'readingTimeMinutes' => hop_estimate_reading_time($nextContent),
            'author' => $patchAuthor !== null ? [
                'name' => trim((string)($patchAuthor['name'] ?? $existingAuthor['name'] ?? 'Editorial Desk')),
                'role' => trim((string)($patchAuthor['role'] ?? $existingAuthor['role'] ?? 'Contributing Historian')),
                'bio' => trim((string)($patchAuthor['bio'] ?? $existingAuthor['bio'] ?? '')),
            ] : $existingAuthor,
            'publishedAt' => array_key_exists('publishedAt', $body) ? (string)$body['publishedAt'] : $existing['publishedAt'],
            'coverImage' => array_key_exists('coverImage', $body) ? trim((string)$body['coverImage']) : $existing['coverImage'],
            'featured' => array_key_exists('featured', $body) ? (bool)$body['featured'] : (bool)($existing['featured'] ?? false),
            'status' => array_key_exists('status', $body) ? (($body['status'] === 'draft') ? 'draft' : 'published') : ($existing['status'] ?? 'published'),
            'century' => array_key_exists('century', $body) ? (string)$body['century'] : $existing['century'],
            'subject' => array_key_exists('subject', $body) ? trim((string)$body['subject']) : $existing['subject'],
            'state' => array_key_exists('state', $body) ? trim((string)$body['state']) : $existing['state'],
            'theme' => array_key_exists('theme', $body) ? trim((string)$body['theme']) : $existing['theme'],
            'period' => array_key_exists('period', $body) ? (string)$body['period'] : $existing['period'],
            'primeMinister' => array_key_exists('primeMinister', $body) ? trim((string)$body['primeMinister']) : ($existing['primeMinister'] ?? 'Not Applicable'),
            'monarch' => array_key_exists('monarch', $body) ? trim((string)$body['monarch']) : ($existing['monarch'] ?? 'Not Applicable'),
            'collection' => array_key_exists('collection', $body) ? trim((string)$body['collection']) : $existing['collection'],
            'isSampleSeed' => false,
        ]);

        if (array_key_exists('coverCaption', $body)) {
            $next['coverCaption'] = trim((string)$body['coverCaption']);
        }
        if (array_key_exists('featuredRank', $body)) {
            $next['featuredRank'] = $body['featuredRank'] !== null ? (int)$body['featuredRank'] : null;
        }

        $articles[$idx] = $next;
        $updated = $next;
        break;
    }

    if ($updated === null) {
        hop_json_response(['error' => 'Article not found'], 404);
    }

    hop_save_articles($articles);
    hop_json_response(['article' => $updated]);
}

if ($method === 'DELETE') {
    $slug = trim((string)($_GET['slug'] ?? $body['slug'] ?? ''));
    if ($slug === '') {
        hop_json_response(['error' => 'Article slug is required'], 400);
    }

    $before = count($articles);
    $remaining = array_values(array_filter($articles, static fn($a) => ($a['slug'] ?? '') !== $slug));
    if (count($remaining) === $before) {
        hop_json_response(['error' => 'Article not found'], 404);
    }

    hop_save_articles($remaining);
    hop_json_response(['deleted' => true, 'slug' => $slug]);
}

hop_json_response(['error' => 'Method not allowed'], 405);
