import { Flag } from 'components/Basic/Flag/Flag';
import { Image } from 'components/Basic/Image/Image';
import { GrapesJsParser } from 'components/Basic/UserText/GrapesJsParser';
import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { VISIBLE_SLIDER_ITEMS_ARTICLE } from 'components/Blocks/Product/productsSliderConstants';
import { BlogLayout } from 'components/Layout/BlogLayout';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { BlogArticleAuthorBox } from 'components/Pages/BlogArticle/BlogArticleAuthorBox';
import { BlogArticleByline } from 'components/Pages/BlogArticle/BlogArticleByline';
import { BlogArticleRelatedArticles } from 'components/Pages/BlogArticle/BlogArticleRelatedArticles';
import { TIDs } from 'cypress/tids';
import { TypeBlogArticleDetailFragment } from 'graphql/requests/articlesInterface/blogArticles/fragments/BlogArticleDetailFragment.generated';
import { useMemo } from 'react';
import { ARTICLE_INTRODUCTION_ANCHOR_ID, getArticleHtmlHeadingAnchors } from 'utils/articleHeadingAnchors';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';

type BlogArticleDetailContentProps = {
    blogArticle: TypeBlogArticleDetailFragment;
};

export const BlogArticleDetailContent: FC<BlogArticleDetailContentProps> = ({ blogArticle }) => {
    const { t } = useTranslation();
    const { headings, htmlWithHeadingAnchors } = useMemo(
        () => getArticleHtmlHeadingAnchors(blogArticle.text ?? ''),
        [blogArticle.text],
    );
    const subcategories = blogArticle.blogCategories.filter((blogCategory) => !!blogCategory.parent);

    return (
        <VerticalStack gap="md">
            <BlogLayout
                activeCategoryUuid={blogArticle.mainBlogCategoryUuid}
                heading={
                    <div className="flex scroll-mt-fixed-header flex-col gap-3" id={ARTICLE_INTRODUCTION_ANCHOR_ID}>
                        <h1>{blogArticle.seo.h1 || blogArticle.name}</h1>

                        <BlogArticleByline blogArticle={blogArticle} />
                    </div>
                }
                headings={headings}
                isSignpostBelowContentOnMobile
            >
                {blogArticle.mainImage && (
                    <div className="flex overflow-hidden rounded-xl">
                        <Image
                            priority
                            alt={getImageAlt(blogArticle.mainImage.name, blogArticle.name)}
                            height={600}
                            sizes="(max-width: 1239px) 100vw, 840px"
                            src={blogArticle.mainImage.url}
                            width={1280}
                        />
                    </div>
                )}

                {!!blogArticle.text && (
                    <div data-tid={TIDs.blog_article_content}>
                        <GrapesJsParser
                            text={htmlWithHeadingAnchors}
                            visibleSliderItems={VISIBLE_SLIDER_ITEMS_ARTICLE}
                        />
                    </div>
                )}

                {subcategories.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm">{t('Categories')}</span>

                        {subcategories.map((blogCategory) => (
                            <Flag key={blogCategory.uuid} href={blogCategory.link} type="blog">
                                {blogCategory.name}
                            </Flag>
                        ))}
                    </div>
                )}

                {blogArticle.author && <BlogArticleAuthorBox author={blogArticle.author} />}

                <BlogArticleRelatedArticles key={blogArticle.uuid} blogArticleUuid={blogArticle.uuid} />
            </BlogLayout>

            <DeferredLastVisitedProducts />
        </VerticalStack>
    );
};
