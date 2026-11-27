<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Mcp\Schema\Content\TextContent;
use Mcp\Schema\Result\CallToolResult;
use Override;
use Webmozart\Assert\Assert;

abstract class AbstractGraphqlStorefrontMcpTool implements StorefrontMcpToolInterface
{
    public function __construct(
        protected readonly StorefrontMcpGraphqlExecutor $storefrontMcpGraphqlExecutor,
        protected readonly StorefrontMcpToolInputSchemaFactory $storefrontMcpToolInputSchemaFactory,
    ) {
    }

    /**
     * Variables of the operation in the file are the arguments of the tool, except the fixed ones
     */
    abstract protected function getGraphqlDocumentPath(): string;

    public function getGraphqlDocument(): string
    {
        $graphqlDocument = file_get_contents($this->getGraphqlDocumentPath());
        Assert::string($graphqlDocument, sprintf('The GraphQL document "%s" of the MCP tool cannot be read.', $this->getGraphqlDocumentPath()));

        return $graphqlDocument;
    }

    #[Override]
    public function getInputSchema(): array
    {
        return $this->storefrontMcpToolInputSchemaFactory->createFromGraphqlDocument(
            $this->storefrontMcpGraphqlExecutor->getSchema(),
            $this->getGraphqlDocument(),
            array_keys($this->getFixedVariables()),
            $this->getVariableDescriptions(),
        );
    }

    #[Override]
    public function execute(array $arguments): CallToolResult
    {
        $result = $this->storefrontMcpGraphqlExecutor->execute(
            $this->getGraphqlDocument(),
            [...$arguments, ...$this->getFixedVariables()],
        );

        if (array_key_exists('errors', $result)) {
            return CallToolResult::error([new TextContent(implode("\n", array_column($result['errors'], 'message')))]);
        }

        $warningMessages = array_column($result['extensions']['warnings'] ?? [], 'message');

        // access denied to a non-null field is only a warning, but it leaves no data at all
        if (($result['data'] ?? null) === null) {
            return CallToolResult::error([new TextContent($warningMessages === [] ? 'The tool returned no data.' : implode("\n", $warningMessages))]);
        }

        $content = $this->transformData($result['data']);

        if ($warningMessages !== []) {
            $content['warnings'] = $warningMessages;
        }

        return CallToolResult::success([new TextContent(json_encode($content, JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE))]);
    }

    /**
     * Values of variables the agent cannot set, they are left out of the input schema
     *
     * @return array<string, mixed>
     */
    protected function getFixedVariables(): array
    {
        return [];
    }

    /**
     * Descriptions for variables whose argument or input field in the schema has no description or a description not suitable for an agent
     *
     * @return array<string, string>
     */
    protected function getVariableDescriptions(): array
    {
        return [];
    }

    /**
     * @param array<string, mixed> $data
     * @return array<string, mixed>
     */
    protected function transformData(array $data): array
    {
        return $data;
    }
}
