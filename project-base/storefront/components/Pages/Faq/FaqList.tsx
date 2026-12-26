import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { UserText } from 'components/Basic/UserText/UserText';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { useRef } from 'react';

type FaqListProps = {
    items: { uuid: string; question: string; answer: string }[];
    totalCount: number;
};

export const FaqList: FC<FaqListProps> = ({ items, totalCount }) => {
    const listRef = useRef<HTMLDivElement>(null);

    return (
        <>
            <div ref={listRef} className="scroll-mt-fixed-header mt-6 flex flex-col gap-2 lg:mt-8 lg:gap-3">
                {items.map(({ uuid, question, answer }) => (
                    <details
                        className="group bg-background-more open:border-border-less open:bg-background-default hover:border-border-brand has-focus-visible:border-border-brand min-w-0 rounded-xl border border-transparent transition-colors"
                        key={uuid}
                    >
                        <summary className="font-secondary focus-visible:outline-focus-ring flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 lg:px-7 lg:text-lg [&::-webkit-details-marker]:hidden">
                            <span className="min-w-0 wrap-anywhere">{question}</span>
                            <ArrowIcon
                                aria-hidden="true"
                                className="text-icon-less group-open:text-icon-accent size-6 shrink-0 group-open:rotate-180"
                            />
                        </summary>
                        <div className="border-border-less mx-5 border-t pt-4 pb-5 wrap-anywhere lg:mx-7 [&_.user-text]:max-w-prose [&_.user-text>:last-child]:mb-0">
                            <UserText htmlContent={answer} />
                        </div>
                    </details>
                ))}
            </div>
            {totalCount > DEFAULT_PAGE_SIZE && (
                <PaginationProvider paginationScrollTargetRef={listRef}>
                    <Pagination totalCount={totalCount} />
                </PaginationProvider>
            )}
        </>
    );
};
