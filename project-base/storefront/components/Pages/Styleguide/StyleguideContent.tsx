import { LinkButton } from 'components/Forms/Button/LinkButton';
import { ErrorDebugSettingsContent } from 'components/Pages/ErrorPage/ErrorDebugSettingsContent';
import { createRef, ReactNode, RefObject, useMemo } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isEnvironment } from 'utils/isEnvironment';
import { useHashNavigation } from 'utils/ui/useHashNavigation';
import { StyleguideAlerts } from './StyleguideAlerts';
import { StyleguideCountBadges, StyleguideFlags, StyleguideStatusBadges } from './StyleguideBadges';
import { StyleguideBreadcrumbs } from './StyleguideBreadcrumbs';
import { StyleguideButtons } from './StyleguideButtons';
import { StyleguideCheckboxes } from './StyleguideCheckboxes';
import { StyleguideColorRoles } from './StyleguideColorRoles';
import { StyleguideColors } from './StyleguideColors';
import { StyleguideDrawer } from './StyleguideDrawer';
import { StyleguideDropzone } from './StyleguideDropzone';
import { StyleguideCode, StyleguideSection } from './StyleguideElements';
import { StyleguideEmptyStates } from './StyleguideEmptyStates';
import { StyleguideForms } from './StyleguideForms';
import { StyleguideHeaderFooterThemes } from './StyleguideHeaderFooterThemes';
import { StyleguideHover } from './StyleguideHover';
import { StyleguideIconButtons } from './StyleguideIconButtons';
import { StyleguideIcons } from './StyleguideIcons.generated';
import { StyleguideInfobox } from './StyleguideInfobox';
import { StyleguideLayout } from './StyleguideLayout';
import { StyleguideLinks } from './StyleguideLinks';
import { StyleguideLoading } from './StyleguideLoading';
import { StyleguideNavigation, StyleguideNavigationGroup } from './StyleguideNavigation';
import { StyleguideNotImplementedYet } from './StyleguideNotImplementedYet';
import { StyleguidePagination } from './StyleguidePagination';
import { StyleguidePopups } from './StyleguidePopups';
import { StyleguideRadiogroup } from './StyleguideRadiogroup';
import { StyleguideRadius } from './StyleguideRadius';
import { StyleguideRangeSlider } from './StyleguideRangeSlider';
import { StyleguideSelects } from './StyleguideSelects';
import { StyleguideShowcase } from './StyleguideShowcase';
import { StyleguideSpinboxes } from './StyleguideSpinboxes';
import { StyleguideTables } from './StyleguideTables';
import { StyleguideTabs } from './StyleguideTabs';
import { StyleguideToasts } from './StyleguideToasts';
import { StyleguideTooltips } from './StyleguideTooltips';
import { StyleguideTypography } from './StyleguideTypography';
import { ThemeColorBlock } from './themeColors';

const STYLEGUIDE_GROUPS = [
    'Foundations',
    'Actions',
    'Navigation',
    'Forms',
    'Feedback and overlays',
    'Data display',
    'Layout',
    'Development',
] as const;

type StyleguideSectionDefinition = {
    id: string;
    group: (typeof STYLEGUIDE_GROUPS)[number];
    title: string;
    description: ReactNode;
    content: ReactNode;
};

type StyleguideSectionWithRef = StyleguideSectionDefinition & { ref: RefObject<HTMLElement | null> };

