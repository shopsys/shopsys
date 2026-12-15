<?php

declare(strict_types=1);

namespace Tests\AdministrationBundle\Unit\Twig\Runtime;

use DateTimeImmutable;
use DateTimeInterface;
use Override;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\AdministrationBundle\Twig\Runtime\DateTimeAgoRuntime;
use Shopsys\FrameworkBundle\Component\Localization\DateTimeFormatterInterface;
use Shopsys\FrameworkBundle\Component\Translation\Translator;
use Shopsys\FrameworkBundle\Model\Administrator\AdministratorLocalizationFacade;
use Symfony\Component\Clock\Clock;
use Symfony\Component\Clock\Test\ClockSensitiveTrait;

final class DateTimeAgoRuntimeTest extends TestCase
{
    use ClockSensitiveTrait;

    #[Override]
    protected function setUp(): void
    {
        $translator = $this->createStub(Translator::class);
        $translator
            ->method('trans')
            ->willReturnCallback(static fn (string $id, array $parameters = []): string => strtr($id, $parameters));

        Translator::injectSelf($translator);
    }

    #[DataProvider('dateTimeProvider')]
    public function testDateTimeIsFormattedRelativeToToday(string $dateTime, string $expectedOutput): void
    {
        self::mockTime('2026-12-12 14:00:00');

        $output = $this->createRuntime()->dateTimeAgo(new DateTimeImmutable($dateTime));

        $this->assertSame($expectedOutput, $output);
    }

    /**
     * @return iterable<string, array{dateTime: string, expectedOutput: string}>
     */
    public static function dateTimeProvider(): iterable
    {
        yield 'today' => [
            'dateTime' => '2026-12-12 08:30:15',
            'expectedOutput' => 'today at 08:30:15',
        ];

        yield 'yesterday' => [
            'dateTime' => '2026-12-11 23:15:00',
            'expectedOutput' => 'yesterday at 23:15:00',
        ];
    }

    private function createRuntime(): DateTimeAgoRuntime
    {
        $dateTimeFormatter = $this->createStub(DateTimeFormatterInterface::class);
        $dateTimeFormatter
            ->method('format')
            ->willReturnCallback(static fn (DateTimeInterface $value): string => $value->format('H:i:s'));

        $administratorLocalizationFacade = $this->createStub(AdministratorLocalizationFacade::class);
        $administratorLocalizationFacade->method('getCurrentAdminLocaleOrDefault')->willReturn('en');

        return new DateTimeAgoRuntime($dateTimeFormatter, $administratorLocalizationFacade, Clock::get());
    }
}
