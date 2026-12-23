import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';
import { GrapesJs } from './GrapesJs';

type UserTextProps = {
    htmlContent: string;
    areImagesLazy?: boolean;
    isGrapesJs?: boolean;
};

export const UserText: FC<UserTextProps> = ({ htmlContent, areImagesLazy, isGrapesJs }) => {
    const htmlWithResponsiveImages = getHtmlWithResponsiveImages(htmlContent, { areImagesLazy });

    if (isGrapesJs) {
        return <GrapesJs content={htmlWithResponsiveImages} />;
    }

    return <section className="user-text" dangerouslySetInnerHTML={{ __html: htmlWithResponsiveImages }} />;
};
