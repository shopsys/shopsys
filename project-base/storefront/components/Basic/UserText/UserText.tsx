import { getHtmlWithResponsiveImages } from 'utils/parsing/getHtmlWithResponsiveImages';
import { GrapesJs } from './GrapesJs';

type UserTextProps = {
    htmlContent: string;
    isGrapesJs?: boolean;
};

export const UserText: FC<UserTextProps> = ({ htmlContent, isGrapesJs }) => {
    const htmlWithResponsiveImages = getHtmlWithResponsiveImages(htmlContent);

    if (isGrapesJs) {
        return <GrapesJs content={htmlWithResponsiveImages} />;
    }

    return <section className="user-text" dangerouslySetInnerHTML={{ __html: htmlWithResponsiveImages }} />;
};
