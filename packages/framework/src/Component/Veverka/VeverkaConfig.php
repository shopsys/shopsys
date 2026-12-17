<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

/**
 * The write and read tokens of the stage cannot replace each other, the write token only sends data and the read token only reads them
 */
class VeverkaConfig
{
    public function __construct(
        protected readonly string $url,
        protected readonly string $apiWriteToken,
        protected readonly string $apiReadToken,
    ) {
    }

    public function isWritingEnabled(): bool
    {
        return $this->getUrl() !== '' && trim($this->apiWriteToken) !== '';
    }

    public function isReadingEnabled(): bool
    {
        return $this->getUrl() !== '' && trim($this->apiReadToken) !== '';
    }

    /**
     * @return string the URL without a trailing slash, so that the paths of the API can be appended to it
     */
    public function getUrl(): string
    {
        return rtrim(trim($this->url), '/');
    }

    public function getApiWriteToken(): string
    {
        return $this->apiWriteToken;
    }

    public function getApiReadToken(): string
    {
        return $this->apiReadToken;
    }
}
