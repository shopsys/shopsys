<?php

declare(strict_types=1);

namespace Tests\App\Functional\Tool\Blog;

use App\DataFixtures\Demo\BlogArticleDataFixture;
use Mcp\Exception\ToolCallException;
use PHPUnit\Framework\Attributes\Group;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleDataFactory;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleFacade;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleStatusEnum;
use Shopsys\McpBundle\Tool\Blog\BlogArticleChangeLabel;
use Shopsys\McpBundle\Tool\Blog\BlogArticleMcpFacade;
use Shopsys\McpBundle\Tool\Blog\EditBlogArticleArguments;
use Shopsys\McpBundle\Tool\Blog\EditBlogArticleTool;
use Tests\App\Test\TransactionFunctionalTestCase;

class BlogArticleMcpFacadeTest extends TransactionFunctionalTestCase
{
    private const string DESCRIPTION = '<p>Intro sentence.</p><p>Old sentence.</p><p>Outro.</p>';

    /**
     * @inject
     */
    private BlogArticleMcpFacade $blogArticleMcpFacade;

    /**
     * @inject
     */
    private EditBlogArticleTool $editBlogArticleTool;

    /**
     * @inject
     */
    private FriendlyUrlFacade $friendlyUrlFacade;

    /**
     * @inject
     */
    private BlogArticleFacade $blogArticleFacade;

    /**
     * @inject
     */
    private BlogArticleDataFactory $blogArticleDataFactory;

    public function testCreatedArticleIsDraftOnAllDomains(): void
    {
        $blogArticle = $this->blogArticleMcpFacade->create([$this->getFirstDomainLocale() => 'New article']);

        $this->assertSame('New article', $blogArticle->getName($this->getFirstDomainLocale()));

        foreach ($this->domain->getAllIds() as $domainId) {
            $this->assertSame(BlogArticleStatusEnum::STATUS_DRAFT, $blogArticle->getStatus($domainId));
        }
    }

