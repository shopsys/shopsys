<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\EventSubscriber;

use Override;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;

class StorefrontMcpAvailabilitySubscriber implements EventSubscriberInterface
{
    public const string DISABLED_RESPONSE_MESSAGE = 'MCP server is not enabled on this domain.';
    public const string DISABLED_RESPONSE_CODE = 'mcp-not-enabled';

    public function __construct(
        protected readonly Domain $domain,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
    ) {
    }

    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            // after RouterListener (32) so _route is available, before the firewall (8) so a disabled domain never reaches authentication
            KernelEvents::REQUEST => ['onKernelRequest', 24],
        ];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (
            !$event->isMainRequest()
            || !in_array($event->getRequest()->attributes->get('_route'), [
                McpRouteName::STOREFRONT_MCP_ENDPOINT,
                McpRouteName::STOREFRONT_MCP_OAUTH_REGISTER,
                McpRouteName::STOREFRONT_MCP_OAUTH_TOKEN,
            ], true)
            || $this->storefrontMcpSettingFacade->isEnabled($this->domain->getId())
        ) {
            return;
        }

        $event->setResponse(new JsonResponse([
            'error' => [
                'code' => self::DISABLED_RESPONSE_CODE,
                'message' => self::DISABLED_RESPONSE_MESSAGE,
            ],
        ], Response::HTTP_NOT_FOUND));
    }
}
