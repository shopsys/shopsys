import { CountBadge } from 'components/Basic/CountBadge/CountBadge';

export const CartCount: FC = ({ children }) => (
    <CountBadge className="vl:top-[-6.5px] vl:-right-3 bg-background-warning text-text-default absolute -top-1.5 -right-3">
        {children}
    </CountBadge>
);
