<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Controller\Admin;

use Shopsys\FrameworkBundle\Component\Security\Attribute\RequireRole;
use Shopsys\FrameworkBundle\Component\Security\Attribute\SuperAdminOnly;
use Shopsys\FrameworkBundle\Component\Security\Role\SystemRole;
use Shopsys\FrameworkBundle\Form\Admin\Superadmin\AdministratorTwoFactorAuthenticationRequirementFormType;
use Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication\AdministratorTwoFactorAuthenticationRequirementFacade;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

class AdministratorTwoFactorAuthenticationRequirementController extends AdminBaseController
{
    public function __construct(
        protected readonly AdministratorTwoFactorAuthenticationRequirementFacade $administratorTwoFactorAuthenticationRequirementFacade,
    ) {
    }

    #[Route(path: '/superadmin/two-factor-authentication/', name: 'admin_superadmin_two_factor_authentication')]
    #[SuperAdminOnly]
    public function settingAction(Request $request): Response
    {
        $form = $this->createForm(AdministratorTwoFactorAuthenticationRequirementFormType::class, [
            'requiredFrom' => $this->administratorTwoFactorAuthenticationRequirementFacade->getRequiredFrom(),
        ]);
        $form->handleRequest($request);

        if ($form->isSubmitted() && $form->isValid()) {
            $this->administratorTwoFactorAuthenticationRequirementFacade->setRequiredFrom($form->getData()['requiredFrom']);
            $this->addSuccessFlash(t('Two-factor authentication settings modified'));

            return $this->redirectToRoute('admin_superadmin_two_factor_authentication');
        }

        return $this->render('@ShopsysAdministration/content/superadmin/twoFactorAuthentication.html.twig', [
            'form' => $form->createView(),
        ]);
    }

    #[Route(path: '/two-factor-authentication-setup/', name: 'admin_two_factor_authentication_setup')]
    #[RequireRole(SystemRole::ADMIN)]
    public function setupAction(): Response
    {
        return $this->render('@ShopsysAdministration/content/login/twoFactorAuthenticationSetup.html.twig', [
            'administrator' => $this->getCurrentAdministrator(),
        ]);
    }
}
