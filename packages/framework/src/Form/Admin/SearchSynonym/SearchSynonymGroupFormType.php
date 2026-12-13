<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\SearchSynonym;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\Constraints\UniqueSearchSynonymPhrases;
use Shopsys\FrameworkBundle\Form\DomainType;
use Shopsys\FrameworkBundle\Form\SearchSynonymPhrasesType;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroup;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymGroupData;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;

final class SearchSynonymGroupFormType extends AbstractType
{
    public function __construct(
        private readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
    ) {
    }

    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $enabledDomainIds = $this->searchSynonymEnabledChecker->getEnabledDomainIds();

        $builder
            ->add('domainId', DomainType::class, [
                'required' => true,
                'label' => 'Domain',
                'limit_domains_by_ids' => $enabledDomainIds,
                'disabled' => $options['searchSynonymGroup'] !== null,
                'constraints' => [
                    new Constraints\Choice(choices: $enabledDomainIds, message: 'Search synonyms are not available on this domain'),
                ],
            ])
            ->add('phrases', SearchSynonymPhrasesType::class, [
                'required' => true,
                'label' => 'Phrases',
                'attr' => ['rows' => 6],
                'help' => t('One phrase per line. A phrase can have more words. Searching for any of the phrases finds the products of all phrases in the group.'),
                'constraints' => [
                    new Constraints\Count(min: 2, minMessage: 'Please enter at least two different phrases'),
                ],
            ])
            ->add('actionBar', ActionBarType::class, [
                'back_route' => 'admin_crud_search_synonym_group_list',
                'entity' => $options['searchSynonymGroup'],
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setRequired(['searchSynonymGroup'])
            ->setAllowedTypes('searchSynonymGroup', [SearchSynonymGroup::class, 'null'])
            ->setDefaults([
                'data_class' => SearchSynonymGroupData::class,
                'attr' => ['novalidate' => 'novalidate'],
                'constraints' => static fn (Options $options): array => [
                    new UniqueSearchSynonymPhrases(searchSynonymGroup: $options['searchSynonymGroup']),
                ],
            ]);
    }
}
