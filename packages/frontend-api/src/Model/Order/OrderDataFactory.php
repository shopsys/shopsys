<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model\Order;

use Overblog\GraphQLBundle\Definition\Argument;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Country\CountryFacade;
use Shopsys\FrameworkBundle\Model\Order\OrderData;
use Shopsys\FrameworkBundle\Model\Order\OrderDataFactory as FrameworkOrderDataFactory;
use Shopsys\FrameworkBundle\Model\PhonePrefix\PhoneData;
use Shopsys\FrameworkBundle\Model\Pricing\Currency\CurrencyFacade;

class OrderDataFactory
{
    protected const string ORDER_ORIGIN_GRAPHQL = 'Frontend API';

    public function __construct(
        protected readonly FrameworkOrderDataFactory $orderDataFactory,
        protected readonly Domain $domain,
        protected readonly CurrencyFacade $currencyFacade,
        protected readonly CountryFacade $countryFacade,
    ) {
    }

    public function createOrderDataFromArgument(Argument $argument): OrderData
    {
        $input = $argument['input'];

        $orderData = $this->orderDataFactory->create();

        $orderData->domainId = $this->domain->getId();
        $orderData->origin = static::ORDER_ORIGIN_GRAPHQL;
        $orderData->deliveryAddressSameAsBillingAddress = !$input['isDeliveryAddressDifferentFromBilling'];
        $orderData->isCompanyCustomer = $input['onCompanyBehalf'];

        $orderData = $this->withResolvedFields($input, $orderData);

        if (!$orderData->isCompanyCustomer) {
            $orderData->companyName = null;
            $orderData->companyNumber = null;
            $orderData->companyTaxNumber = null;
        }

        return $orderData;
    }

    protected function withResolvedFields(array $input, OrderData $orderData): OrderData
    {
        $cloneOrderData = clone $orderData;

        $currency = $this->currencyFacade->getDomainDefaultCurrencyByDomainId($this->domain->getId());
        $cloneOrderData->fillCurrencyFieldsFromCurrency($currency);

        $cloneOrderData->country = $this->countryFacade->findByCode($input['country']);

        if ($input['isDeliveryAddressDifferentFromBilling'] && array_key_exists('deliveryCountry', $input) && $input['deliveryCountry'] !== null) {
            $cloneOrderData->deliveryCountry = $this->countryFacade->findByCode($input['deliveryCountry']);
        }

        $cloneOrderData->telephone = PhoneData::fromArray($input['telephone']);

        $deliveryTelephoneInput = $input['deliveryTelephone'] ?? null;

        if ($deliveryTelephoneInput !== null) {
            $cloneOrderData->deliveryTelephone = PhoneData::fromArray($deliveryTelephoneInput);
        }

        unset($input['currency'], $input['country'], $input['deliveryCountry'], $input['telephone'], $input['deliveryTelephone']);

        foreach ($input as $key => $value) {
            if (property_exists(get_class($orderData), $key)) {
                $cloneOrderData->{$key} = $value;
            }
        }

        return $cloneOrderData;
    }
}
