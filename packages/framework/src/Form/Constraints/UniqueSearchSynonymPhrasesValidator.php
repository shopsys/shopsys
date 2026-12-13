<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Constraints;

use Override;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupFacade;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhraseHelper;
use Symfony\Component\Validator\Constraint;
use Symfony\Component\Validator\ConstraintValidator;
use Symfony\Component\Validator\Exception\UnexpectedTypeException;
use Symfony\Component\Validator\Exception\UnexpectedValueException;

class UniqueSearchSynonymPhrasesValidator extends ConstraintValidator
{
    public function __construct(
        protected readonly SearchSynonymGroupFacade $searchSynonymGroupFacade,
    ) {
    }

    #[Override]
    public function validate(mixed $value, Constraint $constraint): void
    {
        if (!$constraint instanceof UniqueSearchSynonymPhrases) {
            throw new UnexpectedTypeException($constraint, UniqueSearchSynonymPhrases::class);
        }

        if (!$value instanceof SearchSynonymGroupData) {
            throw new UnexpectedValueException($value, SearchSynonymGroupData::class);
        }

        if ($value->domainId === null) {
            return;
        }

        $usedPhrasesIndexedByGroupId = $this->searchSynonymGroupFacade->getPhrasesUsedInOtherGroupsIndexedByGroupId(
            $value->domainId,
            ExtendedClassNameResolver::resolve(SearchSynonymPhraseHelper::class)::normalizePhrases($value->phrases),
            $constraint->searchSynonymGroup?->getId(),
        );

        // the ID of the other group is the cause, so the administration can link to the group
        foreach ($usedPhrasesIndexedByGroupId as $searchSynonymGroupId => $usedPhrases) {
            $this->context->buildViolation($constraint->message)
                ->setParameter('{{ phrases }}', '"' . implode('", "', $usedPhrases) . '"')
                ->setCause($searchSynonymGroupId)
                ->atPath('phrases')
                ->addViolation();
        }
    }
}
