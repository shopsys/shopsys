import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useChangeTransportInCartMutation } from 'graphql/requests/cart/mutations/ChangeTransportInCartMutation.generated';
import { TypeTransportWithAvailablePaymentsFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsFragment.generated';
import { useGtmCartInfo } from 'gtm/utils/useGtmCartInfo';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import { getPickupPlaceClosedDates } from 'utils/packetery/getPickupPlaceClosedDates';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { isPacketeryTransport } from 'utils/transport';
import { useLatest } from 'utils/ui/useLatest';
import { useLoadCart } from './useLoadCart';

export type ChangeTransportInCart = (
    newTransport: Pick<TypeTransportWithAvailablePaymentsFragment, 'uuid' | 'transportTypeCode'> | null,
    newPickupPlace: StoreOrPacketeryPoint | null,
    options?: { suppressValidationErrors?: boolean },
) => Promise<TypeCartFragment | undefined | null>;

export const useChangeTransportInCart = () => {
    const [{ fetching: isChangingTransportInCart }, changeTransportInCartMutation] = useChangeTransportInCartMutation();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const { gtmCartInfo } = useGtmCartInfo();
    const { canSeePrices } = useAuthorization();
    const loadCart = useLoadCart();
    const displayTimezone = useDisplayTimezone();

    const gtmCart = useLatest(gtmCartInfo);

    const changeTransportInCart: ChangeTransportInCart = async (newTransport, newPickupPlace, options) => {
        const cartBeforeChange = useSessionStore.getState().cart;

        // only the opening hours of a carrier's pickup place are unknown to the API, the stores' ones are not
        const isPacketeryPickupPlace = !!newPickupPlace && isPacketeryTransport(newTransport?.transportTypeCode);
        const pickupPlaceClosedDates = isPacketeryPickupPlace
            ? getPickupPlaceClosedDates(newPickupPlace, new Date(), displayTimezone)
            : [];

        const changeTransportResult = await changeTransportInCartMutation(
            {
                input: {
                    transportUuid: newTransport?.uuid ?? null,
                    pickupPlaceIdentifier: newPickupPlace?.identifier ?? null,
                    pickupPlaceClosedDates,
                    cartUuid,
                },
            },
            { additionalTypenames: ['dedup'], suppressValidationErrors: options?.suppressValidationErrors },
        );

        // EXTEND TRANSPORT MODIFICATIONS HERE

        if (changeTransportResult.error !== undefined) {
            if (cartBeforeChange !== undefined) {
                useSessionStore.getState().setCart(cartBeforeChange, cartUuid);
            }

            loadCart();

            return null;
        }

        import('gtm/handlers/onGtmTransportChangeEventHandler').then(({ onGtmTransportChangeEventHandler }) => {
            onGtmTransportChangeEventHandler(
                gtmCart.current,
                changeTransportResult.data?.ChangeTransportInCart.transport ?? null,
                newPickupPlace,
                changeTransportResult.data?.ChangeTransportInCart.payment?.name,
                !canSeePrices,
            );
        });

        return changeTransportResult.data?.ChangeTransportInCart;
    };

    return { changeTransportInCart, isChangingTransportInCart };
};
