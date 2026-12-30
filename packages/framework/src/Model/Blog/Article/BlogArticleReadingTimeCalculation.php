<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Blog\Article;

class BlogArticleReadingTimeCalculation
{
    protected const int WORDS_PER_MINUTE = 200;

    /**
     * @return int Estimated reading time in whole minutes, 0 when the text contains no words
     */
    public function calculateReadingTimeInMinutes(?string $htmlText): int
    {
        $wordCount = (int)preg_match_all('/\S+/u', $this->getPlainText($htmlText ?? ''));

        return (int)ceil($wordCount / static::WORDS_PER_MINUTE);
    }

    protected function getPlainText(string $htmlText): string
    {
        // tags have to be stripped before entities are decoded, otherwise "&lt;5" would turn into an unclosed tag and the rest of the text would be lost
        return $htmlText
            |> (fn ($v) => str_replace('<', ' <', $v))
            |> strip_tags(...)
            |> html_entity_decode(...);
    }
}
