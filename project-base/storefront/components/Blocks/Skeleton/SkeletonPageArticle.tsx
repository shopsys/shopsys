import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { SkeletonModuleArticleParagraphs } from './SkeletonModuleArticleParagraphs';
import { SkeletonModuleBreadcrumbs } from './SkeletonModuleBreadcrumbs';

export const SkeletonPageArticle: FC = () => (
    <>
        <SkeletonModuleBreadcrumbs count={2} />

        <Webline width="vl">
            <VerticalStack gap="sm">
                <Skeleton className="h-10 w-1/2" />
                <Skeleton className="rounded-detail h-5 w-28" />
                <Skeleton className="rounded-card h-96" />
                <SkeletonModuleArticleParagraphs />
            </VerticalStack>
        </Webline>
    </>
);
