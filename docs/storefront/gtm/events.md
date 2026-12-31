# GTM Event Objects

These objects represent all GTM events. They are composed of GtmEventInterface, GtmEventType, and the content of the event. Each event has a description of all its properties.

## GtmEventInterface<EventType, EventContent>

This interface is a generic type that includes an event of type EventType and the property \_clear of boolean type. The remaining properties are of EventContent, a type argument through which one can extend this generic interface.

```ts
export type GtmEventInterface<EventType, EventContent> = {
  event: EventType; // the type of the event
  _clear: boolean; // lears the current data layer
} & EventContent; // additional properties of the event;
```

## GtmPageReadyEventType

This type is used for page view tracking.

```ts
export type GtmPageReadyEventType = GtmEventInterface<
  GtmEventType.page_ready, // the type of the event
  {
    language: string; // the current language of the domain
    currencyCode: string; // the code of the currency used on the domain
    consent: GtmConsentInfoType; // information about user consent
    page: GtmPageInfoType; // information about the viewed page
    user: GtmUserInfoType; // information about the user
    device: GtmDeviceTypes; // information about the user's device
    cart: GtmCartInfoType | null; // information about the user's cart, if available
    _isLoaded: boolean; // indicates if the page has finished loading
  }
>;
```

## GtmConsentUpdateEventType

This type is used for consent update tracking.

```ts
export type GtmConsentUpdateEventType = GtmEventInterface<
  GtmEventType.consent_update, // the type of the event
  {
    consent: GtmConsentInfoType; // information about user consent
  }
>;
```

## GtmChangeCartItemEventType

This type is used for tracking both adding and removing cart items.
(all are inherited)

```ts
export type GtmChangeCartItemEventType =
  | GtmAddToCartEventType
  | GtmRemoveFromCartEventType;
```

## GtmAddToCartEventType

This type is used for tracking adding items to a cart. Keep in mind that adding does not need to mean the product has not been added before. It can also mean increasing the product's quantity.

```ts
export type GtmAddToCartEventType = GtmEventInterface<
  GtmEventType.add_to_cart, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was added
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the added products without VAT (value of the event), null when prices are hidden for the user
      valueWithVat: number | null; // the value of the added products with VAT (value of the event), null when prices are hidden for the user
      products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services added to the cart, if available
    };
    cart?: GtmCartInfoType | null; // information about the user's cart, if available
  }
>;
```

## GtmRemoveFromCartEventType

This type is used for tracking removing items from a cart.

```ts
export type GtmRemoveFromCartEventType = GtmEventInterface<
  GtmEventType.remove_from_cart, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was removed
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the removed products without VAT (value of the event), null when prices are hidden for the user
      valueWithVat: number | null; // the value of the removed products with VAT (value of the event), null when prices are hidden for the user
      products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services removed from the cart, if available
    };
    cart?: GtmCartInfoType | null; // information about the user's cart, if available
  }
>;
```

## GtmChangeWishlistItemEventType

This type is used for tracking both adding and removing wishlist items.

```ts
export type GtmChangeWishlistItemEventType =
  | GtmAddToWishlistEventType
  | GtmRemoveFromWishlistEventType;
```

## GtmChangeProductListItemEventType

This type is used for tracking both adding and removing wishlist and comparison items.

```ts
export type GtmChangeProductListItemEventType =
  | GtmChangeWishlistItemEventType
  | GtmAddToComparisonEventType
  | GtmRemoveFromComparisonEventType;
```

## GtmAddToWishlistEventType

This type is used for tracking adding items to a wishlist.

```ts
export type GtmAddToWishlistEventType = GtmEventInterface<
  GtmEventType.add_to_wishlist, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was added
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the added product without VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      valueWithVat: number | null; // the value of the added product with VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      products: GtmCartItemType[] | undefined; // information about the product added to the wishlist
      arePricesHidden: boolean; // indicates if prices are hidden for the current user
    };
  }
>;
```

## GtmRemoveFromWishlistEventType

This type is used for tracking removing items from a wishlist.

```ts
export type GtmRemoveFromWishlistEventType = GtmEventInterface<
  GtmEventType.remove_from_wishlist, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was removed
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the removed product without VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      valueWithVat: number | null; // the value of the removed product with VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      products: GtmCartItemType[] | undefined; // information about the product removed from the wishlist
      arePricesHidden: boolean; // indicates if prices are hidden for the current user
    };
  }
>;
```

