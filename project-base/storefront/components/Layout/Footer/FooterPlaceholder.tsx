import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { FIELD_SMALL_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { twJoin } from 'tailwind-merge';
import { FooterArticle } from 'types/footerArticle';
import { FooterCarriersSkeleton } from './FooterCarriers';
import { FooterLayout } from './FooterLayout';
import { FooterMenu } from './FooterMenu';
import { FooterSocialLinksPlaceholder } from './FooterSocialLinks';

type FooterPlaceholderProps = {
    footerArticles: FooterArticle[];
};

/**
 * Has the layout of the footer, so nothing moves when the footer renders, and the links for crawlers. The newsletter
 * form, the carriers and the social icons wait for the footer as skeletons.
 */
export const FooterPlaceholder: FC<FooterPlaceholderProps> = ({ footerArticles }) => (
    <FooterLayout
        carriers={<FooterCarriersSkeleton />}
        menu={!!footerArticles.length && <FooterMenu footerArticles={footerArticles} />}
        newsletterForm={<Skeleton className={twJoin(FIELD_SMALL_HEIGHT_CLASS_NAME, 'w-full rounded-input')} />}
        socialLinks={<FooterSocialLinksPlaceholder />}
    />
);
