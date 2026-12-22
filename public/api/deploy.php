<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';

if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    hop_json_response(['error' => 'Method not allowed'], 405);
}

function hop_deploy_header(string $name): string {
    $serverKey = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
    if (!empty($_SERVER[$serverKey])) {
        return trim((string)$_SERVER[$serverKey]);
    }
    if (function_exists('getallheaders')) {
        $lowerName = strtolower($name);
        foreach (getallheaders() as $k => $v) {
            if (strtolower((string)$k) === $lowerName) {
                return trim((string)$v);
            }
        }
    }
    return '';
}

function hop_deploy_secret(): string {
    $keyFile = hop_data_dir() . DIRECTORY_SEPARATOR . '.deploy-key';
    if (!file_exists($keyFile)) {
        return '';
    }
    $secret = file_get_contents($keyFile);
    return $secret !== false ? trim($secret) : '';
}

function hop_deploy_is_protected_rel(string $relPath): bool {
    $clean = trim(str_replace('\\', '/', $relPath), '/');
    if ($clean === '') {
        return true;
    }
    $segments = explode('/', $clean);
    $top = $segments[0];
    if (str_starts_with($top, '.git')) {
        return true;
    }
    if (in_array($top, ['.well-known', 'cgi-bin', 'hbuilds', 'DO_NOT_UPLOAD_HERE'], true)) {
        return true;
    }
    if ($clean === 'default.php' || $clean === 'api/data' || str_starts_with($clean, 'api/data/')) {
        return true;
    }
    return false;
}

function hop_deploy_safe_relative_path(string $rawPath): ?string {
    $normalized = str_replace('\\', '/', $rawPath);
    if (
        $normalized === ''
        || str_starts_with($normalized, '/')
        || preg_match('/^[a-zA-Z]:/', $normalized)
        || str_contains($normalized, '://')
        || preg_match('/[\x00-\x1F\x7F]/', $normalized)
    ) {
        return null;
    }
    $segments = explode('/', $normalized);
    foreach ($segments as $seg) {
        if ($seg === '' || $seg === '.' || $seg === '..') {
            return null;
        }
    }
    $clean = implode('/', $segments);
    if (hop_deploy_is_protected_rel($clean)) {
        return null;
    }
    return $clean;
}

$secret = hop_deploy_secret();
if ($secret === '') {
    hop_json_response(['error' => 'Deploy secret file api/data/.deploy-key is not configured on the server'], 403);
}

$rawBody = file_get_contents('php://input');
if ($rawBody === false) {
    hop_json_response(['error' => 'Unable to read request body'], 400);
}

$timestampHeader = hop_deploy_header('X-Deploy-Timestamp');
$signatureHeader = strtolower(hop_deploy_header('X-Deploy-Signature'));
if (!ctype_digit($timestampHeader) || $signatureHeader === '') {
    hop_json_response(['error' => 'Missing deploy authentication headers'], 401);
}

$timestamp = (int)$timestampHeader;
if (abs(time() - $timestamp) > 300) {
    hop_json_response(['error' => 'Deploy signature timestamp expired'], 401);
}

$expectedSignature = hash_hmac('sha256', $timestampHeader . '.' . hash('sha256', $rawBody), $secret);
if (!hash_equals($expectedSignature, $signatureHeader)) {
    hop_json_response(['error' => 'Invalid deploy signature'], 401);
}

$payload = json_decode($rawBody, true);
if (!is_array($payload)) {
    hop_json_response(['error' => 'Invalid JSON payload'], 400);
}

$siteRoot = realpath(dirname(__DIR__));
if ($siteRoot === false || !is_dir($siteRoot)) {
    hop_json_response(['error' => 'Unable to resolve document root'], 500);
}

$action = (string)($payload['action'] ?? '');

