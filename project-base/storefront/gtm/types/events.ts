import { GtmDeviceTypes } from 'gtm/enums/GtmDeviceTypes';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmFormType } from 'gtm/enums/GtmFormType';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmMessageType } from 'gtm/enums/GtmMessageType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { GtmWithdrawalType } from 'gtm/enums/GtmWithdrawalType';
import {
    GtmCartInfoType,
    GtmCartItemType,
    GtmCartProductOrServiceType,
    GtmConsentInfoType,
    GtmListedProductType,
    GtmPageInfoType,
    GtmProductInterface,
    GtmReviewConsentsType,
    GtmUserEntryInfoType,
    GtmUserInfoType,
} from './objects';

export type GtmPromotionType = {
    promotionId: string;
    promotionName: string;
    creativeName: string;
    creativeSlot: string | undefined;
};

export type GtmEventInterface<EventType, EventContent> = {
    event: EventType;
    _clear: boolean;
} & EventContent;

export type GtmPageReadyEventType = GtmEventInterface<
    GtmEventType.page_ready,
    {
        language: string;
        currencyCode: string;
        consent: GtmConsentInfoType;
        page: GtmPageInfoType;
        user: GtmUserInfoType;
        device: GtmDeviceTypes;
        cart?: GtmCartInfoType | null;
        _isLoaded: boolean;
    }
>;

export type GtmConsentUpdateEventType = GtmEventInterface<
    GtmEventType.consent_update,
    {
        consent: GtmConsentInfoType;
    }
>;

export type GtmChangeCartItemEventType = GtmAddToCartEventType | GtmRemoveFromCartEventType;
export type GtmChangeWishlistItemEventType = GtmAddToWishlistEventType | GtmRemoveFromWishlistEventType;
export type GtmChangeProductListItemEventType =
    GtmChangeWishlistItemEventType | GtmAddToComparisonEventType | GtmRemoveFromComparisonEventType;

type GtmAddToCartEventType = GtmEventInterface<
    GtmEventType.add_to_cart,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
        cart?: GtmCartInfoType | null;
    }
>;

type GtmRemoveFromCartEventType = GtmEventInterface<
    GtmEventType.remove_from_cart,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
        cart?: GtmCartInfoType | null;
    }
>;

type GtmAddToWishlistEventType = GtmEventInterface<
    GtmEventType.add_to_wishlist,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartItemType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

type GtmRemoveFromWishlistEventType = GtmEventInterface<
    GtmEventType.remove_from_wishlist,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartItemType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

type GtmAddToComparisonEventType = GtmEventInterface<
    GtmEventType.add_to_comparison,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartItemType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

type GtmRemoveFromComparisonEventType = GtmEventInterface<
    GtmEventType.remove_from_comparison,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartItemType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmCartViewEventType = GtmEventInterface<
    GtmEventType.cart_view,
    {
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmProductListViewEventType = GtmEventInterface<
    GtmEventType.product_list_view,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            products: GtmListedProductType[] | undefined;
            arePricesHidden: boolean;
            LuigiListName: string | undefined;
        };
    }
>;

