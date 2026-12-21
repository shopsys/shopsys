import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ArrowSecondaryIcon } from 'components/Basic/Icon/ArrowSecondaryIcon';
import { PageType } from 'store/slices/createPageLoadingStateSlice';

type SuggestionsSectionHeaderProps = {
    title: string;
    headingId: string;
    link?: {
        href: string;
        label: string;
        skeletonType: PageType;
    };
};

export const SuggestionsSectionHeader: FC<SuggestionsSectionHeaderProps> = ({ title, headingId, link }) => (
    <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="h3" id={headingId}>
            {title}
        </h2>

        {link && (
            <ExtendedNextLink
                className="group font-secondary text-link-default hover:text-link-hovered flex shrink-0 items-center gap-2 text-sm font-semibold no-underline"
                href={link.href}
                skeletonType={link.skeletonType}
            >
                {link.label}
                <ArrowSecondaryIcon className="size-3 -rotate-90 transition-transform group-hover:translate-x-0.5" />
            </ExtendedNextLink>
        )}
    </div>
);
