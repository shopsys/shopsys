<?php

declare(strict_types=1);

namespace Tests\App\Functional\Component\Datagrid;

use App\DataFixtures\Demo\ProductDataFixture;
use App\DataFixtures\Demo\ProductReviewDataFixture;
use App\Model\Product\Product;
use Closure;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form\FilterGroupType;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Component\Localization\DisplayTimeZoneProviderInterface;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReview;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewEnabledChecker;
use Shopsys\FrameworkBundle\Model\ProductReview\ProductReviewStatusEnum;
use Symfony\Component\DomCrawler\Crawler;
use Tests\App\Test\Client;
use Tests\App\Test\TransactionFunctionalTestCase;

class FilterListTest extends TransactionFunctionalTestCase
{
    use ProductReviewListTrait;

    /**
     * @inject
     */
    private ProductReviewEnabledChecker $productReviewEnabledChecker;

    /**
     * @inject
     */
    private DisplayTimeZoneProviderInterface $displayTimeZoneProvider;

    public function testComposedRuleListsExactlyTheMatchingReviews(): void
    {
        $client = $this->createLoggedInClient();
        $pendingReviews = $this->findListedReviews(static fn (ProductReview $review): bool => $review->getStatus() === ProductReviewStatusEnum::STATUS_PENDING);
        $this->assertNotEmpty($pendingReviews, 'The demo data have to contain pending reviews.');

        $pendingRows = $this->listRows($client, $this->composeFilter('status', 'in', [ProductReviewStatusEnum::STATUS_PENDING]));

        $this->assertListsExactly($client, $pendingRows, $pendingReviews);
    }

    /**
     * The reviewer column shows the last name and the first name, each of them is filtered by a filter of its own.
     */
    public function testRulesOfOneGroupListTheReviewsOfOneReviewerWithoutTheNegativeOnes(): void
    {
        $client = $this->createLoggedInClient();
        $reviewer = $this->getReferenceForDomain(ProductReviewDataFixture::PRODUCT_REVIEW_REJECTED_CUSTOMER, Domain::FIRST_DOMAIN_ID, ProductReview::class);
        $reviewsOfReviewer = $this->findListedReviews(static fn (ProductReview $review): bool => $review->getLastName() === $reviewer->getLastName()
            && $review->getFirstName() === $reviewer->getFirstName());
        $notNegativeReviews = array_filter($reviewsOfReviewer, static fn (ProductReview $review): bool => $review->getRating() >= 3);
        $this->assertNotEmpty($notNegativeReviews, 'The reviewer has to have a review that is not negative.');
        $this->assertLessThan(count($reviewsOfReviewer), count($notNegativeReviews), 'The reviewer has to have a negative review as well.');
        $this->assertLessThan(count($this->findListedReviews(static fn (): bool => true)), count($reviewsOfReviewer), 'Other reviewers have to have reviews as well.');

        $rows = $this->listRows($client, $this->composeRules([
            ['filter' => 'lastName', 'operator' => 'equals', 'value' => $reviewer->getLastName()],
            ['filter' => 'firstName', 'operator' => 'equals', 'value' => $reviewer->getFirstName()],
            ['filter' => 'rating', 'operator' => 'notIn', 'value' => ['1', '2']],
        ]));

        $this->assertListsExactly($client, $rows, $notNegativeReviews);
    }

    /**
     * @return iterable<string, array{string, string|array<string, string>, \Closure(string): bool}>
     */
    public static function dayRuleProvider(): iterable
    {
        yield 'is the day' => ['equals', '05.06.2026', static fn (string $day): bool => $day === '2026-06-05'];

        yield 'is before the day' => ['lessThan', '25.05.2026', static fn (string $day): bool => $day < '2026-05-25'];

        yield 'is after the day' => ['greaterThan', '04.06.2026', static fn (string $day): bool => $day > '2026-06-04'];

        yield 'is between the days' => [
            'between',
            ['from' => '28.05.2026', 'to' => '30.05.2026'],
            static fn (string $day): bool => $day >= '2026-05-28' && $day <= '2026-05-30',
        ];

        yield 'is between the day and the same day' => [
            'between',
            ['from' => '05.06.2026', 'to' => '05.06.2026'],
            static fn (string $day): bool => $day === '2026-06-05',
        ];
    }

