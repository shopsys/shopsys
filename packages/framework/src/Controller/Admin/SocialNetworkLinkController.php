<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Controller\Admin;

use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\HttpFoundation\HttpMethod;
use Shopsys\FrameworkBundle\Component\Redis\CleanStorefrontCacheFacade;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanEdit;
use Shopsys\FrameworkBundle\Component\Security\Attribute\CanView;
use Shopsys\FrameworkBundle\Component\Security\Attribute\ForRole;
use Shopsys\FrameworkBundle\Component\Security\Role\AdminRoleConstant;
use Shopsys\FrameworkBundle\Form\Admin\SocialNetworkLink\SocialNetworkLinksFormType;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkDataFactory;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[ForRole(AdminRoleConstant::ROLE_SOCIAL_NETWORK_LINK)]
class SocialNetworkLinkController extends AdminBaseController
{
    public function __construct(
        protected readonly SocialNetworkLinkFacade $socialNetworkLinkFacade,
        protected readonly SocialNetworkLinkDataFactory $socialNetworkLinkDataFactory,
        protected readonly AdminDomainTabsFacade $adminDomainTabsFacade,
        protected readonly CleanStorefrontCacheFacade $cleanStorefrontCacheFacade,
    ) {
    }

    #[Route(path: '/social-network-link/settings/', name: 'admin_socialnetworklink_settings')]
    #[CanEdit(methods: [HttpMethod::POST])]
    #[CanView(methods: [HttpMethod::GET])]
    public function settingsAction(Request $request): Response
    {
        $domainId = $this->adminDomainTabsFacade->getSelectedDomainId();

        $socialNetworkLinksFormData = [
            'socialNetworkLinks' => array_map(
                $this->socialNetworkLinkDataFactory->createFromSocialNetworkLink(...),
                $this->socialNetworkLinkFacade->getAllByDomainId($domainId),
            ),
        ];

        $form = $this->createForm(SocialNetworkLinksFormType::class, $socialNetworkLinksFormData);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $this->socialNetworkLinkFacade->saveForDomain($form->getData()['socialNetworkLinks'], $domainId);

            $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::SETTINGS_QUERY_KEY_PART);

            $this->addSuccessFlash(t('Social networks modified.'));

            return $this->redirectToRoute('admin_socialnetworklink_settings');
        }

        if ($form->isSubmitted() && !$form->isValid()) {
            $this->addErrorFlashTwig(t('Please check the correctness of all data filled.'));
        }

        return $this->render('@ShopsysAdministration/content/socialNetworkLink/settings.html.twig', [
            'form' => $form->createView(),
        ]);
    }
}
