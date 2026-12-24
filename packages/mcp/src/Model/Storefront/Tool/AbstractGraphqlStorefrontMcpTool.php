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
        $argumentsError = $this->findArgumentsError($arguments);

        if ($argumentsError !== null) {
            return CallToolResult::error([new TextContent($argumentsError)]);
        }

        $result = $this->storefrontMcpGraphqlExecutor->execute(
            $this->getGraphqlDocument(),
            [...$arguments, ...$this->getFixedVariables()],
        );

        if (array_key_exists('errors', $result)) {
            return $this->createGraphqlErrorResult($result['errors']);
        }

        $warningMessages = array_map($this->getErrorMessage(...), $result['extensions']['warnings'] ?? []);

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
     * @param array<int, array<string, mixed>> $errors
     */
    protected function createGraphqlErrorResult(array $errors): CallToolResult
    {
        $messages = [];

        foreach ($errors as $error) {
            $violationsByField = $error['extensions']['validation'] ?? null;

            // the message of a validation error is only "validation", the reasons are in the violations of the fields
            if (!is_array($violationsByField)) {
                $messages[] = $this->getErrorMessage($error);

                continue;
            }

            foreach ($violationsByField as $field => $violations) {
                foreach ($violations as $violation) {
                    $messages[] = sprintf('%s: %s', $field, $violation['message']);
                }
            }
        }

        return CallToolResult::error([new TextContent(implode("\n", $messages))]);
    }

    /**
     * @param array<string, mixed> $error
     */
    protected function getErrorMessage(array $error): string
    {
        $explanation = $this->getUserCodeExplanations()[$error['extensions']['userCode'] ?? ''] ?? null;

        return $explanation === null ? $error['message'] : sprintf('%s %s', $error['message'], $explanation);
    }

    /**
     * Sentences appended to the messages of errors and warnings with the user code, they tell the agent what the error means for the customer
     *
     * @return array<string, string>
     */
    protected function getUserCodeExplanations(): array
    {
        return [
            'access-denied' => 'The account of the customer does not have this right in the e-shop.',
        ];
    }

    /**
     * Checks of arguments the GraphQL schema cannot express, the message tells the agent how to fix the arguments
     *
     * @param array<string, mixed> $arguments
     */
    protected function findArgumentsError(array $arguments): ?string
    {
        return null;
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
     * @return array<string, string>
     */
    protected function getPaginationVariableDescriptions(): array
    {
        return [
            'first' => 'Number of returned items',
            'after' => 'Value of pageInfo.endCursor of the previous page to get the next page',
        ];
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
