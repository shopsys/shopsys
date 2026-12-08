import { Loader } from 'components/Basic/Loader/Loader';
import { LoaderWithOverlay } from 'components/Basic/Loader/LoaderWithOverlay';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { SkeletonCrossfade } from 'components/Blocks/Skeleton/SkeletonCrossfade';
import { SkeletonModuleProductListItem } from 'components/Blocks/Skeleton/SkeletonModuleProductListItem';
import { Button } from 'components/Forms/Button/Button';
import { useEffect, useState } from 'react';
import {
    StyleguideCode,
    StyleguidePreview,
    StyleguideRules,
    StyleguideSpecimen,
    StyleguideSubSection,
} from './StyleguideElements';

const SIMULATED_LOADING_MS = 1500;

const StyleguideSkeletonText: FC = () => (
    <div className="flex w-60 flex-col gap-2">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
    </div>
);

const StyleguideCrossfade: FC = () => {
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!isLoading) {
            return undefined;
        }

        const timeoutId = window.setTimeout(() => setIsLoading(false), SIMULATED_LOADING_MS);

        return () => window.clearTimeout(timeoutId);
    }, [isLoading]);

    return (
        <div className="flex flex-col items-start gap-4">
            <Button disabled={isLoading} size="small" variant="outline" onClick={() => setIsLoading(true)}>
                Load again
            </Button>

            <div className="w-60">
                <SkeletonCrossfade isSkeletonVisible={isLoading} skeleton={<StyleguideSkeletonText />}>
                    <div className="flex flex-col gap-2">
                        <p className="h5">Loaded content</p>
                        <p className="text-sm">The text renders under the skeleton, which then fades out.</p>
                    </div>
                </SkeletonCrossfade>
            </div>
        </div>
    );
};

export const StyleguideLoading: FC = () => (
    <>
        <StyleguideSubSection
            description="A spinner for a part of the page that waits for the result of an action."
            title="Loader"
        >
            <StyleguidePreview className="flex flex-wrap items-end gap-8">
                <StyleguideSpecimen label="Loader" hint="w-8">
                    <Loader className="w-8" />
                </StyleguideSpecimen>
                <StyleguideSpecimen label="Loader" hint="w-16">
                    <Loader className="w-16" />
                </StyleguideSpecimen>
                <StyleguideSpecimen label="LoaderWithOverlay" hint="over its relative parent">
                    <div className="relative flex h-24 w-48 items-center justify-center rounded-card bg-background-more text-sm">
                        Content
                        <LoaderWithOverlay className="w-8" />
                    </div>
                </StyleguideSpecimen>
            </StyleguidePreview>
        </StyleguideSubSection>

        <StyleguideSubSection
            description="Placeholders in the shape of the content that is loading. The skeletons of pages and of their parts are in components/Blocks/Skeleton."
            title="Skeleton"
        >
            <StyleguidePreview className="flex flex-wrap items-start gap-8">
                <StyleguideSpecimen label="Skeleton" hint="a heading and lines of text">
                    <StyleguideSkeletonText />
                </StyleguideSpecimen>
                <StyleguideSpecimen className="w-60" label="SkeletonModuleProductListItem" hint="a product card">
                    <SkeletonModuleProductListItem />
                </StyleguideSpecimen>
                <StyleguideSpecimen label="SkeletonCrossfade" hint="the skeleton fades out over the content">
                    <StyleguideCrossfade />
                </StyleguideSpecimen>
            </StyleguidePreview>
        </StyleguideSubSection>

        <StyleguideRules
            rules={[
                'Use a skeleton when the content of a page or a block loads and its layout is known, a loader when an action is running and the result replaces or updates a part of the page.',
                'A skeleton has the size and the layout of the content, so nothing moves when the content arrives.',
                <>
                    <StyleguideCode>SkeletonManager</StyleguideCode> shows the skeleton of the next page while the page
                    loads, the product list uses <StyleguideCode>SkeletonCrossfade</StyleguideCode> after a sort or a
                    filter change.
                </>,
                'Skeletons pulse only when the visitor allows motion.',
            ]}
        />
    </>
);
