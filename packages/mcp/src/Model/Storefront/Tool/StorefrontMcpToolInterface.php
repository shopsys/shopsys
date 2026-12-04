<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Mcp\Schema\Result\CallToolResult;

interface StorefrontMcpToolInterface
{
    public function getName(): string;

    public function getDescription(): string;

    /**
     * @return array<string, mixed>
     */
    public function getInputSchema(): array;

    public function isReadOnly(): bool;

    /**
     * @param array<string, mixed> $arguments
     */
    public function execute(array $arguments): CallToolResult;
}
