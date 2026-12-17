<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\Product\Parameter;

use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Component\Domain\Domain;
use Shopsys\FrameworkBundle\Model\Product\Parameter\Parameter;
use Shopsys\FrameworkBundle\Model\Product\Parameter\ParameterDataFactory;

class ParameterTest extends TestCase
{
    public function testEditPreservesOmittedExplanationAndClearsExplicitNull(): void
    {
        $domain = $this->createStub(Domain::class);
        $domain->method('getAllLocales')->willReturn(['cs', 'en']);
        $factory = new ParameterDataFactory($domain);
        $data = $factory->create();
        $data->explanation = ['cs' => 'Počet vstupů', 'en' => 'Number of inputs'];
        $parameter = new Parameter($data);
        self::assertSame('Number of inputs', $parameter->getExplanation('en'));

        $update = $factory->create();
        $update->explanation['en'] = null;
        $parameter->edit($update);

        self::assertSame('Počet vstupů', $parameter->getExplanation('cs'));
        self::assertNull($parameter->getExplanation('en'));
    }
}
