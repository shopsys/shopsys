import { Drawer } from 'components/Basic/Drawer/Drawer';
import { Button } from 'components/Forms/Button/Button';
import { useState } from 'react';
import { useMediaMin } from 'utils/ui/useMediaMin';
import { StyleguidePreview, StyleguideRules } from './StyleguideElements';

export const StyleguideDrawer: FC = () => {
    const [isDrawerActive, setIsDrawerActive] = useState(false);
    const isDesktop = useMediaMin('vl');

    return (
        <>
            <StyleguidePreview className="flex flex-col items-start gap-3">
                <Button disabled={isDesktop} variant="outline" onClick={() => setIsDrawerActive(true)}>
                    Open drawer
                </Button>

                {isDesktop && (
                    <p className="text-sm text-text-less">
                        The drawer is used only below the vl breakpoint, narrow the window to open it.
                    </p>
                )}

                <Drawer isActive={isDrawerActive} setIsActive={setIsDrawerActive} title="Drawer title">
                    <p>The content of the drawer, e.g. the account menu, the cart or the product filter.</p>
                </Drawer>
            </StyleguidePreview>

            <StyleguideRules
                rules={[
                    'A drawer slides in from the right over an overlay and holds a menu or a panel that does not fit the mobile page: the main menu, the account, the cart or the product filter.',
                    'It renders nothing from the vl breakpoint, where the same content is in a dropdown, a sidebar or a popup.',
                    'It is a dialog: it traps the focus, closes on Escape, on the overlay and on the close button in its header, and returns the focus to the element that opened it.',
                ]}
            />
        </>
    );
};
