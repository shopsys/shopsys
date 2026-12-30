<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\ImageSitemap;

use Doctrine\ORM\EntityManagerInterface;
use Shopsys\FrameworkBundle\Component\Domain\Config\DomainConfig;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Image\Exception\ImageNotFoundException;
use Shopsys\FrameworkBundle\Component\Image\ImageFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlRouteNameEnum;
use Shopsys\FrameworkBundle\Model\Pricing\Group\PricingGroupSettingFacade;
use Shopsys\FrameworkBundle\Model\Product\ProductRepository;

class ImageSitemapFacade
{
    protected const int PRODUCTS_BATCH_SIZE = 100;

    /**
     * @param \Doctrine\ORM\EntityManager $entityManager
     */
    public function __construct(
        protected readonly string $sitemapsDir,
        protected readonly string $sitemapsUrlPrefix,
        protected readonly Domain $domain,
        protected readonly ImageSitemapDumperFactory $imageSitemapDumperFactory,
        protected readonly PricingGroupSettingFacade $pricingGroupSettingFacade,
        protected readonly ImageFacade $imageFacade,
        protected readonly FriendlyUrlFacade $friendlyUrlFacade,
        protected readonly ProductRepository $productRepository,
        protected readonly EntityManagerInterface $entityManager,
    ) {
    }

    public function generateForAllDomains(): void
    {
        foreach ($this->domain->getAll() as $domainConfig) {
            if ($this->domain->isMainDomainWithinSameBaseUrlGroup($domainConfig) === false) {
                continue;
            }

            $this->entityManager->clear();  // For load all translations correctly, we must run clear.
            $section = (string)$domainConfig->getId();

            $domainSitemapDumper = $this->imageSitemapDumperFactory->createForImagesForDomain($domainConfig->getId());
            $domainSitemapDumper->dump(
                $this->sitemapsDir,
                $domainConfig->getBaseUrl() . $this->sitemapsUrlPrefix . '/',
                $section,
            );
        }
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\ImageSitemap\ImageSitemapItem[]
     */
    public function getImageSitemapItemsForVisibleProducts(DomainConfig $domainConfig): array
    {
        $imageSitemapItems = [];
        $domainId = $domainConfig->getId();
        $pricingGroup = $this->pricingGroupSettingFacade->getDefaultPricingGroupByDomainId($domainId);

        $offset = 0;

        do {
            $products = $this->productRepository->getAllOfferedProductsPaginated($domainId, $pricingGroup, $offset, self::PRODUCTS_BATCH_SIZE);

            foreach ($products as $product) {
                try {
                    $imageUrl = $this->imageFacade->getImageUrl($domainConfig, $product);
                    $productId = $product->isVariant() ? $product->getMainVariant()->getId() : $product->getId();
                    $imageSitemapItem = new ImageSitemapItem();
                    $imageSitemapItem->loc = $this->friendlyUrlFacade->getAbsoluteUrlByRouteNameAndEntityId($domainId, FriendlyUrlRouteNameEnum::FRONT_PRODUCT_DETAIL, $productId);

                    $sitemapImage = new ImageSitemapItemImage();
                    $sitemapImage->loc = $imageUrl;
                    $imageSitemapItem->images[] = $sitemapImage;

                    $imageSitemapItems[] = $imageSitemapItem;
                } catch (ImageNotFoundException $imageNotFoundException) {
                    continue;
                }
            }
            $this->entityManager->clear();
            $productsCount = count($products);
            $offset += $productsCount;
        } while ($productsCount > 0);

        return $imageSitemapItems;
    }

    public function getProductsSectionName(DomainConfig $domainConfig): string
    {
        $sectionName = 'products';

        if ($domainConfig->getPostfix() !== null) {
            $sectionName .= '_' . trim($domainConfig->getPostfix(), '/');
        }

        return $sectionName;
    }
}
