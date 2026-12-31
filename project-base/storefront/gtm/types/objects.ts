import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { TypeLoginTypeEnum } from 'graphql/types';
import { GtmConsent } from 'gtm/enums/GtmConsent';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { GtmUserStatus } from 'gtm/enums/GtmUserStatus';
import { GtmUserType } from 'gtm/enums/GtmUserType';

export const SPECIAL_ARTICLE_GTM_TYPES = Object.freeze({
    '/about-us': GtmPageType.about,
    '/o-nas': GtmPageType.about,
} as const);

export type SpecialArticleGtmPageType = (typeof SPECIAL_ARTICLE_GTM_TYPES)[keyof typeof SPECIAL_ARTICLE_GTM_TYPES];

export type GtmReviewConsentsType = {
    seznam: boolean;
    google: boolean;
    heureka: boolean;
};

export type GtmBreadcrumbType = Omit<TypeBreadcrumbFragment, 'slug'> & {
    slug: string | undefined;
};

export type GtmPageInfoInterface<PageType = GtmPageType, ExtendedPageProperties = object> = ExtendedPageProperties & {
    type: PageType;
    pageId: string;
    breadcrumbs: GtmBreadcrumbType[];
};

export type GtmCategoryDetailPageInfoType = GtmPageInfoInterface<
    GtmPageType.category_detail | GtmPageType.seo_category_detail,
    {
        category: string[];
        categoryId: number[];
        zboziCategory?: string;
    }
>;

export type GtmBlogArticleDetailPageInfoType = GtmPageInfoInterface<
    GtmPageType.blog_article_detail,
    {
        articleId: string;
    }
>;

export type GtmProductDetailPageInfoType = GtmPageInfoInterface<
    GtmPageType.product_detail | GtmPageType.product_sold_out
>;

export type GtmArticleDetailPageInfoType = GtmPageInfoInterface<
    GtmPageType.article_detail | SpecialArticleGtmPageType,
    {
        articleId: string;
    }
>;

export type GtmBrandDetailPageInfoType = GtmPageInfoInterface<
    GtmPageType.brand_detail,
    {
        brandId: number;
    }
>;

export type GtmPageInfoType =
    | GtmCategoryDetailPageInfoType
    | GtmProductDetailPageInfoType
    | GtmBlogArticleDetailPageInfoType
    | GtmArticleDetailPageInfoType
    | GtmBrandDetailPageInfoType
    | GtmPageInfoInterface;

export type GtmCartInfoType = {
    abandonedCartUrl: string | undefined;
    currencyCode: string;
    valueWithoutVat: number | null;
    valueWithVat: number | null;
    products: GtmCartProductOrServiceType[] | undefined;
    promoCodes?: string[];
};

export type GtmUserInfoType = {
    id?: string;
    email?: string;
    emailHash?: string;
    firstName?: string;
    lastName?: string;
    telephone?: string;
    street?: string;
    streetNumber?: string;
    city?: string;
    postcode?: string;
    country?: string;
    ipAddress?: string;
    companyName?: string;
    companyNumber?: string;
    companyVatNumber?: string;
    type?: GtmUserType;
    status: GtmUserStatus;
    group?: string;
    loginType?: TypeLoginTypeEnum;
    externalId?: string | null;
    newsletterSubscription?: boolean;
    pickupSomeoneElse?: boolean;
};

export type GtmConsentInfoType = {
    statistics: GtmConsent;
    marketing: GtmConsent;
    preferences: GtmConsent;
};

export type GtmProductAvailabilityType = 'in_stock' | 'out_of_stock' | 'expected_restock';

export type GtmProductType = 'gift' | 'product' | 'service' | 'voucher';

export type GtmProductInterface = {
    id: number | string;
    name: string;
    availability: GtmProductAvailabilityType;
    availability_date?: string;
    flags: string[];
    priceWithoutVat: number | null;
    priceWithVat: number | null;
    vatAmount: number | null;
    sku: string;
    url: string;
    brand: string | undefined;
    categories: string[];
    productType: GtmProductType;
    zboziCategory?: string;
    imageUrl?: string;
    reviewCount?: number;
    reviewValue?: number;
};

export type GtmListedProductType = GtmProductInterface & {
    listIndex?: number;
};

export type GtmCartItemType = GtmListedProductType & {
    quantity: number;
    variant?: string;
};

export type GtmServiceCartItemType = {
    id: number;
    sku: string;
    productType: 'service';
    name: string;
    sourceProductIds: number[];
    priceWithoutVat: number | null;
    priceWithVat: number | null;
    quantity: number;
};

export type GtmCartProductOrServiceType = GtmCartItemType | GtmServiceCartItemType;

export type GtmShippingInfoType = {
    transportDetail: string | undefined;
    transportExtra: string[];
};

export type GtmUserEntryInfoType = {
    id?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
    loginType?: TypeLoginTypeEnum;
    externalId?: string | null;
    companyName: string | undefined;
    companyNumber: string | undefined;
    companyVatNumber: string | undefined;
    newsletterSubscription: boolean;
};
