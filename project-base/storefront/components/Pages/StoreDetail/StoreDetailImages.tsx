import { Image } from 'components/Basic/Image/Image';
import { TIDs } from 'cypress/tids';
import { TypeStoreDetailFragment } from 'graphql/requests/stores/fragments/StoreDetailFragment.generated';
import dynamic from 'next/dynamic';
import { useSessionStore } from 'store/useSessionStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import { twMergeCustom } from 'utils/twMerge';

const ModalGallery = dynamic(
    () => import('components/Basic/ModalGallery/ModalGallery').then((component) => component.ModalGallery),
    { ssr: false },
);

type StoreDetailImagesProps = {
    store: Pick<TypeStoreDetailFragment, 'storeName' | 'storeImages'>;
};

export const StoreDetailImages: FC<StoreDetailImagesProps> = ({ store, className }) => {
    const { t } = useTranslation();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const storeCurrentFocus = useSessionStore((s) => s.storeCurrentFocus);

    const openGallery = (initialIndex: number) => {
        storeCurrentFocus();

        updatePortalContent(
            <ModalGallery
                galleryName={store.storeName}
                initialIndex={initialIndex}
                items={store.storeImages}
                onCloseModal={closePortalContent}
            />,
        );
    };

    return (
        <div
            className={twMergeCustom(
                'vl:mx-0 vl:grid vl:grid-cols-3 vl:gap-4 vl:overflow-visible vl:px-0 -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto overscroll-x-contain px-5',
                className,
            )}
            data-tid={TIDs.store_gallery_images}
        >
            {store.storeImages.map((image, index) => (
                <button
                    key={image.url}
                    aria-label={t('Open image gallery of store {{ storeName }}, image {{ imageNumber }}', {
                        ns: 'accessibility',
                        storeName: store.storeName,
                        imageNumber: index + 1,
                    })}
                    className="group vl:w-auto vl:min-w-0 h-42 w-[263px] shrink-0 cursor-pointer snap-start overflow-hidden rounded-xl border-0 bg-transparent p-0"
                    data-src={image.url}
                    tabIndex={0}
                    title={t('View store image')}
                    type="button"
                    onClick={() => openGallery(index)}
                >
                    <Image
                        alt={getImageAlt(image.name, store.storeName)}
                        className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                        height={190}
                        loading="lazy"
                        src={image.url}
                        width={280}
                    />
                </button>
            ))}
        </div>
    );
};
