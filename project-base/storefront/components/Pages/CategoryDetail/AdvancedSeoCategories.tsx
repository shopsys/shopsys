import { Tag } from 'components/Basic/Tag/Tag';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';

type AdvancedSeoCategoriesProps = {
    readyCategorySeoMixLinks: TypeCategoryDetailFragment['readyCategorySeoMixLinks'];
};

export const AdvancedSeoCategories: FC<AdvancedSeoCategoriesProps> = ({ readyCategorySeoMixLinks }) => {
    const { t } = useTranslation();

    return (
        <Webline className="flex flex-wrap items-center gap-5" tid={TIDs.seo_categories}>
            <span className="text-sm font-semibold">{t('You might be interested')}</span>

            {readyCategorySeoMixLinks.map((item) => (
                <Tag
                    key={item.slug}
                    className="bg-background-accent-less text-text-default max-w-full min-w-0 shrink text-center wrap-break-word whitespace-normal"
                    href={item.slug}
                    type="category"
                >
                    {item.name}
                </Tag>
            ))}
        </Webline>
    );
};
