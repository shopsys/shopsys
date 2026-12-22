<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Form;

use Override;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\CollectionType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormEvent;
use Symfony\Component\Form\FormEvents;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\OptionsResolver;

final class InteractiveCollectionType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        if ($options['sortable']) {
            // runs before the collection resizing so the entries are bound in the submitted (dragged) order
            $builder->addEventListener(FormEvents::PRE_SUBMIT, $this->reindexSubmittedEntries(...), 1);
        }
    }

    #[Override]
    public function buildView(FormView $view, FormInterface $form, array $options): void
    {
        $view->vars['add_label'] = $options['add_label'];
        $view->vars['empty_message'] = $options['empty_message'];
        $view->vars['sortable'] = $options['sortable'];
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setDefaults([
                'allow_add' => true,
                'allow_delete' => true,
                'error_bubbling' => false,
                'add_label' => t('Add item'),
                'empty_message' => null,
                'sortable' => false,
            ])
            ->setAllowedTypes('add_label', 'string')
            ->setAllowedTypes('empty_message', ['string', 'null'])
            ->setAllowedTypes('sortable', 'bool');
    }

    #[Override]
    public function getParent(): string
    {
        return CollectionType::class;
    }

    private function reindexSubmittedEntries(FormEvent $event): void
    {
        $submittedEntries = $event->getData();

        if (is_array($submittedEntries)) {
            $event->setData(array_values($submittedEntries));
        }
    }
}
