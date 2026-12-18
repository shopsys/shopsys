import { Webline } from 'components/Layout/Webline/Webline';

type FilteredProductsWrapperProps = {
    children: React.ReactNode;
};

export const FilteredProductsWrapper: FC<FilteredProductsWrapperProps> = ({ children }) => {
    return (
        <Webline>
            <div className="scroll-mt-fixed-header vl:flex-row vl:flex-wrap vl:gap-4 flex flex-col">{children}</div>
        </Webline>
    );
};
