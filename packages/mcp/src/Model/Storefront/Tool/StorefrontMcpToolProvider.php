<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

class StorefrontMcpToolProvider
{
    /**
     * @param iterable<\Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInterface> $storefrontMcpTools
     */
    public function __construct(
        protected readonly iterable $storefrontMcpTools,
    ) {
    }

    /**
     * @return iterable<\Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInterface>
     */
    public function getTools(): iterable
    {
        return $this->storefrontMcpTools;
    }

    public function findTool(string $name): ?StorefrontMcpToolInterface
    {
        foreach ($this->storefrontMcpTools as $storefrontMcpTool) {
            if ($storefrontMcpTool->getName() === $name) {
                return $storefrontMcpTool;
            }
        }

        return null;
    }
}
