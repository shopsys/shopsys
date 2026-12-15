<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use App\Model\Category\Category;
use App\Model\Product\Flag\Flag;
use Doctrine\Common\DataFixtures\DependentFixtureInterface;
use Doctrine\Persistence\ObjectManager;
use Override;
use Ramsey\Uuid\Uuid;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Router\DomainRouter;
use Shopsys\FrameworkBundle\Component\Router\DomainRouterFactory;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlRouteNameEnum;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Advert\Advert;
use Shopsys\FrameworkBundle\Model\Advert\AdvertDataFactory;
use Shopsys\FrameworkBundle\Model\Advert\AdvertFacade;
use Shopsys\FrameworkBundle\Model\Advert\AdvertPositionRegistry;

class AdvertDataFixture extends AbstractReferenceFixture implements DependentFixtureInterface
{
    public const string FOOTER_ADVERT_REFERENCE_PREFIX = 'footer_advert_';
    public const string CATEGORY_ADVERT_REFERENCE_PREFIX = 'category_advert_';

    private const string UUID_NAMESPACE = '17cf51a8-a14b-4caa-b4ba-a8523ed15bb4';

    public function __construct(
        private readonly AdvertFacade $advertFacade,
        private readonly AdvertDataFactory $advertDataFactory,
        private readonly DomainRouterFactory $domainRouterFactory,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        foreach ($this->domainsForDataFixtureProvider->getAllowedDemoDataDomains() as $domainConfig) {
            $domainId = $domainConfig->getId();

            $advertData = $this->advertDataFactory->create();
            $advertData->uuid = Uuid::uuid5(self::UUID_NAMESPACE, 'Demo advert' . $domainId)->toString();
            $advertData->domainId = $domainId;
            $advertData->name = t('Demo advert', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domainConfig->getLocale());
            $advertData->type = Advert::TYPE_IMAGE;
            $advertData->hidden = false;
            $advertData->positionName = 'footer';
            $advertData->link = $this->domainRouterFactory->getRouter($domainId)->generate(
                FriendlyUrlRouteNameEnum::FRONT_FLAG_DETAIL,
                ['id' => $this->getReference(FlagDataFixture::FLAG_PRODUCT_ACTION, Flag::class)->getId()],
                DomainRouter::SLUG,
            );
            $footerAdvert = $this->advertFacade->create($advertData);
            $this->addReference(self::FOOTER_ADVERT_REFERENCE_PREFIX . $domainId, $footerAdvert);

            $advertData = $this->advertDataFactory->create();
            $advertData->uuid = Uuid::uuid5(self::UUID_NAMESPACE, 'Demo category advert' . $domainId)->toString();
            $advertData->domainId = $domainId;
            $advertData->name = t('Demo category advert', [], Translator::DATA_FIXTURES_TRANSLATION_DOMAIN, $domainConfig->getLocale());
            $advertData->type = Advert::TYPE_IMAGE;
            $advertData->hidden = false;
            $advertData->positionName = AdvertPositionRegistry::POSITION_CATEGORIES_SECOND_ROW_PRODUCT_LIST;
            $advertData->link = $this->domainRouterFactory->getRouter($domainId)->generate(
                FriendlyUrlRouteNameEnum::FRONT_PRODUCT_LIST,
                ['id' => $this->getReference(CategoryDataFixture::CATEGORY_PC, Category::class)->getId()],
                DomainRouter::SLUG,
            );
            $advertData->categories = [
                $this->getReference(CategoryDataFixture::CATEGORY_ELECTRONICS, Category::class),
                $this->getReference(CategoryDataFixture::CATEGORY_BOOKS, Category::class),
            ];
            $categoryAdvert = $this->advertFacade->create($advertData);
            $this->addReference(self::CATEGORY_ADVERT_REFERENCE_PREFIX . $domainId, $categoryAdvert);
        }
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getDependencies(): array
    {
        return [
            CategoryDataFixture::class,
            FlagDataFixture::class,
        ];
    }
}
