type AutocompleteColumnsProps = {
    mainColumn: React.ReactNode;
    sideColumn: React.ReactNode;
};

/**
 * The recent searches and products in the wide main column, the categories, brands and articles in the narrow side
 * one. On a phone the side column goes under the main one, so the keyboard does not cover the products. A column
 * without content takes no room.
 */
export const AutocompleteColumns: FC<AutocompleteColumnsProps> = ({ mainColumn, sideColumn }) => (
    <div className="vl:flex-row vl:gap-0 flex flex-col gap-5">
        <div className="peer vl:gap-3 vl:pr-5 vl:has-[+:empty]:pr-0 flex min-w-0 flex-1 flex-col gap-5 empty:hidden">
            {mainColumn}
        </div>

        <div className="border-border-less vl:w-66 vl:gap-3 vl:border-l vl:pl-5 vl:peer-empty:border-l-0 vl:peer-empty:pl-0 flex shrink-0 flex-col gap-5 empty:hidden">
            {sideColumn}
        </div>
    </div>
);
