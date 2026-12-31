import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { FIELD_SMALL_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import dynamic from 'next/dynamic';
import { twJoin } from 'tailwind-merge';
import { useDeferredRender } from 'utils/useDeferredRender';
import { FooterCarriersSkeleton } from './FooterCarriers';
import { FooterLayout } from './FooterLayout';
import { FooterMenu } from './FooterMenu';
import { FooterSocialLinksPlaceholder } from './FooterSocialLinks';
import { useFooterArticles } from './footerUtils';

const FooterNewsletterFormSkeleton: FC = () => (
    <Skeleton className={twJoin(FIELD_SMALL_HEIGHT_CLASS_NAME, 'rounded-input w-full')} />
);

const FooterNewsletterForm = dynamic(
    () => import('./NewsletterForm/FooterNewsletterForm').then((component) => component.FooterNewsletterForm),
    { ssr: false, loading: () => <FooterNewsletterFormSkeleton /> },
);

const FooterCarriers = dynamic(() => import('./FooterCarriers').then((component) => component.FooterCarriers), {
    ssr: false,
    loading: () => <FooterCarriersSkeleton />,
});

const FooterSocialLinks = dynamic(
    () => import('./FooterSocialLinks').then((component) => component.FooterSocialLinks),
    { ssr: false, loading: () => <FooterSocialLinksPlaceholder /> },
);

/**
 * Renders the layout of the footer and its links for crawlers right away, so nothing moves when the rest renders.
 * Only the newsletter form, the carriers and the social icons wait as skeletons; the article columns stay mounted,
 * so an accordion opened in the meantime stays open.
 */
export const DeferredFooter: FC = () => {
    const footerArticles = useFooterArticles();
    const shouldRender = useDeferredRender('footer');

    return (
        <FooterLayout
            carriers={shouldRender ? <FooterCarriers /> : <FooterCarriersSkeleton />}
            menu={!!footerArticles.length && <FooterMenu footerArticles={footerArticles} />}
            newsletterForm={shouldRender ? <FooterNewsletterForm /> : <FooterNewsletterFormSkeleton />}
            socialLinks={shouldRender ? <FooterSocialLinks /> : <FooterSocialLinksPlaceholder />}
        />
    );
};
