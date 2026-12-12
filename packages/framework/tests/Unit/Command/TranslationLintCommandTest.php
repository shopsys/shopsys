<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Command;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Command\TranslationLintCommand;
use Shopsys\FrameworkBundle\Component\Translation\PoFileLoader;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Console\Input\StringInput;
use Symfony\Component\Console\Output\BufferedOutput;

class TranslationLintCommandTest extends TestCase
{
    /**
     * @return iterable<string, array{string[], int, string[]}>
     */
    public static function lintProvider(): iterable
    {
        yield 'consistent translations and empty translation is ignored' => [
            ['consistent/packageA/translations', 'consistent/packageB/src/Resources/translations'],
            Command::SUCCESS,
            ['Translations are consistent'],
        ];

        yield 'same message translated differently' => [
            ['divergentDuplicate/packageA/translations', 'divergentDuplicate/packageB/translations'],
            Command::FAILURE,
            ['messages.cs "Expired"', '"Vypršelý"', '"Vypršel"'],
        ];

        yield 'unbalanced placeholder braces' => [
            ['unbalancedPlaceholder/packageA/translations'],
            Command::FAILURE,
            ['messages.cs "Deleted {{ name }}" => "Smazáno {{ name }"'],
        ];

        yield 'placeholder not in the message' => [
            ['unknownPlaceholder/packageA/translations'],
            Command::FAILURE,
            [
                'messages.cs "At least {{ limit }} characters" => "Alespoň {{limit}} znaků"',
                'messages.cs "Deleted %name%" => "Smazáno %nazev%"',
            ],
        ];
    }

    /**
     * @param string[] $directories
     * @param string[] $expectedOutputParts
     */
    #[DataProvider('lintProvider')]
    public function testLint(array $directories, int $expectedReturnCode, array $expectedOutputParts): void
    {
        $command = new TranslationLintCommand(new PoFileLoader());
        $output = new BufferedOutput();

        $returnCode = $command->run(
            new StringInput(implode(' ', array_map(
                static fn (string $directory) => __DIR__ . '/Resources/TranslationLint/' . $directory,
                $directories,
            ))),
            $output,
        );

        $this->assertSame($expectedReturnCode, $returnCode);

        $outputText = preg_replace('~\s+~', ' ', $output->fetch());

        foreach ($expectedOutputParts as $expectedOutputPart) {
            $this->assertStringContainsString($expectedOutputPart, $outputText);
        }
    }
}
