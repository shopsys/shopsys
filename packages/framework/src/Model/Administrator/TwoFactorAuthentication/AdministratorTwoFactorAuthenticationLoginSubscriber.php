<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication;

use Override;
use Scheb\TwoFactorBundle\Security\Authentication\Exception\InvalidTwoFactorCodeException;
use Scheb\TwoFactorBundle\Security\Http\Authenticator\Passport\Credentials\TwoFactorCodeCredentials;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Symfony\Component\EventDispatcher\EventSubscriberInterface;
use Symfony\Component\Security\Http\Event\CheckPassportEvent;

class AdministratorTwoFactorAuthenticationLoginSubscriber implements EventSubscriberInterface
{
    protected const string PASSPORT_ATTRIBUTE_CODE = 'administrator_two_factor_authentication_code';

    public function __construct(
        protected readonly AdministratorTwoFactorAuthenticationAttemptFacade $administratorTwoFactorAuthenticationAttemptFacade,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public static function getSubscribedEvents(): array
    {
        return [
            CheckPassportEvent::class => [
                // after the CSRF token is checked (512), so that another website cannot use up the attempts
                ['registerAttempt', 128],
                // after the code is verified by CheckTwoFactorCodeListener (0), which throws an exception when the code is not valid
                ['acceptValidCode', -128],
            ],
        ];
    }

    public function registerAttempt(CheckPassportEvent $event): void
    {
        $credentials = $this->findCredentials($event);
        $administrator = $credentials?->getTwoFactorToken()->getUser();

        if (!$administrator instanceof Administrator) {
            return;
        }

        $this->administratorTwoFactorAuthenticationAttemptFacade->registerAttempt($administrator);

        // the credentials forget the code as soon as it is verified
        $event->getPassport()->setAttribute(static::PASSPORT_ATTRIBUTE_CODE, $credentials->getCode());
    }

    public function acceptValidCode(CheckPassportEvent $event): void
    {
        $credentials = $this->findCredentials($event);
        $administrator = $credentials?->getTwoFactorToken()->getUser();

        if (!$administrator instanceof Administrator || !$credentials->isResolved()) {
            return;
        }

        $code = $event->getPassport()->getAttribute(static::PASSPORT_ATTRIBUTE_CODE);

        if (!$this->administratorTwoFactorAuthenticationAttemptFacade->acceptValidCode($administrator, $code)) {
            throw new InvalidTwoFactorCodeException(InvalidTwoFactorCodeException::MESSAGE);
        }
    }

    protected function findCredentials(CheckPassportEvent $event): ?TwoFactorCodeCredentials
    {
        $credentials = $event->getPassport()->getBadge(TwoFactorCodeCredentials::class);

        return $credentials instanceof TwoFactorCodeCredentials ? $credentials : null;
    }
}
