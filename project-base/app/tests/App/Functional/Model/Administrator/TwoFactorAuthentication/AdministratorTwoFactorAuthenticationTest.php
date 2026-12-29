<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\Administrator\TwoFactorAuthentication;

use App\Model\Administrator\Administrator;
use App\Model\Administrator\AdministratorTwoFactorAuthenticationFacade;
use OTPHP\TOTP;
use Override;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorPasswordFacade;
use Symfony\Bundle\FrameworkBundle\Console\Application;
use Symfony\Component\Clock\DatePoint;
use Symfony\Component\Clock\Test\ClockSensitiveTrait;
use Symfony\Component\Console\Tester\CommandTester;
use Symfony\Component\DomCrawler\Crawler;
use Tests\App\Test\ApplicationTestCase;
use Tests\App\Test\Client;

final class AdministratorTwoFactorAuthenticationTest extends ApplicationTestCase
{
    use ClockSensitiveTrait;

    private const string USERNAME = 'admin';
    private const string PASSWORD = 'admin123';
    private const string LOGIN_URL = '/admin/';
    private const string DASHBOARD_URL = '/admin/dashboard/';
    private const string CODE_FORM_URL = '/admin/2fa';
    private const string CODE_CHECK_URL = '/admin/2fa_check';
    private const int MAX_FAILED_ATTEMPTS = 6;
    private const array FORM_HEADERS = ['CONTENT_TYPE' => 'application/x-www-form-urlencoded'];

    /**
     * @inject
     */
    private AdministratorTwoFactorAuthenticationFacade $administratorTwoFactorAuthenticationFacade;

    /**
     * @inject
     */
    private AdministratorPasswordFacade $administratorPasswordFacade;

    private int $lastIpAddressPart = 0;

    #[Override]
    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();

