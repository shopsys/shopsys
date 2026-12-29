<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Model\OAuth;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\McpBundle\Model\OAuth\McpOAuthPkceValidator;

class McpOAuthPkceValidatorTest extends TestCase
{
    protected const string CODE_VERIFIER = 'dBjftJeZ4CVP-mJ92K9qpXkEUqRwgjbI3rG0JnjTFr8';
    protected const string S256_CODE_CHALLENGE = 'SkY9mWIqvOr4SC2zuezLd8bHktC7EH0WWqKCyBkiCVk';

    #[DataProvider('codeVerifierProvider')]
    public function testIsValidCodeVerifier(string $codeVerifier, string $codeChallenge, bool $expectedIsValid): void
    {
        $pkceValidator = new McpOAuthPkceValidator();

        $this->assertSame($expectedIsValid, $pkceValidator->isValidCodeVerifier($codeVerifier, $codeChallenge));
    }

    /**
     * @return iterable<string, array{string, string, bool}>
     */
    public static function codeVerifierProvider(): iterable
    {
        yield 'matching S256 challenge' => [self::CODE_VERIFIER, self::S256_CODE_CHALLENGE, true];

        yield 'different verifier' => ['another-verifier', self::S256_CODE_CHALLENGE, false];

        yield 'plain challenge equal to verifier' => [self::CODE_VERIFIER, self::CODE_VERIFIER, false];

        yield 'padded challenge' => [self::CODE_VERIFIER, self::S256_CODE_CHALLENGE . '=', false];
    }
}