## GtmAddToComparisonEventType

This type is used for tracking adding items to a comparison list.

```ts
export type GtmAddToComparisonEventType = GtmEventInterface<
  GtmEventType.add_to_comparison, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was added
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the added product without VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      valueWithVat: number | null; // the value of the added product with VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      products: GtmCartItemType[] | undefined; // information about the product added to comparison
      arePricesHidden: boolean; // indicates if prices are hidden for the current user
    };
  }
>;
```

## GtmRemoveFromComparisonEventType

This type is used for tracking removing items from a comparison list.

```ts
export type GtmRemoveFromComparisonEventType = GtmEventInterface<
  GtmEventType.remove_from_comparison, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list from which the product was removed
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the removed product without VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      valueWithVat: number | null; // the value of the removed product with VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      products: GtmCartItemType[] | undefined; // information about the product removed from comparison
      arePricesHidden: boolean; // indicates if prices are hidden for the current user
    };
  }
>;
```

## GtmCartViewEventType

This type is used for tracking cart view events.

```ts
export type GtmCartViewEventType = GtmEventInterface<
  GtmEventType.cart_view, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the products in the cart without VAT, null when prices are hidden for the user
      valueWithVat: number | null; // the value of the products in the cart with VAT, null when prices are hidden for the user
      products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services in the cart, if available
    };
  }
>;
```

## GtmProductListViewEventType

This type is used for tracking when a user views a list of products.

```ts
export type GtmProductListViewEventType = GtmEventInterface<
  GtmEventType.product_list_view, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list
      products: GtmListedProductType[] | undefined; // an array of product information objects for the listed products, if available
      LuigiListName: string | undefined; // 'user_click_based' for Luigi's Box recommendation sliders, undefined otherwise
    };
  }
>;
```

## GtmProductClickEventType

This type is used for tracking when a user clicks on a product and is redirected to product detail page.

```ts
export type GtmProductClickEventType = GtmEventInterface<
  GtmEventType.product_click, // the type of the event
  {
    ecommerce: {
      listName: GtmProductListNameType; // the name of the product list where the product was clicked
      products: GtmListedProductType[] | undefined; // an array containing a single object of product information object for the clicked product, if available
    };
  }
>;
```

## GtmProductDetailViewEventType

This type is used for tracking when a user views the details of a product.

```ts
export type GtmProductDetailViewEventType = GtmEventInterface<
  GtmEventType.product_detail_view, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the price of the viewed product without VAT (value of the event), null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      valueWithVat: number | null; // the price of the viewed product with VAT (value of the event), null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
      products: GtmProductInterface[] | undefined; // an array containing a single object of product information object for the viewed product, if available
    };
  }
>;
```

## GtmPaymentAndTransportViewEventType

This type tracks when a user views the payment and transport page.

```ts
export type GtmPaymentAndTransportViewEventType = GtmEventInterface<
  GtmEventType.payment_and_transport_view, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the total value of the products in the cart without VAT, null when prices are hidden for the user
      valueWithVat: number | null; // the total value of the products in the cart with VAT, null when prices are hidden for the user
      products: GtmCartProductOrServiceType[] | undefined; // an array of product information objects for the products and additional services in the cart, if available
    };
  }
>;
```

## GtmAutocompleteResultsViewEventType

This type is used for tracking when a user views autocomplete search results.

```ts
export type GtmAutocompleteResultsViewEventType = GtmEventInterface<
  GtmEventType.autocomplete_results_view, // the type of the event
  {
    autocompleteResults: {
      keyword: string; // the search keyword entered by the user
      results: number; // the number of search results found for the user
      sections: { [key in GtmSectionType]: number }; // an object that maps each section of search results to the number of found results in that particular section
    };
  }
>;
```

## GtmAutocompleteResultClickEventType

This type is used for tracking clicks on autocomplete results.

```ts
export type GtmAutocompleteResultClickEventType = GtmEventInterface<
  GtmEventType.autocomplete_result_click, // the type of the event
  {
    autocompleteResultClick: {
      section: GtmSectionType; // the section of the autocomplete results where the result was clicked
      itemName: string; // the name of the item clicked on
      keyword: string; // the search keyword used to generate the autocomplete results
    };
  }
>;
```

## GtmTransportChangeEventType

This type is used for tracking changes to the transport option during checkout.

