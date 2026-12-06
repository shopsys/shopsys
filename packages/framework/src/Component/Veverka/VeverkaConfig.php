<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Veverka;

class VeverkaConfig
{
    public function __construct(
        protected readonly string $url,
        protected readonly string $apiToken,
    ) {
    }

    public function isEnabled(): bool
    {
        return trim($this->url) !== '' && trim($this->apiToken) !== '';
    }

    public function getUrl(): string
    {
        return $this->url;
    }

    public function getApiToken(): string
    {
        return $this->apiToken;
    }
}
