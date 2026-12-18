import { TypeTransportWithAvailablePaymentsFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsFragment.generated';
import { isPriceVisible } from 'utils/mappers/price';

type TransportGroupPrice = {
    price: number;
    shouldDisplayFromPrefix: boolean;
};

export const isTransportSelectableInCart = (transport: TypeTransportWithAvailablePaymentsFragment): boolean =>
    transport.productsBlockingSelectionInCart.length === 0;

export const getTransportGroupPrice = (
    transports: TypeTransportWithAvailablePaymentsFragment[],
): TransportGroupPrice | null => {
    const visiblePrices = transports
        .filter((transport) => isTransportSelectableInCart(transport) && isPriceVisible(transport.price.priceWithVat))
        .map((transport) => Number.parseFloat(transport.price.priceWithVat));

    if (visiblePrices.length === 0) {
        return null;
    }

    const minPrice = Math.min(...visiblePrices);
    const hasDifferentPrices = new Set(visiblePrices).size > 1;

    return {
        price: minPrice,
        shouldDisplayFromPrefix: hasDifferentPrices,
    };
};
