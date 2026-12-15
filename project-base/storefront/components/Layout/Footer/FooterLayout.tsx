import { Webline } from 'components/Layout/Webline/Webline';
import { IS_FOOTER_NEWSLETTER_ENABLED } from 'config/constants';
import { Theme } from 'config/theme';
import { ReactNode } from 'react';
import { FooterCopyright } from './FooterCopyright';
import { FooterHelp } from './FooterHelp';
import { FooterNewsletterBand } from './FooterNewsletterBand';

type FooterLayoutProps = {
    newsletterForm: ReactNode;
    menu: ReactNode;
    carriers: ReactNode;
    socialLinks: ReactNode;
    theme?: Theme;
};

/**
 * Shared by `Footer` and `DeferredFooter`, which fills the slots with skeletons until the footer content renders.
 */
export const FooterLayout: FC<FooterLayoutProps> = ({ newsletterForm, menu, carriers, socialLinks, theme }) => (
    <>
        {IS_FOOTER_NEWSLETTER_ENABLED && <FooterNewsletterBand>{newsletterForm}</FooterNewsletterBand>}

        <div className="border-footer-border-top border-t">
            <Webline className="pt-10 lg:pt-12">
                {/* from lg the help row and the article columns are subgrids of these four columns */}
                <div className="vl:gap-x-12 xxl:gap-x-16 flex flex-col lg:grid lg:grid-cols-4 lg:gap-x-8">
                    <FooterHelp />

                    {menu}
                </div>

                {/* on a phone the last accordion already ends with a line, so the line above is from lg only */}
                <div className="border-footer-border mt-8 mb-7 flex flex-col items-center gap-4 lg:mt-10 lg:mb-8 lg:flex-row lg:flex-wrap lg:justify-between lg:gap-x-8 lg:border-t lg:pt-8">
                    {carriers}
                    {socialLinks}
                </div>

                <FooterCopyright className="border-footer-border border-t" theme={theme} />
            </Webline>
        </div>
    </>
);
