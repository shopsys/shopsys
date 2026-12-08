import { CountBadge } from 'components/Basic/CountBadge/CountBadge';

export const CartCount: FC<{ count: number }> = ({ count }) => (
    <CountBadge className="absolute -top-1.5 vl:top-[-6.5px] -right-3 vl:-right-3" count={count} />
);
