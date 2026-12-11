import { CartInHeaderTile } from 'components/Layout/Header/Cart/CartInHeaderTile';

export const SkeletonModuleCartInHeader: FC = () => (
    <div className="vl:order-4 vl:flex order-3 hidden">
        <CartInHeaderTile />
    </div>
);
