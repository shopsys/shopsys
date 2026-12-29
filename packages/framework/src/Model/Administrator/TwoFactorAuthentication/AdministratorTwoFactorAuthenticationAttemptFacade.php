<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication;

use Doctrine\DBAL\LockMode;
use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Shopsys\FrameworkBundle\Model\Administrator\Exception\TooManyTwoFactorAuthenticationAttemptsException;

/**
 * The administrator is locked in the database, so that codes sent by concurrent requests are all counted and only one of them is accepted
 */
class AdministratorTwoFactorAuthenticationAttemptFacade
{
    public function __construct(
        protected readonly EntityManagerInterface $em,
    ) {
    }

    /**
     * Counts the attempt before the code is verified, throws TooManyTwoFactorAuthenticationAttemptsException when the code must not be verified at all
     */
    public function registerAttempt(Administrator $administrator): void
    {
        $isAllowed = $this->em->wrapInTransaction(function () use ($administrator): bool {
            $this->em->refresh($administrator, LockMode::PESSIMISTIC_WRITE);

            return $administrator->registerTwoFactorAuthenticationAttempt();
        });

        if (!$isAllowed) {
            throw new TooManyTwoFactorAuthenticationAttemptsException();
        }
    }

    /**
     * @return bool false when the valid code has already been used
     */
    public function acceptValidCode(Administrator $administrator, string $code): bool
    {
        return $this->em->wrapInTransaction(function () use ($administrator, $code): bool {
            $this->em->refresh($administrator, LockMode::PESSIMISTIC_WRITE);

            return $administrator->acceptTwoFactorAuthenticationCode(preg_replace('/\s+/', '', $code));
        });
    }
}
