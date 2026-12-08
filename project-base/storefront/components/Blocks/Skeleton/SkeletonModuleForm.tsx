import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonButton } from 'components/Basic/Skeleton/SkeletonButton';
import { FormLineWidth, formLineWidthClassNameByWidth } from 'components/Forms/Lib/FormLine';
import { FIELD_HEIGHT_CLASS_NAME } from 'components/Forms/Lib/fieldUtils';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';

// a row is a single field, a textarea, a checkbox, a card (an address) or fields side by side with the widths of `FormLine`
export type SkeletonFormRowType = 'field' | 'textarea' | 'checkbox' | 'card' | FormLineWidth[];

export type SkeletonFormSectionType = {
    hasHeading?: boolean;
    rows: SkeletonFormRowType[];
};

type SkeletonModuleFormProps = {
    sections: SkeletonFormSectionType[];
    submitLabel?: string;
    className?: string;
};

const renderRow = (row: SkeletonFormRowType, index: number) => {
    if (row === 'field') {
        return <Skeleton key={index} className={twJoin('rounded-input', FIELD_HEIGHT_CLASS_NAME)} />;
    }

    if (row === 'textarea') {
        return <Skeleton key={index} className="h-35 rounded-input" />;
    }

    if (row === 'card') {
        return <Skeleton key={index} className="h-36 rounded-card" />;
    }

    if (row === 'checkbox') {
        return (
            <div key={index} className="flex items-center gap-2">
                <Skeleton className="size-5 shrink-0 rounded-checkbox" />
                <Skeleton className="h-4 w-3/5" />
            </div>
        );
    }

    return (
        <div key={index} className="grid grid-cols-12 gap-5">
            {row.map((width, cellIndex) => (
                <Skeleton
                    key={cellIndex}
                    className={twJoin('rounded-input', FIELD_HEIGHT_CLASS_NAME, formLineWidthClassNameByWidth[width])}
                />
            ))}
        </div>
    );
};

/**
 * Placeholder for a form on the page background, laid out like `FormContentWrapper` with `FormBlockWrapper` sections:
 * 576px wide in the middle, a double gap before every next section and the field rows of `FormColumn`.
 */
export const SkeletonModuleForm: FC<SkeletonModuleFormProps> = ({ sections, submitLabel, className }) => (
    <div className={twMergeCustom('mx-auto flex w-full max-w-xl flex-col gap-5', className)}>
        {sections.map(({ hasHeading, rows }, sectionIndex) => (
            <div key={sectionIndex} className="flex flex-col gap-5 not-first:pt-5">
                {hasHeading && <Skeleton className="my-0.5 h-6 w-40" />}
                {rows.map(renderRow)}
            </div>
        ))}

        {!!submitLabel && (
            <SkeletonButton className="self-center" size="large">
                {submitLabel}
            </SkeletonButton>
        )}
    </div>
);
