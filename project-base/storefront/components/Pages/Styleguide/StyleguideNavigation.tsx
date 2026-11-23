import { twJoin } from 'tailwind-merge';

export type StyleguideNavigationGroup = {
    title: string;
    sections: { id: string; title: string }[];
};

type StyleguideNavigationProps = {
    activeSectionId: string | null;
    groups: StyleguideNavigationGroup[];
};

export const StyleguideNavigation: FC<StyleguideNavigationProps> = ({ activeSectionId, groups }) => (
    <nav
        aria-label="Styleguide sections"
        className="vl:sticky vl:top-[calc(var(--sticky-navigation-offset,0px)+var(--spacing-5))] vl:max-h-[calc(100vh-var(--sticky-navigation-offset,0px)-var(--spacing-10))] vl:overflow-y-auto vl:overscroll-contain bg-background-more flex flex-col gap-5 rounded-xl px-2 py-4"
    >
        <div className="vl:grid-cols-1 grid grid-cols-2 gap-5 md:grid-cols-3">
            {groups.map((group) => (
                // in the single column a line separates the groups, so a title starts its group instead of ending the previous one
                <div
                    key={group.title}
                    className="vl:border-border-less vl:border-t vl:pt-4 vl:first:border-t-0 vl:first:pt-0 flex flex-col gap-2"
                >
                    <p className="text-text-default px-3 text-xs font-bold tracking-wider uppercase">{group.title}</p>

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
                // a row with a hover background reads as clickable, unlike the plain group title above it
                'hover:bg-background-default block rounded-lg px-3 py-1.5 text-sm no-underline transition-colors hover:no-underline',
                isActive
                    ? 'bg-background-default text-text-accent hover:text-text-accent font-semibold'
                    : 'text-text-default hover:text-text-accent',
            )}
        >
            {title}
        </a>
    </li>
);
