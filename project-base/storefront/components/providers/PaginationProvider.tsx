import { createContext, RefObject, useContext, useRef } from 'react';

type PaginationContextType = {
    listRef: RefObject<HTMLUListElement | null>;
    paginationScrollTargetRef: RefObject<HTMLElement | null> | null;
};

const PaginationContext = createContext<PaginationContextType | null>(null);

type PaginationProviderProps = {
    paginationScrollTargetRef: RefObject<HTMLElement | null> | null;
};

export const PaginationProvider: FC<PaginationProviderProps> = ({ paginationScrollTargetRef, children }) => {
    const listRef = useRef<HTMLUListElement>(null);

    return (
        <PaginationContext.Provider value={{ listRef, paginationScrollTargetRef }}>
            {children}
        </PaginationContext.Provider>
    );
};

export const usePaginatedListRef = () => useContext(PaginationContext)?.listRef;

export const usePaginationContext = () => {
    const paginationContext = useContext(PaginationContext);

    if (!paginationContext) {
        throw new Error(`usePaginationContext must be use within PaginationProvider`);
    }

    return paginationContext;
};
