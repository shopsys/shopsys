type StoreInfoRowProps = {
    Icon: SvgFC;
    title: string;
    TitleTag: 'h2' | 'h3';
    /** HTML from the administration */
    text: string;
};

export const StoreInfoRow: FC<StoreInfoRowProps> = ({ Icon, title, TitleTag, text }) => (
    <div className="flex gap-3 text-sm">
        <Icon aria-hidden="true" className="text-icon-accent size-5 shrink-0" />

        <div className="min-w-0 flex-1 wrap-anywhere">
            <TitleTag className="text-sm">{title}</TitleTag>
            <div className="[&_a]:text-sm [&_p]:text-sm" dangerouslySetInnerHTML={{ __html: text }} />
        </div>
    </div>
);
