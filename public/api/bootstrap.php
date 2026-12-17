<?php
declare(strict_types=1);

const HOP_CENTURIES = ['Pre-1700', '1700s', '1800s', '1900s', '2000s'];
const HOP_PERIODS = ['Medieval', 'Tudor', 'Stuart', 'Interregnum', 'Georgian', 'Victorian', 'Modern'];

function hop_data_dir(): string {
    return __DIR__ . DIRECTORY_SEPARATOR . 'data';
}

function hop_articles_file(): string {
    return hop_data_dir() . DIRECTORY_SEPARATOR . 'articles.json';
}

function hop_subscribers_file(): string {
    return hop_data_dir() . DIRECTORY_SEPARATOR . 'subscribers.json';
}

function hop_json_response(mixed $payload, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function hop_read_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        hop_json_response(['error' => 'Invalid JSON request body'], 400);
    }
    return $decoded;
}

function hop_ensure_data_dir(): void {
    $dir = hop_data_dir();
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    $htaccess = $dir . DIRECTORY_SEPARATOR . '.htaccess';
    if (!file_exists($htaccess)) {
        $rules = "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n";
        @file_put_contents($htaccess, $rules);
    }
}

function hop_atomic_write_json(string $filePath, mixed $data): void {
    hop_ensure_data_dir();
    $encoded = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if ($encoded === false) {
        hop_json_response(['error' => 'Failed to encode JSON'], 500);
    }
    $tmpPath = $filePath . '.' . getmypid() . '.' . uniqid('', true) . '.tmp';
    $fp = fopen($tmpPath, 'wb');
    if ($fp === false) {
        hop_json_response(['error' => 'Unable to open storage file for writing'], 500);
    }
    if (flock($fp, LOCK_EX)) {
        fwrite($fp, $encoded);
        fflush($fp);
        flock($fp, LOCK_UN);
    }
    fclose($fp);
    rename($tmpPath, $filePath);
}

function hop_load_seed_articles(): array {
    $seedFile = __DIR__ . DIRECTORY_SEPARATOR . 'seed-articles.json';
    if (!file_exists($seedFile)) {
        return [];
    }
    $raw = file_get_contents($seedFile);
    $decoded = $raw !== false ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : [];
}

function hop_sort_articles_desc(array $articles): array {
    usort($articles, static function (array $a, array $b): int {
        $dateA = (string)($a['publishedAt'] ?? '');
        $dateB = (string)($b['publishedAt'] ?? '');
        $cmp = strcmp($dateB, $dateA);
        if ($cmp !== 0) {
            return $cmp;
        }
        return strcmp((string)($b['id'] ?? ''), (string)($a['id'] ?? ''));
    });
    return $articles;
}

function hop_load_articles(): array {
    $file = hop_articles_file();
    if (!file_exists($file)) {
        $seed = hop_sort_articles_desc(hop_load_seed_articles());
        hop_atomic_write_json($file, $seed);
        return $seed;
    }
    $raw = file_get_contents($file);
    $decoded = $raw !== false ? json_decode($raw, true) : null;
    if (!is_array($decoded)) {
        return [];
    }
    return hop_sort_articles_desc($decoded);
}

function hop_save_articles(array $articles): array {
    $sorted = hop_sort_articles_desc($articles);
    hop_atomic_write_json(hop_articles_file(), $sorted);
    return $sorted;
}

function hop_slugify(string $text): string {
    $slug = strtolower(trim($text));
    $slug = preg_replace('/[^a-z0-9\s-]/', '', $slug) ?? '';
    $slug = preg_replace('/\s+/', '-', $slug) ?? '';
    $slug = preg_replace('/-+/', '-', $slug) ?? '';
    return trim($slug, '-');
}

function hop_estimate_reading_time(string $content): int {
    $plain = trim($content);
    if ($plain === '') {
        return 1;
    }
    $words = preg_split('/\s+/', $plain);
    $count = is_array($words) ? count(array_filter($words, static fn($w) => $w !== '')) : 1;
    return max(1, (int)ceil($count / 200));
}

function hop_build_facet_counts(array $values, ?array $preferredOrder = null): array {
    $counts = [];
    foreach ($values as $val) {
        $cleaned = trim((string)$val);
        if ($cleaned === '' || $cleaned === 'Not Applicable') {
            continue;
        }
        $counts[$cleaned] = ($counts[$cleaned] ?? 0) + 1;
    }

    $entries = [];
    if ($preferredOrder !== null) {
        foreach ($preferredOrder as $label) {
            $entries[] = ['label' => $label, 'count' => $counts[$label] ?? 0];
            unset($counts[$label]);
        }
    }

    ksort($counts, SORT_NATURAL | SORT_FLAG_CASE);
    foreach ($counts as $label => $count) {
        $entries[] = ['label' => (string)$label, 'count' => $count];
    }
    return $entries;
}

function hop_taxonomy_summary(array $articles): array {
    $published = array_values(array_filter($articles, static fn($a) => ($a['status'] ?? 'published') === 'published'));
    $drafts = array_values(array_filter($articles, static fn($a) => ($a['status'] ?? 'published') === 'draft'));

    return [
        'totalPublished' => count($published),
        'totalDrafts' => count($drafts),
        'centuries' => hop_build_facet_counts(array_column($published, 'century'), HOP_CENTURIES),
        'subjects' => hop_build_facet_counts(array_column($published, 'subject')),
        'states' => hop_build_facet_counts(array_column($published, 'state')),
        'themes' => hop_build_facet_counts(array_column($published, 'theme')),
        'periods' => hop_build_facet_counts(array_column($published, 'period'), HOP_PERIODS),
        'primeMinisters' => hop_build_facet_counts(array_column($published, 'primeMinister')),
        'monarchs' => hop_build_facet_counts(array_column($published, 'monarch')),
        'collections' => hop_build_facet_counts(array_column($published, 'collection')),
    ];
}

