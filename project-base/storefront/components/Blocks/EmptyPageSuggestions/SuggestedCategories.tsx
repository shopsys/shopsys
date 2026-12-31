import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeListedCategoryFragment } from 'graphql/requests/categories/fragments/ListedCategoryFragment.generated';
import { useId } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';
import { SuggestionsSectionHeader } from './SuggestionsSectionHeader';

type SuggestedCategoriesProps = {
    categories: TypeListedCategoryFragment[];
};

/**
 * The categories are chips in one scrolling row on a phone, so they do not push the products below off the screen,
 * and tiles like the subcategories of a category from the tablet up.
 */
export const SuggestedCategories: FC<SuggestedCategoriesProps> = ({ categories }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const [catalogUrl] = getInternationalizedStaticUrls(['/catalog'], url);
    const headingId = useId();

    return (
        <Webline>
            <section aria-labelledby={headingId} data-tid={TIDs.empty_page_suggestions_categories}>
                <SuggestionsSectionHeader
                    headingId={headingId}
                    link={{ href: catalogUrl, label: t('All categories'), skeletonType: 'catalog' }}
                    title={t('Categories')}
                />

                <ul className="hide-scrollbar flex gap-2 overflow-x-auto overscroll-x-contain md:grid md:grid-cols-[repeat(auto-fill,minmax(210px,1fr))] md:gap-3 md:overflow-visible">
                    {categories.map((category) => (
                        <li key={category.uuid} className="shrink-0">
                            <SuggestedCategoryLink category={category} />
                        </li>
                    ))}
                </ul>
            </section>
        </Webline>
    );
};

const SuggestedCategoryLink: FC<{ category: TypeListedCategoryFragment }> = ({ category }) => (
    <ExtendedNextLink
        href={`${getStringWithoutTrailingSlash(category.slug)}/`}
        type="category"
        className={twMergeCustom(
            'border-background-more bg-background-more text-text-default flex h-full items-center gap-2 rounded-full border py-1.5 pr-4 pl-1.5 text-sm font-semibold whitespace-nowrap no-underline transition-[box-shadow,border-color,background-color,color] duration-200 ease-out',
            'hover:border-border-less hover:bg-background-default hover:text-text-default hover:no-underline',
            'motion-reduce:duration-0 pointer-fine:hover:shadow-[0_12px_24px_-18px_rgb(37_40_61/40%),0_4px_10px_-8px_rgb(37_40_61/24%)]',
            'md:gap-3 md:rounded-xl md:px-3 md:py-2 md:whitespace-normal',
        )}
    >
        {category.mainImage && (
            <span
                className="flex size-8 shrink-0 items-center justify-center md:size-15"
                data-tid={TIDs.simple_navigation_image}
            >
                <Image
                    alt={getImageAlt(category.mainImage.name, category.name)}
                    className="h-auto max-h-full w-auto max-w-full rounded-md object-contain mix-blend-multiply"
                    height={60}
                    src={category.mainImage.url}
                    width={60}
                />
            </span>
        )}

        {category.name}
    </ExtendedNextLink>
);
