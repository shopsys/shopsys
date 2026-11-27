<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrontendApiBundle\Model\Resolver\AbstractQuery;

class StorefrontMcpEnabledQuery extends AbstractQuery
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
    ) {
    }

    public function storefrontMcpEnabledQuery(): bool
    {
        return $this->storefrontMcpSettingFacade->isEnabled($this->domain->getId());
    }
}