const getStyleguideSections = (
    themeColorBlocks: ThemeColorBlock[] | undefined,
    errorDebugSettingsTitle: string,
): StyleguideSectionDefinition[] => [
    {
        id: 'typography',
        group: 'Foundations',
        title: 'Typography',
        description:
            'Heading levels and body text. Every heading tag has a matching class for text that must look like a heading without being one.',
        content: <StyleguideTypography />,
    },
    {
        id: 'color-roles',
        group: 'Foundations',
        title: 'Color roles',
        description:
            'Components take their colors from roles, not from the palette. Each text role is shown on the surface it is meant for.',
        content: <StyleguideColorRoles />,
    },
    ...(themeColorBlocks
        ? [
              {
                  id: 'colors',
                  group: 'Foundations' as const,
                  title: 'Colors',
                  description: (
                      <>
                          Theme tokens read from <StyleguideCode>styles/theme.css</StyleguideCode>, in the blocks and
                          order of the file. Shown only in development.
                      </>
                  ),
                  content: <StyleguideColors themeColorBlocks={themeColorBlocks} />,
              },
          ]
        : []),
    {
        id: 'radius',
        group: 'Foundations',
        title: 'Radius',
        description: 'Corner radius scale and the component tokens that use it.',
        content: <StyleguideRadius />,
    },
    {
        id: 'hover',
        group: 'Foundations',
        title: 'Hover',
        description: 'How an element answers the pointer. The answer follows what the element is, not where it stands.',
        content: <StyleguideHover />,
    },
    {
        id: 'icons',
        group: 'Foundations',
        title: 'Icons',
        description: (
            <>
                All icons from <StyleguideCode>components/Basic/Icon</StyleguideCode>. Regenerate the list with{' '}
                <StyleguideCode>make generate-icons-for-styleguide</StyleguideCode>.
            </>
        ),
        content: <StyleguideIcons />,
    },
    {
        id: 'buttons',
        group: 'Actions',
        title: 'Buttons',
        description:
            'Button, LinkButton and SubmitButton share variants and sizes. Pick the variant by priority and the size by placement.',
        content: <StyleguideButtons />,
    },
    {
        id: 'icon-buttons',
        group: 'Actions',
        title: 'Icon buttons',
        description:
            'Buttons with only an icon. The title is the accessible name, and the scale is the same on every pointer type.',
        content: <StyleguideIconButtons />,
    },
    {
        id: 'links',
        group: 'Actions',
        title: 'Links and text actions',
        description:
            'Text that navigates (Link) or runs an action (TextButton, ShowMoreButton). Placement and tone set the look.',
        content: <StyleguideLinks />,
    },
    {
        id: 'tabs',
        group: 'Navigation',
        title: 'Tabs',
        description:
            'Tabs switch the order or the visible part of the content on the same page: the product list and review sorting and the product detail sections.',
        content: <StyleguideTabs />,
    },
    {
        id: 'breadcrumbs',
        group: 'Navigation',
        title: 'Breadcrumbs',
        description: 'The path from the home page to the current page, rendered above the page heading.',
        content: <StyleguideBreadcrumbs />,
    },
    {
        id: 'pagination',
        group: 'Navigation',
        title: 'Pagination',
        description:
            'Pages of a product or article list, with the optional button that loads the next page under the list.',
        content: <StyleguidePagination />,
    },
    {
        id: 'forms',
        group: 'Forms',
        title: 'Form layout',
        description: 'Form wrappers with validated text inputs. Submit the empty form to see the error state.',
        content: <StyleguideForms />,
    },
    {
        id: 'selects',
        group: 'Forms',
        title: 'Selects',
        description:
            'A select picks one option, a multiselect picks more. Both can filter the options by typing (with search); the select also loads more options on scroll.',
        content: <StyleguideSelects />,
    },
    {
        id: 'radio-buttons',
        group: 'Forms',
        title: 'Radio buttons',
        description: 'A radio button group controlled by a form, with one disabled option.',
        content: <StyleguideRadiogroup />,
    },
    {
        id: 'checkboxes',
        group: 'Forms',
        title: 'Checkboxes',
        description: 'Regular and color checkboxes in all states, and the additional services built from them.',
        content: <StyleguideCheckboxes />,
    },
    {
        id: 'spinbox',
        group: 'Forms',
        title: 'Spinbox',
        description: 'Quantity input with step buttons, limited to its minimum and maximum.',
        content: <StyleguideSpinboxes />,
    },
    {
        id: 'range-slider',
        group: 'Forms',
        title: 'Range slider',
        description: 'Two thumbs and two fields for a range of numbers, e.g. the price in the product filter.',
        content: <StyleguideRangeSlider />,
    },
    {
        id: 'dropzone',
        group: 'Forms',
        title: 'Dropzone',
        description: 'A form field for attaching images by dropping them or picking them from the device.',
        content: <StyleguideDropzone />,
    },
    {
        id: 'alerts',
        group: 'Feedback and overlays',
        title: 'Alerts',
        description: 'Messages in the page about a situation that lasts, in four tones.',
        content: <StyleguideAlerts />,
    },
    {
        id: 'infobox',
        group: 'Feedback and overlays',
        title: 'Infobox',
        description: 'Static information inside the page content.',
        content: <StyleguideInfobox />,
    },
    {
        id: 'toasts',
        group: 'Feedback and overlays',
        title: 'Toasts',
        description: 'Short messages about the result of an action. They close on their own.',
        content: <StyleguideToasts />,
    },
    {
        id: 'tooltips',
        group: 'Feedback and overlays',
        title: 'Tooltips',
        description: 'Hover or focus an element to see its tooltip in each placement.',
        content: <StyleguideTooltips />,
    },
    {
        id: 'popups',
        group: 'Feedback and overlays',
        title: 'Popups',
        description: 'Modal dialog rendered into the portal.',
        content: <StyleguidePopups />,
    },
    {
        id: 'drawer',
        group: 'Feedback and overlays',
        title: 'Drawer',
        description: 'A mobile panel that slides in from the right side of the screen.',
        content: <StyleguideDrawer />,
    },
    {
        id: 'loading',
        group: 'Feedback and overlays',
        title: 'Loading states',
        description: 'Loaders for running actions and skeletons for content that is loading.',
        content: <StyleguideLoading />,
    },
    {
        id: 'empty-states',
        group: 'Feedback and overlays',
        title: 'Empty states',
        description: 'A list or an area of a page that has nothing to show yet.',
        content: <StyleguideEmptyStates />,
    },
    {
        id: 'status-badges',
        group: 'Data display',
        title: 'Status badges',
        description: 'The state of a record, such as an order, a payment or a review, in five tones.',
        content: <StyleguideStatusBadges />,
    },
    {
        id: 'flags',
        group: 'Data display',
        title: 'Flags',
        description: 'Labels of products and blog articles, in the color set in the administration or by their type.',
        content: <StyleguideFlags />,
    },
    {
        id: 'count-badges',
        group: 'Data display',
        title: 'Count badges',
        description: 'A small number on an icon or a label, such as the items in the cart or the active filters.',
        content: <StyleguideCountBadges />,
    },
    {
        id: 'tables',
        group: 'Data display',
        title: 'Tables',
        description: 'Table cells with alignment and wrapping options, and a key and value table.',
        content: <StyleguideTables />,
    },
    {
        id: 'header-footer-themes',
        group: 'Layout',
        title: 'Header and footer themes',
        description: (
            <>
                The header and the footer each have a dark and a light theme. Pick them in{' '}
                <StyleguideCode>config/theme.ts</StyleguideCode> and tune the colors with the{' '}
                <StyleguideCode>--color-header-*</StyleguideCode> and <StyleguideCode>--color-footer-*</StyleguideCode>{' '}
                variables in <StyleguideCode>styles/theme.css</StyleguideCode>.
            </>
        ),
        content: <StyleguideHeaderFooterThemes />,
    },
    ...(isEnvironment('development')
        ? [
              {
                  id: 'not-implemented-yet',
                  group: 'Development' as const,
                  title: 'Not implemented yet',
                  description: 'Helpers that mark features which are not finished yet. Shown only in development.',
                  content: <StyleguideNotImplementedYet />,
              },
              {
                  id: 'error-debug-settings',
                  group: 'Development' as const,
                  title: errorDebugSettingsTitle,
                  description: 'Debug tools for error handling. Shown only in development.',
                  content: <ErrorDebugSettingsContent />,
              },
          ]
        : []),
];