    /**
     * @param string|array<string, string> $value The day as the date picker writes it, or the bounds of a range
     * @param \Closure(string): bool $isPickedDay Decides a day of the calendar of the administration, `2026-06-05`
     */
    #[DataProvider('dayRuleProvider')]
    public function testRuleOfTheDateListsTheReviewsCreatedOnThePickedDays(
        string $operator,
        string|array $value,
        Closure $isPickedDay,
    ): void {
        $client = $this->createLoggedInClient();
        $displayTimeZone = $this->displayTimeZoneProvider->getDisplayTimeZoneForAdmin();
        $pickedReviews = $this->findListedReviews(static fn (ProductReview $review): bool => $isPickedDay($review->getCreatedAt()->setTimezone($displayTimeZone)->format('Y-m-d')));
        $this->assertNotEmpty($pickedReviews, 'The demo data have to contain reviews created on the picked days.');
        $this->assertLessThan(count($this->findListedReviews(static fn (): bool => true)), count($pickedReviews), 'The demo data have to contain reviews created on other days.');

        $rows = $this->listRows($client, $this->composeFilter('createdAt', $operator, $value));

        $this->assertListsExactly($client, $rows, $pickedReviews);
    }

    /**
     * A day and a text search without a value narrow nothing, so the other rule of their group alone decides.
     */
    public function testRuleWithoutValueNarrowsNothing(): void
    {
        $client = $this->createLoggedInClient();
        $pendingReviews = $this->findListedReviews(static fn (ProductReview $review): bool => $review->getStatus() === ProductReviewStatusEnum::STATUS_PENDING);
        $this->assertNotEmpty($pendingReviews, 'The demo data have to contain pending reviews.');

        $rows = $this->listRows($client, $this->composeRules([
            ['filter' => 'status', 'operator' => 'in', 'value' => [ProductReviewStatusEnum::STATUS_PENDING]],
            ['filter' => 'createdAt', 'operator' => 'equals', 'value' => ''],
            ['filter' => 'lastName', 'operator' => 'contains', 'value' => '  '],
        ]));

        $this->assertListsExactly($client, $rows, $pendingReviews);
    }

    /**
     * Every review has the moment of its creation and the name of its reviewer, so "is (not) filled" would tell no
     * review apart there. The text of a review may be missing.
     */
    public function testNullTestsAreOfferedOnlyOverValueThatMayBeMissing(): void
    {
        $client = $this->createLoggedInClient();

        $crawler = $client->request('GET', $this->generateListPath($client), $this->composeRules([
            ['filter' => 'createdAt', 'operator' => 'equals', 'value' => ''],
            ['filter' => 'lastName', 'operator' => 'contains', 'value' => ''],
            ['filter' => 'text', 'operator' => 'isNull', 'value' => null],
        ]));

        $this->assertResponseStatusCodeSame(200);
        $rules = $crawler->filter('form [data-datagrid-filter-target="rule"]');
        $this->assertCount(3, $rules);
        $this->assertSame(['equals', 'lessThan', 'greaterThan', 'between'], $this->getOfferedOperators($rules->eq(0)));
        $this->assertSame(['contains', 'startsWith', 'endsWith', 'equals', 'notEquals'], $this->getOfferedOperators($rules->eq(1)));
        $this->assertSame(['isNotNull', 'isNull', 'contains'], $this->getOfferedOperators($rules->eq(2)));
        // the page adds a rule from the prototypes, there is none of an operation comparing nothing for the date
        $this->assertCount(0, $crawler->filter('template[data-datagrid-filter-target="prototype"][data-filter="createdAt"][data-arity="none"]'));
    }

    public function testSearchTabIsOpenWithoutComposedFilter(): void
    {
        $crawler = $this->requestList();

        $this->assertCount(1, $crawler->filter('a[data-bs-toggle="tab"][href="#ProductReview_search_tab"].active'));
        $this->assertCount(1, $crawler->filter('a[data-bs-toggle="tab"][href="#ProductReview_filter_tab"]'));
    }

    public function testFilterStartsWithOneGroupOfOneRuleWaitingToBeFilled(): void
    {
        $crawler = $this->requestList();

        $this->assertGreaterThan(0, $crawler->filter('[data-controller="datagrid-filter"]')->count());
        $this->assertCount(1, $crawler->filter('form [data-datagrid-filter-target="group"]'));
        $this->assertCount(1, $crawler->filter('form [data-datagrid-filter-target="rule"]'));
        // the button removing the only group would be mistaken for the one removing its rule
        $this->assertCount(1, $crawler->filter('form [data-datagrid-filter-target="removeGroupButton"]'));
        $this->assertCount(1, $crawler->filter('form [data-datagrid-filter-target="removeGroupButton"][hidden]'));
    }

