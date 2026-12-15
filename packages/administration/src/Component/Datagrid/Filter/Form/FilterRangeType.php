<?php

declare(strict_types=1);

namespace Shopsys\AdministrationBundle\Component\Datagrid\Filter\Form;

use DateTimeInterface;
use Override;
use Shopsys\FrameworkBundle\Component\Money\Money;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints\Callback;
use Symfony\Component\Validator\Context\ExecutionContextInterface;

/**
 * The pair of bounds of an operation comparing a range (`between`) — two inputs of the value type of the filter.
 * A range missing one of its bounds is an error, it would narrow nothing and list more than the administrator asked for.
 */
final class FilterRangeType extends AbstractType
{
    #[Override]
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('from', $options['entry_type'], array_replace($options['entry_options'], ['label' => t('From')]))
            ->add('to', $options['entry_type'], array_replace($options['entry_options'], ['label' => t('To')]));
    }

    #[Override]
    public function configureOptions(OptionsResolver $resolver): void
    {
        $resolver
            ->setRequired('entry_type')
            ->setAllowedTypes('entry_type', 'string')
            ->setDefaults([
                'entry_options' => [],
                'label' => false,
                'constraints' => [
                    new Callback(callback: $this->validateBothBoundsFilled(...)),
                    new Callback(callback: $this->validateBoundsInOrder(...)),
                ],
                // a compound form passes its errors to its parent by default, here up to the whole filter; the error
                // of a range stays at its rule instead, so that the administrator knows which of the rules to correct
                'error_bubbling' => false,
            ])
            ->setAllowedTypes('entry_options', 'array');
    }

    /**
     * A range missing both bounds is a rule without a value, which narrows nothing as any other.
     */
    private function validateBothBoundsFilled(mixed $bounds, ExecutionContextInterface $context): void
    {
        $filledBounds = is_array($bounds) ? array_filter(
            [$bounds['from'] ?? null, $bounds['to'] ?? null],
            static fn (mixed $bound): bool => $bound !== null && $bound !== '',
        ) : [];

        if (count($filledBounds) !== 1) {
            return;
        }

        $context->buildViolation(t('Fill in both bounds of the range.', [], Translator::VALIDATOR_TRANSLATION_DOMAIN))
            ->addViolation();
    }

    /**
     * Only numbers, money and dates are compared, the order of values of other types (a text by its collation) is
     * known to the database alone. Equal bounds are a range of one value, as one day.
     */
    private function validateBoundsInOrder(mixed $bounds, ExecutionContextInterface $context): void
    {
        $from = is_array($bounds) ? $bounds['from'] ?? null : null;
        $to = is_array($bounds) ? $bounds['to'] ?? null : null;

        $isFromGreater = match (true) {
            (is_int($from) || is_float($from)) && (is_int($to) || is_float($to)),
            $from instanceof DateTimeInterface && $to instanceof DateTimeInterface => $from > $to,
            $from instanceof Money && $to instanceof Money => $from->isGreaterThan($to),
            default => false,
        };

        if ($isFromGreater === false) {
            return;
        }

        $context->buildViolation(t('The From bound of the range must not be greater than the To bound.', [], Translator::VALIDATOR_TRANSLATION_DOMAIN))
            ->addViolation();
    }
}
