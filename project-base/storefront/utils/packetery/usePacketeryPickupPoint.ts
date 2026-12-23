import { usePersistStore } from 'store/usePersistStore';
import { getPacketeryPointOpenNow } from 'utils/packetery';

/**
 * The saved Packeta pickup point with its opening hours and status for the current moment, for every place that shows them
 */
export const usePacketeryPickupPoint = () => {
    const savedPacketeryPickupPoint = usePersistStore((store) => store.packeteryPickupPoint);

    return savedPacketeryPickupPoint && getPacketeryPointOpenNow(savedPacketeryPickupPoint);
};
