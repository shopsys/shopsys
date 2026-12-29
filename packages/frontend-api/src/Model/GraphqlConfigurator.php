<?php

declare(strict_types=1);

namespace Shopsys\FrontendApiBundle\Model;

use GraphQL\GraphQL;
use GraphQL\Type\Definition\FieldDefinition;
use GraphQL\Type\Definition\InputObjectType;
use GraphQL\Type\Definition\ListOfType;
use GraphQL\Type\Definition\NonNull;
use GraphQL\Type\Definition\Type;
use GraphQL\Validator\DocumentValidator;
use GraphQL\Validator\Rules\QueryComplexity;
use Shopsys\FrontendApiBundle\Component\GraphQL\ConnectionAwareQueryComplexity;
use Shopsys\FrontendApiBundle\Model\ScalarType\StringType;

class GraphqlConfigurator
{
    public function __construct(
        protected readonly int $maxQueryComplexity,
    ) {
    }

    public function applyExtraConfiguration(): void
    {
        $this->overrideStandardTypes();
        $this->overrideDefaultArgsMapper();
        $this->overrideQueryComplexityRule();
    }

    protected function overrideStandardTypes(): void
    {
        $types = Type::getStandardTypes();

        // Prevents multiple overriding in tests as standard types stays overridden even on new booted kernel
        if ($types[Type::STRING] instanceof StringType) {
            return;
        }

        GraphQL::overrideStandardTypes([
            Type::STRING => new StringType(),
        ]);
    }

    protected function overrideDefaultArgsMapper(): void
    {
        GraphQL::setDefaultArgsMapper(function (array $args, FieldDefinition $fieldDefinition): array {
            foreach ($fieldDefinition->args as $argument) {
                if (!array_key_exists($argument->name, $args)) {
                    continue;
                }

                $argumentType = $argument->getType();

                // Resolvers pass required arguments to parameters typed as string, so null would end with a TypeError.
                if ($args[$argument->name] === '' && $argumentType instanceof NonNull) {
                    continue;
                }

                $args[$argument->name] = $this->convertBlankStringsToNull($args[$argument->name], $argumentType);
            }

            return $args;
        });
    }

    protected function convertBlankStringsToNull(mixed $value, Type $type): mixed
    {
        $nullableType = Type::getNullableType($type);

        if ($value === '' && $nullableType->toString() === Type::STRING) {
            return null;
        }

        if (!is_array($value)) {
            return $value;
        }

        if ($nullableType instanceof ListOfType) {
            return array_map(
                fn (mixed $item): mixed => $this->convertBlankStringsToNull($item, $nullableType->getWrappedType()),
                $value,
            );
        }

        if ($nullableType instanceof InputObjectType) {
            foreach ($nullableType->getFields() as $fieldName => $inputField) {
                if (array_key_exists($fieldName, $value)) {
                    $value[$fieldName] = $this->convertBlankStringsToNull($value[$fieldName], $inputField->getType());
                }
            }
        }

        return $value;
    }

    protected function overrideQueryComplexityRule(): void
    {
        $queryComplexityRule = DocumentValidator::getRule(QueryComplexity::class);

        if (
            $queryComplexityRule instanceof ConnectionAwareQueryComplexity
            && $queryComplexityRule->getMaxQueryComplexity() === $this->maxQueryComplexity
        ) {
            return;
        }

        DocumentValidator::addRule(new ConnectionAwareQueryComplexity($this->maxQueryComplexity));
    }
}
