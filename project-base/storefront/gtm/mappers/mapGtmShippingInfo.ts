import { GtmShippingInfoType } from 'gtm/types/objects';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

export const mapGtmShippingInfo = (pickupPlace: StoreOrPacketeryPoint | null): GtmShippingInfoType => {
    const transportDetail = pickupPlace
        ? `${pickupPlace.name}, ${pickupPlace.street}, ${pickupPlace.city}, ${pickupPlace.country.name}, ${pickupPlace.postcode}`
        : undefined;

    return {
        transportDetail,
        transportExtra: [],
    };
};