function hop_validate_article_input(array $input, bool $isPartial = false): array {
    $errors = [];

    if (!$isPartial || array_key_exists('title', $input)) {
        $title = trim((string)($input['title'] ?? ''));
        if (strlen($title) < 3) {
            $errors[] = 'Title must be at least 3 characters.';
        }
    }

    if (!$isPartial || array_key_exists('excerpt', $input)) {
        $excerpt = trim((string)($input['excerpt'] ?? ''));
        if (strlen($excerpt) < 10) {
            $errors[] = 'Excerpt must be at least 10 characters.';
        }
    }

    if (!$isPartial || array_key_exists('content', $input)) {
        $content = trim((string)($input['content'] ?? ''));
        if (strlen($content) < 20) {
            $errors[] = 'Article content must be at least 20 characters.';
        }
    }

    if (!$isPartial || array_key_exists('century', $input)) {
        $century = (string)($input['century'] ?? '');
        if (!in_array($century, HOP_CENTURIES, true)) {
            $errors[] = 'Invalid century selection.';
        }
    }

    if (!$isPartial || array_key_exists('period', $input)) {
        $period = (string)($input['period'] ?? '');
        if (!in_array($period, HOP_PERIODS, true)) {
            $errors[] = 'Invalid period selection.';
        }
    }

    if (array_key_exists('publishedAt', $input) && $input['publishedAt'] !== '') {
        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', (string)$input['publishedAt'])) {
            $errors[] = 'Date must be YYYY-MM-DD.';
        }
    }

    foreach (['subject', 'state', 'theme', 'collection'] as $requiredField) {
        if (!$isPartial || array_key_exists($requiredField, $input)) {
            if (strlen(trim((string)($input[$requiredField] ?? ''))) < 2) {
                $errors[] = ucfirst($requiredField) . ' is required.';
            }
        }
    }

    return $errors;
}

function hop_build_new_article(array $input, array $existingArticles): array {
    $title = trim((string)$input['title']);
    $baseSlug = hop_slugify((string)($input['slug'] ?? '') ?: $title);
    if ($baseSlug === '') {
        $baseSlug = 'article-' . time();
    }

    $existingSlugs = array_column($existingArticles, 'slug');
    $uniqueSlug = $baseSlug;
    $counter = 2;
    while (in_array($uniqueSlug, $existingSlugs, true)) {
        $uniqueSlug = $baseSlug . '-' . $counter;
        $counter++;
    }

    $authorIn = is_array($input['author'] ?? null) ? $input['author'] : [];
    $content = trim((string)$input['content']);
    $featured = (bool)($input['featured'] ?? false);

    $article = [
        'id' => 'art-' . time() . '-' . substr(bin2hex(random_bytes(3)), 0, 5),
        'slug' => $uniqueSlug,
        'title' => $title,
        'subtitle' => trim((string)($input['subtitle'] ?? '')),
        'excerpt' => trim((string)$input['excerpt']),
        'content' => $content,
        'author' => [
            'name' => trim((string)($authorIn['name'] ?? '')) ?: 'Editorial Desk',
            'role' => trim((string)($authorIn['role'] ?? '')) ?: 'Contributing Historian',
            'bio' => trim((string)($authorIn['bio'] ?? '')) ?: 'Contributor to The History of Parliament editorial and public-history research hub.',
        ],
        'publishedAt' => !empty($input['publishedAt']) ? (string)$input['publishedAt'] : date('Y-m-d'),
        'readingTimeMinutes' => hop_estimate_reading_time($content),
        'coverImage' => trim((string)($input['coverImage'] ?? '')) ?: '/images/hero-parliament-hall.jpg',
        'featured' => $featured,
        'status' => ($input['status'] ?? 'published') === 'draft' ? 'draft' : 'published',
        'century' => (string)$input['century'],
        'subject' => trim((string)$input['subject']),
        'state' => trim((string)$input['state']) ?: 'United Kingdom',
        'theme' => trim((string)$input['theme']),
        'period' => (string)$input['period'],
        'primeMinister' => trim((string)($input['primeMinister'] ?? '')) ?: 'Not Applicable',
        'monarch' => trim((string)($input['monarch'] ?? '')) ?: 'Not Applicable',
        'collection' => trim((string)$input['collection']),
        'isSampleSeed' => false,
    ];

    if (!empty($input['coverCaption'])) {
        $article['coverCaption'] = trim((string)$input['coverCaption']);
    }
    if ($featured) {
        $article['featuredRank'] = isset($input['featuredRank']) ? (int)$input['featuredRank'] : 2;
    }
    if (is_array($input['furtherReading'] ?? null)) {
        $article['furtherReading'] = $input['furtherReading'];
    }

    return $article;
}

function hop_load_subscribers(): array {
    $file = hop_subscribers_file();
    if (!file_exists($file)) {
        return [];
    }
    $raw = file_get_contents($file);
    $decoded = $raw !== false ? json_decode($raw, true) : null;
    return is_array($decoded) ? $decoded : [];
}

function hop_save_subscribers(array $subscribers): void {
    hop_atomic_write_json(hop_subscribers_file(), $subscribers);
}
