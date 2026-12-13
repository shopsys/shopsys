<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Constraints;

use Override;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Symfony\Component\Validator\Attribute\HasNamedArguments;
use Symfony\Component\Validator\Constraint;

class UniqueSearchSynonymPhrases extends Constraint
{
    /**
     * @param array<string>|null $groups
     */
    #[HasNamedArguments]
    public function __construct(
        public string $message = 'Phrases {{ phrases }} are already used in another synonym group on this domain.',
        public ?SearchSynonymGroup $searchSynonymGroup = null,
        ?array $groups = null,
        mixed $payload = null,
    ) {
        parent::__construct(null, $groups, $payload);
    }

    /**
     * {@inheritdoc}
     */
    #[Override]
    public function getTargets(): string|array
    {
        return self::CLASS_CONSTRAINT;
    }
}
