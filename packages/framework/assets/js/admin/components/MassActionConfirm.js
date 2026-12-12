import ConfirmWindow from '@shopsys/administration/src/js/utils/confirmWindow';
import Translator from 'bazinga-translator';
import $ from 'jquery';
import Register from '../../common/utils/Register';

export default class MassActionConfirm {
    static init($container) {
        MassActionConfirm.isConfirmed = MassActionConfirm.isConfirmed || false;

        $container.filterAllNodes('.js-mass-action-submit').click(event => {
            const $button = $(event.currentTarget);
            if (!MassActionConfirm.isConfirmed) {
                const confirmAction = $('.js-mass-action-value option:selected').data('confirm-action');
                const selectType = $('.js-mass-action-select-type').val();
                let count;
                switch (selectType) {
                    case 'selectTypeChecked':
                        count = $('.js-grid-mass-action-select-row:checked').length;
                        break;
                    case 'selectTypeAllResults':
                        count = $('.js-grid').data('total-count');
                        break;
                }

                ConfirmWindow.show({
                    content: MassActionConfirm.getConfirmMessage(confirmAction, count),
                    style: 'warning',
                    continueEvent: () => {
                        MassActionConfirm.isConfirmed = true;
                        $button.trigger('click');
                    },
                });

                return false;
            }
        });
    }

    static getConfirmMessage(confirmAction, count) {
        if (confirmAction === 'hide') {
            return Translator.transChoice(
                'Do you really want to hide %count% product?|Do you really want to hide %count% products?',
                count,
            );
        }

        return Translator.transChoice(
            'Do you really want to display %count% product?|Do you really want to display %count% products?',
            count,
        );
    }
}

new Register().registerCallback(MassActionConfirm.init, 'MassActionConfirm.init');
