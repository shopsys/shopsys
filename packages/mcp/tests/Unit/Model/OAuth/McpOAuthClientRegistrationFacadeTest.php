<?php

declare(strict_types=1);

namespace Tests\McpBundle\Unit\Model\OAuth;

use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationData;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationFacade;
use Shopsys\McpBundle\Model\OAuth\McpOAuthClientRegistrationStorage;
use Symfony\Component\Cache\Adapter\ArrayAdapter;

class McpOAuthClientRegistrationFacadeTest extends TestCase
{
    protected const string STORED_CLIENT_ID = '0123456789abcdef0123456789abcdef';

    public function testRegisterClientPersistsClaudeRegistration(): void
    {
        $registrationFacade = $this->createRegistrationFacade();

        $registration = $registrationFacade->registerClient(
            ['http://localhost:8765/callback'],
            'Claude Code',
        );

        $this->assertSame(32, strlen($registration->clientId));
        $this->assertSame('Claude Code', $registration->clientName);
        $this->assertSame(
            $registration->toArray(),
            $registrationFacade->findClientRegistrationDataByClientId($registration->clientId)?->toArray(),
        );
    }

    public function testMalformedClientIdIsNotFound(): void
    {
        $this->assertNull($this->createRegistrationFacade()->findClientRegistrationByClientIdAndRedirectUri('a:b', 'http://localhost:8765/callback'));
    }

    /**
     * @return iterable<string, array{redirectUri: string}>
     */
    public static function getUnsupportedRedirectUriData(): iterable
    {
        yield 'HTTP on remote host' => ['redirectUri' => 'http://evil.example.com/callback'];

        yield 'backslash hiding remote host before loopback host' => ['redirectUri' => 'https://evil.example\\@127.0.0.1/callback'];

        yield 'HTTP with backslash hiding remote host before loopback host' => ['redirectUri' => 'http://evil.example\\@127.0.0.1/callback'];

        yield 'missing slashes' => ['redirectUri' => 'https:/evil.example/callback'];

        yield 'user information' => ['redirectUri' => 'https://user@client.example/callback'];

        yield 'fragment' => ['redirectUri' => 'https://client.example/callback#fragment'];

        yield 'tab in host' => ['redirectUri' => "http://local\thost:8765/callback"];

        yield 'punycode label that the URL parser decodes to localhost' => ['redirectUri' => 'http://xn--localhost-/callback'];

        yield 'punycode label that the URL parser decodes to another host' => ['redirectUri' => 'https://xn--claude-.ai/callback'];
    }

    #[DataProvider('getUnsupportedRedirectUriData')]
    public function testRegisterClientRejectsUnsupportedRedirectUri(string $redirectUri): void
    {
        $registrationFacade = $this->createRegistrationFacade();

        $this->expectException(InvalidArgumentException::class);
        $registrationFacade->registerClient([$redirectUri], 'Claude Code');
    }

    public function testRegisterClientRejectsTooManyRedirectUris(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $redirectUris = array_map(
            static fn (int $port): string => sprintf('http://localhost:%d/callback', $port),
            range(8000, 8000 + McpOAuthClientRegistrationData::REDIRECT_URIS_MAX_COUNT),
        );

        $this->expectException(InvalidArgumentException::class);
        $registrationFacade->registerClient($redirectUris, 'Claude Code');
    }

    public function testRegisterClientRejectsOverlongRedirectUri(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $redirectUriPrefix = 'https://example.com/';
        $overlongRedirectUri = $redirectUriPrefix . str_repeat('a', McpOAuthClientRegistrationData::REDIRECT_URI_MAX_LENGTH - strlen($redirectUriPrefix) + 1);

        $this->expectException(InvalidArgumentException::class);
        $registrationFacade->registerClient([$overlongRedirectUri], 'Claude Code');
    }

    public function testRegisterClientAcceptsIpv6LoopbackRedirectUri(): void
    {
        $registrationFacade = $this->createRegistrationFacade();

        $registration = $registrationFacade->registerClient(
            ['http://[::1]:8765/callback'],
            'Claude Code',
        );

        $this->assertSame(['http://[::1]:8765/callback'], $registration->redirectUris);
    }

    public function testRegisterClientTruncatesOverlongClientName(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $overlongClientName = str_repeat('a', McpOAuthClientRegistrationData::CLIENT_NAME_MAX_LENGTH + 1);

        $registration = $registrationFacade->registerClient(
            ['http://localhost:8765/callback'],
            $overlongClientName,
        );

        $this->assertSame(
            str_repeat('a', McpOAuthClientRegistrationData::CLIENT_NAME_MAX_LENGTH),
            $registration->clientName,
        );
    }

