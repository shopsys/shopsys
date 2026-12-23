import { ReactNode, RefObject } from 'react';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';

/**
 * The building blocks of the styleguide stay quiet: white space separates the parts, examples stand on a grey canvas
 * and lines are left to tables, so the components on show are the strongest shapes on the page.
 */

type StyleguideSectionProps = {
    id: string;
    group: string;
    title: string;
    description: ReactNode;
    ref: RefObject<HTMLElement | null>;
};

export const StyleguideSection: FC<StyleguideSectionProps> = ({ children, description, group, id, ref, title }) => (
    <section ref={ref} aria-labelledby={`${id}-title`} className="flex scroll-mt-20 flex-col gap-12" id={id}>
        <header className="flex max-w-3xl flex-col gap-3">
            <p className="text-text-less text-sm">{group}</p>
            <h2 className="vl:text-4xl outline-none" id={`${id}-title`} tabIndex={-1}>
                {title}
            </h2>
            <p className="text-text-less text-lg">{description}</p>
        </header>

        {children}
    </section>
);

type StyleguideSubSectionProps = {
    title: string;
    description?: ReactNode;
};

export const StyleguideSubSection: FC<StyleguideSubSectionProps> = ({ children, description, title }) => (
    <div className="flex flex-col gap-5">
        <div className="flex max-w-3xl flex-col gap-1.5">
            <h3 className="text-xl">{title}</h3>
            {description && <p className="text-text-less">{description}</p>}
        </div>

        {children}
    </div>
);

type StyleguidePreviewProps = {
    background?: 'default' | 'brand';
};

/**
 * Canvas for examples: a grey surface on the page background, or the brand color for components that sit on it. The
 * brand canvas switches the text color, so specimen captions stay readable.
 */
export const StyleguidePreview: FC<StyleguidePreviewProps> = ({ background = 'default', children, className, tid }) => (
    <div
        data-tid={tid}
        className={twMergeCustom(
            'rounded-card vl:p-10 p-6',
            background === 'default' ? 'bg-background-more' : 'bg-background-brand text-text-inverted',
            className,
        )}
    >
        {children}
    </div>
);

type StyleguideSpecimenProps = {
    label: string;
    hint?: string;
};

/**
 * One example with a caption naming the component or prop combination it shows.
 */
export const StyleguideSpecimen: FC<StyleguideSpecimenProps> = ({ children, className, hint, label }) => (
    <figure className="flex min-w-0 flex-col items-start gap-3">
        <div className={className}>{children}</div>

        <figcaption className="flex flex-col items-start gap-1 text-xs">
            <StyleguideCode>{label}</StyleguideCode>
            {hint && <span className="opacity-70">{hint}</span>}
        </figcaption>
    </figure>
);

type StyleguideMatrixRow = {
    label: ReactNode;
    cells: ReactNode[];
};

type StyleguideMatrixProps = {
    columns: string[];
    rows: StyleguideMatrixRow[];
};

/**
 * Table of examples, one row per option (size, level) and one column per component or state.
 */
export const StyleguideMatrix: FC<StyleguideMatrixProps> = ({ columns, rows }) => (
    <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
            <thead>
                <tr className="border-border-less border-b">
                    {columns.map((column) => (
                        <th
                            key={column}
                            className="text-text-less py-3 pr-6 font-semibold whitespace-nowrap"
                            scope="col"
                        >
                            {column}
                        </th>
                    ))}
                </tr>
            </thead>

            <tbody>
                {rows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="border-background-most border-b">
                        <th className="py-4 pr-6 align-middle font-normal whitespace-nowrap" scope="row">
                            {row.label}
                        </th>
                        {row.cells.map((cell, cellIndex) => (
                            <td key={cellIndex} className="py-4 pr-6 align-middle">
                                {cell}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

type StyleguideMatrixLabelProps = {
    name: string;
    hint?: string;
};

export const StyleguideMatrixLabel: FC<StyleguideMatrixLabelProps> = ({ hint, name }) => (
    <span className="flex flex-col items-start gap-1">
        <StyleguideCode>{name}</StyleguideCode>
        {hint && <span className="text-text-less text-xs">{hint}</span>}
    </span>
);

type StyleguideRulesProps = {
    title?: string;
    rules: ReactNode[];
};

export const StyleguideRules: FC<StyleguideRulesProps> = ({ rules, title = 'Rules' }) => (
    <div className="flex max-w-3xl flex-col gap-2">
        <p className="font-semibold">{title}</p>

        <ul className="text-text-less flex list-disc flex-col gap-2 pl-5">
            {rules.map((rule, index) => (
                <li key={index}>{rule}</li>
            ))}
        </ul>
    </div>
);

// a token, a prop or a file name in the text, set apart from the words around it
export const StyleguideCode: FC = ({ children, className }) => (
    <code
        className={twJoin(
            'rounded-detail bg-background-most text-text-default px-1.5 py-0.5 font-mono text-[0.85em]',
            className,
        )}
    >
        {children}
    </code>
);
