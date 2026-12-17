<?php

declare(strict_types=1);

use Symfony\Component\Dotenv\Dotenv;

$projectRootDirectory = __DIR__ . '/..';

// change autoloading source for monorepo
if (file_exists(__DIR__ . '/../../../parameters_monorepo.yaml')) {
    $projectRootDirectory = __DIR__ . '/../../..';
}

require $projectRootDirectory . '/vendor/symfony/dotenv/Dotenv.php';
(new Dotenv())->bootEnv(dirname(__DIR__) . '/.env');

$CDN_API_KEY = $_ENV['CDN_API_KEY'] ?? '';
$CDN_API_SALT = $_ENV['CDN_API_SALT'] ?? '';
$CDN_DOMAIN = $_ENV['CDN_DOMAIN'] ?? '';
$CDN_RESIZE_DISABLE = isEnvTruthy($_ENV['CDN_RESIZE_DISABLE'] ?? false);

// Strip image metadata (EXIF, GPS, ...). Keep it stripped unless you really need it:
// user-uploaded images (e.g. product review photos) may contain sensitive data such as geolocation
$stripImageMetadata = true;

$imagePath = $_SERVER['DOCUMENT_URI'] ?? '';
$IMAGE_URL = $_SERVER['REQUEST_SCHEME'] . '://' . $_SERVER['HTTP_HOST'] . $imagePath;

// nginx routes only mail requests for SVG here. Every SVG reaching this endpoint must produce PNG.
$isMailLogo = strtolower(pathinfo($imagePath, PATHINFO_EXTENSION)) === 'svg';

// the original image is served as-is here, so the "og" preset does not guarantee the 1200x630 px box nor JPG/PNG
if ($CDN_RESIZE_DISABLE && !$isMailLogo) {
    header('Location: ' . $IMAGE_URL);
    exit();
}

$allowedImageSizes = [16, 24, 32, 48, 64, 96, 128, 256, 384, 480, 768, 1024, 1440, 1920];
sort($allowedImageSizes);

$gravity = 'no';
$enlarge = 0;

if ($isMailLogo) {
    $resize = 'fit';
    $width = 80;
    $height = 80;
    $acceptHeader = 'image/png';
} elseif (($_GET['preset'] ?? null) === 'og') {
    // the sharing image (og:image) is shrunk into the 1200x630 px box recommended by Facebook, keeping its format;
    // the client Accept header is not forwarded, as imgproxy (IMGPROXY_ENFORCE_WEBP) or the CDN would switch to WebP
    $resize = 'fit';
    $width = 1200;
    $height = 630;
    $acceptHeader = 'image/png,image/jpeg';
} else {
    $allowedResizeTypes = ['fit', 'fill', 'auto', 'crop'];
    $requestedResize = $_GET['resize'] ?? 'fit';
    $resize = in_array($requestedResize, $allowedResizeTypes, true) ? $requestedResize : 'fit';
    $width = findExactOrClosestLargerOrLargestImageSize(isset($_GET['width']) ? max(0, (int)$_GET['width']) : 0, $allowedImageSizes);
    $height = findExactOrClosestLargerOrLargestImageSize(isset($_GET['height']) ? max(0, (int)$_GET['height']) : 0, $allowedImageSizes);
    // crawlers do not have to send any Accept header
    $acceptHeader = $_SERVER['HTTP_ACCEPT'] ?? '*/*';
}

if ($width === 0 && $height === 0) {
    header('Location: ' . $IMAGE_URL);
    exit();
}

if ($CDN_DOMAIN === '' || $CDN_API_KEY === '' || $CDN_API_SALT === '') {
    # see https://docs.imgproxy.net/usage/processing
    $imgProxyInternalUrl = $_ENV['IMG_PROXY_INTERNAL_URL'] ?? 'http://img-proxy:8080';
    $webserverInternalUrl = $_ENV['WEBSERVER_INTERNAL_URL'] ?? 'http://webserver:8080';
    $imageUrl = sprintf('%s/unsafe_signature/rs:%s:%s:%s:%s/g:%s/sm:%d/plain/%s/%s', $imgProxyInternalUrl, $resize, $width, $height, $enlarge, $gravity, (int)$stripImageMetadata, $webserverInternalUrl, $imagePath);
    if ($isMailLogo) {
        $imageUrl .= '@png';
    }
} else {
    # see https://support.vshosting.cz/en/CDN/manipulating-images-in-cdn/ and https://support.vshosting.cz/en/CDN/preserving-image-metadata-on-cdn/
    $ttl = 1209600;

    $keyBin = pack("H*", $CDN_API_KEY);

    if (empty($keyBin)) {
        die('Key expected to be hex-encoded string');
    }

    $saltBin = pack("H*", $CDN_API_SALT);

    if (empty($saltBin)) {
        die('Salt expected to be hex-encoded string');
    }

    $extension = $isMailLogo ? 'png' : getExtension($IMAGE_URL);

    $encodedUrl = $IMAGE_URL
        |> base64_encode(...)
        |> (fn($v) => strtr($v, '+/', '-_'))
        |> (fn($v) => rtrim($v, '='));
    $path = "/resize:{$resize}:{$width}:{$height}:{$enlarge}/gravity:{$gravity}/sm:" . (int)$stripImageMetadata . "/{$encodedUrl}.{$extension}";
    $signature = hash_hmac('sha256', $saltBin . "/" . $ttl . "/" . $path, $keyBin, true)
        |> base64_encode(...)
        |> (fn($v) => strtr($v, '+/', '-_'))
        |> (fn($v) => rtrim($v, '='));

    $imageUrl = sprintf("%s/zoh4eiLi/v2/IMG/%d/%s%s", $CDN_DOMAIN, $ttl, $signature, $path);
}

