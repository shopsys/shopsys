<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

use Shopsys\FrameworkBundle\Component\Bytes\BytesHelper;
use Symfony\Component\Mime\MimeTypes;

class MediaConfig
{
    /**
     * @param string[] $allowedMimeTypes
     */
    public function __construct(
        protected readonly array $allowedMimeTypes,
        protected readonly string $maxUploadSize,
        protected readonly BytesHelper $bytesHelper,
    ) {
    }

    /**
     * @return string[]
     */
    public function getAllowedMimeTypes(): array
    {
        return $this->allowedMimeTypes;
    }

    /**
     * @return string[]
     */
    public function getAllowedExtensions(): array
    {
        $extensions = [];

        foreach ($this->allowedMimeTypes as $mimeType) {
            foreach (MimeTypes::getDefault()->getExtensions($mimeType) as $extension) {
                $extensions[] = strtolower($extension);
            }
        }

        return array_values(array_unique($extensions));
    }

    public function getMaxUploadSizeInBytes(): int
    {
        return $this->bytesHelper->convertPhpStringByteDefinitionToBytes($this->maxUploadSize);
    }
}
