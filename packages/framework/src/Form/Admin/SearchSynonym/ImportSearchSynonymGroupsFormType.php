<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\SearchSynonym;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\BasicFileUploadType;
use Shopsys\FrameworkBundle\Form\Constraints\MustUploadFile;
use Shopsys\FrameworkBundle\Form\DomainType;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;

final class ImportSearchSynonymGroupsFormType extends AbstractType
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
                'constraints' => [
                    new Constraints\Choice(choices: $enabledDomainIds, message: 'Search synonyms are not available on this domain'),
                ],
            ])
            ->add('csvFile', BasicFileUploadType::class, [
                'required' => true,
                'label' => 'CSV file',
                'constraints' => [
                    new MustUploadFile(message: 'Please upload a CSV file'),
                ],
                'info_text' => t('CSV file in UTF-8 encoding without a header, the format of the export: one synonym group per line with its phrases in columns. A row with phrases of an existing group adds the missing phrases to it, other rows create new groups. Nothing is deleted and invalid rows are skipped.'),
                'file_constraints' => [
                    new Constraints\File(
                        maxSize: '2M',
                        extensions: ['csv' => ['text/csv', 'text/plain']],
                        maxSizeMessage: 'Uploaded file is too large ({{ size }} {{ suffix }}). '
                            . 'Maximum size of an file is {{ limit }} {{ suffix }}.',
                    ),
                ],
            ])
            ->add('actionBar', ActionBarType::class, [
                'back_route' => 'admin_crud_search_synonym_group_list',
                'save_label' => t('Import'),
            ]);
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver->setDefaults([
            'attr' => ['novalidate' => 'novalidate'],
        ]);
    }
}
