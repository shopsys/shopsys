import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { useRef } from 'react';
import { StyleguideCode, StyleguidePreview, StyleguideRules } from './StyleguideElements';

// enough items for the ellipsis between the pages
const TOTAL_COUNT = DEFAULT_PAGE_SIZE * 12;

export const StyleguidePagination: FC = () => {
    const previewRef = useRef<HTMLDivElement>(null);

    return (
        <>
            {/* the pagination brings its own 20px space above it */}
            <div ref={previewRef} className="scroll-mt-fixed-header">
                <StyleguidePreview className="pt-0 vl:pt-1">
                    <PaginationProvider paginationScrollTargetRef={previewRef}>
                        <Pagination hasNextPage isWithLoadMore totalCount={TOTAL_COUNT} />
                    </PaginationProvider>
                </StyleguidePreview>
            </div>

            <StyleguideRules
                rules={[
                    'Pages are links, so they also open in a new tab. A click changes the page without a reload and scrolls to the target of PaginationProvider, the top of the list.',
                    <>
                        The current page is plain text with{' '}
                        <StyleguideCode>aria-current=&quot;page&quot;</StyleguideCode>, skipped pages are replaced by an
                        ellipsis and below sm fewer pages are shown.
                    </>,
                    'Load more (isWithLoadMore) adds the next page under the list, and the pagination then marks the last loaded page as the current one.',
                ]}
            />
        </>
    );
};
