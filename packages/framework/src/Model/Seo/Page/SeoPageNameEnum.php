<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Seo\Page;

use Shopsys\FrameworkBundle\Component\Enum\AbstractEnum;

/**
 * Names of the SEO pages seeded by database migrations, the name identifies a predefined page
 *
 * @see \Shopsys\FrameworkBundle\Migrations\Version20240108154625
 * @see \Shopsys\FrameworkBundle\Migrations\Version20260909110000
 */
class SeoPageNameEnum extends AbstractEnum
{
    public const string HOMEPAGE = 'Homepage';
    public const string CART = 'Nákupní košík';
    public const string CONTACT_FORM = 'Napište nám';
    public const string RESET_PASSWORD = 'Zapomenuté heslo';
    public const string REGISTRATION = 'Registrace';
    public const string STORES = 'Prodejny';
    public const string BRANDS = 'Značky';
    public const string LOGIN = 'Přihlášení';
    public const string USER_CONSENT = 'Souhlas se soubory cookies';
    public const string CATALOG = 'Katalog';
    public const string SEARCH = 'Vyhledávání';
    public const string NEW_PASSWORD = 'Nové heslo';
    public const string WISHLIST = 'Oblíbené produkty';
    public const string PRODUCT_COMPARISON = 'Porovnání produktů';
    public const string PERSONAL_DATA_EXPORT = 'Export osobních údajů';
    public const string PERSONAL_DATA_OVERVIEW = 'Přehled osobních údajů';
    public const string ORDER_TRANSPORT_AND_PAYMENT = 'Objednávka - doprava a platba';
    public const string ORDER_CONTACT_INFORMATION = 'Objednávka - kontaktní údaje';
    public const string ORDER_CONFIRMATION = 'Potvrzení objednávky';
    public const string CUSTOMER_ORDERS = 'Zákazník - objednávky';
    public const string CUSTOMER_ORDER_DETAIL = 'Zákazník - detail objednávky';
    public const string CUSTOMER_COMPLAINTS = 'Zákazník - reklamace';
    public const string CUSTOMER_COMPLAINT_DETAIL = 'Zákazník - detail reklamace';
    public const string CUSTOMER_NEW_COMPLAINT = 'Zákazník - nová reklamace';
    public const string CUSTOMER_EDIT_PROFILE = 'Zákazník - úprava údajů';
    public const string CUSTOMER_CHANGE_PASSWORD = 'Zákazník - změna hesla';
    public const string CUSTOMER_USERS = 'Zákazník - uživatelé';
}
