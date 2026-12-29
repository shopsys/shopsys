<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication;

use Override;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\HttpKernel\Event\RequestEvent;
use Symfony\Component\HttpKernel\KernelEvents;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;

/**
 * Applies to every request authenticated as an administrator, including sessions and MCP tokens created before the requirement
 */
class AdministratorTwoFactorAuthenticationRequirementSubscriber implements EventSubscriberInterface
{
    protected const string SETUP_ROUTE = 'admin_two_factor_authentication_setup';

    protected const array ALLOWED_ROUTES = [
        self::SETUP_ROUTE,
        'admin_administrator_enable-two-factor-authentication',
    ];

    public function __construct(
        protected readonly TokenStorageInterface $tokenStorage,
        protected readonly RouterInterface $router,
        protected readonly AdministratorTwoFactorAuthenticationRequirementFacade $administratorTwoFactorAuthenticationRequirementFacade,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            // right after the firewall (8), which authenticates the administrator and handles the logout
            KernelEvents::REQUEST => ['onKernelRequest', 7],
        ];
    }

    public function onKernelRequest(RequestEvent $event): void
    {
        if (!$event->isMainRequest()) {
            return;
        }

        $request = $event->getRequest();
        $administrator = $this->tokenStorage->getToken()?->getUser();

        if (
            !$administrator instanceof Administrator
            || in_array($request->attributes->get('_route'), static::ALLOWED_ROUTES, true)
            || !$this->administratorTwoFactorAuthenticationRequirementFacade->mustSetUpNow($administrator)
        ) {
            return;
        }

        // requests authenticated by an MCP token have no session
        $canBeRedirected = !$request->isXmlHttpRequest() && $request->hasPreviousSession();

        $event->setResponse(
            $canBeRedirected
                ? new RedirectResponse($this->router->generate(static::SETUP_ROUTE))
                : new Response('Two-factor authentication must be set up first.', Response::HTTP_FORBIDDEN),
        );
    }
}