```ts
export type GtmTransportChangeEventType = GtmEventInterface<
  GtmEventType.transport_change, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the products in the cart without VAT, null when prices are hidden for the user
      valueWithVat: number | null; // the value of the products in the cart with VAT, null when prices are hidden for the user
      promoCodes: string[] | undefined; // an array of promo codes applied to the order, if any
      paymentType: string | undefined; // the payment type selected by the user, if any
      transportPriceWithoutVat: number | null; // the price of the transport without VAT, null when prices are hidden for the user
      transportPriceWithVat: number | null; // the price of the transport with VAT, null when prices are hidden for the user
      transportType: string; // the type of transport selected by the user
      transportDetail: string | undefined; // the name and address of the selected pickup place with the country code (e.g. CZ), undefined for a transport without a pickup place
      transportExtra: string[]; // an array of any extra transport-related information provided by the user
      products: GtmCartProductOrServiceType[]; // information about the products and additional services in the cart
    };
  }
>;
```

## GtmContactInformationViewEventType

This type is used for tracking when a user views the contact information page during checkout.

```ts
export type GtmContactInformationViewEventType = GtmEventInterface<
  GtmEventType.contact_information_view, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the products in the cart without VAT, null when prices are hidden for the user
      valueWithVat: number | null; // the value of the products in the cart with VAT, null when prices are hidden for the user
      promoCodes: string[] | undefined; // an array of promo codes applied to the order, if any
      products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services in the cart, if available
    };
  }
>;
```

## GtmPaymentChangeEventType

This type is used for tracking changes to the payment option during checkout.

```ts
export type GtmPaymentChangeEventType = GtmEventInterface<
  GtmEventType.payment_change, // the type of the event
  {
    ecommerce: {
      currencyCode: string; // the code of the currency used on the domain
      valueWithoutVat: number | null; // the value of the products in the cart without VAT, null when prices are hidden for the user
      valueWithVat: number | null; // the value of the products in the cart with VAT, null when prices are hidden for the user
      promoCodes: string[] | undefined; // an array of promo codes applied to the order, if any
      paymentType: string; // the payment type selected by the user
      paymentPriceWithoutVat: number | null; // the price of the payment without VAT, null when prices are hidden for the user
      paymentPriceWithVat: number | null; // the price of the payment with VAT, null when prices are hidden for the user
      products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services in the cart, if available
    };
  }
>;
```

## GtmPaymentFailEventType

This type is used for tracking when a payment fails.

```ts
export type GtmPaymentFailEventType = GtmEventInterface<
  GtmEventType.payment_fail, // the type of the event
  {
    paymentFail: {
      id: string; // the ID of the order for which the payment failed
    };
  }
>;
```

## GtmWithdrawalEventType

This type is used for tracking order withdrawal requests.

```ts
export type GtmWithdrawalEventType = GtmEventInterface<
  GtmEventType.withdrawal, // the type of the event
  {
    ecommerce: {
      id: string; // the number of the order for which the withdrawal was requested
      type: GtmWithdrawalType; // 'withLogin', 'withoutLogin' or 'confirm', see below
    };
  }
>;
```

- `withLogin` is sent when a signed-in customer submits the withdrawal form of their order.
- `withoutLogin` is sent when the withdrawal form of an order created without registration is submitted. The withdrawal request still waits for the confirmation link sent by email.
- `confirm` is sent when the customer opens the confirmation link from the email and the withdrawal request is confirmed.

An order created without registration therefore sends two events with the same `id`, first with the `withoutLogin` type and then with the `confirm` type. Count completed withdrawals by the `withLogin` and `confirm` types to avoid counting one withdrawal twice. The confirmation link contains the `utm_nooverride=true` parameter, so the return from the email does not replace the original traffic source of the visit.

## GtmCreateOrderEventOrderPartType

This type represents the order part of the GtmCreateOrderEventType. It is stored in local storage before redirecting to the payment gate if the user has chosen to pay using a payment that requires a redirect.

