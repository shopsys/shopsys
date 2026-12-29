<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication;

use DateTimeImmutable;
use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\Setting\Setting;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;

class AdministratorTwoFactorAuthenticationRequirementFacade
{
    public function __construct(
        protected readonly Setting $setting,
        protected readonly ClockInterface $clock,
    ) {
    }

    /**
     * @return \DateTimeImmutable|null null when two-factor authentication is optional
     */
    public function getRequiredFrom(): ?DateTimeImmutable
    {
        $requiredFrom = $this->setting->get(Setting::ADMINISTRATOR_TWO_FACTOR_AUTHENTICATION_REQUIRED_FROM);

        return $requiredFrom instanceof DateTimeImmutable ? $requiredFrom : null;
    }

    public function setRequiredFrom(?DateTimeImmutable $requiredFrom): void
    {
        $this->setting->set(Setting::ADMINISTRATOR_TWO_FACTOR_AUTHENTICATION_REQUIRED_FROM, $requiredFrom);
    }

    public function mustSetUpNow(Administrator $administrator): bool
    {
        $requiredFrom = $this->getRequiredFrom();

        return $requiredFrom !== null
            && $requiredFrom <= $this->clock->now()
            && !$administrator->isEnabledTwoFactorAuth();
    }

    public function mustSetUpLater(Administrator $administrator): bool
    {
        $requiredFrom = $this->getRequiredFrom();

        return $requiredFrom !== null
            && $requiredFrom > $this->clock->now()
            && !$administrator->isEnabledTwoFactorAuth();
    }
}
