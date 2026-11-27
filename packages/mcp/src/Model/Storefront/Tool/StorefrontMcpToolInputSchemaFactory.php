<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool;

use GraphQL\Language\AST\ArgumentNode;
use GraphQL\Language\AST\DocumentNode;
use GraphQL\Language\AST\Node;
use GraphQL\Language\AST\NodeKind;
use GraphQL\Language\AST\ObjectFieldNode;
use GraphQL\Language\AST\VariableNode;
use GraphQL\Language\Parser;
use GraphQL\Language\Visitor;
use GraphQL\Type\Definition\EnumType;
use GraphQL\Type\Definition\InputObjectType;
use GraphQL\Type\Definition\ListOfType;
use GraphQL\Type\Definition\NonNull;
use GraphQL\Type\Definition\ScalarType;
use GraphQL\Type\Definition\Type;
use GraphQL\Type\Schema;
use GraphQL\Utils\AST;
use GraphQL\Utils\TypeInfo;
use stdClass;
use Webmozart\Assert\Assert;

class StorefrontMcpToolInputSchemaFactory
{
    /**
     * Arguments of a tool are the variables of its GraphQL operation, so a project that changes the document changes the tool input as well
     *
     * @param string[] $fixedVariableNames
     * @param array<string, string> $variableDescriptions
     * @return array<string, mixed>
     */
    public function createFromGraphqlDocument(
        Schema $schema,
        string $graphqlDocument,
        array $fixedVariableNames,
        array $variableDescriptions,
    ): array {
        $documentNode = Parser::parse($graphqlDocument);
        $operationNode = AST::getOperationAST($documentNode);
        Assert::notNull($operationNode, 'The GraphQL document of an MCP tool must contain exactly one operation.');

        $variableDescriptions += $this->getVariableDescriptionsFromSchema($schema, $documentNode);
        $properties = [];
        $requiredVariableNames = [];

        foreach ($operationNode->variableDefinitions as $variableDefinitionNode) {
            $variableName = $variableDefinitionNode->variable->name->value;

            if (in_array($variableName, $fixedVariableNames, true)) {
                continue;
            }

            $type = AST::typeFromAST($schema->getType(...), $variableDefinitionNode->type);
            Assert::notNull($type, sprintf('The type of the GraphQL variable "$%s" does not exist in the schema.', $variableName));

            $property = $this->createTypeJsonSchema($type, []);

            if (array_key_exists($variableName, $variableDescriptions)) {
                $property['description'] = $variableDescriptions[$variableName];
            }

            if ($variableDefinitionNode->defaultValue !== null) {
                $property['default'] = AST::valueFromASTUntyped($variableDefinitionNode->defaultValue);
            } elseif ($type instanceof NonNull) {
                $requiredVariableNames[] = $variableName;
            }

            $properties[$variableName] = $property;
        }

        return $this->createObjectJsonSchema($properties, $requiredVariableNames);
    }

    /**
     * GraphQL variables cannot be described, so they take the description of the argument or input field they are passed to
     *
     * @return array<string, string>
     */
    protected function getVariableDescriptionsFromSchema(Schema $schema, DocumentNode $documentNode): array
    {
        $typeInfo = new TypeInfo($schema);
        $variableDescriptions = [];

        Visitor::visit($documentNode, Visitor::visitWithTypeInfo($typeInfo, [
            NodeKind::ARGUMENT => static function (Node $argumentNode) use ($typeInfo, &$variableDescriptions): void {
                $description = $typeInfo->getArgument()?->description;

                if ($argumentNode instanceof ArgumentNode && $argumentNode->value instanceof VariableNode && $description !== null) {
                    $variableDescriptions[$argumentNode->value->name->value] ??= $description;
                }
            },
            NodeKind::OBJECT_FIELD => static function (Node $objectFieldNode) use ($typeInfo, &$variableDescriptions): void {
                $inputObjectType = Type::getNamedType($typeInfo->getParentInputType());

                if (
                    !$objectFieldNode instanceof ObjectFieldNode
                    || !$objectFieldNode->value instanceof VariableNode
                    || !$inputObjectType instanceof InputObjectType
                ) {
                    return;
                }

                $description = $inputObjectType->findField($objectFieldNode->name->value)?->description;

                if ($description !== null) {
                    $variableDescriptions[$objectFieldNode->value->name->value] ??= $description;
                }
            },
        ]));

        return $variableDescriptions;
    }

    /**
     * @param string[] $visitedInputObjectNames
     * @return array<string, mixed>
     */
    protected function createTypeJsonSchema(Type $type, array $visitedInputObjectNames): array
    {
        if ($type instanceof NonNull) {
            return $this->createTypeJsonSchema($type->getWrappedType(), $visitedInputObjectNames);
        }

        if ($type instanceof ListOfType) {
            return [
                'type' => 'array',
                'items' => $this->createTypeJsonSchema($type->getWrappedType(), $visitedInputObjectNames),
            ];
        }

        if ($type instanceof EnumType) {
            return [
                'type' => 'string',
                'enum' => array_map(static fn ($enumValue) => $enumValue->name, $type->getValues()),
            ];
        }

        if ($type instanceof InputObjectType) {
            return $this->createInputObjectJsonSchema($type, $visitedInputObjectNames);
        }

        Assert::isInstanceOf($type, ScalarType::class);

        return $this->createScalarJsonSchema($type);
    }

    /**
     * @param string[] $visitedInputObjectNames
     * @return array<string, mixed>
     */
    protected function createInputObjectJsonSchema(
        InputObjectType $inputObjectType,
        array $visitedInputObjectNames,
    ): array {
        if (in_array($inputObjectType->name, $visitedInputObjectNames, true)) {
            return ['type' => 'object'];
        }

        $visitedInputObjectNames[] = $inputObjectType->name;
        $properties = [];
        $requiredFieldNames = [];

        foreach ($inputObjectType->getFields() as $field) {
            $property = $this->createTypeJsonSchema($field->getType(), $visitedInputObjectNames);

            if ($field->description !== null) {
                $property['description'] = $field->description;
            }

            if ($field->getType() instanceof NonNull && !$field->defaultValueExists()) {
                $requiredFieldNames[] = $field->name;
            }

            $properties[$field->name] = $property;
        }

        return $this->createObjectJsonSchema($properties, $requiredFieldNames);
    }

    /**
     * @return array<string, mixed>
     */
    protected function createScalarJsonSchema(ScalarType $scalarType): array
    {
        return match ($scalarType->name) {
            Type::INT => ['type' => 'integer'],
            Type::FLOAT => ['type' => 'number'],
            Type::BOOLEAN => ['type' => 'boolean'],
            'Uuid' => ['type' => 'string', 'format' => 'uuid'],
            'DateTime' => ['type' => 'string', 'format' => 'date-time'],
            'Money' => ['type' => 'string', 'pattern' => '^-?\d+(\.\d+)?$'],
            default => ['type' => 'string'],
        };
    }

    /**
     * @param array<string, array<string, mixed>> $properties
     * @param string[] $requiredPropertyNames
     * @return array<string, mixed>
     */
    protected function createObjectJsonSchema(array $properties, array $requiredPropertyNames): array
    {
        $jsonSchema = [
            'type' => 'object',
            // an empty PHP array would be encoded as a JSON list, which is not a valid list of properties
            'properties' => $properties === [] ? new stdClass() : $properties,
            'additionalProperties' => false,
        ];

        if ($requiredPropertyNames !== []) {
            $jsonSchema['required'] = $requiredPropertyNames;
        }

        return $jsonSchema;
    }
}
