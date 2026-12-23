<?php

declare(strict_types=1);

namespace Tests\App\Functional\Controller\Admin;

use App\DataFixtures\Demo\AdministratorDataFixture;
use App\Model\Administrator\Administrator;
use DateTimeImmutable;
use Shopsys\McpBundle\Model\Administrator\McpToken\AdministratorMcpTokenFacade;
use Symfony\Component\DomCrawler\Crawler;
use Tests\App\Test\ApplicationTestCase;

final class McpServerControllerTest extends ApplicationTestCase
{
    private const string ACTIVE_TOKEN_LABEL = 'active-token-label';
    private const string EXPIRED_TOKEN_LABEL = 'expired-token-label';
    private const string REVOKED_TOKEN_LABEL = 'revoked-token-label';
    private const string ACTIVE_TOKEN_GRID_SELECTOR = '[data-grid-id="mcpActiveTokenList"]';
    private const string INACTIVE_TOKEN_GRID_SELECTOR = '[data-grid-id="mcpInactiveTokenList"]';

    /**
     * @inject
     */
    private AdministratorMcpTokenFacade $administratorMcpTokenFacade;

    public function testExpiredAndRevokedTokensAreCollapsedOutsideOfActiveTokens(): void
    {
        $this->issueActiveExpiredAndRevokedToken();

        $crawler = $this->requestMcpServerPage();

        $activeTokenGridText = $crawler->filter(self::ACTIVE_TOKEN_GRID_SELECTOR)->text();
        $this->assertStringContainsString(self::ACTIVE_TOKEN_LABEL, $activeTokenGridText);
        $this->assertStringNotContainsString(self::EXPIRED_TOKEN_LABEL, $activeTokenGridText);
        $this->assertStringNotContainsString(self::REVOKED_TOKEN_LABEL, $activeTokenGridText);

        $collapsedInactiveTokenGrid = $crawler->filter('details:not([open]) ' . self::INACTIVE_TOKEN_GRID_SELECTOR);
        $this->assertCount(1, $collapsedInactiveTokenGrid);
        $inactiveTokenGridText = $collapsedInactiveTokenGrid->text();
        $this->assertStringContainsString(self::EXPIRED_TOKEN_LABEL, $inactiveTokenGridText);
        $this->assertStringContainsString(self::REVOKED_TOKEN_LABEL, $inactiveTokenGridText);
        $this->assertStringNotContainsString(self::ACTIVE_TOKEN_LABEL, $inactiveTokenGridText);
    }

    public function testExpiredAndRevokedTokensStayOpenWhileSortingThem(): void
    {
        $this->issueActiveExpiredAndRevokedToken();

        $crawler = $this->requestMcpServerPage([
            'g' => [
                'mcpInactiveTokenList' => [
                    'order' => 'label',
                ],
            ],
        ]);

        $this->assertCount(1, $crawler->filter('details[open] ' . self::INACTIVE_TOKEN_GRID_SELECTOR));
    }

    private function issueActiveExpiredAndRevokedToken(): void
    {
        $superadministrator = $this->getReference(AdministratorDataFixture::SUPERADMINISTRATOR, Administrator::class);

        $this->administratorMcpTokenFacade->issueManualTokenForAdministrator($superadministrator, self::ACTIVE_TOKEN_LABEL);
        $this->administratorMcpTokenFacade->issueManualTokenForAdministrator(
            $superadministrator,
            self::EXPIRED_TOKEN_LABEL,
            new DateTimeImmutable('-1 day'),
        );
        $issuedTokenToRevoke = $this->administratorMcpTokenFacade->issueManualTokenForAdministrator(
            $superadministrator,
            self::REVOKED_TOKEN_LABEL,
        );
        $tokenToRevoke = $this->administratorMcpTokenFacade->findValidTokenByTokenString($issuedTokenToRevoke->getTokenString());
        $this->assertNotNull($tokenToRevoke);
        $this->administratorMcpTokenFacade->revokeToken($tokenToRevoke);
    }

    /**
     * @param array<string, mixed> $queryParameters
     */
    private function requestMcpServerPage(array $queryParameters = []): Crawler
    {
        $client = $this->configureCurrentClient('superadmin', 'admin123');
        $client->catchExceptions(false);

        $crawler = $client->request('GET', '/admin/superadmin/mcp-server/', $queryParameters);

        $this->assertResponseStatusCodeSame(200);

        return $crawler;
    }
}
