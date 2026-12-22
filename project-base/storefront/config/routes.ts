type DomainId = 1 | 2 | 3;

// The static pages listed here have a SEO page (title, meta description, robots, ...) in the database whose slug has to match.
// Whenever a slug is added or changed here, add a new database migration updating the SEO pages accordingly,
// see Shopsys\FrameworkBundle\Migrations\Version20260909110000 for the one seeding the current slugs.
//
// Every page maps the ID of a domain to the localized path of the page on that domain.
// A page that does not exist on a domain leaves the ID of that domain out.
export const routes = {
    '/': {
        1: '/',
        2: '/',
        3: '/',
    },
    '/_feedback': {
        1: '/_feedback',
        2: '/_feedback',
        3: '/_feedback',
    },
    '/abandoned-cart/:cartUuid': {
        1: '/abandoned-cart/:cartUuid',
        2: '/opusteny-kosik/:cartUuid',
        3: '/opusteny-kosik/:cartUuid',
    },
    '/brands-overview': {
        1: '/brands-overview',
        2: '/prehled-znacek',
        3: '/prehlad-znaciek',
    },
    '/cart': {
        1: '/cart',
        2: '/kosik',
        3: '/kosik',
    },
    '/catalog': {
        1: '/catalog',
        2: '/katalog',
        3: '/katalog',
    },
    '/contact-form': {
        1: '/contact-form',
        2: '/kontaktni-formular',
        3: '/kontaktny-formular',
    },
    '/customer': {
        1: '/customer',
        2: '/zakaznik',
        3: '/zakaznik',
    },
    '/customer/change-password': {
        1: '/customer/change-password',
        2: '/zakaznik/zmenit-heslo',
        3: '/zakaznik/zmenit-heslo',
    },
    '/customer/complaint-detail': {
        1: '/customer/complaint-detail',
        2: '/zakaznik/detail-reklamace',
        3: '/zakaznik/detail-reklamacie',
    },
    '/customer/complaints': {
        1: '/customer/complaints',
        2: '/zakaznik/reklamace',
        3: '/zakaznik/reklamacie',
    },
    '/customer/edit-profile': {
        1: '/customer/edit-profile',
        2: '/zakaznik/upravit-udaje',
        3: '/zakaznik/upravit-udaje',
    },
    '/customer/new-complaint': {
        1: '/customer/new-complaint',
        2: '/zakaznik/nova-reklamace',
        3: '/zakaznik/nova-reklamacia',
    },
    '/customer/my-reviews': {
        1: '/customer/my-reviews',
        2: '/zakaznik/moje-recenze',
        3: '/zakaznik/moje-recenzie',
    },
    '/customer/order-detail': {
        1: '/customer/order-detail',
        2: '/zakaznik/detail-objednavky',
        3: '/zakaznik/detail-objednavky',
    },
    '/customer/orders': {
        1: '/customer/orders',
        2: '/zakaznik/objednavky',
        3: '/zakaznik/objednavky',
    },
    '/customer/users': {
        1: '/customer/users',
        2: '/zakaznik/uzivatele',
        3: '/zakaznik/pouzivatelia',
    },
    '/grapesjs-template': {
        1: '/grapesjs-template',
        2: '/grapesjs-template',
        3: '/grapesjs-template',
    },
    '/login': {
        1: '/login',
        2: '/prihlaseni',
        3: '/prihlasenie',
    },
    '/new-password': {
        1: '/new-password',
        2: '/nove-heslo',
        3: '/nove-heslo',
    },
    '/order-confirmation': {
        1: '/order-confirmation',
        2: '/potvrzeni-objednavky',
        3: '/potvrdenie-objednavky',
    },
    '/order-detail/:urlHash': {
        1: '/order-detail/:urlHash',
        2: '/detail-objednavky/:urlHash',
        3: '/detail-objednavky/:urlHash',
    },
    '/order-withdrawal/:orderUrlHash': {
        1: '/order-withdrawal/:orderUrlHash',
        2: '/odstoupeni-od-smlouvy/:orderUrlHash',
        3: '/odstupenie-od-zmluvy/:orderUrlHash',
    },
    '/order-withdrawal-confirmation/:hash': {
        1: '/order-withdrawal-confirmation/:hash',
        2: '/potvrzeni-odstoupeni-od-smlouvy/:hash',
        3: '/potvrdenie-odstupenia-od-zmluvy/:hash',
    },
    '/order-withdrawal-success/:orderUrlHash': {
        1: '/order-withdrawal-success/:orderUrlHash',
        2: '/odstoupeni-uspesne/:orderUrlHash',
        3: '/odstupenie-uspesne/:orderUrlHash',
    },
    '/order/contact-information': {
        1: '/order/contact-information',
        2: '/objednavka/kontaktni-udaje',
        3: '/objednavka/kontaktne-udaje',
    },
    '/order/transport-and-payment': {
        1: '/order/transport-and-payment',
        2: '/objednavka/doprava-a-platba',
        3: '/objednavka/doprava-a-platba',
    },
    '/personal-data-export': {
        1: '/personal-data-export',
        2: '/export-osobnich-udaju',
        3: '/export-osobnych-udajov',
    },
    '/personal-data-overview': {
        1: '/personal-data-overview',
        2: '/prehled-osobnich-udaju',
        3: '/prehlad-osobnych-udajov',
    },
    '/personal-data-overview/:hash': {
        1: '/personal-data-overview/:hash',
        2: '/prehled-osobnich-udaju/:hash',
        3: '/prehlad-osobnych-udajov/:hash',
    },
    '/product-comparison': {
        1: '/product-comparison',
        2: '/porovnani-produktu',
        3: '/porovnanie-produktov',
    },
    '/registration': {
        1: '/registration',
        2: '/registrace',
        3: '/registracia',
    },
    '/reset-password': {
        1: '/reset-password',
        2: '/zapomenute-heslo',
        3: '/zabudnute-heslo',
    },
    '/search': {
        1: '/search',
        2: '/hledani',
        3: '/hladanie',
    },
    '/social-login': {
        1: '/social-login',
        2: '/social-login',
        3: '/social-login',
    },
    '/stores': {
        1: '/stores',
        2: '/obchodni-domy',
        3: '/obchodne-domy',
    },
    '/styleguide': {
        1: '/styleguide',
        2: '/styleguide',
        3: '/styleguide',
    },
    '/user-consent': {
        1: '/user-consent',
        2: '/uzivatelsky-souhlas',
        3: '/pouzivatelsky-suhlas',
    },
    '/wishlist': {
        1: '/wishlist',
        2: '/oblibene-produkty',
        3: '/oblubene-produkty',
    },
    '/test-errors': {
        1: '/test-errors',
        2: '/test-errors',
        3: '/test-errors',
    },
} as const satisfies Record<`/${string}`, { readonly [Id in DomainId]?: `/${string}` }>;
