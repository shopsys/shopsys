import { Webline } from 'components/Layout/Webline/Webline';
import { twJoin } from 'tailwind-merge';

type FooterContainerProps = {
    className?: string;
    // replaces the default vertical padding of the content
    paddingClassName?: string;
};

export const FooterContainer: FC<FooterContainerProps> = ({
    children,
    className,
    paddingClassName = 'py-5 lg:py-8',
}) => {
    return (
        <div className={twJoin('border-footer-border-top border-t', className)}>
            <Webline className={paddingClassName}>{children}</Webline>
        </div>
    );
};