        // other tests may leave the kernel booted, which would prevent the client from being created
        self::ensureKernelShutdown();
    }

    public function testCodeFromEmailCanBeUsedOnlyOnce(): void
    {
        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByEmail($this->getAdministrator());
        $client = $this->submitPassword();
        $code = $this->getEmailCode();

        $this->submitCode($client, $code);

        $this->assertTrue($this->isLoggedIn($client));
        $this->assertNull($this->getAdministrator()->getEmailAuthCode());
        $this->assertFalse($this->administratorTwoFactorAuthenticationFacade->isEmailCodeValid($this->getAdministrator(), $code));
    }

    public function testCodeFromEmailExpires(): void
    {
        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByEmail($this->getAdministrator());
        $client = $this->submitPassword();
        $code = $this->getEmailCode();

        self::mockTime('+11 minutes');
        $this->submitCode($client, $code);

        $this->assertFalse($this->isLoggedIn($client));
    }

    public function testCodeFromApplicationCanBeUsedOnlyOnce(): void
    {
        self::mockTime();
        $this->enableApplication();
        $code = $this->getApplicationCode();

        $client = $this->submitPassword();
        $this->submitCode($client, $code);
        $this->assertTrue($this->isLoggedIn($client));

        $this->logOut($client);
        $this->submitPassword();
        $this->submitCode($client, $code);
        $this->assertFalse($this->isLoggedIn($client));

        self::mockTime('+1 minute');
        $this->submitCode($client, $this->getApplicationCode());
        $this->assertTrue($this->isLoggedIn($client));
    }

    public function testCodeFromApplicationCannotBeUsedAgainAfterFollowingCode(): void
    {
        self::mockTime();
        $this->enableApplication();
        $period = 30;
        $startOfPeriod = intdiv((new DatePoint())->getTimestamp(), $period) * $period;
        self::mockTime((new DatePoint())->setTimestamp($startOfPeriod));
        $code = $this->getApplicationCode();
        self::mockTime((new DatePoint())->setTimestamp($startOfPeriod + $period));
        $followingCode = $this->getApplicationCode();

        // both codes are valid in the last second of the period thanks to the configured leeway
        self::mockTime((new DatePoint())->setTimestamp($startOfPeriod + $period - 1));

        $this->assertTrue($this->administratorTwoFactorAuthenticationFacade->isGoogleAuthenticatorCodeValid($this->getAdministrator(), $code));
        $this->assertTrue($this->administratorTwoFactorAuthenticationFacade->isGoogleAuthenticatorCodeValid($this->getAdministrator(), $followingCode));
        $this->assertFalse($this->administratorTwoFactorAuthenticationFacade->isGoogleAuthenticatorCodeValid($this->getAdministrator(), $code));
    }

    public function testFailedAttemptsAreLimitedForAdministratorRegardlessOfIpAddressAndNewLogin(): void
    {
        self::mockTime();
        $this->enableApplication();
        $client = $this->submitPassword();

        for ($i = 0; $i < self::MAX_FAILED_ATTEMPTS; $i++) {
            $this->submitCode($client, 'invalid');
            $this->assertStringNotContainsString('Too many invalid', $this->getCodeFormError($client));

            $this->logOut($client);
            $this->submitPassword();
        }

        $this->submitCode($client, $this->getApplicationCode());
        $this->assertStringContainsString('Too many invalid', $this->getCodeFormError($client));
        $this->assertFalse($this->isLoggedIn($client));

        self::mockTime('+61 minutes');
        $this->submitCode($client, $this->getApplicationCode());
        $this->assertTrue($this->isLoggedIn($client));
    }

    public function testSuccessfulLoginDoesNotAddFailedAttempt(): void
    {
        self::mockTime();
        $this->enableApplication();
        $client = $this->submitPassword();

        for ($i = 0; $i <= self::MAX_FAILED_ATTEMPTS; $i++) {
            self::mockTime('+1 minute');
            $this->submitCode($client, $this->getApplicationCode());
            $this->assertTrue($this->isLoggedIn($client));

            $this->logOut($client);
            $this->submitPassword();
        }
    }

    public function testCodeWithoutCsrfTokenIsRefusedAndNotCounted(): void
    {
        self::mockTime();
        $this->enableApplication();
        $client = $this->submitPassword();
        $client->request('GET', self::CODE_FORM_URL);

        for ($i = 0; $i <= self::MAX_FAILED_ATTEMPTS; $i++) {
            $this->changeIpAddress($client);
            $client->request('POST', self::CODE_CHECK_URL, ['_auth_code' => $this->getApplicationCode()], [], self::FORM_HEADERS);
            $this->assertFalse($this->isLoggedIn($client));
        }

        $this->submitCode($client, $this->getApplicationCode());
        $this->assertTrue($this->isLoggedIn($client));
    }

    public function testPasswordChangeEndsUnfinishedLogin(): void
    {
        self::mockTime();
        $this->enableApplication();
        $client = $this->submitPassword();
        $client->request('GET', self::CODE_FORM_URL);
        $this->assertResponseStatusCodeSame(200);

        $this->administratorPasswordFacade->setPassword($this->getAdministrator(), 'another-password');

        $client->request('GET', self::CODE_FORM_URL);
        $this->assertResponseRedirects();
    }

    public function testApplicationCanBeSetUpOnlyAfterEmailIsVerified(): void
    {
        self::mockTime();
        $administrator = $this->getAdministrator();
        $this->administratorTwoFactorAuthenticationFacade->renewGoogleAuthSecret($administrator);
        $originalSecret = $administrator->getGoogleAuthenticatorSecret();
        $client = $this->submitPassword();

        $crawler = $client->request('GET', $this->getEnableApplicationUrl());
        $this->assertStringNotContainsString($originalSecret, $crawler->html());

        $this->submitVerificationForm($client, $crawler, $this->getApplicationCode());
        $this->assertFalse($this->getAdministrator()->isEnabledTwoFactorAuth());

        $crawler = $client->submit($client->getCrawler()->filter('form[name="formSendEmail"]')->form());
        $this->submitVerificationForm($client, $crawler, $this->getEmailCode());
        $this->assertResponseRedirects();
        $crawler = $client->followRedirect();

        $newSecret = $this->getAdministrator()->getGoogleAuthenticatorSecret();
        $this->assertNotSame($originalSecret, $newSecret);
        $this->assertStringContainsString($newSecret, $crawler->html());

        $this->submitVerificationForm($client, $crawler, $this->getApplicationCode());
        $this->assertTrue($this->getAdministrator()->isGoogleAuthenticatorEnabled());
    }

    public function testVerifiedEmailIsNotSharedWithNextLogin(): void
    {
        $client = $this->submitPassword();
        $crawler = $client->request('GET', $this->getEnableApplicationUrl());
        $crawler = $client->submit($crawler->filter('form[name="formSendEmail"]')->form());
        $this->submitVerificationForm($client, $crawler, $this->getEmailCode());
        $this->assertStringContainsString($this->getAdministrator()->getGoogleAuthenticatorSecret(), $client->followRedirect()->html());

        $this->logOut($client);
        $this->submitPassword();

        $crawler = $client->request('GET', $this->getEnableApplicationUrl());
        $this->assertCount(1, $crawler->filter('form[name="formSendEmail"]'));
    }

    public function testFailedAttemptsAreLimitedInSetUp(): void
    {
        self::mockTime();
        $client = $this->submitPassword();
        $crawler = $client->request('GET', $this->getEnableApplicationUrl());
        $crawler = $client->submit($crawler->filter('form[name="formSendEmail"]')->form());

        for ($i = 0; $i < self::MAX_FAILED_ATTEMPTS; $i++) {
            $crawler = $this->submitVerificationForm($client, $crawler, 'invalid');
            $this->assertStringNotContainsString('Too many invalid', $crawler->html());
        }

        $crawler = $this->submitVerificationForm($client, $crawler, $this->getEmailCode());
        $this->assertStringContainsString('Too many invalid', $crawler->html());
    }

    public function testAdministratorCanChangeOwnEmailOnlyWithTwoFactorAuthentication(): void
    {
        self::mockTime();
        $originalEmail = $this->getAdministrator()->getEmail();
        $client = $this->submitPassword();

        $this->submitOwnEmail($client, 'changed@example.com');
        $this->assertSame($originalEmail, $this->getAdministrator()->getEmail());

        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByEmail($this->getAdministrator());
        $this->submitOwnEmail($client, 'changed@example.com');
        $this->assertSame('changed@example.com', $this->getAdministrator()->getEmail());
    }

    public function testEmailCanBeChangedByCommand(): void
    {
        $command = (new Application(self::getCurrentClient()->getKernel()))->find('shopsys:administrator:change-email');
        $commandTester = new CommandTester($command);

        $this->assertSame(1, $commandTester->execute(['username' => self::USERNAME, 'email' => 'invalid']));
        $this->assertSame(0, $commandTester->execute(['username' => self::USERNAME, 'email' => 'changed@example.com']));

        $this->assertSame('changed@example.com', $this->getAdministrator()->getEmail());
    }

    private function submitPassword(): Client
    {
        $client = $this->configureCurrentClient(null, null);
        $this->changeIpAddress($client);
        $crawler = $client->request('GET', self::LOGIN_URL);
        $client->submit($crawler->filter('form')->form(), [
            'admin_login_form[username]' => self::USERNAME,
            'admin_login_form[password]' => self::PASSWORD,
        ]);
        $client->followRedirect();

        if ($client->getResponse()->isRedirect()) {
            $client->followRedirect();
        }

        return $client;
    }

    private function submitCode(Client $client, string $code): void
    {
        $this->changeIpAddress($client);
        $crawler = $client->request('GET', self::CODE_FORM_URL);
        $client->submit($crawler->filter('form')->form(), ['_auth_code' => $code], self::FORM_HEADERS);
    }

    private function getCodeFormError(Client $client): string
    {
        return $client->request('GET', self::CODE_FORM_URL)->filter('.alert-danger')->text();
    }

    private function submitVerificationForm(Client $client, Crawler $crawler, string $code): Crawler
    {
        return $client->submit($crawler->filter('form[name="form"]')->form(), ['form[code]' => $code]);
    }

    private function submitOwnEmail(Client $client, string $email): void
    {
        $crawler = $client->request('GET', '/admin/administrator/edit/' . $this->getAdministrator()->getId());
        $form = $crawler->filter('form[name="administrator_form"]')->form();
        $values = $form->getPhpValues();
        $values['administrator_form']['settings']['email'] = $email;
        $client->request('POST', $form->getUri(), $values);
        $this->assertResponseRedirects();
    }

    private function logOut(Client $client): void
    {
        // the client does not reboot the kernel, so clearing cookies alone would keep the same session
        $client->getRequest()->getSession()->invalidate();
        $client->getCookieJar()->clear();
    }

    private function isLoggedIn(Client $client): bool
    {
        $client->request('GET', self::DASHBOARD_URL);

        return $client->getResponse()->getStatusCode() === 200;
    }

    /**
     * Firewall throttles attempts from a single IP address
     */
    private function changeIpAddress(Client $client): void
    {
        $this->lastIpAddressPart++;
        $client->setServerParameter('REMOTE_ADDR', '10.254.' . random_int(0, 255) . '.' . $this->lastIpAddressPart);
    }

    private function enableApplication(): void
    {
        $administrator = $this->getAdministrator();
        $this->administratorTwoFactorAuthenticationFacade->renewGoogleAuthSecret($administrator);
        $this->administratorTwoFactorAuthenticationFacade->enableTwoFactorAuthenticationByGoogleAuthenticator($administrator);
    }

    private function getEnableApplicationUrl(): string
    {
        return sprintf(
            '/admin/administrator/enable-two-factor-authentication/%d/%s',
            $this->getAdministrator()->getId(),
            Administrator::TWO_FACTOR_AUTHENTICATION_TYPE_GOOGLE_AUTH,
        );
    }

    private function getApplicationCode(): string
    {
        return TOTP::createFromSecret($this->getAdministrator()->getGoogleAuthenticatorSecret())->at((new DatePoint())->getTimestamp());
    }

    private function getEmailCode(): string
    {
        return (string)$this->getAdministrator()->getEmailAuthCode();
    }

    private function getAdministrator(): Administrator
    {
        $administrator = $this->em->getRepository(Administrator::class)->findOneBy(['username' => self::USERNAME]);
        $this->assertInstanceOf(Administrator::class, $administrator);

        return $administrator;
    }
}
