import { TypeAdvertsQueryVariables } from 'graphql/requests/adverts/queries/AdvertsQuery.generated';

export type AdvertPositionNameType = 'footer' | 'header' | 'cartPreview' | 'productListSecondRow';

const getPositionNames = (positionName: AdvertPositionNameType) =>
    positionName === 'header' || positionName === 'footer' ? ['header', 'footer'] : [positionName];

/**
 * Shared by the component and the server-side prefetch, the prefetched adverts are used only when the variables match
 */
export const getAdvertsQueryVariables = (
    positionName: AdvertPositionNameType,
    categoryUuid: string | null = null,
): TypeAdvertsQueryVariables => ({ categoryUuid, positionNames: getPositionNames(positionName) });
