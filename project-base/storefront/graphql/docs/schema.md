# Schema Types

<details>
  <summary><strong>Table of Contents</strong></summary>

  * [Query](#query)
  * [Mutation](#mutation)
  * [Objects](#objects)
    * [AddProductResult](#addproductresult)
    * [AddToCartResult](#addtocartresult)
    * [AdditionalService](#additionalservice)
    * [AdvertCode](#advertcode)
    * [AdvertImage](#advertimage)
    * [AdvertPosition](#advertposition)
    * [AppliedGiftVoucher](#appliedgiftvoucher)
    * [ArticleConnection](#articleconnection)
    * [ArticleEdge](#articleedge)
    * [ArticleLink](#articlelink)
    * [ArticleSite](#articlesite)
    * [AutocompleteFavorites](#autocompletefavorites)
    * [Availability](#availability)
    * [BlogArticle](#blogarticle)
    * [BlogArticleAuthor](#blogarticleauthor)
    * [BlogArticleConnection](#blogarticleconnection)
    * [BlogArticleEdge](#blogarticleedge)
    * [BlogCategory](#blogcategory)
    * [Brand](#brand)
    * [BrandFilterOption](#brandfilteroption)
    * [Cart](#cart)
    * [CartGiftVoucherModificationsResult](#cartgiftvouchermodificationsresult)
    * [CartItem](#cartitem)
    * [CartItemModificationsResult](#cartitemmodificationsresult)
    * [CartModificationsResult](#cartmodificationsresult)
    * [CartMultipleAddedProductModificationsResult](#cartmultipleaddedproductmodificationsresult)
    * [CartPaymentModificationsResult](#cartpaymentmodificationsresult)
    * [CartPromoCodeModificationsResult](#cartpromocodemodificationsresult)
    * [CartRemovedProductGift](#cartremovedproductgift)
    * [CartTransportModificationsResult](#carttransportmodificationsresult)
    * [Category](#category)
    * [CategoryConnection](#categoryconnection)
    * [CategoryEdge](#categoryedge)
    * [CategoryHierarchyItem](#categoryhierarchyitem)
    * [CompanyCustomerUser](#companycustomeruser)
    * [Complaint](#complaint)
    * [ComplaintConnection](#complaintconnection)
    * [ComplaintEdge](#complaintedge)
    * [ComplaintItem](#complaintitem)
    * [ComplaintResolution](#complaintresolution)
    * [ComplaintStatus](#complaintstatus)
    * [ComplaintStatusCount](#complaintstatuscount)
    * [Country](#country)
    * [CreateOrderResult](#createorderresult)
    * [CurrentCompanyCustomerUser](#currentcompanycustomeruser)
    * [CurrentRegularCustomerUser](#currentregularcustomeruser)
    * [CustomerUserProductReviewConnection](#customeruserproductreviewconnection)
    * [CustomerUserProductReviewEdge](#customeruserproductreviewedge)
    * [CustomerUserRoleGroup](#customeruserrolegroup)
    * [DeliveryAddress](#deliveryaddress)
    * [File](#file)
    * [Flag](#flag)
    * [FlagFilterOption](#flagfilteroption)
    * [GoPayBankSwift](#gopaybankswift)
    * [GoPayCreatePaymentSetup](#gopaycreatepaymentsetup)
    * [GoPayPaymentMethod](#gopaypaymentmethod)
    * [HreflangLink](#hreflanglink)
    * [Image](#image)
    * [Link](#link)
    * [LoginInfo](#logininfo)
    * [LoginResult](#loginresult)
    * [MainBlogCategoryData](#mainblogcategorydata)
    * [MainVariant](#mainvariant)
    * [McpClient](#mcpclient)
    * [McpConnection](#mcpconnection)
    * [NavigationItem](#navigationitem)
    * [NavigationItemCategoriesByColumns](#navigationitemcategoriesbycolumns)
    * [NewsletterSubscriber](#newslettersubscriber)
    * [NotificationBar](#notificationbar)
    * [OpeningHours](#openinghours)
    * [OpeningHoursOfDay](#openinghoursofday)
    * [OpeningHoursRange](#openinghoursrange)
    * [Order](#order)
    * [OrderConfirmationPageContent](#orderconfirmationpagecontent)
    * [OrderConnection](#orderconnection)
    * [OrderEdge](#orderedge)
    * [OrderItem](#orderitem)
    * [OrderItemConnection](#orderitemconnection)
    * [OrderItemEdge](#orderitemedge)
    * [OrderPaymentsConfig](#orderpaymentsconfig)
    * [OrderStatus](#orderstatus)
    * [OrderStatusCount](#orderstatuscount)
    * [OrderWithdrawalRequest](#orderwithdrawalrequest)
    * [OrganizationSetting](#organizationsetting)
    * [PageInfo](#pageinfo)
    * [Parameter](#parameter)
    * [ParameterCheckboxFilterOption](#parametercheckboxfilteroption)
    * [ParameterColorFilterOption](#parametercolorfilteroption)
    * [ParameterSliderFilterOption](#parametersliderfilteroption)
    * [ParameterValue](#parametervalue)
    * [ParameterValueColorFilterOption](#parametervaluecolorfilteroption)
    * [ParameterValueFilterOption](#parametervaluefilteroption)
    * [Payment](#payment)
    * [PaymentSetupCreationData](#paymentsetupcreationdata)
    * [PersonalData](#personaldata)
    * [PersonalDataPage](#personaldatapage)
    * [PhoneData](#phonedata)
    * [PhonePrefix](#phoneprefix)
    * [Price](#price)
    * [PricingSetting](#pricingsetting)
    * [ProductConnection](#productconnection)
    * [ProductDeliveryOption](#productdeliveryoption)
    * [ProductDeliveryStore](#productdeliverystore)
    * [ProductDeliveryStoreConnection](#productdeliverystoreconnection)
    * [ProductDeliveryStoreEdge](#productdeliverystoreedge)
    * [ProductEdge](#productedge)
    * [ProductFilterOptions](#productfilteroptions)
    * [ProductList](#productlist)
    * [ProductPrice](#productprice)
    * [ProductReview](#productreview)
    * [ProductReviewConnection](#productreviewconnection)
    * [ProductReviewEdge](#productreviewedge)
    * [ProductReviewRatingCount](#productreviewratingcount)
    * [ProductReviewsSummary](#productreviewssummary)
    * [ProductsByTransportUnavailabilityReason](#productsbytransportunavailabilityreason)
    * [PromoCode](#promocode)
    * [PurchasedGiftVoucher](#purchasedgiftvoucher)
    * [RegularCustomerUser](#regularcustomeruser)
    * [RegularProduct](#regularproduct)
    * [SalesRepresentative](#salesrepresentative)
    * [SeoAttributes](#seoattributes)
    * [SeoPage](#seopage)
    * [SeoSetting](#seosetting)
    * [Settings](#settings)
    * [SliderItem](#slideritem)
    * [Store](#store)
    * [StoreConnection](#storeconnection)
    * [StoreEdge](#storeedge)
    * [StoreSearchCoordinates](#storesearchcoordinates)
    * [Token](#token)
    * [Transport](#transport)
    * [TransportGroup](#transportgroup)
    * [Unit](#unit)
    * [UpdatePaymentStatusResult](#updatepaymentstatusresult)
    * [Variant](#variant)
    * [VideoToken](#videotoken)
  * [Inputs](#inputs)
    * [AddNewCustomerUserDataInput](#addnewcustomeruserdatainput)
    * [AddOrderItemsToCartInput](#addorderitemstocartinput)
    * [AddToCartInput](#addtocartinput)
    * [ApplyCodeToCartInput](#applycodetocartinput)
    * [AuthorizeMcpClientInput](#authorizemcpclientinput)
    * [CartInput](#cartinput)
    * [ChangeCompanyDataInput](#changecompanydatainput)
    * [ChangePasswordInput](#changepasswordinput)
    * [ChangePaymentInCartInput](#changepaymentincartinput)
    * [ChangePaymentInOrderInput](#changepaymentinorderinput)
    * [ChangePersonalDataInput](#changepersonaldatainput)
    * [ChangeTransportInCartInput](#changetransportincartinput)
    * [ComplaintFilterInput](#complaintfilterinput)
    * [ComplaintInput](#complaintinput)
    * [ComplaintItemInput](#complaintiteminput)
    * [ContactFormInput](#contactforminput)
    * [Coordinates](#coordinates)
    * [CreateInquiryInput](#createinquiryinput)
    * [CreateWatchdogInput](#createwatchdoginput)
    * [DeliveryAddressInput](#deliveryaddressinput)
    * [EditCustomerUserPersonalDataInput](#editcustomeruserpersonaldatainput)
    * [LoginInput](#logininput)
    * [NewsletterSubscriptionDataInput](#newslettersubscriptiondatainput)
    * [OrderFilterInput](#orderfilterinput)
    * [OrderInput](#orderinput)
    * [OrderItemsFilterInput](#orderitemsfilterinput)
    * [OrderWithdrawalRequestInput](#orderwithdrawalrequestinput)
    * [ParameterFilter](#parameterfilter)
    * [PersonalDataAccessRequestInput](#personaldataaccessrequestinput)
    * [PhoneDataInput](#phonedatainput)
    * [ProductFilter](#productfilter)
    * [ProductListInput](#productlistinput)
    * [ProductListMoveProductInput](#productlistmoveproductinput)
    * [ProductListUpdateInput](#productlistupdateinput)
    * [ProductQuestionInput](#productquestioninput)
    * [ProductReviewInput](#productreviewinput)
    * [RecoverPasswordInput](#recoverpasswordinput)
    * [RefreshTokenInput](#refreshtokeninput)
    * [RegistrationByOrderInput](#registrationbyorderinput)
    * [RegistrationDataInput](#registrationdatainput)
    * [RemoveCodeFromCartInput](#removecodefromcartinput)
    * [RemoveCustomerUserDataInput](#removecustomeruserdatainput)
    * [RemoveFromCartInput](#removefromcartinput)
    * [RestoreCartGiftInput](#restorecartgiftinput)
    * [RevokeMcpConnectionInput](#revokemcpconnectioninput)
    * [SearchInput](#searchinput)
    * [SetCartItemAdditionalServicesInput](#setcartitemadditionalservicesinput)
  * [Enums](#enums)
    * [ArticlePlacementTypeEnum](#articleplacementtypeenum)
    * [AvailabilityStatusEnum](#availabilitystatusenum)
    * [CartItemTypeEnum](#cartitemtypeenum)
    * [CategoryAutomatedFilterEnum](#categoryautomatedfilterenum)
    * [ComplaintStatusEnum](#complaintstatusenum)
    * [CustomerUserRoleEnum](#customeruserroleenum)
    * [FriendlyUrlRouteEnum](#friendlyurlrouteenum)
    * [LoginTypeEnum](#logintypeenum)
    * [OrderConfirmationPageContentStatusEnum](#orderconfirmationpagecontentstatusenum)
    * [OrderItemTypeEnum](#orderitemtypeenum)
    * [OrderStatusEnum](#orderstatusenum)
    * [ParameterTypeEnum](#parametertypeenum)
    * [PaymentTypeEnum](#paymenttypeenum)
    * [PersonalDataAccessRequestTypeEnum](#personaldataaccessrequesttypeenum)
    * [ProductListTypeEnum](#productlisttypeenum)
    * [ProductOrderingModeEnum](#productorderingmodeenum)
    * [ProductReviewOrderingModeEnum](#productrevieworderingmodeenum)
    * [ProductReviewStatusEnum](#productreviewstatusenum)
    * [ProductTypeEnum](#producttypeenum)
    * [PromoCodeTypeEnum](#promocodetypeenum)
    * [RecommendationType](#recommendationtype)
    * [SellingPriceTypeEnum](#sellingpricetypeenum)
    * [StoreOpeningStatusEnum](#storeopeningstatusenum)
    * [TransportTypeEnum](#transporttypeenum)
    * [TransportUnavailabilityReasonInCartEnum](#transportunavailabilityreasonincartenum)
  * [Scalars](#scalars)
    * [Boolean](#boolean)
    * [DateTime](#datetime)
    * [FileUpload](#fileupload)
    * [Float](#float)
    * [Int](#int)
    * [Money](#money)
    * [Password](#password)
    * [String](#string)
    * [Uuid](#uuid)
  * [Interfaces](#interfaces)
    * [Advert](#advert)
    * [ArticleInterface](#articleinterface)
    * [BaseCustomerUser](#basecustomeruser)
    * [Breadcrumb](#breadcrumb)
    * [CurrentCustomerUser](#currentcustomeruser)
    * [Hreflang](#hreflang)
    * [NotBlogArticleInterface](#notblogarticleinterface)
    * [ParameterFilterOptionInterface](#parameterfilteroptioninterface)
    * [Product](#product)
    * [ProductListable](#productlistable)
    * [Seo](#seo)
    * [Slug](#slug)

</details>

## Query
<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="query.accesspersonaldata">accessPersonalData</strong></td>
<td valign="top"><a href="#personaldata">PersonalData</a>!</td>
<td>

Access personal data using hash received in email from personal data access request

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">hash</td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Hash to securely recognize access

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.advertcode">AdvertCode</strong></td>
<td valign="top"><a href="#advertcode">AdvertCode</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.advertimage">AdvertImage</strong></td>
<td valign="top"><a href="#advertimage">AdvertImage</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.advertpositions">advertPositions</strong></td>
<td valign="top">[<a href="#advertposition">AdvertPosition</a>!]!</td>
<td>

Returns list of advert positions.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.adverts">adverts</strong></td>
<td valign="top">[<a href="#advert">Advert</a>!]!</td>
<td>

Returns list of adverts, optionally filtered by `positionNames`

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categoryUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">positionNames</td>
<td valign="top">[<a href="#string">String</a>!]</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.article">article</strong></td>
<td valign="top"><a href="#notblogarticleinterface">NotBlogArticleInterface</a></td>
<td>

Returns article filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.articlelink">ArticleLink</strong></td>
<td valign="top"><a href="#articlelink">ArticleLink</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.articles">articles</strong></td>
<td valign="top"><a href="#articleconnection">ArticleConnection</a>!</td>
<td>

Returns list of articles that can be paginated using `first`, `last`, `before` and `after` keywords and filtered by `placement`

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">placement</td>
<td valign="top">[<a href="#articleplacementtypeenum">ArticlePlacementTypeEnum</a>!]</td>
<td>

An array of the required articles placements

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.articlesite">ArticleSite</strong></td>
<td valign="top"><a href="#articlesite">ArticleSite</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.articlessearch">articlesSearch</strong></td>
<td valign="top">[<a href="#articleinterface">ArticleInterface</a>!]!</td>
<td>

Returns list of searched articles and blog articles

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchInput</td>
<td valign="top"><a href="#searchinput">SearchInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.autocompletefavorites">autocompleteFavorites</strong></td>
<td valign="top"><a href="#autocompletefavorites">AutocompleteFavorites</a>!</td>
<td>

Returns autocomplete favorites (products, categories, brands) configured for current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.blogarticle">blogArticle</strong></td>
<td valign="top"><a href="#blogarticle">BlogArticle</a></td>
<td>

Returns blog article filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.blogarticles">blogArticles</strong></td>
<td valign="top"><a href="#blogarticleconnection">BlogArticleConnection</a>!</td>
<td>

Returns a list of the blog articles that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">onlyHomepageArticles</td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.blogcategories">blogCategories</strong></td>
<td valign="top">[<a href="#blogcategory">BlogCategory</a>!]!</td>
<td>

Returns a complete list of the blog categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.blogcategory">blogCategory</strong></td>
<td valign="top"><a href="#blogcategory">BlogCategory</a></td>
<td>

Returns blog category filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a></td>
<td>

Returns brand filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.brands">brands</strong></td>
<td valign="top">[<a href="#brand">Brand</a>!]!</td>
<td>

Returns complete list of brands

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.brandsearch">brandSearch</strong></td>
<td valign="top">[<a href="#brand">Brand</a>!]!</td>
<td>

Returns list of searched brands

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchInput</td>
<td valign="top"><a href="#searchinput">SearchInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.cart">cart</strong></td>
<td valign="top"><a href="#cart">Cart</a></td>
<td>

Return cart of logged customer or cart by UUID for anonymous user

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartInput</td>
<td valign="top"><a href="#cartinput">CartInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Returns complete list of categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.categoriessearch">categoriesSearch</strong></td>
<td valign="top"><a href="#categoryconnection">CategoryConnection</a>!</td>
<td>

Returns list of searched categories that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchInput</td>
<td valign="top"><a href="#searchinput">SearchInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.category">category</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Returns category filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.companycustomeruser">CompanyCustomerUser</strong></td>
<td valign="top"><a href="#companycustomeruser">CompanyCustomerUser</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.complaint">complaint</strong></td>
<td valign="top"><a href="#complaint">Complaint</a>!</td>
<td>

Returns complaint filtered using UUID

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">number</td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Complaint number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.complaintresolution">complaintResolution</strong></td>
<td valign="top">[<a href="#complaintresolution">ComplaintResolution</a>!]!</td>
<td>

Returns complaint resolutions variants

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.complaints">complaints</strong></td>
<td valign="top"><a href="#complaintconnection">ComplaintConnection</a>!</td>
<td>

Returns list of complaints that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#complaintfilterinput">ComplaintFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.complaintstatuscounts">complaintStatusCounts</strong></td>
<td valign="top">[<a href="#complaintstatuscount">ComplaintStatusCount</a>!]!</td>
<td>

Returns complaint counts grouped by status

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#complaintfilterinput">ComplaintFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.couldbecustomerregisteredquery">couldBeCustomerRegisteredQuery</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Check if customer can be registered with provided data

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">companyNumber</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">email</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.countries">countries</strong></td>
<td valign="top">[<a href="#country">Country</a>!]!</td>
<td>

Returns available countries

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.currentcompanycustomeruser">CurrentCompanyCustomerUser</strong></td>
<td valign="top"><a href="#currentcompanycustomeruser">CurrentCompanyCustomerUser</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.currentcustomeruser">currentCustomerUser</strong></td>
<td valign="top"><a href="#currentcustomeruser">CurrentCustomerUser</a></td>
<td>

Returns currently logged in customer user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.currentcustomeruserproductreviews">currentCustomerUserProductReviews</strong></td>
<td valign="top"><a href="#customeruserproductreviewconnection">CustomerUserProductReviewConnection</a>!</td>
<td>

Returns reviews written by the current customer user, regardless of their moderation status, newest first. When a product UUID is provided, only the reviews of the product and its variants are returned. The list can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">productUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.currentregularcustomeruser">CurrentRegularCustomerUser</strong></td>
<td valign="top"><a href="#currentregularcustomeruser">CurrentRegularCustomerUser</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.customeruserrolegroups">customerUserRoleGroups</strong></td>
<td valign="top">[<a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!]!</td>
<td>

Returns customer user role groups the current customer user can assign

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.customerusers">customerUsers</strong></td>
<td valign="top">[<a href="#basecustomeruser">BaseCustomerUser</a>!]!</td>
<td>

Returns all customer users assigned to the current customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.flag">flag</strong></td>
<td valign="top"><a href="#flag">Flag</a></td>
<td>

Returns a flag by uuid or url slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.flags">flags</strong></td>
<td valign="top">[<a href="#flag">Flag</a>!]</td>
<td>

Returns a complete list of the flags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.gopayswifts">GoPaySwifts</strong></td>
<td valign="top">[<a href="#gopaybankswift">GoPayBankSwift</a>!]!</td>
<td>

List of available banks for GoPay bank transfer payment

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">currencyCode</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.iscustomeruserregistered">isCustomerUserRegistered</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Check if email is registered

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">email</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.lastorder">lastOrder</strong></td>
<td valign="top"><a href="#order">Order</a></td>
<td>

Returns last order of the user or null if no order was placed yet

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.mainvariant">MainVariant</strong></td>
<td valign="top"><a href="#mainvariant">MainVariant</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.mcpclient">mcpClient</strong></td>
<td valign="top"><a href="#mcpclient">McpClient</a></td>
<td>

Returns the AI agent (MCP client) that asks the logged-in customer for access, or null when the client or its redirect URI is unknown

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">clientId</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">redirectUri</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.mcpconnections">mcpConnections</strong></td>
<td valign="top">[<a href="#mcpconnection">McpConnection</a>!]!</td>
<td>

Returns AI agents (MCP clients) connected to the logged-in customer's account, the most recently connected first

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.navigation">navigation</strong></td>
<td valign="top">[<a href="#navigationitem">NavigationItem</a>!]!</td>
<td>

Returns complete navigation menu

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.notificationbars">notificationBars</strong></td>
<td valign="top">[<a href="#notificationbar">NotificationBar</a>!]</td>
<td>

Returns a list of notifications supposed to be displayed on all pages

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.order">order</strong></td>
<td valign="top"><a href="#order">Order</a></td>
<td>

Returns order filtered using UUID, orderNumber, or urlHash

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderNumber</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlHash</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orderitems">orderItems</strong></td>
<td valign="top"><a href="#orderitemconnection">OrderItemConnection</a>!</td>
<td>

Returns list of order items that can be paginated using `first`, `last`, `before` and `after` keywords. Order items from orders that have a withdrawal request are always excluded

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#orderitemsfilterinput">OrderItemsFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orderitemssearch">orderItemsSearch</strong></td>
<td valign="top"><a href="#orderitemconnection">OrderItemConnection</a>!</td>
<td>

Returns list of searched order items that can be paginated using `first`, `last`, `before` and `after` keywords. Order items from orders that have a withdrawal request are always excluded

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#orderitemsfilterinput">OrderItemsFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchInput</td>
<td valign="top"><a href="#searchinput">SearchInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orderpayments">orderPayments</strong></td>
<td valign="top"><a href="#orderpaymentsconfig">OrderPaymentsConfig</a>!</td>
<td>

Returns payments available for the given order

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUrlHash</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order urlHash as a proof of access to the order for anonymous customers

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orders">orders</strong></td>
<td valign="top"><a href="#orderconnection">OrderConnection</a></td>
<td>

Returns list of orders that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#orderfilterinput">OrderFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orderstatuscounts">orderStatusCounts</strong></td>
<td valign="top">[<a href="#orderstatuscount">OrderStatusCount</a>!]!</td>
<td>

Returns order counts grouped by status

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#orderfilterinput">OrderFilterInput</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.orderurlhashbyreturnhash">orderUrlHashByReturnHash</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns order URL hash resolved from a short-lived payment return hash

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">returnHash</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.parametercheckboxfilteroption">ParameterCheckboxFilterOption</strong></td>
<td valign="top"><a href="#parametercheckboxfilteroption">ParameterCheckboxFilterOption</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.parametercolorfilteroption">ParameterColorFilterOption</strong></td>
<td valign="top"><a href="#parametercolorfilteroption">ParameterColorFilterOption</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.parametersliderfilteroption">ParameterSliderFilterOption</strong></td>
<td valign="top"><a href="#parametersliderfilteroption">ParameterSliderFilterOption</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.payment">payment</strong></td>
<td valign="top"><a href="#payment">Payment</a></td>
<td>

Returns payment filtered using UUID

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.payments">payments</strong></td>
<td valign="top">[<a href="#payment">Payment</a>!]!</td>
<td>

Returns complete list of payment methods

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.personaldatapage">personalDataPage</strong></td>
<td valign="top"><a href="#personaldatapage">PersonalDataPage</a></td>
<td>

Return personal data page content and URL

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.product">product</strong></td>
<td valign="top"><a href="#product">Product</a></td>
<td>

Returns product filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productdeliveryoptions">productDeliveryOptions</strong></td>
<td valign="top">[<a href="#productdeliveryoption">ProductDeliveryOption</a>!]!</td>
<td>

Returns the delivery options usable for a single piece of the given product, independently of any cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">productUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productdeliverystores">productDeliveryStores</strong></td>
<td valign="top"><a href="#productdeliverystoreconnection">ProductDeliveryStoreConnection</a>!</td>
<td>

Returns the stores where a single piece of the given product can be picked up using the given personal pickup transport, together with the expected pickup dates, independently of any cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">coordinates</td>
<td valign="top"><a href="#coordinates">Coordinates</a></td>
<td>

Returns stores with distance from given coordinates

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">productUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchText</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Search for city or post code

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">transportUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productlist">productList</strong></td>
<td valign="top"><a href="#productlist">ProductList</a></td>
<td>

Find product list by UUID and type or if customer is logged, try find the the oldest list of the given type for the logged customer. The logged customer can also optionally pass the UUID of his product list.

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productlistinput">ProductListInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productlistsbytype">productListsByType</strong></td>
<td valign="top">[<a href="#productlist">ProductList</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">productListType</td>
<td valign="top"><a href="#productlisttypeenum">ProductListTypeEnum</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Returns list of ordered products that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">brandSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categorySlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">flagSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productsbycatnums">productsByCatnums</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Returns list of products by catalog numbers

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">catnums</td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

Array of product catalog numbers

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.productssearch">productsSearch</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Returns list of searched products that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">search</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchInput</td>
<td valign="top"><a href="#searchinput">SearchInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.promotedcategories">promotedCategories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Returns promoted categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.promotedproducts">promotedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Returns promoted products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.recommendedproducts">recommendedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Return recommended products from Luigi's Box by provided arguments

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">itemUuids</td>
<td valign="top">[<a href="#uuid">Uuid</a>!]</td>
<td>

For type 'category' provide one category UUID, for other types provide product UUIDs

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">limit</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">recommendationType</td>
<td valign="top"><a href="#recommendationtype">RecommendationType</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">recommenderClientIdentifier</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Arbitrary identifier for analytics purposes. See https://docs.luigisbox.com/recommendations/concepts.html#basic-concepts-placement-and-model-reuse

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">userIdentifier</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.regularcustomeruser">RegularCustomerUser</strong></td>
<td valign="top"><a href="#regularcustomeruser">RegularCustomerUser</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.regularproduct">RegularProduct</strong></td>
<td valign="top"><a href="#regularproduct">RegularProduct</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.seopage">seoPage</strong></td>
<td valign="top"><a href="#seopage">SeoPage</a></td>
<td>

Returns SEO settings for a specific page based on the url slug of that page

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">pageSlug</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.settings">settings</strong></td>
<td valign="top"><a href="#settings">Settings</a></td>
<td>

Returns current settings

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.slideritems">sliderItems</strong></td>
<td valign="top">[<a href="#slideritem">SliderItem</a>!]!</td>
<td>

Returns a complete list of the slider items

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.store">store</strong></td>
<td valign="top"><a href="#store">Store</a></td>
<td>

Returns store filtered using UUID or URL slug

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">urlSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.stores">stores</strong></td>
<td valign="top"><a href="#storeconnection">StoreConnection</a>!</td>
<td>

Returns list of stores that can be paginated using `first`, `last`, `before` and `after` keywords

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">coordinates</td>
<td valign="top"><a href="#coordinates">Coordinates</a></td>
<td>

Returns stores with distance from given coordinates

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchText</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Search for city or post code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.transport">transport</strong></td>
<td valign="top"><a href="#transport">Transport</a></td>
<td>

Returns complete list of transport methods

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">uuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.transports">transports</strong></td>
<td valign="top">[<a href="#transport">Transport</a>!]!</td>
<td>

Returns available transport methods based on the current cart state

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="query.variant">Variant</strong></td>
<td valign="top"><a href="#variant">Variant</a></td>
<td></td>
</tr>
</tbody>
</table>

## Mutation
<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="mutation.addnewcustomeruser">AddNewCustomerUser</strong></td>
<td valign="top"><a href="#basecustomeruser">BaseCustomerUser</a>!</td>
<td>

Add new customer user to customer

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#addnewcustomeruserdatainput">AddNewCustomerUserDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.addorderitemstocart">AddOrderItemsToCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Fills cart based on a given order, possibly merging it with the current cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#addorderitemstocartinput">AddOrderItemsToCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.addproducttolist">AddProductToList</strong></td>
<td valign="top"><a href="#productlist">ProductList</a>!</td>
<td>

Adds a product to a product list

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productlistupdateinput">ProductListUpdateInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.addtocart">AddToCart</strong></td>
<td valign="top"><a href="#addtocartresult">AddToCartResult</a>!</td>
<td>

Add product to cart for future checkout

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#addtocartinput">AddToCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.applycodetocart">ApplyCodeToCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Apply a code as either a promo code or a gift voucher, whichever it matches

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#applycodetocartinput">ApplyCodeToCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.authorizemcpclient">AuthorizeMcpClient</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Grants the AI agent (MCP client) access to the logged-in customer's account and returns the URL the customer is redirected to

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#authorizemcpclientinput">AuthorizeMcpClientInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changecompanydata">ChangeCompanyData</strong></td>
<td valign="top"><a href="#currentcustomeruser">CurrentCustomerUser</a>!</td>
<td>

Changes customer user company data

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changecompanydatainput">ChangeCompanyDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changepassword">ChangePassword</strong></td>
<td valign="top"><a href="#currentcustomeruser">CurrentCustomerUser</a>!</td>
<td>

Changes customer user password

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changepasswordinput">ChangePasswordInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changepaymentincart">ChangePaymentInCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Add a payment to the cart, or remove a payment from the cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changepaymentincartinput">ChangePaymentInCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changepaymentinorder">ChangePaymentInOrder</strong></td>
<td valign="top"><a href="#order">Order</a>!</td>
<td>

change payment in an order after the order creation (available for unpaid GoPay orders only)

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changepaymentinorderinput">ChangePaymentInOrderInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changepersonaldata">ChangePersonalData</strong></td>
<td valign="top"><a href="#currentcustomeruser">CurrentCustomerUser</a>!</td>
<td>

Changes customer user personal data

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changepersonaldatainput">ChangePersonalDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.changetransportincart">ChangeTransportInCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Add a transport to the cart, or remove a transport from the cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#changetransportincartinput">ChangeTransportInCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.confirmorderwithdrawalrequest">ConfirmOrderWithdrawalRequest</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Confirm withdrawal from contract for a guest order using the hash received by email, returns the order urlHash

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">confirmationHash</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.contactform">ContactForm</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Send message to the site owner

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#contactforminput">ContactFormInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createcomplaint">CreateComplaint</strong></td>
<td valign="top"><a href="#complaint">Complaint</a>!</td>
<td>

Create a new complaint

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#complaintinput">ComplaintInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createdeliveryaddress">CreateDeliveryAddress</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

Create a new delivery address

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#deliveryaddressinput">DeliveryAddressInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createinquiry">CreateInquiry</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Send the inquiry for the product

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#createinquiryinput">CreateInquiryInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createorder">CreateOrder</strong></td>
<td valign="top"><a href="#createorderresult">CreateOrderResult</a>!</td>
<td>

Creates complete order with products and addresses

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#orderinput">OrderInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createproductreview">CreateProductReview</strong></td>
<td valign="top"><a href="#productreview">ProductReview</a>!</td>
<td>

Create a new product review that will be published after moderation

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productreviewinput">ProductReviewInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.createwatchdog">CreateWatchdog</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Create a new watchdog or update validity of the current one

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#createwatchdoginput">CreateWatchdogInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.deletedeliveryaddress">DeleteDeliveryAddress</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

Delete delivery address by Uuid

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">deliveryAddressUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.editcustomeruserpersonaldata">EditCustomerUserPersonalData</strong></td>
<td valign="top"><a href="#basecustomeruser">BaseCustomerUser</a>!</td>
<td>

edit customer user to customer

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#editcustomeruserpersonaldatainput">EditCustomerUserPersonalDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.editdeliveryaddress">EditDeliveryAddress</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

Edit delivery address by Uuid

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#deliveryaddressinput">DeliveryAddressInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.login">Login</strong></td>
<td valign="top"><a href="#loginresult">LoginResult</a>!</td>
<td>

Login user and return login result data (consisting of access and refresh tokens, and information about cart merge)

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#logininput">LoginInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.loginviaexchangetoken">LoginViaExchangeToken</strong></td>
<td valign="top"><a href="#token">Token</a>!</td>
<td>

Exchange one-time token for access and refresh tokens

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">exchangeToken</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.logout">Logout</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Logout user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.moveproductinlist">MoveProductInList</strong></td>
<td valign="top"><a href="#productlist">ProductList</a>!</td>
<td>

Moves a product to another position in a product list

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productlistmoveproductinput">ProductListMoveProductInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.newslettersubscribe">NewsletterSubscribe</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Subscribe for e-mail newsletter

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#newslettersubscriptiondatainput">NewsletterSubscriptionDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.orderwithdrawalrequest">OrderWithdrawalRequest</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Request withdrawal from contract for an order. For orders of registered customers the withdrawal request is created directly, for guest orders a confirmation email is sent to the order email

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#orderwithdrawalrequestinput">OrderWithdrawalRequestInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.payorder">PayOrder</strong></td>
<td valign="top"><a href="#paymentsetupcreationdata">PaymentSetupCreationData</a>!</td>
<td>

Pay order(create payment transaction in payment gateway) and get payment setup data for redirect or creating JS payment gateway layer

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUrlHash</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order urlHash as a proof of access to the order for anonymous customers

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.productquestion">ProductQuestion</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Send a product question to the customer and the shop operator

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productquestioninput">ProductQuestionInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.recoverpassword">RecoverPassword</strong></td>
<td valign="top"><a href="#loginresult">LoginResult</a>!</td>
<td>

Recover password using hash required from RequestPasswordRecovery

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#recoverpasswordinput">RecoverPasswordInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.refreshtokens">RefreshTokens</strong></td>
<td valign="top"><a href="#token">Token</a>!</td>
<td>

Refreshes access and refresh tokens

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#refreshtokeninput">RefreshTokenInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.register">Register</strong></td>
<td valign="top"><a href="#loginresult">LoginResult</a>!</td>
<td>

Register new customer user

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#registrationdatainput">RegistrationDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.registerbyorder">RegisterByOrder</strong></td>
<td valign="top"><a href="#loginresult">LoginResult</a>!</td>
<td>

Register new customer user using an order data

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#registrationbyorderinput">RegistrationByOrderInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.removecodefromcart">RemoveCodeFromCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Remove an applied discount coupon or gift voucher code from the cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#removecodefromcartinput">RemoveCodeFromCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.removecustomeruser">RemoveCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

delete customer user

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#removecustomeruserdatainput">RemoveCustomerUserDataInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.removefromcart">RemoveFromCart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Remove product from cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#removefromcartinput">RemoveFromCartInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.removeproductfromlist">RemoveProductFromList</strong></td>
<td valign="top"><a href="#productlist">ProductList</a></td>
<td>

Removes a product from a product list

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productlistupdateinput">ProductListUpdateInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.removeproductlist">RemoveProductList</strong></td>
<td valign="top"><a href="#productlist">ProductList</a></td>
<td>

Removes the product list

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#productlistinput">ProductListInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.requestpasswordrecovery">RequestPasswordRecovery</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Request password recovery - email with hash will be sent

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">email</td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.requestpersonaldataaccess">RequestPersonalDataAccess</strong></td>
<td valign="top"><a href="#personaldatapage">PersonalDataPage</a>!</td>
<td>

Request access to personal data

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#personaldataaccessrequestinput">PersonalDataAccessRequestInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.restorecartgift">RestoreCartGift</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Restore a manually removed gift that is still available for the cart

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#restorecartgiftinput">RestoreCartGiftInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.revokemcpconnection">RevokeMcpConnection</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Revokes the access of an AI agent (MCP client) to the logged-in customer's account

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#revokemcpconnectioninput">RevokeMcpConnectionInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.setcartitemadditionalservices">SetCartItemAdditionalServices</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td>

Set the chosen additional services of a cart item

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">input</td>
<td valign="top"><a href="#setcartitemadditionalservicesinput">SetCartItemAdditionalServicesInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.setdefaultdeliveryaddress">SetDefaultDeliveryAddress</strong></td>
<td valign="top"><a href="#currentcustomeruser">CurrentCustomerUser</a>!</td>
<td>

Set default delivery address by Uuid

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">deliveryAddressUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mutation.updatepaymentstatus">UpdatePaymentStatus</strong></td>
<td valign="top"><a href="#updatepaymentstatusresult">UpdatePaymentStatusResult</a>!</td>
<td>

check payment status of order after callback from payment service

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUrlHash</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order urlHash as a proof of access to the order for anonymous customers

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
</tbody>
</table>

## Objects

### AddProductResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="addproductresult.addedquantity">addedQuantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addproductresult.cartitem">cartItem</strong></td>
<td valign="top"><a href="#cartitem">CartItem</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addproductresult.isnew">isNew</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addproductresult.notonstockquantity">notOnStockQuantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### AddToCartResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="addtocartresult.addproductresult">addProductResult</strong></td>
<td valign="top"><a href="#addproductresult">AddProductResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addtocartresult.cart">cart</strong></td>
<td valign="top"><a href="#cart">Cart</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### AdditionalService

Represents an additional service offered with a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.catnum">catnum</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Catalog number of the additional service

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.deliverydaysextension">deliveryDaysExtension</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

By how many working days the additional service extends the estimated delivery time of the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Description of the additional service

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Additional service id

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Additional service image

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the additional service

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.price">price</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Price of the additional service for one unit of the product it accompanies

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="additionalservice.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the additional service

</td>
</tr>
</tbody>
</table>

### AdvertCode

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Restricted categories of the advert (the advert is shown in these categories only)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Advert code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.positionname">positionName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Position of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.type">type</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Type of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertcode.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### AdvertImage

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Restricted categories of the advert (the advert is shown in these categories only)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Advert images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.link">link</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Advert link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Adverts first image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.positionname">positionName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Position of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.type">type</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Type of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertimage.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### AdvertPosition

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="advertposition.description">description</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Description of advert position

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advertposition.positionname">positionName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Position of advert

</td>
</tr>
</tbody>
</table>

### AppliedGiftVoucher

Gift voucher applied as a form of payment

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="appliedgiftvoucher.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Code of the gift voucher

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="appliedgiftvoucher.productname">productName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name of the purchased gift voucher product the voucher was generated from

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="appliedgiftvoucher.validuntil">validUntil</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time until the gift voucher is valid

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="appliedgiftvoucher.valuewithoutvat">valueWithoutVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Value of the gift voucher excluding VAT, calculated using the VAT rate of the purchased gift voucher product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="appliedgiftvoucher.valuewithvat">valueWithVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Value of the gift voucher including VAT

</td>
</tr>
</tbody>
</table>

### ArticleConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="articleconnection.edges">edges</strong></td>
<td valign="top">[<a href="#articleedge">ArticleEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of articles

</td>
</tr>
</tbody>
</table>

### ArticleEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="articleedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleedge.node">node</strong></td>
<td valign="top"><a href="#notblogarticleinterface">NotBlogArticleInterface</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### ArticleLink

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Creation date time of the article link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.external">external</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If the the article should be open in a new tab

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of article link, used as anchor text

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.placement">placement</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Placement of the article link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.url">url</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Destination url of article link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlelink.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the article link

</td>
</tr>
</tbody>
</table>

### ArticleSite

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time of the article creation

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.external">external</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If the the article should be open in a new tab

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

The article image

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.modifiedat">modifiedAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date and time of the last article modification

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.placement">placement</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Placement of article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.publishdate">publishDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Actual publication date of the article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the article page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Article URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.text">text</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Text of article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articlesite.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### AutocompleteFavorites

Autocomplete favorites data structure

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="autocompletefavorites.brands">brands</strong></td>
<td valign="top">[<a href="#brand">Brand</a>!]!</td>
<td>

Favorite brands for autocomplete

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="autocompletefavorites.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Favorite categories for autocomplete

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="autocompletefavorites.products">products</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Favorite products for autocomplete

</td>
</tr>
</tbody>
</table>

### Availability

Represents an availability

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="availability.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized availability name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="availability.status">status</strong></td>
<td valign="top"><a href="#availabilitystatusenum">AvailabilityStatusEnum</a>!</td>
<td>

Availability status in a format suitable for usage in the code

</td>
</tr>
</tbody>
</table>

### BlogArticle

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.author">author</strong></td>
<td valign="top"><a href="#blogarticleauthor">BlogArticleAuthor</a></td>
<td>

The author of the blog article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.blogcategories">blogCategories</strong></td>
<td valign="top">[<a href="#blogcategory">BlogCategory</a>!]!</td>
<td>

The list of the blog article visible categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time of the blog article creation

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

ID of blog article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Blog article images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog article absolute URL

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.mainblogcategoryuuid">mainBlogCategoryUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The UUID of the main blog category of the blog article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Blog article image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.modifiedat">modifiedAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date and time of the last article modification

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog article title

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.perex">perex</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The blog article perex

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.publishdate">publishDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date and time of the blog article publishing

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the blog article page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog article URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.status">status</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog article status (draft, preview, published)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.text">text</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The blog article text

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The blog article UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticle.visibleonhomepage">visibleOnHomepage</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the blog article is displayed on homepage

</td>
</tr>
</tbody>
</table>

### BlogArticleAuthor

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleauthor.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The blog article author description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleauthor.jobtitle">jobTitle</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The blog article author job title

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleauthor.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

The blog article author image

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleauthor.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog article author name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleauthor.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The blog article author UUID

</td>
</tr>
</tbody>
</table>

### BlogArticleConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleconnection.edges">edges</strong></td>
<td valign="top">[<a href="#blogarticleedge">BlogArticleEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of the blog articles

</td>
</tr>
</tbody>
</table>

### BlogArticleEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogarticleedge.node">node</strong></td>
<td valign="top"><a href="#blogarticle">BlogArticle</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### BlogCategory

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.articlestotalcount">articlesTotalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total count of blog articles in this category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.blogarticles">blogArticles</strong></td>
<td valign="top"><a href="#blogarticleconnection">BlogArticleConnection</a>!</td>
<td>

Paginated blog articles of the given blog category

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">onlyHomepageArticles</td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.blogcategoriestree">blogCategoriesTree</strong></td>
<td valign="top">[<a href="#blogcategory">BlogCategory</a>!]!</td>
<td>

Tho whole blog categories tree (used for blog navigation rendering)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.children">children</strong></td>
<td valign="top">[<a href="#blogcategory">BlogCategory</a>!]!</td>
<td>

The blog category children

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The blog category description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog category absolute URL

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Blog category image

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog category name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.parent">parent</strong></td>
<td valign="top"><a href="#blogcategory">BlogCategory</a></td>
<td>

The blog category parent

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the blog category page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The blog category URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="blogcategory.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The blog category UUID

</td>
</tr>
</tbody>
</table>

### Brand

Represents a brand

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="brand.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Brand description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

ID of category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Brand images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Brand main URL

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Brand image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Brand name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Paginated and ordered products of brand

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">brandSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categorySlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">flagSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the brand page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Brand URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brand.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### BrandFilterOption

Brand filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="brandfilteroption.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a>!</td>
<td>

Brand

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brandfilteroption.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Count of products that will be filtered if this filter option is applied.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="brandfilteroption.isabsolute">isAbsolute</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result.

</td>
</tr>
</tbody>
</table>

### Cart

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cart.giftvouchers">giftVouchers</strong></td>
<td valign="top">[<a href="#appliedgiftvoucher">AppliedGiftVoucher</a>!]!</td>
<td>

Applied gift vouchers if provided

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.giftvouchersexceedpayableamount">giftVouchersExceedPayableAmount</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Applied gift vouchers exceed the amount payable by them (total price without gift voucher products), so the order cannot be completed

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.isnothinglefttopay">isNothingLeftToPay</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the applied gift vouchers cover the whole amount to pay

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.items">items</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td>

All items in the cart

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.modifications">modifications</strong></td>
<td valign="top"><a href="#cartmodificationsresult">CartModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.payment">payment</strong></td>
<td valign="top"><a href="#payment">Payment</a></td>
<td>

Selected payment if payment provided

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.paymentgopaybankswift">paymentGoPayBankSwift</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Selected bank swift code of goPay payment bank transfer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.promocodes">promoCodes</strong></td>
<td valign="top">[<a href="#promocode">PromoCode</a>!]!</td>
<td>

Applied promo codes if provided

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.remainingamountforfreetransport">remainingAmountForFreeTransport</strong></td>
<td valign="top"><a href="#money">Money</a></td>
<td>

Remaining amount for free transport and payment; null = transport cannot be free. Amount is with VAT if input price type is set to price with vat and vice versa.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.remainingamounttopay">remainingAmountToPay</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Total price with VAT reduced by applied gift vouchers, never below zero

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.remainingitemsamounttopay">remainingItemsAmountToPay</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Total items price with VAT reduced by applied gift vouchers, never below zero, excluding the transport and payment selected in a later order step

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.removedproductgifts">removedProductGifts</strong></td>
<td valign="top">[<a href="#cartremovedproductgift">CartRemovedProductGift</a>!]!</td>
<td>

Manually removed gifts that are still available for this cart and can be restored

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.roundingprice">roundingPrice</strong></td>
<td valign="top"><a href="#price">Price</a></td>
<td>

Rounding amount if payment has rounding allowed

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.selectedpickupplaceidentifier">selectedPickupPlaceIdentifier</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Selected pickup place identifier if provided

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.totaldiscountprice">totalDiscountPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total of all discounts (product price adjustments discounts + promo code discounts)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.totalitemsprice">totalItemsPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total items price (excluding transport and payment)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.totalitemspricebeforediscount">totalItemsPriceBeforeDiscount</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total items price (excluding transport and payment) before any discounts are applied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.totalprice">totalPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total price including transport and payment

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.totalproductpriceadjustmentsdiscount">totalProductPriceAdjustmentsDiscount</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total discount from product special prices (price list prices, or X+Y promotion). Difference between basic and selling prices

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.transport">transport</strong></td>
<td valign="top"><a href="#transport">Transport</a></td>
<td>

Selected transport if transport provided

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cart.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of the cart, null for authenticated user

</td>
</tr>
</tbody>
</table>

### CartGiftVoucherModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartgiftvouchermodificationsresult.nolongerapplicablegiftvouchers">noLongerApplicableGiftVouchers</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td></td>
</tr>
</tbody>
</table>

### CartItem

Represent one item in the cart

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.additionalservices">additionalServices</strong></td>
<td valign="top">[<a href="#additionalservice">AdditionalService</a>!]!</td>
<td>

Additional services chosen for the cart item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.freequantity">freeQuantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity of free items from X+Y promotion

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.product">product</strong></td>
<td valign="top"><a href="#product">Product</a>!</td>
<td>

Product in the cart

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.quantity">quantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity of items in the cart

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.relateditems">relatedItems</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td>

Cart items related to this cart item (e.g. gifts of a product item)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.type">type</strong></td>
<td valign="top"><a href="#cartitemtypeenum">CartItemTypeEnum</a>!</td>
<td>

Cart item type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitem.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Cart item UUID

</td>
</tr>
</tbody>
</table>

### CartItemModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartitemmodificationsresult.cartitemswithchangedquantity">cartItemsWithChangedQuantity</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitemmodificationsresult.cartitemswithmodifiedadditionalserviceprices">cartItemsWithModifiedAdditionalServicePrices</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitemmodificationsresult.cartitemswithmodifiedprice">cartItemsWithModifiedPrice</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitemmodificationsresult.cartitemswithremovedadditionalservices">cartItemsWithRemovedAdditionalServices</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartitemmodificationsresult.nolongerlistablecartitems">noLongerListableCartItems</strong></td>
<td valign="top">[<a href="#cartitem">CartItem</a>!]!</td>
<td></td>
</tr>
</tbody>
</table>

### CartModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.giftvouchermodifications">giftVoucherModifications</strong></td>
<td valign="top"><a href="#cartgiftvouchermodificationsresult">CartGiftVoucherModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.itemmodifications">itemModifications</strong></td>
<td valign="top"><a href="#cartitemmodificationsresult">CartItemModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.multipleaddedproductmodifications">multipleAddedProductModifications</strong></td>
<td valign="top"><a href="#cartmultipleaddedproductmodificationsresult">CartMultipleAddedProductModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.paymentmodifications">paymentModifications</strong></td>
<td valign="top"><a href="#cartpaymentmodificationsresult">CartPaymentModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.promocodemodifications">promoCodeModifications</strong></td>
<td valign="top"><a href="#cartpromocodemodificationsresult">CartPromoCodeModificationsResult</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.someproductwasremovedfromeshop">someProductWasRemovedFromEshop</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartmodificationsresult.transportmodifications">transportModifications</strong></td>
<td valign="top"><a href="#carttransportmodificationsresult">CartTransportModificationsResult</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### CartMultipleAddedProductModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartmultipleaddedproductmodificationsresult.notaddedproductnames">notAddedProductNames</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

Names of all order items that could not be added to the cart, including the items whose product is no longer available

</td>
</tr>
</tbody>
</table>

### CartPaymentModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartpaymentmodificationsresult.paymentpricechanged">paymentPriceChanged</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartpaymentmodificationsresult.paymentunavailable">paymentUnavailable</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### CartPromoCodeModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartpromocodemodificationsresult.nolongerapplicablepromocode">noLongerApplicablePromoCode</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td></td>
</tr>
</tbody>
</table>

### CartRemovedProductGift

A manually removed gift that can be restored to the cart

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartremovedproductgift.giftproduct">giftProduct</strong></td>
<td valign="top"><a href="#product">Product</a>!</td>
<td>

Gift product to restore

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="cartremovedproductgift.mainproduct">mainProduct</strong></td>
<td valign="top"><a href="#product">Product</a>!</td>
<td>

Product in the cart this removed gift belongs to

</td>
</tr>
</tbody>
</table>

### CartTransportModificationsResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="carttransportmodificationsresult.personalpickupstoreunavailable">personalPickupStoreUnavailable</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="carttransportmodificationsresult.transportpricechanged">transportPriceChanged</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="carttransportmodificationsresult.transportunavailable">transportUnavailable</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="carttransportmodificationsresult.transportweightlimitexceeded">transportWeightLimitExceeded</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### Category

Represents a category

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="category.automatedfilters">automatedFilters</strong></td>
<td valign="top">[<a href="#categoryautomatedfilterenum">CategoryAutomatedFilterEnum</a>!]!</td>
<td>

Automated filters for the category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.bestsellers">bestsellers</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Best selling products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.categoryhierarchy">categoryHierarchy</strong></td>
<td valign="top">[<a href="#categoryhierarchyitem">CategoryHierarchyItem</a>!]!</td>
<td>

All parent category names with their IDs and UUIDs

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.children">children</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Descendant categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized category description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

ID of category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Category images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Category image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized category name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.originalcategoryslug">originalCategorySlug</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Original category URL slug (for CategorySeoMixes slug of assigned category is returned, null is returned for regular category)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.parent">parent</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Ancestor category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Paginated and ordered products of category

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">brandSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categorySlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">flagSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.readycategoryseomixlinks">readyCategorySeoMixLinks</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

An array of links of prepared category SEO mixes of a given category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the category page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Category URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="category.zbozicategory">zboziCategory</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zbozi.cz category text assigned to the category

</td>
</tr>
</tbody>
</table>

### CategoryConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="categoryconnection.edges">edges</strong></td>
<td valign="top">[<a href="#categoryedge">CategoryEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="categoryconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="categoryconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of categories

</td>
</tr>
</tbody>
</table>

### CategoryEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="categoryedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="categoryedge.node">node</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### CategoryHierarchyItem

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="categoryhierarchyitem.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

ID of the category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="categoryhierarchyitem.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized category name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="categoryhierarchyitem.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### CompanyCustomerUser

Represents a company customer user

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="companycustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### Complaint

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaint.bankaccountnumber">bankAccountNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Number of the bank account if the resolution is money return

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time when the complaint was created

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverycity">deliveryCity</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

City name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverycompanyname">deliveryCompanyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverycountry">deliveryCountry</strong></td>
<td valign="top"><a href="#country">Country</a>!</td>
<td>

Country for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliveryfirstname">deliveryFirstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

First name of the contact person for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverylastname">deliveryLastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Last name of the contact person for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverypostcode">deliveryPostcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Zip code for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverystreet">deliveryStreet</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Street name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverytelephone">deliveryTelephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Contact telephone number for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.deliverytelephonedata">deliveryTelephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Structured delivery telephone data with prefix and number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.items">items</strong></td>
<td valign="top">[<a href="#complaintitem">ComplaintItem</a>!]!</td>
<td>

All items in the complaint

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.manualdocumentnumber">manualDocumentNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order or document number entered by customer (if the complaint was created without an order)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.number">number</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Unique complaint number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.order">order</strong></td>
<td valign="top"><a href="#order">Order</a></td>
<td>

Order for which the complaint was created

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.preferredresolution">preferredResolution</strong></td>
<td valign="top"><a href="#complaintresolution">ComplaintResolution</a>!</td>
<td>

Resolution of the complaint preferred by the customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.status">status</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Status of the complaint

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.statustype">statusType</strong></td>
<td valign="top"><a href="#complaintstatusenum">ComplaintStatusEnum</a>!</td>
<td>

Type of the complaint status

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaint.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### ComplaintConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintconnection.edges">edges</strong></td>
<td valign="top">[<a href="#complaintedge">ComplaintEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of complaints

</td>
</tr>
</tbody>
</table>

### ComplaintEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintedge.node">node</strong></td>
<td valign="top"><a href="#complaint">Complaint</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### ComplaintItem

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.catnum">catnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Catalog number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.description">description</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Description of the complaint order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.files">files</strong></td>
<td valign="top">[<a href="#file">File</a>!]</td>
<td>

Files attached to the complaint order item

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.orderitem">orderItem</strong></td>
<td valign="top"><a href="#orderitem">OrderItem</a></td>
<td>

Order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.product">product</strong></td>
<td valign="top"><a href="#product">Product</a></td>
<td>

Product of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.productname">productName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.quantity">quantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintitem.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the complaint item

</td>
</tr>
</tbody>
</table>

### ComplaintResolution

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintresolution.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized name of the resolution

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintresolution.value">value</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Constant string value of the resolution

</td>
</tr>
</tbody>
</table>

### ComplaintStatus

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintstatus.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Complaint status code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintstatus.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized complaint status name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintstatus.type">type</strong></td>
<td valign="top"><a href="#complaintstatusenum">ComplaintStatusEnum</a>!</td>
<td>

Complaint status type

</td>
</tr>
</tbody>
</table>

### ComplaintStatusCount

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintstatuscount.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of complaints with the status

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintstatuscount.status">status</strong></td>
<td valign="top"><a href="#complaintstatus">ComplaintStatus</a>!</td>
<td>

Complaint status

</td>
</tr>
</tbody>
</table>

### Country

Represents country

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="country.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Country code in ISO 3166-1 alpha-2

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="country.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized country name

</td>
</tr>
</tbody>
</table>

### CreateOrderResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="createorderresult.cart">cart</strong></td>
<td valign="top"><a href="#cart">Cart</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createorderresult.order">order</strong></td>
<td valign="top"><a href="#order">Order</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createorderresult.ordercreated">orderCreated</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### CurrentCompanyCustomerUser

Represents a currently logged company customer user

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (only when customer is a company)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.logininfo">loginInfo</strong></td>
<td valign="top"><a href="#logininfo">LoginInfo</a>!</td>
<td>

Current login information

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcompanycustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### CurrentRegularCustomerUser

Represents a currently logged regular customer user

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.logininfo">loginInfo</strong></td>
<td valign="top"><a href="#logininfo">LoginInfo</a>!</td>
<td>

Current login information

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentregularcustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### CustomerUserProductReviewConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="customeruserproductreviewconnection.edges">edges</strong></td>
<td valign="top">[<a href="#customeruserproductreviewedge">CustomerUserProductReviewEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="customeruserproductreviewconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="customeruserproductreviewconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of the customer user's reviews

</td>
</tr>
</tbody>
</table>

### CustomerUserProductReviewEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="customeruserproductreviewedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="customeruserproductreviewedge.node">node</strong></td>
<td valign="top"><a href="#productreview">ProductReview</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### CustomerUserRoleGroup

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="customeruserrolegroup.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user group name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="customeruserrolegroup.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### DeliveryAddress

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address company name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Delivery address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address firstname

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address lastname

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address telephone

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Delivery address phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddress.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### File

Represents a downloadable file

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="file.anchortext">anchorText</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Clickable text for a hyperlink

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="file.extension">extension</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

File extension

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="file.filesize">filesize</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

File size in bytes

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="file.url">url</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Url to download the file

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="file.viewurl">viewUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Url to view the file in browser (available for images and PDF files)

</td>
</tr>
</tbody>
</table>

### Flag

Represents a flag

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="flag.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Categories containing at least one product with flag

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">productFilter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized flag name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Paginated and ordered products of flag

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">brandSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categorySlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">flagSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.rgbcolor">rgbColor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Flag color in rgb format

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the flag page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL slug of flag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flag.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### FlagFilterOption

Flag filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="flagfilteroption.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Count of products that will be filtered if this filter option is applied.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flagfilteroption.flag">flag</strong></td>
<td valign="top"><a href="#flag">Flag</a>!</td>
<td>

Flag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flagfilteroption.isabsolute">isAbsolute</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="flagfilteroption.isselected">isSelected</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the option is already selected (used for "ready category seo mixes")

</td>
</tr>
</tbody>
</table>

### GoPayBankSwift

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="gopaybankswift.imagelargeurl">imageLargeUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

large image url

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaybankswift.imagenormalurl">imageNormalUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

normal image url

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaybankswift.isonline">isOnline</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaybankswift.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Bank name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaybankswift.swift">swift</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Swift code

</td>
</tr>
</tbody>
</table>

### GoPayCreatePaymentSetup

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="gopaycreatepaymentsetup.embedjs">embedJs</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

url of gopay embedJs file

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaycreatepaymentsetup.gatewayurl">gatewayUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

redirect URL to payment gateway

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaycreatepaymentsetup.gopayid">goPayId</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

payment transaction identifier

</td>
</tr>
</tbody>
</table>

### GoPayPaymentMethod

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="gopaypaymentmethod.identifier">identifier</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Identifier of payment method

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaypaymentmethod.imagelargeurl">imageLargeUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL to large size image of payment method

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaypaymentmethod.imagenormalurl">imageNormalUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL to normal size image of payment method

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaypaymentmethod.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of payment method

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="gopaypaymentmethod.paymentgroup">paymentGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Group of payment methods

</td>
</tr>
</tbody>
</table>

### HreflangLink

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="hreflanglink.href">href</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL for hreflang meta tag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="hreflanglink.hreflang">hreflang</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Language code for hreflang meta tag

</td>
</tr>
</tbody>
</table>

### Image

Represents an image

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="image.name">name</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name of the image usable as an alternative text

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="image.url">url</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL address of the image

</td>
</tr>
</tbody>
</table>

### Link

Represents an internal link

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="link.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Clickable text for a hyperlink

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="link.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Target URL slug

</td>
</tr>
</tbody>
</table>

### LoginInfo

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="logininfo.externalid">externalId</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The user ID in the service (facebook, google, etc.) used for login. Null for 'web' login type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="logininfo.logintype">loginType</strong></td>
<td valign="top"><a href="#logintypeenum">LoginTypeEnum</a>!</td>
<td>

The type of login (web, facebook, google, etc.)

</td>
</tr>
</tbody>
</table>

### LoginResult

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="loginresult.showcartmergeinfo">showCartMergeInfo</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="loginresult.tokens">tokens</strong></td>
<td valign="top"><a href="#token">Token</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### MainBlogCategoryData

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="mainblogcategorydata.mainblogcategorymainimage">mainBlogCategoryMainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Main image of the blog main category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainblogcategorydata.mainblogcategoryname">mainBlogCategoryName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name of the blog main category

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainblogcategorydata.mainblogcategoryurl">mainBlogCategoryUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Absolute URL of the blog main category

</td>
</tr>
</tbody>
</table>

### MainVariant

Represents a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.accessories">accessories</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.additionalservices">additionalServices</strong></td>
<td valign="top">[<a href="#additionalservice">AdditionalService</a>!]!</td>
<td>

Additional services offered with the product on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.availability">availability</strong></td>
<td valign="top"><a href="#availability">Availability</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.availablestorescount">availableStoresCount</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Number of the stores where the product is available (null for main variants)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a></td>
<td>

Brand of product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.catalognumber">catalogNumber</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product catalog number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

List of categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.ean">ean</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

EAN

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.expectedrestockingdate">expectedRestockingDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected restocking date, filled whenever set and not passed yet

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.files">files</strong></td>
<td valign="top">[<a href="#file">File</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.flags">flags</strong></td>
<td valign="top">[<a href="#flag">Flag</a>!]!</td>
<td>

List of flags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.fullname">fullName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The full name of the product, which consists of a prefix, name, and a suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.giftprice">giftPrice</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Gift price for the product when is as gift

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.gifts">gifts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of gift products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Product id

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.imagescount">imagesCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.isallowednegativestock">isAllowedNegativeStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product allows purchasing more items than are currently in stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.iscurrentlyoutofstock">isCurrentlyOutOfStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.isinquirytype">isInquiryType</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.ismainvariant">isMainVariant</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.ispersonalpickuponly">isPersonalPickupOnly</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether a cart containing this product is limited to personal pickup transports

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.issellingdenied">isSellingDenied</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.isvisible">isVisible</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.maincategory">mainCategory</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Main category of the product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Product image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized product name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.nameprefix">namePrefix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.namesuffix">nameSuffix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.orderingpriority">orderingPriority</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameter">Parameter</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.partnumber">partNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Product part number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.price">price</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Product price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.producttype">productType</strong></td>
<td valign="top"><a href="#producttypeenum">ProductTypeEnum</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.productvideos">productVideos</strong></td>
<td valign="top">[<a href="#videotoken">VideoToken</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.promotionbuyquantity">promotionBuyQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity required to qualify for the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.promotionfreequantity">promotionFreeQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity given for free in the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.relatedproducts">relatedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of related products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.reviews">reviews</strong></td>
<td valign="top"><a href="#productreviewconnection">ProductReviewConnection</a></td>
<td>

Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productrevieworderingmodeenum">ProductReviewOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.reviewssummary">reviewsSummary</strong></td>
<td valign="top"><a href="#productreviewssummary">ProductReviewsSummary</a></td>
<td>

Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the product page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.shortdescription">shortDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized product short description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.stockquantity">stockQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Count of quantity on stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.usps">usps</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

List of product's unique selling propositions

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.variants">variants</strong></td>
<td valign="top">[<a href="#variant">Variant</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.variantscount">variantsCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of visible variants

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mainvariant.zbozicategory">zboziCategory</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zbozi.cz category text assigned to the product main category

</td>
</tr>
</tbody>
</table>

### McpClient

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="mcpclient.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the AI agent as it introduced itself, it is not verified

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mcpclient.redirecturi">redirectUri</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URI the customer is redirected to after granting or denying the access

</td>
</tr>
</tbody>
</table>

### McpConnection

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="mcpconnection.clientname">clientName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the AI agent as it introduced itself, it is not verified

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mcpconnection.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time when the customer granted the access

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="mcpconnection.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the connection

</td>
</tr>
</tbody>
</table>

### NavigationItem

Represents a navigation structure item

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="navigationitem.categoriesbycolumns">categoriesByColumns</strong></td>
<td valign="top">[<a href="#navigationitemcategoriesbycolumns">NavigationItemCategoriesByColumns</a>!]!</td>
<td>

Categories separated into columns

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="navigationitem.link">link</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Target URL for link navigation items

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="navigationitem.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Navigation item name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="navigationitem.routename">routeName</strong></td>
<td valign="top"><a href="#friendlyurlrouteenum">FriendlyUrlRouteEnum</a></td>
<td>

Friendly route name if exists, NULL for unknown (e.g., external) links

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="navigationitem.type">type</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Navigation item type

</td>
</tr>
</tbody>
</table>

### NavigationItemCategoriesByColumns

Represents a single column inside the navigation item

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="navigationitemcategoriesbycolumns.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="navigationitemcategoriesbycolumns.columnnumber">columnNumber</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Column number

</td>
</tr>
</tbody>
</table>

### NewsletterSubscriber

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="newslettersubscriber.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time of subscription

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="newslettersubscriber.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Subscribed email address

</td>
</tr>
</tbody>
</table>

### NotificationBar

Represents a notification supposed to be displayed on all pages

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Notification bar images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Notification bar image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.plaintext">plainText</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Message of the notification without HTML markup

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.rgbcolor">rgbColor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Color of the notification

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.text">text</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Message of the notification

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the notification bar

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.validityfrom">validityFrom</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Notification bar validity from

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notificationbar.validityto">validityTo</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Notification bar validity to

</td>
</tr>
</tbody>
</table>

### OpeningHours

Represents store opening hours

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="openinghours.dayofweek">dayOfWeek</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Current day of the week

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="openinghours.openinghoursofdays">openingHoursOfDays</strong></td>
<td valign="top">[<a href="#openinghoursofday">OpeningHoursOfDay</a>!]!</td>
<td>

Opening hours for every day of the week (1 for Monday 7 for Sunday)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="openinghours.status">status</strong></td>
<td valign="top"><a href="#storeopeningstatusenum">StoreOpeningStatusEnum</a>!</td>
<td>

Status of store opening

</td>
</tr>
</tbody>
</table>

### OpeningHoursOfDay

Represents store opening hours for a specific day

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="openinghoursofday.date">date</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date of day with display timezone for domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="openinghoursofday.dayofweek">dayOfWeek</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Day of the week

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="openinghoursofday.openinghoursranges">openingHoursRanges</strong></td>
<td valign="top">[<a href="#openinghoursrange">OpeningHoursRange</a>!]!</td>
<td>

An array of opening hours ranges (each range contains opening and closing time)

</td>
</tr>
</tbody>
</table>

### OpeningHoursRange

Represents a time period when a store is open

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="openinghoursrange.closingtime">closingTime</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Closing time

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="openinghoursrange.openingtime">openingTime</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Opening time

</td>
</tr>
</tbody>
</table>

### Order

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="order.canrequestwithdrawal">canRequestWithdrawal</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Returns whether withdrawal can be requested for the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (only when ordered on the company behalf)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (only when ordered on the company behalf)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (only when ordered on the company behalf)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.confirmationpagecontent">confirmationPageContent</strong></td>
<td valign="top"><a href="#orderconfirmationpagecontent">OrderConfirmationPageContent</a>!</td>
<td>

Returns content to be displayed on the order confirmation page after placing the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.country">country</strong></td>
<td valign="top"><a href="#country">Country</a>!</td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.creationdate">creationDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time when the order was created

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.customeruser">customerUser</strong></td>
<td valign="top"><a href="#basecustomeruser">BaseCustomerUser</a></td>
<td>

The registered customer user who made the order (or null if the order was made by an unregistered user)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliveredat">deliveredAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date and time when the order was delivered to the customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverycity">deliveryCity</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

City name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverycompanyname">deliveryCompanyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverycountry">deliveryCountry</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Country for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliveryfirstname">deliveryFirstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name of the contact person for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverylastname">deliveryLastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name of the contact person for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverypostcode">deliveryPostcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zip code for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverystreet">deliveryStreet</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Street name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverytelephone">deliveryTelephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Contact telephone number for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.deliverytelephonedata">deliveryTelephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Contact phone number data for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.expecteddeliverydate">expectedDeliveryDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected delivery date captured when the order was created; null when no delivery date could be promised

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer's first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.giftvouchers">giftVouchers</strong></td>
<td valign="top">[<a href="#appliedgiftvoucher">AppliedGiftVoucher</a>!]!</td>
<td>

Gift vouchers redeemed on the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.hasexternalpayment">hasExternalPayment</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the order has an external payment

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.haspaymentinprocess">hasPaymentInProcess</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether order payment is still being processed with GoPay payment type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.heurekaagreement">heurekaAgreement</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Determines whether the customer agrees with sending satisfaction questionnaires within the Verified by Customers Heureka program

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.isawaitingpayment">isAwaitingPayment</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the customer is still expected to pay the order online (the order has an unpaid external payment that is not being processed, the order is not cancelled and there is still an amount left to pay)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.isdeliveryaddressdifferentfrombilling">isDeliveryAddressDifferentFromBilling</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the billing address is other than a delivery address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.ispaid">isPaid</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the order is paid (either marked as paid, fully covered by gift vouchers, or paid successfully with GoPay payment type)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.iswithdrawalblockedbypurchasedgiftvoucher">isWithdrawalBlockedByPurchasedGiftVoucher</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Returns whether withdrawal cannot be requested because a gift voucher purchased in the order has already been redeemed or cancelled

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.items">items</strong></td>
<td valign="top">[<a href="#orderitem">OrderItem</a>!]!</td>
<td>

All items in the order including payment and transport

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.lastexternalpaymenturl">lastExternalPaymentUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

URL for accessing the last payment transaction on a gateway without invoking the new payment transaction. Depending on the payment status, user might see the payment details or even retry the transaction if possible.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer's last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.note">note</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Other information related to the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.number">number</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Unique order number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.paymentstatus">paymentStatus</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Current status of the last external payment transaction

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.paymenttransactionscount">paymentTransactionsCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of payment transactions created for the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.pickupplaceidentifier">pickupPlaceIdentifier</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Selected pickup place identifier

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.productitems">productItems</strong></td>
<td valign="top">[<a href="#orderitem">OrderItem</a>!]!</td>
<td>

All product items in the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.productreviewsallowed">productReviewsAllowed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Products of the order can be reviewed in its current status

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.promocode">promoCode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Promo code (coupon) used in the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.purchasedgiftvouchers">purchasedGiftVouchers</strong></td>
<td valign="top">[<a href="#purchasedgiftvoucher">PurchasedGiftVoucher</a>!]!</td>
<td>

Gift vouchers generated from the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.remainingamounttopay">remainingAmountToPay</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Total price with VAT reduced by redeemed gift vouchers, never below zero

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.reviewedproductuuids">reviewedProductUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Uuids of the order's products that already have a review linked to this order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.status">status</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Current status of the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.statustype">statusType</strong></td>
<td valign="top"><a href="#orderstatusenum">OrderStatusEnum</a>!</td>
<td>

Type of the order status

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address street name 

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's formatted telephone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a>!</td>
<td>

The customer's telephone number split into country code, prefix, and number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.totalprice">totalPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total price of the order including transport and payment prices

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.trackingnumber">trackingNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The order tracking number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.trackingurl">trackingUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The order tracking link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.urlhash">urlHash</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Unique url hash that can be used to 

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.withdrawaldeadline">withdrawalDeadline</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Returns withdrawal deadline for the order, null if not specified (when order has not been delivered yet)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.withdrawalinstructions">withdrawalInstructions</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Returns withdrawal instructions for the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="order.withdrawalrequest">withdrawalRequest</strong></td>
<td valign="top"><a href="#orderwithdrawalrequest">OrderWithdrawalRequest</a></td>
<td>

Returns withdrawal request information for the order, null if no withdrawal was requested

</td>
</tr>
</tbody>
</table>

### OrderConfirmationPageContent

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderconfirmationpagecontent.content">content</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

HTML content for status page after payment. The content is determined by the payment status.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderconfirmationpagecontent.status">status</strong></td>
<td valign="top"><a href="#orderconfirmationpagecontentstatusenum">OrderConfirmationPageContentStatusEnum</a>!</td>
<td>

Status indicating the current state of the payment page content.

</td>
</tr>
</tbody>
</table>

### OrderConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderconnection.edges">edges</strong></td>
<td valign="top">[<a href="#orderedge">OrderEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of orders

</td>
</tr>
</tbody>
</table>

### OrderEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderedge.node">node</strong></td>
<td valign="top"><a href="#order">Order</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### OrderItem

Represent one item in the order

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.catnum">catnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Catalog number of the order item product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.deliverydaysextension">deliveryDaysExtension</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

By how many working days the additional service extends the estimated delivery time of the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Main image of the product, additional service, transport or payment the order item represents

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.order">order</strong></td>
<td valign="top"><a href="#order">Order</a>!</td>
<td>

Order to which the order item belongs

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.payment">payment</strong></td>
<td valign="top"><a href="#payment">Payment</a></td>
<td>

Payment method applied to the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.product">product</strong></td>
<td valign="top"><a href="#product">Product</a></td>
<td>

Product of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.quantity">quantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity of order items in the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.relateditems">relatedItems</strong></td>
<td valign="top">[<a href="#orderitem">OrderItem</a>!]!</td>
<td>

Order items related to this order item (e.g. additional services of a product item)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.remainingcomplaintquantity">remainingComplaintQuantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity still available for complaint after subtracting quantities claimed by complaints that are unresolved or resolved by money return, always 0 for items that are not products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.totalprice">totalPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total price for the quantity of order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.transport">transport</strong></td>
<td valign="top"><a href="#transport">Transport</a></td>
<td>

Transport method applied to the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.type">type</strong></td>
<td valign="top"><a href="#orderitemtypeenum">OrderItemTypeEnum</a>!</td>
<td>

Type of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.unit">unit</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Unit of measurement used for the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.unitprice">unitPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Order item price per unit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitem.vatrate">vatRate</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Applied VAT rate percentage applied to the order item

</td>
</tr>
</tbody>
</table>

### OrderItemConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderitemconnection.edges">edges</strong></td>
<td valign="top">[<a href="#orderitemedge">OrderItemEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of order items

</td>
</tr>
</tbody>
</table>

### OrderItemEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderitemedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemedge.node">node</strong></td>
<td valign="top"><a href="#orderitem">OrderItem</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### OrderPaymentsConfig

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderpaymentsconfig.availablepayments">availablePayments</strong></td>
<td valign="top">[<a href="#payment">Payment</a>!]!</td>
<td>

All currently available payment methods for the order (excluding the current one)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderpaymentsconfig.currentpayment">currentPayment</strong></td>
<td valign="top"><a href="#payment">Payment</a></td>
<td>

Current payment method used in the order. Null if the original payment is not available anymore due to the reached limit of max payment transactions count.

</td>
</tr>
</tbody>
</table>

### OrderStatus

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderstatus.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Order status code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderstatus.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized order status name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderstatus.type">type</strong></td>
<td valign="top"><a href="#orderstatusenum">OrderStatusEnum</a>!</td>
<td>

Order status type

</td>
</tr>
</tbody>
</table>

### OrderStatusCount

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderstatuscount.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of orders with the status

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderstatuscount.status">status</strong></td>
<td valign="top"><a href="#orderstatus">OrderStatus</a>!</td>
<td>

Order status

</td>
</tr>
</tbody>
</table>

### OrderWithdrawalRequest

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.confirmed">confirmed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the withdrawal request has been confirmed, requests of guest orders await confirmation via the email link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address for withdrawal request contact

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

First name for withdrawal request contact

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Last name for withdrawal request contact

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.note">note</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Additional notes or instructions for withdrawal

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.requestedat">requestedAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time when the withdrawal was requested by customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Formatted telephone number for withdrawal request contact

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequest.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Telephone number data split into country code, prefix, and number

</td>
</tr>
</tbody>
</table>

### OrganizationSetting

Organization settings for the current domain

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

City

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company registration number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

General tax identification number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.companyvatnumber">companyVatNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

VAT identification number including the country prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.country">country</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.logo">logo</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Organization logo

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.name">name</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Postcode

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.socialnetworkurls">socialNetworkUrls</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

Social network profile URLs

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="organizationsetting.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Street and house number

</td>
</tr>
</tbody>
</table>

### PageInfo

Information about pagination in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="pageinfo.endcursor">endCursor</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

When paginating forwards, the cursor to continue.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="pageinfo.hasnextpage">hasNextPage</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

When paginating forwards, are there more items?

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="pageinfo.haspreviouspage">hasPreviousPage</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

When paginating backwards, are there more items?

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="pageinfo.startcursor">startCursor</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

When paginating backwards, the cursor to continue.

</td>
</tr>
</tbody>
</table>

### Parameter

Represents a parameter

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parameter.explanation">explanation</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized explanation of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.group">group</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Parameter group to which the parameter is assigned

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Parameter name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.type">type</strong></td>
<td valign="top"><a href="#parametertypeenum">ParameterTypeEnum</a>!</td>
<td>

Parameter type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a></td>
<td>

Unit of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameter.values">values</strong></td>
<td valign="top">[<a href="#parametervalue">ParameterValue</a>!]!</td>
<td></td>
</tr>
</tbody>
</table>

### ParameterCheckboxFilterOption

Parameter filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.explanation">explanation</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized explanation of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.iscollapsed">isCollapsed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the parameter should be collapsed based on the current category setting

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The parameter name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a></td>
<td>

The parameter unit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The parameter UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercheckboxfilteroption.values">values</strong></td>
<td valign="top">[<a href="#parametervaluefilteroption">ParameterValueFilterOption</a>!]!</td>
<td>

Filter options of parameter values

</td>
</tr>
</tbody>
</table>

### ParameterColorFilterOption

Parameter filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.explanation">explanation</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized explanation of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.iscollapsed">isCollapsed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the parameter should be collapsed based on the current category setting

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The parameter name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a></td>
<td>

The parameter unit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The parameter UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametercolorfilteroption.values">values</strong></td>
<td valign="top">[<a href="#parametervaluecolorfilteroption">ParameterValueColorFilterOption</a>!]!</td>
<td>

Filter options of parameter values

</td>
</tr>
</tbody>
</table>

### ParameterSliderFilterOption

Parameter filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.explanation">explanation</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized explanation of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.iscollapsed">isCollapsed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the parameter should be collapsed based on the current category setting

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.isselectable">isSelectable</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Can be used in filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.maximalvalue">maximalValue</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td>

The parameter maximal value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.minimalvalue">minimalValue</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td>

The parameter minimal value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The parameter name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.selectedvalue">selectedValue</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

The pre-selected value (used for "ready category seo mixes")

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.singlevaluecount">singleValueCount</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Number of matching products when the parameter has only one available numeric value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a></td>
<td>

The parameter unit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametersliderfilteroption.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The parameter UUID

</td>
</tr>
</tbody>
</table>

### ParameterValue

Represents a parameter value

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametervalue.coloricon">colorIcon</strong></td>
<td valign="top"><a href="#file">File</a></td>
<td>

Uploaded file for color parameter value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervalue.rgbhex">rgbHex</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Parameter value RGB value if set (for color parameters only)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervalue.text">text</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Parameter value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervalue.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### ParameterValueColorFilterOption

Parameter value filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.coloricon">colorIcon</strong></td>
<td valign="top"><a href="#file">File</a></td>
<td>

Uploaded file for color parameter value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Count of products that will be filtered if this filter option is applied.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.isabsolute">isAbsolute</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.isselected">isSelected</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the option is already selected (used for "ready category seo mixes")

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.rgbhex">rgbHex</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

RGB hex of color parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.text">text</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Parameter value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluecolorfilteroption.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### ParameterValueFilterOption

Parameter value filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluefilteroption.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Count of products that will be filtered if this filter option is applied.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluefilteroption.isabsolute">isAbsolute</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If true than count parameter is number of products that will be displayed if this filter option is applied, if false count parameter is number of products that will be added to current products result.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluefilteroption.isselected">isSelected</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the option is already selected (used for "ready category seo mixes")

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluefilteroption.text">text</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Parameter value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parametervaluefilteroption.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### Payment

Represents a payment

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="payment.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized payment description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.gopaypaymentmethod">goPayPaymentMethod</strong></td>
<td valign="top"><a href="#gopaypaymentmethod">GoPayPaymentMethod</a></td>
<td>

Additional data for GoPay payment

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Payment images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.instructions">instructions</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized payment instruction (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Payment image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Payment name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.position">position</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Payment position

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.price">price</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Payment price

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.transports">transports</strong></td>
<td valign="top">[<a href="#transport">Transport</a>!]!</td>
<td>

List of assigned transports

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.type">type</strong></td>
<td valign="top"><a href="#paymenttypeenum">PaymentTypeEnum</a>!</td>
<td>

Type of payment

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="payment.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### PaymentSetupCreationData

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="paymentsetupcreationdata.gopaycreatepaymentsetup">goPayCreatePaymentSetup</strong></td>
<td valign="top"><a href="#gopaycreatepaymentsetup">GoPayCreatePaymentSetup</a></td>
<td>

Identifiers of GoPay payment method

</td>
</tr>
</tbody>
</table>

### PersonalData

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="personaldata.complaints">complaints</strong></td>
<td valign="top">[<a href="#complaint">Complaint</a>!]!</td>
<td>

Customer complaints

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldata.customeruser">customerUser</strong></td>
<td valign="top"><a href="#basecustomeruser">BaseCustomerUser</a></td>
<td>

Customer user data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldata.exportlink">exportLink</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A link for downloading the personal data in an XML file

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldata.newslettersubscriber">newsletterSubscriber</strong></td>
<td valign="top"><a href="#newslettersubscriber">NewsletterSubscriber</a></td>
<td>

Newsletter subscription

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldata.orders">orders</strong></td>
<td valign="top">[<a href="#order">Order</a>!]!</td>
<td>

Customer orders

</td>
</tr>
</tbody>
</table>

### PersonalDataPage

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="personaldatapage.displaysitecontent">displaySiteContent</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The HTML content of the site where a customer can request displaying his personal data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldatapage.displaysiteslug">displaySiteSlug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL slug of display site

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldatapage.exportsitecontent">exportSiteContent</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The HTML content of the site where a customer can request exporting his personal data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldatapage.exportsiteslug">exportSiteSlug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL slug of export site

</td>
</tr>
</tbody>
</table>

### PhoneData

Represents phone number data

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="phonedata.countrycode">countryCode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone prefix country code in ISO 3166-1 alpha-2

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phonedata.number">number</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Phone number without prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phonedata.prefix">prefix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone prefix (eg. +420)

</td>
</tr>
</tbody>
</table>

### PhonePrefix

Represents phone prefix

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="phoneprefix.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

ISO 3166-1 alpha-2 country code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phoneprefix.countryname">countryName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Country name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phoneprefix.dialcode">dialCode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

International dial code (eg. +420)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phoneprefix.flagemoji">flagEmoji</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Country flag

</td>
</tr>
</tbody>
</table>

### Price

Represents the price

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="price.pricewithoutvat">priceWithoutVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Price without VAT

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="price.pricewithvat">priceWithVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Price with VAT

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="price.vatamount">vatAmount</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Total value of VAT

</td>
</tr>
</tbody>
</table>

### PricingSetting

Represents setting of pricing

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="pricingsetting.defaultcurrencycode">defaultCurrencyCode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Code of the default currency used on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="pricingsetting.minimumfractiondigits">minimumFractionDigits</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Minimum number of decimal places for the price on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="pricingsetting.sellingpricetype">sellingPriceType</strong></td>
<td valign="top"><a href="#sellingpricetypeenum">SellingPriceTypeEnum</a>!</td>
<td>

Type of selling price (with VAT or without VAT)

</td>
</tr>
</tbody>
</table>

### ProductConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.defaultorderingmode">defaultOrderingMode</strong></td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td>

The default ordering mode that is set for the given connection (e.g. in a category, search page, or ready category SEO mix)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.edges">edges</strong></td>
<td valign="top">[<a href="#productedge">ProductEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.orderingmode">orderingMode</strong></td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a>!</td>
<td>

The current ordering mode

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.productfilteroptions">productFilterOptions</strong></td>
<td valign="top"><a href="#productfilteroptions">ProductFilterOptions</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of products (-1 means that the total count is not available)

</td>
</tr>
</tbody>
</table>

### ProductDeliveryOption

Delivery option of a transport for a single piece of a product, independent of any cart

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productdeliveryoption.expecteddeliverydate">expectedDeliveryDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected delivery date of an order with a single piece of the product placed today. For a personal pickup transport the best possible date across all stores is used. Null when no delivery date can be promised.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliveryoption.price">price</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Transport price for an order with a single piece of the product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliveryoption.transport">transport</strong></td>
<td valign="top"><a href="#transport">Transport</a>!</td>
<td>

The transport of this delivery option

</td>
</tr>
</tbody>
</table>

### ProductDeliveryStore

Store where a single piece of a product can be picked up using a personal pickup transport

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystore.expecteddeliverydate">expectedDeliveryDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected pickup date at this store for an order with a single piece of the product placed today. Null when no pickup date can be promised.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystore.store">store</strong></td>
<td valign="top"><a href="#store">Store</a>!</td>
<td>

The store

</td>
</tr>
</tbody>
</table>

### ProductDeliveryStoreConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreconnection.edges">edges</strong></td>
<td valign="top">[<a href="#productdeliverystoreedge">ProductDeliveryStoreEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreconnection.searchcoordinates">searchCoordinates</strong></td>
<td valign="top"><a href="#storesearchcoordinates">StoreSearchCoordinates</a></td>
<td>

Coordinates found by the store search text

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of stores

</td>
</tr>
</tbody>
</table>

### ProductDeliveryStoreEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productdeliverystoreedge.node">node</strong></td>
<td valign="top"><a href="#productdeliverystore">ProductDeliveryStore</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### ProductEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productedge.node">node</strong></td>
<td valign="top"><a href="#product">Product</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### ProductFilterOptions

Represents a product filter options

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.brands">brands</strong></td>
<td valign="top">[<a href="#brandfilteroption">BrandFilterOption</a>!]</td>
<td>

Brands filter options

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.flags">flags</strong></td>
<td valign="top">[<a href="#flagfilteroption">FlagFilterOption</a>!]</td>
<td>

Flags filter options

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.instock">inStock</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of products in stock that will be filtered

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.maximalprice">maximalPrice</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Maximal price of products for filtering

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.minimalprice">minimalPrice</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Minimal price of products for filtering

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameterfilteroptioninterface">ParameterFilterOptionInterface</a>!]</td>
<td>

Parameter filter options

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilteroptions.visiblefilterparameterscount">visibleFilterParametersCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of category parameters shown in the sidebar; all parameters remain available in the filter popup

</td>
</tr>
</tbody>
</table>

### ProductList

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productlist.mainvariantuuids">mainVariantUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

UUIDs of main variants whose variants are in the list, including products that are not visible on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlist.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Paginated products of the list that are visible on the current domain, in the order of the list

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlist.productuuids">productUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

All UUIDs of products in the list, in the order of the list, including products that are not visible on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlist.type">type</strong></td>
<td valign="top"><a href="#productlisttypeenum">ProductListTypeEnum</a>!</td>
<td>

Product list type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlist.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product list identifier

</td>
</tr>
</tbody>
</table>

### ProductPrice

Represents the price of the product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productprice.basicprice">basicPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Basic price of the product. If product has no discounts, it's the same as the selling price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.ispricefrom">isPriceFrom</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Determines whether it's a final price or starting price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.nextpricechange">nextPriceChange</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date of the next price change, null if no price change is planned

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.percentagediscount">percentageDiscount</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

Percentage discount on the selling price compared to the base price, null if no discount is applied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.pricewithoutvat">priceWithoutVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Price without VAT

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.pricewithvat">priceWithVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Price with VAT

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productprice.vatamount">vatAmount</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Total value of VAT

</td>
</tr>
</tbody>
</table>

### ProductReview

Customer review of a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreview.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time when the review was created

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Photos attached to the review, without the photos rejected in moderation; photos of a not yet approved review are served unresized

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.isverifiedpurchase">isVerifiedPurchase</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

The review is linked to an order of the reviewed product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.product">product</strong></td>
<td valign="top"><a href="#product">Product</a></td>
<td>

Currently associated reviewed product, null when the product no longer exists

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.productname">productName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the reviewed product at the time of the review

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of the reviewed product (the concrete variant), null when the product no longer exists

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.rating">rating</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Star rating from 1 to 5

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.rejectedimagescount">rejectedImagesCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of photos rejected in moderation, meaningful for the customer's own reviews (public listings always return zero)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.rejectionreason">rejectionReason</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Reason why the customer's own review was not published, null for reviews that were not rejected

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.responsecreatedat">responseCreatedAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Date and time when the response was published

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.responsetext">responseText</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Response of the e-shop to the review

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.reviewername">reviewerName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Public name of the reviewer in the "FirstName L." form, null when the review is published anonymously

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.status">status</strong></td>
<td valign="top"><a href="#productreviewstatusenum">ProductReviewStatusEnum</a>!</td>
<td>

Moderation status, meaningful for the customer's own reviews (public listings contain approved reviews only)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.text">text</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Text of the review

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreview.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### ProductReviewConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreviewconnection.edges">edges</strong></td>
<td valign="top">[<a href="#productreviewedge">ProductReviewEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewconnection.orderingmode">orderingMode</strong></td>
<td valign="top"><a href="#productrevieworderingmodeenum">ProductReviewOrderingModeEnum</a>!</td>
<td>

The current ordering mode

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewconnection.summary">summary</strong></td>
<td valign="top"><a href="#productreviewssummary">ProductReviewsSummary</a>!</td>
<td>

Aggregated rating of the same set of reviews the connection paginates

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of reviews

</td>
</tr>
</tbody>
</table>

### ProductReviewEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreviewedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewedge.node">node</strong></td>
<td valign="top"><a href="#productreview">ProductReview</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### ProductReviewRatingCount

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreviewratingcount.count">count</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of reviews with the rating

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewratingcount.rating">rating</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Star rating

</td>
</tr>
</tbody>
</table>

### ProductReviewsSummary

Aggregated rating of the approved reviews of a product and its visible variants

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreviewssummary.averagerating">averageRating</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

Average rating, null when there are no reviews

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewssummary.ratingcounts">ratingCounts</strong></td>
<td valign="top">[<a href="#productreviewratingcount">ProductReviewRatingCount</a>!]!</td>
<td>

Number of reviews per star rating, from 5 stars to 1

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewssummary.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of reviews

</td>
</tr>
</tbody>
</table>

### ProductsByTransportUnavailabilityReason

Cart products grouped by the reason why they cannot be delivered using the transport

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productsbytransportunavailabilityreason.products">products</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

Cart products that cannot be delivered using the transport for this reason

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productsbytransportunavailabilityreason.reason">reason</strong></td>
<td valign="top"><a href="#transportunavailabilityreasonincartenum">TransportUnavailabilityReasonInCartEnum</a>!</td>
<td>

Reason why the products cannot be delivered using the transport

</td>
</tr>
</tbody>
</table>

### PromoCode

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="promocode.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Code of the promo code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="promocode.discountprice">discountPrice</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Total discount provided by this promo code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="promocode.type">type</strong></td>
<td valign="top"><a href="#promocodetypeenum">PromoCodeTypeEnum</a>!</td>
<td>

Type of the promo code

</td>
</tr>
</tbody>
</table>

### PurchasedGiftVoucher

Gift voucher purchased in the order

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="purchasedgiftvoucher.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Code of the gift voucher

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="purchasedgiftvoucher.pdfurl">pdfUrl</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

URL for downloading the gift voucher PDF

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="purchasedgiftvoucher.productcatnum">productCatnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Catalog number of the purchased gift voucher product the voucher was generated from

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="purchasedgiftvoucher.validuntil">validUntil</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

Date and time until the gift voucher is valid

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="purchasedgiftvoucher.valuewithvat">valueWithVat</strong></td>
<td valign="top"><a href="#money">Money</a>!</td>
<td>

Value of the gift voucher including VAT

</td>
</tr>
</tbody>
</table>

### RegularCustomerUser

Represents a regular customer user

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularcustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### RegularProduct

Represents a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.accessories">accessories</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.additionalservices">additionalServices</strong></td>
<td valign="top">[<a href="#additionalservice">AdditionalService</a>!]!</td>
<td>

Additional services offered with the product on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.availability">availability</strong></td>
<td valign="top"><a href="#availability">Availability</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.availablestorescount">availableStoresCount</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Number of the stores where the product is available (null for main variants)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a></td>
<td>

Brand of product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.catalognumber">catalogNumber</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product catalog number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

List of categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.ean">ean</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

EAN

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.expectedrestockingdate">expectedRestockingDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected restocking date, filled whenever set and not passed yet

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.files">files</strong></td>
<td valign="top">[<a href="#file">File</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.flags">flags</strong></td>
<td valign="top">[<a href="#flag">Flag</a>!]!</td>
<td>

List of flags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.fullname">fullName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The full name of the product, which consists of a prefix, name, and a suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.giftprice">giftPrice</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Gift price for the product when is as gift

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.gifts">gifts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of gift products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Product id

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.imagescount">imagesCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.isallowednegativestock">isAllowedNegativeStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product allows purchasing more items than are currently in stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.iscurrentlyoutofstock">isCurrentlyOutOfStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.isinquirytype">isInquiryType</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.ismainvariant">isMainVariant</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.ispersonalpickuponly">isPersonalPickupOnly</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether a cart containing this product is limited to personal pickup transports

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.issellingdenied">isSellingDenied</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.isvisible">isVisible</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.maincategory">mainCategory</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Main category of the product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Product image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized product name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.nameprefix">namePrefix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.namesuffix">nameSuffix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.orderingpriority">orderingPriority</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameter">Parameter</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.partnumber">partNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Product part number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.price">price</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Product price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.producttype">productType</strong></td>
<td valign="top"><a href="#producttypeenum">ProductTypeEnum</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.productvideos">productVideos</strong></td>
<td valign="top">[<a href="#videotoken">VideoToken</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.promotionbuyquantity">promotionBuyQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity required to qualify for the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.promotionfreequantity">promotionFreeQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity given for free in the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.relatedproducts">relatedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of related products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.reviews">reviews</strong></td>
<td valign="top"><a href="#productreviewconnection">ProductReviewConnection</a></td>
<td>

Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productrevieworderingmodeenum">ProductReviewOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.reviewssummary">reviewsSummary</strong></td>
<td valign="top"><a href="#productreviewssummary">ProductReviewsSummary</a></td>
<td>

Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the product page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.shortdescription">shortDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized product short description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.stockquantity">stockQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Count of quantity on stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.usps">usps</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

List of product's unique selling propositions

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="regularproduct.zbozicategory">zboziCategory</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zbozi.cz category text assigned to the product main category

</td>
</tr>
</tbody>
</table>

### SalesRepresentative

Represents sales representative

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.email">email</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.image">image</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Sales representative image

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="salesrepresentative.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### SeoAttributes

SEO attributes of a page exactly as set in the administration, the fallbacks (e.g. the name of the entity as the title) are up to the API consumer

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="seoattributes.canonicalurl">canonicalUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Absolute canonical URL of the page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seoattributes.h1">h1</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Main heading of the page, always null for SeoPage as the heading of a static page is given by the storefront

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seoattributes.metadescription">metaDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Description for meta tag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seoattributes.metarobots">metaRobots</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Value for the robots meta tag (e.g. "noindex, nofollow"), null keeps the storefront default

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seoattributes.title">title</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Document's title that is shown in a browser's title

</td>
</tr>
</tbody>
</table>

### SeoPage

Represents SEO settings for specific page

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="seopage.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seopage.ogdescription">ogDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Description for og:description meta tag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seopage.ogimage">ogImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Image for og image meta tag by params

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seopage.ogtitle">ogTitle</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Title for og:title meta tag

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seopage.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the page

</td>
</tr>
</tbody>
</table>

### SeoSetting

Represents settings of SEO

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="seosetting.alternativedomainids">alternativeDomainIds</strong></td>
<td valign="top">[<a href="#int">Int</a>!]!</td>
<td>

IDs of the other domains in the current domain's alternative language group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seosetting.organization">organization</strong></td>
<td valign="top"><a href="#organizationsetting">OrganizationSetting</a>!</td>
<td>

Organization details for structured data on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seosetting.robotstxtcontent">robotsTxtContent</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Robots.txt's file content

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="seosetting.titleaddon">titleAddOn</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Complement to title

</td>
</tr>
</tbody>
</table>

### Settings

Represents settings of the current domain

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="settings.contactformmaintext">contactFormMainText</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Main text for contact form

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.cspheader">cspHeader</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Content Security Policy header value

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.defaultpricinggroupid">defaultPricingGroupId</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

ID of the default pricing group for the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.displaytimezone">displayTimezone</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Timezone that is used for displaying time

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.emailtransportdescription">emailTransportDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns the localized description of email delivery for electronic gift vouchers

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.heurekaenabled">heurekaEnabled</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Returns true if Heureka is available for the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.mainblogcategorydata">mainBlogCategoryData</strong></td>
<td valign="top"><a href="#mainblogcategorydata">MainBlogCategoryData</a>!</td>
<td>

Main blog category URL and background image

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.phoneprefixes">phonePrefixes</strong></td>
<td valign="top">[<a href="#phoneprefix">PhonePrefix</a>!]!</td>
<td>

Returns available phone prefixes for current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.pricing">pricing</strong></td>
<td valign="top"><a href="#pricingsetting">PricingSetting</a>!</td>
<td>

Settings related to pricing

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.privacypolicyarticleurl">privacyPolicyArticleUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns privacy policy article's url

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.productreviewminimalaverageratingforlisting">productReviewMinimalAverageRatingForListing</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

Minimal average rating a product needs to show review stars in product lists, null means no limit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.productreviewpolicyarticleurl">productReviewPolicyArticleUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns product review policy article's url

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.productreviewsenabled">productReviewsEnabled</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Returns true if product reviews are enabled on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.seo">seo</strong></td>
<td valign="top"><a href="#seosetting">SeoSetting</a>!</td>
<td>

Settings related to SEO

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.socialnetworkloginconfig">socialNetworkLoginConfig</strong></td>
<td valign="top">[<a href="#logintypeenum">LoginTypeEnum</a>!]!</td>
<td>

Returns available social network logins

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.storefrontmcpenabled">storefrontMcpEnabled</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Returns true if customers can connect AI agents (MCP clients) to their account on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.termsandconditionsarticleurl">termsAndConditionsArticleUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns Terms and Conditions article's url

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="settings.userconsentpolicyarticleurl">userConsentPolicyArticleUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Returns User consent policy article's url

</td>
</tr>
</tbody>
</table>

### SliderItem

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.buttontext">buttonText</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Custom text for the slider button

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Slider description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Slider item images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Target link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a>!</td>
<td>

Slider item image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Slider name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.opacity">opacity</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td>

Opacity level for the background color of the slider description box

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.rgbbackgroundcolor">rgbBackgroundColor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

RGB color code for the background of the slider description box

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.routename">routeName</strong></td>
<td valign="top"><a href="#friendlyurlrouteenum">FriendlyUrlRouteEnum</a></td>
<td>

Friendly route name if exists, NULL for unknown (e.g., external) links

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slideritem.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### Store

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="store.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Store address city

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.country">country</strong></td>
<td valign="top"><a href="#country">Country</a>!</td>
<td>

Store address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Store description

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.directions">directions</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Description of how to get to the store

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.distance">distance</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Distance from the user in meters

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.email">email</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Store email

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.expecteddeliverydate">expectedDeliveryDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected delivery date of an order picked up at this store when the given transport is used. When a cart is provided, the expected restocking dates of its items are taken into account. Null when no delivery date can be promised. For a single piece of a product independently of any cart, use the productDeliveryStores query instead.

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">transportUuid</td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Store images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.isdefault">isDefault</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Is set as default store

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.latitude">latitude</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Store location latitude

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.longitude">longitude</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Store location longitude

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Transport image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Store name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.openinghours">openingHours</strong></td>
<td valign="top"><a href="#openinghours">OpeningHours</a>!</td>
<td>

Store opening hours

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.phone">phone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Store phone

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Store address postcode

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the store page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Store URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.specialmessage">specialMessage</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Store address street

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="store.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### StoreConnection

A connection to a list of items.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="storeconnection.edges">edges</strong></td>
<td valign="top">[<a href="#storeedge">StoreEdge</a>]</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="storeconnection.pageinfo">pageInfo</strong></td>
<td valign="top"><a href="#pageinfo">PageInfo</a>!</td>
<td>

Information to aid in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="storeconnection.searchcoordinates">searchCoordinates</strong></td>
<td valign="top"><a href="#storesearchcoordinates">StoreSearchCoordinates</a></td>
<td>

Coordinates found by the store search text

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="storeconnection.totalcount">totalCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Total number of stores

</td>
</tr>
</tbody>
</table>

### StoreEdge

An edge in a connection.

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="storeedge.cursor">cursor</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

A cursor for use in pagination.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="storeedge.node">node</strong></td>
<td valign="top"><a href="#store">Store</a></td>
<td>

The item at the end of the edge.

</td>
</tr>
</tbody>
</table>

### StoreSearchCoordinates

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="storesearchcoordinates.latitude">latitude</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td>

Search result latitude

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="storesearchcoordinates.longitude">longitude</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td>

Search result longitude

</td>
</tr>
</tbody>
</table>

### Token

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="token.accesstoken">accessToken</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="token.refreshtoken">refreshToken</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### Transport

Represents a transport

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="transport.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized transport description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.expecteddeliverydate">expectedDeliveryDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected delivery date of an order placed today. When a cart is provided, the expected restocking dates of its items are taken into account. For a personal pickup transport the date of the store selected in the cart is used, otherwise the best possible date across all stores. Null when no delivery date can be promised. For a single piece of a product independently of any cart, use the productDeliveryOptions query instead.

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.group">group</strong></td>
<td valign="top"><a href="#transportgroup">TransportGroup</a></td>
<td>

Transport group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Transport images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.instructions">instructions</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized transport instruction (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Transport image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Transport name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.payments">payments</strong></td>
<td valign="top">[<a href="#payment">Payment</a>!]!</td>
<td>

List of assigned payments

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.position">position</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Transport position

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.price">price</strong></td>
<td valign="top"><a href="#price">Price</a>!</td>
<td>

Transport price based on the current cart state. For a single piece of a product independently of any cart, use the productDeliveryOptions query instead.

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.productsblockingselectionincart">productsBlockingSelectionInCart</strong></td>
<td valign="top">[<a href="#productsbytransportunavailabilityreason">ProductsByTransportUnavailabilityReason</a>!]!</td>
<td>

Cart products that cannot be delivered using this transport, grouped by the reason (empty when the transport can be selected)

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">cartUuid</td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.stores">stores</strong></td>
<td valign="top"><a href="#storeconnection">StoreConnection</a></td>
<td>

Stores available for personal pickup

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">coordinates</td>
<td valign="top"><a href="#coordinates">Coordinates</a></td>
<td>

Returns stores with distance from given coordinates

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">searchText</td>
<td valign="top"><a href="#string">String</a></td>
<td>

Search for city or post code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.transporttypecode">transportTypeCode</strong></td>
<td valign="top"><a href="#transporttypeenum">TransportTypeEnum</a>!</td>
<td>

Code of transport type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transport.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### TransportGroup

Represents a transport group

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="transportgroup.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Transport group image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transportgroup.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Transport group name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transportgroup.position">position</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Transport group position

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="transportgroup.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Transport group UUID

</td>
</tr>
</tbody>
</table>

### Unit

Represents a unit

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="unit.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized unit name (domain dependent)

</td>
</tr>
</tbody>
</table>

### UpdatePaymentStatusResult

Payment state of the order after checking the payment status

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.confirmationpagecontent">confirmationPageContent</strong></td>
<td valign="top"><a href="#orderconfirmationpagecontent">OrderConfirmationPageContent</a>!</td>
<td>

Content to be displayed on the order confirmation page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.haspaymentinprocess">hasPaymentInProcess</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether order payment is still being processed with GoPay payment type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.isawaitingpayment">isAwaitingPayment</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the customer is still expected to pay the order online (the order has an unpaid external payment that is not being processed, the order is not cancelled and there is still an amount left to pay)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.ispaid">isPaid</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicates whether the order is paid successfully with GoPay payment type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.lastexternalpaymenturl">lastExternalPaymentUrl</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

URL for accessing the last payment transaction on a gateway without invoking the new payment transaction

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.lastpaymentstatus">lastPaymentStatus</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Current status of the last external payment transaction

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.ordernumber">orderNumber</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Unique order number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.paymentname">paymentName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the current order payment method

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="updatepaymentstatusresult.paymenttransactionscount">paymentTransactionsCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of payment transactions created for the order

</td>
</tr>
</tbody>
</table>

### Variant

Represents a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="variant.accessories">accessories</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.additionalservices">additionalServices</strong></td>
<td valign="top">[<a href="#additionalservice">AdditionalService</a>!]!</td>
<td>

Additional services offered with the product on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.availability">availability</strong></td>
<td valign="top"><a href="#availability">Availability</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.availablestorescount">availableStoresCount</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Number of the stores where the product is available (null for main variants)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a></td>
<td>

Brand of product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.catalognumber">catalogNumber</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product catalog number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

List of categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.ean">ean</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

EAN

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.expectedrestockingdate">expectedRestockingDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected restocking date, filled whenever set and not passed yet

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.files">files</strong></td>
<td valign="top">[<a href="#file">File</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.flags">flags</strong></td>
<td valign="top">[<a href="#flag">Flag</a>!]!</td>
<td>

List of flags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.fullname">fullName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The full name of the product, which consists of a prefix, name, and a suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.giftprice">giftPrice</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Gift price for the product when is as gift

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.gifts">gifts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of gift products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Product id

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.imagescount">imagesCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.isallowednegativestock">isAllowedNegativeStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product allows purchasing more items than are currently in stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.iscurrentlyoutofstock">isCurrentlyOutOfStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.isinquirytype">isInquiryType</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.ismainvariant">isMainVariant</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.ispersonalpickuponly">isPersonalPickupOnly</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether a cart containing this product is limited to personal pickup transports

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.issellingdenied">isSellingDenied</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.isvisible">isVisible</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.maincategory">mainCategory</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Main category of the product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Product image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.mainvariant">mainVariant</strong></td>
<td valign="top"><a href="#mainvariant">MainVariant</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized product name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.nameprefix">namePrefix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.namesuffix">nameSuffix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.orderingpriority">orderingPriority</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameter">Parameter</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.partnumber">partNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Product part number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.price">price</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Product price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.producttype">productType</strong></td>
<td valign="top"><a href="#producttypeenum">ProductTypeEnum</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.productvideos">productVideos</strong></td>
<td valign="top">[<a href="#videotoken">VideoToken</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.promotionbuyquantity">promotionBuyQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity required to qualify for the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.promotionfreequantity">promotionFreeQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity given for free in the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.relatedproducts">relatedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of related products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.reviews">reviews</strong></td>
<td valign="top"><a href="#productreviewconnection">ProductReviewConnection</a></td>
<td>

Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productrevieworderingmodeenum">ProductReviewOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.reviewssummary">reviewsSummary</strong></td>
<td valign="top"><a href="#productreviewssummary">ProductReviewsSummary</a></td>
<td>

Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the product page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.shortdescription">shortDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized product short description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.stockquantity">stockQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Count of quantity on stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.usps">usps</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

List of product's unique selling propositions

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="variant.zbozicategory">zboziCategory</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zbozi.cz category text assigned to the product main category

</td>
</tr>
</tbody>
</table>

### VideoToken

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="videotoken.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="videotoken.token">token</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
</tbody>
</table>

## Inputs

### AddNewCustomerUserDataInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user email.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user should receive newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.rolegroupuuid">roleGroupUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Customer user role group uuid.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addnewcustomeruserdatainput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's telephone

</td>
</tr>
</tbody>
</table>

### AddOrderItemsToCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="addorderitemstocartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier or null if customer is logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addorderitemstocartinput.orderurlhash">orderUrlHash</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order urlHash as a proof of access to the order for anonymous customers

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addorderitemstocartinput.orderuuid">orderUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the order based on which the cart should be prefilled

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addorderitemstocartinput.shouldmerge">shouldMerge</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

Information if the prefilled cart should be merged with the current cart

</td>
</tr>
</tbody>
</table>

### AddToCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="addtocartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier, new cart will be created if not provided and customer is not logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addtocartinput.isabsolutequantity">isAbsoluteQuantity</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

True if quantity should be set no matter the current state of the cart. False if quantity should be added to the already existing same item in the cart

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addtocartinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="addtocartinput.quantity">quantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Item quantity

</td>
</tr>
</tbody>
</table>

### ApplyCodeToCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="applycodetocartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier or null if customer is logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="applycodetocartinput.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Discount coupon or gift voucher code to be applied

</td>
</tr>
</tbody>
</table>

### AuthorizeMcpClientInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.clientid">clientId</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The client_id parameter of the authorization request

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.codechallenge">codeChallenge</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The code_challenge parameter of the authorization request

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.codechallengemethod">codeChallengeMethod</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The code_challenge_method parameter of the authorization request

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.redirecturi">redirectUri</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The redirect_uri parameter of the authorization request

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.responsetype">responseType</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The response_type parameter of the authorization request

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="authorizemcpclientinput.state">state</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The state parameter of the authorization request

</td>
</tr>
</tbody>
</table>

### CartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="cartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier, new cart will be created if not provided and customer is not logged in

</td>
</tr>
</tbody>
</table>

### ChangeCompanyDataInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address city name (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.companycustomer">companyCustomer</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

Determines whether the customer is a company or not.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.country">country</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address zip code (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changecompanydatainput.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address street name (will be on the tax invoice)

</td>
</tr>
</tbody>
</table>

### ChangePasswordInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changepasswordinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user email.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepasswordinput.newpassword">newPassword</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

New customer user password.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepasswordinput.oldpassword">oldPassword</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

Current customer user password.

</td>
</tr>
</tbody>
</table>

### ChangePaymentInCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentincartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier or null if customer is logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentincartinput.paymentgopaybankswift">paymentGoPayBankSwift</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Selected bank swift code of goPay payment bank transfer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentincartinput.paymentuuid">paymentUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of a payment that should be added to the cart. If this is set to null, the payment is removed from the cart

</td>
</tr>
</tbody>
</table>

### ChangePaymentInOrderInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentinorderinput.orderurlhash">orderUrlHash</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order urlHash as a proof of access to the order for anonymous customers

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentinorderinput.orderuuid">orderUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Order identifier

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentinorderinput.paymentgopaybankswift">paymentGoPayBankSwift</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Selected bank swift code of goPay payment bank transfer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepaymentinorderinput.paymentuuid">paymentUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of a payment that should be assigned to the order.

</td>
</tr>
</tbody>
</table>

### ChangePersonalDataInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changepersonaldatainput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepersonaldatainput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepersonaldatainput.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user should receive newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changepersonaldatainput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's telephone

</td>
</tr>
</tbody>
</table>

### ChangeTransportInCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="changetransportincartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier or null if customer is logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changetransportincartinput.pickupplacecloseddates">pickupPlaceClosedDates</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

Dates (YYYY-MM-DD) the selected pickup place of a carrier is closed on, so the expected delivery date is postponed to the first day the place is open; ignored for stores

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changetransportincartinput.pickupplaceidentifier">pickupPlaceIdentifier</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The identifier of selected personal pickup place

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="changetransportincartinput.transportuuid">transportUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of a transport that should be added to the cart. If this is set to null, the transport is removed from the cart

</td>
</tr>
</tbody>
</table>

### ComplaintFilterInput

Filter complaints

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintfilterinput.createdafter">createdAfter</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Filter complaints created after this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintfilterinput.createdbefore">createdBefore</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Filter complaints created before this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintfilterinput.search">search</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Filter complaints by complaint number or product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintfilterinput.statuscodes">statusCodes</strong></td>
<td valign="top">[<a href="#string">String</a>!]</td>
<td>

Filter complaints by status codes

</td>
</tr>
</tbody>
</table>

### ComplaintInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.bankaccountnumber">bankAccountNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Bank account number for money return

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.deliveryaddress">deliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddressinput">DeliveryAddressInput</a>!</td>
<td>

Delivery address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.items">items</strong></td>
<td valign="top">[<a href="#complaintiteminput">ComplaintItemInput</a>!]!</td>
<td>

All items in the complaint

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.manualdocumentnumber">manualDocumentNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Order or document number (doesn't have to be from any existing order)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.orderuuid">orderUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintinput.preferredresolution">preferredResolution</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Chosen resolution from complaintResolutionQuery

</td>
</tr>
</tbody>
</table>

### ComplaintItemInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.description">description</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Description of the complaint item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.files">files</strong></td>
<td valign="top">[<a href="#fileupload">FileUpload</a>!]</td>
<td>

Files attached to the complaint item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.manualcomplaintitemcatnum">manualComplaintItemCatnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Catalog number of the complaint item entered by customer (if the complaint is created without an order, otherwise, the catalog number is taken from the order item)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.manualcomplaintitemname">manualComplaintItemName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name of the complaint item entered by customer (if the complaint is created without an order, otherwise, the name is taken from the order item)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.orderitemuuid">orderItemUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID of the order item

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="complaintiteminput.quantity">quantity</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Quantity of the complaint item

</td>
</tr>
</tbody>
</table>

### ContactFormInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="contactforminput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address of the sender

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="contactforminput.message">message</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Message that will be sent to recipient

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="contactforminput.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the sender

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="contactforminput.subject">subject</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Subject of the message

</td>
</tr>
</tbody>
</table>

### Coordinates

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="coordinates.latitude">latitude</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="coordinates.longitude">longitude</strong></td>
<td valign="top"><a href="#float">Float</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### CreateInquiryInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.note">note</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Customer's question or note to the inquiry product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createinquiryinput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's telephone

</td>
</tr>
</tbody>
</table>

### CreateWatchdogInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="createwatchdoginput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="createwatchdoginput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product UUID

</td>
</tr>
</tbody>
</table>

### DeliveryAddressInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Delivery address company name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.country">country</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Delivery address street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a></td>
<td>

Delivery address telephone

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="deliveryaddressinput.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

### EditCustomerUserPersonalDataInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.customeruseruuid">customerUserUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user should receive newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.rolegroupuuid">roleGroupUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Customer user role group uuid.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="editcustomeruserpersonaldatainput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's telephone

</td>
</tr>
</tbody>
</table>

### LoginInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="logininput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Uuid of the cart that should be merged to the cart of the user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="logininput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The user email.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="logininput.password">password</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

The user password.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="logininput.productlistsuuids">productListsUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Uuids of product lists that should be merged to the product lists of the user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="logininput.shouldoverwritecustomerusercart">shouldOverwriteCustomerUserCart</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

A boolean pointer to indicate if the current customer user cart should be overwritten by the cart with cartUuid

</td>
</tr>
</tbody>
</table>

### NewsletterSubscriptionDataInput

Represents the main input object to subscribe for e-mail newsletter

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="newslettersubscriptiondatainput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
</tbody>
</table>

### OrderFilterInput

Filter orders

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.createdafter">createdAfter</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Filter orders created after this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.createdbefore">createdBefore</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Filter orders created before this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.orderitemscatnum">orderItemsCatnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Filter orders by order items with product catalog number (OR condition with orderItemsProductUuid)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.orderitemsproductuuid">orderItemsProductUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Filter orders by order items with product UUID (OR condition with orderItemsCatnum)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.search">search</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Filter orders by order number or product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderfilterinput.statuscodes">statusCodes</strong></td>
<td valign="top">[<a href="#string">String</a>!]</td>
<td>

Filter orders by status codes

</td>
</tr>
</tbody>
</table>

### OrderInput

Represents the main input object to create orders

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier used for getting carts of not logged customers

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address city name (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (required when onCompanyBehalf is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (required when onCompanyBehalf is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (required when onCompanyBehalf is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.country">country</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliveryaddressuuid">deliveryAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Delivery address identifier. Can be used by logged users only. If set, it takes precedence over the individual delivery address fields (deliveryFirstName, deliveryLastName, etc.)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverycity">deliveryCity</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

City name for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverycompanyname">deliveryCompanyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Company name for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverycountry">deliveryCountry</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Country code in ISO 3166-1 alpha-2 for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliveryfirstname">deliveryFirstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name of the contact person for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverylastname">deliveryLastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name of the contact person for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverypostcode">deliveryPostcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zip code for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverystreet">deliveryStreet</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Street name for delivery (required when isDeliveryAddressDifferentFromBilling is true and deliveryAddressUuid is null)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.deliverytelephone">deliveryTelephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a></td>
<td>

Contact telephone for delivery

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.heurekaagreement">heurekaAgreement</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Determines whether the customer agrees with sending satisfaction questionnaires within the Verified by Customers Heureka program

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.isdeliveryaddressdifferentfrombilling">isDeliveryAddressDifferentFromBilling</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Determines whether to deliver products to a different address than the billing one

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

Allows user to subscribe/unsubscribe newsletter.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.note">note</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Other information related to the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.oncompanybehalf">onCompanyBehalf</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Determines whether the order is made on the company behalf.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address zip code (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address street name (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderinput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's phone number

</td>
</tr>
</tbody>
</table>

### OrderItemsFilterInput

Filter order items

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.catnum">catnum</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Filter order items by product catalog number (OR condition with productUuid)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.excludeproducttypes">excludeProductTypes</strong></td>
<td valign="top">[<a href="#producttypeenum">ProductTypeEnum</a>!]</td>
<td>

Exclude order items of products with these product types

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.ordercreatedafter">orderCreatedAfter</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Filter order items in orders created after this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.orderstatus">orderStatus</strong></td>
<td valign="top"><a href="#orderstatusenum">OrderStatusEnum</a></td>
<td>

Filter orders created after this date

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.orderuuid">orderUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Filter order items by order with this UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Filter order items by product with this UUID (OR condition with catnum)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderitemsfilterinput.type">type</strong></td>
<td valign="top"><a href="#orderitemtypeenum">OrderItemTypeEnum</a></td>
<td>

Filter order items by type

</td>
</tr>
</tbody>
</table>

### OrderWithdrawalRequestInput

Input for requesting withdrawal from contract for an order

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address for withdrawal confirmation

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

First name of the person requesting withdrawal

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Last name of the person requesting withdrawal

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.note">note</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Additional note or reason for withdrawal (optional)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.orderurlhash">orderUrlHash</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Order URL hash to identify the order

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="orderwithdrawalrequestinput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a></td>
<td>

Telephone number data (optional)

</td>
</tr>
</tbody>
</table>

### ParameterFilter

Represents a parameter filter

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilter.maximalvalue">maximalValue</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

The parameter maximal value (for parameters with "slider" type)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilter.minimalvalue">minimalValue</strong></td>
<td valign="top"><a href="#float">Float</a></td>
<td>

The parameter minimal value (for parameters with "slider" type)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilter.parameter">parameter</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Uuid of filtered parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilter.values">values</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Array of uuids representing parameter values to be filtered by

</td>
</tr>
</tbody>
</table>

### PersonalDataAccessRequestInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="personaldataaccessrequestinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="personaldataaccessrequestinput.type">type</strong></td>
<td valign="top"><a href="#personaldataaccessrequesttypeenum">PersonalDataAccessRequestTypeEnum</a></td>
<td>

One of two possible types for personal data access request - display or export

</td>
</tr>
</tbody>
</table>

### PhoneDataInput

Represents phone number input

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="phonedatainput.countrycode">countryCode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Phone prefix country code in ISO 3166-1 alpha-2

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phonedatainput.number">number</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Phone number without prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="phonedatainput.prefix">prefix</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Phone prefix (eg. +420)

</td>
</tr>
</tbody>
</table>

### ProductFilter

Represents a product filter

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.brands">brands</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]</td>
<td>

Array of uuids of brands filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.flags">flags</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]</td>
<td>

Array of uuids of flags filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.maximalprice">maximalPrice</strong></td>
<td valign="top"><a href="#money">Money</a></td>
<td>

Maximal price filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.minimalprice">minimalPrice</strong></td>
<td valign="top"><a href="#money">Money</a></td>
<td>

Minimal price filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.onlyinstock">onlyInStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

Only in stock filter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productfilter.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameterfilter">ParameterFilter</a>!]</td>
<td>

Parameter filter

</td>
</tr>
</tbody>
</table>

### ProductListInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productlistinput.type">type</strong></td>
<td valign="top"><a href="#productlisttypeenum">ProductListTypeEnum</a>!</td>
<td>

Product list type

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlistinput.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Product list identifier

</td>
</tr>
</tbody>
</table>

### ProductListMoveProductInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productlistmoveproductinput.afterproductuuid">afterProductUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Product after which the moved product is placed, null moves it to the top

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlistmoveproductinput.productlistinput">productListInput</strong></td>
<td valign="top"><a href="#productlistinput">ProductListInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlistmoveproductinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product to move

</td>
</tr>
</tbody>
</table>

### ProductListUpdateInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productlistupdateinput.productlistinput">productListInput</strong></td>
<td valign="top"><a href="#productlistinput">ProductListInput</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productlistupdateinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Product identifier

</td>
</tr>
</tbody>
</table>

### ProductQuestionInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productquestioninput.customername">customerName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of the customer asking the question

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productquestioninput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productquestioninput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the product the question is about

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productquestioninput.question">question</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's question about the product

</td>
</tr>
</tbody>
</table>

### ProductReviewInput

Represents the input for creating a product review

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Email of the reviewer, required for a customer that is not logged in (the account email is used otherwise)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name of the reviewer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.images">images</strong></td>
<td valign="top">[<a href="#fileupload">FileUpload</a>!]!</td>
<td>

Photos of the review (JPG or PNG, up to 5 files of 10 MB each)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.isanonymous">isAnonymous</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

The review will be published without the reviewer name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name of the reviewer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.orderurlhash">orderUrlHash</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

URL hash of the order proving the purchase of a customer that is not logged in, the review is created unverified without it

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.productuuid">productUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the reviewed product; a concrete variant has to be chosen for products with variants

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.rating">rating</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Star rating from 1 to 5

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="productreviewinput.text">text</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Text of the review

</td>
</tr>
</tbody>
</table>

### RecoverPasswordInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Uuid of the cart that should be merged to the cart of the user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user email.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.hash">hash</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Hash

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.newpassword">newPassword</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

New customer user password.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.productlistsuuids">productListsUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Uuids of product lists that should be merged to the product lists of the user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="recoverpasswordinput.shouldoverwritecustomerusercart">shouldOverwriteCustomerUserCart</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

A boolean pointer to indicate if the current customer user cart should be overwritten by the cart with cartUuid

</td>
</tr>
</tbody>
</table>

### RefreshTokenInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="refreshtokeninput.refreshtoken">refreshToken</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The refresh token.

</td>
</tr>
</tbody>
</table>

### RegistrationByOrderInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="registrationbyorderinput.orderurlhash">orderUrlHash</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Order URL hash

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationbyorderinput.password">password</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

Customer user password

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationbyorderinput.productlistsuuids">productListsUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Uuids of product lists that should be merged to the product lists of the user after registration

</td>
</tr>
</tbody>
</table>

### RegistrationDataInput

Represents the main input object to register customer user

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Uuid of the cart that should be merged to the cart of the newly registered user

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.city">city</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address city name (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.companycustomer">companyCustomer</strong></td>
<td valign="top"><a href="#boolean">Boolean</a></td>
<td>

Determines whether the customer is a company or not.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.companyname">companyName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company name (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.companynumber">companyNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company identification number (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.companytaxnumber">companyTaxNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

The customer’s company tax number (required when companyCustomer is true)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.country">country</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address country code in ISO 3166-1 alpha-2 (Country will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The customer's email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user first name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Customer user last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user should receive newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.password">password</strong></td>
<td valign="top"><a href="#password">Password</a>!</td>
<td>

Customer user password

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address zip code (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.productlistsuuids">productListsUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

Uuids of product lists that should be merged to the product lists of the user after registration

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.street">street</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Billing address street name (will be on the tax invoice)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="registrationdatainput.telephone">telephone</strong></td>
<td valign="top"><a href="#phonedatainput">PhoneDataInput</a>!</td>
<td>

The customer's telephone

</td>
</tr>
</tbody>
</table>

### RemoveCodeFromCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="removecodefromcartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier or null if customer is logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="removecodefromcartinput.code">code</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Discount coupon or gift voucher code to be removed

</td>
</tr>
</tbody>
</table>

### RemoveCustomerUserDataInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="removecustomeruserdatainput.customeruseruuid">customerUserUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Customer user UUID

</td>
</tr>
</tbody>
</table>

### RemoveFromCartInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="removefromcartinput.cartitemuuid">cartItemUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Cart item UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="removefromcartinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier, new cart will be created if not provided and customer is not logged in

</td>
</tr>
</tbody>
</table>

### RestoreCartGiftInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="restorecartgiftinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier, new cart will be created if not provided and customer is not logged in

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="restorecartgiftinput.giftproductuuid">giftProductUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the removed gift product to restore

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="restorecartgiftinput.mainproductuuid">mainProductUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the product in the cart the removed gift belongs to

</td>
</tr>
</tbody>
</table>

### RevokeMcpConnectionInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="revokemcpconnectioninput.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the connection of the AI agent

</td>
</tr>
</tbody>
</table>

### SearchInput

Represents search input object

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="searchinput.isautocomplete">isAutocomplete</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="searchinput.parameters">parameters</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]</td>
<td>

Ordered list of parameters used in Luigi's Box to ensure same order of parameters in search results

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="searchinput.search">search</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="searchinput.sessionid">sessionId</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Random identifier that groups the search queries sent since the last full page load (e.g. autocomplete queries followed by a search) in search statistics. It must not identify the user. A value longer than 64 characters is ignored.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="searchinput.useridentifier">userIdentifier</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Unique identifier of the user who initiated the search in format UUID version 4 (^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[1-8][0-9A-Fa-f]{3}-[ABab89][0-9A-Fa-f]{3}-[0-9A-Fa-f]{12}$/)

</td>
</tr>
</tbody>
</table>

### SetCartItemAdditionalServicesInput

<table>
<thead>
<tr>
<th colspan="2" align="left">Field</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="setcartitemadditionalservicesinput.additionalserviceuuids">additionalServiceUuids</strong></td>
<td valign="top">[<a href="#uuid">Uuid</a>!]!</td>
<td>

UUIDs of the additional services chosen for the cart item. The previously chosen services are replaced by the provided set.

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="setcartitemadditionalservicesinput.cartitemuuid">cartItemUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

Cart item UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="setcartitemadditionalservicesinput.cartuuid">cartUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a></td>
<td>

Cart identifier, new cart will be created if not provided and customer is not logged in

</td>
</tr>
</tbody>
</table>

## Enums

### ArticlePlacementTypeEnum

Possible placements of an article (used as an input for 'articles' query)

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>footer1</strong></td>
<td>

Articles in 1st footer column

</td>
</tr>
<tr>
<td valign="top"><strong>footer2</strong></td>
<td>

Articles in 2nd footer column

</td>
</tr>
<tr>
<td valign="top"><strong>footer3</strong></td>
<td>

Articles in 3rd footer column

</td>
</tr>
<tr>
<td valign="top"><strong>footer4</strong></td>
<td>

Articles in 4th footer column

</td>
</tr>
<tr>
<td valign="top"><strong>none</strong></td>
<td>

Articles without specific placement

</td>
</tr>
</tbody>
</table>

### AvailabilityStatusEnum

Product Availability statuses

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>Digital</strong></td>
<td>

Product availability status for electronically delivered products

</td>
</tr>
<tr>
<td valign="top"><strong>ExpectedRestock</strong></td>
<td>

Product is out of stock with a known expected restocking date

</td>
</tr>
<tr>
<td valign="top"><strong>InStock</strong></td>
<td>

Product availability status in stock

</td>
</tr>
<tr>
<td valign="top"><strong>OutOfStock</strong></td>
<td>

Product availability status out of stock

</td>
</tr>
</tbody>
</table>

### CartItemTypeEnum

One of possible types of the cart item

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>product</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>productGift</strong></td>
<td></td>
</tr>
</tbody>
</table>

### CategoryAutomatedFilterEnum

Category automated filter types

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>newProducts</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>onStock</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>specialPrices</strong></td>
<td></td>
</tr>
</tbody>
</table>

### ComplaintStatusEnum

Status of complaint

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>in_progress</strong></td>
<td>

In progress

</td>
</tr>
<tr>
<td valign="top"><strong>new</strong></td>
<td>

New

</td>
</tr>
<tr>
<td valign="top"><strong>resolved</strong></td>
<td>

Resolved

</td>
</tr>
</tbody>
</table>

### CustomerUserRoleEnum

Available customer user roles

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>ROLE_API_ALL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_CART_AND_ORDER_CREATION</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_COMPANY_COMPLAINTS_VIEW</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_COMPANY_ORDERS_VIEW</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_COMPLAINT_CREATION</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_CUSTOMER_SEES_PRICES</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_CUSTOMER_SELF_MANAGE</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_MANAGE_COMPANY_DATA</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>ROLE_API_MANAGE_CUSTOMERS</strong></td>
<td></td>
</tr>
</tbody>
</table>

### FriendlyUrlRouteEnum

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>FRONT_ARTICLE_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_BLOGARTICLE_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_BLOGCATEGORY_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_BRAND_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_CATEGORY_SEO</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_FLAG_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_PRODUCT_DETAIL</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_PRODUCT_LIST</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>FRONT_STORES_DETAIL</strong></td>
<td></td>
</tr>
</tbody>
</table>

### LoginTypeEnum

One of the possible methods of the customer user login

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>admin</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>facebook</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>google</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>seznam</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>web</strong></td>
<td></td>
</tr>
</tbody>
</table>

### OrderConfirmationPageContentStatusEnum

Represents the status of the order confirmation page content.

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>FAILED</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>IN_PROCESS</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>SUCCESSFUL</strong></td>
<td></td>
</tr>
</tbody>
</table>

### OrderItemTypeEnum

One of possible types of the order item

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>additionalService</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>discount</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>payment</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>product</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>productGift</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>promotion</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>rounding</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>transport</strong></td>
<td></td>
</tr>
</tbody>
</table>

### OrderStatusEnum

Status of order

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>canceled</strong></td>
<td>

Canceled

</td>
</tr>
<tr>
<td valign="top"><strong>done</strong></td>
<td>

Done

</td>
</tr>
<tr>
<td valign="top"><strong>inProgress</strong></td>
<td>

In progress

</td>
</tr>
<tr>
<td valign="top"><strong>new</strong></td>
<td>

New

</td>
</tr>
<tr>
<td valign="top"><strong>withdrawn</strong></td>
<td>

Withdrawn

</td>
</tr>
</tbody>
</table>

### ParameterTypeEnum

Represents the type of the parameter

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>CHECKBOX</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>COLOR</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>SLIDER</strong></td>
<td></td>
</tr>
</tbody>
</table>

### PaymentTypeEnum

One of the possible methods of the payment type

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>bankTransfer</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>basic</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>giftVoucher</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>goPay</strong></td>
<td></td>
</tr>
</tbody>
</table>

### PersonalDataAccessRequestTypeEnum

One of two possible types for personal data access request

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>display</strong></td>
<td>

Display data

</td>
</tr>
<tr>
<td valign="top"><strong>export</strong></td>
<td>

Export data

</td>
</tr>
</tbody>
</table>

### ProductListTypeEnum

One of possible types of the product list

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>COMPARISON</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>WISHLIST</strong></td>
<td></td>
</tr>
</tbody>
</table>

### ProductOrderingModeEnum

One of possible ordering modes for product

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>NAME_ASC</strong></td>
<td>

Order by name ascending

</td>
</tr>
<tr>
<td valign="top"><strong>NAME_DESC</strong></td>
<td>

Order by name descending

</td>
</tr>
<tr>
<td valign="top"><strong>POSITION</strong></td>
<td>

Order by the position in the product list

</td>
</tr>
<tr>
<td valign="top"><strong>PRICE_ASC</strong></td>
<td>

Order by price ascending

</td>
</tr>
<tr>
<td valign="top"><strong>PRICE_DESC</strong></td>
<td>

Order by price descending

</td>
</tr>
<tr>
<td valign="top"><strong>PRIORITY</strong></td>
<td>

Order by priority

</td>
</tr>
<tr>
<td valign="top"><strong>RELEVANCE</strong></td>
<td>

Order by relevance

</td>
</tr>
</tbody>
</table>

### ProductReviewOrderingModeEnum

One of possible ordering modes for product reviews

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>HIGHEST_RATING</strong></td>
<td>

Order by rating, highest first

</td>
</tr>
<tr>
<td valign="top"><strong>LOWEST_RATING</strong></td>
<td>

Order by rating, lowest first

</td>
</tr>
<tr>
<td valign="top"><strong>NEWEST</strong></td>
<td>

Order by date of creation, newest first

</td>
</tr>
</tbody>
</table>

### ProductReviewStatusEnum

One of possible moderation statuses of a product review

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>APPROVED</strong></td>
<td>

The review is approved and publicly visible

</td>
</tr>
<tr>
<td valign="top"><strong>PENDING</strong></td>
<td>

The review is waiting for moderation

</td>
</tr>
<tr>
<td valign="top"><strong>REJECTED</strong></td>
<td>

The review was rejected

</td>
</tr>
</tbody>
</table>

### ProductTypeEnum

One of possible product types

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>BASIC</strong></td>
<td>

Basic product

</td>
</tr>
<tr>
<td valign="top"><strong>ELECTRONIC_GIFT_VOUCHER</strong></td>
<td>

Gift voucher delivered by email after the order is paid

</td>
</tr>
<tr>
<td valign="top"><strong>INQUIRY</strong></td>
<td>

Product with inquiry form instead of add to cart button

</td>
</tr>
<tr>
<td valign="top"><strong>PRINTED_GIFT_VOUCHER</strong></td>
<td>

Gift voucher delivered printed as a regular product

</td>
</tr>
</tbody>
</table>

### PromoCodeTypeEnum

One of possible promo code types

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>free_transport_payment</strong></td>
<td>

Discount type free transport and payment

</td>
</tr>
<tr>
<td valign="top"><strong>nominal</strong></td>
<td>

Discount type nominal

</td>
</tr>
<tr>
<td valign="top"><strong>percent</strong></td>
<td>

Discount type percent

</td>
</tr>
</tbody>
</table>

### RecommendationType

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>basket</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>basket_popup</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>category</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>item_detail</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>personalized</strong></td>
<td></td>
</tr>
</tbody>
</table>

### SellingPriceTypeEnum

Selling price type

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>WITH_VAT</strong></td>
<td>

With VAT

</td>
</tr>
<tr>
<td valign="top"><strong>WITHOUT_VAT</strong></td>
<td>

Without VAT

</td>
</tr>
</tbody>
</table>

### StoreOpeningStatusEnum

Status of store opening

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>CLOSED</strong></td>
<td>

Store is currently closed

</td>
</tr>
<tr>
<td valign="top"><strong>CLOSED_SOON</strong></td>
<td>

Store will be closed soon

</td>
</tr>
<tr>
<td valign="top"><strong>OPEN</strong></td>
<td>

Store is currently opened

</td>
</tr>
<tr>
<td valign="top"><strong>OPEN_SOON</strong></td>
<td>

Store will be opened soon

</td>
</tr>
</tbody>
</table>

### TransportTypeEnum

One of the possible methods of the transport type

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>common</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>email</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>packetery</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>personal_pickup</strong></td>
<td></td>
</tr>
</tbody>
</table>

### TransportUnavailabilityReasonInCartEnum

Reason why a transport cannot be selected for the given cart

<table>
<thead>
<tr>
<th align="left">Value</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td valign="top"><strong>electronic_gift_voucher_only</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>email_transport_not_allowed</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>excluded_for_product</strong></td>
<td></td>
</tr>
<tr>
<td valign="top"><strong>personal_pickup_required</strong></td>
<td></td>
</tr>
</tbody>
</table>

## Scalars

### Boolean

The `Boolean` scalar type represents `true` or `false`.

### DateTime

Represents and encapsulates an ISO-8601 encoded UTC date-time value

### FileUpload

Represents and encapsulates a file upload

### Float

The `Float` scalar type represents signed double-precision fractional values as specified by [IEEE 754](https://en.wikipedia.org/wiki/IEEE_floating_point).

### Int

The `Int` scalar type represents non-fractional signed whole numeric values. Int can represent values between -(2^31) and 2^31 - 1.

### Money

### Password

Represents and encapsulates a string for password

### String

The `String` scalar type represents textual data, represented as UTF-8 character sequences. The String type is most often used by GraphQL to represent free-form human-readable text.

### Uuid

Represents and encapsulates an ISO-8601 encoded UTC date-time value


## Interfaces


### Advert

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="advert.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

Restricted categories of the advert (the advert is shown in these categories only)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advert.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Name of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advert.positionname">positionName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Position of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advert.type">type</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Type of advert

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="advert.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

**Possible Types:** [AdvertCode](#advertcode), [AdvertImage](#advertimage)

### ArticleInterface

Represents entity that is considered to be an article on the eshop

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.text">text</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="articleinterface.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td></td>
</tr>
</tbody>
</table>

**Possible Types:** [ArticleSite](#articlesite), [BlogArticle](#blogarticle)

### BaseCustomerUser

Represents a basic interface for a customer user

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="basecustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

**Possible Types:** [CompanyCustomerUser](#companycustomeruser), [CurrentCompanyCustomerUser](#currentcompanycustomeruser), [CurrentRegularCustomerUser](#currentregularcustomeruser), [RegularCustomerUser](#regularcustomeruser)

### Breadcrumb

Represents entity able to return breadcrumb

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="breadcrumb.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
</tbody>
</table>

**Possible Types:** [ArticleSite](#articlesite), [BlogArticle](#blogarticle), [BlogCategory](#blogcategory), [Brand](#brand), [Category](#category), [Flag](#flag), [MainVariant](#mainvariant), [RegularProduct](#regularproduct), [Store](#store), [Variant](#variant)

### CurrentCustomerUser

Represents a common interface for a currently logged customer user (both company and regular)

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.billingaddressuuid">billingAddressUuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.canrolegroupbechangedbycurrentcustomeruser">canRoleGroupBeChangedByCurrentCustomerUser</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the currently logged customer user can change the role group of this customer user and remove them (removing the currently logged customer user themselves is never allowed)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.city">city</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

city name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.country">country</strong></td>
<td valign="top"><a href="#country">Country</a></td>
<td>

Billing address country

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.defaultdeliveryaddress">defaultDeliveryAddress</strong></td>
<td valign="top"><a href="#deliveryaddress">DeliveryAddress</a></td>
<td>

Default customer delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.deliveryaddresses">deliveryAddresses</strong></td>
<td valign="top">[<a href="#deliveryaddress">DeliveryAddress</a>!]!</td>
<td>

List of delivery addresses

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.email">email</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Email address

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.firstname">firstName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

First name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.haspasswordset">hasPasswordSet</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the customer user has password set or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.lastname">lastName</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Last name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.logininfo">loginInfo</strong></td>
<td valign="top"><a href="#logininfo">LoginInfo</a>!</td>
<td>

Current login information

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.newslettersubscription">newsletterSubscription</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether customer user receives newsletters or not

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.postcode">postcode</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

zip code

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.pricinggroup">pricingGroup</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The name of the customer pricing group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.rolegroup">roleGroup</strong></td>
<td valign="top"><a href="#customeruserrolegroup">CustomerUserRoleGroup</a>!</td>
<td>

The customer user role group

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.roles">roles</strong></td>
<td valign="top">[<a href="#customeruserroleenum">CustomerUserRoleEnum</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.salesrepresentative">salesRepresentative</strong></td>
<td valign="top"><a href="#salesrepresentative">SalesRepresentative</a></td>
<td>

Sales representative assigned to customer

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.street">street</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

street name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.telephone">telephone</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Phone number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.telephonedata">telephoneData</strong></td>
<td valign="top"><a href="#phonedata">PhoneData</a></td>
<td>

Phone number data

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="currentcustomeruser.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

**Possible Types:** [CurrentCompanyCustomerUser](#currentcompanycustomeruser), [CurrentRegularCustomerUser](#currentregularcustomeruser)

### Hreflang

Represents entity able to return alternate links for hreflang meta tags

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="hreflang.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
</tbody>
</table>

**Possible Types:** [BlogArticle](#blogarticle), [BlogCategory](#blogcategory), [Brand](#brand), [Flag](#flag), [MainVariant](#mainvariant), [RegularProduct](#regularproduct), [SeoPage](#seopage), [Variant](#variant)

### NotBlogArticleInterface

Represents an article that is not a blog article

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="notblogarticleinterface.createdat">createdAt</strong></td>
<td valign="top"><a href="#datetime">DateTime</a>!</td>
<td>

creation date time of the article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notblogarticleinterface.external">external</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

If the the article should be open in a new tab

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notblogarticleinterface.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

name of article link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notblogarticleinterface.placement">placement</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

placement of the article

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="notblogarticleinterface.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID of the article link

</td>
</tr>
</tbody>
</table>

**Possible Types:** [ArticleLink](#articlelink), [ArticleSite](#articlesite)

### ParameterFilterOptionInterface

Represents parameter filter option

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilteroptioninterface.explanation">explanation</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized explanation of the parameter

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilteroptioninterface.iscollapsed">isCollapsed</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Indicator whether the parameter should be collapsed based on the current category setting

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilteroptioninterface.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The parameter name

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilteroptioninterface.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a></td>
<td>

The parameter unit

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="parameterfilteroptioninterface.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

The parameter UUID

</td>
</tr>
</tbody>
</table>

**Possible Types:** [ParameterCheckboxFilterOption](#parametercheckboxfilteroption), [ParameterColorFilterOption](#parametercolorfilteroption), [ParameterSliderFilterOption](#parametersliderfilteroption)

### Product

Represents a product

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="product.accessories">accessories</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.additionalservices">additionalServices</strong></td>
<td valign="top">[<a href="#additionalservice">AdditionalService</a>!]!</td>
<td>

Additional services offered with the product on the current domain

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.availability">availability</strong></td>
<td valign="top"><a href="#availability">Availability</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.availablestorescount">availableStoresCount</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Number of the stores where the product is available (null for main variants)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.brand">brand</strong></td>
<td valign="top"><a href="#brand">Brand</a></td>
<td>

Brand of product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.breadcrumb">breadcrumb</strong></td>
<td valign="top">[<a href="#link">Link</a>!]!</td>
<td>

Hierarchy of the current element in relation to the structure

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.catalognumber">catalogNumber</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product catalog number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.categories">categories</strong></td>
<td valign="top">[<a href="#category">Category</a>!]!</td>
<td>

List of categories

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.description">description</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.ean">ean</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

EAN

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.expectedrestockingdate">expectedRestockingDate</strong></td>
<td valign="top"><a href="#datetime">DateTime</a></td>
<td>

Expected restocking date, filled whenever set and not passed yet

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.files">files</strong></td>
<td valign="top">[<a href="#file">File</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.flags">flags</strong></td>
<td valign="top">[<a href="#flag">Flag</a>!]!</td>
<td>

List of flags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.fullname">fullName</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

The full name of the product, which consists of a prefix, name, and a suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.giftprice">giftPrice</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Gift price for the product when is as gift

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.gifts">gifts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of gift products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.hreflanglinks">hreflangLinks</strong></td>
<td valign="top">[<a href="#hreflanglink">HreflangLink</a>!]!</td>
<td>

Alternate links for hreflang meta tags

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.id">id</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Product id

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.images">images</strong></td>
<td valign="top">[<a href="#image">Image</a>!]!</td>
<td>

Product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.imagescount">imagesCount</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td>

Number of product images

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.isallowednegativestock">isAllowedNegativeStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product allows purchasing more items than are currently in stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.iscurrentlyoutofstock">isCurrentlyOutOfStock</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether the product is currently out of stock (but may be back in stock later), but selling is not permanently denied

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.isinquirytype">isInquiryType</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.ismainvariant">isMainVariant</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.ispersonalpickuponly">isPersonalPickupOnly</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td>

Whether a cart containing this product is limited to personal pickup transports

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.issellingdenied">isSellingDenied</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.isvisible">isVisible</strong></td>
<td valign="top"><a href="#boolean">Boolean</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.link">link</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product link

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.maincategory">mainCategory</strong></td>
<td valign="top"><a href="#category">Category</a></td>
<td>

Main category of the product

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.mainimage">mainImage</strong></td>
<td valign="top"><a href="#image">Image</a></td>
<td>

Product image by params

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">type</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.name">name</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Localized product name (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.nameprefix">namePrefix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name prefix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.namesuffix">nameSuffix</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Name suffix

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.orderingpriority">orderingPriority</strong></td>
<td valign="top"><a href="#int">Int</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.parameters">parameters</strong></td>
<td valign="top">[<a href="#parameter">Parameter</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.partnumber">partNumber</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Product part number

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.price">price</strong></td>
<td valign="top"><a href="#productprice">ProductPrice</a>!</td>
<td>

Product price

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.producttype">productType</strong></td>
<td valign="top"><a href="#producttypeenum">ProductTypeEnum</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.productvideos">productVideos</strong></td>
<td valign="top">[<a href="#videotoken">VideoToken</a>!]!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.promotionbuyquantity">promotionBuyQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity required to qualify for the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.promotionfreequantity">promotionFreeQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Quantity given for free in the buy X + Y free promotion (null when not set)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.relatedproducts">relatedProducts</strong></td>
<td valign="top">[<a href="#product">Product</a>!]!</td>
<td>

List of related products

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.reviews">reviews</strong></td>
<td valign="top"><a href="#productreviewconnection">ProductReviewConnection</a></td>
<td>

Returns approved reviews of the product and its visible variants when reviews are enabled on the current domain

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productrevieworderingmodeenum">ProductReviewOrderingModeEnum</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.reviewssummary">reviewsSummary</strong></td>
<td valign="top"><a href="#productreviewssummary">ProductReviewsSummary</a></td>
<td>

Aggregated rating of the approved reviews of the product and its visible variants. Null for a variant — the reviews of the whole family are aggregated on its main variant

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the product page

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.shortdescription">shortDescription</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Localized product short description (domain dependent)

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td>

Product URL slug

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.stockquantity">stockQuantity</strong></td>
<td valign="top"><a href="#int">Int</a></td>
<td>

Count of quantity on stock

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.unit">unit</strong></td>
<td valign="top"><a href="#unit">Unit</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.usps">usps</strong></td>
<td valign="top">[<a href="#string">String</a>!]!</td>
<td>

List of product's unique selling propositions

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.vatpercent">vatPercent</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="product.zbozicategory">zboziCategory</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td>

Zbozi.cz category text assigned to the product main category

</td>
</tr>
</tbody>
</table>

**Possible Types:** [MainVariant](#mainvariant), [RegularProduct](#regularproduct), [Variant](#variant)

### ProductListable

Paginated and ordered products

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="productlistable.products">products</strong></td>
<td valign="top"><a href="#productconnection">ProductConnection</a>!</td>
<td>

Paginated and ordered products

</td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">after</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">before</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">brandSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">categorySlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">filter</td>
<td valign="top"><a href="#productfilter">ProductFilter</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">first</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">flagSlug</td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">last</td>
<td valign="top"><a href="#int">Int</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" align="right" valign="top">orderingMode</td>
<td valign="top"><a href="#productorderingmodeenum">ProductOrderingModeEnum</a></td>
<td></td>
</tr>
</tbody>
</table>

**Possible Types:** [Brand](#brand), [Category](#category), [Flag](#flag)

### Seo

Represents entity with SEO attributes

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="seo.seo">seo</strong></td>
<td valign="top"><a href="#seoattributes">SeoAttributes</a>!</td>
<td>

SEO attributes of the entity's page

</td>
</tr>
</tbody>
</table>

**Possible Types:** [ArticleSite](#articlesite), [BlogArticle](#blogarticle), [BlogCategory](#blogcategory), [Brand](#brand), [Category](#category), [Flag](#flag), [MainVariant](#mainvariant), [RegularProduct](#regularproduct), [SeoPage](#seopage), [Store](#store), [Variant](#variant)

### Slug

Represents entity retrievable by slug

<table>
<thead>
<tr>
<th align="left">Field</th>
<th align="right">Argument</th>
<th align="left">Type</th>
<th align="left">Description</th>
</tr>
</thead>
<tbody>
<tr>
<td colspan="2" valign="top"><strong id="slug.name">name</strong></td>
<td valign="top"><a href="#string">String</a></td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slug.slug">slug</strong></td>
<td valign="top"><a href="#string">String</a>!</td>
<td></td>
</tr>
<tr>
<td colspan="2" valign="top"><strong id="slug.uuid">uuid</strong></td>
<td valign="top"><a href="#uuid">Uuid</a>!</td>
<td>

UUID

</td>
</tr>
</tbody>
</table>

**Possible Types:** [ArticleSite](#articlesite), [BlogArticle](#blogarticle), [BlogCategory](#blogcategory), [Brand](#brand), [Category](#category), [Flag](#flag), [MainVariant](#mainvariant), [RegularProduct](#regularproduct), [Store](#store), [Variant](#variant)
