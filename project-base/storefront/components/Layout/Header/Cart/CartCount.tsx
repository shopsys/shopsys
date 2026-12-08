import { CountBadge } from 'components/Basic/CountBadge/CountBadge';

export const CartCount: FC<{ count: number }> = ({ count }) => (
    <CountBadge className="vl:top-[-6.5px] vl:-right-3 absolute -top-1.5 -right-3" count={count} />
);
