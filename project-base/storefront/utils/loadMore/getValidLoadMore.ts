/**
 * The load more count from the URL, or 0 when the URL holds something else (e.g. `?lm=abc`).
 */
export const getValidLoadMore = (requestedLoadMore: number) =>
    Number.isSafeInteger(requestedLoadMore) && requestedLoadMore >= 0 ? requestedLoadMore : 0;
