<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Pricing\Currency\CurrencyFacade;

class StorefrontMcpInstructionsFactory
{
    protected const string INSTRUCTIONS = <<<'TEXT'
Tools work with the account of the customer who connected you and see only what the customer can see in the e-shop.
Tool calls are limited per customer, avoid unnecessary calls. When a tool answers "Too many tool calls", wait the given number of seconds (retryAfterSeconds) before calling tools again.
You cannot create orders or pay. When the customer wants to order, give them the link from get_checkout_link.
TEXT;

    public function __construct(
        protected readonly Domain $domain,
        protected readonly CurrencyFacade $currencyFacade,
    ) {
    }

    public function create(): string
    {
        $currency = $this->currencyFacade->getDomainDefaultCurrencyByDomainId($this->domain->getId());

        return static::INSTRUCTIONS . "\n" . sprintf('All prices and price filters are in %s.', $currency->getCode());
    }
}
