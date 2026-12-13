<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\SearchSynonym;

use InvalidArgumentException;

class SearchSynonymPhraseHelper
{
    /**
     * Phrases are stored lowercase with single spaces so that the same phrase typed differently is recognized as a duplicate.
     * A semicolon is replaced by a space, the search splits words by it anyway, and the exported phrases would break
     * the CSV import, which takes the semicolon as the delimiter.
     */
    public static function normalizePhrase(string $phrase): string
    {
        $normalizedPhrase = static::normalize($phrase);

        if ($normalizedPhrase === '') {
            throw new InvalidArgumentException('A search synonym phrase must not be blank.');
        }

        return $normalizedPhrase;
    }

    /**
     * @param string[] $phrases
     * @return string[]
     */
    public static function normalizePhrases(array $phrases): array
    {
        return $phrases
            |> (static fn (array $values) => array_map(static::normalize(...), $values))
            |> (static fn (array $values) => array_filter($values, static fn (string $value) => $value !== ''))
            |> array_unique(...)
            |> array_values(...);
    }

    protected static function normalize(string $phrase): string
    {
        return $phrase
            |> (static fn (string $value) => preg_replace('/[\s;]+/u', ' ', $value))
            |> trim(...)
            |> mb_strtolower(...);
    }
}