    public function testButtonsRemovingMoreGroupsAreShown(): void
    {
        $client = $this->createLoggedInClient();
        $group = ['rules' => [['filter' => 'status', 'operator' => 'in', 'value' => [ProductReviewStatusEnum::STATUS_PENDING]]]];

        $crawler = $client->request('GET', $this->generateListPath($client), [
            self::FILTER_PARAMETER => [
                'groups' => [$group, $group],
            ],
        ]);

        $this->assertResponseStatusCodeSame(200);
        $this->assertCount(2, $crawler->filter('form [data-datagrid-filter-target="group"]'));
        $this->assertCount(2, $crawler->filter('form [data-datagrid-filter-target="removeGroupButton"]:not([hidden])'));
        // the operators of the two groups and the one between them offer too few choices to be searched
        $this->assertCount(3, $crawler->filter('form select[name$="[operator]"][data-no-select-search]'));
    }

    public function testPrototypeOfEachFilterArityIsRendered(): void
    {
        $crawler = $this->requestList();
        $listPrototype = $crawler->filter('template[data-datagrid-filter-target="prototype"][data-filter="status"][data-arity="list"]');

        $this->assertGreaterThan(0, $listPrototype->count());
        $this->assertGreaterThan(0, $crawler->filter('template[data-datagrid-filter-target="prototype"][data-filter="isVerifiedPurchase"][data-arity="none"]')->count());
        // the page renames the fields of a prototype to those of a rule by this part of their names
        $this->assertCount(1, $listPrototype->filter('select[name$="[prototypes][status][list][operator]"]'));
        $this->assertCount(1, $listPrototype->filter('select[name$="[prototypes][status][list][value][]"]'));
        $this->assertCount(0, $listPrototype->filter('select[name$="[prototypes][status][list][filter]"]'));
    }

    public function testComposedFilterOpensItsTab(): void
    {
        $client = $this->createLoggedInClient();

        $crawler = $client->request('GET', $this->generateListPath($client), $this->composeFilter('status', 'in', [ProductReviewStatusEnum::STATUS_PENDING]));

        $this->assertResponseStatusCodeSame(200);
        $this->assertCount(1, $crawler->filter('a[data-bs-toggle="tab"][href="#ProductReview_filter_tab"].active'));
        $this->assertCount(0, $crawler->filter('a[data-bs-toggle="tab"][href="#ProductReview_search_tab"].active'));
    }

    public function testRuleOfTheFlagRendersNoValueField(): void
    {
        $client = $this->createLoggedInClient();

        $crawler = $client->request('GET', $this->generateListPath($client), $this->composeFilter('isVerifiedPurchase', 'yes'));

        $this->assertResponseStatusCodeSame(200);
        // the prototypes outside the form carry value inputs of their own
        $composedRule = $crawler->filter('form [data-datagrid-filter-target="rule"]');
        $this->assertCount(1, $composedRule);
        $this->assertSame(0, $composedRule->filter('[data-datagrid-filter-target="value"] select, [data-datagrid-filter-target="value"] input')->count());
        $this->assertSame('yes', $composedRule->filter('[data-datagrid-filter-target="operatorSelect"] option[selected]')->attr('value'));
    }

    public function testRuleOfTheProductRendersNoButtonRemovingThePickedProduct(): void
    {
        $client = $this->createLoggedInClient();
        $product = $this->getReference(ProductDataFixture::PRODUCT_PREFIX . '1', Product::class);

        $crawler = $client->request('GET', $this->generateListPath($client), $this->composeFilter('product', 'equals', (string)$product->getId()));

        $this->assertResponseStatusCodeSame(200);
        $composedRule = $crawler->filter('form [data-datagrid-filter-target="rule"]');
        $this->assertCount(1, $composedRule);
        $this->assertSame((string)$product->getId(), $composedRule->filter('[data-js-single-picker-input]')->attr('value'));
        $this->assertCount(1, $composedRule->filter('[data-js-single-picker-button-add]'));
        $this->assertCount(0, $composedRule->filter('[data-js-single-picker-button-remove]'));
    }

