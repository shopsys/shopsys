<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Unit\Model\Error;

use GraphQL\Error\CoercionError;
use GraphQL\Error\Error;
use InvalidArgumentException;
use Overblog\GraphQLBundle\Event\ErrorFormattingEvent;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrontendApiBundle\Model\Error\ErrorCodeSubscriber;
use Shopsys\FrontendApiBundle\Model\Error\InvalidArgumentUserError;

class ErrorCodeSubscriberTest extends TestCase
{
    /**
     * @return iterable<string, array{error: \GraphQL\Error\Error, expectedUserCode: string|null, expectedCode: int}>
     */
    public static function getErrorsData(): iterable
    {
        yield 'user error wrapped in coercion error' => [
            'error' => new Error(
                'Variable "$filter" got invalid value "x"; "x" is not valid UUID',
                previous: CoercionError::make('"x" is not valid UUID', null, 'x', new InvalidArgumentUserError('"x" is not valid UUID')),
            ),
            'expectedUserCode' => 'invalid-argument',
            'expectedCode' => 0,
        ];

        yield 'plain exception wrapped in coercion error' => [
            'error' => new Error(
                'Variable "$filter" got invalid value "x"; Expected type "Uuid".',
                previous: CoercionError::make('Expected type "Uuid".', null, 'x', new InvalidArgumentException('"x" is not valid UUID')),
            ),
            'expectedUserCode' => null,
            'expectedCode' => 500,
        ];

        yield 'direct user error' => [
            'error' => new Error(
                'You need to provide argument \'uuid\' or \'urlSlug\'.',
                previous: new InvalidArgumentUserError('You need to provide argument \'uuid\' or \'urlSlug\'.'),
            ),
            'expectedUserCode' => 'invalid-argument',
            'expectedCode' => 0,
        ];
    }

    #[DataProvider('getErrorsData')]
    public function testErrorExtensionsContainCodesResolvedFromPreviousErrors(
        Error $error,
        ?string $expectedUserCode,
        int $expectedCode,
    ): void {
        $event = new ErrorFormattingEvent($error, ['message' => $error->getMessage()]);

        (new ErrorCodeSubscriber())->onErrorFormatting($event);

        $extensions = $event->getFormattedError()->offsetGet('extensions');
        $this->assertSame($expectedUserCode, $extensions['userCode']);
        $this->assertSame($expectedCode, $extensions['code']);
    }
}
