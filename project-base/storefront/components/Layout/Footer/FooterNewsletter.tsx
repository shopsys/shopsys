import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { FooterNewsletterBand } from './FooterNewsletterBand';
import { FooterNewsletterForm } from './NewsletterForm/FooterNewsletterForm';
import { FooterNewsletterAgreement } from './NewsletterForm/FooterNewsletterText';

/**
 * The newsletter as a band above the footer.
 */
export const FooterNewsletter: FC = () => (
    <FooterNewsletterBand>
        <FooterNewsletterForm />
    </FooterNewsletterBand>
);

export const FooterNewsletterPlaceholder: FC = () => (
    <FooterNewsletterBand>
        <div className="flex flex-col gap-2.5">
            <Skeleton className="h-14 w-full rounded-input" />
            <FooterNewsletterAgreement />
        </div>
    </FooterNewsletterBand>
);
