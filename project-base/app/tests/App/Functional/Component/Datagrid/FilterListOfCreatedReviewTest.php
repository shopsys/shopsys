<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\Datagrid;

use App\DataFixtures\Demo\ProductDataFixture;
use App\Model\Product\Product;
use DateTimeImmutable;
use DateTimeZone;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Localization\DisplayTimeZoneProviderInterface;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReview;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewDataFactory;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewFacade;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewStatusEnum;
use Tests\App\Test\ApplicationTestCase;
use Tests\App\Test\Client;

/**
 * The list is requested by the client sharing the transaction of the test, so it lists the reviews the test creates.
 */
final class FilterListOfCreatedReviewTest extends ApplicationTestCase
{
    use ProductReviewListTrait;

    /**
     * @inject
     */
    private ProductReviewFacade $productReviewFacade;

    /**
     * @inject
     */
    private ProductReviewDataFactory $productReviewDataFactory;

    /**
     * @inject
     */
    private DisplayTimeZoneProviderInterface $displayTimeZoneProvider;

    /**
     * An empty text is a value, "is not filled" lists only the review without any text. Neither the API nor the
     * administration stores an empty text, the review is created by the facade.
     */
    public function testNullTestOfTheTextTellsOnlyWhetherTheTextIsMissing(): void
    {
        $client = $this->createAdministratorClient();
        $reviewWithEmptyText = $this->createReview('', new DateTimeImmutable('2026-06-01 12:00:00'));
        $reviewWithoutText = $this->createReview(null, new DateTimeImmutable('2026-06-01 12:00:00'));

        $notFilledRows = $this->listRows($client, $this->composeFilter('text', 'isNull'));
        $filledRows = $this->listRows($client, $this->composeFilter('text', 'isNotNull'));

        $this->assertCount(0, $notFilledRows->filter($this->createEditLinkSelector($client, $reviewWithEmptyText)));
        $this->assertCount(1, $notFilledRows->filter($this->createEditLinkSelector($client, $reviewWithoutText)));
        $this->assertCount(1, $filledRows->filter($this->createEditLinkSelector($client, $reviewWithEmptyText)));
        $this->assertCount(0, $filledRows->filter($this->createEditLinkSelector($client, $reviewWithoutText)));
    }

    /**
     * "Is" and "is not" without a text compare the last name with the empty text. Neither the API nor the administration
     * stores an empty name, the review is created by the facade.
     */
    public function testRuleOfTextWithoutTextComparesWithEmptyText(): void
    {
        $client = $this->createAdministratorClient();
        $reviewWithEmptyLastName = $this->createReview('Works as described.', new DateTimeImmutable('2026-06-01 12:00:00'), '');
        $reviewWithLastName = $this->createReview('Works as described.', new DateTimeImmutable('2026-06-01 12:00:00'));

        $isRows = $this->listRows($client, $this->composeFilter('lastName', 'equals', ''));
        $isNotRows = $this->listRows($client, $this->composeFilter('lastName', 'notEquals', ''));

        $this->assertCount(1, $isRows->filter($this->createEditLinkSelector($client, $reviewWithEmptyLastName)));
        $this->assertCount(0, $isRows->filter($this->createEditLinkSelector($client, $reviewWithLastName)));
        $this->assertCount(0, $isNotRows->filter($this->createEditLinkSelector($client, $reviewWithEmptyLastName)));
        $this->assertCount(1, $isNotRows->filter($this->createEditLinkSelector($client, $reviewWithLastName)));
    }

    /**
     * Shortly after midnight in the time zone of the administration, the date is still the previous day in UTC.
     */
    public function testReviewCreatedAfterMidnightIsListedUnderTheDayOfTheAdministration(): void
    {
        $client = $this->createAdministratorClient();
        $createdAt = new DateTimeImmutable('2026-06-05 00:30:00', $this->displayTimeZoneProvider->getDisplayTimeZoneForAdmin())
            ->setTimezone(new DateTimeZone('UTC'));
        $this->assertSame('2026-06-04', $createdAt->format('Y-m-d'));
        $review = $this->createReview('The product arrived at night.', $createdAt);
        $editLinkSelector = $this->createEditLinkSelector($client, $review);

        $this->assertCount(1, $this->listRows($client, $this->composeFilter('createdAt', 'equals', '05.06.2026'))->filter($editLinkSelector));
        $this->assertCount(0, $this->listRows($client, $this->composeFilter('createdAt', 'equals', '04.06.2026'))->filter($editLinkSelector));
        $this->assertCount(0, $this->listRows($client, $this->composeFilter('createdAt', 'lessThan', '05.06.2026'))->filter($editLinkSelector));
    }

    private function createAdministratorClient(): Client
    {
        $client = $this->configureCurrentClient('admin', 'admin123');
        $client->catchExceptions(false);

        return $client;
    }

    /**
     * The created reviews are pending and pending reviews are listed first, so a created one is on the first page.
     */
    private function createReview(?string $text, DateTimeImmutable $createdAt, string $lastName = 'Owl'): ProductReview
    {
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);
        $productReviewData = $this->productReviewDataFactory->create();
        $productReviewData->domainId = Domain::FIRST_DOMAIN_ID;
        $productReviewData->product = $product;
        $productReviewData->catnum = $product->getCatnum();
        $productReviewData->productName = (string)$product->getName($this->domain->getDomainConfigById(Domain::FIRST_DOMAIN_ID)->getLocale());
        $productReviewData->firstName = 'Night';
        $productReviewData->lastName = $lastName;
        $productReviewData->email = 'night.owl@example.com';
        $productReviewData->rating = 4;
        $productReviewData->text = $text;
        $productReviewData->ipAddress = '192.0.2.99';
        $productReviewData->createdAt = $createdAt;
        $productReviewData->status = ProductReviewStatusEnum::STATUS_PENDING;

        return $this->productReviewFacade->create($productReviewData);
    }

    private function createEditLinkSelector(Client $client, ProductReview $review): string
    {
        return sprintf('a[href="%s"]', $this->generateEditPath($client, $review));
    }
}
