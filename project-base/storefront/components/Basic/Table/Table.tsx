import { ReactNode } from 'react';
import { twMergeCustom } from 'utils/twMerge';

type TableProps = {
    head?: ReactNode;
    tableClassName?: string;
};

export const Table: FC<TableProps> = ({ head, children, className, tableClassName }) => (
    <div className={twMergeCustom('overflow-x-auto rounded-card border border-border-less', className)}>
        <table className={twMergeCustom('w-full', tableClassName)}>
            {!!head && <thead>{head}</thead>}
            <tbody>{children}</tbody>
        </table>
    </div>
);

type CellProps = {
    align?: 'center' | 'right';
    isWithoutWrap?: boolean;
    isHead?: boolean;
    colSpan?: number;
    scope?: 'col' | 'colgroup' | 'row' | 'rowgroup';
};

export const Row: FC = ({ children, className }) => (
    <tr
        className={twMergeCustom(
            'border-border-less border-b bg-table-bg-default text-text-default last:border-b-0',
            className,
        )}
    >
        {children}
    </tr>
);

export const Cell: FC<CellProps> = ({ align, isHead, isWithoutWrap, children, className, colSpan, scope }) => {
    const Tag = isHead ? 'th' : 'td';

    return (
        <Tag
            colSpan={colSpan}
            scope={isHead ? scope : undefined}
            className={twMergeCustom(
                'px-4 py-3 text-sm',

                isHead && !align && 'text-left',
                align === 'center' && 'text-center',
                align === 'right' && 'text-right',

                isWithoutWrap && 'whitespace-nowrap',
                className,
            )}
        >
            {children}
        </Tag>
    );
};

export const CellHead: FC<CellProps> = ({ className, children, ...props }) => (
    <Cell
        isHead
        className={twMergeCustom('bg-table-head-bg py-2.5 font-semibold text-table-head-text text-xs', className)}
        {...props}
    >
        {children}
    </Cell>
);

export const CellMinor: FC<CellProps> = ({ className, children, ...props }) => (
    <Cell className={twMergeCustom('text-text-less', className)} {...props}>
        {children}
    </Cell>
);