export type GtmProductClickEventType = GtmEventInterface<
    GtmEventType.product_click,
    {
        ecommerce: {
            listName: GtmProductListNameType;
            products: GtmListedProductType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmPromotionListViewEventType = GtmEventInterface<
    GtmEventType.promotion_list_view,
    {
        ecommerce: {
            promotions: GtmPromotionType[];
        };
    }
>;

export type GtmPromotionClickEventType = GtmEventInterface<
    GtmEventType.promotion_click,
    {
        ecommerce: GtmPromotionType & {
            destinationURL: string;
        };
    }
>;

export type GtmProductDetailViewEventType = GtmEventInterface<
    GtmEventType.product_detail_view,
    {
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmProductInterface[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmPaymentAndTransportViewEventType = GtmEventInterface<
    GtmEventType.payment_and_transport_view,
    {
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmAutocompleteResultsViewEventType = GtmEventInterface<
    GtmEventType.autocomplete_results_view,
    {
        autocompleteResults: {
            keyword: string;
            results: number;
            sections: { [key in GtmSectionType]: number };
        };
    }
>;

export type GtmAutocompleteResultClickEventType = GtmEventInterface<
    GtmEventType.autocomplete_result_click,
    {
        autocompleteResultClick: {
            section: GtmSectionType;
            itemName: string;
            keyword: string;
        };
    }
>;

export type GtmTransportChangeEventType = GtmEventInterface<
    GtmEventType.transport_change,
    {
        ecommerce: {
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            currencyCode: string;
            promoCodes?: string[];
            paymentType?: string;
            transportPriceWithoutVat: number | null;
            transportPriceWithVat: number | null;
            transportType: string;
            transportDetail: string | undefined;
            transportExtra: string[];
            products: GtmCartProductOrServiceType[];
            arePricesHidden: boolean;
        };
    }
>;

export type GtmContactInformationViewEventType = GtmEventInterface<
    GtmEventType.contact_information_view,
    {
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            promoCodes?: string[];
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmPaymentEventType = GtmEventInterface<
    GtmEventType.payment,
    {
        ecommerce: {
            id: string;
            isPaymentSuccessful: boolean;
            paymentRetryCount: number;
            paymentStatus?: string | null;
            PaymentFalseReason?: string | null;
            paymentType: string;
        };
    }
>;

export type GtmPaymentChangeEventType = GtmEventInterface<
    GtmEventType.payment_change,
    {
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            promoCodes?: string[];
            paymentType: string;
            paymentPriceWithoutVat: number | null;
            paymentPriceWithVat: number | null;
            products: GtmCartProductOrServiceType[] | undefined;
            arePricesHidden: boolean;
        };
    }
>;

export type GtmCreateOrderEventOrderPartType = {
    currencyCode: string;
    id: string;
    valueWithoutVat: number | null;
    valueWithVat: number | null;
    vatAmount: number | null;
    paymentPriceWithoutVat: number | null;
    paymentPriceWithVat: number | null;
    transportPriceWithoutVat: number | null;
    transportPriceWithVat: number | null;
    transportType: string | undefined;
    transportDetail: string | undefined;
    transportExtra: string[];
    promoCodes?: string[];
    coupons?: string[];
    voucherAmountWithoutVat: number | null;
    voucherAmountWithVat: number | null;
    voucherName: string[];
    discountAmountWithoutVat: number | null;
    discountAmountWithVat: number | null;
    paymentType: string;
    reviewConsents?: GtmReviewConsentsType;
    products: GtmCartProductOrServiceType[] | undefined;
};

export type GtmPurchaseEventPaymentPartType = {
    isPaymentSuccessful?: boolean;
};

export type GtmCreateOrderEventType = GtmEventInterface<
    GtmEventType.create_order,
    {
        ecommerce: GtmCreateOrderEventOrderPartType & GtmPurchaseEventPaymentPartType & { arePricesHidden: boolean };
        user: GtmUserInfoType;
    }
>;

export type GtmShowMessageEventType = GtmEventInterface<
    GtmEventType.show_message,
    {
        eventParameters: {
            type: GtmMessageType;
            origin?: GtmMessageOriginType;
            detail?: string;
            message: string;
        };
    }
>;

export type GtmSendFormEventType = GtmEventInterface<
    GtmEventType.send_form,
    {
        eventParameters: {
            form: GtmFormType;
        };
    }
>;

export type GtmUserEntryEventType = GtmEventInterface<
    GtmEventType.login | GtmEventType.registration,
    {
        user: GtmUserEntryInfoType | null | undefined;
    }
>;

export type GtmCreateWatchdogEventType = GtmEventInterface<
    GtmEventType.create_watchdog,
    {
        eventParameters: {
            email: string;
            productUuid: string;
        };
        ecommerce: {
            currencyCode: string;
            valueWithoutVat: number | null;
            valueWithVat: number | null;
            products: GtmCartItemType[];
            arePricesHidden: boolean;
        };
    }
>;

export type GtmWithdrawalEventType = GtmEventInterface<
    GtmEventType.withdrawal,
    {
        ecommerce: {
            id: string;
            type: GtmWithdrawalType;
        };
    }
>;
