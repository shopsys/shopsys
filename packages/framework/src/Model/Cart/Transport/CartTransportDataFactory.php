<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Cart\Transport;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Cart\Cart;
use Shopsys\FrameworkBundle\Model\Pricing\PriceInterface;
use Shopsys\FrameworkBundle\Model\Transport\Transport;
use Shopsys\FrameworkBundle\Model\Transport\TransportFacade;
use Shopsys\FrameworkBundle\Model\Transport\TransportPriceProvider;

class CartTransportDataFactory
{
    public function __construct(
        protected readonly Domain $domain,
        protected readonly TransportFacade $transportFacade,
        protected readonly TransportPriceProvider $transportPriceProvider,
    ) {
    }

    /**
     * @param string[] $pickupPlaceClosedDates
     */
    public function create(
        Cart $cart,
        string $transportUuid,
        ?string $pickupPlaceIdentifier,
        array $pickupPlaceClosedDates = [],
    ): CartTransportData {
        $domainId = $this->domain->getId();
        $transport = $this->transportFacade->getEnabledOnDomainByUuid($transportUuid, $domainId);
        $watchedPrice = $this->getTransportWatchedPrice($domainId, $cart, $transport);

        $cartTransportData = new CartTransportData();
        $cartTransportData->transport = $transport;
        $cartTransportData->watchedPrice = $watchedPrice;
        $cartTransportData->pickupPlaceIdentifier = $pickupPlaceIdentifier;
        // only the opening hours of a Packeta pickup point are unknown to the API, the client cannot postpone other transports
        $cartTransportData->pickupPlaceClosedDates = $transport->isPacketery() ? $pickupPlaceClosedDates : [];

        return $cartTransportData;
    }

    protected function getTransportWatchedPrice(int $domainId, Cart $cart, Transport $transport): PriceInterface
    {
        return $this->transportPriceProvider->getTransportPrice(
            $cart,
            $transport,
            $this->domain->getDomainConfigById($domainId),
        );
    }
}
