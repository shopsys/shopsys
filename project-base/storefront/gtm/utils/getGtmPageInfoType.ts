import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { GtmBreadcrumbType, GtmPageInfoInterface } from 'gtm/types/objects';
import { getRandomPageId } from './getRandomPageId';

export const getGtmPageInfoType = (
    pageType: GtmPageType,
    breadcrumbs?: TypeBreadcrumbFragment[],
): GtmPageInfoInterface => ({
    type: pageType,
    pageId: getRandomPageId(),
    breadcrumbs: breadcrumbs?.map(mapGtmBreadcrumb) ?? [],
});

// some pages have no address in the breadcrumb of the current page, the data layer must not contain an empty string
const mapGtmBreadcrumb = (breadcrumb: TypeBreadcrumbFragment): GtmBreadcrumbType => ({
    ...breadcrumb,
    slug: breadcrumb.slug || undefined,
});
