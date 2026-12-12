<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Mail;

use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Model\Administrator\Mail\ResetPasswordMail as AdministratorResetPasswordMail;
use Shopsys\FrameworkBundle\Model\Administrator\Mail\TwoFactorAuthenticationMail;
use Shopsys\FrameworkBundle\Model\Complaint\Mail\ComplaintMail;
use Shopsys\FrameworkBundle\Model\Complaint\Status\ComplaintStatusFacade;
use Shopsys\FrameworkBundle\Model\Customer\Mail\CustomerActivationMail;
use Shopsys\FrameworkBundle\Model\Customer\Mail\RegistrationMail;
use Shopsys\FrameworkBundle\Model\Customer\Mail\ResetPasswordMail;
use Shopsys\FrameworkBundle\Model\GiftVoucher\Mail\GiftVoucherMail;
use Shopsys\FrameworkBundle\Model\Inquiry\Mail\InquiryMail;
use Shopsys\FrameworkBundle\Model\Inquiry\Mail\InquiryMailTemplateVariablesProvider;
use Shopsys\FrameworkBundle\Model\Mail\Exception\InvalidMailTemplateVariablesConfigurationException;
use Shopsys\FrameworkBundle\Model\Mail\Exception\MailTemplateNotFoundException;
use Shopsys\FrameworkBundle\Model\Order\Mail\OrderMail;
use Shopsys\FrameworkBundle\Model\Order\Mail\WithdrawalConfirmationMail;
use Shopsys\FrameworkBundle\Model\Order\Status\OrderStatusFacade;
use Shopsys\FrameworkBundle\Model\PersonalData\Mail\PersonalDataAccessMail;
use Shopsys\FrameworkBundle\Model\PersonalData\Mail\PersonalDataExportMail;
use Shopsys\FrameworkBundle\Model\ProductQuestion\Mail\ProductQuestionMail;
use Shopsys\FrameworkBundle\Model\ProductQuestion\Mail\ProductQuestionMailTemplateVariablesProvider;
use Shopsys\FrameworkBundle\Model\Watchdog\Mail\WatchdogMail;
use Shopsys\FrameworkBundle\Model\Watchdog\Mail\WatchdogMailTemplateVariablesProvider;

class MailTemplateConfiguration
{
    public const TYPE_ORDER_STATUS = 'order-status';
    public const TYPE_COMPLAINT_STATUS = 'complaint-status';
    public const TYPES_WITH_SEND_MAIL_SETTING = [
        self::TYPE_ORDER_STATUS,
        self::TYPE_COMPLAINT_STATUS,
    ];

    /**
     * @var \Shopsys\FrameworkBundle\Model\Mail\MailTemplateVariables[]
     */
    protected array $mailTemplateVariables = [];

    public function __construct(
        protected readonly OrderStatusFacade $orderStatusFacade,
        protected readonly ComplaintStatusFacade $complaintStatusFacade,
        protected readonly InquiryMailTemplateVariablesProvider $inquiryMailTemplateVariablesProvider,
        protected readonly WatchdogMailTemplateVariablesProvider $watchdogMailTemplateVariablesProvider,
        protected readonly ComplaintMail $complaintMail,
        protected readonly ProductQuestionMailTemplateVariablesProvider $productQuestionMailTemplateVariablesProvider,
    ) {
        $this->registerStaticMailTemplates();
        $this->registerOrderStatusMailTemplates();
        $this->registerComplaintStatusMailTemplates();
        $this->registerTwoFactorAuthenticationCodeMailTemplate();
        $this->registerCustomerActivationMailTemplate();
        $this->registerWithdrawalConfirmationMailTemplate();
        $this->registerInquiryMailTemplates();
        $this->registerWatchdogMailTemplate();
        $this->registerProductQuestionMailTemplates();
        $this->registerGiftVoucherMailTemplate();
    }

    public function getMailTemplateVariablesBySlug(string $slug): MailTemplateVariables
    {
        if (!array_key_exists($slug, $this->mailTemplateVariables)) {
            throw new MailTemplateNotFoundException('Mail template not configured properly to be editable');
        }

        return $this->mailTemplateVariables[$slug];
    }

    public function getReadableNamesIndexedBySlug(): array
    {
        return array_map(
            function (MailTemplateVariables $mailTemplateVariables) {
                return $mailTemplateVariables->getReadableName();
            },
            $this->mailTemplateVariables,
        );
    }

