<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Twig;

use DateTimeImmutable;
use Override;
use Psr\Clock\ClockInterface;
use Shopsys\FrameworkBundle\Component\Domain\AdminDomainTabsFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Html\EscapedMessageInterpolator;
use Shopsys\FrameworkBundle\Component\Localization\DisplayTimeZoneProviderInterface;
use Shopsys\FrameworkBundle\Component\Setting\Setting;
use Shopsys\FrameworkBundle\Model\Administrator\Administrator;
use Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication\AdministratorTwoFactorAuthenticationRequirementFacade;
use Shopsys\FrameworkBundle\Model\Country\CountryFacade;
use Shopsys\FrameworkBundle\Model\Mail\MailTemplateFacade;
use Shopsys\FrameworkBundle\Model\Payment\PaymentFacade;
use Shopsys\FrameworkBundle\Model\PhonePrefix\Settings\PhonePrefixSettingsFacade;
use Shopsys\FrameworkBundle\Model\Product\Parameter\ParameterFacade;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewEnabledChecker;
use Shopsys\FrameworkBundle\Model\Stock\StockFacade;
use Shopsys\FrameworkBundle\Model\Store\ClosedDay\ClosedDayFacade;
use Shopsys\FrameworkBundle\Model\Transport\TransportFacade;
use Symfony\Component\Routing\RouterInterface;
use Symfony\Component\Security\Core\Authentication\Token\Storage\TokenStorageInterface;
use Twig\Environment;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

class RequiredSettingExtension extends AbstractExtension
{
    /**
     * @var string[]
     */
    protected array $requiredSettingsMessages = [];

    protected const int DAYS_BEFORE_YEAR_END_TO_WARN_ABOUT_HOLIDAYS = 30;

