<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Model;

use GraphQL\GraphQL;
use GraphQL\Type\Definition\CustomScalarType;
use GraphQL\Type\Definition\InputObjectType;
use GraphQL\Type\Definition\ObjectType;
use GraphQL\Type\Definition\Type;
use GraphQL\Type\Schema;
use PHPUnit\Framework\TestCase;
use Shopsys\FrontendApiBundle\Model\GraphqlConfigurator;

class GraphqlConfiguratorTest extends TestCase
{
    public function testBlankStringsInListAreConvertedToNull(): void
    {
        $resolvedInput = $this->getInputPassedToResolver([
            'names' => ['  ', 'John'],
            'password' => 'secret',
        ]);

        $this->assertSame([null, 'John'], $resolvedInput['names']);
    }

    public function testBlankPasswordIsNotConvertedToNull(): void
    {
        $resolvedInput = $this->getInputPassedToResolver([
            'names' => ['John'],
            'password' => '',
        ]);

        $this->assertSame('', $resolvedInput['password']);
    }

    /**
     * @param array{names: string[], password: string} $input
     * @return array{names: array<string|null>, password: string|null}
     */
    private function getInputPassedToResolver(array $input): array
    {
        (new GraphqlConfigurator(1000))->applyExtraConfiguration();

        $resolvedInput = null;
        $inputType = new InputObjectType([
            'name' => 'TestInput',
            'fields' => [
                'names' => Type::nonNull(Type::listOf(Type::nonNull(Type::string()))),
                'password' => Type::nonNull(new CustomScalarType([
                    'name' => 'Password',
                    'serialize' => static fn (mixed $value): mixed => $value,
                ])),
            ],
        ]);
        $schema = new Schema([
            'query' => new ObjectType([
                'name' => 'Query',
                'fields' => [
                    'test' => [
                        'type' => Type::boolean(),
                        'args' => ['input' => Type::nonNull($inputType)],
                        'resolve' => static function (mixed $rootValue, array $args) use (&$resolvedInput): bool {
                            $resolvedInput = $args['input'];

                            return true;
                        },
                    ],
                ],
            ]),
        ]);

        $result = GraphQL::executeQuery(
            $schema,
            'query ($input: TestInput!) { test(input: $input) }',
            variableValues: ['input' => $input],
        );

        $this->assertSame([], $result->errors);

        return $resolvedInput;
    }
}
