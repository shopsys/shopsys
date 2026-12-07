<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

class MediaItem
{
    public function __construct(
        public readonly string $name,
        public readonly string $path,
        public readonly bool $isDirectory,
        public readonly ?int $size,
        public readonly ?int $lastModified,
    ) {
    }
}
