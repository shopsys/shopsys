<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\Mail;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Cdn\CdnFacade;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Mail\MailTemplateBuilder;
use Shopsys\FrameworkBundle\Model\Mail\Setting\MailSettingFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkData;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLinkFacade;
use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;

class MailTemplateBuilderTest extends TestCase
{
    private const string CDN_URL = 'https://cdn.example.com';
    private const string MAIL_IMAGES_URL_PREFIX = '/public/frontend/mail/';

    public function testFooterIconsFollowOrderOfSocialNetworkLinks(): void
    {
        $mailTemplate = $this->getMailTemplate([
            $this->createSocialNetworkLink(SocialNetworkTypeEnum::YOUTUBE, 'https://example.com/youtube', 0),
            $this->createSocialNetworkLink(SocialNetworkTypeEnum::FACEBOOK, 'https://example.com/facebook?a=1&b="2"', 1),
        ]);

        preg_match_all('~<a href="([^"]*)".*?src="([^"]*)"~s', $mailTemplate, $matches);

        $this->assertSame(
            ['https://example.com/youtube', 'https://example.com/facebook?a=1&amp;b=&quot;2&quot;'],
            $matches[1],
        );
        $this->assertSame(
            [
                self::CDN_URL . self::MAIL_IMAGES_URL_PREFIX . 'youtube.png',
                self::CDN_URL . self::MAIL_IMAGES_URL_PREFIX . 'facebook.png',
            ],
            $matches[2],
        );
    }

    public function testCustomLinkHasItsNameAndGeneralIcon(): void
    {
        $mailTemplate = $this->getMailTemplate([
            $this->createSocialNetworkLink(SocialNetworkTypeEnum::CUSTOM, 'https://example.com/blog', 0, 'Tips & "tricks"'),
        ]);

        $this->assertStringContainsString('alt="Tips &amp; &quot;tricks&quot;"', $mailTemplate);
        $this->assertStringContainsString(self::MAIL_IMAGES_URL_PREFIX . 'custom.png', $mailTemplate);
    }

    public function testFooterHasNoIconsWithoutSocialNetworkLinks(): void
    {
        $this->assertStringNotContainsString('<a href=', $this->getMailTemplate([]));
    }

    /**
     * @param \Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkLink[] $socialNetworkLinks
     */
    private function getMailTemplate(array $socialNetworkLinks): string
    {
        $socialNetworkLinkFacade = $this->createStub(SocialNetworkLinkFacade::class);
        $socialNetworkLinkFacade->method('getAllByDomainId')->willReturn($socialNetworkLinks);

        $cdnFacade = $this->createStub(CdnFacade::class);
        $cdnFacade->method('resolveDomainUrlForAssets')->willReturn(self::CDN_URL);

        $mailTemplateBuilder = new MailTemplateBuilder(
            $this->createStub(MailSettingFacade::class),
            $this->createStub(Domain::class),
            $cdnFacade,
            self::MAIL_IMAGES_URL_PREFIX,
            $socialNetworkLinkFacade,
        );

        return $mailTemplateBuilder->getMailTemplateWithContent(Domain::FIRST_DOMAIN_ID);
    }

    private function createSocialNetworkLink(
        string $type,
        string $url,
        int $position,
        ?string $name = null,
    ): SocialNetworkLink {
        $socialNetworkLinkData = new SocialNetworkLinkData();
        $socialNetworkLinkData->type = $type;
        $socialNetworkLinkData->name = $name;
        $socialNetworkLinkData->url = $url;

        return new SocialNetworkLink(Domain::FIRST_DOMAIN_ID, $socialNetworkLinkData, $position);
    }
}
