import {
    StyleguideCode,
    StyleguideMatrix,
    StyleguideMatrixLabel,
    StyleguidePreview,
    StyleguideSubSection,
} from './StyleguideElements';

const HEADING_LEVELS = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const;

const getHeadingRow = (HeadingTag: (typeof HEADING_LEVELS)[number]) => ({
    label: <StyleguideMatrixLabel name={HeadingTag} />,
    cells: [
        // a specimen, not part of the outline of the page, so screen readers skip it
        <HeadingTag key="tag" aria-hidden>
            Heading {HeadingTag}
        </HeadingTag>,
        <div key="class" className={HeadingTag}>
            Heading .{HeadingTag}
        </div>,
    ],
});

const headingRows = HEADING_LEVELS.map(getHeadingRow);

// a weight is picked by the role of the text, so a project tunes a role in styles/theme.css in one place
const WEIGHT_ROLES = [
    { role: 'font-heading', fontClassName: 'font-secondary', weight: '600', usage: 'Headings h1–h6' },
    { role: 'font-action', fontClassName: 'font-secondary', weight: '600', usage: 'Buttons and the CMS button' },
    { role: 'font-product-name', fontClassName: 'font-default', weight: '600', usage: 'Product names' },
    { role: 'font-price', fontClassName: 'font-default', weight: '700', usage: 'Prices' },
] as const;

const getWeightRow = ({ role, fontClassName, weight, usage }: (typeof WEIGHT_ROLES)[number]) => ({
    label: <StyleguideMatrixLabel name={role} />,
    cells: [
        <StyleguideCode key="font">{fontClassName}</StyleguideCode>,
        <span key="weight">{weight}</span>,
        <span key="example" className={`${fontClassName} ${role}`}>
            {usage}
        </span>,
    ],
});

const weightRows = WEIGHT_ROLES.map(getWeightRow);

export const StyleguideTypography: FC = () => (
    <>
        <StyleguideSubSection
            description="Headings of every level use the secondary font. Use the tag for the document outline and the class when the text only looks like a heading."
            title="Headings"
        >
            <StyleguideMatrix columns={['Level', 'Tag', 'Class']} rows={headingRows} />
        </StyleguideSubSection>

        <StyleguideSubSection
            description="Only 400 (text and values), 600 and 700 are loaded. Text without a role is 400, navigation, menus, tags and labels use font-semibold, and these roles set the rest."
            title="Weights"
        >
            <StyleguideMatrix columns={['Role', 'Font', 'Weight', 'Example']} rows={weightRows} />
        </StyleguideSubSection>

        <StyleguideSubSection
            description="A label names a group or adds a detail; it is not a heading, so it keeps the text font and is never written in capitals."
            title="Labels"
        >
            <StyleguidePreview className="flex flex-col gap-3">
                <p className="font-semibold text-sm">
                    Group label (font-semibold text-sm), e.g. a filter group or Quick links
                </p>
                <p className="text-sm text-text-less">
                    Supporting label (text-sm text-text-less), e.g. a company name or a role
                </p>
            </StyleguidePreview>
        </StyleguideSubSection>

        <StyleguideSubSection title="Body text">
            <StyleguidePreview className="flex max-w-3xl flex-col gap-3">
                <p>
                    Regular paragraph. Lorem ipsum, dolor sit amet consectetur adipisicing elit. Tempora consectetur at
                    necessitatibus obcaecati optio quas dicta debitis et quod provident harum, voluptatem perferendis
                    ullam soluta temporibus corrupti, alias velit nobis.
                </p>
                <p className="text-sm">
                    Small text (text-sm) for supporting information, hints and dense layouts such as tables or cards.
                </p>
            </StyleguidePreview>
        </StyleguideSubSection>
    </>
);
