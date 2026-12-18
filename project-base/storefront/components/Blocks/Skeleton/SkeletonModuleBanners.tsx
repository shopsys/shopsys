import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { Webline } from 'components/Layout/Webline/Webline';

export const SkeletonModuleBanners: FC = () => (
    <Webline>
        <Skeleton className="vl:h-114 h-80 rounded-xl" />
    </Webline>
);
