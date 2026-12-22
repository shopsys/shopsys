<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SocialNetworkLink;

use Shopsys\FrameworkBundle\Component\Enum\AbstractEnum;

class SocialNetworkTypeEnum extends AbstractEnum
{
    public const string FACEBOOK = 'facebook';
    public const string INSTAGRAM = 'instagram';
    public const string THREADS = 'threads';
    public const string X = 'x';
    public const string BLUESKY = 'bluesky';
    public const string LINKEDIN = 'linkedin';
    public const string YOUTUBE = 'youtube';
    public const string TIKTOK = 'tiktok';
    public const string PINTEREST = 'pinterest';
    public const string WHATSAPP = 'whatsapp';
    public const string TELEGRAM = 'telegram';

    /**
     * Link to any other page, it has its own name and can be used repeatedly
     */
    public const string CUSTOM = 'custom';

    /**
     * @return array<string, string>
     */
    public function getAllIndexedByLabels(): array
    {
        $labels = $this->getLabelsIndexedByCases();
        $casesIndexedByLabels = [];

        foreach ($this->getAllCases() as $case) {
            $casesIndexedByLabels[$labels[$case]] = $case;
        }

        return $casesIndexedByLabels;
    }

    /**
     * Brand names are the same in all languages, so only the custom link is translated
     *
     * @return array<string, string>
     */
    public function getLabelsIndexedByCases(): array
    {
        return [
            self::FACEBOOK => 'Facebook',
            self::INSTAGRAM => 'Instagram',
            self::THREADS => 'Threads',
            self::X => 'X',
            self::BLUESKY => 'Bluesky',
            self::LINKEDIN => 'LinkedIn',
            self::YOUTUBE => 'YouTube',
            self::TIKTOK => 'TikTok',
            self::PINTEREST => 'Pinterest',
            self::WHATSAPP => 'WhatsApp',
            self::TELEGRAM => 'Telegram',
            self::CUSTOM => t('Custom link'),
        ];
    }
}
