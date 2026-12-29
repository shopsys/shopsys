<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\Administrator\TwoFactorAuthentication;

use App\Model\Administrator\Administrator;
use App\Model\Administrator\AdministratorTwoFactorAuthenticationFacade;
use DateTimeImmutable;
use OTPHP\TOTP;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use Shopsys\FrameworkBundle\Component\Localization\DisplayTimeZoneProviderInterface;
use Shopsys\FrameworkBundle\Model\Administrator\TwoFactorAuthentication\AdministratorTwoFactorAuthenticationRequirementFacade;
use Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpTokenFacade;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Clock\DatePoint;
use Symfony\Component\Console\Tester\CommandTester;
use Tests\App\Test\ApplicationTestCase;
use Tests\App\Test\Client;

final class AdministratorTwoFactorAuthenticationRequirementTest extends ApplicationTestCase
{
    private const string PASSWORD = 'admin123';
    private const string LOGIN_URL = '/admin/';
    private const string DASHBOARD_URL = '/admin/dashboard/';
    private const string SETTING_URL = '/admin/superadmin/two-factor-authentication/';
    private const string SETUP_URL = '/admin/two-factor-authentication-setup/';
    private const string DISABLE_URL = '/admin/administrator/disable-two-factor-authentication/';

    /**
     * @inject
     */
    private AdministratorTwoFactorAuthenticationRequirementFacade $administratorTwoFactorAuthenticationRequirementFacade;

    /**
     * @inject
     */
    private AdministratorTwoFactorAuthenticationFacade $administratorTwoFactorAuthenticationFacade;

    /**
     * @inject
     */
    private AdministratorMcpTokenFacade $administratorMcpTokenFacade;

    /**
     * @inject
     */
    private DisplayTimeZoneProviderInterface $displayTimeZoneProvider;

    #[Override]
    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();

