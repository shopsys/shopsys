import { StoreOrPacketeryPoint } from 'utils/packetery/types';

/** "Brno-střed" and "brno  stred" are the same place */
const normalizePlace = (place: string): string =>
    place
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();

/** Tells whether the visitor has searched for the city or postcode of the store, or for a part of the city, e.g. "Praha 5" */
export const isStoreInSearchedPlace = (
    { city, postcode }: Pick<StoreOrPacketeryPoint, 'city' | 'postcode'>,
    searchText: string,
): boolean => {
    const searchedPlace = normalizePlace(searchText);

    if (searchedPlace === '') {
        return false;
    }

    const normalizedCity = normalizePlace(city);
    const isCitySearched = normalizedCity.includes(searchedPlace) || searchedPlace.startsWith(`${normalizedCity} `);
    const isPostcodeSearched = postcode.replaceAll(' ', '').startsWith(searchedPlace.replaceAll(' ', ''));

    return isCitySearched || isPostcodeSearched;
};
