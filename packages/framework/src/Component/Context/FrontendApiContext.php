<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Component\Context;

use Override;
use Symfony\Component\HttpFoundation\RequestStack;

final class FrontendApiContext extends AbstractContext
{
    /**
     * @param string[] $pathKeywords first path segments (after an optional domain postfix) of endpoints that execute the Frontend API
     */
    public function __construct(
        private readonly RequestStack $requestStack,
        private readonly ResolveContextHelper $resolveContextHelper,
        private readonly array $pathKeywords,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getDescription(): string
    {
        return 'Matches requests to Frontend API endpoints (GraphQL and other endpoints executing it, e.g. storefront MCP)';
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function matches(): bool
    {
        $request = $this->requestStack->getMainRequest();

        if ($request === null) {
            return false;
        }

        foreach ($this->pathKeywords as $pathKeyword) {
            if ($this->resolveContextHelper->requestPathMatchesPattern($pathKeyword, $request->getPathInfo())) {
                return true;
            }
        }

        return false;
    }
}
