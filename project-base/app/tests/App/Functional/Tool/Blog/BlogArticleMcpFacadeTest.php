<?php

declare(strict_types=1);

namespace Tests\App\Functional\Tool\Blog;

use App\DataFixtures\Demo\BlogArticleDataFixture;
use Mcp\Exception\ToolCallException;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Router\FriendlyUrl\FriendlyUrlFacade;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticle;
use Shopsys\McpBundle\Tool\Blog\BlogArticleMcpFacade;
use Shopsys\McpBundle\Tool\Blog\EditBlogArticleArguments;
use Shopsys\McpBundle\Tool\Blog\EditUnpublishedBlogArticleTool;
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
    private EditUnpublishedBlogArticleTool $editUnpublishedBlogArticleTool;

    /**
     * @inject
     */
    private FriendlyUrlFacade $friendlyUrlFacade;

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

    public function testEditUnpublishedToolRejectsPublishedArticle(): void
    {
        $blogArticle = $this->getPublishedBlogArticle();

        $this->expectException(ToolCallException::class);
        $this->expectExceptionMessage('edit it with the tool editPublishedBlogArticle');

        $this->editUnpublishedBlogArticleTool->editUnpublishedBlogArticle($blogArticle->getId(), perexes: [$this->getFirstDomainLocale() => 'New perex']);
    }

    public function testEditUnpublishedToolMakesSlugMainUrl(): void
    {
        $blogArticle = $this->getReference(BlogArticleDataFixture::BLOG_ARTICLE_DRAFT, BlogArticle::class);

        $this->editUnpublishedBlogArticleTool->editUnpublishedBlogArticle($blogArticle->getId(), slugsByDomainId: [Domain::FIRST_DOMAIN_ID => 'new-draft-slug']);

        $this->assertSame('new-draft-slug', $this->friendlyUrlFacade->getMainFriendlyUrlSlug(Domain::FIRST_DOMAIN_ID, 'front_blogarticle_detail', $blogArticle->getId()));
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

    private function getPublishedBlogArticle(): BlogArticle
    {
        return $this->getReference(BlogArticleDataFixture::FIRST_DEMO_BLOG_ARTICLE, BlogArticle::class);
    }
}
