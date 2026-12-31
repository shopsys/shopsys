import { ArticleMetadata } from 'components/Basic/Head/ArticleMetadata';
import { BreadcrumbsMetadata } from 'components/Basic/Head/BreadcrumbsMetadata';
import { LogoMetadata } from 'components/Basic/Head/LogoMetadata';
import { ProductMetadata } from 'components/Basic/Head/ProductMetadata';
import { SearchMetadata } from 'components/Basic/Head/SearchMetadata';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { TypeAvailabilityStatusEnum } from 'graphql/types';
import { ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { serializeJsonForScriptTag } from 'utils/serialization/serializeJsonForScriptTag';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const organizationName = vi.hoisted(() => ({ value: 'Example' as string | null }));
const organizationTaxIds = vi.hoisted(() => ({
    companyTaxNumber: '2120123456' as string | null,
    companyVatNumber: 'SK2120123456' as string | null,
}));

beforeEach(() => {
    organizationName.value = 'Example';
    organizationTaxIds.companyTaxNumber = '2120123456';
    organizationTaxIds.companyVatNumber = 'SK2120123456';
});

vi.mock('graphql/requests/productReviews/queries/ProductReviewsQuery.generated', () => ({
    useProductReviewsQuery: () => [{ data: undefined }],
}));

vi.mock('next/head', () => ({ default: ({ children }: { children: ReactNode }) => children }));
vi.mock('next/router', () => ({ useRouter: () => ({ asPath: '/product/' }) }));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://shop.example/', currencyCode: 'CZK', fallbackTimezone: 'Europe/Prague' }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/hledat'],
}));
vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [
        {
            data: {
                settings: {
                    seo: {
                        organization: {
                            name: organizationName.value,
                            ...organizationTaxIds,
                            companyNumber: '123',
                            description: 'Company',
                            street: 'Main 1',
                            city: 'Prague',
                            postcode: '11000',
                            country: 'CZ',
                            logo: { __typename: 'Image', name: 'Logo', url: 'https://shop.example/logo.png' },
                            socialNetworkUrls: ['https://social.example/company'],
                        },
                    },
                },
            },
        },
    ],
}));

const renderMetadataScript = (element: ReactElement) => {
    const container = document.createElement('div');
    container.innerHTML = renderToStaticMarkup(element);
    return container.querySelector('script');
};

const readMetadata = (element: ReactElement) => JSON.parse(renderMetadataScript(element)!.textContent!);

const product = {
    __typename: 'RegularProduct',
    fullName: 'Product',
    images: [{ url: 'https://shop.example/1.jpg' }, { url: 'https://shop.example/2.jpg' }],
    description: '<p>First</p><p><strong>Second</strong></p>',
    catalogNumber: 'SKU',
    ean: '1234567890123',
    price: { priceWithVat: '120' },
    breadcrumb: [
        { __typename: 'Link', name: 'Small appliances', slug: '/small-appliances' },
        { __typename: 'Link', name: 'Coffee', slug: '/coffee' },
        { __typename: 'Link', name: 'Product', slug: '/product' },
    ],
    availability: { status: TypeAvailabilityStatusEnum.InStock },
    isInquiryType: false,
    isSellingDenied: false,
} as TypeProductDetailFragment;

