<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use App\DataFixtures\Demo\DataSetter\ProductDemoDataSetter;
use App\DataFixtures\Demo\DemoDataFactory\ProductDemoDataFactory;
use App\Model\Category\Category;
use App\Model\Product\Product;
use App\Model\Product\ProductData;
use App\Model\Product\ProductFacade;
use App\Model\Transport\Transport;
use Doctrine\Common\DataFixtures\DependentFixtureInterface;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\Persistence\ObjectManager;
use InvalidArgumentException;
use Override;
use Ramsey\Uuid\Uuid;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Money\Money;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlRouteNameEnum;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Pricing\Currency\Currency;
use Shopsys\FrameworkBundle\Model\Pricing\Currency\CurrencyFacade;
use Shopsys\FrameworkBundle\Model\Pricing\PriceConverter;
use Shopsys\FrameworkBundle\Model\Product\Parameter\Parameter;
use Shopsys\FrameworkBundle\Model\Product\ProductTypeEnum;
use Shopsys\FrameworkBundle\Model\ProductVideo\ProductVideoDataFactory;
use Symfony\Component\Clock\DatePoint;

class ProductDataFixture extends AbstractReferenceFixture implements DependentFixtureInterface
{
    public const string PRODUCT_PREFIX = 'product_';
    public const string PRODUCT_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT = 'product_electronic_gift_voucher_main_variant';
    public const string PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_500 = 'product_electronic_gift_voucher_variant_500';
    public const string PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000 = 'product_electronic_gift_voucher_variant_1000';
    public const string PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000 = 'product_electronic_gift_voucher_variant_2000';
    public const string PRODUCT_COMBINED_GIFT_VOUCHER_MAIN_VARIANT = 'product_combined_gift_voucher_main_variant';
    public const string PRODUCT_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000 = 'product_combined_gift_voucher_variant_electronic_1000';
    public const string PRODUCT_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000 = 'product_combined_gift_voucher_variant_printed_1000';
    public const string PRODUCT_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300 = 'product_electronic_gift_voucher_standalone_300';
    public const string PRODUCT_PRINTED_GIFT_VOUCHER_STANDALONE_1000 = 'product_printed_gift_voucher_standalone_1000';
    public const string PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT = 'VOUCHER-M';
    public const string PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_500 = 'VOUCHER500';
    public const string PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000 = 'VOUCHER1000';
    public const string PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000 = 'VOUCHER2000';
    public const string PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_MAIN_VARIANT = 'VOUCHER-X';
    public const string PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000 = 'VOUCHER-X1000E';
    public const string PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000 = 'VOUCHER-X1000P';
    public const string PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300 = 'VOUCHER-E300';
    public const string PRODUCT_CATNUM_PRINTED_GIFT_VOUCHER_STANDALONE_1000 = 'VOUCHER-P1000';
    public const string PRODUCT_CATNUM_A4TECH_MOUSE = '5960453';
    private const string UUID_NAMESPACE = '5d92301d-1583-4505-842a-27fe6854f587';
    private const array GIFT_VOUCHER_REFERENCE_NAMES_BY_CATNUM = [
        self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT => self::PRODUCT_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT,
        self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_500 => self::PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_500,
        self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000 => self::PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000,
        self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000 => self::PRODUCT_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000,
        self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_MAIN_VARIANT => self::PRODUCT_COMBINED_GIFT_VOUCHER_MAIN_VARIANT,
        self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000 => self::PRODUCT_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000,
        self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000 => self::PRODUCT_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000,
        self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300 => self::PRODUCT_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300,
        self::PRODUCT_CATNUM_PRINTED_GIFT_VOUCHER_STANDALONE_1000 => self::PRODUCT_PRINTED_GIFT_VOUCHER_STANDALONE_1000,
    ];

    private int $productNo = 1;

    /**
     * @var int[]
     */
    private array $productIdsByCatnum = [];

