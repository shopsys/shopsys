<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\DependencyInjection;

use Override;
use Shopsys\FrameworkBundle\Component\Context\FrontendApiContext;
use Symfony\Component\DependencyInjection\Compiler\CompilerPassInterface;
use Symfony\Component\DependencyInjection\ContainerBuilder;

/**
 * Storefront MCP tools execute the Frontend API in the MCP request, so the request needs the Frontend API context
 * to get the customer user roles and their hierarchy
 */
final class StorefrontMcpFrontendApiContextCompilerPass implements CompilerPassInterface
{
    private const string STOREFRONT_MCP_PATH_KEYWORD = 'customer-mcp';

    #[Override]
    public function process(ContainerBuilder $container): void
    {
        $definition = $container->getDefinition(FrontendApiContext::class);
        $definition->setArgument('$pathKeywords', [
            ...$definition->getArgument('$pathKeywords'),
            self::STOREFRONT_MCP_PATH_KEYWORD,
        ]);
    }
}