describe('server-rendered JSON-LD', () => {
    test('uses the current domain and localized search path without escaping the template variable', () => {
        expect(readMetadata(<SearchMetadata />).potentialAction.target.urlTemplate).toBe(
            'https://shop.example/hledat?q={q}',
        );
    });

    test('prepends the homepage and numbers the complete breadcrumb hierarchy', () => {
        const metadata = readMetadata(
            <BreadcrumbsMetadata
                breadcrumbs={[
                    { __typename: 'Link', name: 'Category', slug: '/category/' },
                    { __typename: 'Link', name: 'Product', slug: '/product/' },
                ]}
            />,
        );
        expect(metadata.itemListElement).toEqual([
            { '@type': 'ListItem', position: 1, name: 'Home page', item: 'https://shop.example/' },
            { '@type': 'ListItem', position: 2, name: 'Category', item: 'https://shop.example/category/' },
            { '@type': 'ListItem', position: 3, name: 'Product' },
        ]);
    });

    test('outputs all product images, plain text, EAN and an absolute offer URL', () => {
        const metadata = readMetadata(<ProductMetadata product={product} />);
        expect(metadata.image).toEqual(['https://shop.example/1.jpg', 'https://shop.example/2.jpg']);
        expect(metadata.description).toBe('First Second');
        expect(metadata.gtin13).toBe('1234567890123');
        expect(metadata).not.toHaveProperty('mpn');
        expect(metadata.offers).toMatchObject({
            '@type': 'Offer',
            url: 'https://shop.example/product/',
            price: '120',
            itemCondition: 'https://schema.org/NewCondition',
            availability: 'https://schema.org/InStock',
        });
    });

    test.each([{ isInquiryType: true }, { isSellingDenied: true }])(
        'outputs a non-purchasable product only with its reviews: %o',
        (flags) => {
            const productWithoutOffer = { ...product, ...flags };
            const reviewsSummary = {
                __typename: 'ProductReviewsSummary' as const,
                totalCount: 2,
                averageRating: 4.5,
                ratingCounts: [],
            };

            expect(renderMetadataScript(<ProductMetadata product={productWithoutOffer} />)).toBeNull();

            const metadata = readMetadata(<ProductMetadata product={{ ...productWithoutOffer, reviewsSummary }} />);
            expect(metadata).not.toHaveProperty('offers');
            expect(metadata.aggregateRating).toMatchObject({ ratingValue: 4.5, reviewCount: 2 });
        },
    );

    test('outputs the path of the main category without the product', () => {
        const [, , productBreadcrumb] = product.breadcrumb;

        expect(readMetadata(<ProductMetadata product={product} />).category).toBe('Small appliances > Coffee');
        expect(
            readMetadata(<ProductMetadata product={{ ...product, breadcrumb: [productBreadcrumb] }} />),
        ).not.toHaveProperty('category');
    });

    test('limits the price validity only by the end of an active special price', () => {
        const nextPriceChange = '2027-01-10T22:59:59+00:00';
        const readOffer = (percentageDiscount: number | null, priceChange: string | null) =>
            readMetadata(
                <ProductMetadata
                    product={{
                        ...product,
                        price: { ...product.price, percentageDiscount, nextPriceChange: priceChange },
                    }}
                />,
            ).offers;

        expect(readOffer(20, nextPriceChange).priceValidUntil).toBe('2027-01-10');
        expect(readOffer(20, '2027-01-10T23:00:00+00:00').priceValidUntil).toBe('2027-01-11');
        expect(readOffer(null, nextPriceChange)).not.toHaveProperty('priceValidUntil');
        expect(readOffer(null, null)).not.toHaveProperty('priceValidUntil');
    });

    test('aggregates only purchasable variant prices', () => {
        const mainVariant = {
            ...product,
            __typename: 'MainVariant',
            variants: [
                { ...product, price: { priceWithVat: '150' } },
                { ...product, price: { priceWithVat: '90' } },
                { ...product, isInquiryType: true, price: { priceWithVat: '0' } },
                { ...product, isSellingDenied: true, price: { priceWithVat: '999' } },
            ],
        } as unknown as TypeMainVariantDetailFragment;
        const offer = readMetadata(<ProductMetadata product={mainVariant} />).offers;
        expect(offer).toMatchObject({ '@type': 'AggregateOffer', lowPrice: 90, highPrice: 150 });
        expect(offer).not.toHaveProperty('price');
        expect(renderMetadataScript(<ProductMetadata product={{ ...mainVariant, variants: [] }} />)).toBeNull();
    });

    test('shares organization details with the article publisher and enriches blog authors', () => {
        const organization = readMetadata(<LogoMetadata />);
        const article = readMetadata(
            <ArticleMetadata
                headline="Article"
                type="BlogPosting"
                datePublished="2026-08-01T10:00:00Z"
                dateModified="2026-09-01T10:00:00Z"
                authorName="Author"
                authorJobTitle="Editor"
                authorImage="https://shop.example/author.jpg"
                imageUrl="https://shop.example/article.jpg"
            />,
        );
        expect(article).toMatchObject({
            '@type': 'BlogPosting',
            datePublished: '2026-08-01T10:00:00Z',
            dateModified: '2026-09-01T10:00:00Z',
            image: 'https://shop.example/article.jpg',
            author: { '@type': 'Person', name: 'Author', jobTitle: 'Editor', image: 'https://shop.example/author.jpg' },
        });
        const { '@context': context, ...publisher } = organization;
        expect(context).toBe('https://schema.org');
        expect(article.publisher).toEqual(publisher);
        expect(organization.taxID).toBe('2120123456');
        expect(organization.vatID).toBe('SK2120123456');
        expect(organization.identifier).toEqual({ '@type': 'PropertyValue', propertyID: 'IČO', value: '123' });
        expect(organization.address['@type']).toBe('PostalAddress');
        expect(organization.logo).toBe('https://shop.example/logo.png');
        expect(organization.sameAs).toEqual(['https://social.example/company']);
    });

    test.each([
        [null, null],
        ['2120123456', null],
        [null, 'SK2120123456'],
        ['', ''],
    ])('omits missing tax identifiers independently: %s / %s', (taxNumber, vatNumber) => {
        organizationTaxIds.companyTaxNumber = taxNumber;
        organizationTaxIds.companyVatNumber = vatNumber;

        const organization = readMetadata(<LogoMetadata />);
        const article = readMetadata(<ArticleMetadata headline="Article" />);

        for (const metadata of [organization, article.publisher]) {
            if (taxNumber) {
                expect(metadata.taxID).toBe(taxNumber);
            } else {
                expect(metadata).not.toHaveProperty('taxID');
            }
            if (vatNumber) {
                expect(metadata.vatID).toBe(vatNumber);
            } else {
                expect(metadata).not.toHaveProperty('vatID');
            }
        }
    });

    test('uses the shop operator as the author of an article without its own author', () => {
        expect(readMetadata(<ArticleMetadata headline="Article" type="BlogPosting" />).author).toEqual({
            '@type': 'Organization',
            name: 'Example',
            url: 'https://shop.example/',
        });
    });

    test('omits the author when neither the author nor the shop operator has a name', () => {
        organizationName.value = null;

        expect(readMetadata(<ArticleMetadata headline="Article" type="BlogPosting" />)).not.toHaveProperty('author');
    });

    test('keeps regular articles and unknown historical dates unmodified', () => {
        const metadata = readMetadata(<ArticleMetadata headline="Article" />);
        expect(metadata['@type']).toBe('Article');
        expect(metadata).not.toHaveProperty('datePublished');
        expect(metadata).not.toHaveProperty('dateModified');
    });

    test('preserves malicious text as data without creating a second script', () => {
        const text = '</script><script>alert(1)</script>';
        const encoded = serializeJsonForScriptTag({ text });
        expect(encoded).not.toContain('<');
        expect(JSON.parse(encoded)).toEqual({ text });
        const container = document.createElement('div');
        container.innerHTML = renderToStaticMarkup(<ArticleMetadata headline={text} />);
        expect(container.querySelectorAll('script')).toHaveLength(1);
        expect(JSON.parse(container.querySelector('script')!.textContent!).headline).toBe(text);
    });
});
