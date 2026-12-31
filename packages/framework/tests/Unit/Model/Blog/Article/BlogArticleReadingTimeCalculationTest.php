<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\Blog\Article;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Model\Blog\Article\BlogArticleReadingTimeCalculation;

class BlogArticleReadingTimeCalculationTest extends TestCase
{
    /**
     * @return iterable<string, array{string|null, int}>
     */
    public static function getReadingTimeData(): iterable
    {
        yield 'missing text' => [null, 0];

        yield 'markup without words' => ['<p>&nbsp;</p><div class="gjs-text"></div>', 0];

        yield 'single word' => ['<p>Hello</p>', 1];

        yield 'exactly one minute of words' => [self::createParagraphWithWords(200), 1];

        yield 'one word over a minute rounds up' => [self::createParagraphWithWords(201), 2];

        yield 'words split only by tags are counted separately' => [
            str_repeat('<li>word</li>', 401),
            3,
        ];

        yield 'words with diacritics are counted as single words' => [
            '<p>' . str_repeat('příliš žluťoučký kůň ', 100) . '</p>',
            2,
        ];

        yield 'text after an escaped less-than sign before a number is counted' => [
            '<p>teplota &lt;5 °C</p>' . self::createParagraphWithWords(450),
            3,
        ];

        yield 'text after an escaped less-than sign before a letter is counted' => [
            '<p>a&lt;b</p>' . self::createParagraphWithWords(450),
            3,
        ];
    }

    #[DataProvider('getReadingTimeData')]
    public function testCalculateReadingTimeInMinutes(?string $htmlText, int $expectedMinutes): void
    {
        $blogArticleReadingTimeCalculation = new BlogArticleReadingTimeCalculation();

        $this->assertSame($expectedMinutes, $blogArticleReadingTimeCalculation->calculateReadingTimeInMinutes($htmlText));
    }

    private static function createParagraphWithWords(int $wordCount): string
    {
        return '<p>' . implode(' ', array_fill(0, $wordCount, 'word')) . '</p>';
    }
}
