<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\GoPay;

use League\ISO3166\ISO3166;
use Shopsys\FrameworkBundle\Component\Money\Money;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Shopsys\FrameworkBundle\Model\GoPay\PaymentMethod\GoPayPaymentMethodFacade;
use Shopsys\FrameworkBundle\Model\Order\Order;
use Shopsys\FrameworkBundle\Model\Payment\ReturnHash\PaymentReturnHashFacade;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

class GoPayOrderMapper
{
    public function __construct(
        protected readonly DomainRouterFactory $domainRouterFactory,
        protected readonly GoPayPaymentMethodFacade $goPayPaymentMethodFacade,
        protected readonly PaymentReturnHashFacade $paymentReturnHashFacade,
    ) {
    }

    public function createGoPayPaymentData(Order $order, ?string $goPayBankSwift): array
    {
        $orderPayment = $order->getPayment();
        $gopayPaymentMethod = $orderPayment->getGoPayPaymentMethodByDomainId($order->getDomainId());
        $defaultPaymentInstrument = $gopayPaymentMethod !== null ? $gopayPaymentMethod->getIdentifier() : '';

        $goPayPaymentItemsData = $this->createGoPayPaymentItemsData($order);
        $router = $this->domainRouterFactory->getRouter($order->getDomainId());
        $returnHash = $this->paymentReturnHashFacade->createForOrderAndGetHash($order);
        $payment = [
            'payer' => [
                'default_payment_instrument' => $defaultPaymentInstrument,
                'allowed_payment_instruments' => $this->goPayPaymentMethodFacade->getAllTypeIdentifiers(),
                'contact' => $this->createContactData($order),
            ],
            'amount' => $this->formatPriceForGoPay($order->getRemainingAmountToPay()),
            'currency' => $order->getCurrencyCode(),
            'order_number' => $order->getNumber(),
            'order_description' => t('Order number %number%', ['%number%' => $order->getNumber()]),
            'items' => $goPayPaymentItemsData,
            'callback' => [
                'return_url' => $router->generate(
                    'front_order_confirmation_page',
                    ['returnHash' => $returnHash],
                    UrlGeneratorInterface::ABSOLUTE_URL,
                ),
                'notification_url' => $router->generate(
                    'front_order_payment_status_notify',
                    ['orderIdentifier' => $order->getUuid()],
                    UrlGeneratorInterface::ABSOLUTE_URL,
                ),
            ],
        ];

        if ($goPayBankSwift !== null) {
            $payment['payer']['default_swift'] = $goPayBankSwift;

            return $payment;
        }

        return $payment;
    }

    /**
     * GoPay requires prices in cents.
     */
    public function formatPriceForGoPay(Money $price): int
    {
        return (int)round((float)$price->multiply(100)->getAmount());
    }

    protected function createGoPayPaymentItemsData(Order $order): array
    {
        $orderItems = [];

        foreach ($order->getItems() as $orderItem) {
            $orderItems[] = [
                'name' => $orderItem->getName(),
                'amount' => $this->formatPriceForGoPay($orderItem->getTotalPriceWithVat()),
                'count' => $orderItem->getQuantity(),
            ];
        }

        foreach ($order->getRedeemedGiftVouchers() as $giftVoucher) {
            $orderItems[] = [
                'name' => t('Gift voucher %code%', ['%code%' => $giftVoucher->getCode()]),
                'amount' => -$this->formatPriceForGoPay($giftVoucher->getValueWithVat()),
                'count' => 1,
            ];
        }

        return $orderItems;
    }

    /**
     * @return string[]
     */
    protected function createContactData(Order $order): array
    {
        $contact = [
            'first_name' => $order->getDeliveryFirstName(),
            'last_name' => $order->getDeliveryLastName(),
            'email' => $order->getEmail(),
            'phone_number' => $order->getDeliveryTelephone(),
        ];

        if ($order->getCity() !== null) {
            $contact['city'] = $order->getCity();
        }

        if ($order->getStreet() !== null) {
            $contact['street'] = $order->getStreet();
        }

        if ($order->getPostcode() !== null) {
            $contact['postal_code'] = $order->getPostcode();
        }

        if ($order->getCountry() !== null) {
            $countryIso3166 = new ISO3166();
            $countryData = $countryIso3166->alpha2($order->getCountry()->getCode());

            $contact['country_code'] = $countryData['alpha3'];
        }

        return $contact;
    }
}
