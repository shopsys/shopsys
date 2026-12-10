<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Login;

use App\DataFixtures\Demo\AdministratorDataFixture;
use App\DataFixtures\Demo\CustomerUserDataFixture;
use App\Model\Administrator\Administrator;
use App\Model\Customer\User\CustomerUser;
use Shopsys\FrontendApiBundle\Model\Security\LoginAsUserExchangeTokenFacade;
use Tests\FrontendApiBundle\Test\CommonGraphQlWithLoginTestCase;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

class LoginRateLimitTest extends GraphQlTestCase
{
    private const int MAX_ATTEMPTS_PER_USERNAME = 5;
    private const int MAX_ATTEMPTS_PER_IP = 25;

    /**
     * @inject
     */
    private LoginAsUserExchangeTokenFacade $loginAsUserExchangeTokenFacade;

    public function testSuccessfulLoginsDoNotExhaustRateLimit(): void
    {
        $loginsCount = self::MAX_ATTEMPTS_PER_IP + 1;

        for ($i = 0; $i < $loginsCount; $i++) {
            $response = $this->loginDefaultCustomerUser();

            $this->assertIsString($this->getResponseDataForGraphQlType($response, 'Login')['tokens']['accessToken']);
        }
    }

    public function testFailedLoginsAreRateLimitedPerUsername(): void
    {
        // unique e-mail keeps the username+IP limit of this test isolated from the other tests and previous runs
        $variables = [
            'email' => $this->createUniqueEmail(),
            'password' => 'wrong-password',
        ];

        for ($i = 0; $i < self::MAX_ATTEMPTS_PER_USERNAME; $i++) {
            $response = $this->getResponseContentForGql(__DIR__ . '/graphql/LoginMutation.graphql', $variables);

            $this->assertUserError($response, 'invalid-credentials');
        }

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/LoginMutation.graphql', $variables);

        $this->assertUserError($response, 'too-many-login-attempts');
    }

    public function testFailedLoginsAreRateLimitedPerIp(): void
    {
        for ($i = 0; $i < self::MAX_ATTEMPTS_PER_IP; $i++) {
            $response = $this->getResponseContentForGql(__DIR__ . '/graphql/LoginMutation.graphql', [
                'email' => $this->createUniqueEmail(),
                'password' => 'wrong-password',
            ]);

            $this->assertUserError($response, 'invalid-credentials');
        }

        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/LoginMutation.graphql', [
            'email' => $this->createUniqueEmail(),
            'password' => 'wrong-password',
        ]);

        $this->assertUserError($response, 'too-many-login-attempts');
    }

    public function testRequestsWithInvalidAccessTokenDoNotBlockValidAccessToken(): void
    {
        $loginResponse = $this->loginDefaultCustomerUser();
        $accessToken = $this->getResponseDataForGraphQlType($loginResponse, 'Login')['tokens']['accessToken'];

        $this->sendRequestsWithInvalidAccessToken(self::MAX_ATTEMPTS_PER_IP + 1);

        $this->configureCurrentClient(null, null, ['HTTP_X-Auth-Token' => sprintf('Bearer %s', $accessToken)]);
        $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/query/CurrentCustomerUserQuery.graphql');

        $this->assertSame(
            CommonGraphQlWithLoginTestCase::DEFAULT_USER_EMAIL,
            $this->getResponseDataForGraphQlType($response, 'currentCustomerUser')['email'],
        );
    }

    public function testRequestsWithInvalidAccessTokenDoNotBlockLogin(): void
    {
        $this->sendRequestsWithInvalidAccessToken(self::MAX_ATTEMPTS_PER_IP + 1);

        $response = $this->loginDefaultCustomerUser();

        $this->assertIsString($this->getResponseDataForGraphQlType($response, 'Login')['tokens']['accessToken']);
    }

    public function testRequestsWithInvalidAccessTokenDoNotBlockLoginViaExchangeToken(): void
    {
        $customerUser = $this->getReference(CustomerUserDataFixture::CUSTOMER_PREFIX . '1', CustomerUser::class);
        $administrator = $this->getReference(AdministratorDataFixture::SUPERADMINISTRATOR, Administrator::class);
        $exchangeToken = $this->loginAsUserExchangeTokenFacade->createAndGetUnencryptedToken($customerUser, $administrator);

        $this->sendRequestsWithInvalidAccessToken(self::MAX_ATTEMPTS_PER_IP + 1);

        $response = $this->getResponseContentForGql(
            __DIR__ . '/graphql/LoginViaExchangeTokenMutation.graphql',
            ['exchangeToken' => $exchangeToken],
        );

        $this->assertIsString($this->getResponseDataForGraphQlType($response, 'LoginViaExchangeToken')['accessToken']);
    }

    /**
     * @return array<string, mixed>
     */
    private function loginDefaultCustomerUser(): array
    {
        return $this->getResponseContentForGql(__DIR__ . '/graphql/LoginMutation.graphql', [
            'email' => CommonGraphQlWithLoginTestCase::DEFAULT_USER_EMAIL,
            'password' => CommonGraphQlWithLoginTestCase::DEFAULT_USER_PASSWORD,
        ]);
    }

    private function sendRequestsWithInvalidAccessToken(int $requestsCount): void
    {
        $this->configureCurrentClient(null, null, ['HTTP_X-Auth-Token' => 'Bearer invalid-access-token']);

        for ($i = 0; $i < $requestsCount; $i++) {
            $response = $this->getResponseContentForGql(__DIR__ . '/../_graphql/query/CurrentCustomerUserQuery.graphql');

            $this->assertUserError($response, 'invalid-token');
        }

        $this->configureCurrentClient(null, null);
    }

    private function createUniqueEmail(): string
    {
        return sprintf('rate-limit-%s@shopsys.com', uniqid('', true));
    }
}