```ts
export type GtmCreateOrderEventOrderPartType = {
  currencyCode: string; // the code of the currency used on the domain
  id: string; // the ID of the order
  valueWithoutVat: number | null; // the value of the products and additional services in the order without VAT, see below, null when prices are hidden for the user
  valueWithVat: number | null; // the value of the products and additional services in the order with VAT, see below, null when prices are hidden for the user
  vatAmount: number | null; // the VAT of the order value, the difference between `valueWithVat` and `valueWithoutVat`, null when prices are hidden for the user
  paymentPriceWithoutVat: number | null; // the price of the payment without VAT, null when prices are hidden for the user
  paymentPriceWithVat: number | null; // the price of the payment with VAT, null when prices are hidden for the user
  transportPriceWithoutVat: number | null; // the price of the transport without VAT, null when no transport is selected or prices are hidden for the user
  transportPriceWithVat: number | null; // the price of the transport with VAT, null when no transport is selected or prices are hidden for the user
  transportType: string | undefined; // the name of the transport used for the order, undefined for an order without transport
  transportDetail: string | undefined; // the name and address of the selected pickup place with the country code (e.g. CZ), undefined for a transport without a pickup place
  transportExtra: string[]; // an array of extra transport details
  promoCodes?: string[]; // any promo codes used for the order, if available
  coupons?: string[]; // the same promo codes as in `promoCodes`, provided under the name expected by GA4
  voucherAmountWithoutVat: number | null; // the total value of the gift vouchers applied to the order without VAT, 0 without an applied voucher, null when a voucher is applied and prices are hidden for the user
  voucherAmountWithVat: number | null; // the total value of the gift vouchers applied to the order with VAT, 0 without an applied voucher, null when a voucher is applied and prices are hidden for the user
  voucherName: string[]; // names of the purchased gift voucher products the applied vouchers were generated from, the voucher code is used as a fallback
  discountAmountWithoutVat: number | null; // the total amount of discounts applied to the order without VAT, null when prices are hidden for the user
  discountAmountWithVat: number | null; // the total amount of discounts applied to the order with VAT, null when prices are hidden for the user
  paymentType: string; // the type of payment used for the order
  reviewConsents?: GtmReviewConsentsType; // user's review consents, if available
  products: GtmCartProductOrServiceType[] | undefined; // information about the products and additional services in the order, if available
};
```

The order value (`valueWithoutVat`, `valueWithVat` and `vatAmount`) is calculated the same way as the cart value in the other events, so it can be compared with them:

- It does not contain the price of the transport and payment, which have their own fields, nor the rounding of a cash payment.
- It is already reduced by the discounts reported in `discountAmountWithoutVat` and `discountAmountWithVat`.
- It is not reduced by the applied gift vouchers, because they are a way to pay for the order. Their value is reported in `voucherAmountWithoutVat` and `voucherAmountWithVat` and it can be higher than the order value, because the vouchers also pay for the transport and payment.

## GtmPurchaseEventPaymentPartType

This type represents the payment part of the GtmCreateOrderEventType. It is never stored in local storage, but always set when an order is created according to the current information about the payment.

```ts
export type GtmPurchaseEventPaymentPartType = {
  isPaymentSuccessful: boolean | undefined; // whether the payment was successful or not, if available
};
```

## GtmCreateOrderEventType

This type is used for tracking when the user creates an order. It consists of the GtmCreateOrderEventOrderPartType, GtmPurchaseEventPaymentPartType, and GtmUserInfoType objects.

```ts
export type GtmCreateOrderEventType = GtmEventInterface<
    GtmEventType.create_order, // the type of the event
    {
        ecommerce: GtmCreateOrderEventOrderPartType & GtmPurchaseEventPaymentPartType & { arePricesHidden: boolean };
        user: GtmUserInfoType
    }
>;
```

## GtmShowMessageEventType

This type is used for tracking when a message is displayed to the user.

```ts
export type GtmShowMessageEventType = GtmEventInterface<
  GtmEventType.show_message, // the type of the event
  {
    eventParameters: {
      type: GtmMessageType; // the type of the message displayed
      origin: GtmMessageOriginType | undefined; // the origin of the message, if available
      detail: string | undefined; // any additional details about the message, if available
      message: string; // the message displayed to the user
    };
  }
>;
```

## GtmSendFormEventType

This type is used for tracking when the user submits a form.

```ts
export type GtmSendFormEventType = GtmEventInterface<
  GtmEventType.send_form, // the type of the event
  {
    eventParameters: {
      form: GtmFormType; // information about the form submitted by the user
    };
  }
>;
```

## GtmUserEntryEventType

This type is used for tracking when the user registers (`ec.registration`) or logs in (`ec.login`).

```ts
export type GtmUserEntryEventType = GtmEventInterface<
  GtmEventType.login | GtmEventType.registration, // the type of the event
  {
    user: GtmUserEntryInfoType | null | undefined; // information about the registered or logged-in user
  }
>;
```
