<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Blog\Category;

use Doctrine\ORM\EntityManagerInterface;
use Override;
use Shopsys\FrameworkBundle\Component\Cache\InMemoryCache;
use Shopsys\FrameworkBundle\Component\Doctrine\NestedSetValuesRepository;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Image\ImageFacade;
use Shopsys\FrameworkBundle\Component\Redis\CleanStorefrontCacheFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlRouteNameEnum;
use Shopsys\FrameworkBundle\Form\TreeSelection\TreeSelectionDataProviderInterface;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleFacade;
use Shopsys\FrameworkBundle\Model\Blog\Article\Elasticsearch\BlogArticleExportQueueFacade;
use Shopsys\FrameworkBundle\Model\Blog\BlogVisibilityRecalculationScheduler;
use Shopsys\FrameworkBundle\Model\Blog\Category\Exception\BlogCategoryNotFoundException;
use Shopsys\FrameworkBundle\Model\Blog\Category\Exception\RootLevelBlogCategoryAlreadyExistsException;

class BlogCategoryFacade implements TreeSelectionDataProviderInterface
{
    protected const string VISIBLE_CHILDREN_WITH_ROOT_CACHE_NAMESPACE = 'visibleBlogCategoriesChildrenWithRootByDomainId';

    public function __construct(
        protected readonly EntityManagerInterface $em,
        protected readonly BlogCategoryRepository $blogCategoryRepository,
        protected readonly FriendlyUrlFacade $friendlyUrlFacade,
        protected readonly ImageFacade $imageFacade,
        protected readonly BlogCategoryFactory $blogCategoryFactory,
        protected readonly BlogCategoryWithPreloadedChildrenFactory $blogCategoryWithPreloadedChildrenFactory,
        protected readonly BlogVisibilityRecalculationScheduler $blogVisibilityRecalculationScheduler,
        protected readonly BlogArticleExportQueueFacade $blogArticleExportQueueFacade,
        protected readonly BlogArticleFacade $blogArticleFacade,
        protected readonly Domain $domain,
        protected readonly CleanStorefrontCacheFacade $cleanStorefrontCacheFacade,
        protected readonly InMemoryCache $inMemoryCache,
        protected readonly NestedSetValuesRepository $nestedSetValuesRepository,
    ) {
    }

    public function getById(int $blogCategoryId): BlogCategory
    {
        return $this->blogCategoryRepository->getById($blogCategoryId);
    }

    public function create(BlogCategoryData $blogCategoryData): BlogCategory
    {
        $rootCategory = $this->getRootBlogCategory();
        $blogCategory = $this->blogCategoryFactory->create($blogCategoryData, $rootCategory);

        if ($blogCategory->getParent() === null) {
            throw new RootLevelBlogCategoryAlreadyExistsException($rootCategory->getId());
        }

        $this->em->persist($blogCategory);
        $this->em->flush();

        $blogCategory->createDomains($blogCategoryData);

        $this->friendlyUrlFacade->createFriendlyUrls(FriendlyUrlRouteNameEnum::FRONT_BLOGCATEGORY_DETAIL, $blogCategory->getId(), $blogCategory->getNames());

        $this->imageFacade->manageImages($blogCategory, $blogCategoryData->image);
        $this->blogVisibilityRecalculationScheduler->scheduleRecalculation();

        $this->em->flush();

        $this->invalidateBlogCategoriesCache();

        return $blogCategory;
    }

    public function edit(int $blogCategoryId, BlogCategoryData $blogCategoryData): BlogCategory
    {
        $rootCategory = $this->getRootBlogCategory();
        $blogCategory = $this->blogCategoryRepository->getById($blogCategoryId);
        $blogCategory->edit($blogCategoryData);

        if ($blogCategory->getParent() === null && $rootCategory !== $blogCategory) {
            $blogCategory->setParent($rootCategory);
        }

        $this->em->flush();

        $this->friendlyUrlFacade->saveUrlListFormData(FriendlyUrlRouteNameEnum::FRONT_BLOGCATEGORY_DETAIL, $blogCategory->getId(), $blogCategoryData->urls);
        $this->friendlyUrlFacade->createFriendlyUrls(FriendlyUrlRouteNameEnum::FRONT_BLOGCATEGORY_DETAIL, $blogCategory->getId(), $blogCategory->getNames());

        $this->imageFacade->manageImages($blogCategory, $blogCategoryData->image);
        $this->blogVisibilityRecalculationScheduler->scheduleRecalculation();

        $this->scheduleArticlesToExportByCategory($blogCategory);

        $this->invalidateBlogCategoriesCache();

        if ($blogCategory->isMainPage()) {
            $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::SETTINGS_QUERY_KEY_PART);
        }

