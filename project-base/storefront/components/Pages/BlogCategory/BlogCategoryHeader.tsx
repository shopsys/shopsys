import { Image } from 'components/Basic/Image/Image';
import { Webline } from 'components/Layout/Webline/Webline';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';

type BlogCategoryHeaderProps = {
    heading: string | null | undefined;
    description: string | null;
    image: TypeImageFragment | null;
    imageAlt: string;
};

export const BlogCategoryHeader: FC<BlogCategoryHeaderProps> = ({ heading, description, image, imageAlt }) => {
    return (
        <Webline>
            <div className="bg-background-brand after:bg-background-brand/80 relative overflow-hidden rounded-xl after:absolute after:inset-0 after:block after:content-['']">
                {image && <Image fill alt={imageAlt} className="object-cover" sizes="100vw" src={image.url} />}
                <Webline className="z-above relative px-10 py-14">
                    <h1 className="text-text-inverted mb-3">{heading}</h1>
                    {description && (
                        <p
                            className="text-text-inverted **:text-text-inverted **:hover:text-text-inverted"
                            dangerouslySetInnerHTML={{
                                __html: getHtmlWithResponsiveImages(description, { isPageWideContent: true }),
                            }}
                        />
                    )}
                </Webline>
            </div>
        </Webline>
    );
};
