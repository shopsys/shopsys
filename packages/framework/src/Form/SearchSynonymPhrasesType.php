<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form;

use Override;
use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhraseHelper;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\CallbackTransformer;
use Symfony\Component\Form\Extension\Core\Type\TextareaType;
use Symfony\Component\Form\FormBuilderInterface;

/**
 * Phrases of a search synonym group as a textarea with one phrase per line
 */
final class SearchSynonymPhrasesType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder->addModelTransformer(new CallbackTransformer(
            static fn (?array $phrases): string => implode("\n", $phrases ?? []),
            static fn (?string $phrasesText): array => ExtendedClassNameResolver::resolve(SearchSynonymPhraseHelper::class)::normalizePhrases(
                preg_split('/\R/u', $phrasesText ?? ''),
            ),
        ));
    }

    #[Override]
    public function getParent(): string
    {
        return TextareaType::class;
    }
}
