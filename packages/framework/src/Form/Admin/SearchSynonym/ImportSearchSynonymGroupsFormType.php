<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form\Admin\SearchSynonym;

use Override;
use Shopsys\FormTypesBundle\ActionBarType;
use Shopsys\FrameworkBundle\Form\BasicFileUploadType;
use Shopsys\FrameworkBundle\Form\Constraints\MustUploadFile;
use Shopsys\FrameworkBundle\Form\DomainType;
use Shopsys\FrameworkBundle\Model\SearchSynonym\Import\SearchSynonymGroupImportModeEnum;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymEnabledChecker;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints;

final class ImportSearchSynonymGroupsFormType extends AbstractType
{
    public function __construct(
        private readonly SearchSynonymEnabledChecker $searchSynonymEnabledChecker,
        private readonly SearchSynonymGroupImportModeEnum $searchSynonymGroupImportModeEnum,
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
                'info_text' => t('CSV file in UTF-8 encoding without a header, the format of the export: one synonym group per line with its phrases in columns.'),
                'file_constraints' => [
                    new Constraints\File(
                        maxSize: '2M',
                        extensions: ['csv' => ['text/csv', 'text/plain']],
                        maxSizeMessage: 'Uploaded file is too large ({{ size }} {{ suffix }}). '
                            . 'Maximum size of an file is {{ limit }} {{ suffix }}.',
                    ),
                ],
            ])
            ->add('mode', ChoiceType::class, [
                'required' => true,
                'label' => 'Import mode',
                'expanded' => true,
                'choices' => $this->searchSynonymGroupImportModeEnum->getAllIndexedByTranslations(),
                'help' => t('Smart update adds the missing phrases to the existing groups and creates the other groups, nothing is deleted and invalid rows are skipped. Replace all deletes all synonym groups of the domain and creates the groups of the file, nothing is replaced when any row is invalid. Export the groups first to have a backup.'),
                'constraints' => [
                    new Constraints\Choice(choices: $this->searchSynonymGroupImportModeEnum->getAllCases(), message: 'Please select valid import mode'),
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
