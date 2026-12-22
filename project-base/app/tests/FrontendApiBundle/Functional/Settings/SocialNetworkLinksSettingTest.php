<?php

declare(strict_types=1);

namespace Tests\FrontendApiBundle\Functional\Settings;

use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkDataFactory;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Tests\FrontendApiBundle\Test\GraphQlTestCase;

final class SocialNetworkLinksSettingTest extends GraphQlTestCase
{
    /**
     * @inject
     */
    private SocialNetworkLinkFacade $socialNetworkLinkFacade;

    /**
     * @inject
     */
    private SocialNetworkLinkDataFactory $socialNetworkLinkDataFactory;

    /**
     * @inject
     */
    private SocialNetworkTypeEnum $socialNetworkTypeEnum;

    public function testSocialNetworkLinksAreReturnedInSavedOrder(): void
    {
        $this->saveSocialNetworkLinks([
            SocialNetworkTypeEnum::LINKEDIN => 'https://www.linkedin.com/company/shopsys',
            SocialNetworkTypeEnum::FACEBOOK => 'https://www.facebook.com/shopsys',
        ], Domain::FIRST_DOMAIN_ID);

        $settings = $this->getSettingsFromApi();

        self::assertSame(
            [
                ['type' => 'linkedin', 'name' => 'LinkedIn', 'url' => 'https://www.linkedin.com/company/shopsys'],
                ['type' => 'facebook', 'name' => 'Facebook', 'url' => 'https://www.facebook.com/shopsys'],
            ],
            $settings['socialNetworkLinks'],
        );
        self::assertSame(
            ['https://www.linkedin.com/company/shopsys', 'https://www.facebook.com/shopsys'],
            $settings['seo']['organization']['socialNetworkUrls'],
        );
    }

    public function testCustomLinksAreNotReturnedAsProfilesOfOrganization(): void
    {
        $this->socialNetworkLinkFacade->saveForDomain([
            $this->createSocialNetworkLinkData(SocialNetworkTypeEnum::CUSTOM, 'https://example.com/blog', 'Our blog'),
            $this->createSocialNetworkLinkData(SocialNetworkTypeEnum::FACEBOOK, 'https://www.facebook.com/shopsys', 'Ignored name'),
            $this->createSocialNetworkLinkData(SocialNetworkTypeEnum::CUSTOM, 'https://example.com/podcast', 'Our podcast'),
        ], Domain::FIRST_DOMAIN_ID);

        $settings = $this->getSettingsFromApi();

        self::assertSame(
            [
                ['type' => 'custom', 'name' => 'Our blog', 'url' => 'https://example.com/blog'],
                ['type' => 'facebook', 'name' => 'Facebook', 'url' => 'https://www.facebook.com/shopsys'],
                ['type' => 'custom', 'name' => 'Our podcast', 'url' => 'https://example.com/podcast'],
            ],
            $settings['socialNetworkLinks'],
        );
        self::assertSame(
            ['https://www.facebook.com/shopsys'],
            $settings['seo']['organization']['socialNetworkUrls'],
        );
    }

    public function testNoSocialNetworkLinksAreReturnedForDomainWithoutLinks(): void
    {
        $this->saveSocialNetworkLinks([], Domain::FIRST_DOMAIN_ID);

        $settings = $this->getSettingsFromApi();

        self::assertSame([], $settings['socialNetworkLinks']);
        self::assertSame([], $settings['seo']['organization']['socialNetworkUrls']);
    }

    public function testSavingLinksOfAnotherDomainKeepsLinksOfCurrentDomain(): void
    {
        $this->saveSocialNetworkLinks([
            SocialNetworkTypeEnum::FACEBOOK => 'https://www.facebook.com/shopsys',
        ], Domain::FIRST_DOMAIN_ID);
        $this->saveSocialNetworkLinks([
            SocialNetworkTypeEnum::FACEBOOK => 'https://www.facebook.com/another-domain',
            SocialNetworkTypeEnum::X => 'https://x.com/another-domain',
        ], Domain::SECOND_DOMAIN_ID);

        self::assertSame(
            [
                ['type' => 'facebook', 'name' => 'Facebook', 'url' => 'https://www.facebook.com/shopsys'],
            ],
            $this->getSettingsFromApi()['socialNetworkLinks'],
        );
    }

    public function testEverySocialNetworkOfferedInAdministrationIsSupportedByApi(): void
    {
        $offeredTypes = array_values($this->socialNetworkTypeEnum->getAllCases());

        $this->saveSocialNetworkLinks(
            array_fill_keys($offeredTypes, 'https://example.com/profile'),
            Domain::FIRST_DOMAIN_ID,
        );

        self::assertSame($offeredTypes, array_column($this->getSettingsFromApi()['socialNetworkLinks'], 'type'));
    }

    /**
     * @param array<string, string> $urlsByType
     */
    private function saveSocialNetworkLinks(array $urlsByType, int $domainId): void
    {
        $socialNetworkLinksData = [];

        foreach ($urlsByType as $type => $url) {
            $socialNetworkLinksData[] = $this->createSocialNetworkLinkData($type, $url);
        }

        $this->socialNetworkLinkFacade->saveForDomain($socialNetworkLinksData, $domainId);
    }

    private function createSocialNetworkLinkData(
        string $type,
        string $url,
        ?string $name = null,
    ): SocialNetworkLinkData {
        $socialNetworkLinkData = $this->socialNetworkLinkDataFactory->create();
        $socialNetworkLinkData->type = $type;
        $socialNetworkLinkData->name = $name;
        $socialNetworkLinkData->url = $url;

        return $socialNetworkLinkData;
    }

    /**
     * @return array{socialNetworkLinks: array<int, array{type: string, name: string, url: string}>, seo: array{organization: array{socialNetworkUrls: string[]}}}
     */
    private function getSettingsFromApi(): array
    {
        $response = $this->getResponseContentForGql(__DIR__ . '/graphql/SocialNetworkLinksSettingsQuery.graphql');

        return $this->getResponseDataForGraphQlType($response, 'settings');
    }
}
