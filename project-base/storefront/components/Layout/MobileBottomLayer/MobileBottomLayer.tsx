import { MobileBottomNavigation } from 'components/Layout/Header/MobileBottomNavigation/MobileBottomNavigation';

export const MobileBottomLayer: FC = ({ children }) => (
    <div className="vl:static z-overlay vl:contents fixed right-0 -bottom-px left-0">
        <div className="vl:static vl:contents pointer-events-none absolute right-0 bottom-full left-0">{children}</div>

        <MobileBottomNavigation />
    </div>
);
