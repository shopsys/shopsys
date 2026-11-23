import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { FooterContainer } from 'components/Layout/Footer/FooterContainer';

export const NewsletterFormPlaceholder: FC = () => (
    <FooterContainer className="bg-background-brand border-t-0!">
        <div className="vl:grid-cols-[minmax(20rem,28rem)_minmax(0,32rem)] vl:justify-center vl:gap-12 grid grid-cols-1 items-center gap-4">
            <div className="flex flex-col gap-2">
                <Skeleton className="bg-white-alpha-200 h-3 w-24" />
                <Skeleton className="rounded-input bg-white-alpha-100 h-12 w-full max-w-md" />
            </div>

            <div className="flex w-full flex-col gap-2 lg:gap-3">
                <div className="flex items-start gap-2 lg:gap-3">
                    <Skeleton className="bg-white-alpha-100 h-12 min-w-0 flex-1 rounded-lg" />
                    <Skeleton className="bg-white-alpha-100 h-12 w-16 shrink-0 rounded-lg" />
                </div>
                <Skeleton className="bg-white-alpha-200 h-4 w-64" />
            </div>
        </div>
    </FooterContainer>
);
