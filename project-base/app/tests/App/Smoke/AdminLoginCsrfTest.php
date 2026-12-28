<?php

declare(strict_types=1);

namespace Tests\App\Smoke;

use Override;
use Symfony\Component\Security\Core\Exception\InvalidCsrfTokenException;
use Symfony\Component\Security\Http\SecurityRequestAttributes;
use Tests\App\Test\ApplicationTestCase;
use Tests\App\Test\Client;

final class AdminLoginCsrfTest extends ApplicationTestCase
{
    #[Override]
    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();

        // data providers of other smoke tests leave the kernel booted, which would prevent the client from being created
        self::ensureKernelShutdown();
    }

    public function testLoginWithoutTokenIsRefused(): void
    {
        $client = $this->configureCurrentClient(null, null);

        $this->submitLogin($client, []);
        $this->assertLoginIsRefusedAndNextAttemptSucceeds($client);
    }

    public function testLoginWithTokenOfAnotherSessionIsRefused(): void
    {
        $client = $this->configureCurrentClient(null, null);
        $tokenOfAnotherSession = $this->getTokenFromLoginPage($client);
        // the client does not reboot the kernel, so clearing cookies alone would keep the same session
        $client->getRequest()->getSession()->invalidate();
        $client->getCookieJar()->clear();

        $this->submitLogin($client, ['_token' => $tokenOfAnotherSession]);
        $this->assertLoginIsRefusedAndNextAttemptSucceeds($client);
    }

    private function assertLoginIsRefusedAndNextAttemptSucceeds(Client $client): void
    {
        $authenticationError = $client->getRequest()->getSession()->get(SecurityRequestAttributes::AUTHENTICATION_ERROR);
        $this->assertInstanceOf(InvalidCsrfTokenException::class, $authenticationError);
        $this->assertCount(1, $client->followRedirect()->filter('.alert-danger'));
        $this->assertSame(302, $this->getDashboardStatusCode($client));

        $this->submitLogin($client, ['_token' => $this->getTokenFromLoginPage($client)]);
        $this->assertSame(200, $this->getDashboardStatusCode($client));
    }

    private function getTokenFromLoginPage(Client $client): string
    {
        $crawler = $client->request('GET', '/admin/');

        return (string)$crawler->filter('input[name="admin_login_form[_token]"]')->attr('value');
    }

    /**
     * @param array<string, string> $tokenData
     */
    private function submitLogin(Client $client, array $tokenData): void
    {
        $client->request('POST', '/admin/login-check/', [
            'admin_login_form' => ['username' => 'admin', 'password' => 'admin123'] + $tokenData,
        ]);
    }

    private function getDashboardStatusCode(Client $client): int
    {
        $client->request('GET', '/admin/dashboard/');

        return $client->getResponse()->getStatusCode();
    }
}
