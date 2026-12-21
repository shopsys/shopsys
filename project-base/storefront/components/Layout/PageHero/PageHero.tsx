import { LinkButton } from 'components/Forms/Button/LinkButton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { ReactNode } from 'react';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twJoin } from 'tailwind-merge';

export type PageHeroVariant = 'default' | 'error' | 'info' | 'success';
export type PageHeroDescriptionRole = 'alert' | 'status';

type BasePageHeroProps = {
    icon: React.ElementType;
    title: string | ReactNode;
    titleTid?: string;
    description?: string | ReactNode;
    descriptionRole?: PageHeroDescriptionRole;
    descriptionTid?: string;
    variant?: PageHeroVariant;
};

type PageHeroProps = BasePageHeroProps &
    (
        | {
              actionHref: string;
              actionTitle: string;
              actionSkeletonType: PageType;
              actions?: never;
          }
        | {
              actionHref?: never;
              actionTitle?: never;
              actionSkeletonType?: never;
              actions?: ReactNode;
          }
    );

export const PageHero: FC<PageHeroProps> = ({
    icon: IconComponent,
    title,
    titleTid,
    description,
    descriptionRole,
    descriptionTid,
    actionHref,
    actionTitle,
    actionSkeletonType,
    actions,
    variant = 'default',
}) => {
    const variantClasses: Record<PageHeroVariant, string> = {
        default: 'bg-background-most text-icon-default',
        error: 'bg-toast-bg-error text-icon-error',
        info: 'bg-background-accent-less text-icon-accent',
        success: 'bg-toast-bg-success text-icon-success',
    };

    return (
        <VerticalStack gap="xs">
            <div
                className={twJoin(
                    'mx-auto flex size-14 items-center justify-center rounded-full',
                    variantClasses[variant],
                )}
            >
                <IconComponent aria-hidden="true" className="size-7" focusable="false" />
            </div>

            <h1 className="h3 text-center" data-tid={titleTid}>
                {title}
            </h1>

            {description && (
                <p
                    className="mx-auto max-w-130 text-center text-balance"
                    data-tid={descriptionTid}
                    role={descriptionRole}
                >
                    {description}
                </p>
            )}

            {actionHref && actionTitle && (
                <LinkButton className="self-center" href={actionHref} skeletonType={actionSkeletonType}>
                    {actionTitle}
                </LinkButton>
            )}

            {actions && (
                <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                    {actions}
                </div>
            )}
        </VerticalStack>
    );
};