    public function testPreviewEditListsOnlyChangedFields(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();
        $locale = $this->getFirstDomainLocale();
        $currentName = $blogArticle->getName($locale);

        $change = $this->blogArticleMcpFacade->previewEdit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            names: [$locale => $currentName],
            perexes: [$locale => 'New perex'],
        ))->toArray();

        $this->assertCount(1, $change['fields']);
        $this->assertSame(BlogArticleChangeLabel::PEREX, $change['fields'][0]['label']);
        $this->assertSame(['%locale%' => $locale], $change['fields'][0]['labelParameters']);
        $this->assertSame('New perex', $change['fields'][0]['after']);
    }

    public function testPreviewEditFailsWhenInputDoesNotChangeArticle(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();
        $locale = $this->getFirstDomainLocale();

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('The input does not change the blog article.');

        $this->blogArticleMcpFacade->previewEdit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            names: [$locale => $blogArticle->getName($locale)],
        ));
    }

    public function testPreviewEditShowsSlugChange(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();
        $currentSlug = $this->friendlyUrlFacade->getMainFriendlyUrlSlug(Domain::FIRST_DOMAIN_ID, 'front_blogarticle_detail', $blogArticle->getId());

        $change = $this->blogArticleMcpFacade->previewEdit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            slugsByDomainId: [Domain::FIRST_DOMAIN_ID => 'new-slug'],
        ))->toArray();

        $this->assertSame(BlogArticleChangeLabel::SLUG, $change['fields'][0]['label']);
        $this->assertSame($currentSlug, $change['fields'][0]['before']);
        $this->assertSame('new-slug', $change['fields'][0]['after']);
    }

    public function testPreviewEditShowsReplacementWithItsContext(): void
    {
        $blogArticle = $this->getPublishedBlogArticleWithDescription();
        $locale = $this->getFirstDomainLocale();

        $change = $this->blogArticleMcpFacade->previewEdit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            descriptionReplacements: [$locale => [['find' => '<p>Old sentence.</p>', 'replace' => '<p>New sentence.</p>']]],
        ))->toArray();

        $this->assertSame([
            'label' => BlogArticleChangeLabel::CONTENT,
            'labelParameters' => ['%locale%' => $locale],
            'before' => '<p>Old sentence.</p>',
            'after' => '<p>New sentence.</p>',
            'contextBefore' => '<p>Intro sentence.</p>',
            'contextAfter' => '<p>Outro.</p>',
        ], $change['fields'][0]);
    }

    public function testEditReplacesOnlyGivenPartsOfDescriptionInOrder(): void
    {
        $blogArticle = $this->getPublishedBlogArticleWithDescription();
        $locale = $this->getFirstDomainLocale();

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            descriptionReplacements: [$locale => [
                ['find' => 'Old sentence.', 'replace' => 'New sentence.'],
                ['find' => 'New sentence.', 'replace' => 'Newer sentence.'],
            ]],
        ));

        $this->assertSame('<div class="gjs-text-ckeditor"><p>Intro sentence.</p><p>Newer sentence.</p><p>Outro.</p></div>', $blogArticle->getDescription($locale));
    }

    public function testEditFailsWhenTextToFindIsMissing(): void
    {
        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage(sprintf('The text to find was not found in the content (%s): "Missing sentence.". Read the current content and copy the exact part of it.', $this->getFirstDomainLocale()));

        $this->editDescriptionWithReplacement('Missing sentence.');
    }

    public function testEditFailsWhenTextToFindIsNotUnique(): void
    {
        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage(sprintf('The text to find is in the content (%s) 3 times, it must be there exactly once: "<p>". Use a longer part of the content.', $this->getFirstDomainLocale()));

        $this->editDescriptionWithReplacement('<p>');
    }

    public function testEditFailsWhenDescriptionIsGivenWholeAndAsReplacement(): void
    {
        $blogArticle = $this->getPublishedBlogArticleWithDescription();
        $locale = $this->getFirstDomainLocale();

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage(sprintf('The content (%s) cannot be given in both descriptions and descriptionReplacements.', $locale));

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            descriptions: [$locale => '<p>Whole content.</p>'],
            descriptionReplacements: [$locale => [['find' => 'Old sentence.', 'replace' => 'New sentence.']]],
        ));
    }

    public function testEditFailsForUnknownLocale(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage(sprintf('The locale "xx" does not exist, use one of: %s.', implode(', ', $this->domain->getAllLocales())));

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(blogArticleId: $blogArticle->getId(), names: ['xx' => 'Name']));
    }

    public function testEditFailsForUnknownBlogCategory(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('Blog categories with IDs 999999 do not exist.');

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            blogCategoryIdsByDomainId: [Domain::FIRST_DOMAIN_ID => [999999]],
        ));
    }

    public function testEditToolAppliesChangeOfDraftImmediatelyAndMakesSlugMainUrl(): void
    {
        $blogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_DRAFT, BlogArticle::class);

        $result = $this->editBlogArticleTool->editBlogArticle($blogArticle->getId(), slugsByDomainId: [Domain::FIRST_DOMAIN_ID => 'new-draft-slug']);

        $this->assertSame('applied', $result['status']);
        $this->assertSame('new-draft-slug', $this->friendlyUrlFacade->getMainFriendlyUrlSlug(Domain::FIRST_DOMAIN_ID, 'front_blogarticle_detail', $blogArticle->getId()));
    }

    #[Group('multidomain')]
    public function testArticlePublishedOnlyOnNotEditedDomainIsDraftOnAllEditedDomains(): void
    {
        $blogArticle = $this->getDraftBlogArticleWithFirstDomainStatus(BlogArticleStatusEnum::STATUS_PUBLISHED);

        $this->assertTrue($this->blogArticleMcpFacade->isDraftOnAllEditedDomains(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            names: [$this->domain->getDomainConfigById(Domain::SECOND_DOMAIN_ID)->getLocale() => 'New name'],
            seoByDomainId: [Domain::SECOND_DOMAIN_ID => ['title' => 'New title']],
        )));
    }

    #[Group('multidomain')]
    public function testArticlePublishedOnEditedDomainIsNotDraftOnAllEditedDomains(): void
    {
        $blogArticle = $this->getDraftBlogArticleWithFirstDomainStatus(BlogArticleStatusEnum::STATUS_PUBLISHED);

        $this->assertFalse($this->blogArticleMcpFacade->isDraftOnAllEditedDomains(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            seoByDomainId: [Domain::SECOND_DOMAIN_ID => ['title' => 'New title']],
            slugsByDomainId: [Domain::FIRST_DOMAIN_ID => 'new-slug'],
        )));
    }

    #[Group('multidomain')]
    public function testArticleInPreviewOnEditedDomainIsNotDraftOnAllEditedDomains(): void
    {
        $blogArticle = $this->getDraftBlogArticleWithFirstDomainStatus(BlogArticleStatusEnum::STATUS_PREVIEW);

        $this->assertFalse($this->blogArticleMcpFacade->isDraftOnAllEditedDomains(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            perexes: [$this->getFirstDomainLocale() => 'New perex'],
        )));
    }

    public function testEditFailsForSlugOfAnotherArticle(): void
    {
        $draftBlogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_DRAFT, BlogArticle::class);
        $usedSlug = $this->friendlyUrlFacade->getMainFriendlyUrlSlug(Domain::FIRST_DOMAIN_ID, 'front_blogarticle_detail', $this->getPublishedBlogArticle()->getId());

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage(sprintf('The slug "%s" is already used on the domain with ID %d.', $usedSlug, Domain::FIRST_DOMAIN_ID));

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $draftBlogArticle->getId(),
            slugsByDomainId: [Domain::FIRST_DOMAIN_ID => $usedSlug],
        ));
    }

    public function testEditFailsForInvalidSlug(): void
    {
        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('The slug "Nový článek" is not valid, use only lowercase letters without diacritics, digits and dashes, for example "novy-clanek".');

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $this->getPublishedBlogArticle()->getId(),
            slugsByDomainId: [Domain::FIRST_DOMAIN_ID => 'Nový článek'],
        ));
    }

    private function editDescriptionWithReplacement(string $find): void
    {
        $blogArticle = $this->getPublishedBlogArticleWithDescription();

        $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            descriptionReplacements: [$this->getFirstDomainLocale() => [['find' => $find, 'replace' => 'Replacement']]],
        ));
    }

    private function getPublishedBlogArticleWithDescription(): BlogArticle
    {
        $blogArticle = $this->getPublishedBlogArticle();

        return $this->blogArticleMcpFacade->edit(new EditBlogArticleArguments(
            blogArticleId: $blogArticle->getId(),
            descriptions: [$this->getFirstDomainLocale() => self::DESCRIPTION],
        ));
    }

    private function getDraftBlogArticleWithFirstDomainStatus(string $status): BlogArticle
    {
        $blogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_DRAFT, BlogArticle::class);
        $blogArticleData = $this->blogArticleDataFactory->createFromBlogArticle($blogArticle);
        $blogArticleData->statuses[Domain::FIRST_DOMAIN_ID] = $status;

        return $this->blogArticleFacade->edit($blogArticle->getId(), $blogArticleData);
    }

    private function getPublishedBlogArticle(): BlogArticle
    {
        return $this->getReference(BlogArticleDataFixture::FIRST_DEMO_BLOG_ARTICLE, BlogArticle::class);
    }
}