    public function addMailTemplateVariables(
        string $mailTemplateSlug,
        MailTemplateVariables $mailTemplateVariables,
    ): void {
        if (array_key_exists($mailTemplateSlug, $this->mailTemplateVariables)) {
            throw new InvalidMailTemplateVariablesConfigurationException(
                sprintf('Template variables for mail template "%s" are already registered.', $mailTemplateSlug),
            );
        }

        $this->mailTemplateVariables[$mailTemplateSlug] = $mailTemplateVariables;
    }

    protected function createOrderStatusMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables('', self::TYPE_ORDER_STATUS);

        return $mailTemplateVariables
            ->addVariable(OrderMail::VARIABLE_NUMBER, t('Order number'))
            ->addVariable(OrderMail::VARIABLE_DATE, t('Date and time of order creation'))
            ->addVariable(
                OrderMail::VARIABLE_EXPECTED_DELIVERY_DATE,
                t('Expected delivery date'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(OrderMail::VARIABLE_URL, t('E-shop URL address'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                OrderMail::VARIABLE_TRANSPORT,
                t('Chosen shipping name'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_TRANSPORT_INFO,
                t('Chosen shipping information (image, name, price)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(OrderMail::VARIABLE_PAYMENT, t('Chosen payment name'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(OrderMail::VARIABLE_PAYMENT_INFO, t('Chosen payment information (image, name, price)'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                OrderMail::VARIABLE_TOTAL_PRICE_WITH_VAT,
                t('Total order price (including VAT)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_TOTAL_PRICE_WITHOUT_VAT,
                t('Total order price (excluding VAT)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_BILLING_ADDRESS,
                t('Billing address'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_DELIVERY_ADDRESS,
                t('Delivery address'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(OrderMail::VARIABLE_NOTE, t('Note'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                OrderMail::VARIABLE_PRODUCTS,
                t('List of products in order (image, name, quantity, price per unit including VAT, total price per item including VAT)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_ORDER_DETAIL_URL,
                t('Order detail URL address'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_TRANSPORT_INSTRUCTIONS,
                t('Shipping instructions'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_PAYMENT_INSTRUCTIONS,
                t('Payment instructions'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_TRACKING_INSTRUCTIONS,
                t('Tracking instructions'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_ROUNDING_INFO,
                t('Information about order rounding item (empty if there is no rounding)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_GIFT_VOUCHERS_INFO,
                t('Information about redeemed gift vouchers and the remaining amount to pay (empty if there are no gift vouchers)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                OrderMail::VARIABLE_ADDRESSES,
                t('Billing and delivery address'),
                MailTemplateVariables::CONTEXT_BODY,
            );
    }

    protected function createComplaintStatusMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables('', self::TYPE_COMPLAINT_STATUS);

        return $mailTemplateVariables
            ->addVariable(ComplaintMail::VARIABLE_COMPLAINT_NUMBER, t('Complaint number'))
            ->addVariable(ComplaintMail::VARIABLE_COMPLAINT_DETAIL_URL, t('Complaint detail URL'))
            ->addVariable(ComplaintMail::VARIABLE_ORDER_NUMBER, t('Order number'))
            ->addVariable(ComplaintMail::VARIABLE_DATE, t('Date and time of order creation'))
            ->addVariable(ComplaintMail::VARIABLE_COMPLAINT_RESOLUTION, t('Preferred resolution'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(ComplaintMail::VARIABLE_URL, t('E-shop URL address'), MailTemplateVariables::CONTEXT_BODY);
    }

    protected function registerOrderStatusMailTemplates(): void
    {
        $mailTemplateVariables = $this->createOrderStatusMailTemplateVariables();

        $allOrderStatuses = $this->orderStatusFacade->getAll();

        foreach ($allOrderStatuses as $orderStatus) {
            $this->addMailTemplateVariables(
                ExtendedClassNameResolver::resolve(OrderMail::class)::getMailTemplateNameByStatus($orderStatus),
                $mailTemplateVariables->withNewName(t('Order - %statusName%', ['%statusName%' => $orderStatus->getName()])),
            );
        }
    }

    protected function registerComplaintStatusMailTemplates(): void
    {
        $mailTemplateVariables = $this->createComplaintStatusMailTemplateVariables();

        $allComplaintStatuses = $this->complaintStatusFacade->getAll();

        foreach ($allComplaintStatuses as $complaintStatus) {
            $this->addMailTemplateVariables(
                $this->complaintMail->getMailTemplateNameByStatus($complaintStatus),
                $mailTemplateVariables->withNewName(t('Complaint - %statusName%', ['%statusName%' => $complaintStatus->getName()])),
            );
        }
    }

    protected function createRegistrationConfirmationMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Registration confirmation'));

        return $mailTemplateVariables
            ->addVariable(
                RegistrationMail::VARIABLE_FIRST_NAME,
                t('First name (may be empty when the customer registers via a social network)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(
                RegistrationMail::VARIABLE_LAST_NAME,
                t('Last name (may be empty when the customer registers via a social network)'),
                MailTemplateVariables::CONTEXT_BODY,
            )
            ->addVariable(RegistrationMail::VARIABLE_EMAIL, t('Email'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(RegistrationMail::VARIABLE_URL, t('E-shop URL address'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                RegistrationMail::VARIABLE_LOGIN_PAGE,
                t('Link to the log in page'),
                MailTemplateVariables::CONTEXT_BODY,
            );
    }

    protected function createResetPasswordMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Forgotten password sending'));

        return $mailTemplateVariables
            ->addVariable(ResetPasswordMail::VARIABLE_EMAIL, t('Email'))
            ->addVariable(
                ResetPasswordMail::VARIABLE_NEW_PASSWORD_URL,
                t('New password settings URL address'),
                MailTemplateVariables::CONTEXT_BOTH,
                MailTemplateVariables::REQUIRED_BODY,
            );
    }

    protected function createPersonalDataExportMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Personal information export'));

        return $mailTemplateVariables
            ->addVariable(PersonalDataExportMail::VARIABLE_DOMAIN, t('E-shop name'))
            ->addVariable(PersonalDataExportMail::VARIABLE_EMAIL, t('Email'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                PersonalDataExportMail::VARIABLE_URL,
                t('E-shop URL address'),
                MailTemplateVariables::CONTEXT_BODY,
                MailTemplateVariables::REQUIRED_BODY,
            );
    }

    protected function createPersonalDataAccessMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Personal information overview'));

        return $mailTemplateVariables
            ->addVariable(PersonalDataAccessMail::VARIABLE_DOMAIN, t('E-shop name'))
            ->addVariable(PersonalDataAccessMail::VARIABLE_EMAIL, t('Email'), MailTemplateVariables::CONTEXT_BODY)
            ->addVariable(
                PersonalDataAccessMail::VARIABLE_URL,
                t('E-shop URL address'),
                MailTemplateVariables::CONTEXT_BODY,
                MailTemplateVariables::REQUIRED_BODY,
            );
    }

    protected function createAdministratorResetPasswordMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Forgotten administrator password sending'));

        return $mailTemplateVariables
            ->addVariable(AdministratorResetPasswordMail::VARIABLE_EMAIL, t('Email'))
            ->addVariable(
                AdministratorResetPasswordMail::VARIABLE_NEW_PASSWORD_URL,
                t('New password settings URL address'),
                MailTemplateVariables::CONTEXT_BOTH,
                MailTemplateVariables::REQUIRED_BODY,
            );
    }

    protected function registerStaticMailTemplates(): void
    {
        // registration mail template
        $mailTemplateVariables = $this->createRegistrationConfirmationMailTemplateVariables();
        $this->addMailTemplateVariables(MailTemplate::REGISTRATION_CONFIRM_NAME, $mailTemplateVariables);

        // reset password mail template
        $mailTemplateVariables = $this->createResetPasswordMailTemplateVariables();
        $this->addMailTemplateVariables(MailTemplate::RESET_PASSWORD_NAME, $mailTemplateVariables);

        // personal data export mail template
        $mailTemplateVariables = $this->createPersonalDataExportMailTemplateVariables();
        $this->addMailTemplateVariables(MailTemplate::PERSONAL_DATA_EXPORT_NAME, $mailTemplateVariables);

        // personal data access mail template
        $mailTemplateVariables = $this->createPersonalDataAccessMailTemplateVariables();
        $this->addMailTemplateVariables(MailTemplate::PERSONAL_DATA_ACCESS_NAME, $mailTemplateVariables);

        // reset administrator password mail template
        $mailTemplateVariables = $this->createAdministratorResetPasswordMailTemplateVariables();
        $this->addMailTemplateVariables(AdministratorResetPasswordMail::MAIL_TEMPLATE_NAME, $mailTemplateVariables);
    }

    protected function createTwoFactorAuthenticationCodeMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Two factor authentication code'));

        return $mailTemplateVariables->addVariable(
            TwoFactorAuthenticationMail::VARIABLE_AUTHENTICATION_CODE,
            t('Authentication code'),
            MailTemplateVariables::CONTEXT_BODY,
            MailTemplateVariables::REQUIRED_BODY,
        );
    }

    protected function registerTwoFactorAuthenticationCodeMailTemplate(): void
    {
        $mailTemplateVariables = $this->createTwoFactorAuthenticationCodeMailTemplateVariables();

        $this->addMailTemplateVariables(TwoFactorAuthenticationMail::TWO_FACTOR_AUTHENTICATION_CODE, $mailTemplateVariables);
    }

    protected function createCustomerActivationMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Customer activation'));

        return $mailTemplateVariables
            ->addVariable(CustomerActivationMail::VARIABLE_EMAIL, t('Email'))
            ->addVariable(CustomerActivationMail::VARIABLE_ACTIVATION_URL, t('Link to complete the registration'), MailTemplateVariables::CONTEXT_BODY, MailTemplateVariables::REQUIRED_BODY);
    }

    protected function registerCustomerActivationMailTemplate(): void
    {
        $mailTemplateVariables = $this->createCustomerActivationMailTemplateVariables();

        $this->addMailTemplateVariables(CustomerActivationMail::CUSTOMER_ACTIVATION_NAME, $mailTemplateVariables);
    }

    protected function createWithdrawalConfirmationMailTemplateVariables(): MailTemplateVariables
    {
        $mailTemplateVariables = new MailTemplateVariables(t('Order withdrawal confirmation'));

        return $mailTemplateVariables
            ->addVariable(WithdrawalConfirmationMail::VARIABLE_DOMAIN, t('E-shop name'))
            ->addVariable(WithdrawalConfirmationMail::VARIABLE_ORDER_NUMBER, t('Order number'))
            ->addVariable(
                WithdrawalConfirmationMail::VARIABLE_URL,
                t('Link to confirm the withdrawal request'),
                MailTemplateVariables::CONTEXT_BODY,
                MailTemplateVariables::REQUIRED_BODY,
            );
    }

    protected function registerWithdrawalConfirmationMailTemplate(): void
    {
        $mailTemplateVariables = $this->createWithdrawalConfirmationMailTemplateVariables();

        $this->addMailTemplateVariables(WithdrawalConfirmationMail::ORDER_WITHDRAWAL_CONFIRMATION_NAME, $mailTemplateVariables);
    }

    protected function registerInquiryMailTemplates(): void
    {
        $inquiryMailTemplateVariables = $this->inquiryMailTemplateVariablesProvider->create(InquiryMail::CUSTOMER_MAIL_TEMPLATE_NAME);
        $this->addMailTemplateVariables(InquiryMail::CUSTOMER_MAIL_TEMPLATE_NAME, $inquiryMailTemplateVariables);

        $inquiryMailTemplateVariables = $this->inquiryMailTemplateVariablesProvider->create(InquiryMail::ADMIN_MAIL_TEMPLATE_NAME);
        $this->addMailTemplateVariables(InquiryMail::ADMIN_MAIL_TEMPLATE_NAME, $inquiryMailTemplateVariables);
    }

    protected function registerWatchdogMailTemplate(): void
    {
        $watchdogMailTemplateVariables = $this->watchdogMailTemplateVariablesProvider->create();
        $this->addMailTemplateVariables(WatchdogMail::WATCHDOG_MAIL_TEMPLATE_NAME, $watchdogMailTemplateVariables);
    }

    protected function registerGiftVoucherMailTemplate(): void
    {
        $giftVoucherMailTemplateVariables = new MailTemplateVariables(t('Gift voucher'));
        $this->addMailTemplateVariables(GiftVoucherMail::GIFT_VOUCHER_MAIL_TEMPLATE_NAME, $giftVoucherMailTemplateVariables);
    }

    protected function registerProductQuestionMailTemplates(): void
    {
        $productQuestionMailTemplateVariables = $this->productQuestionMailTemplateVariablesProvider->create(ProductQuestionMail::CUSTOMER_MAIL_TEMPLATE_NAME);
        $this->addMailTemplateVariables(ProductQuestionMail::CUSTOMER_MAIL_TEMPLATE_NAME, $productQuestionMailTemplateVariables);

        $productQuestionMailTemplateVariables = $this->productQuestionMailTemplateVariablesProvider->create(ProductQuestionMail::ADMIN_MAIL_TEMPLATE_NAME);
        $this->addMailTemplateVariables(ProductQuestionMail::ADMIN_MAIL_TEMPLATE_NAME, $productQuestionMailTemplateVariables);
    }
}
