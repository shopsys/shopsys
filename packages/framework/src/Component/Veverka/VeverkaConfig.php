<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

class VeverkaConfig
{
    public function __construct(
        protected readonly string $url,
        protected readonly string $apiWriteToken,
    ) {
    }

    public function isWritingEnabled(): bool
    {
        return trim($this->url) !== '' && trim($this->apiWriteToken) !== '';
    }

    public function getUrl(): string
    {
        return $this->url;
    }

    public function getApiWriteToken(): string
    {
        return $this->apiWriteToken;
    }
}
