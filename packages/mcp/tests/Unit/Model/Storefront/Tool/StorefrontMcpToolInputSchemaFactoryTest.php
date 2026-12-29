<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Model\Storefront\Tool;

use GraphQL\Type\Schema;
use GraphQL\Utils\BuildSchema;
use PHPUnit\Framework\TestCase;
use Shopsys\McpBundle\Model\Storefront\Tool\StorefrontMcpToolInputSchemaFactory;
use stdClass;

class StorefrontMcpToolInputSchemaFactoryTest extends TestCase
{
    protected const string SCHEMA = <<<'GRAPHQL'
scalar Uuid

enum OrderingEnum {
  NAME
  PRICE
}

input FilterInput {
  "Only in stock filter"
  onlyInStock: Boolean
  brands: [Uuid!]
}

input SearchInput {
  search: String!
  userIdentifier: Uuid!
}

input CategoryInput {
  name: String!
  parent: CategoryInput
}

type Query {
  products(
    searchInput: SearchInput!
    filter: FilterInput
    "Ordering of products"
    orderingMode: OrderingEnum
    first: Int
  ): [String!]!
  categories(category: CategoryInput): [String!]!
  cart: String
}
GRAPHQL;

    public function testVariablesOfOperationBecomeArgumentsOfTool(): void
    {
        $inputSchema = $this->createInputSchema(
            'query Products($search: String!, $onlyInStock: Boolean, $orderingMode: OrderingEnum, $first: Int = 10, $userIdentifier: Uuid!) {
                products(searchInput: {search: $search, userIdentifier: $userIdentifier}, filter: {onlyInStock: $onlyInStock}, orderingMode: $orderingMode, first: $first)
            }',
            ['userIdentifier'],
            ['search' => 'Searched phrase'],
        );

        $this->assertSame([
            'type' => 'object',
            'properties' => [
                'search' => ['type' => 'string', 'description' => 'Searched phrase'],
                'onlyInStock' => ['type' => 'boolean', 'description' => 'Only in stock filter'],
                'orderingMode' => ['type' => 'string', 'enum' => ['NAME', 'PRICE'], 'description' => 'Ordering of products'],
                'first' => ['type' => 'integer', 'default' => 10],
            ],
            'additionalProperties' => false,
            'required' => ['search'],
        ], $inputSchema);
    }

    public function testInputObjectVariableIsDescribedByItsFields(): void
    {
        $inputSchema = $this->createInputSchema(
            'query Products($searchInput: SearchInput!, $filter: FilterInput) { products(searchInput: $searchInput, filter: $filter) }',
        );

        $this->assertSame([
            'type' => 'object',
            'properties' => [
                'onlyInStock' => ['type' => 'boolean', 'description' => 'Only in stock filter'],
                'brands' => ['type' => 'array', 'items' => ['type' => 'string', 'format' => 'uuid']],
            ],
            'additionalProperties' => false,
        ], $inputSchema['properties']['filter']);
        $this->assertSame(['search', 'userIdentifier'], $inputSchema['properties']['searchInput']['required']);
    }

    public function testRecursiveInputObjectIsDescribedOnlyToItsFirstRepetition(): void
    {
        $inputSchema = $this->createInputSchema('query Categories($category: CategoryInput) { categories(category: $category) }');

        $this->assertSame(['type' => 'object'], $inputSchema['properties']['category']['properties']['parent']);
    }

    public function testOperationWithoutVariablesHasObjectOfProperties(): void
    {
        $inputSchema = $this->createInputSchema('query Cart { cart }');

        $this->assertEquals(new stdClass(), $inputSchema['properties']);
        $this->assertSame('{}', json_encode($inputSchema['properties'], JSON_THROW_ON_ERROR));
    }

    /**
     * @param string[] $fixedVariableNames
     * @param array<string, string> $variableDescriptions
     * @return array<string, mixed>
     */
    protected function createInputSchema(
        string $graphqlDocument,
        array $fixedVariableNames = [],
        array $variableDescriptions = [],
    ): array {
        return (new StorefrontMcpToolInputSchemaFactory())->createFromGraphqlDocument(
            $this->createSchema(),
            $graphqlDocument,
            $fixedVariableNames,
            $variableDescriptions,
        );
    }

    protected function createSchema(): Schema
    {
        return BuildSchema::build(self::SCHEMA);
    }
}
