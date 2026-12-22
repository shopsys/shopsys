<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Mail\Setting;

use Shopsys\FrameworkBundle\Component\Setting\Setting;

class MailSettingFacade
{
    public function __construct(
        protected readonly Setting $setting,
    ) {
    }

    public function getMainAdminMail(int $domainId): string
    {
        return $this->setting->getForDomain(MailSetting::MAIN_ADMIN_MAIL, $domainId);
    }

    public function getMainAdminMailName(int $domainId): string
    {
        return $this->setting->getForDomain(MailSetting::MAIN_ADMIN_MAIL_NAME, $domainId);
    }

    public function getMailWhitelist(int $domainId): ?string
    {
        return $this->setting->getForDomain(MailSetting::MAIL_WHITELIST, $domainId);
    }

    public function isWhitelistEnabled(int $domainId): bool
    {
        return (bool)$this->setting->getForDomain(MailSetting::MAIL_WHITELIST_ENABLED, $domainId);
    }

    public function setMainAdminMail(string $mainAdminMail, int $domainId): void
    {
        $this->setting->setForDomain(MailSetting::MAIN_ADMIN_MAIL, $mainAdminMail, $domainId);
    }

    public function setMainAdminMailName(string $mainAdminMailName, int $domainId): void
    {
        $this->setting->setForDomain(MailSetting::MAIN_ADMIN_MAIL_NAME, $mainAdminMailName, $domainId);
    }

    public function setMailWhitelist(?string $value, int $domainId): void
    {
        $this->setting->setForDomain(MailSetting::MAIL_WHITELIST, $value, $domainId);
    }

    public function setWhitelistEnabled(bool $enabled, int $domainId): void
    {
        $this->setting->setForDomain(MailSetting::MAIL_WHITELIST_ENABLED, $enabled, $domainId);
    }

    public function getFooterText(int $domainId): ?string
    {
        return $this->setting->getForDomain(MailSetting::MAIL_FOOTER_TEXT, $domainId);
    }

    /**
     * @throws \Shopsys\FrameworkBundle\Component\Setting\Exception\SettingValueNotFoundException
     */
    public function setFooterText(?string $value, int $domainId): void
    {
        $this->setting->setForDomain(MailSetting::MAIL_FOOTER_TEXT, $value, $domainId);
    }
}
