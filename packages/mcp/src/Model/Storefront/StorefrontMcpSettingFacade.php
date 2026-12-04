<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront;

use Shopsys\FrameworkBundle\Component\Setting\Setting;

class StorefrontMcpSettingFacade
{
    public const string STOREFRONT_MCP_ENABLED = 'storefrontMcpEnabled';

    public function __construct(
        protected readonly Setting $setting,
    ) {
    }

    public function isEnabled(int $domainId): bool
    {
        return (bool)$this->setting->getForDomain(self::STOREFRONT_MCP_ENABLED, $domainId);
    }

    public function setEnabled(bool $enabled, int $domainId): void
    {
        $this->setting->setForDomain(self::STOREFRONT_MCP_ENABLED, $enabled, $domainId);
    }
}
