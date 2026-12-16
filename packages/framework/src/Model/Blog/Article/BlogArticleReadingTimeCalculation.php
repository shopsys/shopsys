<?php

declare(strict_types=1);

namespace Shopsys\FrameworkBundle\Model\Blog\Article;

use Shopsys\FrameworkBundle\Component\ClassExtension\ExtendedClassNameResolver;
use Shopsys\FrameworkBundle\Component\String\TransformStringHelper;

class BlogArticleReadingTimeCalculation
{
    protected const int WORDS_PER_MINUTE = 200;

    /**
     * @return int Estimated reading time in whole minutes, 0 when the text contains no words
     */
    public function calculateReadingTimeInMinutes(?string $htmlText): int
    {
        $plainText = ExtendedClassNameResolver::resolve(TransformStringHelper::class)::convertHtmlToPlainText($htmlText) ?? '';
        $wordCount = (int)preg_match_all('/\S+/u', $plainText);

        return (int)ceil($wordCount / static::WORDS_PER_MINUTE);
    }
}
