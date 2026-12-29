import { twJoin } from 'tailwind-merge';
import { StoreIcon } from './StoreIcon';

export const GoogleMapMarkerIcon: SvgFC<{ isActive?: boolean }> = ({ isActive = false, ...props }) => (
    <svg {...props} viewBox="0 0 40 50" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
            className={twJoin(
                'stroke-background-default stroke-2 transition-colors',
                isActive ? 'fill-map-marker-bg-active' : 'fill-map-marker-bg-default',
            )}
            d="M20 48C16.5 42 3 32.5 3 19A17 17 0 1 1 37 19C37 32.5 23.5 42 20 48Z"
        />
        <StoreIcon
            className={twJoin(
                '[&_path]:stroke-2',
                isActive ? 'text-map-marker-icon-active' : 'text-map-marker-icon-default',
            )}
            height="19"
            width="19"
            x="10.5"
            y="8.5"
        />
    </svg>
);
