import { TransportAndPaymentItemLabel } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentItemLabel';
import { TransportAndPaymentPickupPlaceDetail } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentPickupPlaceDetail';
import { TIDs } from 'cypress/tids';
import { useCurrentCart } from 'utils/cart/useCurrentCart';

export const ContactInformationDeliveryPickUpAddress: FC = () => {
    const { transport, pickupPlace } = useCurrentCart();

    if (!transport || !pickupPlace) {
        return null;
    }

    return (
        <div className="vl:gap-4 flex flex-col">
            <div className="font-secondary text-sm font-semibold">
                <TransportAndPaymentItemLabel
                    isImageOnWhiteBackground
                    isPersonalPickup
                    expectedDeliveryDate={transport.expectedDeliveryDate}
                    image={transport.mainImage}
                    name={transport.name}
                    pickupPlace={pickupPlace}
                />
            </div>

            <div data-tid={TIDs.opening_hours_in_contact_information}>
                <TransportAndPaymentPickupPlaceDetail
                    expectedDeliveryDate={transport.expectedDeliveryDate}
                    pickupPlace={pickupPlace}
                />
            </div>
        </div>
    );
};
