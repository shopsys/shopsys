# GTM Objects

These objects are used all across the GTM module to represent various objects mapped according to what the data layer requires.

## GtmReviewConsentsType

The object representing user consent for tracking of different third-party services. It contains boolean properties seznam, google, and heureka to indicate if the user has consented to tracking by these services.

```ts
export type GtmReviewConsentsType = {
  seznam: boolean; // boolean pointer saying if the user has consented to Seznam tracking
  google: boolean; // boolean pointer saying if the user has consented to Google tracking
  heureka: boolean; // boolean pointer saying if the user has consented to Heureka tracking
};
```

## GtmBreadcrumbType

The object represents one item of the breadcrumb navigation.

```ts
export type GtmBreadcrumbType = Omit<BreadcrumbFragment, 'slug'> & {
  slug: string | undefined; // address of the page, undefined for the current page if its breadcrumb has no address (e.g. stores or order detail)
};
```

## GtmPageInfoInterface

Interface representing basic information about a web page.

```ts
export type GtmPageInfoInterface<
  PageType = GtmPageType,
  ExtendedPageProperties = object
> = ExtendedPageProperties & {
  type: PageType; // type of the page, can be GtmPageType.category_detail or GtmPageType.seo_category_detail, GtmPageType.blog_article_detail or GtmPageType.brand_detail
  pageId: string; // unique identifier of the page
  breadcrumbs: GtmBreadcrumbType[]; // breadcrumbs to the current page
};
```

## GtmCategoryDetailPageInfoType

Object representing additional information about a web page that displays a category or subcategory. Extends the GtmPageInfoInterface.

```ts
export type GtmCategoryDetailPageInfoType = GtmPageInfoInterface<
  GtmPageType.category_detail | GtmPageType.seo_category_detail, // type of the page, can be either GtmPageType.category_detail or GtmPageType.seo_category_detail
  {
    category: string[]; // array of strings representing the category hierarchy of the page
    categoryId: number[]; // array of category IDs representing the category hierarchy of the page
  }
>;
```

## GtmProductDetailPageInfoType

The object represents page information for product detail pages and unavailable product detail pages. Extends the GtmPageInfoInterface.

```ts
export type GtmProductDetailPageInfoType = GtmPageInfoInterface<
  GtmPageType.product_detail | GtmPageType.product_sold_out
>;
```

## GtmBlogArticleDetailPageInfoType

The object represents additional information about a web page that displays a blog article. Extends the GtmPageInfoInterface.

```ts
export type GtmBlogArticleDetailPageInfoType = GtmPageInfoInterface<
  GtmPageType.blog_article_detail, // type of the page, should always be GtmPageType.blog_article_detail
  {
    articleId: string; // unique UUID identifier of the blog article
  }
>;
```

## GtmArticleDetailPageInfoType

The object represents additional information about a web page that displays an article. Extends the GtmPageInfoInterface.

```ts
export type GtmArticleDetailPageInfoType = GtmPageInfoInterface<
  GtmPageType.article_detail | SpecialArticleGtmPageType,
  {
    articleId: string; // unique UUID identifier of the article
  }
>;
```

## GtmBrandDetailPageInfoType

The object represents additional information about a web page that displays a brand or manufacturer. Extends the GtmPageInfoInterface.

```ts
export type GtmBrandDetailPageInfoType = GtmPageInfoInterface<
  GtmPageType.brand_detail, // type of the page, should always be GtmPageType.brand_detail
  {
    brandId: number; // unique identifier of the brand
  }
>;
```

## GtmPageInfoType

The union type represents all possible types of web pages. It can be either GtmCategoryDetailPageInfoType, GtmProductDetailPageInfoType, GtmBlogArticleDetailPageInfoType, GtmArticleDetailPageInfoType, GtmBrandDetailPageInfoType, or GtmPageInfoInterface.

```ts
export type GtmPageInfoType =
  | GtmCategoryDetailPageInfoType // page information for category detail or SEO category detail pages
  | GtmProductDetailPageInfoType // page information for product detail pages
  | GtmBlogArticleDetailPageInfoType // page information for blog article detail pages
  | GtmArticleDetailPageInfoType // page information for article detail pages
  | GtmBrandDetailPageInfoType // page information for brand detail pages
  | GtmPageInfoInterface; // basic page information without additional properties
```

## GtmCartInfoType

Object representing information about a user's cart.

```ts
export type GtmCartInfoType = {
  abandonedCartUrl: string | undefined; // URL of the cart which can be used for recovery of an abandoned cart, optional
  currencyCode: string; // the code of the currency used on the domain
  valueWithoutVat: number | null; // total value of the cart without VAT, null when prices are hidden for the user
  valueWithVat: number | null; // total value of the cart with VAT, null when prices are hidden for the user
  products: GtmCartProductOrServiceType[] | undefined; // array of products and additional services in the cart, if available
  promoCodes?: string[]; // array of promo codes applied to the cart, optional
};
```

## GtmUserInfoType

The Object represents information about a user.

```ts
export type GtmUserInfoType = {
  id?: string; // ID of the user, optional
  email?: string; // email of the user, optional
  emailHash?: string; // SHA256 hashed email of the user, optional
  firstName?: string; // first name of the user, optional
  lastName?: string; // last name of the user, optional
  telephone?: string; // telephone number of the user, optional
  street?: string; // street address of the user, optional
  city?: string; // city of the user, optional
  postcode?: string; // postal code of the user, optional
  country?: string; // country of the user, optional
  type?: GtmUserType; // type of the user (e.g. B2B or B2C), optional
  status: GtmUserStatus; // status of the user (e.g. visitor or customer)
  group?: string; // group of the user, optional
};
```

## GtmUserEntryInfoType