    public function __construct(
        private readonly ProductFacade $productFacade,
        private readonly ProductDemoDataFactory $productDemoDataFactory,
        private readonly EntityManagerInterface $em,
        private readonly ProductDemoDataSetter $productDemoDataSetter,
        private readonly ProductVideoDataFactory $productVideoDataFactory,
        private readonly CurrencyFacade $currencyFacade,
        private readonly PriceConverter $priceConverter,
        private readonly FriendlyUrlFacade $friendlyUrlFacade,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        $productData = $this->productDemoDataFactory->createDefaultData('9177759');

        $productData->partno = 'SLE 22F46DM4';
        $productData->ean = '8845781245930';
        $productData->weight = 3000;
        $this->productDemoDataSetter->setOrderingPriority($productData, 9);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2891.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '16.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 300);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SENCOR);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS, CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_ELECTRONICS, Category::class);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_TV, Category::class);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_BOOKS, Category::class);

        $parameterValues = [];

        $productVideoData = $this->productVideoDataFactory->create();
        $productVideoData->videoToken = 'Wz9zttavXpo';

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->namePrefix[$locale] = t('Television', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->name[$locale] = t('22" Sencor SLE 22F46DM4 HELLO KITTY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->nameSuffix[$locale] = t('plasma', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television LED, 55 cm diagonal, 1920x1080 Full HD, DVB-T MPEG4 tuner with USB recording and playback (DivX, XviD, MP3, WMA, JPEG), HDMI, SCART, VGA, pink execution, energ. Class B', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television LED, 55 cm diagonal, 1920x1080 Full HD, DVB-T MPEG4 tuner with USB recording and playback', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $productData->seo[$domain->getId()]->h1 = t('Hello Kitty Television', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->seo[$domain->getId()]->title = t('Hello Kitty TV', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->seo[$domain->getId()]->metaDescription = t('Hello Kitty TV, LED, 55 cm diagonal, 1920x1080 Full HD.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('red', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MATERIAL => t('metal', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);

            $productData->shortDescriptionUsp1ByDomainId[$domain->getId()] = t('Hello Kitty approved', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp2ByDomainId[$domain->getId()] = t('Immersive Full HD resolution', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp3ByDomainId[$domain->getId()] = t('Energy-Efficient Design', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp4ByDomainId[$domain->getId()] = t('Wide Color Gamut', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp5ByDomainId[$domain->getId()] = t('Adaptive Sync Technology', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);

            $productVideoData->videoTokenDescriptions[$locale] = t('Get to know Shopsys', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);
        $productData->excludedTransports = [$this->getReference(TransportDataFixture::TRANSPORT_DRONE, Transport::class)];

        $productData->productVideosData = [$productVideoData];

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176508');

        $productData->partno = '32PFL4308H';
        $productData->ean = '8845781245929';
        $productData->weight = 10500;
        $this->productDemoDataSetter->setOrderingPriority($productData, 8);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '8173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS, CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('32" Philips 32PFL4308', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p>Meet the latest generation of LED TVs Philips, which include the thin<strong>Smart TV running Android.</strong> Gets you a fine painting, innovative technologies, including image processing Ambilight and honest materials used in production. It features cutting-edge design structures with an eye for detail that fits into modern interiors. Like basis was inclined central pedestal that represents the geometric pun. On TV it will always look nice even when switched off. </p><p> <strong>The main advantages:</strong> </p><ul><li> Ambilight backlighting - projecting a glow on the wall </li><li> Sharp and smooth image </li><li> Android operating system with applications </li><li> Internet connection </li><li> Remote control with keyboard </li></ul><div data-act="block" contenteditable="false"><div data-act="edit" style="position: relative;" contenteditable="false"><h3> Superior picture </h3><p> <strong>Ambilight backlighting will forever change your perception of television.</strong> This is a unique technology that expands the display area outside the boundaries of the panel itself. 2 Sided glow lit from two sides of the screen to the surrounding walls and creates a breathtaking effect. Natural Motion technology ensures smooth and crisp moving images without blur by increasing the number of frames per second to double. It\'s handy for example when movie action scenes or sports broadcasts. </p><p> <strong>Micro Dimming Pro conveys a realistic visual experience day and night.</strong> It uses a light sensor and a special software to optimize the contrast of the screen on the basis of light conditions in the environment. The image is analyzed 6400 in different zones, thereby providing authentic and undisturbed experience. Sharp moving images with breathtaking contrast, detail and depth ensure Pixel Precise HD. </p></div></div><div data-act="block" contenteditable="false"><div data-act="edit" style="position: relative;" contenteditable="false"><h3> Android - richer television viewing experience </h3><p> Built-in WiFi module, and an Ethernet port expands the possibilities of television. <strong>Are you tired of watching okoukaných series?</strong> Then drop into online content. Waiting for you Archives TV stations, social networks, YouTube and other corners of the Internet via a web browser. Smart TV is based on Android OS 5.0 (Lollipop), has pre-installed applications and more can be found at Google Play. Use remote control with keyboard for easy typing text or even voice control. Advantage based on Android is also always up to date firmware. And all of you will be taken without waiting for a nimble run television is not only the old operating system, but also 2jádrový processor. </p></div></div><h3> Saving operation </h3><p> Manufacturer did not forget to decent connective equipment. It includes a quartet of HDMI connectors, one Scart and a trio of USB connectors for recording or playback of content by connecting USB disks. There is also support for HbbTV function or even suspend broadcasts EPG 8 days. Tuners are represented DVB-T / T2 / C and television unequivocal advantage of the economic operation. <strong>The TV comes to energy class A +,</strong> and for a very decent cuts only 45 kWh. </p><p><strong>Additional information:</strong> </p><p> <strong>Picture Enhancement:</strong> <br> Natural Motion <br> 500Hz Perfect Motion Rate <br> Pixel Precise HD <br> Micro Dimming Pro </p><p> <strong>Smart TV:</strong> <br> User interaction - multiroom Client and Server, SimplyShare, certified Wi-Fi Certified Miracast <br> Interactive television - HbbTV <br> Program - Suspension of television broadcasting, USB recording <br> Applications SmartTV - Online video store, open an Internet browser, Social TV service, Spotify, TV on Demand, YouTube <br> Easy Installation - Automatic detection equipment Philips Connection Wizard equipment, Network Setup Wizard, the Setup Wizard <br> Easy to use - Universal Smart Menu button, on-screen User Guide <br> Firmware upgradeable - Guide cars. update, Firmware upgradeable via USB, Firmware Update online <br> Screen Format Adjustments - Basic - Fill Screen, Fit to Screen, Advanced - Pan, Zoom, Stretch <br> Philips TV Remote - Applications Channels, Control, NowOnTV, TV guide, Video on demand <br> Remote control - Keyboard </p><p> <strong>Ambilight:</strong> <br> Versions of Ambilight - 2 pages <br> Ambilight - The adaptation of the color of walls, Lounge Mode, Game Mode, Ambilight + hue </p><p> <strong>Multimedia applications:</strong> <br> Video playback formats - Containers: AVI, MKV, H264 / MPEG-4 AVC, MPEG-1, MPEG-2, MPEG-4, WMV9 / VC1, HEVC <br> Format Support subtitles - .SMI, .SRT, .ssa, .SUB, .TXT, .ass <br> Play music formats - AAC, MP3, WAV, WMA (v2 to v9.2), PRO-WMA (v9 and v10) <br> Picture Playback Formats - JPEG, BMP, GIF, JPS, PNG, PNS, BMS, MIT </p><p> <strong style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">Connectivity:</strong><span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">4 x HDMI</span> <span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">1 x Scart (RGB / CVBS)</span> <span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">3 x USB</span><span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">Wireless Dual Band Wi-Fi Direct, Integrated Wi-Fi 11n 2 × 2</span><span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">Other connections: Antenna IEC75, Common Interface Plus (CI +), Ethernet-LAN ??RJ-45, Digital audio output (optical), Audio L / R, Audio Input (DVI), Headphone out, Service connector, the connector Satellite</span><span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">HDMI features - Audio Return Channel</span><span style="font-family: Verdana, sans-serif, Arial; font-size: 13px;">EasyLink (HDMI-CEC) - Pass the remote control signal, System audio control, System standby, One touch play</span> </p><p> <strong>Supplied</strong> <br> Remote control <br> 2 x AAA Batteries <br> Table top stand <br> Power cable <br> Quick start guide use <br> Brochure Legal and safety information </p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Meet the latest generation of LED TVs Philips, which include the thin Smart TV running Android.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '30',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MATERIAL => t('metal', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);
        $productData->personalPickupOnly = true;

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5965879P');

        $productData->productType = ProductTypeEnum::TYPE_INQUIRY;
        $productData->partno = '47LA790V';
        $productData->ean = '8845781245928';
        $productData->weight = 4000;
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS, CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('47" LG 47LA790V (FHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t(
                '<h2>47 "LG 47LA790V</h2> <p>Luxury TV from the South Korean company LG bears <strong> 47LA790S </strong>. At first glance its <strong> beautiful design </strong> That pleases the eye of every lover of pure and precise shapes. Inside the TV is hidden except <strong> M13 dual-core processor </strong> number of extra features. I so belong to the energy class <strong> A + </strong> . Micro Pixel Control function is performed local dimming backlight and thus significantly <strong> reduces </strong> up to 64 W. This is so gigantic screen with really great.</p><p>{{ productImageUrl }}</p><p>This TV is considerate to your eyes because of the image <strong> eliminates the annoying flicker </strong> caused by conventional 3D glasses, and you so you can enjoy long evenings of film <strong> without fatigue and eye pain </strong> . User-friendly environment allows <strong> adjust the 3D depth effect </strong> and yourself, you can choose whether you prefer comfort or deeper experience when watching 3D content. You could very well happen that while watching a football match <strong> flips the ball right into your living room </strong> Because special functions for image conversion<strong> improve any broadcasting the third dimension </strong>.</p><p>Avid gamers will appreciate the <strong> Dual Play </strong> When television broadcasts two separate 2D images and each player using glasses to see their part to the full screen area. No more worry when a split screen. <strong> Intel WiDi </strong> (Wireless Display), respectively. wireless transmission of video and audio, allows quick and easy connection of TVs and laptops without cables or an Internet connection. It is very convenient and fast you\'ll love this feature.</p>',
                ['{{ productImageUrl }}' => '<img src="/content/wysiwyg/test-image.jpg" alt="LG 47LA790V" />'],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $domain->getLocale(),
            );
            $productData->shortDescriptions[$domain->getId()] = t('47 "LG 47LA790V Luxury TV from the South Korean company LG bears 47LA790S. At first glance its beautiful design that pleases the eye of every lover of pure and precise shapes.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '47',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('red', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MATERIAL => t('plastic', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData(self::PRODUCT_CATNUM_A4TECH_MOUSE);

        $productData->partno = 'X-710BK';
        $productData->ean = '8845781245923';
        $productData->weight = 200;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '263.6');
        $this->productDemoDataSetter->setSellingFrom($productData, '9.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 2);
        $this->productDemoDataSetter->setExpectedRestockingDate($productData, 'midnight +2 weeks');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS, CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_A4TECH);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->descriptions[$domain->getId()] = t(
                '<h2>A4tech X710BK</h2><p>This gaming mouse features five buttons and a scroll wheel for comfortable navigation of documents and web pages. A dedicated <strong>3XFire</strong> button enables triple-click actions with a single press.</p><p>The optical sensor offers five selectable sensitivity levels: <strong>400, 600, 1200, 1600, and 2000 DPI</strong>, allowing you to adjust precision to your preference. The mouse has an ergonomic design, connects via a high-speed USB interface, and includes <strong>16 KB of internal memory</strong> for storing macros and scripts using the Oscar Mouse Editor.</p><p>{{ productImageUrl }}</p><p>The mouse is fully compatible with modern operating systems, including Windows Vista.</p><br><br><strong>Specifications:</strong><br><br><strong>Interface:</strong><br>USB 2.0<br>PS/2 (via adapter)<br><br><strong>OS Compatibility:</strong><br>Microsoft Windows 2000 / XP / 2003 / Vista',
                ['{{ productImageUrl }}' => '<img src="/content/wysiwyg/test-image.jpg" alt="A4tech X710BK" />'],
                Translator::DATA_FIXTURES_TRANSLATION_DOMAIN,
                $domain->getLocale(),
            );
            $productData->shortDescriptions[$domain->getId()] = t('A4tech X710BK Playing computer mouse has five buttons and scroll button for easier browsing documents or Internet pages.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->name[$locale] = t('A4tech mouse X-710BK, OSCAR Game, 2000DPI, black,', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_GAMING_MOUSE => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ERGONOMICS => t('Right-handed', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SUPPORTED_OS => t('Windows 2000/XP/Vista/7', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_NUMBER_OF_BUTTONS => '5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
                ParameterDataFixture::PARAM_COLOR => t('red', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MATERIAL => t('wood', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            ]);

            $productData->shortDescriptionUsp1ByDomainId[$domain->getId()] = t('Seamless Control', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp2ByDomainId[$domain->getId()] = t('Unleash Your Gaming Potential', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp3ByDomainId[$domain->getId()] = t('2000 DPI', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp4ByDomainId[$domain->getId()] = t('Ergonomic Excellence', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp5ByDomainId[$domain->getId()] = t('Responsive and Reliable', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9510261');

        $productData->partno = 'ME440CS';
        $productData->ean = '8845781245956';
        $productData->weight = 170;
        $this->productDemoDataSetter->setOrderingPriority($productData, 4);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '19000');
        $this->productDemoDataSetter->setSellingFrom($productData, '11.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_APPLE);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Apple iPhone 5S 64GB, gold', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mobile phone - Apple A7 with 64-bit architecture, 4" Retina Touch display 1136x640, 32GB internal memory, WiFi 802.11a/b/g/n, Bluetooth 4.0, 8 Mpx camera with LED flash, GPS, Fingerprint sensor, iOS 7', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mobile phone - Apple A7 with 64-bit architecture, 4" Retina Touch display 1136x640, 32GB internal memory, WiFi 802.11a/b/g/n, Bluetooth 4.0, 8 Mpx camera with LED flash, GPS, Fingerprint sensor, iOS 7', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WEIGHT => '120',
                ParameterDataFixture::PARAM_DIMENSIONS => t('123.8x58.6 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MEMORY_CARD_SUPPORT => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RAM => '1024',
                ParameterDataFixture::PARAM_NUMBER_OF_COLORS => '16000000',
                ParameterDataFixture::PARAM_PROCESSOR_FREQUENCY_GHZ => '1.7',
                ParameterDataFixture::PARAM_NUMBER_OF_PROCESSOR_CORES => '2',
                ParameterDataFixture::PARAM_BLUETOOTH => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_NFC => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_GPS_MODULE => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);

            $productData->shortDescriptionUsp1ByDomainId[$domain->getId()] = t('Iconic Design', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp2ByDomainId[$domain->getId()] = t('Slim Profile', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp3ByDomainId[$domain->getId()] = t('Innovative Technology', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp4ByDomainId[$domain->getId()] = t('Connectivity at Your Fingertips', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp5ByDomainId[$domain->getId()] = t('Premium Performance', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5966179');

        $productData->partno = 'PTH300';
        $productData->ean = '8845781245939';
        $productData->weight = 3000;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1295');
        $this->productDemoDataSetter->setSellingFrom($productData, '25.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_BROTHER);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('BROTHER PT-H300', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p> Hand printing adhesive labels Brother especially suitable for easy marking in warehouses, offices and wherever it is required records or quickly usable labels. The printer boasts a very easy to use, ensuring a perfect look label width from 3.5 mm to 18 mm. You can create labels, barcodes, labels for folders, address and shipping labels, or labels on CD and DVD media. Everything can be created by using the keyboard directly to the printer manual. <br><br> The printer is in addition to ease of use and versatility also very fast. It can print up to 2 cm plate for one second. Very please direct thermal printing technology, which reduces the cost of toner and ink. The printer can be powered by AC adapter, rechargeable battery or alkaline batteries 6 x AA. <br><br><strong> Additional information: </strong><br><br><strong> Print technology: </strong><br> Thermal </p><p><strong> Width TZ tapes: </strong> 3.5/6/9/12/18 (mm) <br><strong> Display: </strong><br> 16 characters x 2 lines <br><strong> Print speed: </strong><br> 20 mm/s <br><strong> Odsřih: </strong><br> handmade <br><strong> Font style: </strong><br> 14 <br><br><strong> Symbols: </strong><br> 617<br><br><strong> Characters in mind: </strong><br> 2800 <br><br><strong> Other features: </strong><br> vertical printing, barcode printing <br><br><strong> Possible sources of supply: </strong><br> AC adapter AD-E001 - (not included) <br> rechargeable battery BA-E001 - (not included) <br> Alkaline Batteries 6 x AA - (not included) <br><strong> Package Contents: </strong><br> Printer PT-H300 <br> starting tape TZe-241 (18 mm black on white, length 4 m) <br> documentation </p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Hand printing adhesive labels Brother especially suitable for easy marking in warehouses, offices and wherever it is required records or quickly usable labels. The printer boasts a very easy to us', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_DISPLAY => t('LCD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PARALLEL_PORT => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('532564');

        $productData->partno = '6758B001';
        $productData->ean = '8845781245914';
        $productData->weight = 2500;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1110.54896');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.8.1999');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon EH-22L camera case', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon EH-22L</h2>High quality, elegant, soft, and yet reliably protecting brand case for your Canon digital camera CANON EOS 650D or 700D. Provides protection while traveling from dust, scratches and other negative influences. You also have the camera ready at hand. It fits into the unit with lens 18-55 mm.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Canon EH-22L. High quality, elegant, soft, and yet reliably protecting brand case for your Canon digital camera CANON EOS 650D or 700D. ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5964034');

        $productData->partno = '8596B047';
        $productData->ean = '8845781245912';
        $productData->weight = 2470;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '24990', VatDataFixture::VAT_ZERO);
        $this->productDemoDataSetter->setSellingFrom($productData, '3.2.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon EOS 700D', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Canon EOS 700D + EF-S 18-55 mm + 75-300 mm DC III DC III Quality digital camera with CMOS sensor with a resolution of 18 megapixels, which is to take the top photo in a professional style. Innovative DIGIC 5 image processing delivers powerful in any situation. A high sensitivity range up to ISO 12800 lets you capture great images even in dim light, even without a flash. Automatic smart scene mode analyzes the scene and automatically selects the best settings for the camera. View images, focus, or even pictures can be taken using a 3 "touch screen TFT Clear View II with a whopping resolution of 1.04 million pixels and a vari-angle. With this camera out of you in a moment become a professional cameraman. It makes it possible to shoot stunning movies in Full HD 1080p. Hybrid AF technology enables continuous focus during movie shooting and using the built-in microphone ozvučíme your images are high quality stereo sound. Autofocus system comprising nine cross-type AF points to capture fast-moving objects without any blurring. Thanks to continuous shooting at up to 5 frames per second, you\'ll never miss a crucial moment for getting the best picture possible.The HDR Backlight Control mode, the camera takes three different exposures and combines them into one, in order to preserve details in shadows and areas with high brightness. In Night Scene mode, the camera takes the hand of multiple images at high shutter speeds and combining them together and thus prevents blurring. Captured images and videos simply adding it to an SD Memory Card, SDHC and SDXC, thanks to the integrated connector is miniHDMI you can conveniently viewed on your LCD or plasma TV. The camera can buy a wide range of lenses, flashes and accessories that are compatible with the EOS system.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Canon EOS 700D + EF-S 18-55 mm + 75-300 mm DC III DC III Quality digital camera with CMOS sensor with a resolution of 18 megapixels, which is to take the top photo in a professional style. Innovative DIGIC 5 image processing delivers powerful in any situation. A high sensitivity range up to ISO 12800 lets you capture great images even in dim light', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '9',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '1800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '580',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9184535');

        $productData->partno = '8331B006';
        $productData->ean = '8845781245938';
        $productData->weight = 3148;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1314.1');
        $this->productDemoDataSetter->setSellingFrom($productData, '24.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon MG3550', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon PIXMA MG3350 black</h2><p>Features of modern and elegantly prepared MFPs<strong> s new wireless capabilities</strong>. Function <strong>automatic two-sided printing</strong> printing on both sides, which saves paper while producing professional looking documents. The printer uses<strong> ChromaLife100 ink system </strong>with four colors of ink hidden <strong>two print cartridges</strong>That provide easy user service and stable print quality throughout the life. You reach for XL FINE cartridges provide printing multiple pages significantly between individual ink replacement. This is ideal if you often print.<br><br>Do smart device application download <strong>Canon PIXMA Printing Solutions</strong> a straight print or scan. In addition, you can check the printer status and ink levels. They also supported services <strong>Apple AirPrint</strong> and access to the Internet and <strong>Google Cloud Print</strong>. Software <strong>My Image Garden</strong> has a solution for organizing and printing photos, scanning, and access to online services. Due to advanced features such as face detection, you will always find exactly what you\'re looking for.<br><br><strong>Additional information:</strong><br><br><strong>Print:</strong><br>Technology: 4-ink (in 2 packs) ChromaLife100 system, the head of FINE (2 pl)<br>Borderless printing: A4, Letter, 20 x 25 cm, 13 x 18 cm, 10 x 15 cm<br>Automatic two-sided printing: A4, A5, B5, Letter<br>Printing from Application PIXMA Printing Solutions, Google Cloud Print, Apple AirPrint</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Features of modern and elegantly prepared MFPs with new wireless capabilities. Function automatic two-sided printing', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('4800x1200', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '5400',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9184449');

        $productData->partno = '8328B006';
        $productData->ean = '8845781245936';
        $productData->weight = 3100;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '818');
        $this->productDemoDataSetter->setSellingFrom($productData, '22.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setExpectedRestockingDate($productData, 'midnight +2 weeks');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon PIXMA MG2450', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon PIXMA MG2450</h2><p>Stylish and affordable, accessible multifunction devices for the home. Easy <strong> printing, scanning and copying </strong> in one device will take much less space and you\'ll save money than buying individual components. The printing machine uses an innovative print <strong> FINE technology </strong> Which guarantee excellent print quality. The printer has a system of four ink colors hidden in two ink cartridges, which provide easy user service and stable print quality throughout the life. <strong> You can reach the XL cartridges </strong> FINE, which provide significantly greater number of print pages between ink replacement. This is ideal if you are printing large volumes.<br><br>Software <strong> My Image Garden </strong> will reveal the full range of functions PIXMA printers. It offers solutions for the layout and printing photos, scanning, and access to online services. Due to advanced features such as face detection, it will scan all the pictures on your computer (even those long forgotten), and compile them into great designs to print. Service <strong> CREATIVE PARK PREMIUM</strong> you can download and print photos, images and artwork from internationally recognized photographers and artists. Create greeting cards, calendars or stunning 3D paper products, such as the space shuttle Endeavour.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t(' Easy printing, scanning and copying in one device will take much less space and you\'ll save money than buying individual components. The printing machine uses an innovative print FINE technology  Which guarantee excellent print quality.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('4800x1200', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960105');

        $productData->partno = '43266';
        $productData->ean = '8845781245920';
        $productData->weight = 50;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5');
        $this->productDemoDataSetter->setSellingFrom($productData, '6.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_VERBATIM);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('CD-R VERBATIM 210MB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('media 210MB, 24min., writing speed 24x, slim box', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('media 210MB, 24min., writing speed 24x, slim box', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_MEDIA_TYPE => t('Mini CD-R 8 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_CAPACITY => '210',
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('176948');

        $productData->partno = 'DNS-327L';
        $productData->ean = '8845781245918';
        $productData->weight = 320;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2891.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '4.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_DLINK);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('D-Link', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>D-Link DGS-105/E</h2>The switch provides a cost-effective way to create a small network or extend existing ones. Connect not only computers, but also a number of network devices such as IP cameras, network printers and more. The switch is equipped with five Gigabit Ethernet ports with auto-sensing speeds, so you shall always have the best performance. To communicate without delay and smooth video streaming has integrated <strong> QoS optimization </strong> . <br><br> Switch functions quickly and easily without complicated setting. But <strong> consistently low power </strong> detect used ports, and if stopping traffic enters Sleep mode. <strong> Rugged metal body is sufficient for cooling without fan </strong> . Together with its small size you can find a place almost anywhere. Also available is a set of <strong> wall mounting </strong> and it can also protect against theft Kensington.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The switch provides a cost-effective way to create a small network or extend existing ones. Connect not only computers, but also a number of network devices such as IP cameras, network printers and more.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5990008');

        $productData->partno = '65480';
        $productData->ean = '8845781245945';
        $productData->weight = 900;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '98.3');
        $this->productDemoDataSetter->setSellingFrom($productData, '31.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_TV, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_DEFENDER);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Defender 2.0 SPK-480', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Defender SPK-480</h2><strong>Defender SPK 480</strong>, two portable and practical&nbsp;<strong>2" broadband&nbsp;</strong>speakers. They have&nbsp;<strong>4 watt output&nbsp;</strong>and are powered by USB. They\'re made of durable plastic and their&nbsp;compact size is&nbsp;<strong>portable&nbsp;</strong>and easy to fit into any bag or backpack. The speakers connect to notebooks or portable music players via the built-in 3.5 mm jack. Each speaker features its own volume control, and they can be placed near monitors without disturbing image quality due to their magnetic shielding. The silver and black&nbsp;design is simple and modern.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Defender SPK-480, easy to fit into any bag or backpack', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_DIMENSIONS => t('80x70x70 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_OVERALL_PERFORMANCE => t('4 W', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9771339');

        $productData->partno = 'ECAM 44.660 B';
        $productData->ean = '8845781245934';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '19743.6');
        $this->productDemoDataSetter->setSellingFrom($productData, '20.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_COFFEE, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_DELONGHI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('DeLonghi ECAM 44.660 B Eletta Plus', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>DéLonghi ECAM 44.660.B</h2><p>Start the morning with your favorite drink with the DeLonghi ECAM 44.660.B Eletta automatic coffee maker.&nbsp; A built in special hot steam/water jet automatically prepares a thick milk froth for cappuccino and tea. Drip coffee lovers can also press their own coffee.</p><h3>Magic Milk Menu button</h3><p><br>A special function is the Milk Menu button, which gives you a choice of milk-based beverages. In addition to the classic cappuccino, latte macchiato, or Latte, you can prepare rare drinks such as Espresso macchiato and a flat white. For a quick and easy treat, you can prepare hot cocoa or a cup of frothed milk, and the size of the beverage can be adjusted based on the cup.&nbsp;&nbsp;</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('DéLonghi ECAM 44.660.B. Start the morning with your favorite drink with the DeLonghi ECAM 44.660.B Eletta automatic coffee maker', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRESSURE => '15',
                ParameterDataFixture::PARAM_WATER_RESERVOIR_CAPACITY => '2',
                ParameterDataFixture::PARAM_MILK_RESERVOIR_CAPACITY => '600',
                ParameterDataFixture::PARAM_MAGAZINE_CAPACITY_FOR_BEANS => '400',
                ParameterDataFixture::PARAM_WEIGHT => '9000',
                ParameterDataFixture::PARAM_HEIGHT => '36',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
                ParameterDataFixture::PARAM_MATERIAL => t('plastic', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5962199');

        $productData->partno = '';
        $productData->ean = '8845781245958';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3');
        $this->productDemoDataSetter->setSellingFrom($productData, '13.2.2014');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $productData->sellingDenied = true;

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Pot holder, black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('This pot holder is used to hold pots. No more burnt kitchen tables!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('This pot holder is used to hold pots. No more burnt kitchen tables!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960139');

        $productData->partno = '31011039100';
        $productData->ean = '8845781245924';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '90.1');
        $this->productDemoDataSetter->setSellingFrom($productData, '10.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_GENIUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Genius NetScroll 310 silver', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Simple Genius Mouse NetScroll 310 offers the most widely used functional elements of a basic ergonomics. It has an optical sensor with a resolution of 800 DPI, which can handle work on a large number of standard surfaces. There are two classic buttons and the third with the paging function wheel. Genius NetScroll 310 is equipped with modern USB interface and finds use in conserving ambidextrous or in an office environment. <br><strong> Specifications: </strong><br><strong> Supported OS: </strong><br> Microsoft Windows 7, Vista, XP, 2003, 2000, 98SE <br> Mac OS 8.6 or later ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Simple Genius Mouse NetScroll 310 offers the most widely used functional elements of a basic ergonomics. It has an optical sensor with a resolution of 800 DPI, which can handle work on a large number of standard surfaces. ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_TECHNOLOGY => t('Optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_INTERFACE => t('Wired', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960550');

        $productData->partno = '31730946108';
        $productData->ean = '8845781245946';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '164.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_TV, Category::class);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_GENIUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Genius repro SP-M120 black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>GENIUS SP-M120 black</h2><p> Sleek and compact stereo speakers in combination of black and metallic surface. Speakers provide basic computer sound system with an output of 2 W RMS. On the front is virtually placed in a large volume control, but not forgotten even the popular headphone jack. <br><strong> Specifications: <br> Performance: <br></strong> 2 x 1 W RMS <br><strong> Frequency Range: </strong> 100 Hz - 20KHz <br><strong> Signal/noise ratio: </strong> 75 db <br><strong> Dimensions: </strong> 50 x 90 mm </p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Sleek and compact stereo speakers in combination of black and metallic surface.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SYSTEM_TYPE => '2.0',
                ParameterDataFixture::PARAM_ACTIVE_PASSIVE => t('Active', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_OVERALL_PERFORMANCE => t('2W', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960549');

        $productData->partno = '31340021118';
        $productData->ean = '8845781245925';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '437.2');
        $this->productDemoDataSetter->setSellingFrom($productData, '11.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_GENIUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Genius SlimStar i820', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Genius SlimStar i222 CZ+SK Black</h2>GENIUS LuxeMate I222 is a stylish black keyboard, which at first glance invites you to use your Apple design. It will decorate your desk at home or in the office. In addition to the standard layout will delight and a large variety of function keys that enhance control of the internet, email and also a multimedia player. Low profile you use for long periods still feel comfortable. The computer keyboard GENIUS LuxeMate I222 connects via USB interface.<br><br><strong>Specifications:<br><br>Type: </strong>conduction<br><strong>Layout: </strong>Czech<br><strong>Interface: </strong><br>USB<br><strong>Design:</strong><br>Apple design', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('GENIUS LuxeMate I222 is a stylish black keyboard, which at first glance invites you to use your Apple design.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_LOCALIZATION => t('Czech', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ELEMENT_ARRANGEMENT => t('classic', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ENTER => t('one-slotted', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8456655');

        $productData->partno = '31730992101';
        $productData->ean = '8845781245947';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '180');
        $this->productDemoDataSetter->setSellingFrom($productData, '2.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_TV, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_GENIUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Genius SP-U150X black-green', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Genius SP-HF150 Black</h2>Compact Speakers Genius SP-HF150 are the perfect accessory for portable computers. It is powered only by the USB port. Yet they can generate high power 4 W RMS. The sound of the smaller 2.5 "drives is airy, yet does not lack sufficient bass fundament. All of the elegant veneer finish imitating a hidden volume control. <br><strong><br> Specifications: </strong><br><br><strong> Sound characteristics: </strong><br> Power: 2 x 2 W RMS <br> Drivers: 2.5 "(širokpásmové) <br> Frequency range: 200 to 20 000 Hz <br> Signal-to-Noise Ratio: 70 db <br><br><strong> Connectors: </strong><br> 3.5 mm audio <br> USB for power', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Compact Speakers Genius SP-HF150 are the perfect accessory for portable computers.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SYSTEM_TYPE => '2.0',
                ParameterDataFixture::PARAM_ACTIVE_PASSIVE => t('Active', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_OVERALL_PERFORMANCE => t('2W', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960598');

        $productData->partno = 'GK-KM7580';
        $productData->ean = '8845781245926';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '429.8');
        $this->productDemoDataSetter->setSellingFrom($productData, '12.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_GIGABYTE);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('GIGABYTE KM7580 CZ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>GIGABYTE GK-KM7580 Black</h2>Quality set keyboard and optical mouse from Gigabyte. Both components are color-matched to the sleek glossy black color. The keyboard has 15 multimedia keys for quick access to the Internet, email and other applications. The multimedia keys also used for various tasks (volume control, ...). Optical mouse has a sensor with a resolution of 500 to 1000 DPI resolution can be switched. Mouse fits both the left and the right hand. Wireless communication provides a miniature USB receiver for keyboard and mouse. This set will contrast nicely on any desk. <br><br><strong> Specifications: </strong> <br><br><strong> Multimedia keys: </strong><br> 15 hotkeys <br><br><strong> Interface: </strong><br> USB receiver <br><br><strong> Communication: </strong><br> wireless, 2.4 GHz band <br><br><strong> Power: </strong><br> Keyboard: 2x AAA <br> Mouse: 2x AAA', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Quality set keyboard and optical mouse from Gigabyte. Both components are color-matched to the sleek glossy black color. ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_LOCALIZATION => t('Czech', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ELEMENT_ARRANGEMENT => t('classic', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ENTER => t('one-slotted', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('718253');

        $productData->partno = 'B2L57C';
        $productData->ean = '8845781245937';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1238');
        $this->productDemoDataSetter->setSellingFrom($productData, '23.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setExpectedRestockingDate($productData, 'midnight -2 days');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HP);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HP Deskjet Ink Advantage 1515 (B2L57C)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p>Hewlett-Packard was founded in the difficult times of the Great Depression. The founders were a pair of friends whose name the company still proudly bears. They started their business in an unobtrusive garage near the city of Palo Alto. It is now a national monument. HP’s success lay not in copying existing products, but in the ability and courage to come up with something new.</p><p>The first commercial triumph was an oscillator that surpassed all competition in quality, yet sold at a quarter of the price. In 1968, HP released their first desktop computer - a desktop calculator. The company currently manufactures products primarily related to computer technology - computers and laptops, printers, scanners, digital cameras, servers, and last but not least, calculators.</p><p>Unless otherwise indicated in the product description, packaging does not contain a USB interface cable.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Hewlett-Packard was founded in the difficult times of the Great Depression. The founders were a pair of friends whose name the company still proudly bears. ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9511043');

        $productData->partno = '99HZS017';
        $productData->ean = '8845781245955';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '8421.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '10.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setExpectedRestockingDate($productData, 'midnight +2 weeks');
        $productData->isAllowedNegativeStock = false;
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HTC);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HTC Desire 816 White', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Photographer\'s dream. Main camera with 13-megapixel front camera and a 5 megapixel guarantee photos in high definition on each side. Thanks to the built-in tools for editing and sharing can capture moving images in HD and combine the results to show from multiple angles. Incredible design, giant 5,5palcový display with HD resolution, two front stereo speakers, customized channels with real-time information and a quad-core processor - all combine to form one of the best smartphones in the world.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Photographer\'s dream. Main camera with 13-megapixel front camera and a 5 megapixel guarantee photos in high definition on each side. Thanks to the built-in tools for editing and sharing can capture moving images in HD and combine the results to show from multiple angles.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '5.5',
                ParameterDataFixture::PARAM_DISPLAY_TYPE => t('Super LCD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_REAR_CAMERA => '13',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9772572');

        $productData->partno = 'JURA Impressa J9 TFT Carbon';
        $productData->ean = '8845781245933';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '49587.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '19.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_COFFEE, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_JURA);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('JURA Impressa J9 TFT Carbon', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>JURA IMPRESSA Z9 One Touch TFT Pianoblack</h2><p> Luxury automatic coffee machine Jura Impressa Z9 One Touch packed with Swiss precision and elegance, which sets new standards. This machine brings you jeich on several levels, such as coffee quality, easy to use and attractive design. The purpose is always the most advanced technology to achieve real, authentic results. The powerful device has intuitive controls and except large 3.5 "TFT color display. Together with rotary dial allows you to choose between 11 specialties and goes to prepare any coffee you can think of. With the coffee a la carte, allowing you to quickly change settings according to your needs, your options are almost limitless. </p><p> For an authentic experience and to ensure optimal conditions for coffee are two Thermoblocks. The first coffee and hot water, the second is intended to couple. With every cup of coffee is also possible to set the correct brewing temperature, amount of water and grind. Mill technology + Aroma is quiet and up to twice faster than previously used. Grains of coffee while grinding so much heat and so there is no negative influence of taste of coffee. </p><p> Foam crown in drinks Latte macchiato, cappuccino and other specialty are the world extremely popular. Automatic coffee machine in the model IMPRESSA Z9 One Touch is a distinctive design with a combination of pure luxury and sophistication. But technology also has a soft foam that each of trendy coffee specialties will adjust fluffy crown. S cappuccino outlets, which can be adjusted up to 153 mm, there is no problem to use a glass or a latte macchiato. Formed with Swiss precision and elegance with which you prepare the perfect espresso, cappuccino or caffe latte. </p><p> You will enjoy a very low power consumption. If the espresso is separated from the mains power switch, patented innovation JURY Zero Energy Switch (zero energy consumption) will remove any energy at all. Before turning off the espresso is automatically purged and cleansed, which provides him with long life. The unique geometry with finer teeth grinding and new technology supports the lower noise machine when grinding coffee. </p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Luxury automatic coffee machine Jura Impressa Z9 One Touch packed with Swiss precision and elegance, which sets new standards. This machine brings you jeich on several levels, such as coffee quality, easy to use and attractive design.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRESSURE => '15',
                ParameterDataFixture::PARAM_WATER_RESERVOIR_CAPACITY => '2',
                ParameterDataFixture::PARAM_MILK_RESERVOIR_CAPACITY => '600',
                ParameterDataFixture::PARAM_MAGAZINE_CAPACITY_FOR_BEANS => '400',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('2565636');

        $productData->partno = '0';
        $productData->ean = '8845781245919';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '98');
        $this->productDemoDataSetter->setSellingFrom($productData, '5.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Kabel HDMI A - HDMI A M/M 2m gold-plated connectors High Speed HD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('A cable HDMI - HDMI AM / M 2 m gold-plated connector High Speed HDMI Cable with Ethernet 1.4 support 1080p FULL HD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('A cable HDMI - HDMI AM / M 2 m gold-plated connector High Speed HDMI Cable with Ethernet 1.4 support 1080p FULL HD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9890478');

        $productData->partno = '9788025117125';
        $productData->ean = '8845781245941';
        $this->productDemoDataSetter->setOrderingPriority($productData, 3);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '37');
        $this->productDemoDataSetter->setSellingFrom($productData, '27.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PC, Category::class);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_BOOKS, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Book 55 best programs for burning CDs and DVDs', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p><strong>CD/DVD/Blu-ray/HD-DVD</strong>is an affordable program for burning CD/DVD/Blu-ray/HD-DVD media. Intuitive operation with its easy to handle even a novice in this field. Another big advantage is the use of technology burning "on the fly", which is spared not only your time but also the capacity of the disk, because the process does not create any storage (temporary) files on your hard disk.<br><br>Worth mentioning is also the fact that<strong> for its operation baking does not use any components of Windows</strong> or other manufacturers. Its functionality is not needed any external libraries or DLL. This makes the software provides high stability, even if your system is corrupted Windows. <strong>This gives you the ability to backup before reinstalling Broken System</strong>. The program is completely in the Czech language.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Intuitive operation with its easy to handle even a novice in this field. Another big advantage is the use of technology burning "on the fly", which is spared not only your time but also the capacity of the disk, because the process does not create any storage (temporary) files on your hard disk.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PAGES_COUNT => '55',
                ParameterDataFixture::PARAM_WEIGHT => '50',
                ParameterDataFixture::PARAM_COVER => t('hardcover', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9831504');

        $productData->partno = '9788072267361';
        $productData->ean = '8845781245942';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '37');
        $this->productDemoDataSetter->setSellingFrom($productData, '28.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Book scoring system and traffic regulations', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('New driving rules and tips just for you!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('New driving rules and tips just for you!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PAGES_COUNT => '50',
                ParameterDataFixture::PARAM_WEIGHT => '150',
                ParameterDataFixture::PARAM_COVER => t('paper', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9890274');

        $productData->partno = '9788025107805';
        $productData->ean = '8845781245943';
        $this->productDemoDataSetter->setOrderingPriority($productData, 2);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '44');
        $this->productDemoDataSetter->setSellingFrom($productData, '29.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Book Computer for Dummies Digital Photography II', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Discover the secret of people with us.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Discover the secret of people with us.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PAGES_COUNT => '250',
                ParameterDataFixture::PARAM_WEIGHT => '250',
                ParameterDataFixture::PARAM_COVER => t('paper', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9197872');

        $productData->partno = '9788000026336';
        $productData->ean = '8845781245944';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '56');
        $this->productDemoDataSetter->setSellingFrom($productData, '30.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Book of traditional Czech fairy tales', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Collection of classical Czech fairy tales.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Collection of classical Czech fairy tales.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PAGES_COUNT => '48',
                ParameterDataFixture::PARAM_WEIGHT => '50',
                ParameterDataFixture::PARAM_COVER => t('paper', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);

            $productData->shortDescriptionUsp1ByDomainId[$domain->getId()] = t('Czech Heritage Certified', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp2ByDomainId[$domain->getId()] = t('Elegant Hardcover Edition', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp3ByDomainId[$domain->getId()] = t('Magical Journeys Await Within', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp4ByDomainId[$domain->getId()] = t('Eco-Friendly Printing', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp5ByDomainId[$domain->getId()] = t('Unforgettable Tales', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9198277');

        $productData->partno = '9788025133484';
        $productData->ean = '8845781245940';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '28');
        $this->productDemoDataSetter->setSellingFrom($productData, '26.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Book of procedures for dealing with traffic accidents', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Have you ever experienced an accident and didn\'t know how to react? Or are you going to? This book is just for you!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Have you ever experienced an accident and didn\'t know how to react? Or are you going to? This book is just for you!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981018');

        $productData->partno = '8808992086758';
        $productData->ean = '8845781245951';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1644');
        $this->productDemoDataSetter->setSellingFrom($productData, '6.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 440);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG E410 Optimus L1 II White', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mobile phone 4.7" 720x1280, procesor 1,5GHz, internal memory 16GB, camera 8mpx, GPS, WiFi, Bluetooth, 3G, FM, microSD, micro USB, Android 4.0', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mobile phone 4.7" 720x1280, procesor 1,5GHz, internal memory 16GB, camera 8mpx, GPS, WiFi, Bluetooth, 3G, FM, microSD, micro USB, Android 4.0', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WEIGHT => '150',
                ParameterDataFixture::PARAM_DIMENSIONS => t('123.8x58.6 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MEMORY_CARD_SUPPORT => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RAM => '1024',
                ParameterDataFixture::PARAM_NUMBER_OF_COLORS => '16000000',
                ParameterDataFixture::PARAM_PROCESSOR_FREQUENCY_GHZ => '1.8',
                ParameterDataFixture::PARAM_NUMBER_OF_PROCESSOR_CORES => '2',
                ParameterDataFixture::PARAM_BLUETOOTH => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_NFC => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_GPS_MODULE => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9680315');

        $productData->partno = '980-000010';
        $productData->ean = '8845781245949';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '263.6');
        $this->productDemoDataSetter->setSellingFrom($productData, '4.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_TV, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LOGITECH);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Logitech S120 black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Logitech S-120 Speaker System</h2> Modern stereo speakers in a stylish black design, with an output of 2.3 W, suitable only for desktops and laptops, but also for CD or MP3 players, and other devices. They are connected via standard stereo jack 3,5 mm. The speakers have a frequency response of 50 Hz to 20 kHz. Easily accessible controls are located on the side of the right speaker with headphone outlet. <br><br><b> Specifications: </b><br><strong><br> Performance: <br></strong> 2.3 W (2 x 1.15 W RMS) <br><br><strong> Frequency response: <br></strong> 50 Hz to 20 kHz <br>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Modern stereo speakers in a stylish black design, with an output of 2.3 W, suitable only for desktops and laptops, but also for CD or MP3 players.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SYSTEM_TYPE => '2.0',
                ParameterDataFixture::PARAM_ACTIVE_PASSIVE => t('Active', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_OVERALL_PERFORMANCE => t('2W', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960072');

        $productData->partno = 'P58-00059';
        $productData->ean = '8845781245922';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '231.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '8.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_MICROSOFT);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Microsoft Basic Optical Mouse, black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Practical and stylish optical mouse ideal for everyday office use.With its ergonomic shape fits perfect and is suitable for left and for right-handers.Using an optical sensor with high sensitivity is move the cursor on the screen fast and smooth.Benefits are also programmable buttons to help with easy access to the programs and documents you use most often.The computer mouse simply connect using a cable with a USB connector and the support Plug and Play, no need to install drivers and you can immediately get to work. ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Practical and stylish optical mouse ideal for everyday office use.With its ergonomic shape fits perfect and is suitable for left and for right-handers.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_GAMING_MOUSE => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ERGONOMICS => t('Right-handed', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SUPPORTED_OS => t('Windows 2000/XP/Vista/7', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_NUMBER_OF_BUTTONS => '5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5961383');

        $productData->partno = '6932011296018';
        $productData->ean = '8845781245959';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '10');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 1);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION, FlagDataFixture::FLAG_PRODUCT_SALE]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Million-euro toilet paper', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Toilet paper with Euro pictures. Even you can feel rich now!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Toilet paper with Euro pictures. Even you can feel rich now!', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5961384');

        $productData->partno = '';
        $productData->ean = '8845781245916';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '0');
        $this->productDemoDataSetter->setSellingFrom($productData, '2.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('MIO Cyclo 100, bicycle computer, 1,8"', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Cyklocomputer – cyklonavigation with preset maps, color display 3", training programmes, WiFi', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Cyklocomputer – cyklonavigation with preset maps, color display 3", training programmes, WiFi', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8980681');

        $productData->partno = '1318206';
        $productData->ean = '8845781245935';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '67771.9');
        $this->productDemoDataSetter->setSellingFrom($productData, '21.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_ACTION]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OKI MC861cdxn+ (01318206)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Toner for MC861/ 851, 7000 pages', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Toner for MC861/ 851, 7000 pages', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('4800x1200', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DIMENSIONS => t('426x306x145 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('539888');

        $productData->partno = 'V4571510E000';
        $productData->ean = '8845781245915';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1268.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_OLYMPUS);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OLYMPUS ME-34 Compact directional microphone suitable for recording lectures', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Voice Reco.rder Olympus VN-733PC is profiled primarily intuitive operation and long battery life . Its user offers 4 gigabytes internal memory and a new slot for microSD cards. O capacity certainly will not be a shortage in power saving mode, LP handle record up to 1600 hours of recording', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Voice Reco.rder Olympus VN-733PC is profiled primarily intuitive operation and long battery lif.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5402881');

        $productData->partno = 'V108060WE000';
        $productData->ean = '8845781245910';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2783');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_OLYMPUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OLYMPUS VH-520', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera CMOS 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR, optical stabilizer, SD/SDHC/SDXC, face detection, USB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera CMOS 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR, optical stabilizer, SD/SDHC/SDXC, face detection, USB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '18',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '12800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '5',
                ParameterDataFixture::PARAM_WEIGHT => '580',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5965907');

        $productData->partno = 'DMC FT5EP-K';
        $productData->ean = '8845781245911';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '8385', VatDataFixture::VAT_LOW);
        $this->productDemoDataSetter->setSellingFrom($productData, '1.2.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('PANASONIC DMC FT5EP', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera - Waterproof, shockproof, freezeproof, 16.1 Mpx CCD, 4x zoom (29-108 mm), 2.7" LCD display, Li-Ion, HD video, SD/SDHC/SDXC, time lapse recording, stabilizer', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera - Waterproof, shockproof, freezeproof, 16.1 Mpx CCD, 4x zoom (29-108 mm), 2.7" LCD display, Li-Ion, HD video, SD/SDHC/SDXC, time lapse recording, stabilizer', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '12',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '12800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '4',
                ParameterDataFixture::PARAM_WEIGHT => '250',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5960585');

        $productData->partno = 'PC-AD23DGLASS';
        $productData->ean = '8845781245927';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '15.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '13.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('PRIMECOOLER PC-AD2 3D glasses', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Red and green paper glasses for watching ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Red and green paper glasses for watching ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9624190');

        $productData->partno = '8595159809694';
        $productData->ean = '8845781245957';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2');
        $this->productDemoDataSetter->setSellingFrom($productData, '12.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Reflective tape for safe movement on the road', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('This luminiscent tape might prevent you from dying.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('This luminiscent tape might prevent you from dying.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('4125523');

        $productData->partno = 'ROC-11-710';
        $productData->ean = '8845781245921';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1562');
        $this->productDemoDataSetter->setSellingFrom($productData, '7.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('ROCCAT Kone Pure Optical Gaming Mouse', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mouse game, 8200dpi laser sensor, 7 programmable buttons + 2D wheel 12000fps, 1ms response, EasyShift, USB, LED backlight, Turbo Core V2, Black ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mouse game, 8200dpi laser sensor, 7 programmable buttons + 2D wheel 12000fps, 1ms response, EasyShift, USB, LED backlight, Turbo Core V2, Black ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_GAMING_MOUSE => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ERGONOMICS => t('Right-handed', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SUPPORTED_OS => t('Windows 2000/XP/Vista/7', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_NUMBER_OF_BUTTONS => '5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981612');

        $productData->partno = 'SM-G355HZKNETL';
        $productData->ean = '8845781245953';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '4124');
        $this->productDemoDataSetter->setSellingFrom($productData, '8.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_TOYS]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung Galaxy Core 2 (SM-G355) - black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mobile phone 4.5 "800x480, processor, Quad-Core 1.2GHz, RAM 768 megabytes internal memory of 4GB, microSD up to 64GB, 5 megapixel camera, GPS, WiFi, Bluetooth 4.0, NFC, 3G, microUSB, Li-Ion 2000 mAh, Android 4.4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mobile phone 4.5 "800x480, processor, Quad-Core 1.2GHz, RAM 768 megabytes internal memory of 4GB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '4.5',
                ParameterDataFixture::PARAM_RESOLUTION => t('800 × 480 px', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '250',
                ParameterDataFixture::PARAM_DISPLAY_TYPE => t('TFT', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_REAR_CAMERA => '5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981055');

        $productData->partno = 'G3500ZWAETL';
        $productData->ean = '8845781245952';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3876');
        $this->productDemoDataSetter->setSellingFrom($productData, '7.2.2014');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung Galaxy Core Plus (SM-G350) - white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mobile phone 4.5 "800x480, processor, Quad-Core 1.2GHz, RAM 768 megabytes internal memory of 4GB, microSD up to 64GB, 5 megapixel camera, GPS, WiFi, Bluetooth 4.0, NFC, 3G, microUSB, Li-Ion 2000 mAh, Android 4.4 ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mobile phone 4.5 "800x480, processor, Quad-Core 1.2GHz, RAM 768 megabytes internal memory of 4GB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '4.5',
                ParameterDataFixture::PARAM_RESOLUTION => t('800 × 480 px', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DISPLAY_TYPE => t('TFT', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '275',
                ParameterDataFixture::PARAM_RESOLUTION_OF_REAR_CAMERA => '5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9773676');

        $productData->partno = 'UE75HU7500';
        $productData->ean = '8845781245932';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '140486.8');
        $this->productDemoDataSetter->setSellingFrom($productData, (new DatePoint())->modify('-1 day')->format('d.m.Y'));
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_TOYS]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung UE75HU7500 (UHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television SMART 3D LED, 189 cm diagonal, CMR 1000 4K Ultra HD 3840x2160, DVB-S2 / T2 / C, 4x HDMI, 3x USB, CI +, LAN, WiFi, DLNA, MHL, HbbTV, Tizen OS, energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television SMART 3D LED, 189 cm diagonal.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_ENERGY_EFFICIENCY_CLASS => t('A', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '275',
                ParameterDataFixture::PARAM_SCREEN_SIZE => '75',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9178302');

        $productData->productType = ProductTypeEnum::TYPE_INQUIRY;
        $productData->partno = '4002M4';
        $productData->ean = '8845781245931';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '577.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '17.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SENCOR);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Sencor SDB 4002M4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('DVB-T Receiver HD - MPEG4, MPEG2, USB recording, timeshift, EPG, HDMI 1.3, USB, SCART, coaxial output, power antenna 5V/50mA ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('DVB-T Receiver HD - MPEG4, MPEG2, USB recording, timeshift', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_TUNER => t('DVB-T', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RECORDING_ON => t('flash disk', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MULTIMEDIA => t('Video', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '250',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5963470');

        $productData->partno = '';
        $productData->ean = '8845781245950';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '14537');
        $this->productDemoDataSetter->setSellingFrom($productData, '5.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Sennheiser HD 700', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('HQ speakers from well known brand.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('HQ speakers from well known brand.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_EAR_COUPLING => t('Circumaural', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_CONSTRUCTION => t('Open', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_FOLD_UP => t('Other', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DETERMINATION => t('Home Listening', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9142035');

        $productData->partno = '561392';
        $productData->ean = '8845781245961';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '136.9');
        $this->productDemoDataSetter->setSellingFrom($productData, '16.2.2014');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW]);
        $productData->sellingDenied = true;

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Cap with solar-powered fan, white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Cap with air conditioning, convenient for hot days.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Cap with air conditioning, convenient for hot days.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5964356');

        $productData->partno = 'DSCRX100.CEE8';
        $productData->ean = '8845781245913';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '12989');
        $this->productDemoDataSetter->setSellingFrom($productData, '2.6.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SONY);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('SONY DSCRX100', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera CMOS Exmor R1 20.2 megapixel, 3.6x zoom (28-100 mm F1.8), Full HD video (1920 x 1080) 50p, 3 "LCD, Li-Ion, MS DUO + \u200b\u200bSD/SDHC/SDXC, Face Detection, Intelligent stabilizer ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera CMOS Exmor R1 20.2 megapixel, 3.6x zoom', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9882324P');

        $productData->partno = '1272-2537';
        $productData->ean = '8845781245954';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '4371.9');
        $this->productDemoDataSetter->setSellingFrom($productData, '9.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHONES, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SONY);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('SONY Xperia SP C5303', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Mobile phone 4.6 "1280x720, Qualcomm MSM8960Pro 1.7 GHz, 1GB RAM, 8GB 8MPx camera, GPS, WiFi, Bluetooth, FM, micro USB, Android 4.1', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Mobile phone 4.6 "1280x720, Qualcomm MSM8960Pro 1.7 GHz', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WEIGHT => '540',
                ParameterDataFixture::PARAM_PROCESSOR_FREQUENCY_GHZ => '2.4',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5961201');

        $productData->partno = '';
        $productData->ean = '8845781245960';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '15');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.2.2014');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_ACTION]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Fluorescent laces, green', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Fluorescent green laces. Visible at any condition.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Fluorescent green laces. Visible at any condition.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('4122531');

        $productData->partno = '53082';
        $productData->ean = '8845781245917';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1268.7');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 140);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_VERBATIM);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('VERBATIM 1TB external HDD 2,5" USB 3.0 GT SuperSpeed red', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p>This product is not an independently functional unit and may require professional installation.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('This product is not an independently functional unit and may require professional installation.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9771195');

        $productData->partno = '1005WH';
        $productData->ean = '8845781245948';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '189.3');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('YENKEE YSP 1005WH white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Speakers 2 x 3W RMS, 2.0 stereo, portable, volume control, frequency range of 150Hz-20kHz, sensitivity 80dB, 4Ohm impedance, power supply via USB, 3.5 mm audio jack, dimensions 85x85x107mm, weight 550 g', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Speakers 2 x 3W RMS, 2.0 stereo, portable, volume control, frequency range of 150Hz-20kHz, sensitivity 80dB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS36');

        $productData->partno = '32PFL4308I';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_SALE]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('36" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->namePrefix[$locale] = t('Default variant - prefix', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->nameSuffix[$locale] = t('Default variant - suffix', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '36',
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS100');

        $productData->partno = '32PFL4308J';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '10173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('100" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '100',
                ParameterDataFixture::PARAM_COLOR => t('white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('CRT', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5965879B');

        $productData->partno = '47LA790W';
        $productData->ean = '8845781245928';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '19843');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 80);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 47LA790W (FHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV Cinema 3D LED SMART diagonal 119 cm, 700 MCI, 1920x1080 Full HD, DVB-S / S2 / T / T2 / C, 3x HDMI, 3x USB, CI, SCART, MHL, LAN, HbbTV, WiFi, Miracast / WiDi, WebOS, Web browser, Dual Core, 2 pieces 3D glasses AG-F310, magical driver energ. Class A +', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV Cinema 3D LED SMART diagonal 119 cm, 700 MCI, 1920x1080 Full HD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '60',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9774523');

        $productData->partno = 'LT-823 C82B';
        $productData->ean = '8845781245929';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6490');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_ORAVA);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Orava LT-823 C82B', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television LED, diagonal 82 cm, 1366x768, DVB-T/C MPEG4 tuner, 2x HDMI, USB, SCART, VGA, headphone jack, USB/HDD recording, hotel mode, Energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television LED, diagonal 82 cm, 1366x768, DVB-T/C MPEG4 tuner', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700667');

        $productData->partno = '22MT44D';
        $productData->ean = '8845781245930';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3999');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 22MT44D 21,5"', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768, DVB-T/C, HDMI, SCART, D-Sub, USB, speakers, Energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '21',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $lg22mt44dSmallerProduct = $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700668');

        $productData->partno = '22MT44E';
        $productData->ean = '8845781245931';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3999');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 22MT44D 30"', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768, DVB-T/C, HDMI, SCART, D-Sub, USB, speakers, Energ. Class A', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '30',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $canonicalUrl = $this->friendlyUrlFacade->getAbsoluteUrlByRouteNameAndEntityId(
                $domain->getId(),
                FriendlyUrlRouteNameEnum::FRONT_PRODUCT_DETAIL,
                $lg22mt44dSmallerProduct->getId(),
            );
            // canonical URL has to be https even when the domain runs on http (e.g. locally)
            $productData->seo[$domain->getId()]->canonicalUrl = preg_replace('~^http://~', 'https://', $canonicalUrl);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981435');

        $productData->partno = 'LT27D590EW';
        $productData->ean = '8845781245932';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5199');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung T27D590EW', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Watch broadcast in stunning Full HD, while at the same stylish devices work. TD590 Monitor allows you to quickly and easily switch between TV and computer monitor or test your multitasking skills and watch TV while working on a split screen. In addition, it offers flexible connectivity options to your entertainment and multimedia can be enjoyed to the fullest. This monitor is perfect for studio flats, rooms in dormitories and small living rooms. Why should you buy two devices when one can do it more?', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Watch broadcast in stunning Full HD, while at the same stylish devices work.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981438');

        $productData->partno = 'LT27D590EX';
        $productData->ean = '8845781245933';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5399');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung T27D590EX', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9510540');

        $productData->partno = 'UMNP000883';
        $productData->ean = '8845781245934';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2390');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Xtreamer SW4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Xtreamer SW4 is all-encompassing amusement system, bringing fun to your TV. Games, movies and many more functions in HD quality', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Xtreamer SW4 is all-encompassing amusement system, bringing fun to your TV. Games, movies and many more functions', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5965879C');

        $productData->partno = '58LA790W';
        $productData->ean = '8845781245935';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '20159');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 80);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 58LA790W (FHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV SMART LED TV, 147 cm diagonal, 4K Ultra HD 3840x2160 4K upscaler, DVB-S2 / T2 / C, H.265, 3x HDMI, 3x USB, Scart, CI +, LAN, WiFi, Miracast, DLNA, MHL, HbbTV, Web browser, webOS 2.0, 2x10W speakers, magical MR15 driver, energ. Class A +', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV SMART LED TV, 147 cm diagonal, 4K Ultra HD 3840x2160 4K upscaler', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9774524');

        $productData->partno = 'LT-823 C82C';
        $productData->ean = '8845781245936';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '7290');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_ORAVA);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Orava LT-823 C82C', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television LED, diagonal 82 cm, 1366x768, DVB-T/C MPEG4 tuner, 2x HDMI, USB, SCART, VGA, headphone jack, USB/HDD recording, hotel mode, Energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television LED, diagonal 82 cm, 1366x768, DVB-T/C MPEG4 tuner, 2x HDMI', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700677');

        $productData->partno = '22MT44A';
        $productData->ean = '8845781245937';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '4899');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 22MT44D 51,5"', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '60',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '275',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700669');

        $productData->partno = '22MT44F';
        $productData->ean = '8845781245938';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5999');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_LG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('LG 22MT44D 60"', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '60',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_ANNUAL_ENERGY_CONSUMPTION => '250',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981437');

        $productData->partno = 'LT27D590EY';
        $productData->ean = '8845781245939';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6199');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung T27D590EY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('T27D590EZ');

        $productData->partno = 'LT27D590EZ';
        $productData->ean = '8845781245940';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6399');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung T27D590EZ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9510541');

        $productData->partno = 'UMNP000884';
        $productData->ean = '8845781245941';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2490');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Xtreamer SW5', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Xtreamer SW5 is all-encompassing amusement system, bringing fun to your TV. Games, movies and many more functions in HD quality', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Xtreamer SW5 is all-encompassing amusement system, bringing fun to your TV. Games, movies and many more functions', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS-M');

        $productData->partno = '32PFL4308';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Television Philips [M]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176544MF');

        $productData->partno = 'FLO242-PRI';
        $productData->ean = '8845781243206';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '8.3', VatDataFixture::VAT_LOW);
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_FOOD, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION, FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Prime flour 1 kg', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Prime flour for creating your own cake. Now with special discount.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Prime flour for creating your own cake. Now with special discount.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WEIGHT => '1000',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176544MG');

        $productData->partno = 'FLO242-PRJ';
        $productData->ean = '8845781243277';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '12.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 75);
        $this->productDemoDataSetter->setUnit($productData, UnitDataFixture::UNIT_CUBIC_METERS);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_FOOD, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Aquila Aquagym non-carbonated spring water', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Aquila Aquagym non-carbonated spring water, description.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176544MS');

        $productData->productType = ProductTypeEnum::TYPE_PRINTED_GIFT_VOUCHER;
        $productData->partno = 'TIC100';
        $productData->ean = '8845781243207';
        $this->productDemoDataSetter->setOrderingPriority($productData, 10);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '100');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100000);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_BOOKS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('100 Czech crowns ticket', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Coupon valued to 100 Czech crowns. You can cash it at any exchange office', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Coupon valued to 100 Czech crowns. You can cash it at any exchange office', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $productData->seo[$domain->getId()]->h1 = t('Ticket for 100 Czech crowns', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->seo[$domain->getId()]->title = t('Ticket for 100 CZK', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->seo[$domain->getId()]->metaDescription = t('Coupon valued to 100 Czech crowns.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $productData->shortDescriptionUsp1ByDomainId[$domain->getId()] = t('Compact Design, Big Value', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp2ByDomainId[$domain->getId()] = t('No Expiry', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp3ByDomainId[$domain->getId()] = t('Pocket-friendly', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp4ByDomainId[$domain->getId()] = t('Endless Shopping Possibilities', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptionUsp5ByDomainId[$domain->getId()] = t('No Obligations', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176544M3');

        $productData->partno = 'CAB-13';
        $productData->ean = '88457812432071';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '61.9', VatDataFixture::VAT_SECOND_LOW);
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100000);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('PremiumCord micro USB, A-B, 1m', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Well known USB cable with A and micro B connectors.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Well known USB cable with A and micro B connectors.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_WEIGHT => '50',
                ParameterDataFixture::PARAM_CONNECTORS => t('A and micro B', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176554');

        $productData->partno = '32PFL4360';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION, FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('36" Hyundai [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '36',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9176578');

        $productData->partno = 'T27D590EY';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setOrderingPriority($productData, 8);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $productData->isAllowedNegativeStock = false;
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('27" Hyundai [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700768');

        $productData->partno = 'T27D590EY';
        $productData->ean = '8845781245930';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3999');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('21,5" Hyundai 22MT44', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768, DVB-T/C, HDMI, SCART, D-Sub, USB, speakers, Energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '21',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('7700769');

        $productData->partno = '22MT44D';
        $productData->ean = '8845781245931';
        $this->productDemoDataSetter->setOrderingPriority($productData, 5);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3999');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('30" Hyundai 22MT44D', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768, DVB-T/C, HDMI, SCART, D-Sub, USB, speakers, Energ. Class A', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor LED 16: 9, 5M: 1, 250cd/m2, 9.5ms, 1366x768', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '30',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('SENCOR51');

        $productData->partno = '22HD44D';
        $productData->ean = '8845781245937';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '4899');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $productData->sellingDenied = true;
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SENCOR);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('51,5" Sencor [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '51.5',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('SENCOR60');

        $productData->partno = '22HD44D';
        $productData->ean = '8845781245938';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5999');
        $this->productDemoDataSetter->setSellingFrom($productData, '16.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SENCOR);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('60" Sencor [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '60',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981537');

        $productData->partno = 'T27D590EY';
        $productData->ean = '8845781245939';
        $this->productDemoDataSetter->setOrderingPriority($productData, 7);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6199');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('27" Hyundai T27D590EY', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8981538');

        $productData->partno = 'T27D590EZ';
        $productData->ean = '8845781245940';
        $this->productDemoDataSetter->setOrderingPriority($productData, 6);
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6399');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('27" Hyundai T27D590EZ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The TV monitor PLS LED, 1000:1, 5ms, 1920x1080, tuner DVB-T/C, PiP +, 2x HDMI, MHL, USB, CI, Scart, 2x 5W speakers, remote control ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1920×1080 (Full HD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('32PFL4400');

        $productData->partno = '32PFL4400';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '9.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Television Hyundai [M]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 32 inches 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 32 inches 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('SENCOR-M');

        $productData->partno = '22HD44D';
        $productData->ean = '8845781245938';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5999');
        $this->productDemoDataSetter->setSellingFrom($productData, '16.1.2000');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SENCOR);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Television Sencor [M]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Television monitor IPS, 16: 9, 5M: 1, 200cd/m2, 5ms GTG, FullHD 1920x1080, DVB-S2/T2/C, 2x HDMI, USB, SCART, 2 x 5W speakers, energ. Class A ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('532565');

        $productData->partno = '6758B001';
        $productData->ean = '8845781245914';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1110.54896');
        $this->productDemoDataSetter->setSellingFrom($productData, '11.2.2320');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_BOOKS, Category::class);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_NIKON);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nikon ND-22L', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Nikon EH-22L</h2>High quality, elegant, soft, and yet reliably protecting brand case for your Nikon digital camera CANON EOS 650D or 700D. Provides protection while traveling from dust, scratches and other negative influences. You also have the camera ready at hand. It fits into the unit with lens 18-55 mm.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('High quality, elegant, soft, and yet reliably protecting brand case for your Canon digital camera CANON EOS 650D or 700D.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5964035');

        $productData->partno = '8596B047';
        $productData->ean = '8845781245912';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '24990', VatDataFixture::VAT_ZERO);
        $this->productDemoDataSetter->setSellingFrom($productData, '25.1.2014');
        $this->productDemoDataSetter->setSellingTo($productData, '25.1.2015');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_BOOKS, Category::class);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_NIKON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nikon COS 700D', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Nikon EOS 700D + EF-S 18-55 mm + 75-300 mm DC III DC III Quality digital camera with CMOS sensor with a resolution of 18 megapixels, which is to take the top photo in a professional style. Innovative DIGIC 5 image processing delivers powerful in any situation. A high sensitivity range up to ISO 12800 lets you capture great images even in dim light, even without a flash. Automatic smart scene mode analyzes the scene and automatically selects the best settings for the camera. View images, focus, or even pictures can be taken using a 3 "touch screen TFT Clear View II with a whopping resolution of 1.04 million pixels and a vari-angle. With this camera out of you in a moment become a professional cameraman. It makes it possible to shoot stunning movies in Full HD 1080p. Hybrid AF technology enables continuous focus during movie shooting and using the built-in microphone ozvučíme your images are high quality stereo sound. Autofocus system comprising nine cross-type AF points to capture fast-moving objects without any blurring. Thanks to continuous shooting at up to 5 frames per second, you\'ll never miss a crucial moment for getting the best picture possible.The HDR Backlight Control mode, the camera takes three different exposures and combines them into one, in order to preserve details in shadows and areas with high brightness. In Night Scene mode, the camera takes the hand of multiple images at high shutter speeds and combining them together and thus prevents blurring. Captured images and videos simply adding it to an SD Memory Card, SDHC and SDXC, thanks to the integrated connector is miniHDMI you can conveniently viewed on your LCD or plasma TV. The camera can buy a wide range of lenses, flashes and accessories that are compatible with the EOS system.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Canon EOS 700D + EF-S 18-55 mm + 75-300 mm DC III DC III Quality digital camera with CMOS sensor with a resolution of 18 megapixels', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '14',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '6400',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '380',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5402880');

        $productData->partno = 'V108060WE000';
        $productData->ean = '8845781245910';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2783');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.8.1999');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_NIKON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nikon VH-520', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera Nikon VH-520 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR, optical stabilizer, SD/SDHC/SDXC, face detection, USB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera Nikon VH-520 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '12',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '6400',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '560',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('5965908');

        $productData->partno = 'DMC FT5EP-K';
        $productData->ean = '8845781245911';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2000', VatDataFixture::VAT_LOW);
        $this->productDemoDataSetter->setSellingFrom($productData, '3.2.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 500);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_NIKON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nikon DMC FT5EP', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera - Waterproof, shockproof, freezeproof, 16.1 Mpx CCD, 4x zoom (29-108 mm), 2.7" LCD display, Li-Ion, HD video, SD/SDHC/SDXC, time lapse recording, stabilizer', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera - Waterproof, shockproof, freezeproof, 16.1 Mpx CCD', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '12',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '12800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '250',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('EH-22M');

        $productData->partno = '6758B001';
        $productData->ean = '8845781245914';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1110.54896');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.8.1999');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon EH-22M', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon EH-22M</h2>High quality, elegant, soft, and yet reliably protecting brand case for your Canon digital camera CANON EOS 650D or 700D. Provides protection while traveling from dust, scratches and other negative influences. You also have the camera ready at hand. It fits into the unit with lens 18-55 mm.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('High quality, elegant, soft, and yet reliably protecting brand case for your Canon digital camera CANON EOS 650D or 700D.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('EOS-700E');

        $productData->partno = '8596B047';
        $productData->ean = '8845781245912';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '24990', VatDataFixture::VAT_ZERO);
        $this->productDemoDataSetter->setSellingFrom($productData, '3.2.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 100);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon EOS 700E', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Canon EOS 700D + EF-S 18-55 mm + 75-300 mm DC III DC III Quality digital camera with CMOS sensor with a resolution of 18 megapixels, which is to take the top photo in a professional style. Innovative DIGIC 5 image processing delivers powerful in any situation. A high sensitivity range up to ISO 12800 lets you capture great images even in dim light, even without a flash. Automatic smart scene mode analyzes the scene and automatically selects the best settings for the camera. View images, focus, or even pictures can be taken using a 3 "touch screen TFT Clear View II with a whopping resolution of 1.04 million pixels and a vari-angle. With this camera out of you in a moment become a professional cameraman. It makes it possible to shoot stunning movies in Full HD 1080p. Hybrid AF technology enables continuous focus during movie shooting and using the built-in microphone ozvučíme your images are high quality stereo sound. Autofocus system comprising nine cross-type AF points to capture fast-moving objects without any blurring. Thanks to continuous shooting at up to 5 frames per second, you\'ll never miss a crucial moment for getting the best picture possible.The HDR Backlight Control mode, the camera takes three different exposures and combines them into one, in order to preserve details in shadows and areas with high brightness. In Night Scene mode, the camera takes the hand of multiple images at high shutter speeds and combining them together and thus prevents blurring. Captured images and videos simply adding it to an SD Memory Card, SDHC and SDXC, thanks to the integrated connector is miniHDMI you can conveniently viewed on your LCD or plasma TV. The camera can buy a wide range of lenses, flashes and accessories that are compatible with the EOS system.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Quality digital camera with CMOS sensor with a resolution of 18 megapixels', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '9',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '1800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '580',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('15402889');

        $productData->partno = 'V108060WE000';
        $productData->ean = '8845781245910';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2783');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_DE]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_OLYMPUS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OLYMPUS VH-620', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera CMOS 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR, optical stabilizer, SD/SDHC/SDXC, face detection, USB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera CMOS 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '18',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '12800',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '5',
                ParameterDataFixture::PARAM_WEIGHT => '580',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('16402880');

        $productData->partno = 'V108060WE111';
        $productData->ean = '8845781245910';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2783');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.8.1999');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PHOTO, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_NIKON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nikon TS-800', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Digital Camera Nikon VH-520 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR, optical stabilizer, SD/SDHC/SDXC, face detection, USB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Digital Camera CMOS 16 megapixel, 24x zoom, 3.0 "LCD, Li-Ion, FullHD video, histogram, HDR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_CAMERA_TYPE => t('SLR', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION_OF_SENSOR => '12',
                ParameterDataFixture::PARAM_POWER_SUPPLY => t('battery', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_VIEWFINDER_TYPE => t('optical', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_SENSITIVITY_ISO => '6400',
                ParameterDataFixture::PARAM_DISPLAY_SIZE => '3',
                ParameterDataFixture::PARAM_WEIGHT => '580',
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('tk9710');

        $productData->partno = '8594049730544';
        $productData->ean = '8845781245912';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '449');
        $this->productDemoDataSetter->setSellingFrom($productData, '24.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 5050);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('TK-9710 Turbo brush Prominent VP 971', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<ul><li> Type nozzles: Universal </li><li> Diameter: 32 mm </li><li> Turbobrush Big </li></ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Type nozzles: Universal. Diameter: 32 mm. Turbobrush: Big.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ns9020');

        $productData->partno = '8594049730575';
        $productData->ean = '8845781245913';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '119');
        $this->productDemoDataSetter->setSellingFrom($productData, '22.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 5335);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('NS-9020 Limpio/Clipper/Nino replacement paper bags for VP902/3/9010', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Limpio VP 9020/21, Clipper VP and VP 913_ 903_, Nino VP 9010 Packaging: 5 pieces of bags + input and output filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Limpio VP 9020/21', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ns9030');

        $productData->partno = '8594049730568';
        $productData->ean = '8845781245914';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '119');
        $this->productDemoDataSetter->setSellingFrom($productData, '6.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 878);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('NS-9030 Clipper replacement paper bags for VP-903/913', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Clipper 9030/31/32/33 VP and VP 9130/31/32. Packaging: 5 pieces of bags + input and output filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Clipper 9030/31/32/33 VP and VP 9130/31/32', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ns9040');

        $productData->partno = '8594049730551';
        $productData->ean = '8845781245915';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '149');
        $this->productDemoDataSetter->setSellingFrom($productData, '4.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 9877);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('NS-9040 Jumbo replacement paper bags for VP-9040', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Jumbo VP 9,041th Package: 5 pieces of bags + input and output filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Jumbo VP 9', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ns9710');

        $productData->partno = '8594049730582';
        $productData->ean = '8845781245916';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '159');
        $this->productDemoDataSetter->setSellingFrom($productData, '31.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 65444);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('NS-9710 Prominent replacement paper bags for VP-9711/12/13', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Prominent VP 9711/12/13. Packaging: 5 pieces of bags + input and output filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT Prominent VP 9711/12/13', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290043');

        $productData->partno = '';
        $productData->ean = '8845781245917';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '32');
        $this->productDemoDataSetter->setSellingFrom($productData, '20.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 798);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Winch throttle silver VP-9711/12', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290047');

        $productData->partno = '';
        $productData->ean = '8845781245918';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '299');
        $this->productDemoDataSetter->setSellingFrom($productData, '13.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 54);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Telescopic pipe VP918x VP802x', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Tube type: Universal. Diameter: 32mm.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Tube type: Universal. Diameter: 32mm.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290050');

        $productData->partno = '8594049731732';
        $productData->ean = '8845781245919';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '269');
        $this->productDemoDataSetter->setSellingFrom($productData, '10.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HEPA filter VP-9711/12', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291501');

        $productData->partno = '';
        $productData->ean = '8845781246005';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '85');
        $this->productDemoDataSetter->setSellingFrom($productData, '23.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 48);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Reducing the diameter of 35 mm to 32 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('opv3260');

        $productData->partno = '8594049735587';
        $productData->ean = '8845781246006';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '3290');
        $this->productDemoDataSetter->setSellingFrom($productData, '10.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 48);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OPV-3260 Built-in retractable hood is 60 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('The telescopic hood is very elegant and practical variant of the classical extractor with minimum space requirements, making it suitable for small kitchens. Stainless steel front bar with rocker switch for easy operation. <h2> Reasons to opt just for telescopic cooker hood Concept OPV-3260: </h2> <ol> <li> Performance is the most important parameter hoods and should be at least equal to ten times the volume of the room. Telescopic cooker hood Brand Concept OPV-3260 will surprise you <strong> output of 198 m3 per hour </strong>. </li> <li> Model AL-3260 is equipped with two mA practical metal grease filters, whose maintenance is very easy and unlimited lifespan. If you can not pay out of steam, you can choose instead of exhaust classic <strong> recirculation system </strong> using two carbon filters, which can be bought (kat.číslo: 61990005). </li> </ol> <h2> Specifications: </h2> <ul> <li> Height: 175 mm </li> <li> Width: 600 mm </li> <li> Depth: 310-470 mm </li> <li> Accessories: backflow preventer </li> <li> Stainless steel front bar </li> <li> Ability to upper exhaust or recirculation </li> <li> Rocker Switch </li> <li> 2 power levels </li> <li> Max. Performance 198 m3 / h. </li> <li> Max.hlučnost the highest level of 66 db (A) </li> <li> The bulb 40 W </li> <li> 2x the grease filter </li> <li> diameter: 120 mm </li> </ul> <h2> Detailed description: </h2> <ul> <li> Optional Accessories: 2x carbon filter 61990005 </li> <li> 1 motor / fan </li> <li> Minimum distance from electric hob 650 mm </li> <li> Minimum distance from gas hob: 750 mm </li> <li> Dimensions for installation (HxWxD): 133 x 560 x 272 mm </li> <li> Net weight: 5.9 kg </li> <li> Voltage: 230 V ~ 50Hz </li> <li> Power: 150 W </li> <li> Cord Length: 2.2 m </li> </ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t(' The telescopic hood is very elegant and practical variant of the classical extractor with minimum space requirements', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('opp2060');

        $productData->partno = '8594049735594';
        $productData->ean = '8845781246007';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '2990');
        $this->productDemoDataSetter->setSellingFrom($productData, '19.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 48);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OPP-2060 Hood sub-mounting 60 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p> The minimum space requirements excels sub-mounting range hood OPP-2060th Suitable for very small kitchens. Metal buttons provide ease of use and precise adjustment of the corresponding stage performance. </p> <br /> <br /> <h2> Reasons to choose just the sub-mounting range hood Concept OPP-2060: </h2> <br /> <br /> <ol> <li> Performance is the most important parameter hoods and should be at least equal to ten times the volume of the room. The sub-mounting range hood brand Concept OPP-2060 will surprise performance <strong> 186 m3 per hour </strong>. </li><li> Very practical is the ability to select <strong> 4 Ways exhaust </strong>. </li></ol> Model OPP-2060 is equipped with a practical <strong> metal grease filter </strong>, its maintenance is very easy and unlimited lifespan. If you can not pay out of steam, you can choose instead of exhaust classic <strong> recirculation system </strong> using a carbon filter, which can be bought.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The minimum space requirements excels sub-mounting range hood OPP-2060th', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990002');

        $productData->partno = '8594049737383';
        $productData->ean = '8845781246008';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '5.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 489);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OPK44xx carbon filter / OPK-5690 / OPK5790 / OPO55xx', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('295 x 240 x 15 mm <br /> cartridge with active carbon', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('295 x 240 x 15 mm <br /> cartridge with active carbon', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('POScook_book_CZ');

        $productData->partno = 'POScook_book_CZ';
        $productData->ean = '8845781246009';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '27.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 48);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('POS cookbook_steam oven GB', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2> Cookbook </h2> <br /> <br /> <p> What can be cooked in a steam oven? <br /> Using a steamer Concept is surprisingly versatile. It can be used to prepare appetizers, soups, meat, fish, vegetables, vegetarian dishes, dumplings, rice, fruit and desserts. <br /> 75 pages of cookbooks Concept - cook healthy steamed - contains recipes with practical procedures. Each recipe includes: </p> <br /> <br /> <p> The list of ingredients </p> <br /> <p> Method </p> <br /> <p> How many people </p > <br /> <p> Preparation time </p> <br /> <p> The degree of difficulty </p> <br /> <p> + time + temperature </p> <br /> <br /> From under the lids give you some tips - Asparagus with tuna sauce, salmon in vermouth sauce, soup minestrone, chicken mint surprise Cabbage leaves stuffed with minced meat, grilled chop with vegetables, potatoes baked with blue cheese, pear with chocolate sauce, roasted mandelimi and ice cream, etc.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Using a steamer Concept is surprisingly versatile. It can be used to prepare appetizers, soups, meat, fish, vegetables, vegetarian dishes, dumplings, rice, fruit and desserts.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990003');

        $productData->partno = '8594049737390';
        $productData->ean = '8845781246010';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '28.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 4894);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OPK5660 carbon filter / OPK5760 / OPK6690', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('240 x 205 x 15 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('240 x 205 x 15 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990004');

        $productData->partno = '8594049737437';
        $productData->ean = '8845781246011';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '349');
        $this->productDemoDataSetter->setSellingFrom($productData, '29.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 878);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Filter carbon OPK4290', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('310 x 285 x 15 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('310 x 285 x 15 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990006');

        $productData->partno = '8594049737444';
        $productData->ean = '8845781246012';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '599');
        $this->productDemoDataSetter->setSellingFrom($productData, '30.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 9877);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Metal grease filter OPK-5660 / OPK-5760 / OPK-6690', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('220 x 250 x 9 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('220 x 250 x 9 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990007');

        $productData->partno = '8594049737451';
        $productData->ean = '8845781246013';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '399');
        $this->productDemoDataSetter->setSellingFrom($productData, '26.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 65444);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Metal grease filter OPK-4290', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('320 x 300 x 10 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('320 x 300 x 10 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990008');

        $productData->partno = '8594049737468';
        $productData->ean = '8845781246014';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '6.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 798);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Metal grease filter OPV-3260', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('495 x 200 x 8 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('495 x 200 x 8 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990013');

        $productData->partno = '';
        $productData->ean = '8845781246015';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '382');
        $this->productDemoDataSetter->setSellingFrom($productData, '4.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 54);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Reduction Avg. OPK OPO 150/120 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('sdv3460');

        $productData->partno = '8594049735754';
        $productData->ean = '8845781246016';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '6990');
        $this->productDemoDataSetter->setSellingFrom($productData, '8.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('SDV 3460-built ceramic plate 60 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p> It is safe for you to your loved ones as important as us? In that case, you will appreciate with hob SDV-3460 feature residual heat indicators - H that you and your loved ones will protect against nasty burns. The residual heat indicator signals a residual temperature of the cooking zone even after power off. </p><br /> <h2> Reasons to opt just for built-in ceramic plate Concept SDV-3460: </h2><br /> <ol> <li> The built-in ceramic hob SDV-3460 you will be astonished <strong> handy touch controls </strong>. </li><li> Special radiators cooking zones <strong> HI-LIGHT </strong> are able to warm up to a maximum of a few seconds. </li><li> <strong> The residual heat indicator H </strong> - protects you against nasty burns. Indicates residual temperature of the cooking zone even after power off. </li><li> If you want to directly select the time that you want to cook, be sure to take the opportunity of the <strong> off-delay </strong>. </li></ol><br /> <h2> Specifications: </h2><br /> <ul> <li> Height: 60 mm </li> <li> Width: 590 mm </li><li> Depth: 520 mm </li><li> Glass ceramics </li><li> Accessories cleaning scraper </li><li> Touch control </li><li> The residual heat indicator - H </li><li> Without frame, angled edges Grounded </li><li> 4 cooking zones </li><li> Auto-off function - EXTRA SECURE </li><li> The off-delay </li><li> Beep </li><li> Control Panel front center </li><li> Child lock </li><li> The ON state </li></ul><br /> <h2> Details: </h2><br /> <ul> <li> Dimensions for installation (HxWxD): 50 x 560 x 490 mm </li><li> Main switch </li><li> <strong> Left Front plate: </strong> </li><li> The diameter of the front left plates: 165x265 mm </li><li> Input left front plate: 1100/2000 W </li><li> <strong> Rear Left plate: </strong> Circular HI-LIGHT </li><li> The diameter of the rear left of the plate 165 mm </li><li> Input left rear plate: 1200 W </li><li> <strong> The right rear plate: </strong> Circular HI-LIGHT </li><li> The diameter of the rear right plate: 200mm </li><li> wattage right rear plate: 1800 W </li><li> <strong> The front right plate: </strong> Circular HI-lihgt </li><li> The diameter of the front right plate: 165 mm </li><li> Input right front plate: 1200 W </li><li> Max.příkon-el .: 5700-6800 W </li><li> Weight: 10 kg </li><li> Voltage: 220-240 / 400 V 2N ~ 50/60 Hz </li> </ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('62790165');

        $productData->partno = '';
        $productData->ean = '8845781246017';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '199');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 8878);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Side mount plates - few ETV-2860', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('62790168');

        $productData->partno = '';
        $productData->ean = '8845781246018';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '299');
        $this->productDemoDataSetter->setSellingFrom($productData, '2.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 54);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Deep baking sheet ETV-2560/2860/2960 / 3160bc', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('440 x 345 x 40 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('440 x 345 x 40 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('62790149');

        $productData->partno = '';
        $productData->ean = '8845781246019';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '49');
        $this->productDemoDataSetter->setSellingFrom($productData, '21.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 648);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Slicer Pizza ETV-2860', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290821');

        $productData->partno = '8594049736577';
        $productData->ean = '8845781246020';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '199');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 8744);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HEPA filter SF-9161 / SF-8210', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290820');

        $productData->partno = '';
        $productData->ean = '8845781246021';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '29');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 648);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Filter input VP-9161 / SF-9162 / SF-8210', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291504');

        $productData->partno = '';
        $productData->ean = '8845781246022';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '299');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.2.2013');
        $this->productDemoDataSetter->setStocksQuantity($productData, 86);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Floor nozzle metal yellow VP-9141ye', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('sdv3360');

        $productData->partno = '8594049736201';
        $productData->ean = '8845781246023';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '5990');
        $this->productDemoDataSetter->setSellingFrom($productData, '13.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('SDV 3360-built ceramic plate 60 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p> Enjoy quick cooking with special cooking HI-LIGHT zones which warms almost immediately. </p> Reasons to opt just for built-in ceramic plate Concept SDV-3360:<br /> <ol> <li> The built-in ceramic hob SDV-3360 you will be astonished <strong> handy touch controls </strong>. </li><li> Special radiators cooking zones <strong> HI-LIGHT </strong> are able to warm up to a maximum of a few seconds. </li><li> <strong> The residual heat indicator H </strong> - will protect you against nasty burns. Indicates residual temperature of the cooking zone even after power off. </li><li> If you want to directly select the time that you want to cook, be sure to take the opportunity of the <strong> off-delay </strong>. </li></ol><br /> <h2> Specifications: </h2><br /> <ul> <li> Height: 50mm </li><li> Width: 590 mm </li><li> Depth: 520 mm </li><li> Glass ceramics </li><li> Accessories cleaning scraper </li><li> Touch control </li><li> The residual heat indicator - H </li><li> Without frame, orthogonal edges Grounded </li><li> 4 cooking zones </li><li> Auto-off function - EXTRA SECURE </li><li> The off-delay </li><li> Beep </li><li> Control Panel front center </li><li> Child lock </li><li> The ON state </li></ul><br /> <h2> Details: </h2><br /> <ul> <li> Dimensions for installation (HxWxD): 46 x 560 x 490 mm </li><li> Main switch </li><li> <strong> Left Front plate: </strong> Circular HI-LIGHT </li><li> The diameter of the front left plates: 200 mm </li><li> Input left front plate: 1800 W </li><li> <strong> Rear left hotplate: </strong> Circular HI-LIGHT </li><li> The diameter of the rear left of the plate 165 mm </li><li> Input left rear plate: 1200 W </li><li> <strong> The right rear plate: </strong> Circular HI-LIGHT </li><li> The diameter of the rear right plate: 200mm </li><li> Input right rear plates : 1800 W </li><li> <strong> The front right plate: </strong> Circular HI-lihgt </li><li> The diameter of the front right plate 165 mm </li><li> Input right front plate: 1200 W </li><li> Max.příkon-el .: 5500-6600 W </li><li> Weight: 9 kg </li><li> Voltage: 220-240 / 400 V 2N ~ 50/60 Hz </li> </ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Enjoy quick cooking with special cooking HI-LIGHT zones', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('opp1060');

        $productData->partno = '8594049736270';
        $productData->ean = '8845781246024';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1290');
        $this->productDemoDataSetter->setSellingFrom($productData, '12.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 878);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OPP-1060 Hood sub-mounting 60 cm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2> Specifications: </h2> <ul> <li> Height: 140 mm </li> <li> Width: 600 mm </li> <li> Depth: 470 mm </li> <li> Accessories: backflow preventer </li> <li> White execution </li> <li> Top towing - the possibility of recirculation </li> <li> Controls - slider slider </li> <li> 3 levels of performance </li> <li> Max. Performance: 185 m3 / h. </li> <li> Max.hlučnost the highest level of 66 db (A) </li> <li> The bulb 40 W </li> <li> Textile grease filter </li> <li> diameter: 120 mm </li> </ul> <h2> Detailed description: </h2> <ul> <li> Optional Accessories: 1x textile filter 61990026, 1x carbon filter 61990028 </li> <li> 1 motor / fan </li> <li> Minimum distance from electric hob 650 mm </li> <li> Minimum distance from gas hob: 750 mm </li> <li> Net weight: 4 , 5 kg </li> <li> Voltage: 230 V ~ 50Hz </li> <li> Power: 150 W </li> <li> Cord Length: 1.5 m </li> </ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('42390452');

        $productData->partno = '8594049736386';
        $productData->ean = '8845781246025';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '179');
        $this->productDemoDataSetter->setSellingFrom($productData, '7.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 787);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Coarse grater blade RM-3240/3250', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('42390453');

        $productData->partno = '8594049736362';
        $productData->ean = '8845781246026';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '259');
        $this->productDemoDataSetter->setSellingFrom($productData, '8.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 77);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Knife potato RM-3240/3250', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990047');

        $productData->partno = '8594049737581';
        $productData->ean = '8845781246027';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '369');
        $this->productDemoDataSetter->setSellingFrom($productData, '7.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 7);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('The filter carbon OPK-4360/4390', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('255 x 255 x 15', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291567');

        $productData->partno = '';
        $productData->ean = '8845781246028';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '289');
        $this->productDemoDataSetter->setSellingFrom($productData, '18.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 9);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Hose VP-9310', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291569');

        $productData->partno = '';
        $productData->ean = '8845781246029';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '299');
        $this->productDemoDataSetter->setSellingFrom($productData, '17.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Floor nozzle metal VP-9310', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('42390545');

        $productData->partno = '';
        $productData->ean = '8845781246030';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '149');
        $this->productDemoDataSetter->setSellingFrom($productData, '5.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 54);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Extension rod plastic TM-4610', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('zn8009');

        $productData->partno = '8594049735839';
        $productData->ean = '8845781246031';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '999');
        $this->productDemoDataSetter->setSellingFrom($productData, '16.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 12);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('ZN-8009 steam iron Ferrato stainless steel 2200 Watt Blue', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Steam iron Concept ZN8009 wattage 2200 Watt security system AUTO - SHUT OFF lets much easier and more convenient ironing. </h2> Its other advantage is easy operation and many other practical functions and features, such as 3 m long supply cable through which you will not have to move ironing. Specifications: <ul> <li> Stainless steel soleplate </li><li> Even steam dosage: 20 g / min </li><li> Auto-off function AUTO SHUT-OFF Audible : turn off after 30 seconds in horizontal position and after 8 minutes in the vertical position irons </li><li> The water tank: 300 ml </li><li> Airbrush </li><li> The anti-drip ANTI-DRIP </li><li> Self-cleaning function Self Clean </li><li> The descaling function ANTI-CALC </li><li> Vertical steam </li><li> Notification light </li><li> Thermostat </li><li> 3 m power cable (with swivel 360 °) </li><li> Color: blue + silver </li><li> Power consumption: 2200 W </li><li> Voltage: 230 V </li> </ul> <br/>Accessories: container to refill their water', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990022');

        $productData->partno = '8594049737499';
        $productData->ean = '8845781246032';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '399');
        $this->productDemoDataSetter->setSellingFrom($productData, '2.6.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 351);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('The filter carbon OPP-2060', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('480 x 310 x 10 mm <br /> <br /> The filter is a need to adjust the scissors to cover the entire surface of the grease filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('480 x 310 x 10 mm. The filter is a need to adjust the scissors to cover the entire surface of the grease filter.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ts9080');

        $productData->partno = '';
        $productData->ean = '8845781246033';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '89');
        $this->productDemoDataSetter->setSellingFrom($productData, '9.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 654);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('TS-9080 replacement bag for textile VP-9080', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Replacement textile bag for vacuum cleaners CONCEPT Sprinter - VP9070. Package: 1 pc', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Replacement textile bag for vacuum cleaners CONCEPT Sprinter - VP9070. Package: 1 pc', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990028');

        $productData->partno = '8594049737529';
        $productData->ean = '8845781246034';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '399');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 83);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('The filter carbon OPP-1060', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('310 x 480 x 10', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('310 x 480 x 10', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('SprejNerez');

        $productData->partno = '4039286802721';
        $productData->ean = '8845781246035';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Cleaner 3in1 stainless steel appliances (4039286078461)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Perfectly cleans, treats and protects stainless steel surfaces in one step.<ul> <li> <strong> remove </strong> without smudges dust, dirt, fingerprints and grease </li><li> long-lasting protective film <strong> repellent </strong> water and prevents new settling of dirt </li><li> <strong> acts </strong> antistatically </li></ul>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('SprejSklo');

        $productData->partno = '4019786908147';
        $productData->ean = '8845781246036';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '499');
        $this->productDemoDataSetter->setSellingFrom($productData, '3.2.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 8);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Glass cleaner and a glass-ceramic plates (4019786908123)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p> A perfectly clean glass ceramic cooktop without leaving stains and does not endanger the environment. </p><br /> <ul> <li> <strong> remove </strong> leftover food, grease, nicotine coating and many other impurities </li><li> <strong> does not harm </strong> rubber and plastics </li><li> <strong> does not </strong> AOX - Adsorbable organic halogens </li><li> biologically <strong> degradable </strong> by OECD </li></ul><br />', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('61990030');

        $productData->partno = '8594049737543';
        $productData->ean = '8845781246037';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '369');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 9);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('The filter carbon OPK-7790', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('295 x 245 x 15 mm <br /> cartridge with active carbon', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290823');

        $productData->partno = '8594049736584';
        $productData->ean = '8845781246038';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '199');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 879);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HEPA filter VP-9241', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291542');

        $productData->partno = '';
        $productData->ean = '8845781246039';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '89');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 98);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Crevice nozzle VP-4290', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44291543');

        $productData->partno = '';
        $productData->ean = '8845781246040';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '138');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 654);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Nozzle with brush VP-4290', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290845');

        $productData->partno = '';
        $productData->ean = '8845781246041';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '289');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 3524);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Hose VP-9241', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290872');

        $productData->partno = '';
        $productData->ean = '8845781246042';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '299');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 78);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Telescopic metal pipes VP-9161', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ts9170');

        $productData->partno = '';
        $productData->ean = '8845781246043';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '169');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 789);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('TS-9170 replacement bag for textile VP-9171', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290851');

        $productData->partno = '8594049736591';
        $productData->ean = '8845781246044';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '199');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 564);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HEPA filter CN-9240 (VP-9241)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('ns9310');

        $productData->partno = '8594049736645';
        $productData->ean = '8845781246045';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '119');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 456);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('NS-9310 Infant replacement bags of paper for the VP-9310', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT INFANT VP 9310th Package: 5 pieces of bags + 2.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Spare paper bags for vacuum cleaners CONCEPT INFANT VP 9310th Package: 5 pieces of bags + 2.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('sms9170');

        $productData->partno = '8594049736638';
        $productData->ean = '8845781246046';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '149');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 456);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_GARDEN_TOOLS, CategoryDataFixture::CATEGORY_PC]);

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('SMS-9170 SMS IQ SPACE spare bags', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('fits into VP812x VP9520', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('fits into VP812x VP9520', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
        }

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290852');

        $productData->partno = '8594049736639';
        $productData->ean = '8845781246047';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '19990');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2001');
        $this->productDemoDataSetter->setStocksQuantity($productData, 457);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon PIXMA iP7250', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Powerful color inkjet printer A4 size, quality photo printing, high resolution up to 9600 x 2400dpi, the rate of up to 15 st. / Min in monochrome and up to 10 st. / Min in color, duplex printing, tray for up to 125 sheets, USB 2.0, WiFi 802.11b / g / n, possibility of printing discs. Canon PIXMA iP7250 is a compact portable printer for home or office thous. This is a quality color inkjet printer up to A4 with gentle tiskem.Má stylish and compact design with a hinged upper portion serving as a feeder print media. It is intended primarily for use as a small family or a printer portable printer - especially for printing photographs. It allows users to print documents and fotografií.Je equipped with precision 1 picolitre FINE for printing with tiny particles. It allows you to achieve resolutions up to 9600 x 2400dpi. The printer has five individual ink tanks with the ChromaLife100 + .Tiskárna can print borderless photos. Maximum print speed is 15 pages per minute in black and white or 10 in color. E.g. print borderless 10 x 15 cm photo takes about 21 seconds. The printer also offers direct disc printing and automatic two-sided tisk.Připojení to the computer is done via the USB 2.0 port or through a wireless interface, WiFi 802.11b / g / n. The printer has the dimensions 451 x 368 x 128 mm and weighs 6.6 kg. The included software for easy photo printing My Image Garden.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Powerful color inkjet printer A4 size, quality photo printing', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '1',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('44290853');

        $productData->partno = '8594049736639';
        $productData->ean = '8845781246047';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '19990');
        $this->productDemoDataSetter->setSellingFrom($productData, '14.1.2001');
        $this->productDemoDataSetter->setStocksQuantity($productData, 457);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon PIXMA iP7350', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Powerful color inkjet printer A4 size, quality photo printing, high resolution up to 9600 x 2400dpi, the rate of up to 15 st. / Min in monochrome and up to 10 st. / Min in color, duplex printing, tray for up to 125 sheets, USB 2.0, WiFi 802.11b / g / n, possibility of printing discs. Canon PIXMA iP7250 is a compact portable printer for home or office thous. This is a quality color inkjet printer up to A4 with gentle tiskem.Má stylish and compact design with a hinged upper portion serving as a feeder print media. It is intended primarily for use as a small family or a printer portable printer - especially for printing photographs. It allows users to print documents and fotografií.Je equipped with precision 1 picolitre FINE for printing with tiny particles. It allows you to achieve resolutions up to 9600 x 2400dpi. The printer has five individual ink tanks with the ChromaLife100 +. Printer can print borderless photos. Maximum print speed is 15 pages per minute in black and white or 10 in color. E.g. print borderless 10 x 15 cm photo takes about 21 seconds. The printer also offers direct disc printing and automatic two-sided tisk.Připojení to the computer is done via the USB 2.0 port or through a wireless interface, WiFi 802.11b / g / n. The printer has the dimensions 451 x 368 x 128 mm and weighs 6.6 kg. The included software for easy photo printing My Image Garden.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Powerful color inkjet printer A4 size, quality photo printing', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9184536');

        $productData->partno = '8331B006';
        $productData->ean = '8845781245938';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1314.1');
        $this->productDemoDataSetter->setSellingFrom($productData, (new DatePoint())->modify('-1 day')->format('d.m.Y'));
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_TOYS]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_NEW, FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon MG3650', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon PIXMA MG3350 black</h2><p>Features of modern and elegantly prepared MFPs<strong> s new wireless capabilities</strong>. Function <strong>automatic two-sided printing</strong> printing on both sides, which saves paper while producing professional looking documents. The printer uses<strong> ChromaLife100 ink system </strong>with four colors of ink hidden <strong>two print cartridges</strong>That provide easy user service and stable print quality throughout the life. You reach for XL FINE cartridges provide printing multiple pages significantly between individual ink replacement. This is ideal if you often print.<br><br>Do smart device application download <strong>Canon PIXMA Printing Solutions</strong> a straight print or scan. In addition, you can check the printer status and ink levels. They also supported services <strong>Apple AirPrint</strong> and access to the Internet and <strong>Google Cloud Print</strong>. Software <strong>My Image Garden</strong> has a solution for organizing and printing photos, scanning, and access to online services. Due to advanced features such as face detection, you will always find exactly what you\'re looking for.<br><strong>Additional information:</strong><br><strong>Print:</strong><br>Technology: 4-ink (in 2 packs) ChromaLife100 system, the head of FINE (2 pl)<br>Borderless printing: A4, Letter, 20 x 25 cm, 13 x 18 cm, 10 x 15 cm<br>Automatic two-sided printing: A4, A5, B5, Letter<br>Printing from Application PIXMA Printing Solutions, Google Cloud Print, Apple AirPrint</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('The printer uses ChromaLife100 ink system with four colors of ink hidden two print cartridges', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('9184440');

        $productData->partno = '8328B006';
        $productData->ean = '8845781245936';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '818');
        $this->productDemoDataSetter->setSellingFrom($productData, '22.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 459);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_TOYS]);
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID] = [];
        $productData->categoriesByDomainId[Domain::SECOND_DOMAIN_ID][] = $this->persistentReferenceFacade->getReference(CategoryDataFixture::CATEGORY_PHOTO, Category::class);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_CANON);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Canon PIXMA MG2650', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<h2>Canon PIXMA MG2450</h2><p>Stylish and affordable, accessible multifunction devices for the home. Easy <strong> printing, scanning and copying </strong> in one device will take much less space and you\'ll save money than buying individual components. The printing machine uses an innovative print <strong> FINE technology </strong> Which guarantee excellent print quality. The printer has a system of four ink colors hidden in two ink cartridges, which provide easy user service and stable print quality throughout the life. <strong> You can reach the XL cartridges </strong> FINE, which provide significantly greater number of print pages between ink replacement. This is ideal if you are printing large volumes.<br><br>Software <strong> My Image Garden </strong> will reveal the full range of functions PIXMA printers. It offers solutions for the layout and printing photos, scanning, and access to online services. Due to advanced features such as face detection, it will scan all the pictures on your computer (even those long forgotten), and compile them into great designs to print. Service <strong> CREATIVE PARK PREMIUM</strong> you can download and print photos, images and artwork from internationally recognized photographers and artists. Create greeting cards, calendars or stunning 3D paper products, such as the space shuttle Endeavour.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Easy printing, scanning and copying in one device will take much less space and you\'ll save money than buying individual components.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A4', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('718254');

        $productData->partno = 'B2L57C';
        $productData->ean = '8845781245937';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '1238');
        $this->productDemoDataSetter->setSellingFrom($productData, '23.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 460);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HP);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('HP Deskjet Ink Advantage 1615 (B2L57C)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('<p>Hewlett-Packard was founded in the difficult times of the Great Depression. The founders were a pair of friends whose name the company still proudly bears. They started their business in an unobtrusive garage near the city of Palo Alto. It is now a national monument. HP’s success lay not in copying existing products, but in the ability and courage to come up with something new.</p><p>The first commercial triumph was an oscillator that surpassed all competition in quality, yet sold at a quarter of the price. In 1968, HP released their first desktop computer - a desktop calculator. The company currently manufactures products primarily related to computer technology - computers and laptops, printers, scanners, digital cameras, servers, and last but not least, calculators.</p><p>Unless otherwise indicated in the product description, packaging does not contain a USB interface cable.</p>', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Hewlett-Packard was founded in the difficult times of the Great Depression.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_DIMENSIONS => t('449x304x152 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '2',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('8980686');

        $productData->partno = '1318206';
        $productData->ean = '8845781245935';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '67771.9');
        $this->productDemoDataSetter->setSellingFrom($productData, '21.1.2014');
        $this->productDemoDataSetter->setStocksQuantity($productData, 200);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PRINTERS, CategoryDataFixture::CATEGORY_PC]);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('OKI MC861cdxm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Toner for MC861/ 851, 7000 pages', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('Toner for MC861/ 851, 7000 pages', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_PRINT_TECHNOLOGY => t('inkjet', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_MAXIMUM_SIZE => t('A3', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_LCD => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_PRINT_RESOLUTION => t('2400x600', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR_PRINTING => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WIFI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_DIMENSIONS => t('426x306x145 mm', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WEIGHT => '3500',
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS24');

        $productData->partno = '32PFL4308J';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '30173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('24" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '24',
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS65');

        $productData->partno = '32PFL4308J';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '30173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('65" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '65',
                ParameterDataFixture::PARAM_COLOR => t('white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('CRT', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS54');

        $productData->partno = '32PFL4308J';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '40173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('54" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV LED, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '54',
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PHILIPS48');

        $productData->partno = '32PFL4308J';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '30173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_PHILIPS);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('48" Philips [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV CRT, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '48',
                ParameterDataFixture::PARAM_COLOR => t('white', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_TECHNOLOGY => t('CRT', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('No', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('HYUNDAI36PLASMA');

        $productData->partno = '32PFL4360';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 10);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION, FlagDataFixture::FLAG_PRODUCT_MADEIN_CZ]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('36" Hyundai PLASMA [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV PLASMA, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV PLASMA, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '36',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('PLASMA', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '4',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('HYUNDAI27PLASMA');

        $productData->partno = 'T27D590EY';
        $productData->ean = '8845781243205';
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '9173.5');
        $this->productDemoDataSetter->setSellingFrom($productData, '15.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 0);
        $this->productDemoDataSetter->setExpectedRestockingDate($productData, 'midnight +2 weeks');
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_PC]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_HYUNDAI);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('27" Hyundai PLASMA [V]', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('TV PLASMA, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->shortDescriptions[$domain->getId()] = t('TV PLASMA, 100Hz, diagonal 80cm 100Hz, Full HD 1920 x 1080, DVB-T / C, 2x HDMI, USB, CI +, VGA, SCART, speakers 16W, energy. Class A + ', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());

            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '27',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('PLASMA', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('1366×768 (HD Ready)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('red', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '3',
            ]);
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $productData = $this->productDemoDataFactory->createDefaultData('PROMO3PLUS1');

        $productData->partno = 'PROMO-3PLUS1-TV';
        $productData->ean = '9991234567895';
        $productData->weight = 12000;
        $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, '25990');
        $this->productDemoDataSetter->setSellingFrom($productData, '1.2.2015');
        $this->productDemoDataSetter->setStocksQuantity($productData, 25);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_TV, CategoryDataFixture::CATEGORY_ELECTRONICS]);
        $this->productDemoDataSetter->setFlags($productData, [FlagDataFixture::FLAG_PRODUCT_ACTION]);
        $this->productDemoDataSetter->setBrand($productData, BrandDataFixture::BRAND_SAMSUNG);

        $parameterValues = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = t('Samsung Smart TV 3+1 Promo Pack', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->shortDescriptions[$domain->getId()] = t('Bundle promotion – buy three and get one Samsung Smart TV for free.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $productData->descriptions[$domain->getId()] = t('Limited-time Samsung Smart TV promotion. Purchase three televisions and receive the fourth one free thanks to the 3+1 promotion automatically applied in the cart.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domain->getLocale());
            $this->addParameterValues($parameterValues, $locale, [
                ParameterDataFixture::PARAM_SCREEN_SIZE => '55',
                ParameterDataFixture::PARAM_TECHNOLOGY => t('LED', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_RESOLUTION => t('3840×2160 (4K UHD)', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_USB => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_HDMI => t('Yes', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                ParameterDataFixture::PARAM_WARRANTY_IN_YEARS => '5',
            ]);
            $productData->promotionXyData[$domain->getId()]->buyQuantity = 3;
            $productData->promotionXyData[$domain->getId()]->freeQuantity = 1;
        }

        $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);

        $this->createProduct($productData);

        $this->createGiftVoucherProducts();

        $this->createVariants();
        $this->createUsbCables();
    }

    private function createUsbCables(): void
    {
        $connectorsNamesByCode = [];

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $connectorsNamesByCode['A-C'][$locale] = t('A and C', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $connectorsNamesByCode['C-C'][$locale] = t('C and C', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $connectorsNamesByCode['A-B'][$locale] = t('A and B', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $connectorsNamesByCode['A-MicroB'][$locale] = t('A and micro B', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        foreach ($connectorsNamesByCode as $connectors => $connectorsNamesByLocale) {
            foreach ([25, 50, 75, 100, 150, 200, 250, 300] as $lengthInCentimeters) {
                $catnum = sprintf('USB-%s-%d', $connectors, $lengthInCentimeters);
                $productData = $this->productDemoDataFactory->createDefaultData($catnum);
                $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_PC, CategoryDataFixture::CATEGORY_COMPUTER_ACCESSORIES]);
                $this->productDemoDataSetter->setStocksQuantity($productData, 50);
                $this->productDemoDataSetter->setPriceForAllPricingGroups($productData, (string)(50 + $lengthInCentimeters));

                $parameterValues = [];

                foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
                    $locale = $domain->getLocale();
                    $productData->name[$locale] = sprintf('USB %s %d cm', $connectors, $lengthInCentimeters);
                    $this->addParameterValues($parameterValues, $locale, [
                        ParameterDataFixture::PARAM_INTERFACE => 'USB 2.0',
                        ParameterDataFixture::PARAM_COLOR => t('black', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                        ParameterDataFixture::PARAM_MATERIAL => t('plastic', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale),
                        ParameterDataFixture::PARAM_CONNECTORS => $connectorsNamesByLocale[$locale],
                    ]);
                }

                $this->productDemoDataSetter->setProductParameterValues($productData, $parameterValues);
                $this->createProduct($productData);
            }
        }
    }

    private function createGiftVoucherProducts(): void
    {
        $electronicGiftVoucherPricesByCatnum = [
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT => null,
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_500 => '500',
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000 => '1000',
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000 => '2000',
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_STANDALONE_300 => '300',
            self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000 => '1000',
        ];

        foreach ($electronicGiftVoucherPricesByCatnum as $catnum => $price) {
            $this->createGiftVoucherProduct($catnum, $price, ProductTypeEnum::TYPE_ELECTRONIC_GIFT_VOUCHER);
        }

        $this->createGiftVoucherProduct(self::PRODUCT_CATNUM_PRINTED_GIFT_VOUCHER_STANDALONE_1000, '1000', ProductTypeEnum::TYPE_PRINTED_GIFT_VOUCHER);
        $this->createGiftVoucherProduct(self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000, '1000', ProductTypeEnum::TYPE_PRINTED_GIFT_VOUCHER);

        // the product type of a main variant is never used, it is resolved from the variants
        // so the card combining an electronic and a printed variant keeps the default basic type an administrator would end up with
        $this->createGiftVoucherProduct(self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_MAIN_VARIANT, null, ProductTypeEnum::TYPE_BASIC);
    }

    private function createGiftVoucherProduct(
        string $catnum,
        ?string $price,
        string $productType,
    ): void {
        $productData = $this->productDemoDataFactory->createDefaultData($catnum);

        $productData->productType = $productType;
        $this->productDemoDataSetter->setSellingFrom($productData, '1.1.2000');
        $this->productDemoDataSetter->setStocksQuantity($productData, 500);
        $this->productDemoDataSetter->setCategoriesForAllDomains($productData, [CategoryDataFixture::CATEGORY_ELECTRONICS]);

        if ($price !== null) {
            $this->productDemoDataSetter->setSellingPriceWithVatForAllPricingGroups($productData, $price, VatDataFixture::VAT_ZERO);
        }

        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domain) {
            $locale = $domain->getLocale();
            $productData->name[$locale] = $this->getGiftVoucherProductName($catnum, $productType, $price, $locale, $domain->getId());
            $productData->shortDescriptions[$domain->getId()] = t('Gift voucher for purchases in our online store. The voucher can be redeemed in the cart.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
            $productData->descriptions[$domain->getId()] = t('Gift voucher for purchases in our online store. The voucher can be redeemed in the cart. It applies to the entire assortment including transport and payment costs and can be used only once, in its full value.', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        $product = $this->createProduct($productData);

        $this->addReference(self::GIFT_VOUCHER_REFERENCE_NAMES_BY_CATNUM[$catnum], $product);
    }

    private function getGiftVoucherProductName(
        string $catnum,
        string $productType,
        ?string $price,
        string $locale,
        int $domainId,
    ): string {
        if ($catnum === self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT) {
            return t('Electronic gift voucher', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        if ($catnum === self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_MAIN_VARIANT) {
            return t('Gift voucher - electronic or printed', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        if ($price === null) {
            throw new InvalidArgumentException(sprintf('Gift voucher "%s" needs a value to build its name', $catnum));
        }

        $domainCurrencyCode = $this->currencyFacade->getDomainDefaultCurrencyByDomainId($domainId)->getCode();
        $currencyCzk = $this->getReference(CurrencyDataFixture::CURRENCY_CZK, Currency::class);
        $valueInDomainCurrency = $this->priceConverter
            ->convertPriceToInputPriceInDomainDefaultCurrency(Money::create($price), $currencyCzk, '0', $domainId)
            ->round(0)
            ->getAmount();

        if ($productType === ProductTypeEnum::TYPE_PRINTED_GIFT_VOUCHER) {
            return t('Printed gift voucher %value% %currency%', ['%value%' => $valueInDomainCurrency, '%currency%' => $domainCurrencyCode], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
        }

        return t('Electronic gift voucher %value% %currency%', ['%value%' => $valueInDomainCurrency, '%currency%' => $domainCurrencyCode], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $locale);
    }

    private function createProduct(ProductData $productData): Product
    {
        $productData->uuid = Uuid::uuid5(self::UUID_NAMESPACE, $productData->catnum)->toString();

        $product = $this->productFacade->create($productData);

        $this->addProductReference($product);

        return $product;
    }

    public static function getVariantCatnumsByMainVariantCatnum(): array
    {
        return [
            'PHILIPS-M' => [
                'PHILIPS36', // 36 / led
                'PHILIPS100', // 100 / crt
                'PHILIPS24', // 24 / led
                'PHILIPS65', // 65 / crt
                'PHILIPS54', // 54 / led
                'PHILIPS48', // 48 / crt
            ],
            '32PFL4400' => [
                '9176554', // 36 / led
                '9176578', // 27 / led
                'HYUNDAI36PLASMA', // 36 / plasma
                'HYUNDAI27PLASMA', // 27 / plasma
            ],
            'SENCOR-M' => [
                'SENCOR51',
                'SENCOR60',
            ],
            self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_MAIN_VARIANT => [
                self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_500,
                self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_1000,
                self::PRODUCT_CATNUM_ELECTRONIC_GIFT_VOUCHER_VARIANT_2000,
            ],
            self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_MAIN_VARIANT => [
                self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_ELECTRONIC_1000,
                self::PRODUCT_CATNUM_COMBINED_GIFT_VOUCHER_VARIANT_PRINTED_1000,
            ],
        ];
    }

    private function createVariants(): void
    {
        $variantCatnumsByMainVariantCatnum = self::getVariantCatnumsByMainVariantCatnum();

        foreach ($variantCatnumsByMainVariantCatnum as $mainVariantCatnum => $variantsCatnums) {
            $mainProduct = $this->getProductFromCacheByCatnum($mainVariantCatnum);
            $mainProduct->setAsMainVariant();
            $this->em->flush();

            foreach ($variantsCatnums as $variantCatnum) {
                $variant = $this->getProductFromCacheByCatnum($variantCatnum);
                $mainProduct->addVariant($variant);
                $this->em->flush();
            }
        }
    }

    /**
     * @param array<string, string> $parameterValuesData
     */
    private function addParameterValues(
        array &$parameterValues,
        string $locale,
        array $parameterValuesData,
    ): void {
        $i = 0;

        foreach ($parameterValuesData as $parameterReference => $parameterValue) {
            $parameterValues[$i]['parameter'] = $this->getReference($parameterReference, Parameter::class);
            $parameterValues[$i]['values'][$locale] = $parameterValue;
            $i++;
        }
    }

    public function addProductReference(Product $product): void
    {
        $this->addReference(self::PRODUCT_PREFIX . $this->productNo, $product);
        $this->productNo++;

        if (in_array($product->getCatnum(), $this->getAllVariantCatnumsFromAssociativeArray(self::getVariantCatnumsByMainVariantCatnum()), true)) {
            $this->saveProductToCache($product);
        }

        $this->em->clear();
    }

    /**
     * @return string[]
     */
    private function getAllVariantCatnumsFromAssociativeArray(array $productCatnumsByMainVariantCatnum): array
    {
        $catnums = [];

        foreach ($productCatnumsByMainVariantCatnum as $mainVariantCatnum => $variantCatnums) {
            $catnums[] = $mainVariantCatnum;
            array_push($catnums, ...$variantCatnums);
        }

        return array_unique($catnums);
    }

    private function saveProductToCache(Product $product): void
    {
        $this->productIdsByCatnum[$product->getCatnum()] = $product->getId();
    }

    private function getProductFromCacheByCatnum(string $catnum): Product
    {
        return $this->productFacade->getById($this->productIdsByCatnum[$catnum]);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getDependencies(): array
    {
        return [
            VatDataFixture::class,
            CategoryDataFixture::class,
            BrandDataFixture::class,
            UnitDataFixture::class,
            PricingGroupDataFixture::class,
            SettingValueDataFixture::class,
            ParameterDataFixture::class,
            CurrencyDataFixture::class,
        ];
    }
}
