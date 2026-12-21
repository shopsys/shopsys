import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { CartModificationsBox } from 'components/Blocks/CartModificationsBox/CartModificationsBox';
import { SignInHint } from 'components/Blocks/SignInHint/SignInHint';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const EmptyCart: FC = () => {
    const { t } = useTranslation();

    return (
        <Webline className="mt-8">
            <CartModificationsBox className="mb-5" />

            <EmptyState
                description={t('Products you add will appear here.')}
                icon={CartIcon}
                size="page"
                tid={TIDs.cart_page_empty_cart_text}
                title={t('Your cart is empty')}
            >
                {/* logging in merges the cart of the account into this one */}
                <SignInHint content="cart" />

                <LinkButton href="/" skeletonType="homepage">
                    {t('Start shopping')}
                </LinkButton>
            </EmptyState>
        </Webline>
    );
};
