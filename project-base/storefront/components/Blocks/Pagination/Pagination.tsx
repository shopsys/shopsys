import { Button } from 'components/Forms/Button/Button';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { usePaginationContext } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { useRouter } from 'next/router';
import { Fragment, forwardRef, MouseEventHandler, useEffect, useRef } from 'react';
import { getLocalePrefix } from 'utils/domain/domainUtils';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getQueryWithoutSlugTypeParameterFromParsedUrlQuery } from 'utils/parsing/getQueryWithoutSlugTypeParameterFromParsedUrlQuery';
import { getSearchParamsWithoutDynamicPageQueries } from 'utils/parsing/getSearchParamsWithoutDynamicPageQueries';
import { LOAD_MORE_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { useCurrentLoadMoreQuery } from 'utils/queryParams/useCurrentLoadMoreQuery';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { useUpdateLoadMoreQuery } from 'utils/queryParams/useUpdateLoadMoreQuery';
import { useUpdatePaginationQuery } from 'utils/queryParams/useUpdatePaginationQuery';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { usePagination } from 'utils/ui/usePagination';
import { useScrollRestoration } from 'utils/ui/useScrollRestoration';

type PaginationProps = {
    totalCount: number;
    hasNextPage?: boolean;
    isWithLoadMore?: boolean;
    pageSize?: number;
    type?: 'default' | 'blog';
};

export const Pagination: FC<PaginationProps> = ({
    totalCount,
    hasNextPage,
    isWithLoadMore,
    pageSize = DEFAULT_PAGE_SIZE,
    type = 'default',
}) => {
    const pendingFocus = useRef<{ button: HTMLButtonElement; index: number; page: number; loadMore: number } | null>(
        null,
    );
    const { listRef, paginationScrollTargetRef } = usePaginationContext();
    const router = useRouter();
    const domainConfig = useDomainConfig();
    const isDesktop = useMediaMin('sm');
    const currentPage = useCurrentPageQuery();
    const currentLoadMore = useCurrentLoadMoreQuery();
    const updatePagination = useUpdatePaginationQuery();
    const loadMore = useUpdateLoadMoreQuery();
    const currentPageWithLoadMore = Math.min(currentPage + currentLoadMore, Math.ceil(totalCount / pageSize));
    const paginationButtons = usePagination(totalCount, currentPageWithLoadMore, !isDesktop, pageSize);
    const { t } = useTranslation();

    useScrollRestoration({
        scrollTargetRef: paginationScrollTargetRef,
        shouldScroll: currentPage > 1,
    });

    useEffect(() => {
        const target = pendingFocus.current;
        if (!target) {
            return;
        }

        if (document.activeElement === target.button) {
            return;
        }

        if (
            document.activeElement !== document.body ||
            currentPage !== target.page ||
            currentLoadMore !== target.loadMore
        ) {
            pendingFocus.current = null;
            return;
        }

        const link = listRef.current?.children[target.index]?.querySelector<HTMLElement>('[data-pagination-item-link]');
        if (link) {
            pendingFocus.current = null;
            link.focus();
        }
    });

    if (!paginationButtons || paginationButtons.length === 1) {
        return null;
    }

    // the links are plain anchors, so they need the locale prefix of the domain, which the router path leaves out
    const listPath = `${getLocalePrefix(domainConfig)}${router.asPath.split('?')[0]}`;

    const getPageHref = (pageNumber: number) => {
        const searchParams = getSearchParamsWithoutDynamicPageQueries(
            getQueryWithoutSlugTypeParameterFromParsedUrlQuery(router.query),
        );
        searchParams.delete(LOAD_MORE_QUERY_PARAMETER_NAME);
        searchParams.delete(PAGE_QUERY_PARAMETER_NAME);

        if (pageNumber > 1) {
            searchParams.set(PAGE_QUERY_PARAMETER_NAME, pageNumber.toString());
        }

        const queryString = searchParams.toString();

        return queryString ? `${listPath}?${queryString}` : listPath;
    };

    const onChangePage = (pageNumber: number) => () => {
        updatePagination(pageNumber);

        // timeout for safari scroll
        setTimeout(() => {
            paginationScrollTargetRef?.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const seenProducts = currentPageWithLoadMore * pageSize;
    const remainingProducts = totalCount - seenProducts;
    const loadMoreCount = Math.min(remainingProducts, pageSize);
    const itemsLabel =
        type === 'blog' ? t('articles count', { count: loadMoreCount }) : t('products count', { count: loadMoreCount });

    return (
        <div className="vl:flex-row mt-5 flex flex-col items-center justify-between gap-5">
            {isWithLoadMore && hasNextPage && loadMoreCount > 0 && (
                <Button
                    variant="secondary"
                    onClick={(event) => {
                        if (document.activeElement === event.currentTarget && remainingProducts <= pageSize) {
                            pendingFocus.current = {
                                button: event.currentTarget,
                                index: (currentLoadMore + 1) * pageSize,
                                page: currentPage,
                                loadMore: currentLoadMore + 1,
                            };
                        }
                        loadMore();
                    }}
                >
                    {t('Load {{ count }} more {{ items }}', { count: loadMoreCount, items: itemsLabel })}
                </Button>
            )}

            <nav aria-label={t('Pagination navigation', { ns: 'accessibility' })} className="ml-auto">
                <div className="flex gap-1">
                    {paginationButtons.map((pageNumber, index, array) => (
                        <Fragment key={pageNumber}>
                            {isDotKey(array[index - 1] ?? null, pageNumber) && (
                                <PaginationButton isDotButton>&#8230;</PaginationButton>
                            )}
                            {currentPageWithLoadMore === pageNumber ? (
                                <PaginationButton isActive>{pageNumber}</PaginationButton>
                            ) : (
                                <PaginationButton href={getPageHref(pageNumber)} onClick={onChangePage(pageNumber)}>
                                    {pageNumber}
                                </PaginationButton>
                            )}
                        </Fragment>
                    ))}
                </div>
            </nav>
        </div>
    );
};

const isDotKey = (prevPage: number | null, currentPage: number): boolean => {
    return prevPage !== null && prevPage !== currentPage - 1;
};

type PaginationButtonProps = {
    isActive?: boolean;
    isDotButton?: boolean;
    href?: string;
    onClick?: () => void;
};

const PaginationButton: FC<PaginationButtonProps> = forwardRef(
    ({ children, isActive, isDotButton, href, onClick }, _) => {
        const { t } = useTranslation();

        const handleOnClick: MouseEventHandler<HTMLAnchorElement> = (e) => {
            e.preventDefault();

            if (onClick) {
                onClick();
            }
        };

        return (
            <a
                aria-current={isActive ? 'page' : undefined}
                aria-label={!isActive ? t('Go to page {{ page }}', { ns: 'accessibility', page: children }) : undefined}
                href={href}
                tabIndex={isActive ? -1 : 0}
                className={twMergeCustom(
                    'flex size-8 items-center justify-center rounded-lg border-2 font-bold no-underline hover:no-underline md:size-12',
                    (isActive || isDotButton) && 'border-none hover:cursor-default',
                    isActive
                        ? 'border-button-secondary-border-active bg-button-secondary-bg-active text-button-secondary-text-active'
                        : 'border-button-secondary-border-default bg-button-secondary-bg-default text-button-secondary-text-default hover:border-button-secondary-border-hovered hover:bg-button-secondary-bg-hovered hover:text-button-secondary-text-hovered',
                )}
                onClick={handleOnClick}
            >
                {children}
            </a>
        );
    },
);

PaginationButton.displayName = 'PaginationButton';
