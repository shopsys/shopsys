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

export type TypeApplyCodeToCartInput = {
  /** Cart identifier or null if customer is logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
  /** Discount coupon or gift voucher code to be applied */
  code: Scalars['String']['input'];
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

export type TypeCartInput = {
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
};

/** One of possible types of the cart item */
export enum TypeCartItemTypeEnum {
  Product = 'product',
  ProductGift = 'productGift'
}

/** Category automated filter types */
export enum TypeCategoryAutomatedFilterEnum {
  NewProducts = 'newProducts',
  OnStock = 'onStock',
  SpecialPrices = 'specialPrices'
}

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

export type TypeCreateWatchdogInput = {
  /** The customer's email address */
  email: Scalars['String']['input'];
  /** Product UUID */
  productUuid: Scalars['Uuid']['input'];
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
  customerUserUuid?: InputMaybe<Scalars['Uuid']['input']>;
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

/** One of the possible methods of the customer user login */
export enum TypeLoginTypeEnum {
  Admin = 'admin',
  Facebook = 'facebook',
  Google = 'google',
  Seznam = 'seznam',
  Web = 'web'
}

/** Represents the main input object to subscribe for e-mail newsletter */
export type TypeNewsletterSubscriptionDataInput = {
  email: Scalars['String']['input'];
};

/** Represents the status of the order confirmation page content. */
export enum TypeOrderConfirmationPageContentStatusEnum {
  Failed = 'FAILED',
  InProcess = 'IN_PROCESS',
  Successful = 'SUCCESSFUL'
}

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

/** Represents the type of the parameter */
export enum TypeParameterTypeEnum {
  Checkbox = 'CHECKBOX',
  Color = 'COLOR',
  Slider = 'SLIDER'
}

/** One of the possible methods of the payment type */
export enum TypePaymentTypeEnum {
  BankTransfer = 'bankTransfer',
  Basic = 'basic',
  GiftVoucher = 'giftVoucher',
  GoPay = 'goPay'
}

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

/** Represents phone number input */
export type TypePhoneDataInput = {
  /** Phone prefix country code in ISO 3166-1 alpha-2 */
  countryCode: Scalars['String']['input'];
  /** Phone number without prefix */
  number: Scalars['String']['input'];
  /** Phone prefix (eg. +420) */
  prefix: Scalars['String']['input'];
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

/** One of possible moderation statuses of a product review */
export enum TypeProductReviewStatusEnum {
  /** The review is approved and publicly visible */
  Approved = 'APPROVED',
  /** The review is waiting for moderation */
  Pending = 'PENDING',
  /** The review was rejected */
  Rejected = 'REJECTED'
}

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

/** One of possible promo code types */
export enum TypePromoCodeTypeEnum {
  /** Discount type free transport and payment */
  FreeTransportPayment = 'free_transport_payment',
  /** Discount type nominal */
  Nominal = 'nominal',
  /** Discount type percent */
  Percent = 'percent'
}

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

export type TypeSetCartItemAdditionalServicesInput = {
  /** UUIDs of the additional services chosen for the cart item. The previously chosen services are replaced by the provided set. */
  additionalServiceUuids: Array<Scalars['Uuid']['input']>;
  /** Cart item UUID */
  cartItemUuid: Scalars['Uuid']['input'];
  /** Cart identifier, new cart will be created if not provided and customer is not logged in */
  cartUuid?: InputMaybe<Scalars['Uuid']['input']>;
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