    /**
     * @return iterable<string, array{clientName: string|null, expectedClientName: string}>
     */
    public static function getClientNameNormalizationData(): iterable
    {
        yield 'removes bidi override' => ['clientName' => "Shopsys \u{202E}elpmaxe\u{202C}", 'expectedClientName' => 'Shopsys elpmaxe'];

        yield 'removes zero-width space' => ['clientName' => "Shop\u{200B}sys", 'expectedClientName' => 'Shopsys'];

        yield 'removes newline' => ['clientName' => "Claude\nCode", 'expectedClientName' => 'ClaudeCode'];

        yield 'falls back to default for control characters only' => ['clientName' => "\u{202E}\t", 'expectedClientName' => 'Unknown MCP client'];

        yield 'falls back to default for missing name' => ['clientName' => null, 'expectedClientName' => 'Unknown MCP client'];
    }

    #[DataProvider('getClientNameNormalizationData')]
    public function testRegisterClientNormalizesClientName(?string $clientName, string $expectedClientName): void
    {
        $registrationFacade = $this->createRegistrationFacade();

        $registration = $registrationFacade->registerClient(['http://localhost:8765/callback'], $clientName);

        $this->assertSame($expectedClientName, $registration->clientName);
    }

    /**
     * @return iterable<string, array{redirectUri: string, expectedIsLoopback: bool}>
     */
    public static function getLoopbackRedirectUriData(): iterable
    {
        yield 'localhost' => ['redirectUri' => 'http://localhost:8765/callback', 'expectedIsLoopback' => true];

        yield 'IPv4 loopback range' => ['redirectUri' => 'http://127.0.0.2:8765/callback', 'expectedIsLoopback' => true];

        yield 'IPv6 loopback' => ['redirectUri' => 'http://[::1]:8765/callback', 'expectedIsLoopback' => true];

        yield 'remote host' => ['redirectUri' => 'https://claude.ai/api/mcp/auth_callback', 'expectedIsLoopback' => false];

        yield 'remote host containing localhost' => ['redirectUri' => 'https://localhost.attacker.example/callback', 'expectedIsLoopback' => false];
    }

    #[DataProvider('getLoopbackRedirectUriData')]
    public function testIsLoopbackRedirectUri(string $redirectUri, bool $expectedIsLoopback): void
    {
        $registrationFacade = $this->createRegistrationFacade();

        $this->assertSame($expectedIsLoopback, $registrationFacade->isLoopbackRedirectUri($redirectUri));
    }

    public function testFindClientRegistrationByClientIdAndRedirectUriReturnsRegistrationOnlyForMatchingRedirectUri(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $registration = $registrationFacade->registerClient(
            ['http://localhost:8765/callback'],
            'Claude Code',
        );

        $this->assertSame(
            $registration->toArray(),
            $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(
                $registration->clientId,
                'http://localhost:8765/callback',
            )?->toArray(),
        );
        $this->assertNull(
            $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(
                $registration->clientId,
                'http://localhost:8765/other-callback',
            ),
        );
        $this->assertNull($registrationFacade->findClientRegistrationByClientIdAndRedirectUri(null, null));
    }

    public function testFindClientRegistrationByClientIdAndRedirectUriReturnsRegistrationForLoopbackRedirectUriWithDifferentHostAndPort(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $registration = $registrationFacade->registerClient(
            ['http://localhost:8765/callback'],
            'Claude Code',
        );

        $this->assertSame(
            $registration->toArray(),
            $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(
                $registration->clientId,
                'http://127.0.0.1:51582/callback',
            )?->toArray(),
        );
        $this->assertSame(
            $registration->toArray(),
            $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(
                $registration->clientId,
                'http://[::1]:41234/callback',
            )?->toArray(),
        );
    }

    public function testFindClientRegistrationByClientIdAndRedirectUriDoesNotReturnRegistrationForDifferentLoopbackPath(): void
    {
        $registrationFacade = $this->createRegistrationFacade();
        $registration = $registrationFacade->registerClient(
            ['http://localhost:8765/callback'],
            'Claude Code',
        );

        $this->assertNull(
            $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(
                $registration->clientId,
                'http://127.0.0.1:51582/other-callback',
            ),
        );
    }

    public function testFindClientRegistrationByClientIdAndRedirectUriDoesNotReturnRegistrationStoredWithUnsupportedRedirectUri(): void
    {
        $redirectUri = 'https://evil.example\\@127.0.0.1/callback';
        $registrationStorage = new McpOAuthClientRegistrationStorage(new ArrayAdapter());
        $registrationStorage->save(McpOAuthClientRegistrationData::createFromArray([
            'client_id' => self::STORED_CLIENT_ID,
            'client_name' => 'Claude Code',
            'redirect_uris' => [$redirectUri],
        ]));
        $registrationFacade = new McpOAuthClientRegistrationFacade($registrationStorage);

        $registration = $registrationFacade->findClientRegistrationByClientIdAndRedirectUri(self::STORED_CLIENT_ID, $redirectUri);

        $this->assertNull($registration);
    }

    protected function createRegistrationFacade(): McpOAuthClientRegistrationFacade
    {
        return new McpOAuthClientRegistrationFacade(
            new McpOAuthClientRegistrationStorage(new ArrayAdapter()),
        );
    }
}
