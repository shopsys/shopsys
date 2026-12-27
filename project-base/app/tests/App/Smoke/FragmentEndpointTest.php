<?php

declare(strict_types=1);

namespace Tests\App\Smoke;

use Symfony\Component\HttpFoundation\UriSigner;
use Tests\App\Test\ApplicationTestCase;

final class FragmentEndpointTest extends ApplicationTestCase
{
    public function testSignedFragmentUrlIsNotFound(): void
    {
        $client = $this->configureCurrentClient(null, null);
        $uriSigner = new UriSigner($client->getContainer()->getParameter('kernel.secret'));

        $client->request('GET', $uriSigner->sign($this->domain->getUrl() . '/_fragment?_path=_controller%3Dphpversion'));

        $this->assertSame(404, $client->getResponse()->getStatusCode());
    }
}
