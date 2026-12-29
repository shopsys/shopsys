export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** Represents and encapsulates an ISO-8601 encoded UTC date-time value */
  DateTime: { input: string; output: string; }
  /** Represents and encapsulates a file upload */
  FileUpload: { input: File; output: File; }
  Money: { input: string; output: string; }
  /** Represents and encapsulates a string for password */
  Password: { input: string; output: string; }
  /** Represents and encapsulates an ISO-8601 encoded UTC date-time value */
  Uuid: { input: string; output: string; }
};

export type TypeAddNewCustomerUserDataInput = {
  /** Customer user email. */
  email: Scalars['String']['input'];
  /** Customer user first name */
  firstName: Scalars['String']['input'];
  /** Customer user last name */
  lastName: Scalars['String']['input'];
  /** Whether customer user should receive newsletters or not */
  newsletterSubscription: Scalars['Boolean']['input'];
  /** Customer user role group uuid. */
  roleGroupUuid: Scalars['Uuid']['input'];
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

export type TypeAddOrderItemsToCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Order urlHash as a proof of access to the order for anonymous customers */
  orderUrlHash?: InputMaybe<Scalars['String']['input']>;
  /** UUID of the order based on which the cart should be prefilled */
  orderUuid: Scalars['Uuid']['input'];
  /** Information if the prefilled cart should be merged with the current cart */
  shouldMerge?: InputMaybe<Scalars['Boolean']['input']>;
};

export type TypeAddProductResult = {
  __typename?: 'AddProductResult';
  addedQuantity: Scalars['Int']['output'];
  cartItem: TypeCartItem;
  isNew: Scalars['Boolean']['output'];
  notOnStockQuantity: Scalars['Int']['output'];
};

export type TypeAddToCartInput = {
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** True if quantity should be set no matter the current state of the cart. False if quantity should be added to the already existing same item in the cart */
  isAbsoluteQuantity?: InputMaybe<Scalars['Boolean']['input']>;
  /** Product UUID */
  productUuid: Scalars['Uuid']['input'];
  /** Item quantity */
  quantity: Scalars['Int']['input'];
};

export type TypeAddToCartResult = {
  __typename?: 'AddToCartResult';
  addProductResult: TypeAddProductResult;
  cart: TypeCart;
};

/** Represents an additional service offered with a product */
export type TypeAdditionalService = {
  __typename?: 'AdditionalService';
  /** Catalog number of the additional service */
  catnum: Scalars['String']['output'];
  /** By how many working days the additional service extends the estimated delivery time of the order */
  deliveryDaysExtension: Maybe<Scalars['Int']['output']>;
  /** Description of the additional service */
  description: Maybe<Scalars['String']['output']>;
  /** Additional service id */
  id: Scalars['Int']['output'];
  /** Additional service image */
  mainImage: Maybe<TypeImage>;
  /** Name of the additional service */
  name: Scalars['String']['output'];
  /** Price of the additional service for one unit of the product it accompanies */
  price: TypePrice;
  /** UUID of the additional service */
  uuid: Scalars['Uuid']['output'];
};


