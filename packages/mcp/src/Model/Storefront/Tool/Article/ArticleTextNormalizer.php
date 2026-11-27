<?php

declare(strict_types=1);

namespace Shopsys\McpBundle\Model\Storefront\Tool\Article;

class ArticleTextNormalizer
{
    /**
     * The frontend API returns a product list of the page builder as a placeholder the storefront replaces with products,
     * an agent gets the catalog numbers of the products instead
     */
    public function normalize(string $text): string
    {
        return (string)preg_replace_callback(
            '/\|\|\|\[gjc-comp-ProductList&#61;([^\]]*)\]\|\|\|/',
            static fn (array $matches): string => sprintf(
                '<p>Products with catalog numbers %s, call search_products with a catalog number to get them.</p>',
                implode(', ', explode(',', $matches[1])),
            ),
            $text,
        );
    }
}
