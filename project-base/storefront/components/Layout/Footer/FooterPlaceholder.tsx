import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { IS_FOOTER_NEWSLETTER_ENABLED } from 'config/constants';
import { TIDs } from 'cypress/tids';
import { Fragment } from 'react';
import { twJoin } from 'tailwind-merge';
import { FooterArticle } from 'types/footerArticle';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { FooterProps } from './Footer';
import { FooterContainer } from './FooterContainer';
import { FooterCopyright } from './FooterCopyright';
import { FooterCarriersSkeleton } from './FooterExtras';
import { FooterHelp } from './FooterHelp';
import { FooterNewsletterPlaceholder } from './FooterNewsletter';
import {
    FOOTER_ACCORDION_CLASS_NAME,
    FOOTER_ACCORDION_TITLE_CLASS_NAME,
    FOOTER_COLUMN_CLASS_NAME,
    FOOTER_COLUMN_LINK_CLASS_NAME,
    FOOTER_COLUMN_TITLE_CLASS_NAME,
    FOOTER_EXTRAS_CLASS_NAME,
    FOOTER_GRID_CLASS_NAME,
    FOOTER_NAVIGATION_CLASS_NAME,
} from './footerUtils';

/**
 * Has the layout of the footer, so nothing moves when the footer renders, and the links for crawlers. The newsletter
 * form, the carriers and the social icons wait for the footer as skeletons.
 */
export const FooterPlaceholder: FC<FooterProps> = ({ simpleFooter, footerArticles }) => {
    if (simpleFooter) {
        return (
            <FooterContainer paddingClassName="">
                <FooterCopyright />
            </FooterContainer>
        );
    }

    return (
        <>
            {IS_FOOTER_NEWSLETTER_ENABLED && <FooterNewsletterPlaceholder />}

            <FooterContainer paddingClassName="pt-10 lg:pt-12">
                <div className={FOOTER_GRID_CLASS_NAME}>
                    <FooterHelp />

                    {!!footerArticles?.length && <FooterMenuPlaceholder footerArticles={footerArticles} />}
                </div>

                <div className={FOOTER_EXTRAS_CLASS_NAME}>
                    <FooterCarriersSkeleton />
                    <FooterSocialLinksPlaceholder />
                </div>

                <FooterCopyright className="border-footer-border border-t" />
            </FooterContainer>
        </>
    );
};

const FooterSocialLinksPlaceholder: FC = () => (
    <div className="lg:ml-auto" data-tid={TIDs.footer_social_links}>
        <span className="sr-only">
            <a href="https://example.com/demo-shop/instagram" rel="noreferrer" target="_blank">
                Instagram
            </a>
            <a href="https://example.com/demo-shop/facebook" rel="noreferrer" target="_blank">
                Facebook
            </a>
            <a href="https://example.com/demo-shop/youtube" rel="noreferrer" target="_blank">
                Youtube
            </a>
        </span>
        <Skeleton className="h-6 w-26" />
    </div>
);

const FooterMenuPlaceholder: FC<{ footerArticles: FooterArticle[] }> = ({ footerArticles }) => {
    const { t } = useTranslation();

    return (
        <nav aria-label={t('Footer navigation', { ns: 'accessibility' })} className={FOOTER_NAVIGATION_CLASS_NAME}>
            {footerArticles.map((item) => (
                <Fragment key={item.key}>
                    <div className={FOOTER_COLUMN_CLASS_NAME}>
                        <span className={FOOTER_COLUMN_TITLE_CLASS_NAME}>{item.title}</span>

                        <ul className="flex flex-col gap-2.5">
                            {item.items.map((article) => (
                                <li key={article.uuid}>
                                    <ExtendedNextLink
                                        className={FOOTER_COLUMN_LINK_CLASS_NAME}
                                        href={article.__typename === 'ArticleSite' ? article.slug : article.url}
                                        rel={article.external ? 'nofollow noreferrer noopener' : undefined}
                                        target={article.external ? '_blank' : undefined}
                                    >
                                        {article.name}
                                    </ExtendedNextLink>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* the closed accordion of the mobile layout */}
                    <div
                        className={twJoin(
                            FOOTER_ACCORDION_CLASS_NAME,
                            'flex items-center justify-between text-footer-foreground',
                        )}
                    >
                        <span className={FOOTER_ACCORDION_TITLE_CLASS_NAME}>{item.title}</span>
                        <ArrowIcon className="size-6 text-footer-icon" />
                    </div>
                </Fragment>
            ))}
        </nav>
    );
};