try {
    getImageFromUrl($imageUrl, $acceptHeader, $isMailLogo);
} catch (Throwable $throwable) {
    renderError(
        'HTTP/1.0 502 Bad Gateway',
        sprintf('error thrown when trying to call "%s" with message "%s"', $imageUrl, $throwable->getMessage()),
    );
}

function getImageFromUrl(string $url, string $acceptHeader, bool $requirePng): void
{
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 5,
        CURLOPT_CONNECTTIMEOUT => 2,
        CURLOPT_MAXREDIRS => 5,
        CURLOPT_USERAGENT => 'ImageProxy/1.0',
        CURLOPT_HTTPHEADER => [
            'Accept: ' . $acceptHeader,
        ],
    ]);
    $image = curl_exec($ch);
    $contentType = curl_getinfo($ch, CURLINFO_CONTENT_TYPE);
    $statusCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $errorNumber = curl_errno($ch);
    $errorMessage = curl_error($ch);

    if ($errorNumber !== 0) {
        renderError(
            'HTTP/1.0 502 Bad Gateway',
            sprintf('CURL error thrown when trying to call "%s" with message "%s" (%s)', $url, $errorMessage, $errorNumber),
        );
    }

    if ($statusCode === 404) {
        renderError('HTTP/1.1 404 Not Found');
    }

    if ($statusCode !== 200 || !$image) {
        renderError(
            'HTTP/1.1 404 Not Found',
            sprintf('HTTP error thrown when trying to call "%s". Status code "%s"', $url, $statusCode),
        );
    }

    if ($requirePng) {
        if (!str_starts_with($image, "\x89PNG\r\n\x1a\n")) {
            renderError('HTTP/1.0 502 Bad Gateway', 'Mail logo conversion did not return a PNG.');
        }

        $contentType = 'image/png';
    }

    $etag = '"' . md5($image) . '"';

    header('X-Robots-Tag: noindex, nofollow');

    // Support 304 Not Modified
    if (isset($_SERVER['HTTP_IF_NONE_MATCH']) && $_SERVER['HTTP_IF_NONE_MATCH'] === $etag) {
        header("HTTP/1.1 304 Not Modified");
        exit;
    }

    header('Content-Type: ' . $contentType);
    header('Content-Length: ' . strlen($image));
    header('Content-Disposition: inline');
    header('Cache-Control: public, max-age=604800');
    header("Last-Modified: " . gmdate('D, d M Y H:i:s') . ' GMT');
    header("ETag: $etag");

    echo $image;

    exit;
}

function getExtension(string $url): string
{
    $extension = pathinfo($url, PATHINFO_EXTENSION);

    if ($extension !== 'jpg') {
        return $extension;
    }

    return 'jpeg';
}

function findExactOrClosestLargerOrLargestImageSize(int $requestedImageSize, array $allowedImageSizes): int
{
    if ($requestedImageSize === 0) {
        return 0;
    }

    foreach ($allowedImageSizes as $size) {
        if ($requestedImageSize <= $size) {
            return $size;
        }
    }

    return array_last($allowedImageSizes);
}

function renderError(string $httpHeader, ?string $logMessage = null): void
{
    if ($logMessage !== null) {
        fwrite(fopen('/tmp/log-pipe', 'a'), 'imageResizer: ' . $logMessage . PHP_EOL);
    }

    header($httpHeader);
    echo 'File not found';
    exit;
}

/**
 * inspired by @see Symfony\Component\DependencyInjection\EnvVarProcessor
 */
function isEnvTruthy(mixed $value): bool
{
    return (bool) (
        filter_var($value, \FILTER_VALIDATE_BOOL)
        ?: filter_var($value, \FILTER_VALIDATE_INT)
        ?: filter_var($value, \FILTER_VALIDATE_FLOAT)
    );
}
