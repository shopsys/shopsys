<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Media;

use Shopsys\FrameworkBundle\Component\Cdn\CdnFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;

class MediaUrlProvider
{
    protected const int THUMBNAIL_WIDTH = 256;

    protected const array THUMBNAIL_EXTENSIONS = ['gif', 'jpeg', 'jpg', 'png', 'webp'];

    public function __construct(
        protected readonly string $webDirectory,
        protected readonly CdnFacade $cdnFacade,
        protected readonly Domain $domain,
    ) {
    }

    public function getUrl(string $path): string
    {
        $baseUrl = $this->cdnFacade->resolveDomainUrlForAssets($this->domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID));
        $encodedPath = implode('/', array_map(rawurlencode(...), explode('/', $path)));

        return $baseUrl . '/' . trim($this->webDirectory, '/') . '/' . $encodedPath;
    }

    public function getThumbnailUrl(string $path): ?string
    {
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        if (!in_array($extension, static::THUMBNAIL_EXTENSIONS, true)) {
            return null;
        }

        return $this->getUrl($path) . '?width=' . static::THUMBNAIL_WIDTH;
    }
}