        // other tests may leave the kernel booted, which would prevent the client from being created
        self::ensureKernelShutdown();
    }

    public function testAdministrationWorksWithoutWarningWhenNotRequired(): void
    {
        $client = $this->logIn('admin');

        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));
        $this->assertStringNotContainsString('my-account', $this->getWarnings($client));
    }

    public function testAdministratorIsWarnedBeforeTheDate(): void
    {
        $requiredFrom = $this->createDate('+3 days midnight');
        $this->administratorTwoFactorAuthenticationRequirementFacade->setRequiredFrom($requiredFrom);
        $client = $this->logIn('admin');

        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));
        $this->assertStringContainsString($requiredFrom->format('j. n. Y'), $this->getWarnings($client));
        $this->assertStringContainsString('my-account', $this->getWarnings($client));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function blockedUrlProvider(): iterable
    {
        yield 'dashboard' => [self::DASHBOARD_URL];

        yield 'own account' => ['/admin/administrator/my-account/'];

        yield 'file manager' => ['/admin/media/'];
    }

    #[DataProvider('blockedUrlProvider')]
    public function testLoggedAdministratorCanOnlySetUpSinceTheDate(string $url): void
    {
        $client = $this->logIn('admin');
        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));

        $this->requireSinceNow();

        $this->assertRedirectedTo(self::SETUP_URL, $client, $url);

        $client->xmlHttpRequest('GET', $url);
        $this->assertResponseStatusCodeSame(403);
    }

    public function testAdministratorWithTwoFactorAuthenticationIsNotAffected(): void
    {
        $client = $this->logIn('admin');
        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByEmail($this->getAdministrator('admin'));

        $this->requireSinceNow();

        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));
    }

    public function testMcpTokenIsRefusedSinceTheDate(): void
    {
        $client = $this->configureCurrentClient(null, null);
        $token = $this->administratorMcpTokenFacade->issueManualTokenForAdministrator($this->getAdministrator('admin'))->getTokenString();
        $this->assertNotContains($this->getMcpStatusCode($client, $token), [401, 403]);

        $this->requireSinceNow();

        $this->assertSame(403, $this->getMcpStatusCode($client, $token));
    }

    public function testAdministratorCanLogOutSinceTheDate(): void
    {
        $this->requireSinceNow();
        $client = $this->logIn('admin');
        $crawler = $client->request('GET', self::SETUP_URL);

        $client->click($crawler->filter('a[href*="/logout/"]')->link());

        $this->assertRedirectedTo(self::LOGIN_URL, $client, self::SETUP_URL);
    }

    public function testAdministratorContinuesAfterSetUp(): void
    {
        $this->requireSinceNow();
        $client = $this->logIn('admin');

        $crawler = $client->request('GET', self::SETUP_URL);
        $crawler = $client->click($crawler->filter('a[href*="google_auth"]')->link());
        $crawler = $client->submit($crawler->filter('form[name="formSendEmail"]')->form());
        $client->submit($crawler->filter('form[name="form"]')->form(), [
            'form[code]' => (string)$this->getAdministrator('admin')->getEmailAuthCode(),
        ]);
        $crawler = $client->followRedirect();
        $client->submit($crawler->filter('form[name="form"]')->form(), ['form[code]' => $this->getApplicationCode('admin')]);

        $this->assertTrue($this->getAdministrator('admin')->isGoogleAuthenticatorEnabled());
        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));
    }

    public function testDisablingLeadsBackToSetUp(): void
    {
        $client = $this->logIn('admin');
        $administrator = $this->getAdministrator('admin');
        $this->enableApplication($administrator);
        $this->requireSinceNow();

        $crawler = $client->request('GET', self::DISABLE_URL . $administrator->getId());
        $client->submit($crawler->filter('form[name="form"]')->form(), ['form[code]' => $this->getApplicationCode('admin')]);

        $this->assertFalse($this->getAdministrator('admin')->isEnabledTwoFactorAuth());
        $this->assertRedirectedTo(self::SETUP_URL, $client, self::DASHBOARD_URL);
    }

    public function testSuperadminCanTurnOnRequirementOnlyWithOwnTwoFactorAuthentication(): void
    {
        $client = $this->logIn('superadmin');

        $this->submitRequiredFrom($client, '01.02.2030');
        $this->assertNull($this->administratorTwoFactorAuthenticationRequirementFacade->getRequiredFrom());

        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByEmail($this->getAdministrator('superadmin'));

        $this->submitRequiredFrom($client, '01.02.2030');
        $this->assertEquals(
            $this->createDate('2030-02-01 00:00:00'),
            $this->administratorTwoFactorAuthenticationRequirementFacade->getRequiredFrom(),
        );

        $this->submitRequiredFrom($client, '');
        $this->assertNull($this->administratorTwoFactorAuthenticationRequirementFacade->getRequiredFrom());
    }

    public function testResetCommandForgetsTheApplicationAndEndsTheSession(): void
    {
        $client = $this->logIn('admin');
        $this->enableApplication($this->getAdministrator('admin'));
        $originalSecret = $this->getAdministrator('admin')->getGoogleAuthenticatorSecret();
        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));

        $this->runCommand('shopsys:administrator:reset-two-factor-authentication', ['username' => 'admin']);

        $this->assertFalse($this->getAdministrator('admin')->isEnabledTwoFactorAuth());
        $this->assertStringNotContainsString($originalSecret, serialize($this->em->getConnection()->fetchAllAssociative('SELECT * FROM administrators')));
        $this->assertRedirectedTo(self::LOGIN_URL, $client, self::DASHBOARD_URL);
    }

    public function testRequirementCanBeTurnedOffByCommand(): void
    {
        $this->requireSinceNow();
        $client = $this->logIn('admin');
        $this->assertRedirectedTo(self::SETUP_URL, $client, self::DASHBOARD_URL);

        $this->runCommand('shopsys:administrator:turn-off-two-factor-authentication-requirement', []);

        $this->assertSame(200, $this->getStatusCode($client, self::DASHBOARD_URL));
    }

    private function requireSinceNow(): void
    {
        $this->administratorTwoFactorAuthenticationRequirementFacade->setRequiredFrom(new DatePoint('-1 minute'));
    }

    private function createDate(string $date): DateTimeImmutable
    {
        return new DateTimeImmutable($date, $this->displayTimeZoneProvider->getDisplayTimeZoneForAdmin());
    }

    private function logIn(string $username): Client
    {
        $client = $this->configureCurrentClient(null, null);
        $crawler = $client->request('GET', self::LOGIN_URL);
        $client->submit($crawler->filter('form')->form(), [
            'admin_login_form[username]' => $username,
            'admin_login_form[password]' => self::PASSWORD,
        ]);

        return $client;
    }

    private function enableApplication(Administrator $administrator): void
    {
        $this->administratorTwoFactorAuthenticationFacade->renewGoogleAuthSecret($administrator);
        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByGoogleAuthenticator($administrator);
    }

    private function assertRedirectedTo(string $expectedUrl, Client $client, string $url): void
    {
        $this->assertSame(302, $this->getStatusCode($client, $url));
        $this->assertStringEndsWith($expectedUrl, (string)$client->getResponse()->headers->get('Location'));
    }

    private function getStatusCode(Client $client, string $url): int
    {
        $client->request('GET', $url);

        return $client->getResponse()->getStatusCode();
    }

    private function getMcpStatusCode(Client $client, string $token): int
    {
        $client->request('POST', '/_mcp', [], [], ['HTTP_AUTHORIZATION' => 'Bearer ' . $token]);

        return $client->getResponse()->getStatusCode();
    }

    private function getWarnings(Client $client): string
    {
        return implode('', $client->getCrawler()->filter('.alert-warning')->each(static fn ($node) => $node->html()));
    }

    private function getApplicationCode(string $username): string
    {
        return TOTP::createFromSecret($this->getAdministrator($username)->getGoogleAuthenticatorSecret())->now();
    }

    private function submitRequiredFrom(Client $client, string $requiredFrom): void
    {
        $crawler = $client->request('GET', self::SETTING_URL);
        $formName = 'administrator_two_factor_authentication_requirement_form';
        $client->submit(
            $crawler->filter(sprintf('form[name="%s"]', $formName))->form(),
            [$formName . '[requiredFrom]' => $requiredFrom],
        );
    }

    /**
     * @param array<string, string> $arguments
     */
    private function runCommand(string $name, array $arguments): void
    {
        $commandTester = new CommandTester((new Application(self::getCurrentClient()->getKernel()))->find($name));

        $this->assertSame(0, $commandTester->execute($arguments));
    }

    private function getAdministrator(string $username): Administrator
    {
        $administrator = $this->em->getRepository(Administrator::class)->findOneBy(['username' => $username]);
        $this->assertInstanceOf(Administrator::class, $administrator);

        return $administrator;
    }
}