        return $blogCategory;
    }

    public function deleteById(int $blogCategoryId): void
    {
        $blogCategory = $this->blogCategoryRepository->getById($blogCategoryId);

        foreach ($blogCategory->getChildren() as $child) {
            $child->setParent($blogCategory->getParent());
        }

        $this->em->flush();
        $this->em->remove($blogCategory);
        $this->blogVisibilityRecalculationScheduler->scheduleRecalculation();
        $this->scheduleArticlesToExportByCategory($blogCategory);
        $this->em->flush();

        $this->invalidateBlogCategoriesCache();
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    public function getTranslatedAll(string $locale): array
    {
        return $this->blogCategoryRepository->getAllByLocale($locale);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $selectedCategories
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    #[Override]
    public function getCollapsedTree(array $selectedCategories): array
    {
        return $this->blogCategoryRepository->getAllBlogCategoriesOfCollapsedTree($selectedCategories);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategoryWithPreloadedChildren[]
     */
    public function getAllBlogCategoriesWithPreloadedChildren(string $locale): array
    {
        $blogCategories = $this->blogCategoryRepository->getPreOrderTreeTraversalForAllBlogCategories($locale);

        return $this->blogCategoryWithPreloadedChildrenFactory->createBlogCategoriesWithPreloadedChildren($blogCategories);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategoryWithPreloadedChildren[]
     */
    public function getVisibleBlogCategoriesWithPreloadedChildrenOnDomain(int $domainId, string $locale): array
    {
        $blogCategories = $this->blogCategoryRepository->getPreOrderTreeTraversalForVisibleBlogCategoriesOnDomain($domainId, $locale);

        return $this->blogCategoryWithPreloadedChildrenFactory->createBlogCategoriesWithPreloadedChildren($blogCategories);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    public function getVisibleBlogCategoriesInPathFromRootOnDomain(BlogCategory $blogCategory, int $domainId): array
    {
        return $this->blogCategoryRepository->getVisibleBlogCategoriesInPathFromRootOnDomain($blogCategory, $domainId);
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $blogCategories
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]>
     */
    public function getVisibleBlogCategoriesInPathsFromRootOnDomainIndexedByBlogCategoryId(
        array $blogCategories,
        int $domainId,
    ): array {
        return $this->blogCategoryRepository->getVisibleBlogCategoriesInPathsFromRootOnDomainIndexedByBlogCategoryId(
            $blogCategories,
            $domainId,
        );
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $blogCategories
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategoryDomain>
     */
    public function getBlogCategoryDomainsByBlogCategoriesAndDomainIdIndexedByBlogCategoryId(
        array $blogCategories,
        int $domainId,
    ): array {
        return $this->blogCategoryRepository->getBlogCategoryDomainsByBlogCategoriesAndDomainIdIndexedByBlogCategoryId(
            $blogCategories,
            $domainId,
        );
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $blogCategories
     * @param int[] $domainIds
     * @return array<int, int[]>
     */
    public function getVisibleDomainIdsByBlogCategoriesAndDomainIdsIndexedByBlogCategoryId(
        array $blogCategories,
        array $domainIds,
    ): array {
        return $this->blogCategoryRepository->getVisibleDomainIdsByBlogCategoriesAndDomainIdsIndexedByBlogCategoryId(
            $blogCategories,
            $domainIds,
        );
    }

    /**
     * @param int[] $blogCategoryIds
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory>
     */
    public function getBlogCategoriesWithTranslationIndexedById(array $blogCategoryIds, string $locale): array
    {
        return $this->blogCategoryRepository->getBlogCategoriesWithTranslationIndexedById($blogCategoryIds, $locale);
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    public function getAllVisibleChildrenWithRootByDomainId(int $domainId): array
    {
        return $this->inMemoryCache->getOrSaveValue(
            static::VISIBLE_CHILDREN_WITH_ROOT_CACHE_NAMESPACE,
            fn (): array => $this->blogCategoryRepository->getAllVisibleChildrenWithRootByDomainId($domainId),
            $domainId,
        );
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[] $blogCategories
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]>
     */
    public function getAllVisibleChildrenByBlogCategoriesAndDomainIdIndexedByParentId(
        array $blogCategories,
        int $domainId,
    ): array {
        return $this->blogCategoryRepository->getAllVisibleChildrenByBlogCategoriesAndDomainIdIndexedByParentId(
            $blogCategories,
            $domainId,
        );
    }

    /**
     * @return \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory[]
     */
    public function getTranslatedAllWithoutBranch(BlogCategory $blogCategory, string $locale): array
    {
        return $this->blogCategoryRepository->getTranslatedAllWithoutBranch($blogCategory, $locale);
    }

    public function getRootBlogCategory(): BlogCategory
    {
        return $this->blogCategoryRepository->getRootBlogCategory();
    }

    public function getVisibleOnDomainById(int $domainId, int $blogCategoryId): BlogCategory
    {
        $blogCategory = $this->getById($blogCategoryId);

        if (!$blogCategory->isVisible($domainId)) {
            $message = 'Blog category ID ' . $blogCategoryId . ' is not visible on domain ID ' . $domainId;

            throw new BlogCategoryNotFoundException($message);
        }

        return $blogCategory;
    }

    public function getBlogArticleMainBlogCategoryOnDomain(BlogArticle $blogArticle, int $domainId): BlogCategory
    {
        return $this->blogCategoryRepository->getBlogArticleMainBlogCategoryOnDomain($blogArticle, $domainId);
    }

    /**
     * @param int[] $blogCategoryIds
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory>
     */
    #[Override]
    public function getByIds(array $blogCategoryIds): array
    {
        return $this->blogCategoryRepository->getByIds($blogCategoryIds);
    }

    public function getVisibleByUuid(int $domainId, string $uuid): BlogCategory
    {
        return $this->blogCategoryRepository->getVisibleByUuid($domainId, $uuid);
    }

    /**
     * @param int[] $blogCategoryIds
     * @return array<int, \Shopsys\FrameworkBundle\Model\Blog\Category\BlogCategory>
     */
    public function getVisibleByIdsIndexedById(int $domainId, array $blogCategoryIds): array
    {
        return $this->blogCategoryRepository->getVisibleByIdsIndexedById($domainId, $blogCategoryIds);
    }

    protected function invalidateBlogCategoriesCache(): void
    {
        $this->inMemoryCache->deleteAllItemsInNamespace(static::VISIBLE_CHILDREN_WITH_ROOT_CACHE_NAMESPACE);
        $this->cleanStorefrontCacheFacade->cleanStorefrontGraphqlQueryCache(CleanStorefrontCacheFacade::BLOG_CATEGORIES_QUERY_KEY_PART);
    }

    protected function scheduleArticlesToExportByCategory(BlogCategory $blogCategory): void
    {
        foreach ($this->domain->getAll() as $domainConfig) {
            $articleIds = $this->blogArticleFacade->getBlogArticleIdsByCategory(
                $blogCategory,
                $domainConfig->getId(),
                $domainConfig->getLocale(),
            );

            $this->blogArticleExportQueueFacade->addIdsBatch(
                $articleIds,
                $domainConfig->getId(),
            );
        }
    }

    /**
     * @param array<int, array{id: string|int, parent_id: string|int|null, depth: int, left: int, right: int}> $blogCategoriesOrderingData
     */
    public function reorderByNestedSetValues(array $blogCategoriesOrderingData): void
    {
        $rootCategoryId = $this->getRootBlogCategory()->getId();

        $nestedSetValuesIndexedByBlogCategoryId = [];

        foreach ($blogCategoriesOrderingData as $categoryOrderingData) {
            $nestedSetValuesIndexedByBlogCategoryId[(int)$categoryOrderingData['id']] = [
                'parent' => (int)$categoryOrderingData['id'] === $rootCategoryId ? null : ($categoryOrderingData['parent_id'] ? (int)$categoryOrderingData['parent_id'] : $rootCategoryId),
                'level' => $categoryOrderingData['depth'],
                'lft' => $categoryOrderingData['left'],
                'rgt' => $categoryOrderingData['right'],
            ];
        }

        $changedBlogCategoriesCount = $this->nestedSetValuesRepository->updateNestedSetValues(
            BlogCategory::class,
            $nestedSetValuesIndexedByBlogCategoryId,
        );

        if ($changedBlogCategoriesCount === 0) {
            return;
        }

        foreach ($this->domain->getAllIds() as $domainId) {
            $allIds = array_map(
                static fn (BlogArticle $blogArticle) => $blogArticle->getId(),
                $this->blogArticleFacade->getAllByDomainId($domainId),
            );

            $this->blogArticleExportQueueFacade->addIdsBatch($allIds, $domainId);
        }

        $this->invalidateBlogCategoriesCache();
    }

    public function findVisibleMainBlogCategoryOnCurrentDomain(): ?BlogCategory
    {
        return $this->blogCategoryRepository->findVisibleMainBlogCategoryOnDomain($this->domain->getId());
    }

    /**
     * @return array<int, string>
     */
    public function getVisibilityOfBlogCategoriesIndexedById(int $domainsCount): array
    {
        return $this->blogCategoryRepository->getVisibilityOfBlogCategoriesIndexedById($domainsCount);
    }
}
