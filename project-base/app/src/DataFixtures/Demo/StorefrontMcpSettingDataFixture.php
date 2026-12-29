<?php

declare(strict_types=1);

namespace App\DataFixtures\Demo;

use Doctrine\Persistence\ObjectManager;
use Override;
use Shopsys\FrameworkBundle\Component\DataFixture\AbstractReferenceFixture;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\McpBundle\Model\Storefront\StorefrontMcpSettingFacade;

class StorefrontMcpSettingDataFixture extends AbstractReferenceFixture
{
    private const array ENABLED_DOMAIN_IDS = [
        Domain::FIRST_DOMAIN_ID,
        Domain::SECOND_DOMAIN_ID,
    ];

    public function __construct(
        private readonly StorefrontMcpSettingFacade $storefrontMcpSettingFacade,
        private readonly Domain $domain,
    ) {
    }

    #[Override]
    public function load(ObjectManager $manager): void
    {
        foreach ($this->domain->getAllIds() as $domainId) {
            if (in_array($domainId, self::ENABLED_DOMAIN_IDS, true)) {
                $this->storefrontMcpSettingFacade->setEnabled(true, $domainId);
            }
        }
    }
}
