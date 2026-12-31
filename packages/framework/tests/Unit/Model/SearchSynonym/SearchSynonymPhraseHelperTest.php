<?php

declare(strict_types=1);

namespace Tests\FrameworkBundle\Unit\Model\SearchSynonym;

use InvalidArgumentException;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Shopsys\FrameworkBundle\Model\SearchSynonym\SearchSynonymPhraseHelper;

class SearchSynonymPhraseHelperTest extends TestCase
{
    /**
     * @return iterable<string, array{phrases: string[], expectedPhrases: string[]}>
     */
    public static function getNormalizePhrasesData(): iterable
    {
        yield 'lowercases and keeps diacritics' => [
            'phrases' => ['Lednička', 'CHLADNIČKA'],
            'expectedPhrases' => ['lednička', 'chladnička'],
        ];

        yield 'trims and collapses inner whitespace of multi-word phrases' => [
            'phrases' => ["  chladicí \t  box ", 'lednice'],
            'expectedPhrases' => ['chladicí box', 'lednice'],
        ];

        yield 'replaces semicolons with spaces' => [
            'phrases' => ['a;b', ' ; c ;; d'],
            'expectedPhrases' => ['a b', 'c d'],
        ];

        yield 'removes empty phrases and duplicates differing only in case' => [
            'phrases' => ['lednička', '', '   ', 'Lednička', 'chladnička'],
            'expectedPhrases' => ['lednička', 'chladnička'],
        ];

        yield 'keeps phrases differing in diacritics' => [
            'phrases' => ['lednička', 'lednicka'],
            'expectedPhrases' => ['lednička', 'lednicka'],
        ];
    }

    /**
     * @param string[] $phrases
     * @param string[] $expectedPhrases
     */
    #[DataProvider('getNormalizePhrasesData')]
    public function testNormalizePhrases(array $phrases, array $expectedPhrases): void
    {
        $this->assertSame($expectedPhrases, SearchSynonymPhraseHelper::normalizePhrases($phrases));
    }

    /**
     * @return iterable<string, array{phrase: string}>
     */
    public static function getBlankPhraseData(): iterable
    {
        yield 'empty string' => ['phrase' => ''];

        yield 'whitespace only' => ['phrase' => " \t "];

        yield 'semicolons only' => ['phrase' => ' ;; '];
    }

    #[DataProvider('getBlankPhraseData')]
    public function testNormalizePhraseThrowsExceptionForBlankPhrase(string $phrase): void
    {
        $this->expectException(InvalidArgumentException::class);

        SearchSynonymPhraseHelper::normalizePhrase($phrase);
    }
}
