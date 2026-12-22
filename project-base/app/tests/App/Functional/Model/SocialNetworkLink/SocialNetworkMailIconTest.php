<?php

declare(strict_types=1);

namespace Tests\App\Functional\Model\SocialNetworkLink;

use Shopsys\FrameworkBundle\Model\SocialNetworkLink\SocialNetworkTypeEnum;
use Tests\App\Test\FunctionalTestCase;

final class SocialNetworkMailIconTest extends FunctionalTestCase
{
    /**
     * @inject
     */
    private SocialNetworkTypeEnum $socialNetworkTypeEnum;

    public function testEverySocialNetworkHasMailIcon(): void
    {
        $mailImagesDirectory = self::getContainer()->getParameter('kernel.project_dir') . '/assets/public/frontend/mail/';

        foreach ($this->socialNetworkTypeEnum->getAllCases() as $type) {
            $this->assertFileExists($mailImagesDirectory . $type . '.png');
        }
    }
}
