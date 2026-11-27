<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Mcp\Capability\Discovery\SchemaValidator;
use Mcp\Schema\Content\TextContent;
use Mcp\Schema\JsonRpc\Error;
use Mcp\Schema\JsonRpc\Request;
use Mcp\Schema\JsonRpc\Response;
use Mcp\Schema\Request\CallToolRequest;
use Mcp\Schema\Result\CallToolResult;
use Mcp\Server\Handler\Request\RequestHandlerInterface;
use Mcp\Server\Session\SessionInterface;
use Override;
use Psr\Log\LoggerInterface;
use Throwable;
use Webmozart\Assert\Assert;

/**
 * Replaces the call handler of the SDK, which passes arguments to the handler by parameter names
 *
 * @implements \Mcp\Server\Handler\Request\RequestHandlerInterface<\Mcp\Schema\Result\CallToolResult>
 */
class StorefrontMcpCallToolHandler implements RequestHandlerInterface
{
    public function __construct(
        protected readonly StorefrontMcpToolProvider $storefrontMcpToolProvider,
        protected readonly LoggerInterface $logger,
        protected readonly SchemaValidator $schemaValidator,
    ) {
    }

    #[Override]
    public function supports(Request $request): bool
    {
        return $request instanceof CallToolRequest;
    }

    /**
     * @return \Mcp\Schema\JsonRpc\Response<\Mcp\Schema\Result\CallToolResult>|\Mcp\Schema\JsonRpc\Error
     */
    #[Override]
    public function handle(Request $request, SessionInterface $session): Response|Error
    {
        Assert::isInstanceOf($request, CallToolRequest::class);

        $storefrontMcpTool = $this->storefrontMcpToolProvider->findTool($request->name);

        if ($storefrontMcpTool === null) {
            return Error::forInvalidParams(sprintf('Unknown tool "%s".', $request->name), $request->getId());
        }

        // agents send null for arguments they do not use, which would override default values of GraphQL variables
        $arguments = array_filter($request->arguments, static fn (mixed $argument): bool => $argument !== null);
        $validationErrors = $this->schemaValidator->validateAgainstJsonSchema($arguments, $storefrontMcpTool->getInputSchema());

        if ($validationErrors !== []) {
            return new Response($request->getId(), CallToolResult::error([
                new TextContent('Invalid arguments: ' . implode('; ', array_map(
                    static fn (array $validationError): string => trim(($validationError['pointer'] ?? '') . ' ' . ($validationError['message'] ?? '')),
                    $validationErrors,
                ))),
            ]));
        }

        try {
            return new Response($request->getId(), $storefrontMcpTool->execute($arguments));
        } catch (Throwable $exception) {
            // the SDK would send the exception message to the agent
            $this->logger->error('Storefront MCP tool failed', ['tool' => $request->name, 'exception' => $exception]);

            return Error::forInternalError('Error while executing tool', $request->getId());
        }
    }

}
