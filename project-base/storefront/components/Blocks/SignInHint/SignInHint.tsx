import { TextButton } from 'components/Basic/TextButton/TextButton';
import { AccountLoginPopup } from 'components/Blocks/Popup/AccountLoginPopup';
import Trans from 'next-translate/Trans';
import { useSessionStore } from 'store/useSessionStore';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';

type SignInHintProps = {
    /** What the account brings back after signing in. */
    content: 'cart' | 'wishlist';
};

/**
 * Tells a signed-out customer that signing in brings back what the account already holds (the products in the cart
 * or in the wishlist). Renders nothing for a signed-in customer.
 */
export const SignInHint: FC<SignInHintProps> = ({ content, tid }) => {
    const isUserLoggedIn = useIsUserLoggedIn();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);

    if (isUserLoggedIn) {
        return null;
    }

    const openLoginPopup = () => updatePortalContent(<AccountLoginPopup loginFormName="sign-in-hint-login-form" />);
    const signInButton = <TextButton aria-haspopup="dialog" variant="text" onClick={openLoginPopup} />;

    return (
        <p className="text-text-less text-sm text-balance" data-tid={tid}>
            {content === 'cart' ? (
                <Trans
                    components={{ lnk: signInButton }}
                    defaultTrans="Have an account? <lnk>Sign in</lnk> to see the products you added before."
                    i18nKey="EmptyCartSignInHint"
                />
            ) : (
                <Trans
                    components={{ lnk: signInButton }}
                    defaultTrans="Have an account? <lnk>Sign in</lnk> to see the products you saved before."
                    i18nKey="EmptyWishlistSignInHint"
                />
            )}
        </p>
    );
};