    /**
     * @return iterable<string, array{string, string, mixed}>
     */
    public static function invalidRuleProvider(): iterable
    {
        yield 'a value that is not offered' => ['status', 'in', ['no-such-status']];

        yield 'a day that does not exist' => ['createdAt', 'equals', '31.02.2026'];

        yield 'a text that is no day' => ['createdAt', 'equals', 'yesterday'];

        yield 'a range of days missing one of its bounds' => ['createdAt', 'between', ['from' => '28.05.2026', 'to' => '']];

        yield 'a range of days from a later day to an earlier one' => ['createdAt', 'between', ['from' => '31.12.2026', 'to' => '01.01.2020']];

        yield 'an operation the filter does not offer' => ['createdAt', 'contains', '05.06.2026'];

        yield 'a null test of a value every review has, from a link shared before it was no longer offered' => ['createdAt', 'isNull', null];

        yield 'a list given for a text' => ['lastName', 'equals', ['Novák']];
    }

    #[DataProvider('invalidRuleProvider')]
    public function testInvalidRuleIsReportedInsteadOfNarrowing(string $filter, string $operator, mixed $value): void
    {
        $client = $this->createLoggedInClient();

        $allRows = $this->listRows($client, []);
        $crawler = $client->request('GET', $this->generateListPath($client), $this->composeFilter($filter, $operator, $value));

        // a page rendering a submitted form with errors answers 422, the way Symfony renders forms
        $this->assertResponseStatusCodeSame(422);
        $this->assertSame($allRows->count(), $crawler->filter('tr.js-grid-row')->count());
        // the error stands at the rule, so that the administrator knows which of the rules to correct
        $this->assertCount(1, $crawler->filter('form [data-datagrid-filter-target="rule"] .invalid-feedback'));
    }

    public function testRulesOverTheLimitAreReportedInsteadOfNarrowing(): void
    {
        $client = $this->createLoggedInClient();
        $rule = ['filter' => 'status', 'operator' => 'in', 'value' => [ProductReviewStatusEnum::STATUS_PENDING]];

        $allRows = $this->listRows($client, []);
        $crawler = $client->request('GET', $this->generateListPath($client), [
            self::FILTER_PARAMETER => [
                'groups' => [
                    ['rules' => array_fill(0, FilterGroupType::MAX_RULES + 1, $rule)],
                ],
            ],
        ]);

        $this->assertResponseStatusCodeSame(422);
        $this->assertSame($allRows->count(), $crawler->filter('tr.js-grid-row')->count());
        $this->assertSelectorTextContains('[data-controller="datagrid-filter"] .alert-danger', 'A group of rules can have at most 10 rules.');
    }

    /**
     * Looking the product up would fail on an identifier beyond the range of its column, so the rule is reported
     * as invalid instead.
     */
    public function testProductIdentifierBeyondTheRangeOfTheDatabaseIsInvalidRule(): void
    {
        $client = $this->createLoggedInClient();

        $client->request('GET', $this->generateListPath($client), $this->composeFilter('product', 'equals', '2147483648'));

        $this->assertResponseStatusCodeSame(422);
    }

    private function requestList(): Crawler
    {
        $client = $this->createLoggedInClient();

        $crawler = $client->request('GET', $this->generateListPath($client));

        $this->assertResponseStatusCodeSame(200);

        return $crawler;
    }

    /**
     * The reviews of the domains with the reviews enabled, which are those the list shows.
     *
     * @param \Closure(\Shopsys\FrameworkBundle\Model\ProductReview\ProductReview): bool $isMatching
     * @return \Shopsys\FrameworkBundle\Model\ProductReview\ProductReview[]
     */
    private function findListedReviews(Closure $isMatching): array
    {
        $reviews = $this->em->getRepository(ProductReview::class)->findBy([
            'domainId' => $this->productReviewEnabledChecker->getEnabledDomainIds(),
        ]);

        return array_values(array_filter($reviews, $isMatching));
    }

    /**
     * @return string[]
     */
    private function getOfferedOperators(Crawler $rule): array
    {
        return $rule->filter('[data-datagrid-filter-target="operatorSelect"] option')->each(static fn (Crawler $option): string => (string)$option->attr('value'));
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\ProductReview\ProductReview[] $reviews
     */
    private function assertListsExactly(Client $client, Crawler $rows, array $reviews): void
    {
        $this->assertCount(count($reviews), $rows);

        foreach ($reviews as $review) {
            $this->assertCount(1, $rows->filter(sprintf('a[href="%s"]', $this->generateEditPath($client, $review))), sprintf('Review "%s" has to be listed.', $review->toHumanReadable()));
        }
    }
}
