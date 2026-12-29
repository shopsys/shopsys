<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Mcp\Capability\Registry\Loader\LoaderInterface;
use Mcp\Capability\RegistryInterface;
use Mcp\Schema\Tool;
use Mcp\Schema\ToolAnnotations;
use Override;

class StorefrontMcpToolLoader implements LoaderInterface
{
    public function __construct(
        protected readonly StorefrontMcpToolProvider $storefrontMcpToolProvider,
    ) {
    }

    #[Override]
    public function load(RegistryInterface $registry): void
    {
        foreach ($this->storefrontMcpToolProvider->getTools() as $storefrontMcpTool) {
            $tool = new Tool(
                $storefrontMcpTool->getName(),
                null,
                $storefrontMcpTool->getInputSchema(),
                $storefrontMcpTool->getDescription(),
                new ToolAnnotations(readOnlyHint: $storefrontMcpTool->isReadOnly()),
            );

            // tools are called by StorefrontMcpCallToolHandler, the handler of the registry is never used
            $registry->registerTool($tool, $storefrontMcpTool->execute(...));
        }
    }
}
