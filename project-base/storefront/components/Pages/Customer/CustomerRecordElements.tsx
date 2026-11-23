import { CountBadge } from 'components/Basic/CountBadge/CountBadge';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';

type CustomerRecordCardProps = {
    children: ReactNode;
    className?: string;
};

export const CustomerRecordCard: FC<CustomerRecordCardProps> = ({ children, className }) => (
    <div
        className={twMergeCustom(
            'vl:flex-row bg-background-more flex flex-col flex-wrap justify-between gap-4 rounded-xl p-5',
            className,
        )}
    >
        {children}
    </div>
);

type CustomerRecordElementWithImageProps = {
    image: string | undefined;
    name: ReactNode;
    imageAlt?: string;
    tid?: string;
};

export const CustomerRecordElementWithImage: FC<CustomerRecordElementWithImageProps> = ({
    image,
    name,
    imageAlt,
    tid,
}) => (
    <div className="font-secondary flex items-center gap-4 font-semibold">
        <div
            className="bg-background-default flex h-12 w-20 shrink-0 items-center justify-center rounded-xl"
            data-tid={tid}
        >
            <Image
                alt={imageAlt ?? (typeof name === 'string' ? name : '')}
                className="aspect-video h-7 object-contain object-center mix-blend-multiply"
                height={28}
                src={image}
                width={60}
            />
        </div>

        {name}
    </div>
);

type CustomerRecordColumnInfoProps = {
    title: string;
    children: ReactNode;
    className?: string;
    valueClassName?: string;
    tid?: string;
};

export const CustomerRecordColumnInfo: FC<CustomerRecordColumnInfoProps> = ({
    title,
    children,
    className,
    valueClassName,
    tid,
}) => (
    <div className={twMergeCustom('font-secondary flex min-w-25 flex-col gap-1 text-sm font-semibold', className)}>
        <span className="text-text-less">{title}</span>
        <span className={valueClassName} data-tid={tid}>
            {children}
        </span>
    </div>
);

type CustomerRecordRowInfoProps = {
    title: string;
    children: ReactNode;
    className?: string;
    titleClassName?: string;
    tid?: string;
};

export const CustomerRecordRowInfo: FC<CustomerRecordRowInfoProps> = ({
    title,
    children,
    className,
    titleClassName,
    tid,
}) => (
    <div
        className={twMergeCustom('vl:flex-row vl:items-center vl:gap-3 flex flex-col gap-1 text-sm', className)}
        data-tid={tid}
    >
        <span className={twMergeCustom('font-secondary text-text-less min-w-25 font-semibold', titleClassName)}>
            {title}
        </span>
        {children}
    </div>
);

type CustomerRecordProductImageProps = {
    image: string | undefined;
    imageAlt: string;
    isVisible?: boolean;
    link?: string;
    quantity?: number;
    tid?: string;
    tooltipLabel?: string;
};

export const CustomerRecordProductImage: FC<CustomerRecordProductImageProps> = ({
    image,
    imageAlt,
    isVisible,
    link,
    quantity = 1,
    tid,
    tooltipLabel,
}) => {
    const imageElement = (
        <Image
            alt={imageAlt}
            className="size-12 object-contain mix-blend-multiply"
            height={48}
            src={image}
            width={48}
        />
    );

    const productImage = (
        <div
            className={twJoin(
                'bg-background-default relative size-16 shrink-0 rounded-xl border border-transparent p-2 transition-all',
                isVisible && 'hover:border-border-less',
            )}
            data-tid={tid}
        >
            {isVisible && link ? (
                <ExtendedNextLink href={link} type="product">
                    {imageElement}
                </ExtendedNextLink>
            ) : (
                imageElement
            )}

            {quantity > 1 && (
                <CountBadge className="bg-icon-accent-brand-less text-text-inverted absolute -top-2 -right-2">
                    {quantity}
                </CountBadge>
            )}
        </div>
    );

    if (tooltipLabel) {
        return <Tooltip label={tooltipLabel}>{productImage}</Tooltip>;
    }

    return productImage;
};
