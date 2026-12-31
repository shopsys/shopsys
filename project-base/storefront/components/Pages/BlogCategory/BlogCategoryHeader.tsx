import { Image } from 'components/Basic/Image/Image';
import { Webline } from 'components/Layout/Webline/Webline';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';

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
                        <div
                            className="text-text-inverted lg:text-md **:text-text-inverted **:hover:text-text-inverted text-sm wrap-break-word"
                            dangerouslySetInnerHTML={{ __html: description }}
                        />
                    )}
                </Webline>
            </div>
        </Webline>
    );
};
