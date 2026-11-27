<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use Webmozart\Assert\Assert;

/**
 * Agents cannot sign the customer in the browser, so they hand over a login link that redirects to the page afterwards
 * (the storefront redirects an already logged-in customer immediately)
 */
class StorefrontLoginLinkFactory
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly DomainRouterFactory $domainRouterFactory,
    ) {
    }

    /**
     * @param array<string, string> $query
     */
    public function createRedirectingToRoute(string $routeName, array $query = []): string
    {
        $router = $this->domainRouterFactory->getRouter($this->domain->getId());
        $route = $router->getRouteCollection()->get($routeName);
        Assert::notNull($route, sprintf('The storefront route "%s" does not exist.', $routeName));

        // the storefront prepends the path of the domain to the redirect target itself
        $redirectTarget = ltrim($route->getPath(), '/');

        if ($query !== []) {
            $redirectTarget .= '?' . http_build_query($query);
        }

        return $router->generate('front_login', ['r' => $redirectTarget], UrlGeneratorInterface::ABSOLUTE_URL);
    }
}
