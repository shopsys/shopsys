import { twJoin } from 'tailwind-merge';

export type StyleguideNavigationGroup = {
    title: string;
    sections: { id: string; title: string }[];
};

type StyleguideNavigationProps = {
    activeSectionId: string | null;
    groups: StyleguideNavigationGroup[];
};

// from vl the navigation is a column beside the content that stays in view under the bar of the styleguide
export const StyleguideNavigation: FC<StyleguideNavigationProps> = ({ activeSectionId, groups }) => (
    <nav
        aria-label="Styleguide sections"
        className="thin-scrollbar vl:sticky vl:top-14 vl:h-[calc(100vh-3.5rem)] vl:overflow-y-auto vl:overscroll-contain border-border-less vl:border-r vl:border-b-0 vl:px-4 vl:py-10 border-b px-5 py-6"
    >
        <div className="vl:grid-cols-1 grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-3">
            {groups.map((group) => (
                <div key={group.title} className="flex flex-col gap-1">
                    <p className="px-3 pb-1 text-sm font-semibold">{group.title}</p>

                    <ul className="flex flex-col gap-0.5">
                        {group.sections.map((section) => (
                            <StyleguideNavigationLink
                                key={section.id}
                                id={section.id}
                                isActive={section.id === activeSectionId}
                                title={section.title}
                            />
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    </nav>
);

type StyleguideNavigationLinkProps = {
    id: string;
    isActive: boolean;
    title: string;
};

const StyleguideNavigationLink: FC<StyleguideNavigationLinkProps> = ({ id, isActive, title }) => (
    <li>
        <a
            aria-current={isActive ? 'location' : undefined}
            href={`#${id}`}
            className={twJoin(
                // the section in view gets a quiet fill, so the list reads as an outline of the page without lines
                'rounded-detail hover:bg-background-more block px-3 py-1.5 text-sm no-underline transition-colors hover:no-underline',
                isActive
                    ? 'bg-background-more text-text-accent hover:text-text-accent font-semibold'
                    : 'text-text-less hover:text-text-default',
            )}
        >
            {title}
        </a>
    </li>
);
