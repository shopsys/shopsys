<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\EventSubscriber;

use Override;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Model\AdminNavigation\ConfigureMenuEvent;
use Shopsys\McpBundle\Component\Availability\McpAvailabilityChecker;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\Security\Core\Authorization\AuthorizationCheckerInterface;

class AdminMenuSubscriber implements EventSubscriberInterface
{
    public function __construct(
        protected readonly AuthorizationCheckerInterface $authorizationChecker,
        protected readonly McpAvailabilityChecker $mcpAvailabilityChecker,
    ) {
    }

    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            ConfigureMenuEvent::SIDE_MENU_ROOT => 'onConfigureMenu',
            ConfigureMenuEvent::SIDE_MENU_INTEGRATIONS => 'onConfigureIntegrationsMenu',
        ];
    }

    public function onConfigureMenu(ConfigureMenuEvent $event): void
    {
        if (!$this->mcpAvailabilityChecker->isAvailable() || !$this->authorizationChecker->isGranted(SystemRole::SUPER_ADMIN)) {
            return;
        }

        $event->getMenu()->addChild('mcp_change_requests', [
            'route' => McpRouteName::ADMIN_MCP_CHANGE_REQUEST_LIST,
            'label' => t('MCP change requests'),
            'display' => false,
        ]);

        $mcpServerMenu = $event->getMenu()->addChild('mcp_server', [
            'route' => McpRouteName::ADMIN_MCP_TOKEN,
            'label' => t('My MCP server'),
            'display' => false,
        ]);
        // This page only works when the OAuth client sends the required query parameters.
        // Do not generate a menu URI for it; use extras only so breadcrumbs and current-item matching still work.
        $mcpServerAuthorizeMenu = $mcpServerMenu->addChild('mcp_server_authorize', [
            'label' => t('Authorize MCP client'),
            'display' => false,
        ]);
        $mcpServerAuthorizeMenu->setExtra('routes', [McpRouteName::ADMIN_MCP_OAUTH_AUTHORIZE]);
    }

    public function onConfigureIntegrationsMenu(ConfigureMenuEvent $event): void
    {
        if (!$this->authorizationChecker->isGranted(SystemRole::SUPER_ADMIN)) {
            return;
        }

        $customerMcpMenu = $event->getMenu()->addChild('storefront_mcp_setting', [
            'route' => McpRouteName::ADMIN_STOREFRONT_MCP_SETTING,
            'label' => t('MCP for customers'),
        ]);

        $customerMcpMenu->setExtra('superadmin', true);
    }
}
