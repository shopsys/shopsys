import { GtmShippingInfoType } from 'gtm/types/objects';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

export const mapGtmShippingInfo = (pickupPlace: StoreOrPacketeryPoint | null): GtmShippingInfoType => {
    // the country name of a Packeta point also contains only the code, so the code is used for stores as well
    const transportDetail = pickupPlace
        ? `${pickupPlace.name}, ${pickupPlace.street}, ${pickupPlace.city}, ${pickupPlace.country.code}, ${pickupPlace.postcode}`
        : undefined;

    return {
        transportDetail,
        transportExtra: [],
    };
};
