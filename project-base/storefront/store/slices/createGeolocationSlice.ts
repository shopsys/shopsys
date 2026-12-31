import { TypeCoordinates } from 'graphql/types';
import { StateCreator } from 'zustand';

export type GeolocationSlice = {
    coordinates: TypeCoordinates | null;
    /** The visitor has turned the location off, so it must not be requested without another click */
    isLocationTurnedOff: boolean;
    updateCoordinates: (coordinates: TypeCoordinates) => void;
    turnOffLocation: () => void;
};

export const createGeolocationSlice: StateCreator<GeolocationSlice> = (set) => ({
    coordinates: null,
    isLocationTurnedOff: false,

    updateCoordinates: (coordinates) => {
        set(() => ({ coordinates, isLocationTurnedOff: false }));
    },

    turnOffLocation: () => {
        set(() => ({ coordinates: null, isLocationTurnedOff: true }));
    },
});