if ($action === 'manifest') {
    $files = [];
    $dirIter = new RecursiveDirectoryIterator($siteRoot, FilesystemIterator::SKIP_DOTS);
    $filterIter = new RecursiveCallbackFilterIterator(
        $dirIter,
        static function (SplFileInfo $current) use ($siteRoot): bool {
            $full = $current->getPathname();
            $rel = ltrim(str_replace('\\', '/', substr($full, strlen($siteRoot))), '/');
            return !hop_deploy_is_protected_rel($rel);
        }
    );
    $iterator = new RecursiveIteratorIterator($filterIter, RecursiveIteratorIterator::LEAVES_ONLY);
    foreach ($iterator as $fileInfo) {
        if (!$fileInfo->isFile()) {
            continue;
        }
        $rel = ltrim(str_replace('\\', '/', substr($fileInfo->getPathname(), strlen($siteRoot))), '/');
        if ($rel === '' || hop_deploy_is_protected_rel($rel)) {
            continue;
        }
        $hash = hash_file('sha256', $fileInfo->getPathname());
        if ($hash !== false) {
            $files[$rel] = $hash;
        }
    }
    ksort($files);
    hop_json_response(['files' => $files]);
}

if ($action === 'upload') {
    $entries = $payload['files'] ?? null;
    if (!is_array($entries)) {
        hop_json_response(['error' => 'Expected files array'], 400);
    }
    $uploaded = 0;
    foreach ($entries as $entry) {
        if (!is_array($entry)) {
            hop_json_response(['error' => 'Invalid file entry'], 400);
        }
        $relPath = hop_deploy_safe_relative_path((string)($entry['path'] ?? ''));
        $b64 = $entry['contentBase64'] ?? null;
        if ($relPath === null || !is_string($b64)) {
            hop_json_response(['error' => 'Unsafe or invalid upload path'], 400);
        }
        $bytes = base64_decode($b64, true);
        if ($bytes === false) {
            hop_json_response(['error' => "Invalid base64 payload for {$relPath}"], 400);
        }

        $destPath = $siteRoot . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relPath);
        $parentDir = dirname($destPath);
        if (!is_dir($parentDir) && !mkdir($parentDir, 0755, true) && !is_dir($parentDir)) {
            hop_json_response(['error' => "Failed to create directory for {$relPath}"], 500);
        }
        $realParent = realpath($parentDir);
        if ($realParent === false || !str_starts_with($realParent, $siteRoot)) {
            hop_json_response(['error' => "Resolved parent escapes site root for {$relPath}"], 400);
        }

        $tmpPath = $destPath . '.tmp.' . bin2hex(random_bytes(4));
        if (file_put_contents($tmpPath, $bytes) === false || !rename($tmpPath, $destPath)) {
            @unlink($tmpPath);
            hop_json_response(['error' => "Failed to write {$relPath}"], 500);
        }
        $uploaded++;
    }
    hop_ensure_data_dir();
    hop_json_response(['uploaded' => $uploaded]);
}

if ($action === 'prune') {
    $paths = $payload['paths'] ?? null;
    if (!is_array($paths)) {
        hop_json_response(['error' => 'Expected paths array'], 400);
    }
    $deleted = 0;
    $candidateDirs = [];
    foreach ($paths as $raw) {
        $relPath = hop_deploy_safe_relative_path((string)$raw);
        if ($relPath === null) {
            continue;
        }
        $target = $siteRoot . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relPath);
        if (is_file($target) && @unlink($target)) {
            $deleted++;
        }
        $dir = dirname($target);
        while ($dir !== $siteRoot && str_starts_with($dir, $siteRoot . DIRECTORY_SEPARATOR)) {
            $candidateDirs[$dir] = strlen($dir);
            $dir = dirname($dir);
        }
    }

    arsort($candidateDirs);
    foreach (array_keys($candidateDirs) as $dir) {
        $relDir = ltrim(str_replace('\\', '/', substr($dir, strlen($siteRoot))), '/');
        if ($relDir === 'api' || hop_deploy_is_protected_rel($relDir) || !is_dir($dir)) {
            continue;
        }
        $items = @scandir($dir);
        if (is_array($items) && count($items) === 2) {
            @rmdir($dir);
        }
    }

    hop_json_response(['deleted' => $deleted]);
}

hop_json_response(['error' => 'Unknown deploy action'], 400);