    public function __construct(
        protected readonly Environment $twig,
        protected readonly RouterInterface $router,
        protected readonly Domain $domain,
        protected readonly Setting $setting,
        protected readonly MailTemplateFacade $mailTemplateFacade,
        protected readonly ParameterFacade $parameterFacade,
        protected readonly StockFacade $stockFacade,
        protected readonly CountryFacade $countryFacade,
        protected readonly PhonePrefixSettingsFacade $phonePrefixSettingsFacade,
        protected readonly ClosedDayFacade $closedDayFacade,
        protected readonly ClockInterface $clock,
        protected readonly PaymentFacade $paymentFacade,
        protected readonly TransportFacade $transportFacade,
        protected readonly ProductReviewEnabledChecker $productReviewEnabledChecker,
        protected readonly EscapedMessageInterpolator $escapedMessageInterpolator,
        protected readonly TokenStorageInterface $tokenStorage,
        protected readonly AdministratorTwoFactorAuthenticationRequirementFacade $administratorTwoFactorAuthenticationRequirementFacade,
        protected readonly DisplayTimeZoneProviderInterface $displayTimeZoneProvider,
    ) {
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getFunctions(): array
    {
        return [
            new TwigFunction('render_required_settings', $this->renderRequiredSettings(...), ['is_safe' => ['html']]),
        ];
    }

    public function renderRequiredSettings(): ?string
    {
        $this->loadRequiredSettingMessages();

        if (count($this->requiredSettingsMessages) === 0) {
            return null;
        }

        return $this->twig->render(
            '@ShopsysAdministration/partial/required_settings.html.twig',
            [
                'requiredSettingsMessages' => $this->requiredSettingsMessages,
            ],
        );
    }

    protected function loadRequiredSettingMessages(): void
    {
        $this->requiredSettingsMessages = [];

        $this->checkTwoFactorAuthenticationIsSetUpBeforeItIsRequired();
        $this->checkEnabledMailTemplatesHaveTheirBodyAndSubjectFilled();
        $this->checkAtLeastOneStockExists();
        $this->checkEveryDomainHasDefaultStock();
        $this->checkDefaultStockIsEnabledOnItsDomain();
        $this->checkAtLeastOneCountryExists();
        $this->checkPhonePrefixIsConfigured();
        $this->checkMandatoryArticlesExist();
        $this->checkAllSliderNumericValuesAreSet();
        $this->checkPublicHolidaysAreSet();
        $this->checkTransportsAreSet();
        $this->checkPaymentsAreSet();
    }

    protected function checkTwoFactorAuthenticationIsSetUpBeforeItIsRequired(): void
    {
        $administrator = $this->tokenStorage->getToken()?->getUser();

        if (
            !$administrator instanceof Administrator
            || !$this->administratorTwoFactorAuthenticationRequirementFacade->mustSetUpLater($administrator)
        ) {
            return;
        }

        $this->addRequiredSettingsMessage(
            t('<a href="%url%">Two-factor authentication will be required from %date%. Set it up in your account.</a>'),
            [
                '%url%' => $this->router->generate('admin_administrator_myaccount'),
                '%date%' => $this->administratorTwoFactorAuthenticationRequirementFacade->getRequiredFrom()
                    ->setTimezone($this->displayTimeZoneProvider->getDisplayTimeZoneForAdmin())
                    ->format('j. n. Y'),
            ],
        );
    }

    protected function checkTransportsAreSet(): void
    {
        $domainIdsWithTransport = array_flip($this->transportFacade->getDomainIdsWithAnyEnabledTransport());

        foreach ($this->domain->getAdminEnabledDomainIds() as $domainId) {
            if (isset($domainIdsWithTransport[$domainId])) {
                continue;
            }

            $this->addRequiredSettingsMessage(
                t('<a href="%url%">No shipping method is set for domain %domainName%.</a>'),
                [
                    '%url%' => $this->generateUrlWithSelectedDomainTab('admin_transport_list', $domainId),
                    '%domainName%' => $this->domain->getDomainConfigById($domainId)->getName(),
                ],
            );
        }
    }

    protected function checkPaymentsAreSet(): void
    {
        $domainIdsWithPayment = array_flip($this->paymentFacade->getDomainIdsWithAnyEnabledPayment());

        foreach ($this->domain->getAdminEnabledDomainIds() as $domainId) {
            if (isset($domainIdsWithPayment[$domainId])) {
                continue;
            }

            $this->addRequiredSettingsMessage(
                t('<a href="%url%">No payment method is set for domain %domainName%.</a>'),
                [
                    '%url%' => $this->generateUrlWithSelectedDomainTab('admin_payment_list', $domainId),
                    '%domainName%' => $this->domain->getDomainConfigById($domainId)->getName(),
                ],
            );
        }
    }

    protected function checkEnabledMailTemplatesHaveTheirBodyAndSubjectFilled(): void
    {
        if ($this->mailTemplateFacade->existsTemplateWithEnabledSendingHavingEmptyBodyOrSubject()) {
            $this->addRequiredSettingsMessage(
                t('<a href="%url%">Some required email templates are not fully set.</a>'),
                [
                    '%url%' => $this->router->generate('admin_mail_template'),
                ],
            );
        }
    }

    protected function checkAtLeastOneStockExists(): void
    {
        if ($this->stockFacade->getCount() === 0) {
            $this->addRequiredSettingsMessage(
                t('<a href="%url%">There are no warehouses, you need to create some.</a>'),
                [
                    '%url%' => $this->router->generate('admin_stock_list'),
                ],
            );
        }
    }

    protected function checkEveryDomainHasDefaultStock(): void
    {
        if ($this->stockFacade->getCount() === 0) {
            return;
        }

        $domainIdsWithoutDefault = $this->stockFacade->getDomainIdsWithoutDefaultStock($this->domain->getAllIds());

        foreach ($domainIdsWithoutDefault as $domainId) {
            $domainConfig = $this->domain->getDomainConfigById($domainId);

            $this->addRequiredSettingsMessage(
                t('<a href="%url%">Domain "%domainName%" has no default warehouse.</a>'),
                [
                    '%url%' => $this->router->generate('admin_stock_list'),
                    '%domainName%' => $domainConfig->getName(),
                ],
            );
        }
    }

    protected function checkDefaultStockIsEnabledOnItsDomain(): void
    {
        $defaultButDisabled = $this->stockFacade->getDefaultButDisabledStockDomains();

        foreach ($defaultButDisabled as $row) {
            $domainConfig = $this->domain->getDomainConfigById($row['domainId']);

            $this->addRequiredSettingsMessage(
                t('Warehouse <a href="%url%">%stockName%</a> is set as default on domain "%domainName%" but is not enabled there.'),
                [
                    '%url%' => $this->router->generate('admin_stock_edit', ['id' => $row['stockId']]),
                    '%stockName%' => $row['stockName'],
                    '%domainName%' => $domainConfig->getName(),
                ],
            );
        }
    }

    protected function checkAtLeastOneCountryExists(): void
    {
        if ($this->countryFacade->getCount() === 0) {
            $this->addRequiredSettingsMessage(
                t('<a href="%url%">There are no countries, you need to create some.</a>'),
                [
                    '%url%' => $this->router->generate('admin_country_list'),
                ],
            );
        }
    }

    protected function checkPhonePrefixIsConfigured(): void
    {
        $notConfiguredDomainIds = $this->phonePrefixSettingsFacade->filterOutConfiguredDomainIds($this->domain->getAdminEnabledDomainIds());

        foreach ($notConfiguredDomainIds as $domainId) {
            $domainConfig = $this->domain->getDomainConfigById($domainId);

            $this->addRequiredSettingsMessage(
                t('<a href="%url%">Phone prefixes are not configured for domain %domainName%.</a>'),
                [
                    '%url%' => $this->generateUrlWithSelectedDomainTab('admin_phoneprefix_settings', $domainId),
                    '%domainName%' => $domainConfig->getName(),
                ],
            );
        }
    }

    protected function checkMandatoryArticlesExist(): void
    {
        foreach ($this->domain->getAdminEnabledDomainIds() as $domainId) {
            $domainConfig = $this->domain->getDomainConfigById($domainId);

            if ($this->setting->getForDomain(Setting::TERMS_AND_CONDITIONS_ARTICLE_ID, $domainConfig->getId()) === null) {
                $this->addRequiredSettingsMessage(
                    t('<a href="%url%">Term and conditions page for domain %domainName% is not set.</a>'),
                    [
                        '%url%' => $this->generateUrlWithSelectedDomainTab('admin_legalconditions_termsandconditions', $domainId),
                        '%domainName%' => $domainConfig->getName(),
                    ],
                );
            }

            if ($this->setting->getForDomain(Setting::PRIVACY_POLICY_ARTICLE_ID, $domainConfig->getId()) === null) {
                $this->addRequiredSettingsMessage(
                    t('<a href="%url%">Privacy policy page for domain %domainName% is not set.</a>'),
                    [
                        '%url%' => $this->generateUrlWithSelectedDomainTab('admin_legalconditions_privacypolicy', $domainId),
                        '%domainName%' => $domainConfig->getName(),
                    ],
                );
            }

            if ($this->setting->getForDomain(Setting::USER_CONSENT_POLICY_ARTICLE_ID, $domainConfig->getId()) === null) {
                $this->addRequiredSettingsMessage(
                    t('<a href="%url%">User consent policy page for domain %domainName% is not set.</a>'),
                    [
                        '%url%' => $this->generateUrlWithSelectedDomainTab('admin_userconsentpolicy_setting', $domainId),
                        '%domainName%' => $domainConfig->getName(),
                    ],
                );
            }

            if ($this->productReviewEnabledChecker->isEnabledForDomain($domainId)
                && $this->setting->getForDomain(Setting::PRODUCT_REVIEW_POLICY_ARTICLE_ID, $domainConfig->getId()) === null
            ) {
                $this->addRequiredSettingsMessage(
                    t('<a href="%url%">Product review policy page for domain %domainName% is not set.</a>'),
                    [
                        '%url%' => $this->generateUrlWithSelectedDomainTab('shopsys_administration_productreviewpolicy_setting', $domainId),
                        '%domainName%' => $domainConfig->getName(),
                    ],
                );
            }
        }
    }

    protected function generateUrlWithSelectedDomainTab(string $routeName, int $domainId): string
    {
        return $this->router->generate(
            $routeName,
            [
                AdminDomainTabsFacade::QUERY_PARAMETER_NAME => $domainId,
            ],
        );
    }

    protected function checkAllSliderNumericValuesAreSet(): void
    {
        $countOfSliderParametersWithoutNumericValueSet = $this->parameterFacade->getCountOfSliderParametersWithoutTheirsNumericValueFilled();

        if ($countOfSliderParametersWithoutNumericValueSet <= 0) {
            return;
        }

        $message = t(
            'There is one parameter slider that does not have its numeric values filled in.|There are %count% parameter sliders that do not have their numeric values filled in.',
            [
                '%count%' => $countOfSliderParametersWithoutNumericValueSet,
            ],
        );

        $sliderParametersWithoutTheirsNumericValueFilled = $this->parameterFacade->getSliderParametersWithoutTheirsNumericValueFilled();

        $message .= '<ul>';

        foreach ($sliderParametersWithoutTheirsNumericValueFilled as $parameter) {
            $message .= sprintf(
                '<li><a href="%s">%s</a></li>',
                $this->router->generate('admin_parametervalues_edit', ['id' => $parameter->getId()]),
                $this->escapedMessageInterpolator->escape($parameter->getName()),
            );
        }
        $message .= '</ul>';

        $this->requiredSettingsMessages[] = $message;
    }

    /**
     * @param array<string, string|int> $parameters
     */
    protected function addRequiredSettingsMessage(string $message, array $parameters = []): void
    {
        $this->requiredSettingsMessages[] = $this->escapedMessageInterpolator->interpolate($message, $parameters);
    }

    protected function checkPublicHolidaysAreSet(): void
    {
        $now = $this->clock->now();
        $currentYear = (int)$now->format('Y');

        $yearsToCheck = [$currentYear];

        $yearEnd = new DateTimeImmutable($currentYear . '-12-31');
        $daysUntilYearEnd = $now->diff($yearEnd)->days ?: 0;

        if ($daysUntilYearEnd <= static::DAYS_BEFORE_YEAR_END_TO_WARN_ABOUT_HOLIDAYS) {
            $yearsToCheck[] = $currentYear + 1;
        }

        foreach ($yearsToCheck as $year) {
            $this->checkPublicHolidaysForYearAreSet($year);
        }
    }

    protected function checkPublicHolidaysForYearAreSet(int $year): void
    {
        $yearStart = new DateTimeImmutable($year . '-01-01');
        $yearEnd = new DateTimeImmutable($year . '-12-31');

        foreach ($this->domain->getAdminEnabledDomainIds() as $domainId) {
            if (!$this->closedDayFacade->hasPublicHolidays($domainId, $yearStart, $yearEnd)) {
                $this->addRequiredSettingsMessage(
                    t('<a href="%url%">Public holidays for year %year% are not set.</a>'),
                    [
                        '%url%' => $this->router->generate('admin_crud_closed_day_list'),
                        '%year%' => $year,
                    ],
                );

                return;
            }
        }
    }
}
