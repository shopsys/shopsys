<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Search;

use Override;
use Ramsey\Uuid\Uuid;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\Condition;
use Shopsys\AdministrationBundle\Component\Datagrid\Condition\ConditionInterface;
use Shopsys\AdministrationBundle\Component\Datagrid\Path\PathValueTypeEnum;
use Shopsys\AdministrationBundle\Component\Datagrid\State\DatagridSearchInterface;

/**
 * The quick search of one datagrid, the words of one text searched in the fields declared `searchable`.
 */
final readonly class QuickSearch implements DatagridSearchInterface
{
    /**
     * @param string|null $term The submitted text, null when nothing was searched for
     * @param list<\Shopsys\AdministrationBundle\Component\Datagrid\Search\SearchedPath> $searchedPaths
     */
    public function __construct(
        public string $formName,
        public ?string $term,
        public array $searchedPaths,
    ) {
    }

    #[Override]
    public function isActive(): bool
    {
        return $this->term !== null;
    }

    /**
     * The labels of the searched fields for the placeholder of the input. A field searched in several paths is named
     * once.
     *
     * @return string[]
     */
    public function getLabels(): array
    {
        return array_values(array_unique(array_map(
            static fn (SearchedPath $searchedPath): string => $searchedPath->label,
            $this->searchedPaths,
        )));
    }

    /**
     * The term is split into words at whitespace, and every word has to match some searched path, each word possibly
     * another one, see `createComparison()`. "Kalenkov Nina" searched in the last and the first name:
     *
     *     andX(
     *         orX(contains(lastName, "Kalenkov"), contains(firstName, "Kalenkov")),
     *         orX(contains(lastName, "Nina"), contains(firstName, "Nina")),
     *     )
     *
     * A word with no path left finds nothing.
     */
    #[Override]
    public function createCondition(): ?ConditionInterface
    {
        if ($this->term === null) {
            return null;
        }

        return Condition::andX(...array_map(
            $this->createWordCondition(...),
            preg_split('/\s+/u', $this->term, flags: PREG_SPLIT_NO_EMPTY),
        ));
    }

    private function createWordCondition(string $word): ConditionInterface
    {
        $comparisons = [];

        foreach ($this->searchedPaths as $searchedPath) {
            $comparison = $this->createComparison($searchedPath, $word);

            if ($comparison !== null) {
                $comparisons[] = $comparison;
            }
        }

        return Condition::orX(...$comparisons);
    }

    /**
     * Null skips the path:
     *
     * - a path leading to a UUID equals the word;
     * - a path leading to a UUID is skipped when the word is no UUID, as the database refuses to compare the two;
     * - any other path contains the word.
     */
    private function createComparison(SearchedPath $searchedPath, string $word): ?ConditionInterface
    {
        if ($searchedPath->valueType !== PathValueTypeEnum::GUID) {
            return Condition::contains($searchedPath->path, $word);
        }

        if (Uuid::isValid($word) === false) {
            return null;
        }

        // the canonical form, as the database refuses a prefix like "urn:uuid:" that the validation accepts
        return Condition::equals($searchedPath->path, Uuid::fromString($word)->toString());
    }
}
