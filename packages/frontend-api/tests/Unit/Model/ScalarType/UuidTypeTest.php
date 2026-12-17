<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Model\ScalarType;

use GraphQL\Language\AST\StringValueNode;
use PHPUnit\Framework\TestCase;
use Shopsys\FrontendApiBundle\Model\Error\InvalidArgumentUserError;
use Shopsys\FrontendApiBundle\Model\ScalarType\UuidType;

class UuidTypeTest extends TestCase
{
    private const string VALID_UUID = '11111111-1111-4111-8111-111111111111';

    private const string INVALID_UUID = 'not-a-uuid';

    public function testParseValueReturnsValidUuid(): void
    {
        $this->assertSame(self::VALID_UUID, UuidType::parseValue(self::VALID_UUID));
    }

    public function testParseValueThrowsUserErrorForInvalidUuid(): void
    {
        $this->expectException(InvalidArgumentUserError::class);
        $this->expectExceptionMessage(sprintf('"%s" is not valid UUID', self::INVALID_UUID));

        UuidType::parseValue(self::INVALID_UUID);
    }

    public function testParseLiteralReturnsValidUuid(): void
    {
        $valueNode = new StringValueNode(['value' => self::VALID_UUID]);

        $this->assertSame(self::VALID_UUID, UuidType::parseLiteral($valueNode));
    }

    public function testParseLiteralThrowsUserErrorForInvalidUuid(): void
    {
        $valueNode = new StringValueNode(['value' => self::INVALID_UUID]);

        $this->expectException(InvalidArgumentUserError::class);
        $this->expectExceptionMessage(sprintf('"%s" is not valid UUID', self::INVALID_UUID));

        UuidType::parseLiteral($valueNode);
    }
}
