<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Controller\Admin;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Security\Attribute\SuperAdminOnly;
use Shopsys\FrameworkBundle\Controller\Admin\AdminBaseController;
use Shopsys\McpBundle\Component\Routing\McpRouteName;
use Shopsys\McpBundle\Form\Admin\Mcp\StorefrontMcpSettingFormType;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[SuperAdminOnly]
class StorefrontMcpSettingController extends AdminBaseController
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
    ) {
    }

    #[Route(path: '/superadmin/storefront-mcp/', name: McpRouteName::ADMIN_STOREFRONT_MCP_SETTING)]
    public function settingAction(Request $request): Response
    {
        $enabledIndexedByDomainId = [];

        foreach ($this->domain->getAllIds() as $domainId) {
            $enabledIndexedByDomainId[$domainId] = $this->storefrontMcpSettingFacade->isEnabled($domainId);
        }

        $form = $this->createForm(StorefrontMcpSettingFormType::class, [
            StorefrontMcpSettingFormType::FIELD_ENABLED => $enabledIndexedByDomainId,
        ]);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            foreach ($form->getData()[StorefrontMcpSettingFormType::FIELD_ENABLED] as $domainId => $enabled) {
                $this->storefrontMcpSettingFacade->setEnabled($enabled, $domainId);
            }

            $this->addSuccessFlash(t('Settings modified.'));

            return $this->redirectToRoute(McpRouteName::ADMIN_STOREFRONT_MCP_SETTING);
        }

        return $this->render('@ShopsysMcp/content/storefrontMcp/setting.html.twig', [
            'form' => $form->createView(),
        ]);
    }
}