The object represents information about the user in registration and login events.

```ts
export type GtmUserEntryInfoType = {
  id?: string; // ID of the user, optional
  email?: string; // email of the user, optional
  firstName?: string; // first name of the user, optional
  lastName?: string; // last name of the user, optional
  loginType?: TypeLoginTypeEnum; // the way the user logged in (e.g. web or a social network), optional
  externalId?: string | null; // ID of the user in the social network used for the login, optional
  companyName: string | undefined; // company name of the user, undefined for a user without a company
  companyNumber: string | undefined; // company number of the user, undefined for a user without a company
  companyVatNumber: string | undefined; // company VAT number of the user, undefined for a user without a company
  newsletterSubscription: boolean; // whether the user is subscribed to the newsletter
};
```

## GtmConsentInfoType

The object represents a user's consent for tracking in different categories.

```ts
export type GtmConsentInfoType = {
  statistics: GtmConsent; // user consent status for statistics tracking
  marketing: GtmConsent; // user consent status for marketing tracking
  preferences: GtmConsent; // user consent status for preference tracking
};
```

## GtmProductInterface

The interface represents information about a product. It is extended for specific cases of products, such as listed products or cart items.

```ts
export type GtmProductInterface = {
  id: number; // product ID
  name: string; // product name
  availability: string; // product availability status
  flags: string[]; // array of product flags
  priceWithoutVat: number | null; // product price without VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
  priceWithVat: number | null; // product price with VAT, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
  vatAmount: number | null; // VAT amount, null when the price is hidden (the user cannot see prices or the product is sold upon inquiry)
  sku: string; // product catalog number
  url: string; // product URL
  brand: string | undefined; // product brand name, undefined for a product without a brand
  categories: string[]; // array of product categories
  productType: GtmProductType; // type of the product, gift vouchers are reported as "voucher"
  imageUrl?: string; // optional product image URL
};
```

## GtmProductType

The type represents the kind of the product in the data layer.

```ts
export type GtmProductType = 'product' | 'service' | 'voucher';
```

## GtmListedProductType

Type that extends GtmProductInterface and adds an optional listIndex property, which represents the index of the product in a list (such as search results).

```ts
export type GtmListedProductType = GtmProductInterface & {
  listIndex?: number; // index of the product in a list (e.g., search results)
};
```

## GtmCartItemType

Type that extends GtmListedProductType and adds a required quantity property, representing the product quantity in the cart. GtmListedProductType, as described above, extends GtmProductInterface and adds an optional listIndex property. Therefore, GtmCartItemType includes all properties defined in GtmProductInterface, GtmListedProductType, and adds the quantity property.

```ts
export type GtmCartItemType = GtmListedProductType & {
  quantity: number; // product quantity in the cart
  variant?: string; // parameters of the variant (e.g. Color: red; Size: 60 cm), not filled for other products
};
```

## GtmServiceCartItemType

Type that represents an additional service of the products in the cart. It does not extend GtmProductInterface, so it contains only the properties below.

```ts
export type GtmServiceCartItemType = {
  id: number; // ID of the additional service
  sku: string; // catalog number of the additional service
  productType: 'service'; // distinguishes the additional service from the products
  name: string; // name of the additional service
  sourceProductIds: number[]; // IDs of the products the additional service was ordered with
  priceWithoutVat: number | null; // price of the additional service without VAT, null when prices are hidden for the user
  priceWithVat: number | null; // price of the additional service with VAT, null when prices are hidden for the user
  quantity: number; // quantity of the additional service
};
```

## GtmCartProductOrServiceType

One item of the `products` array in the events related to the cart and order, either a product or an additional service.

```ts
export type GtmCartProductOrServiceType = GtmCartItemType | GtmServiceCartItemType;
```

## GtmShippingInfoType

Type that represents extra transport details.

```ts
export type GtmShippingInfoType = {
  transportDetail: string | undefined; // the name and address of the selected pickup place with the country code (e.g. CZ), undefined for a transport without a pickup place
  transportExtra: string[]; // array of extra transport details
};
```

## SPECIAL_ARTICLE_GTM_TYPES

Configuration object that maps specific article slugs to their corresponding GTM page types. This is used for articles that require special GTM tracking beyond the default `article_detail` type.

```ts
export const SPECIAL_ARTICLE_GTM_TYPES = Object.freeze({
  '/about-us': GtmPageType.about, // English "About Us" page
  '/o-nas': GtmPageType.about,    // Czech "About Us" page
} as const);
```

### Usage

The configuration is used by `getSpecialArticleGtmType()` function to determine if an article slug corresponds to a special GTM page type:

```ts
const gtmType = getSpecialArticleGtmType('/about-us'); // Returns GtmPageType.about
const gtmType = getSpecialArticleGtmType('/regular-article'); // Returns null
```

### Current Mappings

| Article Slug | GTM Page Type | Description |
|-------------|---------------|-------------|
| `/about-us` | `about` | English "About Us" page |
| `/o-nas` | `about` | Czech "About Us" page |

### For Administrators

⚠️ **Important**: When you change article slugs in the admin interface, you **must** contact your developer to update this configuration to maintain correct GTM tracking.

#### Steps when changing article slugs:

1. **Before changing** - Note down the current slug
2. **After changing** - Contact developer with:
   - Old slug (e.g., `/about-us`)
   - New slug (e.g., `/about-company`)
   - Required GTM type (e.g., `about`)

### For Developers

#### Adding new special article types:

1. Add the GTM page type to `GtmPageType` enum (if not already present)
2. Add the mapping to `SPECIAL_ARTICLE_GTM_TYPES` in `gtm/types/objects.ts`
3. Test the integration on both domains/languages
4. Update this documentation
