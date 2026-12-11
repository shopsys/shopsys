import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { FIELD_SMALL_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { twJoin } from 'tailwind-merge';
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
            <Skeleton className={twJoin(FIELD_SMALL_HEIGHT_CLASS_NAME, 'w-full rounded-input')} />
            <FooterNewsletterAgreement />
        </div>
    </FooterNewsletterBand>
);
