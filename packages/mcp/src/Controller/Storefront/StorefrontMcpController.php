<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Controller\Storefront;

use Mcp\Server\Transport\StreamableHttpTransport;
use Shopsys\McpBundle\Component\Session\McpSessionLock;
use Symfony\AI\McpBundle\Controller\McpController;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;

class StorefrontMcpController
{
    public function __construct(
        protected readonly McpController $mcpController,
        protected readonly McpSessionLock $mcpSessionLock,
    ) {
    }

    /**
     * Requests of one session are processed one by one
     */
    public function handle(Request $request): Response
    {
        $sessionId = $request->headers->get(StreamableHttpTransport::SESSION_HEADER);

        if ($sessionId === null) {
            return $this->mcpController->handle($request);
        }

        return $this->mcpSessionLock->executeLocked($sessionId, fn (): Response => $this->mcpController->handle($request));
    }
}
