<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Image\Processing;

use enshrined\svgSanitize\Sanitizer;
use League\Flysystem\FilesystemException;
use League\Flysystem\FilesystemOperator;
use Shopsys\FrameworkBundle\Component\Image\Exception\ImageNotFoundException;
use Shopsys\FrameworkBundle\Component\Image\Processing\Exception\FileIsNotSupportedImageException;

class ImageProcessor
{
    public const string EXTENSION_JPEG = 'jpeg';
    public const string EXTENSION_JPG = 'jpg';
    public const string EXTENSION_PNG = 'png';
    public const string EXTENSION_GIF = 'gif';
    public const string EXTENSION_SVG = 'svg';
    public const array SUPPORTED_EXTENSIONS = [self::EXTENSION_JPG, self::EXTENSION_JPEG, self::EXTENSION_GIF, self::EXTENSION_PNG];

    /**
     * @var string[]
     */
    protected array $supportedImageExtensions;

    public function __construct(
        protected readonly FilesystemOperator $filesystem,
    ) {
        $this->supportedImageExtensions = [
            self::EXTENSION_JPEG,
            self::EXTENSION_JPG,
            self::EXTENSION_GIF,
            self::EXTENSION_PNG,
            self::EXTENSION_SVG,
        ];
    }

    protected function getExtensionThrowExceptionIfNotSupported(string $filepath): string
    {
        $extension = strtolower(pathinfo($filepath, PATHINFO_EXTENSION));

        if (!in_array($extension, $this->supportedImageExtensions, true)) {
            throw new FileIsNotSupportedImageException($filepath);
        }

        return $extension;
    }

    public function getEncodedImageUri(string $filepath): string
    {
        $extension = $this->getExtensionThrowExceptionIfNotSupported($filepath);

        try {
            $mimeType = $this->filesystem->mimeType($filepath);
        } catch (FilesystemException) {
            $mimeType = 'image/png';
        }

        $mediaType = strtolower(trim(explode(';', $mimeType, 2)[0]));

        if ($mediaType === 'image/svg+xml' && $extension !== self::EXTENSION_SVG) {
            throw new FileIsNotSupportedImageException($filepath);
        }

        return sprintf(
            'data:%s;base64,%s',
            $mimeType,
            base64_encode($this->readImage($filepath, $extension)),
        );
    }

    public function convertToShopFormatAndGetNewFilename(string $filepath): string
    {
        $filename = pathinfo($filepath, PATHINFO_FILENAME);
        $extension = $this->getExtensionThrowExceptionIfNotSupported($filepath);
        $newFilepath = pathinfo($filepath, PATHINFO_DIRNAME) . '/' . $filename . '.';

        $newFilepath .= $extension;

        try {
            $file = $this->readImage($filepath, $extension);
            $this->filesystem->delete($filepath);
            $this->filesystem->write($newFilepath, $file);

            return $filename . '.' . $extension;
        } catch (FilesystemException) {
            throw new ImageNotFoundException('File ' . $filepath . ' not found.');
        }
    }

    protected function readImage(string $filepath, string $extension): string
    {
        $contents = $this->getValidatedImageContent($this->filesystem->read($filepath), $extension);

        if ($contents === null) {
            throw new FileIsNotSupportedImageException($filepath);
        }

        return $contents;
    }

    public function getValidatedImageContent(string $contents, string $extension): ?string
    {
        $extension = strtolower($extension);

        if ($extension !== self::EXTENSION_SVG) {
            $size = @getimagesizefromstring($contents);

            $expectedType = match ($extension) {
                self::EXTENSION_JPG, self::EXTENSION_JPEG => IMAGETYPE_JPEG,
                self::EXTENSION_PNG => IMAGETYPE_PNG,
                self::EXTENSION_GIF => IMAGETYPE_GIF,
                default => null,
            };

            return $size !== false && $size[0] > 0 && $size[1] > 0 && $size[2] === $expectedType ? $contents : null;
        }

        $sanitizer = new Sanitizer();
        $sanitizer->removeRemoteReferences(true);
        $sanitizer->removeXMLTag(true);
        $clean = $sanitizer->sanitize($contents);

        return is_string($clean) && $clean !== '' && $sanitizer->getXmlIssues() === [] ? $clean : null;
    }
}
