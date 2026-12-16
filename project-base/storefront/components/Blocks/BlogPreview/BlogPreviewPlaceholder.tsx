import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { Webline } from 'components/Layout/Webline/Webline';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { BlogPreviewProps } from './BlogPreview';
import { BlogPreviewMain } from './BlogPreviewMain';
import { BlogPreviewSide } from './BlogPreviewSide';

type BlogPreviewPlaceholderProps = Pick<BlogPreviewProps, 'blogArticles' | 'blogName' | 'blogUrl'>;

export const BlogPreviewPlaceholder: FC<BlogPreviewPlaceholderProps> = ({ blogArticles, blogName, blogUrl }) => {
    const { t } = useTranslation();

    const blogItems = mapConnectionEdges(blogArticles);
    const blogMainItems = blogItems?.slice(0, 3);
    const blogSideItems = blogItems?.slice(3);

    const isDesktop = useMediaMin('xl');

    return (
        <Webline className="z-above relative">
            <div className="mb-5 flex items-center justify-between">
                <span className="h3 text-text-inverted">{blogName || t('Magazine')}</span>

                {!!blogUrl && (
                    <ExtendedNextLink
                        className="group font-secondary text-text-inverted hover:text-text-inverted flex items-center gap-2 text-sm font-semibold tracking-wide no-underline hover:underline"
                        href={blogUrl}
                        type="blogCategory"
                    >
                        {t('All articles')}
                        <ArrowSecondaryIcon className="size-3 -rotate-90 transition-transform group-hover:translate-x-0.5" />
                    </ExtendedNextLink>
                )}
            </div>

            <div
                className={twJoin(
                    'hide-scrollbar grid snap-x snap-mandatory grid-flow-col gap-5 overflow-x-auto overflow-y-hidden overscroll-x-contain xl:flex xl:justify-between xl:gap-10',
                    'auto-cols-[60%] md:auto-cols-[40%] lg:auto-cols-[30%]',
                )}
            >
                {isDesktop ? (
                    <>
                        {!!blogMainItems && <BlogPreviewMain isPlaceholder articles={blogMainItems} />}
                        {!!blogSideItems && <BlogPreviewSide isPlaceholder articles={blogSideItems} />}
                    </>
                ) : (
                    !!blogItems && <BlogPreviewMain isPlaceholder articles={blogItems} />
                )}
            </div>
        </Webline>
    );
};