const getNavigationGroups = (sections: StyleguideSectionDefinition[]): StyleguideNavigationGroup[] =>
    STYLEGUIDE_GROUPS.map((group) => ({
        title: group,
        sections: sections.filter((section) => section.group === group),
    })).filter((group) => group.sections.length > 0);

type StyleguideContentProps = { themeColorBlocks?: ThemeColorBlock[] };

export const StyleguideContent: FC<StyleguideContentProps> = ({ themeColorBlocks }) => {
    const { t } = useTranslation();

    // useHashNavigation reads the sections once, so they and their refs must stay stable between renders
    const sections = useMemo<StyleguideSectionWithRef[]>(
        () =>
            getStyleguideSections(themeColorBlocks, t('Error Debug Settings')).map((section) => ({
                ...section,
                ref: createRef<HTMLElement>(),
            })),
        [],
    );
    const navigationGroups = useMemo(() => getNavigationGroups(sections), [sections]);
    const { activeSection } = useHashNavigation(sections);

    return (
        <StyleguideLayout
            navigation={<StyleguideNavigation activeSectionId={activeSection} groups={navigationGroups} />}
        >
            <div className="flex flex-col gap-10">
                <header className="flex max-w-3xl flex-col items-start gap-5">
                    <h1 className="vl:text-5xl text-3xl leading-tight">
                        The parts every Shopsys storefront is built from
                    </h1>
                    <p className="text-text-less text-lg">
                        Foundations, components and the rules for using them, rendered from the same code as the shop.
                        Compare them side by side and check them on every breakpoint before you use them on a page.
                    </p>
                    <div className="flex flex-wrap gap-3">
                        <LinkButton href="#buttons" size="small">
                            Browse components
                        </LinkButton>
                        <LinkButton href="#typography" size="small" variant="secondary">
                            Foundations
                        </LinkButton>
                    </div>
                </header>

                <StyleguideShowcase />
            </div>

            <div className="flex flex-col gap-28">
                {sections.map((section) => (
                    <StyleguideSection
                        key={section.id}
                        description={section.description}
                        group={section.group}
                        id={section.id}
                        ref={section.ref}
                        title={section.title}
                    >
                        {section.content}
                    </StyleguideSection>
                ))}
            </div>
        </StyleguideLayout>
    );
};