/** Represents an additional service offered with a product */
export type TypeAdditionalServiceMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type TypeAdvert = {
  /** Restricted categories of the advert (the advert is shown in these categories only) */
  categories: Array<TypeCategory>;
  /** Name of advert */
  name: Scalars['String']['output'];
  /** Position of advert */
  positionName: Scalars['String']['output'];
  /** Type of advert */
  type: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeAdvertCode = TypeAdvert & {
  __typename?: 'AdvertCode';
  /** Restricted categories of the advert (the advert is shown in these categories only) */
  categories: Array<TypeCategory>;
  /** Advert code */
  code: Scalars['String']['output'];
  /** Name of advert */
  name: Scalars['String']['output'];
  /** Position of advert */
  positionName: Scalars['String']['output'];
  /** Type of advert */
  type: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeAdvertImage = TypeAdvert & {
  __typename?: 'AdvertImage';
  /** Restricted categories of the advert (the advert is shown in these categories only) */
  categories: Array<TypeCategory>;
  /** Advert images */
  images: Array<TypeImage>;
  /** Advert link */
  link: Maybe<Scalars['String']['output']>;
  /** Adverts first image by params */
  mainImage: Maybe<TypeImage>;
  /** Name of advert */
  name: Scalars['String']['output'];
  /** Position of advert */
  positionName: Scalars['String']['output'];
  /** Type of advert */
  type: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeAdvertImageImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


export type TypeAdvertImageMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type TypeAdvertPosition = {
  __typename?: 'AdvertPosition';
  /** Description of advert position */
  description: Scalars['String']['output'];
  /** Position of advert */
  positionName: Scalars['String']['output'];
};

/** Gift voucher applied as a form of payment */
export type TypeAppliedGiftVoucher = {
  __typename?: 'AppliedGiftVoucher';
  /** Code of the gift voucher */
  code: Scalars['String']['output'];
  /** Name of the purchased gift voucher product the voucher was generated from */
  productName: Maybe<Scalars['String']['output']>;
  /** Date and time until the gift voucher is valid */
  validUntil: Scalars['DateTime']['output'];
  /** Value of the gift voucher including VAT */
  valueWithVat: Scalars['Money']['output'];
  /** Value of the gift voucher excluding VAT, calculated using the VAT rate of the purchased gift voucher product */
  valueWithoutVat: Scalars['Money']['output'];
};

export type TypeApplyCodeToCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Discount coupon or gift voucher code to be applied */
  code: Scalars['String']['input'];
};

/** A connection to a list of items. */
export type TypeArticleConnection = {
  __typename?: 'ArticleConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeArticleEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of articles */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeArticleEdge = {
  __typename?: 'ArticleEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeNotBlogArticleInterface>;
};

/** Represents entity that is considered to be an article on the eshop */
export type TypeArticleInterface = {
  breadcrumb: Array<TypeLink>;
  name: Scalars['String']['output'];
  seo: TypeSeoAttributes;
  slug: Scalars['String']['output'];
  text: Maybe<Scalars['String']['output']>;
  uuid: Scalars['Uuid']['output'];
};

export type TypeArticleLink = TypeNotBlogArticleInterface & {
  __typename?: 'ArticleLink';
  /** Creation date time of the article link */
  createdAt: Scalars['DateTime']['output'];
  /** If the the article should be open in a new tab */
  external: Scalars['Boolean']['output'];
  /** Name of article link, used as anchor text */
  name: Scalars['String']['output'];
  /** Placement of the article link */
  placement: Scalars['String']['output'];
  /** Destination url of article link */
  url: Scalars['String']['output'];
  /** UUID of the article link */
  uuid: Scalars['Uuid']['output'];
};

/** Possible placements of an article (used as an input for 'articles' query) */
export enum TypeArticlePlacementTypeEnum {
  /** Articles in 1st footer column */
  Footer1 = 'footer1',
  /** Articles in 2nd footer column */
  Footer2 = 'footer2',
  /** Articles in 3rd footer column */
  Footer3 = 'footer3',
  /** Articles in 4th footer column */
  Footer4 = 'footer4',
  /** Articles without specific placement */
  None = 'none'
}

export type TypeArticleSite = TypeArticleInterface & TypeBreadcrumb & TypeNotBlogArticleInterface & TypeSeo & TypeSlug & {
  __typename?: 'ArticleSite';
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Date and time of the article creation */
  createdAt: Scalars['DateTime']['output'];
  /** If the the article should be open in a new tab */
  external: Scalars['Boolean']['output'];
  /** The article image */
  mainImage: Maybe<TypeImage>;
  /** Date and time of the last article modification */
  modifiedAt: Maybe<Scalars['DateTime']['output']>;
  /** Name of article */
  name: Scalars['String']['output'];
  /** Placement of article */
  placement: Scalars['String']['output'];
  /** Actual publication date of the article */
  publishDate: Maybe<Scalars['DateTime']['output']>;
  /** SEO attributes of the article page */
  seo: TypeSeoAttributes;
  /** Article URL slug */
  slug: Scalars['String']['output'];
  /** Text of article */
  text: Maybe<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeArticleSiteMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type TypeAuthorizeMcpClientInput = {
  /** The client_id parameter of the authorization request */
  clientId: Scalars['String']['input'];
  /** The code_challenge parameter of the authorization request */
  codeChallenge: Scalars['String']['input'];
  /** The code_challenge_method parameter of the authorization request */
  codeChallengeMethod: Scalars['String']['input'];
  /** The redirect_uri parameter of the authorization request */
  redirectUri: Scalars['String']['input'];
  /** The response_type parameter of the authorization request */
  responseType: Scalars['String']['input'];
  /** The state parameter of the authorization request */
  state?: InputMaybe<Scalars['String']['input']>;
};

/** Autocomplete favorites data structure */
export type TypeAutocompleteFavorites = {
  __typename?: 'AutocompleteFavorites';
  /** Favorite brands for autocomplete */
  brands: Array<TypeBrand>;
  /** Favorite categories for autocomplete */
  categories: Array<TypeCategory>;
  /** Favorite products for autocomplete */
  products: Array<TypeProduct>;
};

/** Represents an availability */
export type TypeAvailability = {
  __typename?: 'Availability';
  /** Localized availability name (domain dependent) */
  name: Scalars['String']['output'];
  /** Availability status in a format suitable for usage in the code */
  status: TypeAvailabilityStatusEnum;
};

/** Product Availability statuses */
export enum TypeAvailabilityStatusEnum {
  /** Product availability status for electronically delivered products */
  Digital = 'Digital',
  /** Product is out of stock with a known expected restocking date */
  ExpectedRestock = 'ExpectedRestock',
  /** Product availability status in stock */
  InStock = 'InStock',
  /** Product availability status out of stock */
  OutOfStock = 'OutOfStock'
}

/** Represents a basic interface for a customer user */
export type TypeBaseCustomerUser = {
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeBlogArticle = TypeArticleInterface & TypeBreadcrumb & TypeHreflang & TypeSeo & TypeSlug & {
  __typename?: 'BlogArticle';
  /** The author of the blog article */
  author: Maybe<TypeBlogArticleAuthor>;
  /** The list of the blog article visible categories */
  blogCategories: Array<TypeBlogCategory>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Date and time of the blog article creation */
  createdAt: Scalars['DateTime']['output'];
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** ID of blog article */
  id: Scalars['Int']['output'];
  /** Blog article images */
  images: Array<TypeImage>;
  /** The blog article absolute URL */
  link: Scalars['String']['output'];
  /** The UUID of the main blog category of the blog article */
  mainBlogCategoryUuid: Scalars['Uuid']['output'];
  /** Blog article image by params */
  mainImage: Maybe<TypeImage>;
  /** Date and time of the last article modification */
  modifiedAt: Maybe<Scalars['DateTime']['output']>;
  /** The blog article title */
  name: Scalars['String']['output'];
  /** The blog article perex */
  perex: Maybe<Scalars['String']['output']>;
  /** Date and time of the blog article publishing */
  publishDate: Maybe<Scalars['DateTime']['output']>;
  /** SEO attributes of the blog article page */
  seo: TypeSeoAttributes;
  /** The blog article URL slug */
  slug: Scalars['String']['output'];
  /** The blog article status (draft, preview, published) */
  status: Scalars['String']['output'];
  /** The blog article text */
  text: Maybe<Scalars['String']['output']>;
  /** The blog article UUID */
  uuid: Scalars['Uuid']['output'];
  /** Indicates whether the blog article is displayed on homepage */
  visibleOnHomepage: Scalars['Boolean']['output'];
};


export type TypeBlogArticleImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


export type TypeBlogArticleMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type TypeBlogArticleAuthor = {
  __typename?: 'BlogArticleAuthor';
  /** The blog article author description */
  description: Maybe<Scalars['String']['output']>;
  /** The blog article author job title */
  jobTitle: Maybe<Scalars['String']['output']>;
  /** The blog article author image */
  mainImage: Maybe<TypeImage>;
  /** The blog article author name */
  name: Scalars['String']['output'];
  /** The blog article author UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeBlogArticleAuthorMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** A connection to a list of items. */
export type TypeBlogArticleConnection = {
  __typename?: 'BlogArticleConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeBlogArticleEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of the blog articles */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeBlogArticleEdge = {
  __typename?: 'BlogArticleEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeBlogArticle>;
};

export type TypeBlogCategory = TypeBreadcrumb & TypeHreflang & TypeSeo & TypeSlug & {
  __typename?: 'BlogCategory';
  /** Total count of blog articles in this category */
  articlesTotalCount: Scalars['Int']['output'];
  /** Paginated blog articles of the given blog category */
  blogArticles: TypeBlogArticleConnection;
  /** Tho whole blog categories tree (used for blog navigation rendering) */
  blogCategoriesTree: Array<TypeBlogCategory>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** The blog category children */
  children: Array<TypeBlogCategory>;
  /** The blog category description */
  description: Maybe<Scalars['String']['output']>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** The blog category absolute URL */
  link: Scalars['String']['output'];
  /** Blog category image */
  mainImage: Maybe<TypeImage>;
  /** The blog category name */
  name: Scalars['String']['output'];
  /** The blog category parent */
  parent: Maybe<TypeBlogCategory>;
  /** SEO attributes of the blog category page */
  seo: TypeSeoAttributes;
  /** The blog category URL slug */
  slug: Scalars['String']['output'];
  /** The blog category UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeBlogCategoryBlogArticlesArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  onlyHomepageArticles?: InputMaybe<Scalars['Boolean']['input']>;
};


export type TypeBlogCategoryMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** Represents a brand */
export type TypeBrand = TypeBreadcrumb & TypeHreflang & TypeProductListable & TypeSeo & TypeSlug & {
  __typename?: 'Brand';
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Brand description */
  description: Maybe<Scalars['String']['output']>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** ID of category */
  id: Scalars['Int']['output'];
  /** Brand images */
  images: Array<TypeImage>;
  /** Brand main URL */
  link: Scalars['String']['output'];
  /** Brand image by params */
  mainImage: Maybe<TypeImage>;
  /** Brand name */
  name: Scalars['String']['output'];
  /** Paginated and ordered products of brand */
  products: TypeProductConnection;
  /** SEO attributes of the brand page */
  seo: TypeSeoAttributes;
  /** Brand URL slug */
  slug: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


/** Represents a brand */
export type TypeBrandImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a brand */
export type TypeBrandMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a brand */
export type TypeBrandProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  brandSlug: InputMaybe<Scalars['String']['input']>;
  categorySlug: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  flagSlug: InputMaybe<Scalars['String']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
};

/** Brand filter option */
export type TypeBrandFilterOption = {
  __typename?: 'BrandFilterOption';
  /** Brand */
  brand: TypeBrand;
  /** Count of products that will be filtered if this filter option is applied. */
  count: Scalars['Int']['output'];
  /** If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result. */
  isAbsolute: Scalars['Boolean']['output'];
};

/** Represents entity able to return breadcrumb */
export type TypeBreadcrumb = {
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
};

export type TypeCart = {
  __typename?: 'Cart';
  /** Applied gift vouchers if provided */
  giftVouchers: Array<TypeAppliedGiftVoucher>;
  /** Applied gift vouchers exceed the amount payable by them (total price without gift voucher products), so the order cannot be completed */
  giftVouchersExceedPayableAmount: Scalars['Boolean']['output'];
  /** Whether the applied gift vouchers cover the whole amount to pay */
  isNothingLeftToPay: Scalars['Boolean']['output'];
  /** All items in the cart */
  items: Array<TypeCartItem>;
  modifications: TypeCartModificationsResult;
  /** Selected payment if payment provided */
  payment: Maybe<TypePayment>;
  /** Selected bank swift code of goPay payment bank transfer */
  paymentGoPayBankSwift: Maybe<Scalars['String']['output']>;
  /** Applied promo codes if provided */
  promoCodes: Array<TypePromoCode>;
  /** Remaining amount for free transport and payment; null = transport cannot be free. Amount is with VAT if input price type is set to price with vat and vice versa. */
  remainingAmountForFreeTransport: Maybe<Scalars['Money']['output']>;
  /** Total price with VAT reduced by applied gift vouchers, never below zero */
  remainingAmountToPay: Scalars['Money']['output'];
  /** Total items price with VAT reduced by applied gift vouchers, never below zero, excluding the transport and payment selected in a later order step */
  remainingItemsAmountToPay: Scalars['Money']['output'];
  /** Manually removed gifts that are still available for this cart and can be restored */
  removedProductGifts: Array<TypeCartRemovedProductGift>;
  /** Rounding amount if payment has rounding allowed */
  roundingPrice: Maybe<TypePrice>;
  /** Selected pickup place identifier if provided */
  selectedPickupPlaceIdentifier: Maybe<Scalars['String']['output']>;
  /** Total of all discounts (product price adjustments discounts + promo code discounts) */
  totalDiscountPrice: TypePrice;
  /** Total items price (excluding transport and payment) */
  totalItemsPrice: TypePrice;
  /** Total items price (excluding transport and payment) before any discounts are applied */
  totalItemsPriceBeforeDiscount: TypePrice;
  /** Total price including transport and payment */
  totalPrice: TypePrice;
  /** Total discount from product special prices (price list prices, or X+Y promotion). Difference between basic and selling prices */
  totalProductPriceAdjustmentsDiscount: TypePrice;
  /** Selected transport if transport provided */
  transport: Maybe<TypeTransport>;
  /** UUID of the cart, null for authenticated user */
  uuid: Maybe<Scalars['Uuid']['output']>;
};

export type TypeCartGiftVoucherModificationsResult = {
  __typename?: 'CartGiftVoucherModificationsResult';
  noLongerApplicableGiftVouchers: Array<Scalars['String']['output']>;
};

export type TypeCartInput = {
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

/** Represent one item in the cart */
export type TypeCartItem = {
  __typename?: 'CartItem';
  /** Additional services chosen for the cart item */
  additionalServices: Array<TypeAdditionalService>;
  /** Quantity of free items from X+Y promotion */
  freeQuantity: Scalars['Int']['output'];
  /** Product in the cart */
  product: TypeProduct;
  /** Quantity of items in the cart */
  quantity: Scalars['Int']['output'];
  /** Cart items related to this cart item (e.g. gifts of a product item) */
  relatedItems: Array<TypeCartItem>;
  /** Cart item type */
  type: TypeCartItemTypeEnum;
  /** Cart item UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeCartItemModificationsResult = {
  __typename?: 'CartItemModificationsResult';
  cartItemsWithChangedQuantity: Array<TypeCartItem>;
  cartItemsWithModifiedAdditionalServicePrices: Array<TypeCartItem>;
  cartItemsWithModifiedPrice: Array<TypeCartItem>;
  cartItemsWithRemovedAdditionalServices: Array<TypeCartItem>;
  noLongerListableCartItems: Array<TypeCartItem>;
};

/** One of possible types of the cart item */
export enum TypeCartItemTypeEnum {
  Product = 'product',
  ProductGift = 'productGift'
}

export type TypeCartModificationsResult = {
  __typename?: 'CartModificationsResult';
  giftVoucherModifications: TypeCartGiftVoucherModificationsResult;
  itemModifications: TypeCartItemModificationsResult;
  multipleAddedProductModifications: TypeCartMultipleAddedProductModificationsResult;
  paymentModifications: TypeCartPaymentModificationsResult;
  promoCodeModifications: TypeCartPromoCodeModificationsResult;
  someProductWasRemovedFromEshop: Scalars['Boolean']['output'];
  transportModifications: TypeCartTransportModificationsResult;
};

export type TypeCartMultipleAddedProductModificationsResult = {
  __typename?: 'CartMultipleAddedProductModificationsResult';
  /** Names of all order items that could not be added to the cart, including the items whose product is no longer available */
  notAddedProductNames: Array<Scalars['String']['output']>;
};

export type TypeCartPaymentModificationsResult = {
  __typename?: 'CartPaymentModificationsResult';
  paymentPriceChanged: Scalars['Boolean']['output'];
  paymentUnavailable: Scalars['Boolean']['output'];
};

export type TypeCartPromoCodeModificationsResult = {
  __typename?: 'CartPromoCodeModificationsResult';
  noLongerApplicablePromoCode: Array<Scalars['String']['output']>;
};

/** A manually removed gift that can be restored to the cart */
export type TypeCartRemovedProductGift = {
  __typename?: 'CartRemovedProductGift';
  /** Gift product to restore */
  giftProduct: TypeProduct;
  /** Product in the cart this removed gift belongs to */
  mainProduct: TypeProduct;
};

export type TypeCartTransportModificationsResult = {
  __typename?: 'CartTransportModificationsResult';
  personalPickupStoreUnavailable: Scalars['Boolean']['output'];
  transportPriceChanged: Scalars['Boolean']['output'];
  transportUnavailable: Scalars['Boolean']['output'];
  transportWeightLimitExceeded: Scalars['Boolean']['output'];
};

/** Represents a category */
export type TypeCategory = TypeBreadcrumb & TypeProductListable & TypeSeo & TypeSlug & {
  __typename?: 'Category';
  /** Automated filters for the category */
  automatedFilters: Array<TypeCategoryAutomatedFilterEnum>;
  /** Best selling products */
  bestsellers: Array<TypeProduct>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** All parent category names with their IDs and UUIDs */
  categoryHierarchy: Array<TypeCategoryHierarchyItem>;
  /** Descendant categories */
  children: Array<TypeCategory>;
  /** Localized category description (domain dependent) */
  description: Maybe<Scalars['String']['output']>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** ID of category */
  id: Scalars['Int']['output'];
  /** Category images */
  images: Array<TypeImage>;
  /** Category image by params */
  mainImage: Maybe<TypeImage>;
  /** Localized category name (domain dependent) */
  name: Scalars['String']['output'];
  /** Original category URL slug (for CategorySeoMixes slug of assigned category is returned, null is returned for regular category) */
  originalCategorySlug: Maybe<Scalars['String']['output']>;
  /** Ancestor category */
  parent: Maybe<TypeCategory>;
  /** Paginated and ordered products of category */
  products: TypeProductConnection;
  /** An array of links of prepared category SEO mixes of a given category */
  readyCategorySeoMixLinks: Array<TypeLink>;
  /** SEO attributes of the category page */
  seo: TypeSeoAttributes;
  /** Category URL slug */
  slug: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  /** Zbozi.cz category text assigned to the category */
  zboziCategory: Maybe<Scalars['String']['output']>;
};


/** Represents a category */
export type TypeCategoryImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a category */
export type TypeCategoryMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a category */
export type TypeCategoryProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  brandSlug: InputMaybe<Scalars['String']['input']>;
  categorySlug: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  flagSlug: InputMaybe<Scalars['String']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
};

/** Category automated filter types */
export enum TypeCategoryAutomatedFilterEnum {
  NewProducts = 'newProducts',
  OnStock = 'onStock',
  SpecialPrices = 'specialPrices'
}

/** A connection to a list of items. */
export type TypeCategoryConnection = {
  __typename?: 'CategoryConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeCategoryEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of categories */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeCategoryEdge = {
  __typename?: 'CategoryEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeCategory>;
};

export type TypeCategoryHierarchyItem = {
  __typename?: 'CategoryHierarchyItem';
  /** ID of the category */
  id: Scalars['Int']['output'];
  /** Localized category name (domain dependent) */
  name: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeChangeCompanyDataInput = {
  /** UUID */
  billingAddressUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Billing address city name (will be on the tax invoice) */
  city: Scalars['String']['input'];
  /** Determines whether the customer is a company or not. */
  companyCustomer?: InputMaybe<Scalars['Boolean']['input']>;
  /** The customer’s company name (required when companyCustomer is true) */
  companyName?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company identification number (required when companyCustomer is true) */
  companyNumber?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company tax number (required when companyCustomer is true) */
  companyTaxNumber?: InputMaybe<Scalars['String']['input']>;
  /** Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice) */
  country: Scalars['String']['input'];
  /** Billing address zip code (will be on the tax invoice) */
  postcode: Scalars['String']['input'];
  /** Billing address street name (will be on the tax invoice) */
  street: Scalars['String']['input'];
};

export type TypeChangePasswordInput = {
  /** Customer user email. */
  email: Scalars['String']['input'];
  /** New customer user password. */
  newPassword: Scalars['Password']['input'];
  /** Current customer user password. */
  oldPassword: Scalars['Password']['input'];
};

export type TypeChangePaymentInCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Selected bank swift code of goPay payment bank transfer */
  paymentGoPayBankSwift?: InputMaybe<Scalars['String']['input']>;
  /** UUID of a payment that should be added to the cart. If this is set to null, the payment is removed from the cart */
  paymentUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

export type TypeChangePaymentInOrderInput = {
  /** Order urlHash as a proof of access to the order for anonymous customers */
  orderUrlHash?: InputMaybe<Scalars['String']['input']>;
  /** Order identifier */
  orderUuid: Scalars['Uuid']['input'];
  /** Selected bank swift code of goPay payment bank transfer */
  paymentGoPayBankSwift?: InputMaybe<Scalars['String']['input']>;
  /** UUID of a payment that should be assigned to the order. */
  paymentUuid: Scalars['Uuid']['input'];
};

export type TypeChangePersonalDataInput = {
  /** Customer user first name */
  firstName: Scalars['String']['input'];
  /** Customer user last name */
  lastName: Scalars['String']['input'];
  /** Whether customer user should receive newsletters or not */
  newsletterSubscription: Scalars['Boolean']['input'];
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

export type TypeChangeTransportInCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Dates (YYYY-MM-DD) the selected pickup place of a carrier is closed on, so the expected delivery date is postponed to the first day the place is open; ignored for stores */
  pickupPlaceClosedDates: Array<Scalars['String']['input']>;
  /** The identifier of selected personal pickup place */
  pickupPlaceIdentifier?: InputMaybe<Scalars['String']['input']>;
  /** UUID of a transport that should be added to the cart. If this is set to null, the transport is removed from the cart */
  transportUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

/** Represents a company customer user */
export type TypeCompanyCustomerUser = TypeBaseCustomerUser & {
  __typename?: 'CompanyCustomerUser';
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** The customer’s company name (only when customer is a company) */
  companyName: Maybe<Scalars['String']['output']>;
  /** The customer’s company identification number (only when customer is a company) */
  companyNumber: Maybe<Scalars['String']['output']>;
  /** The customer’s company tax number (only when customer is a company) */
  companyTaxNumber: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeComplaint = {
  __typename?: 'Complaint';
  /** Number of the bank account if the resolution is money return */
  bankAccountNumber: Maybe<Scalars['String']['output']>;
  /** Date and time when the complaint was created */
  createdAt: Scalars['DateTime']['output'];
  /** City name for delivery */
  deliveryCity: Scalars['String']['output'];
  /** Company name for delivery */
  deliveryCompanyName: Maybe<Scalars['String']['output']>;
  /** Country for delivery */
  deliveryCountry: TypeCountry;
  /** First name of the contact person for delivery */
  deliveryFirstName: Scalars['String']['output'];
  /** Last name of the contact person for delivery */
  deliveryLastName: Scalars['String']['output'];
  /** Zip code for delivery */
  deliveryPostcode: Scalars['String']['output'];
  /** Street name for delivery */
  deliveryStreet: Scalars['String']['output'];
  /** Contact telephone number for delivery */
  deliveryTelephone: Maybe<Scalars['String']['output']>;
  /** Structured delivery telephone data with prefix and number */
  deliveryTelephoneData: Maybe<TypePhoneData>;
  /** The customer's email address */
  email: Scalars['String']['output'];
  /** All items in the complaint */
  items: Array<TypeComplaintItem>;
  /** Order or document number entered by customer (if the complaint was created without an order) */
  manualDocumentNumber: Maybe<Scalars['String']['output']>;
  /** Unique complaint number */
  number: Scalars['String']['output'];
  /** Order for which the complaint was created */
  order: Maybe<TypeOrder>;
  /** Resolution of the complaint preferred by the customer */
  preferredResolution: TypeComplaintResolution;
  /** Status of the complaint */
  status: Scalars['String']['output'];
  /** Type of the complaint status */
  statusType: TypeComplaintStatusEnum;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** A connection to a list of items. */
export type TypeComplaintConnection = {
  __typename?: 'ComplaintConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeComplaintEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of complaints */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeComplaintEdge = {
  __typename?: 'ComplaintEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeComplaint>;
};

/** Filter complaints */
export type TypeComplaintFilterInput = {
  /** Filter complaints created after this date */
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter complaints created before this date */
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter complaints by complaint number or product */
  search?: InputMaybe<Scalars['String']['input']>;
  /** Filter complaints by status codes */
  statusCodes?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type TypeComplaintInput = {
  /** Bank account number for money return */
  bankAccountNumber?: InputMaybe<Scalars['String']['input']>;
  /** Delivery address */
  deliveryAddress: TypeDeliveryAddressInput;
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** All items in the complaint */
  items: Array<TypeComplaintItemInput>;
  /** Order or document number (doesn't have to be from any existing order) */
  manualDocumentNumber?: InputMaybe<Scalars['String']['input']>;
  /** UUID of the order */
  orderUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Chosen resolution from complaintResolutionQuery */
  preferredResolution: Scalars['String']['input'];
};

export type TypeComplaintItem = {
  __typename?: 'ComplaintItem';
  /** Catalog number */
  catnum: Maybe<Scalars['String']['output']>;
  /** Description of the complaint order item */
  description: Scalars['String']['output'];
  /** Files attached to the complaint order item */
  files: Maybe<Array<TypeFile>>;
  /** Order item */
  orderItem: Maybe<TypeOrderItem>;
  /** Product of the order item */
  product: Maybe<TypeProduct>;
  /** Product name */
  productName: Scalars['String']['output'];
  /** Quantity of the order item */
  quantity: Scalars['Int']['output'];
  /** UUID of the complaint item */
  uuid: Scalars['Uuid']['output'];
};


export type TypeComplaintItemFilesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

export type TypeComplaintItemInput = {
  /** Description of the complaint item */
  description: Scalars['String']['input'];
  /** Files attached to the complaint item */
  files?: InputMaybe<Array<Scalars['FileUpload']['input']>>;
  /** Catalog number of the complaint item entered by customer (if the complaint is created without an order, otherwise, the catalog number is taken from the order item) */
  manualComplaintItemCatnum?: InputMaybe<Scalars['String']['input']>;
  /** Name of the complaint item entered by customer (if the complaint is created without an order, otherwise, the name is taken from the order item) */
  manualComplaintItemName?: InputMaybe<Scalars['String']['input']>;
  /** UUID of the order item */
  orderItemUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Quantity of the complaint item */
  quantity: Scalars['Int']['input'];
};

export type TypeComplaintResolution = {
  __typename?: 'ComplaintResolution';
  /** Localized name of the resolution */
  name: Scalars['String']['output'];
  /** Constant string value of the resolution */
  value: Scalars['String']['output'];
};

export type TypeComplaintStatus = {
  __typename?: 'ComplaintStatus';
  /** Complaint status code */
  code: Scalars['String']['output'];
  /** Localized complaint status name */
  name: Scalars['String']['output'];
  /** Complaint status type */
  type: TypeComplaintStatusEnum;
};

export type TypeComplaintStatusCount = {
  __typename?: 'ComplaintStatusCount';
  /** Number of complaints with the status */
  count: Scalars['Int']['output'];
  /** Complaint status */
  status: TypeComplaintStatus;
};

/** Status of complaint */
export enum TypeComplaintStatusEnum {
  /** In progress */
  InProgress = 'in_progress',
  /** New */
  New = 'new',
  /** Resolved */
  Resolved = 'resolved'
}

export type TypeContactFormInput = {
  /** Email address of the sender */
  email: Scalars['String']['input'];
  /** Message that will be sent to recipient */
  message: Scalars['String']['input'];
  /** Name of the sender */
  name: Scalars['String']['input'];
  /** Subject of the message */
  subject?: InputMaybe<Scalars['String']['input']>;
};

export type TypeCoordinates = {
  latitude: Scalars['Float']['input'];
  longitude: Scalars['Float']['input'];
};

/** Represents country */
export type TypeCountry = {
  __typename?: 'Country';
  /** Country code in ISO 3166-1 alpha-2 */
  code: Scalars['String']['output'];
  /** Localized country name */
  name: Scalars['String']['output'];
};

export type TypeCreateInquiryInput = {
  /** The customer’s company name */
  companyName?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company identification number */
  companyNumber?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company tax number */
  companyTaxNumber?: InputMaybe<Scalars['String']['input']>;
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** Customer user first name */
  firstName: Scalars['String']['input'];
  /** Customer user last name */
  lastName: Scalars['String']['input'];
  /** Customer's question or note to the inquiry product */
  note?: InputMaybe<Scalars['String']['input']>;
  /** Product UUID */
  productUuid: Scalars['Uuid']['input'];
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

export type TypeCreateOrderResult = {
  __typename?: 'CreateOrderResult';
  cart: Maybe<TypeCart>;
  order: Maybe<TypeOrder>;
  orderCreated: Scalars['Boolean']['output'];
};

export type TypeCreateWatchdogInput = {
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** Product UUID */
  productUuid: Scalars['Uuid']['input'];
};

/** Represents a currently logged company customer user */
export type TypeCurrentCompanyCustomerUser = TypeBaseCustomerUser & TypeCurrentCustomerUser & {
  __typename?: 'CurrentCompanyCustomerUser';
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** The customer’s company name (only when customer is a company) */
  companyName: Maybe<Scalars['String']['output']>;
  /** The customer’s company identification number (only when customer is a company) */
  companyNumber: Maybe<Scalars['String']['output']>;
  /** The customer’s company tax number (only when customer is a company) */
  companyTaxNumber: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Current login information */
  loginInfo: TypeLoginInfo;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Represents a common interface for a currently logged customer user (both company and regular) */
export type TypeCurrentCustomerUser = {
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Current login information */
  loginInfo: TypeLoginInfo;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Represents a currently logged regular customer user */
export type TypeCurrentRegularCustomerUser = TypeBaseCustomerUser & TypeCurrentCustomerUser & {
  __typename?: 'CurrentRegularCustomerUser';
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Current login information */
  loginInfo: TypeLoginInfo;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** A connection to a list of items. */
export type TypeCustomerUserProductReviewConnection = {
  __typename?: 'CustomerUserProductReviewConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeCustomerUserProductReviewEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of the customer user's reviews */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeCustomerUserProductReviewEdge = {
  __typename?: 'CustomerUserProductReviewEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeProductReview>;
};

/** Available customer user roles */
export enum TypeCustomerUserRoleEnum {
  RoleApiAll = 'ROLE_API_ALL',
  RoleApiCartAndOrderCreation = 'ROLE_API_CART_AND_ORDER_CREATION',
  RoleApiCompanyComplaintsView = 'ROLE_API_COMPANY_COMPLAINTS_VIEW',
  RoleApiCompanyOrdersView = 'ROLE_API_COMPANY_ORDERS_VIEW',
  RoleApiComplaintCreation = 'ROLE_API_COMPLAINT_CREATION',
  RoleApiCustomerSeesPrices = 'ROLE_API_CUSTOMER_SEES_PRICES',
  RoleApiCustomerSelfManage = 'ROLE_API_CUSTOMER_SELF_MANAGE',
  RoleApiManageCompanyData = 'ROLE_API_MANAGE_COMPANY_DATA',
  RoleApiManageCustomers = 'ROLE_API_MANAGE_CUSTOMERS'
}

export type TypeCustomerUserRoleGroup = {
  __typename?: 'CustomerUserRoleGroup';
  /** Customer user group name */
  name: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeDeliveryAddress = {
  __typename?: 'DeliveryAddress';
  /** Delivery address city name */
  city: Maybe<Scalars['String']['output']>;
  /** Delivery address company name */
  companyName: Maybe<Scalars['String']['output']>;
  /** Delivery address country */
  country: Maybe<TypeCountry>;
  /** Delivery address firstname */
  firstName: Maybe<Scalars['String']['output']>;
  /** Delivery address lastname */
  lastName: Maybe<Scalars['String']['output']>;
  /** Delivery address zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** Delivery address street name */
  street: Maybe<Scalars['String']['output']>;
  /** Delivery address telephone */
  telephone: Maybe<Scalars['String']['output']>;
  /** Delivery address phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeDeliveryAddressInput = {
  /** Delivery address city name */
  city: Scalars['String']['input'];
  /** Delivery address company name */
  companyName?: InputMaybe<Scalars['String']['input']>;
  /** Delivery address country */
  country: Scalars['String']['input'];
  /** Delivery address first name */
  firstName: Scalars['String']['input'];
  /** Delivery address last name */
  lastName: Scalars['String']['input'];
  /** Delivery address zip code */
  postcode: Scalars['String']['input'];
  /** Delivery address street name */
  street: Scalars['String']['input'];
  /** Delivery address telephone */
  telephone?: InputMaybe<TypePhoneDataInput>;
  /** UUID */
  uuid?: InputMaybe<Scalars['Uuid']['input']>;
};

export type TypeEditCustomerUserPersonalDataInput = {
  /** UUID */
  customerUserUuid: Scalars['Uuid']['input'];
  /** Customer user first name */
  firstName: Scalars['String']['input'];
  /** Customer user last name */
  lastName: Scalars['String']['input'];
  /** Whether customer user should receive newsletters or not */
  newsletterSubscription: Scalars['Boolean']['input'];
  /** Customer user role group uuid. */
  roleGroupUuid: Scalars['Uuid']['input'];
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

/** Represents a downloadable file */
export type TypeFile = {
  __typename?: 'File';
  /** Clickable text for a hyperlink */
  anchorText: Scalars['String']['output'];
  /** File extension */
  extension: Maybe<Scalars['String']['output']>;
  /** File size in bytes */
  filesize: Maybe<Scalars['Int']['output']>;
  /** Url to download the file */
  url: Scalars['String']['output'];
  /** Url to view the file in browser (available for images and PDF files) */
  viewUrl: Maybe<Scalars['String']['output']>;
};

/** Represents a flag */
export type TypeFlag = TypeBreadcrumb & TypeHreflang & TypeProductListable & TypeSeo & TypeSlug & {
  __typename?: 'Flag';
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Categories containing at least one product with flag */
  categories: Array<TypeCategory>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Localized flag name (domain dependent) */
  name: Scalars['String']['output'];
  /** Paginated and ordered products of flag */
  products: TypeProductConnection;
  /** Flag color in rgb format */
  rgbColor: Scalars['String']['output'];
  /** SEO attributes of the flag page */
  seo: TypeSeoAttributes;
  /** URL slug of flag */
  slug: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


/** Represents a flag */
export type TypeFlagCategoriesArgs = {
  productFilter: InputMaybe<TypeProductFilter>;
};


/** Represents a flag */
export type TypeFlagProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  brandSlug: InputMaybe<Scalars['String']['input']>;
  categorySlug: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  flagSlug: InputMaybe<Scalars['String']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
};

/** Flag filter option */
export type TypeFlagFilterOption = {
  __typename?: 'FlagFilterOption';
  /** Count of products that will be filtered if this filter option is applied. */
  count: Scalars['Int']['output'];
  /** Flag */
  flag: TypeFlag;
  /** If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result. */
  isAbsolute: Scalars['Boolean']['output'];
  /** Indicator whether the option is already selected (used for "ready category seo mixes") */
  isSelected: Scalars['Boolean']['output'];
};

export enum TypeFriendlyUrlRouteEnum {
  FrontArticleDetail = 'FRONT_ARTICLE_DETAIL',
  FrontBlogarticleDetail = 'FRONT_BLOGARTICLE_DETAIL',
  FrontBlogcategoryDetail = 'FRONT_BLOGCATEGORY_DETAIL',
  FrontBrandDetail = 'FRONT_BRAND_DETAIL',
  FrontCategorySeo = 'FRONT_CATEGORY_SEO',
  FrontFlagDetail = 'FRONT_FLAG_DETAIL',
  FrontProductDetail = 'FRONT_PRODUCT_DETAIL',
  FrontProductList = 'FRONT_PRODUCT_LIST',
  FrontStoresDetail = 'FRONT_STORES_DETAIL'
}

export type TypeGoPayBankSwift = {
  __typename?: 'GoPayBankSwift';
  /** large image url */
  imageLargeUrl: Scalars['String']['output'];
  /** normal image url */
  imageNormalUrl: Scalars['String']['output'];
  isOnline: Scalars['Boolean']['output'];
  /** Bank name */
  name: Scalars['String']['output'];
  /** Swift code */
  swift: Scalars['String']['output'];
};

export type TypeGoPayCreatePaymentSetup = {
  __typename?: 'GoPayCreatePaymentSetup';
  /** url of gopay embedJs file */
  embedJs: Scalars['String']['output'];
  /** redirect URL to payment gateway */
  gatewayUrl: Scalars['String']['output'];
  /** payment transaction identifier */
  goPayId: Scalars['String']['output'];
};

export type TypeGoPayPaymentMethod = {
  __typename?: 'GoPayPaymentMethod';
  /** Identifier of payment method */
  identifier: Scalars['String']['output'];
  /** URL to large size image of payment method */
  imageLargeUrl: Scalars['String']['output'];
  /** URL to normal size image of payment method */
  imageNormalUrl: Scalars['String']['output'];
  /** Name of payment method */
  name: Scalars['String']['output'];
  /** Group of payment methods */
  paymentGroup: Scalars['String']['output'];
};

/** Represents entity able to return alternate links for hreflang meta tags */
export type TypeHreflang = {
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
};

export type TypeHreflangLink = {
  __typename?: 'HreflangLink';
  /** URL for hreflang meta tag */
  href: Scalars['String']['output'];
  /** Language code for hreflang meta tag */
  hreflang: Scalars['String']['output'];
};

/** Represents an image */
export type TypeImage = {
  __typename?: 'Image';
  /** Name of the image usable as an alternative text */
  name: Maybe<Scalars['String']['output']>;
  /** URL address of the image */
  url: Scalars['String']['output'];
};

/** Represents an internal link */
export type TypeLink = {
  __typename?: 'Link';
  /** Clickable text for a hyperlink */
  name: Scalars['String']['output'];
  /** Target URL slug */
  slug: Scalars['String']['output'];
};

export type TypeLoginInfo = {
  __typename?: 'LoginInfo';
  /** The user ID in the service (facebook, google, etc.) used for login. Null for 'web' login type */
  externalId: Maybe<Scalars['String']['output']>;
  /** The type of login (web, facebook, google, etc.) */
  loginType: TypeLoginTypeEnum;
};

export type TypeLoginInput = {
  /** Uuid of the cart that should be merged to the cart of the user */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** The user email. */
  email: Scalars['String']['input'];
  /** The user password. */
  password: Scalars['Password']['input'];
  /** Uuids of product lists that should be merged to the product lists of the user */
  productListsUuids: Array<Scalars['Uuid']['input']>;
  /** A boolean pointer to indicate if the current customer user cart should be overwritten by the cart with cartUuid */
  shouldOverwriteCustomerUserCart: Scalars['Boolean']['input'];
};

export type TypeLoginResult = {
  __typename?: 'LoginResult';
  showCartMergeInfo: Scalars['Boolean']['output'];
  tokens: TypeToken;
};

/** One of the possible methods of the customer user login */
export enum TypeLoginTypeEnum {
  Admin = 'admin',
  Facebook = 'facebook',
  Google = 'google',
  Seznam = 'seznam',
  Web = 'web'
}

export type TypeMainBlogCategoryData = {
  __typename?: 'MainBlogCategoryData';
  /** Main image of the blog main category */
  mainBlogCategoryMainImage: Maybe<TypeImage>;
  /** Name of the blog main category */
  mainBlogCategoryName: Maybe<Scalars['String']['output']>;
  /** Absolute URL of the blog main category */
  mainBlogCategoryUrl: Maybe<Scalars['String']['output']>;
};

/** Represents a product */
export type TypeMainVariant = TypeBreadcrumb & TypeHreflang & TypeProduct & TypeSeo & TypeSlug & {
  __typename?: 'MainVariant';
  accessories: Array<TypeProduct>;
  /** Additional services offered with the product on the current domain */
  additionalServices: Array<TypeAdditionalService>;
  availability: TypeAvailability;
  /** Number of the stores where the product is available (null for main variants) */
  availableStoresCount: Maybe<Scalars['Int']['output']>;
  /** Brand of product */
  brand: Maybe<TypeBrand>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Product catalog number */
  catalogNumber: Scalars['String']['output'];
  /** List of categories */
  categories: Array<TypeCategory>;
  description: Maybe<Scalars['String']['output']>;
  /** EAN */
  ean: Maybe<Scalars['String']['output']>;
  /** Expected restocking date, filled whenever set and not passed yet */
  expectedRestockingDate: Maybe<Scalars['DateTime']['output']>;
  files: Array<TypeFile>;
  /** List of flags */
  flags: Array<TypeFlag>;
  /** The full name of the product, which consists of a prefix, name, and a suffix */
  fullName: Scalars['String']['output'];
  /** Gift price for the product when is as gift */
  giftPrice: TypeProductPrice;
  /** List of gift products */
  gifts: Array<TypeProduct>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Product id */
  id: Scalars['Int']['output'];
  /** Product images */
  images: Array<TypeImage>;
  /** Number of product images */
  imagesCount: Scalars['Int']['output'];
  /** Whether the product allows purchasing more items than are currently in stock */
  isAllowedNegativeStock: Scalars['Boolean']['output'];
  /** Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied */
  isCurrentlyOutOfStock: Scalars['Boolean']['output'];
  isInquiryType: Scalars['Boolean']['output'];
  isMainVariant: Scalars['Boolean']['output'];
  /** Whether a cart containing this product is limited to personal pickup transports */
  isPersonalPickupOnly: Scalars['Boolean']['output'];
  isSellingDenied: Scalars['Boolean']['output'];
  isVisible: Scalars['Boolean']['output'];
  /** Product link */
  link: Scalars['String']['output'];
  /** Main category of the product */
  mainCategory: Maybe<TypeCategory>;
  /** Product image by params */
  mainImage: Maybe<TypeImage>;
  /** Localized product name (domain dependent) */
  name: Scalars['String']['output'];
  /** Name prefix */
  namePrefix: Maybe<Scalars['String']['output']>;
  /** Name suffix */
  nameSuffix: Maybe<Scalars['String']['output']>;
  orderingPriority: Scalars['Int']['output'];
  parameters: Array<TypeParameter>;
  /** Product part number */
  partNumber: Maybe<Scalars['String']['output']>;
  /** Product price */
  price: TypeProductPrice;
  productType: TypeProductTypeEnum;
  productVideos: Array<TypeVideoToken>;
  /** Quantity required to qualify for the buy X + Y free promotion (null when not set) */
  promotionBuyQuantity: Maybe<Scalars['Int']['output']>;
  /** Quantity given for free in the buy X + Y free promotion (null when not set) */
  promotionFreeQuantity: Maybe<Scalars['Int']['output']>;
  /** List of related products */
  relatedProducts: Array<TypeProduct>;
  /** Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain */
  reviews: Maybe<TypeProductReviewConnection>;
  /** Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant */
  reviewsSummary: Maybe<TypeProductReviewsSummary>;
  /** SEO attributes of the product page */
  seo: TypeSeoAttributes;
  /** Localized product short description (domain dependent) */
  shortDescription: Maybe<Scalars['String']['output']>;
  /** Product URL slug */
  slug: Scalars['String']['output'];
  /** Count of quantity on stock */
  stockQuantity: Maybe<Scalars['Int']['output']>;
  unit: TypeUnit;
  /** List of product's unique selling propositions */
  usps: Array<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  variants: Array<TypeVariant>;
  /** Number of visible variants */
  variantsCount: Scalars['Int']['output'];
  vatPercent: Scalars['String']['output'];
  /** Zbozi.cz category text assigned to the product main category */
  zboziCategory: Maybe<Scalars['String']['output']>;
};


/** Represents a product */
export type TypeMainVariantImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeMainVariantImagesCountArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeMainVariantMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeMainVariantReviewsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode?: InputMaybe<TypeProductReviewOrderingModeEnum>;
};

export type TypeMcpClient = {
  __typename?: 'McpClient';
  /** Name of the AI agent as it introduced itself, it is not verified */
  name: Scalars['String']['output'];
  /** URI the customer is redirected to after granting or denying the access */
  redirectUri: Scalars['String']['output'];
};

export type TypeMcpConnection = {
  __typename?: 'McpConnection';
  /** Name of the AI agent as it introduced itself, it is not verified */
  clientName: Scalars['String']['output'];
  /** Date and time when the customer granted the access */
  createdAt: Scalars['DateTime']['output'];
  /** UUID of the connection */
  uuid: Scalars['Uuid']['output'];
};

export type TypeMutation = {
  __typename?: 'Mutation';
  /** Add new customer user to customer */
  AddNewCustomerUser: TypeBaseCustomerUser;
  /** Fills cart based on a given order, possibly merging it with the current cart */
  AddOrderItemsToCart: TypeCart;
  /** Adds a product to a product list */
  AddProductToList: TypeProductList;
  /** Add product to cart for future checkout */
  AddToCart: TypeAddToCartResult;
  /** Apply a code as either a promo code or a gift voucher, whichever it matches */
  ApplyCodeToCart: TypeCart;
  /** Grants the AI agent (MCP client) access to the logged-in customer's account and returns the URL the customer is redirected to */
  AuthorizeMcpClient: Scalars['String']['output'];
  /** Changes customer user company data */
  ChangeCompanyData: TypeCurrentCustomerUser;
  /** Changes customer user password */
  ChangePassword: TypeCurrentCustomerUser;
  /** Add a payment to the cart, or remove a payment from the cart */
  ChangePaymentInCart: TypeCart;
  /** change payment in an order after the order creation (available for unpaid GoPay orders only) */
  ChangePaymentInOrder: TypeOrder;
  /** Changes customer user personal data */
  ChangePersonalData: TypeCurrentCustomerUser;
  /** Add a transport to the cart, or remove a transport from the cart */
  ChangeTransportInCart: TypeCart;
  /** Confirm withdrawal from contract for a guest order using the hash received by email, returns the order urlHash */
  ConfirmOrderWithdrawalRequest: Scalars['String']['output'];
  /** Send message to the site owner */
  ContactForm: Scalars['Boolean']['output'];
  /** Create a new complaint */
  CreateComplaint: TypeComplaint;
  /** Create a new delivery address */
  CreateDeliveryAddress: Array<TypeDeliveryAddress>;
  /** Send the inquiry for the product */
  CreateInquiry: Scalars['Boolean']['output'];
  /** Creates complete order with products and addresses */
  CreateOrder: TypeCreateOrderResult;
  /** Create a new product review that will be published after moderation */
  CreateProductReview: TypeProductReview;
  /** Create a new watchdog or update validity of the current one */
  CreateWatchdog: Scalars['Boolean']['output'];
  /** Delete delivery address by Uuid */
  DeleteDeliveryAddress: Array<TypeDeliveryAddress>;
  /** edit customer user to customer */
  EditCustomerUserPersonalData: TypeBaseCustomerUser;
  /** Edit delivery address by Uuid */
  EditDeliveryAddress: Array<TypeDeliveryAddress>;
  /** Login user and return login result data (consisting of access and refresh tokens, and information about cart merge) */
  Login: TypeLoginResult;
  /** Exchange one-time token for access and refresh tokens */
  LoginViaExchangeToken: TypeToken;
  /** Logout user */
  Logout: Scalars['Boolean']['output'];
  /** Moves a product to another position in a product list */
  MoveProductInList: TypeProductList;
  /** Subscribe for e-mail newsletter */
  NewsletterSubscribe: Scalars['Boolean']['output'];
  /** Request withdrawal from contract for an order. For orders of registered customers the withdrawal request is created directly, for guest orders a confirmation email is sent to the order email */
  OrderWithdrawalRequest: Scalars['Boolean']['output'];
  /** Pay order(create payment transaction in payment gateway) and get payment setup data for redirect or creating JS payment gateway layer */
  PayOrder: TypePaymentSetupCreationData;
  /** Send a product question to the customer and the shop operator */
  ProductQuestion: Scalars['Boolean']['output'];
  /** Recover password using hash required from RequestPasswordRecovery */
  RecoverPassword: TypeLoginResult;
  /** Refreshes access and refresh tokens */
  RefreshTokens: TypeToken;
  /** Register new customer user */
  Register: TypeLoginResult;
  /** Register new customer user using an order data */
  RegisterByOrder: TypeLoginResult;
  /** Remove an applied discount coupon or gift voucher code from the cart */
  RemoveCodeFromCart: TypeCart;
  /** delete customer user */
  RemoveCustomerUser: Scalars['Boolean']['output'];
  /** Remove product from cart */
  RemoveFromCart: TypeCart;
  /** Removes a product from a product list */
  RemoveProductFromList: Maybe<TypeProductList>;
  /** Removes the product list */
  RemoveProductList: Maybe<TypeProductList>;
  /** Request password recovery - email with hash will be sent */
  RequestPasswordRecovery: Scalars['String']['output'];
  /** Request access to personal data */
  RequestPersonalDataAccess: TypePersonalDataPage;
  /** Restore a manually removed gift that is still available for the cart */
  RestoreCartGift: TypeCart;
  /** Revokes the access of an AI agent (MCP client) to the logged-in customer's account */
  RevokeMcpConnection: Scalars['Boolean']['output'];
  /** Set the chosen additional services of a cart item */
  SetCartItemAdditionalServices: TypeCart;
  /** Set default delivery address by Uuid */
  SetDefaultDeliveryAddress: TypeCurrentCustomerUser;
  /** check payment status of order after callback from payment service */
  UpdatePaymentStatus: TypeUpdatePaymentStatusResult;
};


export type TypeMutationAddNewCustomerUserArgs = {
  input: TypeAddNewCustomerUserDataInput;
};


export type TypeMutationAddOrderItemsToCartArgs = {
  input: TypeAddOrderItemsToCartInput;
};


export type TypeMutationAddProductToListArgs = {
  input: TypeProductListUpdateInput;
};


export type TypeMutationAddToCartArgs = {
  input: TypeAddToCartInput;
};


export type TypeMutationApplyCodeToCartArgs = {
  input: TypeApplyCodeToCartInput;
};


export type TypeMutationAuthorizeMcpClientArgs = {
  input: TypeAuthorizeMcpClientInput;
};


export type TypeMutationChangeCompanyDataArgs = {
  input: TypeChangeCompanyDataInput;
};


export type TypeMutationChangePasswordArgs = {
  input: TypeChangePasswordInput;
};


export type TypeMutationChangePaymentInCartArgs = {
  input: TypeChangePaymentInCartInput;
};


export type TypeMutationChangePaymentInOrderArgs = {
  input: TypeChangePaymentInOrderInput;
};


export type TypeMutationChangePersonalDataArgs = {
  input: TypeChangePersonalDataInput;
};


export type TypeMutationChangeTransportInCartArgs = {
  input: TypeChangeTransportInCartInput;
};


export type TypeMutationConfirmOrderWithdrawalRequestArgs = {
  confirmationHash: Scalars['String']['input'];
};


export type TypeMutationContactFormArgs = {
  input: TypeContactFormInput;
};


export type TypeMutationCreateComplaintArgs = {
  input: TypeComplaintInput;
};


export type TypeMutationCreateDeliveryAddressArgs = {
  input: TypeDeliveryAddressInput;
};


export type TypeMutationCreateInquiryArgs = {
  input: TypeCreateInquiryInput;
};


export type TypeMutationCreateOrderArgs = {
  input: TypeOrderInput;
};


export type TypeMutationCreateProductReviewArgs = {
  input: TypeProductReviewInput;
};


export type TypeMutationCreateWatchdogArgs = {
  input: TypeCreateWatchdogInput;
};


export type TypeMutationDeleteDeliveryAddressArgs = {
  deliveryAddressUuid: Scalars['Uuid']['input'];
};


export type TypeMutationEditCustomerUserPersonalDataArgs = {
  input: TypeEditCustomerUserPersonalDataInput;
};


export type TypeMutationEditDeliveryAddressArgs = {
  input: TypeDeliveryAddressInput;
};


export type TypeMutationLoginArgs = {
  input: TypeLoginInput;
};


export type TypeMutationLoginViaExchangeTokenArgs = {
  exchangeToken: Scalars['String']['input'];
};


export type TypeMutationMoveProductInListArgs = {
  input: TypeProductListMoveProductInput;
};


export type TypeMutationNewsletterSubscribeArgs = {
  input: TypeNewsletterSubscriptionDataInput;
};


export type TypeMutationOrderWithdrawalRequestArgs = {
  input: TypeOrderWithdrawalRequestInput;
};


export type TypeMutationPayOrderArgs = {
  orderUrlHash: InputMaybe<Scalars['String']['input']>;
  orderUuid: Scalars['Uuid']['input'];
};


export type TypeMutationProductQuestionArgs = {
  input: TypeProductQuestionInput;
};


export type TypeMutationRecoverPasswordArgs = {
  input: TypeRecoverPasswordInput;
};


export type TypeMutationRefreshTokensArgs = {
  input: TypeRefreshTokenInput;
};


export type TypeMutationRegisterArgs = {
  input: TypeRegistrationDataInput;
};


export type TypeMutationRegisterByOrderArgs = {
  input: TypeRegistrationByOrderInput;
};


export type TypeMutationRemoveCodeFromCartArgs = {
  input: TypeRemoveCodeFromCartInput;
};


export type TypeMutationRemoveCustomerUserArgs = {
  input: TypeRemoveCustomerUserDataInput;
};


export type TypeMutationRemoveFromCartArgs = {
  input: TypeRemoveFromCartInput;
};


export type TypeMutationRemoveProductFromListArgs = {
  input: TypeProductListUpdateInput;
};


export type TypeMutationRemoveProductListArgs = {
  input: TypeProductListInput;
};


export type TypeMutationRequestPasswordRecoveryArgs = {
  email: Scalars['String']['input'];
};


export type TypeMutationRequestPersonalDataAccessArgs = {
  input: TypePersonalDataAccessRequestInput;
};


export type TypeMutationRestoreCartGiftArgs = {
  input: TypeRestoreCartGiftInput;
};


export type TypeMutationRevokeMcpConnectionArgs = {
  input: TypeRevokeMcpConnectionInput;
};


export type TypeMutationSetCartItemAdditionalServicesArgs = {
  input: TypeSetCartItemAdditionalServicesInput;
};


export type TypeMutationSetDefaultDeliveryAddressArgs = {
  deliveryAddressUuid: Scalars['Uuid']['input'];
};


export type TypeMutationUpdatePaymentStatusArgs = {
  orderUrlHash: InputMaybe<Scalars['String']['input']>;
  orderUuid: Scalars['Uuid']['input'];
};

/** Represents a navigation structure item */
export type TypeNavigationItem = {
  __typename?: 'NavigationItem';
  /** Categories separated into columns */
  categoriesByColumns: Array<TypeNavigationItemCategoriesByColumns>;
  /** Target URL for link navigation items */
  link: Maybe<Scalars['String']['output']>;
  /** Navigation item name */
  name: Scalars['String']['output'];
  /** Friendly route name if exists, NULL for unknown (e.g., external) links */
  routeName: Maybe<TypeFriendlyUrlRouteEnum>;
  /** Navigation item type */
  type: Scalars['String']['output'];
};

/** Represents a single column inside the navigation item */
export type TypeNavigationItemCategoriesByColumns = {
  __typename?: 'NavigationItemCategoriesByColumns';
  /** Categories */
  categories: Array<TypeCategory>;
  /** Column number */
  columnNumber: Scalars['Int']['output'];
};

export type TypeNewsletterSubscriber = {
  __typename?: 'NewsletterSubscriber';
  /** Date and time of subscription */
  createdAt: Scalars['DateTime']['output'];
  /** Subscribed email address */
  email: Scalars['String']['output'];
};

/** Represents the main input object to subscribe for e-mail newsletter */
export type TypeNewsletterSubscriptionDataInput = {
  email: Scalars['String']['input'];
};

/** Represents an article that is not a blog article */
export type TypeNotBlogArticleInterface = {
  /** creation date time of the article */
  createdAt: Scalars['DateTime']['output'];
  /** If the the article should be open in a new tab */
  external: Scalars['Boolean']['output'];
  /** name of article link */
  name: Scalars['String']['output'];
  /** placement of the article */
  placement: Scalars['String']['output'];
  /** UUID of the article link */
  uuid: Scalars['Uuid']['output'];
};

/** Represents a notification supposed to be displayed on all pages */
export type TypeNotificationBar = {
  __typename?: 'NotificationBar';
  /** Notification bar images */
  images: Array<TypeImage>;
  /** Notification bar image by params */
  mainImage: Maybe<TypeImage>;
  /** Message of the notification without HTML markup */
  plainText: Scalars['String']['output'];
  /** Color of the notification */
  rgbColor: Scalars['String']['output'];
  /** Message of the notification */
  text: Scalars['String']['output'];
  /** UUID of the notification bar */
  uuid: Scalars['Uuid']['output'];
  /** Notification bar validity from */
  validityFrom: Maybe<Scalars['DateTime']['output']>;
  /** Notification bar validity to */
  validityTo: Maybe<Scalars['DateTime']['output']>;
};


/** Represents a notification supposed to be displayed on all pages */
export type TypeNotificationBarImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a notification supposed to be displayed on all pages */
export type TypeNotificationBarMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** Represents store opening hours */
export type TypeOpeningHours = {
  __typename?: 'OpeningHours';
  /** Current day of the week */
  dayOfWeek: Scalars['Int']['output'];
  /** Opening hours for every day of the week (1 for Monday 7 for Sunday) */
  openingHoursOfDays: Array<TypeOpeningHoursOfDay>;
  /** Status of store opening */
  status: TypeStoreOpeningStatusEnum;
};

/** Represents store opening hours for a specific day */
export type TypeOpeningHoursOfDay = {
  __typename?: 'OpeningHoursOfDay';
  /** Date of day with display timezone for domain */
  date: Scalars['DateTime']['output'];
  /** Day of the week */
  dayOfWeek: Scalars['Int']['output'];
  /** An array of opening hours ranges (each range contains opening and closing time) */
  openingHoursRanges: Array<TypeOpeningHoursRange>;
};

/** Represents a time period when a store is open */
export type TypeOpeningHoursRange = {
  __typename?: 'OpeningHoursRange';
  /** Closing time */
  closingTime: Scalars['String']['output'];
  /** Opening time */
  openingTime: Scalars['String']['output'];
};

export type TypeOrder = {
  __typename?: 'Order';
  /** Returns whether withdrawal can be requested for the order */
  canRequestWithdrawal: Scalars['Boolean']['output'];
  /** Billing address city name */
  city: Scalars['String']['output'];
  /** The customer’s company name (only when ordered on the company behalf) */
  companyName: Maybe<Scalars['String']['output']>;
  /** The customer’s company identification number (only when ordered on the company behalf) */
  companyNumber: Maybe<Scalars['String']['output']>;
  /** The customer’s company tax number (only when ordered on the company behalf) */
  companyTaxNumber: Maybe<Scalars['String']['output']>;
  /** Returns content to be displayed on the order confirmation page after placing the order */
  confirmationPageContent: TypeOrderConfirmationPageContent;
  /** Billing address country */
  country: TypeCountry;
  /** Date and time when the order was created */
  creationDate: Scalars['DateTime']['output'];
  /** The registered customer user who made the order (or null if the order was made by an unregistered user) */
  customerUser: Maybe<TypeBaseCustomerUser>;
  /** Date and time when the order was delivered to the customer */
  deliveredAt: Maybe<Scalars['DateTime']['output']>;
  /** City name for delivery */
  deliveryCity: Maybe<Scalars['String']['output']>;
  /** Company name for delivery */
  deliveryCompanyName: Maybe<Scalars['String']['output']>;
  /** Country for delivery */
  deliveryCountry: Maybe<TypeCountry>;
  /** First name of the contact person for delivery */
  deliveryFirstName: Maybe<Scalars['String']['output']>;
  /** Last name of the contact person for delivery */
  deliveryLastName: Maybe<Scalars['String']['output']>;
  /** Zip code for delivery */
  deliveryPostcode: Maybe<Scalars['String']['output']>;
  /** Street name for delivery */
  deliveryStreet: Maybe<Scalars['String']['output']>;
  /** Contact telephone number for delivery */
  deliveryTelephone: Maybe<Scalars['String']['output']>;
  /** Contact phone number data for delivery */
  deliveryTelephoneData: Maybe<TypePhoneData>;
  /** The customer's email address */
  email: Scalars['String']['output'];
  /** Expected delivery date captured when the order was created; null when no delivery date could be promised */
  expectedDeliveryDate: Maybe<Scalars['DateTime']['output']>;
  /** The customer's first name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Gift vouchers redeemed on the order */
  giftVouchers: Array<TypeAppliedGiftVoucher>;
  /** Indicates whether the order has an external payment */
  hasExternalPayment: Scalars['Boolean']['output'];
  /** Indicates whether order payment is still being processed with GoPay payment type */
  hasPaymentInProcess: Scalars['Boolean']['output'];
  /** Determines whether the customer agrees with sending satisfaction questionnaires within the Verified by Customers Heureka program */
  heurekaAgreement: Scalars['Boolean']['output'];
  /** Indicates whether the customer is still expected to pay the order online (the order has an unpaid external payment that is not being processed, the order is not cancelled and there is still an amount left to pay) */
  isAwaitingPayment: Scalars['Boolean']['output'];
  /** Indicates whether the billing address is other than a delivery address */
  isDeliveryAddressDifferentFromBilling: Scalars['Boolean']['output'];
  /** Indicates whether the order is paid (either marked as paid, fully covered by gift vouchers, or paid successfully with GoPay payment type) */
  isPaid: Scalars['Boolean']['output'];
  /** Returns whether withdrawal cannot be requested because a gift voucher purchased in the order has already been redeemed or cancelled */
  isWithdrawalBlockedByPurchasedGiftVoucher: Scalars['Boolean']['output'];
  /** All items in the order including payment and transport */
  items: Array<TypeOrderItem>;
  /** URL for accessing the last payment transaction on a gateway without invoking the new payment transaction. Depending on the payment status, user might see the payment details or even retry the transaction if possible. */
  lastExternalPaymentUrl: Maybe<Scalars['String']['output']>;
  /** The customer's last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Other information related to the order */
  note: Maybe<Scalars['String']['output']>;
  /** Unique order number */
  number: Scalars['String']['output'];
  /** Current status of the last external payment transaction */
  paymentStatus: Maybe<Scalars['String']['output']>;
  /** Number of payment transactions created for the order */
  paymentTransactionsCount: Scalars['Int']['output'];
  /** Selected pickup place identifier */
  pickupPlaceIdentifier: Maybe<Scalars['String']['output']>;
  /** Billing address zip code */
  postcode: Scalars['String']['output'];
  /** All product items in the order */
  productItems: Array<TypeOrderItem>;
  /** Products of the order can be reviewed in its current status */
  productReviewsAllowed: Scalars['Boolean']['output'];
  /** Promo code (coupon) used in the order */
  promoCode: Maybe<Scalars['String']['output']>;
  /** Gift vouchers generated from the order */
  purchasedGiftVouchers: Array<TypePurchasedGiftVoucher>;
  /** Total price with VAT reduced by redeemed gift vouchers, never below zero */
  remainingAmountToPay: Scalars['Money']['output'];
  /** Uuids of the order's products that already have a review linked to this order */
  reviewedProductUuids: Array<Scalars['Uuid']['output']>;
  /** Current status of the order */
  status: Scalars['String']['output'];
  /** Type of the order status */
  statusType: TypeOrderStatusEnum;
  /** Billing address street name  */
  street: Scalars['String']['output'];
  /** The customer's formatted telephone number */
  telephone: Scalars['String']['output'];
  /** The customer's telephone number split into country code, prefix, and number */
  telephoneData: TypePhoneData;
  /** Total price of the order including transport and payment prices */
  totalPrice: TypePrice;
  /** The order tracking number */
  trackingNumber: Maybe<Scalars['String']['output']>;
  /** The order tracking link */
  trackingUrl: Maybe<Scalars['String']['output']>;
  /** Unique url hash that can be used to  */
  urlHash: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  /** Returns withdrawal deadline for the order, null if not specified (when order has not been delivered yet) */
  withdrawalDeadline: Maybe<Scalars['DateTime']['output']>;
  /** Returns withdrawal instructions for the order */
  withdrawalInstructions: Scalars['String']['output'];
  /** Returns withdrawal request information for the order, null if no withdrawal was requested */
  withdrawalRequest: Maybe<TypeOrderWithdrawalRequest>;
};

export type TypeOrderConfirmationPageContent = {
  __typename?: 'OrderConfirmationPageContent';
  /** HTML content for status page after payment. The content is determined by the payment status. */
  content: Scalars['String']['output'];
  /** Status indicating the current state of the payment page content. */
  status: TypeOrderConfirmationPageContentStatusEnum;
};

/** Represents the status of the order confirmation page content. */
export enum TypeOrderConfirmationPageContentStatusEnum {
  Failed = 'FAILED',
  InProcess = 'IN_PROCESS',
  Successful = 'SUCCESSFUL'
}

/** A connection to a list of items. */
export type TypeOrderConnection = {
  __typename?: 'OrderConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeOrderEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of orders */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeOrderEdge = {
  __typename?: 'OrderEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeOrder>;
};

/** Filter orders */
export type TypeOrderFilterInput = {
  /** Filter orders created after this date */
  createdAfter?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter orders created before this date */
  createdBefore?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter orders by order items with product catalog number (OR condition with orderItemsProductUuid) */
  orderItemsCatnum?: InputMaybe<Scalars['String']['input']>;
  /** Filter orders by order items with product UUID (OR condition with orderItemsCatnum) */
  orderItemsProductUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Filter orders by order number or product */
  search?: InputMaybe<Scalars['String']['input']>;
  /** Filter orders by status codes */
  statusCodes?: InputMaybe<Array<Scalars['String']['input']>>;
};

/** Represents the main input object to create orders */
export type TypeOrderInput = {
  /** Cart identifier used for getting carts of not logged customers */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Billing address city name (will be on the tax invoice) */
  city: Scalars['String']['input'];
  /** The customer’s company name (required when onCompanyBehalf is true) */
  companyName?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company identification number (required when onCompanyBehalf is true) */
  companyNumber?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company tax number (required when onCompanyBehalf is true) */
  companyTaxNumber?: InputMaybe<Scalars['String']['input']>;
  /** Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice) */
  country: Scalars['String']['input'];
  /** Delivery address identifier. Can be used by logged users only. If set, it takes precedence over the individual delivery address fields (deliveryFirstName, deliveryLastName, etc.) */
  deliveryAddressUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** City name for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryCity?: InputMaybe<Scalars['String']['input']>;
  /** Company name for delivery */
  deliveryCompanyName?: InputMaybe<Scalars['String']['input']>;
  /** Country code in ISO 3166-1 alpha-2 for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryCountry?: InputMaybe<Scalars['String']['input']>;
  /** First name of the contact person for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryFirstName?: InputMaybe<Scalars['String']['input']>;
  /** Last name of the contact person for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryLastName?: InputMaybe<Scalars['String']['input']>;
  /** Zip code for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryPostcode?: InputMaybe<Scalars['String']['input']>;
  /** Street name for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null) */
  deliveryStreet?: InputMaybe<Scalars['String']['input']>;
  /** Contact telephone for delivery */
  deliveryTelephone?: InputMaybe<TypePhoneDataInput>;
  /** The customer's email address */
  email?: InputMaybe<Scalars['String']['input']>;
  /** The customer's first name */
  firstName: Scalars['String']['input'];
  /** Determines whether the customer agrees with sending satisfaction questionnaires within the Verified by Customers Heureka program */
  heurekaAgreement: Scalars['Boolean']['input'];
  /** Determines whether to deliver products to a different address than the billing one */
  isDeliveryAddressDifferentFromBilling: Scalars['Boolean']['input'];
  /** The customer's last name */
  lastName: Scalars['String']['input'];
  /** Allows user to subscribe/unsubscribe newsletter. */
  newsletterSubscription?: InputMaybe<Scalars['Boolean']['input']>;
  /** Other information related to the order */
  note?: InputMaybe<Scalars['String']['input']>;
  /** Determines whether the order is made on the company behalf. */
  onCompanyBehalf: Scalars['Boolean']['input'];
  /** Billing address zip code (will be on the tax invoice) */
  postcode: Scalars['String']['input'];
  /** Billing address street name (will be on the tax invoice) */
  street: Scalars['String']['input'];
  /** The customer's phone number */
  telephone: TypePhoneDataInput;
};

/** Represent one item in the order */
export type TypeOrderItem = {
  __typename?: 'OrderItem';
  /** Catalog number of the order item product */
  catnum: Maybe<Scalars['String']['output']>;
  /** By how many working days the additional service extends the estimated delivery time of the order */
  deliveryDaysExtension: Maybe<Scalars['Int']['output']>;
  /** Main image of the product, additional service, transport or payment the order item represents */
  mainImage: Maybe<TypeImage>;
  /** Name of the order item */
  name: Scalars['String']['output'];
  /** Order to which the order item belongs */
  order: TypeOrder;
  /** Payment method applied to the order */
  payment: Maybe<TypePayment>;
  /** Product of the order item */
  product: Maybe<TypeProduct>;
  /** Quantity of order items in the order */
  quantity: Scalars['Int']['output'];
  /** Order items related to this order item (e.g. additional services of a product item) */
  relatedItems: Array<TypeOrderItem>;
  /** Quantity still available for complaint after subtracting quantities claimed by complaints that are unresolved or resolved by money return, always 0 for items that are not products */
  remainingComplaintQuantity: Scalars['Int']['output'];
  /** Total price for the quantity of order item */
  totalPrice: TypePrice;
  /** Transport method applied to the order */
  transport: Maybe<TypeTransport>;
  /** Type of the order item */
  type: TypeOrderItemTypeEnum;
  /** Unit of measurement used for the order item */
  unit: Maybe<Scalars['String']['output']>;
  /** Order item price per unit */
  unitPrice: TypePrice;
  /** UUID of the order item */
  uuid: Scalars['Uuid']['output'];
  /** Applied VAT rate percentage applied to the order item */
  vatRate: Scalars['String']['output'];
};


/** Represent one item in the order */
export type TypeOrderItemMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** A connection to a list of items. */
export type TypeOrderItemConnection = {
  __typename?: 'OrderItemConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeOrderItemEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Total number of order items */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeOrderItemEdge = {
  __typename?: 'OrderItemEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeOrderItem>;
};

/** One of possible types of the order item */
export enum TypeOrderItemTypeEnum {
  AdditionalService = 'additionalService',
  Discount = 'discount',
  Payment = 'payment',
  Product = 'product',
  ProductGift = 'productGift',
  Promotion = 'promotion',
  Rounding = 'rounding',
  Transport = 'transport'
}

/** Filter order items */
export type TypeOrderItemsFilterInput = {
  /** Filter order items by product catalog number (OR condition with productUuid) */
  catnum?: InputMaybe<Scalars['String']['input']>;
  /** Exclude order items of products with these product types */
  excludeProductTypes?: InputMaybe<Array<TypeProductTypeEnum>>;
  /** Filter order items in orders created after this date */
  orderCreatedAfter?: InputMaybe<Scalars['DateTime']['input']>;
  /** Filter orders created after this date */
  orderStatus?: InputMaybe<TypeOrderStatusEnum>;
  /** Filter order items by order with this UUID */
  orderUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Filter order items by product with this UUID (OR condition with catnum) */
  productUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Filter order items by type */
  type?: InputMaybe<TypeOrderItemTypeEnum>;
};

export type TypeOrderPaymentsConfig = {
  __typename?: 'OrderPaymentsConfig';
  /** All currently available payment methods for the order (excluding the current one) */
  availablePayments: Array<TypePayment>;
  /** Current payment method used in the order. Null if the original payment is not available anymore due to the reached limit of max payment transactions count. */
  currentPayment: Maybe<TypePayment>;
};

export type TypeOrderStatus = {
  __typename?: 'OrderStatus';
  /** Order status code */
  code: Scalars['String']['output'];
  /** Localized order status name */
  name: Scalars['String']['output'];
  /** Order status type */
  type: TypeOrderStatusEnum;
};

export type TypeOrderStatusCount = {
  __typename?: 'OrderStatusCount';
  /** Number of orders with the status */
  count: Scalars['Int']['output'];
  /** Order status */
  status: TypeOrderStatus;
};

/** Status of order */
export enum TypeOrderStatusEnum {
  /** Canceled */
  Canceled = 'canceled',
  /** Done */
  Done = 'done',
  /** In progress */
  InProgress = 'inProgress',
  /** New */
  New = 'new',
  /** Withdrawn */
  Withdrawn = 'withdrawn'
}

export type TypeOrderWithdrawalRequest = {
  __typename?: 'OrderWithdrawalRequest';
  /** Whether the withdrawal request has been confirmed, requests of guest orders await confirmation via the email link */
  confirmed: Scalars['Boolean']['output'];
  /** Email address for withdrawal request contact */
  email: Scalars['String']['output'];
  /** First name for withdrawal request contact */
  firstName: Scalars['String']['output'];
  /** Last name for withdrawal request contact */
  lastName: Scalars['String']['output'];
  /** Additional notes or instructions for withdrawal */
  note: Maybe<Scalars['String']['output']>;
  /** Date and time when the withdrawal was requested by customer */
  requestedAt: Scalars['DateTime']['output'];
  /** Formatted telephone number for withdrawal request contact */
  telephone: Maybe<Scalars['String']['output']>;
  /** Telephone number data split into country code, prefix, and number */
  telephoneData: Maybe<TypePhoneData>;
};

/** Input for requesting withdrawal from contract for an order */
export type TypeOrderWithdrawalRequestInput = {
  /** Email address for withdrawal confirmation */
  email: Scalars['String']['input'];
  /** First name of the person requesting withdrawal */
  firstName: Scalars['String']['input'];
  /** Last name of the person requesting withdrawal */
  lastName: Scalars['String']['input'];
  /** Additional note or reason for withdrawal (optional) */
  note?: InputMaybe<Scalars['String']['input']>;
  /** Order URL hash to identify the order */
  orderUrlHash: Scalars['String']['input'];
  /** Telephone number data (optional) */
  telephone?: InputMaybe<TypePhoneDataInput>;
};

/** Organization settings for the current domain */
export type TypeOrganizationSetting = {
  __typename?: 'OrganizationSetting';
  /** City */
  city: Maybe<Scalars['String']['output']>;
  /** Company registration number */
  companyNumber: Maybe<Scalars['String']['output']>;
  /** General tax identification number */
  companyTaxNumber: Maybe<Scalars['String']['output']>;
  /** VAT identification number including the country prefix */
  companyVatNumber: Maybe<Scalars['String']['output']>;
  /** Country */
  country: Maybe<Scalars['String']['output']>;
  /** Company description */
  description: Maybe<Scalars['String']['output']>;
  /** Organization logo */
  logo: Maybe<TypeImage>;
  /** Company name */
  name: Maybe<Scalars['String']['output']>;
  /** Postcode */
  postcode: Maybe<Scalars['String']['output']>;
  /** Social network profile URLs */
  socialNetworkUrls: Array<Scalars['String']['output']>;
  /** Street and house number */
  street: Maybe<Scalars['String']['output']>;
};

/** Information about pagination in a connection. */
export type TypePageInfo = {
  __typename?: 'PageInfo';
  /** When paginating forwards, the cursor to continue. */
  endCursor: Maybe<Scalars['String']['output']>;
  /** When paginating forwards, are there more items? */
  hasNextPage: Scalars['Boolean']['output'];
  /** When paginating backwards, are there more items? */
  hasPreviousPage: Scalars['Boolean']['output'];
  /** When paginating backwards, the cursor to continue. */
  startCursor: Maybe<Scalars['String']['output']>;
};

/** Represents a parameter */
export type TypeParameter = {
  __typename?: 'Parameter';
  /** Localized explanation of the parameter */
  explanation: Maybe<Scalars['String']['output']>;
  /** Parameter group to which the parameter is assigned */
  group: Maybe<Scalars['String']['output']>;
  /** Parameter name */
  name: Scalars['String']['output'];
  /** Parameter type */
  type: TypeParameterTypeEnum;
  /** Unit of the parameter */
  unit: Maybe<TypeUnit>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  values: Array<TypeParameterValue>;
};

/** Parameter filter option */
export type TypeParameterCheckboxFilterOption = TypeParameterFilterOptionInterface & {
  __typename?: 'ParameterCheckboxFilterOption';
  /** Localized explanation of the parameter */
  explanation: Maybe<Scalars['String']['output']>;
  /** Indicator whether the parameter should be collapsed based on the current category setting */
  isCollapsed: Scalars['Boolean']['output'];
  /** The parameter name */
  name: Scalars['String']['output'];
  /** The parameter unit */
  unit: Maybe<TypeUnit>;
  /** The parameter UUID */
  uuid: Scalars['Uuid']['output'];
  /** Filter options of parameter values */
  values: Array<TypeParameterValueFilterOption>;
};

/** Parameter filter option */
export type TypeParameterColorFilterOption = TypeParameterFilterOptionInterface & {
  __typename?: 'ParameterColorFilterOption';
  /** Localized explanation of the parameter */
  explanation: Maybe<Scalars['String']['output']>;
  /** Indicator whether the parameter should be collapsed based on the current category setting */
  isCollapsed: Scalars['Boolean']['output'];
  /** The parameter name */
  name: Scalars['String']['output'];
  /** The parameter unit */
  unit: Maybe<TypeUnit>;
  /** The parameter UUID */
  uuid: Scalars['Uuid']['output'];
  /** Filter options of parameter values */
  values: Array<TypeParameterValueColorFilterOption>;
};

/** Represents a parameter filter */
export type TypeParameterFilter = {
  /** The parameter maximal value (for parameters with "slider" type) */
  maximalValue?: InputMaybe<Scalars['Float']['input']>;
  /** The parameter minimal value (for parameters with "slider" type) */
  minimalValue?: InputMaybe<Scalars['Float']['input']>;
  /** Uuid of filtered parameter */
  parameter: Scalars['Uuid']['input'];
  /** Array of uuids representing parameter values to be filtered by */
  values: Array<Scalars['Uuid']['input']>;
};

/** Represents parameter filter option */
export type TypeParameterFilterOptionInterface = {
  /** Localized explanation of the parameter */
  explanation: Maybe<Scalars['String']['output']>;
  /** Indicator whether the parameter should be collapsed based on the current category setting */
  isCollapsed: Scalars['Boolean']['output'];
  /** The parameter name */
  name: Scalars['String']['output'];
  /** The parameter unit */
  unit: Maybe<TypeUnit>;
  /** The parameter UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Parameter filter option */
export type TypeParameterSliderFilterOption = TypeParameterFilterOptionInterface & {
  __typename?: 'ParameterSliderFilterOption';
  /** Localized explanation of the parameter */
  explanation: Maybe<Scalars['String']['output']>;
  /** Indicator whether the parameter should be collapsed based on the current category setting */
  isCollapsed: Scalars['Boolean']['output'];
  /** Can be used in filter */
  isSelectable: Scalars['Boolean']['output'];
  /** The parameter maximal value */
  maximalValue: Scalars['Float']['output'];
  /** The parameter minimal value */
  minimalValue: Scalars['Float']['output'];
  /** The parameter name */
  name: Scalars['String']['output'];
  /** The pre-selected value (used for "ready category seo mixes") */
  selectedValue: Maybe<Scalars['Float']['output']>;
  /** Number of matching products when the parameter has only one available numeric value */
  singleValueCount: Maybe<Scalars['Int']['output']>;
  /** The parameter unit */
  unit: Maybe<TypeUnit>;
  /** The parameter UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Represents the type of the parameter */
export enum TypeParameterTypeEnum {
  Checkbox = 'CHECKBOX',
  Color = 'COLOR',
  Slider = 'SLIDER'
}

/** Represents a parameter value */
export type TypeParameterValue = {
  __typename?: 'ParameterValue';
  /** Uploaded file for color parameter value */
  colorIcon: Maybe<TypeFile>;
  /** Parameter value RGB value if set (for color parameters only) */
  rgbHex: Maybe<Scalars['String']['output']>;
  /** Parameter value */
  text: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Parameter value filter option */
export type TypeParameterValueColorFilterOption = {
  __typename?: 'ParameterValueColorFilterOption';
  /** Uploaded file for color parameter value */
  colorIcon: Maybe<TypeFile>;
  /** Count of products that will be filtered if this filter option is applied. */
  count: Scalars['Int']['output'];
  /** If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result. */
  isAbsolute: Scalars['Boolean']['output'];
  /** Indicator whether the option is already selected (used for "ready category seo mixes") */
  isSelected: Scalars['Boolean']['output'];
  /** RGB hex of color parameter */
  rgbHex: Maybe<Scalars['String']['output']>;
  /** Parameter value */
  text: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Parameter value filter option */
export type TypeParameterValueFilterOption = {
  __typename?: 'ParameterValueFilterOption';
  /** Count of products that will be filtered if this filter option is applied. */
  count: Scalars['Int']['output'];
  /** If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result. */
  isAbsolute: Scalars['Boolean']['output'];
  /** Indicator whether the option is already selected (used for "ready category seo mixes") */
  isSelected: Scalars['Boolean']['output'];
  /** Parameter value */
  text: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Represents a payment */
export type TypePayment = {
  __typename?: 'Payment';
  /** Localized payment description (domain dependent) */
  description: Maybe<Scalars['String']['output']>;
  /** Additional data for GoPay payment */
  goPayPaymentMethod: Maybe<TypeGoPayPaymentMethod>;
  /** Payment images */
  images: Array<TypeImage>;
  /** Localized payment instruction (domain dependent) */
  instructions: Maybe<Scalars['String']['output']>;
  /** Payment image by params */
  mainImage: Maybe<TypeImage>;
  /** Payment name */
  name: Scalars['String']['output'];
  /** Payment position */
  position: Scalars['Int']['output'];
  /** Payment price */
  price: TypePrice;
  /** List of assigned transports */
  transports: Array<TypeTransport>;
  /** Type of payment */
  type: TypePaymentTypeEnum;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  vatPercent: Scalars['String']['output'];
};


/** Represents a payment */
export type TypePaymentImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a payment */
export type TypePaymentMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a payment */
export type TypePaymentPriceArgs = {
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

export type TypePaymentSetupCreationData = {
  __typename?: 'PaymentSetupCreationData';
  /** Identifiers of GoPay payment method */
  goPayCreatePaymentSetup: Maybe<TypeGoPayCreatePaymentSetup>;
};

/** One of the possible methods of the payment type */
export enum TypePaymentTypeEnum {
  BankTransfer = 'bankTransfer',
  Basic = 'basic',
  GiftVoucher = 'giftVoucher',
  GoPay = 'goPay'
}

export type TypePersonalData = {
  __typename?: 'PersonalData';
  /** Customer complaints */
  complaints: Array<TypeComplaint>;
  /** Customer user data */
  customerUser: Maybe<TypeBaseCustomerUser>;
  /** A link for downloading the personal data in an XML file */
  exportLink: Scalars['String']['output'];
  /** Newsletter subscription */
  newsletterSubscriber: Maybe<TypeNewsletterSubscriber>;
  /** Customer orders */
  orders: Array<TypeOrder>;
};

export type TypePersonalDataAccessRequestInput = {
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** One of two possible types for personal data access request - display or export */
  type?: InputMaybe<TypePersonalDataAccessRequestTypeEnum>;
};

/** One of two possible types for personal data access request */
export enum TypePersonalDataAccessRequestTypeEnum {
  /** Display data */
  Display = 'display',
  /** Export data */
  Export = 'export'
}

export type TypePersonalDataPage = {
  __typename?: 'PersonalDataPage';
  /** The HTML content of the site where a customer can request displaying his personal data */
  displaySiteContent: Maybe<Scalars['String']['output']>;
  /** URL slug of display site */
  displaySiteSlug: Scalars['String']['output'];
  /** The HTML content of the site where a customer can request exporting his personal data */
  exportSiteContent: Maybe<Scalars['String']['output']>;
  /** URL slug of export site */
  exportSiteSlug: Scalars['String']['output'];
};

/** Represents phone number data */
export type TypePhoneData = {
  __typename?: 'PhoneData';
  /** Phone prefix country code in ISO 3166-1 alpha-2 */
  countryCode: Maybe<Scalars['String']['output']>;
  /** Phone number without prefix */
  number: Scalars['String']['output'];
  /** Phone prefix (eg. +420) */
  prefix: Maybe<Scalars['String']['output']>;
};

/** Represents phone number input */
export type TypePhoneDataInput = {
  /** Phone prefix country code in ISO 3166-1 alpha-2 */
  countryCode: Scalars['String']['input'];
  /** Phone number without prefix */
  number: Scalars['String']['input'];
  /** Phone prefix (eg. +420) */
  prefix: Scalars['String']['input'];
};

/** Represents phone prefix */
export type TypePhonePrefix = {
  __typename?: 'PhonePrefix';
  /** ISO 3166-1 alpha-2 country code */
  code: Scalars['String']['output'];
  /** Country name */
  countryName: Scalars['String']['output'];
  /** International dial code (eg. +420) */
  dialCode: Scalars['String']['output'];
  /** Country flag */
  flagEmoji: Scalars['String']['output'];
};

/** Represents the price */
export type TypePrice = {
  __typename?: 'Price';
  /** Price with VAT */
  priceWithVat: Scalars['Money']['output'];
  /** Price without VAT */
  priceWithoutVat: Scalars['Money']['output'];
  /** Total value of VAT */
  vatAmount: Scalars['Money']['output'];
};

/** Represents setting of pricing */
export type TypePricingSetting = {
  __typename?: 'PricingSetting';
  /** Code of the default currency used on the current domain */
  defaultCurrencyCode: Scalars['String']['output'];
  /** Minimum number of decimal places for the price on the current domain */
  minimumFractionDigits: Scalars['Int']['output'];
  /** Type of selling price (with VAT or without VAT) */
  sellingPriceType: TypeSellingPriceTypeEnum;
};

/** Represents a product */
export type TypeProduct = {
  accessories: Array<TypeProduct>;
  /** Additional services offered with the product on the current domain */
  additionalServices: Array<TypeAdditionalService>;
  availability: TypeAvailability;
  /** Number of the stores where the product is available (null for main variants) */
  availableStoresCount: Maybe<Scalars['Int']['output']>;
  /** Brand of product */
  brand: Maybe<TypeBrand>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Product catalog number */
  catalogNumber: Scalars['String']['output'];
  /** List of categories */
  categories: Array<TypeCategory>;
  description: Maybe<Scalars['String']['output']>;
  /** EAN */
  ean: Maybe<Scalars['String']['output']>;
  /** Expected restocking date, filled whenever set and not passed yet */
  expectedRestockingDate: Maybe<Scalars['DateTime']['output']>;
  files: Array<TypeFile>;
  /** List of flags */
  flags: Array<TypeFlag>;
  /** The full name of the product, which consists of a prefix, name, and a suffix */
  fullName: Scalars['String']['output'];
  /** Gift price for the product when is as gift */
  giftPrice: TypeProductPrice;
  /** List of gift products */
  gifts: Array<TypeProduct>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Product id */
  id: Scalars['Int']['output'];
  /** Product images */
  images: Array<TypeImage>;
  /** Number of product images */
  imagesCount: Scalars['Int']['output'];
  /** Whether the product allows purchasing more items than are currently in stock */
  isAllowedNegativeStock: Scalars['Boolean']['output'];
  /** Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied */
  isCurrentlyOutOfStock: Scalars['Boolean']['output'];
  isInquiryType: Scalars['Boolean']['output'];
  isMainVariant: Scalars['Boolean']['output'];
  /** Whether a cart containing this product is limited to personal pickup transports */
  isPersonalPickupOnly: Scalars['Boolean']['output'];
  isSellingDenied: Scalars['Boolean']['output'];
  isVisible: Scalars['Boolean']['output'];
  /** Product link */
  link: Scalars['String']['output'];
  /** Main category of the product */
  mainCategory: Maybe<TypeCategory>;
  /** Product image by params */
  mainImage: Maybe<TypeImage>;
  /** Localized product name (domain dependent) */
  name: Scalars['String']['output'];
  /** Name prefix */
  namePrefix: Maybe<Scalars['String']['output']>;
  /** Name suffix */
  nameSuffix: Maybe<Scalars['String']['output']>;
  orderingPriority: Scalars['Int']['output'];
  parameters: Array<TypeParameter>;
  /** Product part number */
  partNumber: Maybe<Scalars['String']['output']>;
  /** Product price */
  price: TypeProductPrice;
  productType: TypeProductTypeEnum;
  productVideos: Array<TypeVideoToken>;
  /** Quantity required to qualify for the buy X + Y free promotion (null when not set) */
  promotionBuyQuantity: Maybe<Scalars['Int']['output']>;
  /** Quantity given for free in the buy X + Y free promotion (null when not set) */
  promotionFreeQuantity: Maybe<Scalars['Int']['output']>;
  /** List of related products */
  relatedProducts: Array<TypeProduct>;
  /** Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain */
  reviews: Maybe<TypeProductReviewConnection>;
  /** Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant */
  reviewsSummary: Maybe<TypeProductReviewsSummary>;
  /** SEO attributes of the product page */
  seo: TypeSeoAttributes;
  /** Localized product short description (domain dependent) */
  shortDescription: Maybe<Scalars['String']['output']>;
  /** Product URL slug */
  slug: Scalars['String']['output'];
  /** Count of quantity on stock */
  stockQuantity: Maybe<Scalars['Int']['output']>;
  unit: TypeUnit;
  /** List of product's unique selling propositions */
  usps: Array<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  vatPercent: Scalars['String']['output'];
  /** Zbozi.cz category text assigned to the product main category */
  zboziCategory: Maybe<Scalars['String']['output']>;
};


/** Represents a product */
export type TypeProductImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeProductImagesCountArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeProductMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeProductReviewsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode?: InputMaybe<TypeProductReviewOrderingModeEnum>;
};

/** A connection to a list of items. */
export type TypeProductConnection = {
  __typename?: 'ProductConnection';
  /** The default ordering mode that is set for the given connection (e.g. in a category, search page, or ready category SEO mix) */
  defaultOrderingMode: Maybe<TypeProductOrderingModeEnum>;
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeProductEdge>>>;
  /** The current ordering mode */
  orderingMode: TypeProductOrderingModeEnum;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  productFilterOptions: TypeProductFilterOptions;
  /** Total number of products (-1 means that the total count is not available) */
  totalCount: Scalars['Int']['output'];
};

/** Delivery option of a transport for a single piece of a product, independent of any cart */
export type TypeProductDeliveryOption = {
  __typename?: 'ProductDeliveryOption';
  /** Expected delivery date of an order with a single piece of the product placed today. For a personal pickup transport the best possible date across all stores is used. Null when no delivery date can be promised. */
  expectedDeliveryDate: Maybe<Scalars['DateTime']['output']>;
  /** Transport price for an order with a single piece of the product */
  price: TypePrice;
  /** The transport of this delivery option */
  transport: TypeTransport;
};

/** Store where a single piece of a product can be picked up using a personal pickup transport */
export type TypeProductDeliveryStore = {
  __typename?: 'ProductDeliveryStore';
  /** Expected pickup date at this store for an order with a single piece of the product placed today. Null when no pickup date can be promised. */
  expectedDeliveryDate: Maybe<Scalars['DateTime']['output']>;
  /** The store */
  store: TypeStore;
};

/** A connection to a list of items. */
export type TypeProductDeliveryStoreConnection = {
  __typename?: 'ProductDeliveryStoreConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeProductDeliveryStoreEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Coordinates found by the store search text */
  searchCoordinates: Maybe<TypeStoreSearchCoordinates>;
  /** Total number of stores */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeProductDeliveryStoreEdge = {
  __typename?: 'ProductDeliveryStoreEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeProductDeliveryStore>;
};

/** An edge in a connection. */
export type TypeProductEdge = {
  __typename?: 'ProductEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeProduct>;
};

/** Represents a product filter */
export type TypeProductFilter = {
  /** Array of uuids of brands filter */
  brands?: InputMaybe<Array<Scalars['Uuid']['input']>>;
  /** Array of uuids of flags filter */
  flags?: InputMaybe<Array<Scalars['Uuid']['input']>>;
  /** Maximal price filter */
  maximalPrice?: InputMaybe<Scalars['Money']['input']>;
  /** Minimal price filter */
  minimalPrice?: InputMaybe<Scalars['Money']['input']>;
  /** Only in stock filter */
  onlyInStock?: InputMaybe<Scalars['Boolean']['input']>;
  /** Parameter filter */
  parameters?: InputMaybe<Array<TypeParameterFilter>>;
};

/** Represents a product filter options */
export type TypeProductFilterOptions = {
  __typename?: 'ProductFilterOptions';
  /** Brands filter options */
  brands: Maybe<Array<TypeBrandFilterOption>>;
  /** Flags filter options */
  flags: Maybe<Array<TypeFlagFilterOption>>;
  /** Number of products in stock that will be filtered */
  inStock: Scalars['Int']['output'];
  /** Maximal price of products for filtering */
  maximalPrice: Scalars['Money']['output'];
  /** Minimal price of products for filtering */
  minimalPrice: Scalars['Money']['output'];
  /** Parameter filter options */
  parameters: Maybe<Array<TypeParameterFilterOptionInterface>>;
  /** Number of category parameters shown in the sidebar; all parameters remain available in the filter popup */
  visibleFilterParametersCount: Scalars['Int']['output'];
};

export type TypeProductList = {
  __typename?: 'ProductList';
  /** UUIDs of main variants whose variants are in the list, including products that are not visible on the current domain */
  mainVariantUuids: Array<Scalars['Uuid']['output']>;
  /** All UUIDs of products in the list, in the order of the list, including products that are not visible on the current domain */
  productUuids: Array<Scalars['Uuid']['output']>;
  /** Paginated products of the list that are visible on the current domain, in the order of the list */
  products: TypeProductConnection;
  /** Product list type */
  type: TypeProductListTypeEnum;
  /** Product list identifier */
  uuid: Scalars['Uuid']['output'];
};


export type TypeProductListProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
};

export type TypeProductListInput = {
  /** Product list type */
  type: TypeProductListTypeEnum;
  /** Product list identifier */
  uuid?: InputMaybe<Scalars['Uuid']['input']>;
};

export type TypeProductListMoveProductInput = {
  /** Product after which the moved product is placed, null moves it to the top */
  afterProductUuid?: InputMaybe<Scalars['Uuid']['input']>;
  productListInput: TypeProductListInput;
  /** Product to move */
  productUuid: Scalars['Uuid']['input'];
};

/** One of possible types of the product list */
export enum TypeProductListTypeEnum {
  Comparison = 'COMPARISON',
  Wishlist = 'WISHLIST'
}

export type TypeProductListUpdateInput = {
  productListInput: TypeProductListInput;
  /** Product identifier */
  productUuid: Scalars['Uuid']['input'];
};

/** Paginated and ordered products */
export type TypeProductListable = {
  /** Paginated and ordered products */
  products: TypeProductConnection;
};


/** Paginated and ordered products */
export type TypeProductListableProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  brandSlug: InputMaybe<Scalars['String']['input']>;
  categorySlug: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  flagSlug: InputMaybe<Scalars['String']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
};

/** One of possible ordering modes for product */
export enum TypeProductOrderingModeEnum {
  /** Order by name ascending */
  NameAsc = 'NAME_ASC',
  /** Order by name descending */
  NameDesc = 'NAME_DESC',
  /** Order by the position in the product list */
  Position = 'POSITION',
  /** Order by price ascending */
  PriceAsc = 'PRICE_ASC',
  /** Order by price descending */
  PriceDesc = 'PRICE_DESC',
  /** Order by priority */
  Priority = 'PRIORITY',
  /** Order by relevance */
  Relevance = 'RELEVANCE'
}

/** Represents the price of the product */
export type TypeProductPrice = {
  __typename?: 'ProductPrice';
  /** Basic price of the product. If product has no discounts, it's the same as the selling price */
  basicPrice: TypePrice;
  /** Determines whether it's a final price or starting price */
  isPriceFrom: Scalars['Boolean']['output'];
  /** Date of the next price change, null if no price change is planned */
  nextPriceChange: Maybe<Scalars['DateTime']['output']>;
  /** Percentage discount on the selling price compared to the base price, null if no discount is applied */
  percentageDiscount: Maybe<Scalars['Float']['output']>;
  /** Price with VAT */
  priceWithVat: Scalars['Money']['output'];
  /** Price without VAT */
  priceWithoutVat: Scalars['Money']['output'];
  /** Total value of VAT */
  vatAmount: Scalars['Money']['output'];
};

export type TypeProductQuestionInput = {
  /** Name of the customer asking the question */
  customerName: Scalars['String']['input'];
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** UUID of the product the question is about */
  productUuid: Scalars['Uuid']['input'];
  /** The customer's question about the product */
  question: Scalars['String']['input'];
};

/** Customer review of a product */
export type TypeProductReview = {
  __typename?: 'ProductReview';
  /** Date and time when the review was created */
  createdAt: Scalars['DateTime']['output'];
  /** Photos attached to the review, without the photos rejected in moderation; photos of a not yet approved review are served unresized */
  images: Array<TypeImage>;
  /** The review is linked to an order of the reviewed product */
  isVerifiedPurchase: Scalars['Boolean']['output'];
  /** Currently associated reviewed product, null when the product no longer exists */
  product: Maybe<TypeProduct>;
  /** Name of the reviewed product at the time of the review */
  productName: Scalars['String']['output'];
  /** UUID of the reviewed product (the concrete variant), null when the product no longer exists */
  productUuid: Maybe<Scalars['Uuid']['output']>;
  /** Star rating from 1 to 5 */
  rating: Scalars['Int']['output'];
  /** Number of photos rejected in moderation, meaningful for the customer's own reviews (public listings always return zero) */
  rejectedImagesCount: Scalars['Int']['output'];
  /** Reason why the customer's own review was not published, null for reviews that were not rejected */
  rejectionReason: Maybe<Scalars['String']['output']>;
  /** Date and time when the response was published */
  responseCreatedAt: Maybe<Scalars['DateTime']['output']>;
  /** Response of the e-shop to the review */
  responseText: Maybe<Scalars['String']['output']>;
  /** Public name of the reviewer in the "FirstName L." form, null when the review is published anonymously */
  reviewerName: Maybe<Scalars['String']['output']>;
  /** Moderation status, meaningful for the customer's own reviews (public listings contain approved reviews only) */
  status: TypeProductReviewStatusEnum;
  /** Text of the review */
  text: Maybe<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** A connection to a list of items. */
export type TypeProductReviewConnection = {
  __typename?: 'ProductReviewConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeProductReviewEdge>>>;
  /** The current ordering mode */
  orderingMode: TypeProductReviewOrderingModeEnum;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Aggregated rating of the same set of reviews the connection paginates */
  summary: TypeProductReviewsSummary;
  /** Total number of reviews */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeProductReviewEdge = {
  __typename?: 'ProductReviewEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeProductReview>;
};

/** Represents the input for creating a product review */
export type TypeProductReviewInput = {
  /** Email of the reviewer, required for a customer that is not logged in (the account email is used otherwise) */
  email?: InputMaybe<Scalars['String']['input']>;
  /** First name of the reviewer */
  firstName?: InputMaybe<Scalars['String']['input']>;
  /** Photos of the review (JPG or PNG, up to 5 files of 10 MB each) */
  images: Array<Scalars['FileUpload']['input']>;
  /** The review will be published without the reviewer name */
  isAnonymous: Scalars['Boolean']['input'];
  /** Last name of the reviewer */
  lastName?: InputMaybe<Scalars['String']['input']>;
  /** URL hash of the order proving the purchase of a customer that is not logged in, the review is created unverified without it */
  orderUrlHash?: InputMaybe<Scalars['String']['input']>;
  /** UUID of the reviewed product; a concrete variant has to be chosen for products with variants */
  productUuid: Scalars['Uuid']['input'];
  /** Star rating from 1 to 5 */
  rating: Scalars['Int']['input'];
  /** Text of the review */
  text?: InputMaybe<Scalars['String']['input']>;
};

/** One of possible ordering modes for product reviews */
export enum TypeProductReviewOrderingModeEnum {
  /** Order by rating, highest first */
  HighestRating = 'HIGHEST_RATING',
  /** Order by rating, lowest first */
  LowestRating = 'LOWEST_RATING',
  /** Order by date of creation, newest first */
  Newest = 'NEWEST'
}

export type TypeProductReviewRatingCount = {
  __typename?: 'ProductReviewRatingCount';
  /** Number of reviews with the rating */
  count: Scalars['Int']['output'];
  /** Star rating */
  rating: Scalars['Int']['output'];
};

/** One of possible moderation statuses of a product review */
export enum TypeProductReviewStatusEnum {
  /** The review is approved and publicly visible */
  Approved = 'APPROVED',
  /** The review is waiting for moderation */
  Pending = 'PENDING',
  /** The review was rejected */
  Rejected = 'REJECTED'
}

/** Aggregated rating of the approved reviews of a product and its visible variants */
export type TypeProductReviewsSummary = {
  __typename?: 'ProductReviewsSummary';
  /** Average rating, null when there are no reviews */
  averageRating: Maybe<Scalars['Float']['output']>;
  /** Number of reviews per star rating, from 5 stars to 1 */
  ratingCounts: Array<TypeProductReviewRatingCount>;
  /** Total number of reviews */
  totalCount: Scalars['Int']['output'];
};

/** One of possible product types */
export enum TypeProductTypeEnum {
  /** Basic product */
  Basic = 'BASIC',
  /** Gift voucher delivered by email after the order is paid */
  ElectronicGiftVoucher = 'ELECTRONIC_GIFT_VOUCHER',
  /** Product with inquiry form instead of add to cart button */
  Inquiry = 'INQUIRY',
  /** Gift voucher delivered printed as a regular product */
  PrintedGiftVoucher = 'PRINTED_GIFT_VOUCHER'
}

/** Cart products grouped by the reason why they cannot be delivered using the transport */
export type TypeProductsByTransportUnavailabilityReason = {
  __typename?: 'ProductsByTransportUnavailabilityReason';
  /** Cart products that cannot be delivered using the transport for this reason */
  products: Array<TypeProduct>;
  /** Reason why the products cannot be delivered using the transport */
  reason: TypeTransportUnavailabilityReasonInCartEnum;
};

export type TypePromoCode = {
  __typename?: 'PromoCode';
  /** Code of the promo code */
  code: Scalars['String']['output'];
  /** Total discount provided by this promo code */
  discountPrice: TypePrice;
  /** Type of the promo code */
  type: TypePromoCodeTypeEnum;
};

/** One of possible promo code types */
export enum TypePromoCodeTypeEnum {
  /** Discount type free transport and payment */
  FreeTransportPayment = 'free_transport_payment',
  /** Discount type nominal */
  Nominal = 'nominal',
  /** Discount type percent */
  Percent = 'percent'
}

/** Gift voucher purchased in the order */
export type TypePurchasedGiftVoucher = {
  __typename?: 'PurchasedGiftVoucher';
  /** Code of the gift voucher */
  code: Scalars['String']['output'];
  /** URL for downloading the gift voucher PDF */
  pdfUrl: Scalars['String']['output'];
  /** Catalog number of the purchased gift voucher product the voucher was generated from */
  productCatnum: Maybe<Scalars['String']['output']>;
  /** Date and time until the gift voucher is valid */
  validUntil: Scalars['DateTime']['output'];
  /** Value of the gift voucher including VAT */
  valueWithVat: Scalars['Money']['output'];
};

export type TypeQuery = {
  __typename?: 'Query';
  AdvertCode: Maybe<TypeAdvertCode>;
  AdvertImage: Maybe<TypeAdvertImage>;
  ArticleLink: Maybe<TypeArticleLink>;
  ArticleSite: Maybe<TypeArticleSite>;
  CompanyCustomerUser: Maybe<TypeCompanyCustomerUser>;
  CurrentCompanyCustomerUser: Maybe<TypeCurrentCompanyCustomerUser>;
  CurrentRegularCustomerUser: Maybe<TypeCurrentRegularCustomerUser>;
  /** List of available banks for GoPay bank transfer payment */
  GoPaySwifts: Array<TypeGoPayBankSwift>;
  MainVariant: Maybe<TypeMainVariant>;
  ParameterCheckboxFilterOption: Maybe<TypeParameterCheckboxFilterOption>;
  ParameterColorFilterOption: Maybe<TypeParameterColorFilterOption>;
  ParameterSliderFilterOption: Maybe<TypeParameterSliderFilterOption>;
  RegularCustomerUser: Maybe<TypeRegularCustomerUser>;
  RegularProduct: Maybe<TypeRegularProduct>;
  Variant: Maybe<TypeVariant>;
  /** Access personal data using hash received in email from personal data access request */
  accessPersonalData: TypePersonalData;
  /** Returns list of advert positions. */
  advertPositions: Array<TypeAdvertPosition>;
  /** Returns list of adverts, optionally filtered by `positionNames` */
  adverts: Array<TypeAdvert>;
  /** Returns article filtered using UUID or URL slug */
  article: Maybe<TypeNotBlogArticleInterface>;
  /** Returns list of articles that can be paginated using `first`, `last`, `before` and `after` keywords and filtered by `placement` */
  articles: TypeArticleConnection;
  /** Returns list of searched articles and blog articles */
  articlesSearch: Array<TypeArticleInterface>;
  /** Returns autocomplete favorites (products, categories, brands) configured for current domain */
  autocompleteFavorites: TypeAutocompleteFavorites;
  /** Returns blog article filtered using UUID or URL slug */
  blogArticle: Maybe<TypeBlogArticle>;
  /** Returns a list of the blog articles that can be paginated using `first`, `last`, `before` and `after` keywords */
  blogArticles: TypeBlogArticleConnection;
  /** Returns a complete list of the blog categories */
  blogCategories: Array<TypeBlogCategory>;
  /** Returns blog category filtered using UUID or URL slug */
  blogCategory: Maybe<TypeBlogCategory>;
  /** Returns brand filtered using UUID or URL slug */
  brand: Maybe<TypeBrand>;
  /** Returns list of searched brands */
  brandSearch: Array<TypeBrand>;
  /** Returns complete list of brands */
  brands: Array<TypeBrand>;
  /** Return cart of logged customer or cart by UUID for anonymous user */
  cart: Maybe<TypeCart>;
  /** Returns complete list of categories */
  categories: Array<TypeCategory>;
  /** Returns list of searched categories that can be paginated using `first`, `last`, `before` and `after` keywords */
  categoriesSearch: TypeCategoryConnection;
  /** Returns category filtered using UUID or URL slug */
  category: Maybe<TypeCategory>;
  /** Returns complaint filtered using UUID */
  complaint: TypeComplaint;
  /** Returns complaint resolutions variants */
  complaintResolution: Array<TypeComplaintResolution>;
  /** Returns complaint counts grouped by status */
  complaintStatusCounts: Array<TypeComplaintStatusCount>;
  /** Returns list of complaints that can be paginated using `first`, `last`, `before` and `after` keywords */
  complaints: TypeComplaintConnection;
  /** Check if customer can be registered with provided data */
  couldBeCustomerRegisteredQuery: Scalars['Boolean']['output'];
  /** Returns available countries */
  countries: Array<TypeCountry>;
  /** Returns currently logged in customer user */
  currentCustomerUser: Maybe<TypeCurrentCustomerUser>;
  /** Returns reviews written by the current customer user, regardless of their moderation status, newest first. When a product UUID is provided, only the reviews of the product and its variants are returned. The list can be paginated using `first`, `last`, `before` and `after` keywords */
  currentCustomerUserProductReviews: TypeCustomerUserProductReviewConnection;
  /** Returns customer user role groups the current customer user can assign */
  customerUserRoleGroups: Array<TypeCustomerUserRoleGroup>;
  /** Returns all customer users assigned to the current customer */
  customerUsers: Array<TypeBaseCustomerUser>;
  /** Returns a flag by uuid or url slug */
  flag: Maybe<TypeFlag>;
  /** Returns a complete list of the flags */
  flags: Maybe<Array<TypeFlag>>;
  /** Check if email is registered */
  isCustomerUserRegistered: Scalars['Boolean']['output'];
  /** Returns last order of the user or null if no order was placed yet */
  lastOrder: Maybe<TypeOrder>;
  /** Returns the AI agent (MCP client) that asks the logged-in customer for access, or null when the client or its redirect URI is unknown */
  mcpClient: Maybe<TypeMcpClient>;
  /** Returns AI agents (MCP clients) connected to the logged-in customer's account, the most recently connected first */
  mcpConnections: Array<TypeMcpConnection>;
  /** Returns complete navigation menu */
  navigation: Array<TypeNavigationItem>;
  /** Returns a list of notifications supposed to be displayed on all pages */
  notificationBars: Maybe<Array<TypeNotificationBar>>;
  /** Returns order filtered using UUID, orderNumber, or urlHash */
  order: Maybe<TypeOrder>;
  /** Returns list of order items that can be paginated using `first`, `last`, `before` and `after` keywords. Order items from orders that have a withdrawal request are always excluded */
  orderItems: TypeOrderItemConnection;
  /** Returns list of searched order items that can be paginated using `first`, `last`, `before` and `after` keywords. Order items from orders that have a withdrawal request are always excluded */
  orderItemsSearch: TypeOrderItemConnection;
  /** Returns payments available for the given order */
  orderPayments: TypeOrderPaymentsConfig;
  /** Returns order counts grouped by status */
  orderStatusCounts: Array<TypeOrderStatusCount>;
  /** Returns order URL hash resolved from a short-lived payment return hash */
  orderUrlHashByReturnHash: Maybe<Scalars['String']['output']>;
  /** Returns list of orders that can be paginated using `first`, `last`, `before` and `after` keywords */
  orders: Maybe<TypeOrderConnection>;
  /** Returns payment filtered using UUID */
  payment: Maybe<TypePayment>;
  /** Returns complete list of payment methods */
  payments: Array<TypePayment>;
  /** Return personal data page content and URL */
  personalDataPage: Maybe<TypePersonalDataPage>;
  /** Returns product filtered using UUID or URL slug */
  product: Maybe<TypeProduct>;
  /** Returns the delivery options usable for a single piece of the given product, independently of any cart */
  productDeliveryOptions: Array<TypeProductDeliveryOption>;
  /** Returns the stores where a single piece of the given product can be picked up using the given personal pickup transport, together with the expected pickup dates, independently of any cart */
  productDeliveryStores: TypeProductDeliveryStoreConnection;
  /** Find product list by UUID and type or if customer is logged, try find the the oldest list of the given type for the logged customer. The logged customer can also optionally pass the UUID of his product list. */
  productList: Maybe<TypeProductList>;
  productListsByType: Array<TypeProductList>;
  /** Returns list of ordered products that can be paginated using `first`, `last`, `before` and `after` keywords */
  products: TypeProductConnection;
  /** Returns list of products by catalog numbers */
  productsByCatnums: Array<TypeProduct>;
  /** Returns list of searched products that can be paginated using `first`, `last`, `before` and `after` keywords */
  productsSearch: TypeProductConnection;
  /** Returns promoted categories */
  promotedCategories: Array<TypeCategory>;
  /** Returns promoted products */
  promotedProducts: Array<TypeProduct>;
  /** Return recommended products from Luigi's Box by provided arguments */
  recommendedProducts: Array<TypeProduct>;
  /** Returns SEO settings for a specific page based on the url slug of that page */
  seoPage: Maybe<TypeSeoPage>;
  /** Returns current settings */
  settings: Maybe<TypeSettings>;
  /** Returns a complete list of the slider items */
  sliderItems: Array<TypeSliderItem>;
  /** Returns store filtered using UUID or URL slug */
  store: Maybe<TypeStore>;
  /** Returns list of stores that can be paginated using `first`, `last`, `before` and `after` keywords */
  stores: TypeStoreConnection;
  /** Returns complete list of transport methods */
  transport: Maybe<TypeTransport>;
  /** Returns available transport methods based on the current cart state */
  transports: Array<TypeTransport>;
};


export type TypeQueryGoPaySwiftsArgs = {
  currencyCode: Scalars['String']['input'];
};


export type TypeQueryAccessPersonalDataArgs = {
  hash: Scalars['String']['input'];
};


export type TypeQueryAdvertsArgs = {
  categoryUuid: InputMaybe<Scalars['Uuid']['input']>;
  positionNames: InputMaybe<Array<Scalars['String']['input']>>;
};


export type TypeQueryArticleArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryArticlesArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  placement?: InputMaybe<Array<TypeArticlePlacementTypeEnum>>;
};


export type TypeQueryArticlesSearchArgs = {
  searchInput: TypeSearchInput;
};


export type TypeQueryBlogArticleArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryBlogArticlesArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  onlyHomepageArticles?: InputMaybe<Scalars['Boolean']['input']>;
};


export type TypeQueryBlogCategoryArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryBrandArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryBrandSearchArgs = {
  searchInput: TypeSearchInput;
};


export type TypeQueryCartArgs = {
  cartInput: InputMaybe<TypeCartInput>;
};


export type TypeQueryCategoriesSearchArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  searchInput: TypeSearchInput;
};


export type TypeQueryCategoryArgs = {
  filter: InputMaybe<TypeProductFilter>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryComplaintArgs = {
  number: Scalars['String']['input'];
};


export type TypeQueryComplaintStatusCountsArgs = {
  filter: InputMaybe<TypeComplaintFilterInput>;
};


export type TypeQueryComplaintsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeComplaintFilterInput>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
};


export type TypeQueryCouldBeCustomerRegisteredQueryArgs = {
  companyNumber?: InputMaybe<Scalars['String']['input']>;
  email: Scalars['String']['input'];
};


export type TypeQueryCurrentCustomerUserProductReviewsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  productUuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryFlagArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryIsCustomerUserRegisteredArgs = {
  email: Scalars['String']['input'];
};


export type TypeQueryMcpClientArgs = {
  clientId: Scalars['String']['input'];
  redirectUri: Scalars['String']['input'];
};


export type TypeQueryOrderArgs = {
  orderNumber: InputMaybe<Scalars['String']['input']>;
  urlHash: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryOrderItemsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeOrderItemsFilterInput>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
};


export type TypeQueryOrderItemsSearchArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeOrderItemsFilterInput>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  searchInput: TypeSearchInput;
};


export type TypeQueryOrderPaymentsArgs = {
  orderUrlHash: InputMaybe<Scalars['String']['input']>;
  orderUuid: Scalars['Uuid']['input'];
};


export type TypeQueryOrderStatusCountsArgs = {
  filter: InputMaybe<TypeOrderFilterInput>;
};


export type TypeQueryOrderUrlHashByReturnHashArgs = {
  returnHash: Scalars['String']['input'];
};


export type TypeQueryOrdersArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeOrderFilterInput>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
};


export type TypeQueryPaymentArgs = {
  uuid: Scalars['Uuid']['input'];
};


export type TypeQueryProductArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryProductDeliveryOptionsArgs = {
  productUuid: Scalars['Uuid']['input'];
};


export type TypeQueryProductDeliveryStoresArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  coordinates?: InputMaybe<TypeCoordinates>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  productUuid: Scalars['Uuid']['input'];
  searchText?: InputMaybe<Scalars['String']['input']>;
  transportUuid: Scalars['Uuid']['input'];
};


export type TypeQueryProductListArgs = {
  input: TypeProductListInput;
};


export type TypeQueryProductListsByTypeArgs = {
  productListType: TypeProductListTypeEnum;
};


export type TypeQueryProductsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  brandSlug: InputMaybe<Scalars['String']['input']>;
  categorySlug: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  flagSlug: InputMaybe<Scalars['String']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
};


export type TypeQueryProductsByCatnumsArgs = {
  catnums: Array<Scalars['String']['input']>;
};


export type TypeQueryProductsSearchArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  filter: InputMaybe<TypeProductFilter>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode: InputMaybe<TypeProductOrderingModeEnum>;
  search: InputMaybe<Scalars['String']['input']>;
  searchInput: TypeSearchInput;
};


export type TypeQueryRecommendedProductsArgs = {
  itemUuids: InputMaybe<Array<Scalars['Uuid']['input']>>;
  limit?: InputMaybe<Scalars['Int']['input']>;
  recommendationType: TypeRecommendationType;
  recommenderClientIdentifier: InputMaybe<Scalars['String']['input']>;
  userIdentifier: Scalars['Uuid']['input'];
};


export type TypeQuerySeoPageArgs = {
  pageSlug: Scalars['String']['input'];
};


export type TypeQueryStoreArgs = {
  urlSlug: InputMaybe<Scalars['String']['input']>;
  uuid: InputMaybe<Scalars['Uuid']['input']>;
};


export type TypeQueryStoresArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  coordinates?: InputMaybe<TypeCoordinates>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};


export type TypeQueryTransportArgs = {
  uuid: Scalars['Uuid']['input'];
};


export type TypeQueryTransportsArgs = {
  cartUuid: InputMaybe<Scalars['Uuid']['input']>;
};

export enum TypeRecommendationType {
  Basket = 'basket',
  BasketPopup = 'basket_popup',
  Category = 'category',
  ItemDetail = 'item_detail',
  Personalized = 'personalized'
}

export type TypeRecoverPasswordInput = {
  /** Uuid of the cart that should be merged to the cart of the user */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Customer user email. */
  email: Scalars['String']['input'];
  /** Hash */
  hash: Scalars['String']['input'];
  /** New customer user password. */
  newPassword: Scalars['Password']['input'];
  /** Uuids of product lists that should be merged to the product lists of the user */
  productListsUuids: Array<Scalars['Uuid']['input']>;
  /** A boolean pointer to indicate if the current customer user cart should be overwritten by the cart with cartUuid */
  shouldOverwriteCustomerUserCart: Scalars['Boolean']['input'];
};

export type TypeRefreshTokenInput = {
  /** The refresh token. */
  refreshToken: Scalars['String']['input'];
};

export type TypeRegistrationByOrderInput = {
  /** Order URL hash */
  orderUrlHash: Scalars['String']['input'];
  /** Customer user password */
  password: Scalars['Password']['input'];
  /** Uuids of product lists that should be merged to the product lists of the user after registration */
  productListsUuids: Array<Scalars['Uuid']['input']>;
};

/** Represents the main input object to register customer user */
export type TypeRegistrationDataInput = {
  /** UUID */
  billingAddressUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Uuid of the cart that should be merged to the cart of the newly registered user */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Billing address city name (will be on the tax invoice) */
  city: Scalars['String']['input'];
  /** Determines whether the customer is a company or not. */
  companyCustomer?: InputMaybe<Scalars['Boolean']['input']>;
  /** The customer’s company name (required when companyCustomer is true) */
  companyName?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company identification number (required when companyCustomer is true) */
  companyNumber?: InputMaybe<Scalars['String']['input']>;
  /** The customer’s company tax number (required when companyCustomer is true) */
  companyTaxNumber?: InputMaybe<Scalars['String']['input']>;
  /** Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice) */
  country: Scalars['String']['input'];
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** Customer user first name */
  firstName: Scalars['String']['input'];
  /** Customer user last name */
  lastName: Scalars['String']['input'];
  /** Whether customer user should receive newsletters or not */
  newsletterSubscription: Scalars['Boolean']['input'];
  /** Customer user password */
  password: Scalars['Password']['input'];
  /** Billing address zip code (will be on the tax invoice) */
  postcode: Scalars['String']['input'];
  /** Uuids of product lists that should be merged to the product lists of the user after registration */
  productListsUuids: Array<Scalars['Uuid']['input']>;
  /** Billing address street name (will be on the tax invoice) */
  street: Scalars['String']['input'];
  /** The customer's telephone */
  telephone: TypePhoneDataInput;
};

/** Represents a regular customer user */
export type TypeRegularCustomerUser = TypeBaseCustomerUser & {
  __typename?: 'RegularCustomerUser';
  /** UUID */
  billingAddressUuid: Scalars['Uuid']['output'];
  /** Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed) */
  canRoleGroupBeChangedByCurrentCustomerUser: Scalars['Boolean']['output'];
  /** city name */
  city: Maybe<Scalars['String']['output']>;
  /** Billing address country */
  country: Maybe<TypeCountry>;
  /** Default customer delivery addresses */
  defaultDeliveryAddress: Maybe<TypeDeliveryAddress>;
  /** List of delivery addresses */
  deliveryAddresses: Array<TypeDeliveryAddress>;
  /** Email address */
  email: Scalars['String']['output'];
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Whether the customer user has password set or not */
  hasPasswordSet: Scalars['Boolean']['output'];
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Whether customer user receives newsletters or not */
  newsletterSubscription: Scalars['Boolean']['output'];
  /** zip code */
  postcode: Maybe<Scalars['String']['output']>;
  /** The name of the customer pricing group */
  pricingGroup: Scalars['String']['output'];
  /** The customer user role group */
  roleGroup: TypeCustomerUserRoleGroup;
  roles: Array<TypeCustomerUserRoleEnum>;
  /** Sales representative assigned to customer */
  salesRepresentative: Maybe<TypeSalesRepresentative>;
  /** street name */
  street: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

/** Represents a product */
export type TypeRegularProduct = TypeBreadcrumb & TypeHreflang & TypeProduct & TypeSeo & TypeSlug & {
  __typename?: 'RegularProduct';
  accessories: Array<TypeProduct>;
  /** Additional services offered with the product on the current domain */
  additionalServices: Array<TypeAdditionalService>;
  availability: TypeAvailability;
  /** Number of the stores where the product is available (null for main variants) */
  availableStoresCount: Maybe<Scalars['Int']['output']>;
  /** Brand of product */
  brand: Maybe<TypeBrand>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Product catalog number */
  catalogNumber: Scalars['String']['output'];
  /** List of categories */
  categories: Array<TypeCategory>;
  description: Maybe<Scalars['String']['output']>;
  /** EAN */
  ean: Maybe<Scalars['String']['output']>;
  /** Expected restocking date, filled whenever set and not passed yet */
  expectedRestockingDate: Maybe<Scalars['DateTime']['output']>;
  files: Array<TypeFile>;
  /** List of flags */
  flags: Array<TypeFlag>;
  /** The full name of the product, which consists of a prefix, name, and a suffix */
  fullName: Scalars['String']['output'];
  /** Gift price for the product when is as gift */
  giftPrice: TypeProductPrice;
  /** List of gift products */
  gifts: Array<TypeProduct>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Product id */
  id: Scalars['Int']['output'];
  /** Product images */
  images: Array<TypeImage>;
  /** Number of product images */
  imagesCount: Scalars['Int']['output'];
  /** Whether the product allows purchasing more items than are currently in stock */
  isAllowedNegativeStock: Scalars['Boolean']['output'];
  /** Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied */
  isCurrentlyOutOfStock: Scalars['Boolean']['output'];
  isInquiryType: Scalars['Boolean']['output'];
  isMainVariant: Scalars['Boolean']['output'];
  /** Whether a cart containing this product is limited to personal pickup transports */
  isPersonalPickupOnly: Scalars['Boolean']['output'];
  isSellingDenied: Scalars['Boolean']['output'];
  isVisible: Scalars['Boolean']['output'];
  /** Product link */
  link: Scalars['String']['output'];
  /** Main category of the product */
  mainCategory: Maybe<TypeCategory>;
  /** Product image by params */
  mainImage: Maybe<TypeImage>;
  /** Localized product name (domain dependent) */
  name: Scalars['String']['output'];
  /** Name prefix */
  namePrefix: Maybe<Scalars['String']['output']>;
  /** Name suffix */
  nameSuffix: Maybe<Scalars['String']['output']>;
  orderingPriority: Scalars['Int']['output'];
  parameters: Array<TypeParameter>;
  /** Product part number */
  partNumber: Maybe<Scalars['String']['output']>;
  /** Product price */
  price: TypeProductPrice;
  productType: TypeProductTypeEnum;
  productVideos: Array<TypeVideoToken>;
  /** Quantity required to qualify for the buy X + Y free promotion (null when not set) */
  promotionBuyQuantity: Maybe<Scalars['Int']['output']>;
  /** Quantity given for free in the buy X + Y free promotion (null when not set) */
  promotionFreeQuantity: Maybe<Scalars['Int']['output']>;
  /** List of related products */
  relatedProducts: Array<TypeProduct>;
  /** Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain */
  reviews: Maybe<TypeProductReviewConnection>;
  /** Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant */
  reviewsSummary: Maybe<TypeProductReviewsSummary>;
  /** SEO attributes of the product page */
  seo: TypeSeoAttributes;
  /** Localized product short description (domain dependent) */
  shortDescription: Maybe<Scalars['String']['output']>;
  /** Product URL slug */
  slug: Scalars['String']['output'];
  /** Count of quantity on stock */
  stockQuantity: Maybe<Scalars['Int']['output']>;
  unit: TypeUnit;
  /** List of product's unique selling propositions */
  usps: Array<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  vatPercent: Scalars['String']['output'];
  /** Zbozi.cz category text assigned to the product main category */
  zboziCategory: Maybe<Scalars['String']['output']>;
};


/** Represents a product */
export type TypeRegularProductImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeRegularProductImagesCountArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeRegularProductMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeRegularProductReviewsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode?: InputMaybe<TypeProductReviewOrderingModeEnum>;
};

export type TypeRemoveCodeFromCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Discount coupon or gift voucher code to be removed */
  code: Scalars['String']['input'];
};

export type TypeRemoveCustomerUserDataInput = {
  /** Customer user UUID */
  customerUserUuid: Scalars['Uuid']['input'];
};

export type TypeRemoveFromCartInput = {
  /** Cart item UUID */
  cartItemUuid: Scalars['Uuid']['input'];
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

export type TypeRestoreCartGiftInput = {
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** UUID of the removed gift product to restore */
  giftProductUuid: Scalars['Uuid']['input'];
  /** UUID of the product in the cart the removed gift belongs to */
  mainProductUuid: Scalars['Uuid']['input'];
};

export type TypeRevokeMcpConnectionInput = {
  /** UUID of the connection of the AI agent */
  uuid: Scalars['Uuid']['input'];
};

/** Represents sales representative */
export type TypeSalesRepresentative = {
  __typename?: 'SalesRepresentative';
  /** Email address */
  email: Maybe<Scalars['String']['output']>;
  /** First name */
  firstName: Maybe<Scalars['String']['output']>;
  /** Sales representative image */
  image: Maybe<TypeImage>;
  /** Last name */
  lastName: Maybe<Scalars['String']['output']>;
  /** Phone number */
  telephone: Maybe<Scalars['String']['output']>;
  /** Phone number data */
  telephoneData: Maybe<TypePhoneData>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


/** Represents sales representative */
export type TypeSalesRepresentativeImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** Represents search input object */
export type TypeSearchInput = {
  isAutocomplete: Scalars['Boolean']['input'];
  /** Ordered list of parameters used in Luigi's Box to ensure same order of parameters in search results */
  parameters?: InputMaybe<Array<Scalars['Uuid']['input']>>;
  search: Scalars['String']['input'];
  /** Random identifier that groups the search queries sent since the last full page load (e.g. autocomplete queries followed by a search) in search statistics. It must not identify the user. A value longer than 64 characters is ignored. */
  sessionId?: InputMaybe<Scalars['String']['input']>;
  /** Unique identifier of the user who initiated the search in format UUID version 4 (^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[ABab89][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}$/) */
  userIdentifier: Scalars['Uuid']['input'];
};

/** Selling price type */
export enum TypeSellingPriceTypeEnum {
  /** Without VAT */
  WithoutVat = 'WITHOUT_VAT',
  /** With VAT */
  WithVat = 'WITH_VAT'
}

/** Represents entity with SEO attributes */
export type TypeSeo = {
  /** SEO attributes of the entity's page */
  seo: TypeSeoAttributes;
};

/** SEO attributes of a page exactly as set in the administration, the fallbacks (e.g. the name of the entity as the title) are up to the API consumer */
export type TypeSeoAttributes = {
  __typename?: 'SeoAttributes';
  /** Absolute canonical URL of the page */
  canonicalUrl: Maybe<Scalars['String']['output']>;
  /** Main heading of the page, always null for SeoPage as the heading of a static page is given by the storefront */
  h1: Maybe<Scalars['String']['output']>;
  /** Description for meta tag */
  metaDescription: Maybe<Scalars['String']['output']>;
  /** Value for the robots meta tag (e.g. "noindex, nofollow"), null keeps the storefront default */
  metaRobots: Maybe<Scalars['String']['output']>;
  /** Document's title that is shown in a browser's title */
  title: Maybe<Scalars['String']['output']>;
};

/** Represents SEO settings for specific page */
export type TypeSeoPage = TypeHreflang & TypeSeo & {
  __typename?: 'SeoPage';
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Description for og:description meta tag */
  ogDescription: Maybe<Scalars['String']['output']>;
  /** Image for og image meta tag by params */
  ogImage: Maybe<TypeImage>;
  /** Title for og:title meta tag */
  ogTitle: Maybe<Scalars['String']['output']>;
  /** SEO attributes of the page */
  seo: TypeSeoAttributes;
};

/** Represents settings of SEO */
export type TypeSeoSetting = {
  __typename?: 'SeoSetting';
  /** IDs of the other domains in the current domain's alternative language group */
  alternativeDomainIds: Array<Scalars['Int']['output']>;
  /** Organization details for structured data on the current domain */
  organization: TypeOrganizationSetting;
  /** Robots.txt's file content */
  robotsTxtContent: Maybe<Scalars['String']['output']>;
  /** Complement to title */
  titleAddOn: Maybe<Scalars['String']['output']>;
};

export type TypeSetCartItemAdditionalServicesInput = {
  /** UUIDs of the additional services chosen for the cart item. The previously chosen services are replaced by the provided set. */
  additionalServiceUuids: Array<Scalars['Uuid']['input']>;
  /** Cart item UUID */
  cartItemUuid: Scalars['Uuid']['input'];
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

/** Represents settings of the current domain */
export type TypeSettings = {
  __typename?: 'Settings';
  /** Main text for contact form */
  contactFormMainText: Maybe<Scalars['String']['output']>;
  /** Content Security Policy header value */
  cspHeader: Scalars['String']['output'];
  /** ID of the default pricing group for the current domain */
  defaultPricingGroupId: Scalars['Int']['output'];
  /** Timezone that is used for displaying time */
  displayTimezone: Scalars['String']['output'];
  /** Returns the localized description of email delivery for electronic gift vouchers */
  emailTransportDescription: Maybe<Scalars['String']['output']>;
  /** Returns true if Heureka is available for the current domain */
  heurekaEnabled: Scalars['Boolean']['output'];
  /** Main blog category URL and background image */
  mainBlogCategoryData: TypeMainBlogCategoryData;
  /** Returns available phone prefixes for current domain */
  phonePrefixes: Array<TypePhonePrefix>;
  /** Settings related to pricing */
  pricing: TypePricingSetting;
  /** Returns privacy policy article's url */
  privacyPolicyArticleUrl: Maybe<Scalars['String']['output']>;
  /** Minimal average rating a product needs to show review stars in product lists, null means no limit */
  productReviewMinimalAverageRatingForListing: Maybe<Scalars['Float']['output']>;
  /** Returns product review policy article's url */
  productReviewPolicyArticleUrl: Maybe<Scalars['String']['output']>;
  /** Returns true if product reviews are enabled on the current domain */
  productReviewsEnabled: Scalars['Boolean']['output'];
  /** Settings related to SEO */
  seo: TypeSeoSetting;
  /** Returns available social network logins */
  socialNetworkLoginConfig: Array<TypeLoginTypeEnum>;
  /** Returns true if customers can connect AI agents (MCP clients) to their account on the current domain */
  storefrontMcpEnabled: Scalars['Boolean']['output'];
  /** Returns Terms and Conditions article's url */
  termsAndConditionsArticleUrl: Maybe<Scalars['String']['output']>;
  /** Returns User consent policy article's url */
  userConsentPolicyArticleUrl: Maybe<Scalars['String']['output']>;
};

export type TypeSliderItem = {
  __typename?: 'SliderItem';
  /** Custom text for the slider button */
  buttonText: Maybe<Scalars['String']['output']>;
  /** Slider description */
  description: Maybe<Scalars['String']['output']>;
  /** Slider item images */
  images: Array<TypeImage>;
  /** Target link */
  link: Scalars['String']['output'];
  /** Slider item image by params */
  mainImage: TypeImage;
  /** Slider name */
  name: Scalars['String']['output'];
  /** Opacity level for the background color of the slider description box */
  opacity: Scalars['Float']['output'];
  /** RGB color code for the background of the slider description box */
  rgbBackgroundColor: Scalars['String']['output'];
  /** Friendly route name if exists, NULL for unknown (e.g., external) links */
  routeName: Maybe<TypeFriendlyUrlRouteEnum>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeSliderItemImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


export type TypeSliderItemMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** Represents entity retrievable by slug */
export type TypeSlug = {
  name: Maybe<Scalars['String']['output']>;
  slug: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};

export type TypeStore = TypeBreadcrumb & TypeSeo & TypeSlug & {
  __typename?: 'Store';
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Store address city */
  city: Scalars['String']['output'];
  /** Store address country */
  country: TypeCountry;
  /** Store description */
  description: Maybe<Scalars['String']['output']>;
  /** Description of how to get to the store */
  directions: Maybe<Scalars['String']['output']>;
  /** Distance from the user in meters */
  distance: Maybe<Scalars['Int']['output']>;
  /** Store email */
  email: Maybe<Scalars['String']['output']>;
  /** Expected delivery date of an order picked up at this store when the given transport is used. When a cart is provided, the expected restocking dates of its items are taken into account. Null when no delivery date can be promised. For a single piece of a product independently of any cart, use the productDeliveryStores query instead. */
  expectedDeliveryDate: Maybe<Scalars['DateTime']['output']>;
  /** Store images */
  images: Array<TypeImage>;
  /** Is set as default store */
  isDefault: Scalars['Boolean']['output'];
  /** Store location latitude */
  latitude: Maybe<Scalars['String']['output']>;
  /** Store location longitude */
  longitude: Maybe<Scalars['String']['output']>;
  /** Transport image by params */
  mainImage: Maybe<TypeImage>;
  /** Store name */
  name: Scalars['String']['output'];
  /** Store opening hours */
  openingHours: TypeOpeningHours;
  /** Store phone */
  phone: Maybe<Scalars['String']['output']>;
  /** Store address postcode */
  postcode: Scalars['String']['output'];
  /** SEO attributes of the store page */
  seo: TypeSeoAttributes;
  /** Store URL slug */
  slug: Scalars['String']['output'];
  specialMessage: Maybe<Scalars['String']['output']>;
  /** Store address street */
  street: Scalars['String']['output'];
  /** UUID */
  uuid: Scalars['Uuid']['output'];
};


export type TypeStoreExpectedDeliveryDateArgs = {
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  transportUuid: Scalars['Uuid']['input'];
};


export type TypeStoreImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


export type TypeStoreMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** A connection to a list of items. */
export type TypeStoreConnection = {
  __typename?: 'StoreConnection';
  /** Information to aid in pagination. */
  edges: Maybe<Array<Maybe<TypeStoreEdge>>>;
  /** Information to aid in pagination. */
  pageInfo: TypePageInfo;
  /** Coordinates found by the store search text */
  searchCoordinates: Maybe<TypeStoreSearchCoordinates>;
  /** Total number of stores */
  totalCount: Scalars['Int']['output'];
};

/** An edge in a connection. */
export type TypeStoreEdge = {
  __typename?: 'StoreEdge';
  /** A cursor for use in pagination. */
  cursor: Scalars['String']['output'];
  /** The item at the end of the edge. */
  node: Maybe<TypeStore>;
};

/** Status of store opening */
export enum TypeStoreOpeningStatusEnum {
  /** Store is currently closed */
  Closed = 'CLOSED',
  /** Store will be closed soon */
  ClosedSoon = 'CLOSED_SOON',
  /** Store is currently opened */
  Open = 'OPEN',
  /** Store will be opened soon */
  OpenSoon = 'OPEN_SOON'
}

export type TypeStoreSearchCoordinates = {
  __typename?: 'StoreSearchCoordinates';
  /** Search result latitude */
  latitude: Scalars['Float']['output'];
  /** Search result longitude */
  longitude: Scalars['Float']['output'];
};

export type TypeToken = {
  __typename?: 'Token';
  accessToken: Scalars['String']['output'];
  refreshToken: Scalars['String']['output'];
};

/** Represents a transport */
export type TypeTransport = {
  __typename?: 'Transport';
  /** Localized transport description (domain dependent) */
  description: Maybe<Scalars['String']['output']>;
  /** Expected delivery date of an order placed today. When a cart is provided, the expected restocking dates of its items are taken into account. For a personal pickup transport the date of the store selected in the cart is used, otherwise the best possible date across all stores. Null when no delivery date can be promised. For a single piece of a product independently of any cart, use the productDeliveryOptions query instead. */
  expectedDeliveryDate: Maybe<Scalars['DateTime']['output']>;
  /** Transport group */
  group: Maybe<TypeTransportGroup>;
  /** Transport images */
  images: Array<TypeImage>;
  /** Localized transport instruction (domain dependent) */
  instructions: Maybe<Scalars['String']['output']>;
  /** Transport image by params */
  mainImage: Maybe<TypeImage>;
  /** Transport name */
  name: Scalars['String']['output'];
  /** List of assigned payments */
  payments: Array<TypePayment>;
  /** Transport position */
  position: Scalars['Int']['output'];
  /** Transport price based on the current cart state. For a single piece of a product independently of any cart, use the productDeliveryOptions query instead. */
  price: TypePrice;
  /** Cart products that cannot be delivered using this transport, grouped by the reason (empty when the transport can be selected) */
  productsBlockingSelectionInCart: Array<TypeProductsByTransportUnavailabilityReason>;
  /** Stores available for personal pickup */
  stores: Maybe<TypeStoreConnection>;
  /** Code of transport type */
  transportTypeCode: TypeTransportTypeEnum;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  vatPercent: Scalars['String']['output'];
};


/** Represents a transport */
export type TypeTransportExpectedDeliveryDateArgs = {
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};


/** Represents a transport */
export type TypeTransportImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a transport */
export type TypeTransportMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a transport */
export type TypeTransportPriceArgs = {
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};


/** Represents a transport */
export type TypeTransportProductsBlockingSelectionInCartArgs = {
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};


/** Represents a transport */
export type TypeTransportStoresArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  coordinates?: InputMaybe<TypeCoordinates>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  searchText?: InputMaybe<Scalars['String']['input']>;
};

/** Represents a transport group */
export type TypeTransportGroup = {
  __typename?: 'TransportGroup';
  /** Transport group image by params */
  mainImage: Maybe<TypeImage>;
  /** Transport group name */
  name: Scalars['String']['output'];
  /** Transport group position */
  position: Scalars['Int']['output'];
  /** Transport group UUID */
  uuid: Scalars['Uuid']['output'];
};


/** Represents a transport group */
export type TypeTransportGroupMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};

/** One of the possible methods of the transport type */
export enum TypeTransportTypeEnum {
  Common = 'common',
  Email = 'email',
  Packetery = 'packetery',
  PersonalPickup = 'personal_pickup'
}

/** Reason why a transport cannot be selected for the given cart */
export enum TypeTransportUnavailabilityReasonInCartEnum {
  ElectronicGiftVoucherOnly = 'electronic_gift_voucher_only',
  EmailTransportNotAllowed = 'email_transport_not_allowed',
  ExcludedForProduct = 'excluded_for_product',
  PersonalPickupRequired = 'personal_pickup_required'
}

/** Represents a unit */
export type TypeUnit = {
  __typename?: 'Unit';
  /** Localized unit name (domain dependent) */
  name: Scalars['String']['output'];
};

/** Payment state of the order after checking the payment status */
export type TypeUpdatePaymentStatusResult = {
  __typename?: 'UpdatePaymentStatusResult';
  /** Content to be displayed on the order confirmation page */
  confirmationPageContent: TypeOrderConfirmationPageContent;
  /** Indicates whether order payment is still being processed with GoPay payment type */
  hasPaymentInProcess: Scalars['Boolean']['output'];
  /** Indicates whether the customer is still expected to pay the order online (the order has an unpaid external payment that is not being processed, the order is not cancelled and there is still an amount left to pay) */
  isAwaitingPayment: Scalars['Boolean']['output'];
  /** Indicates whether the order is paid successfully with GoPay payment type */
  isPaid: Scalars['Boolean']['output'];
  /** URL for accessing the last payment transaction on a gateway without invoking the new payment transaction */
  lastExternalPaymentUrl: Maybe<Scalars['String']['output']>;
  /** Current status of the last external payment transaction */
  lastPaymentStatus: Maybe<Scalars['String']['output']>;
  /** Unique order number */
  orderNumber: Scalars['String']['output'];
  /** Name of the current order payment method */
  paymentName: Scalars['String']['output'];
  /** Number of payment transactions created for the order */
  paymentTransactionsCount: Scalars['Int']['output'];
};

/** Represents a product */
export type TypeVariant = TypeBreadcrumb & TypeHreflang & TypeProduct & TypeSeo & TypeSlug & {
  __typename?: 'Variant';
  accessories: Array<TypeProduct>;
  /** Additional services offered with the product on the current domain */
  additionalServices: Array<TypeAdditionalService>;
  availability: TypeAvailability;
  /** Number of the stores where the product is available (null for main variants) */
  availableStoresCount: Maybe<Scalars['Int']['output']>;
  /** Brand of product */
  brand: Maybe<TypeBrand>;
  /** Hierarchy of the current element in relation to the structure */
  breadcrumb: Array<TypeLink>;
  /** Product catalog number */
  catalogNumber: Scalars['String']['output'];
  /** List of categories */
  categories: Array<TypeCategory>;
  description: Maybe<Scalars['String']['output']>;
  /** EAN */
  ean: Maybe<Scalars['String']['output']>;
  /** Expected restocking date, filled whenever set and not passed yet */
  expectedRestockingDate: Maybe<Scalars['DateTime']['output']>;
  files: Array<TypeFile>;
  /** List of flags */
  flags: Array<TypeFlag>;
  /** The full name of the product, which consists of a prefix, name, and a suffix */
  fullName: Scalars['String']['output'];
  /** Gift price for the product when is as gift */
  giftPrice: TypeProductPrice;
  /** List of gift products */
  gifts: Array<TypeProduct>;
  /** Alternate links for hreflang meta tags */
  hreflangLinks: Array<TypeHreflangLink>;
  /** Product id */
  id: Scalars['Int']['output'];
  /** Product images */
  images: Array<TypeImage>;
  /** Number of product images */
  imagesCount: Scalars['Int']['output'];
  /** Whether the product allows purchasing more items than are currently in stock */
  isAllowedNegativeStock: Scalars['Boolean']['output'];
  /** Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied */
  isCurrentlyOutOfStock: Scalars['Boolean']['output'];
  isInquiryType: Scalars['Boolean']['output'];
  isMainVariant: Scalars['Boolean']['output'];
  /** Whether a cart containing this product is limited to personal pickup transports */
  isPersonalPickupOnly: Scalars['Boolean']['output'];
  isSellingDenied: Scalars['Boolean']['output'];
  isVisible: Scalars['Boolean']['output'];
  /** Product link */
  link: Scalars['String']['output'];
  /** Main category of the product */
  mainCategory: Maybe<TypeCategory>;
  /** Product image by params */
  mainImage: Maybe<TypeImage>;
  mainVariant: Maybe<TypeMainVariant>;
  /** Localized product name (domain dependent) */
  name: Scalars['String']['output'];
  /** Name prefix */
  namePrefix: Maybe<Scalars['String']['output']>;
  /** Name suffix */
  nameSuffix: Maybe<Scalars['String']['output']>;
  orderingPriority: Scalars['Int']['output'];
  parameters: Array<TypeParameter>;
  /** Product part number */
  partNumber: Maybe<Scalars['String']['output']>;
  /** Product price */
  price: TypeProductPrice;
  productType: TypeProductTypeEnum;
  productVideos: Array<TypeVideoToken>;
  /** Quantity required to qualify for the buy X + Y free promotion (null when not set) */
  promotionBuyQuantity: Maybe<Scalars['Int']['output']>;
  /** Quantity given for free in the buy X + Y free promotion (null when not set) */
  promotionFreeQuantity: Maybe<Scalars['Int']['output']>;
  /** List of related products */
  relatedProducts: Array<TypeProduct>;
  /** Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain */
  reviews: Maybe<TypeProductReviewConnection>;
  /** Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant */
  reviewsSummary: Maybe<TypeProductReviewsSummary>;
  /** SEO attributes of the product page */
  seo: TypeSeoAttributes;
  /** Localized product short description (domain dependent) */
  shortDescription: Maybe<Scalars['String']['output']>;
  /** Product URL slug */
  slug: Scalars['String']['output'];
  /** Count of quantity on stock */
  stockQuantity: Maybe<Scalars['Int']['output']>;
  unit: TypeUnit;
  /** List of product's unique selling propositions */
  usps: Array<Scalars['String']['output']>;
  /** UUID */
  uuid: Scalars['Uuid']['output'];
  vatPercent: Scalars['String']['output'];
  /** Zbozi.cz category text assigned to the product main category */
  zboziCategory: Maybe<Scalars['String']['output']>;
};


/** Represents a product */
export type TypeVariantImagesArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeVariantImagesCountArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeVariantMainImageArgs = {
  type?: InputMaybe<Scalars['String']['input']>;
};


/** Represents a product */
export type TypeVariantReviewsArgs = {
  after: InputMaybe<Scalars['String']['input']>;
  before: InputMaybe<Scalars['String']['input']>;
  first: InputMaybe<Scalars['Int']['input']>;
  last: InputMaybe<Scalars['Int']['input']>;
  orderingMode?: InputMaybe<TypeProductReviewOrderingModeEnum>;
};

export type TypeVideoToken = {
  __typename?: 'VideoToken';
  description: Maybe<Scalars['String']['output']>;
  token: Scalars['String']['output'];
};
