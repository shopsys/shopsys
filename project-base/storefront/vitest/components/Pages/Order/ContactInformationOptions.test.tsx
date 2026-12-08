import { fireEvent, render, screen } from '@testing-library/react';
import { ContactInformationOptions } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationOptions';
import { PersistStore, PersistStoreContext } from 'components/providers/PersistStoreProvider';
import type React from 'react';
import { FormProvider, UseFormReturn, useForm } from 'react-hook-form';
import {
    ContactInformation,
    ContactInformationSlice,
    createContactInformationSlice,
} from 'store/slices/createContactInformationSlice';
import { describe, expect, test, vi } from 'vitest';
import { StoreApi } from 'zustand';
import { createStore } from 'zustand/vanilla';

vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canManagePersonalData: false }),
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: undefined }],
}));

vi.mock('components/Pages/Order/ContactInformation/contactInformationFormMeta', () => ({
    useContactInformationFormMeta: () => ({
        formName: 'contact-information-form',
        fields: {
            note: { name: 'note', label: 'Note' },
            isWithoutHeurekaAgreement: { name: 'isWithoutHeurekaAgreement', label: 'Heureka' },
            newsletterSubscription: { name: 'newsletterSubscription', label: 'Newsletter' },
        },
    }),
}));

vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
}));

vi.mock('components/Basic/Animations/AnimateCollapseDiv', () => ({
    AnimateCollapseDiv: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const renderOrderOptions = (persistedNote: string) => {
    const contactInformationStore = createStore<ContactInformationSlice>()(createContactInformationSlice);
    contactInformationStore.getState().updateContactInformation({ note: persistedNote });

    let formMethods: UseFormReturn<ContactInformation> | undefined;

    const OrderOptionsForm = () => {
        const form = useForm<ContactInformation>({
            defaultValues: contactInformationStore.getState().contactInformation,
        });
        formMethods = form;

        return (
            <PersistStoreContext.Provider value={contactInformationStore as unknown as StoreApi<PersistStore>}>
                <FormProvider {...form}>
                    <ContactInformationOptions />
                </FormProvider>
            </PersistStoreContext.Provider>
        );
    };

    render(<OrderOptionsForm />);

    return {
        noteCheckbox: screen.getByRole('checkbox', { name: 'Add a note to the order' }),
        getNoteInForm: () => formMethods?.getValues('note'),
        getNoteInStore: () => contactInformationStore.getState().contactInformation.note,
    };
};

describe('ContactInformationOptions order note', () => {
    test('keeps the note field hidden until the customer asks to add a note', () => {
        const { noteCheckbox } = renderOrderOptions('');

        expect(noteCheckbox).not.toBeChecked();
        expect(screen.queryByRole('textbox', { name: 'Note' })).not.toBeInTheDocument();

        fireEvent.click(noteCheckbox);

        expect(noteCheckbox).toBeChecked();
        expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('');
    });

    test('clears a written note from the form and the stored checkout when the note is unchecked', () => {
        const { noteCheckbox, getNoteInForm, getNoteInStore } = renderOrderOptions('');

        fireEvent.click(noteCheckbox);
        fireEvent.change(screen.getByRole('textbox', { name: 'Note' }), { target: { value: 'Ring twice' } });

        expect(getNoteInForm()).toBe('Ring twice');
        expect(getNoteInStore()).toBe('Ring twice');

        fireEvent.click(noteCheckbox);

        expect(screen.queryByRole('textbox', { name: 'Note' })).not.toBeInTheDocument();
        expect(getNoteInForm()).toBe('');
        expect(getNoteInStore()).toBe('');

        fireEvent.click(noteCheckbox);

        expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('');
    });

    test('shows a note restored from the stored checkout and clears it when the note is unchecked', () => {
        const { noteCheckbox, getNoteInForm, getNoteInStore } = renderOrderOptions('Leave at the reception');

        expect(noteCheckbox).toBeChecked();
        expect(screen.getByRole('textbox', { name: 'Note' })).toHaveValue('Leave at the reception');

        fireEvent.click(noteCheckbox);

        expect(screen.queryByRole('textbox', { name: 'Note' })).not.toBeInTheDocument();
        expect(getNoteInForm()).toBe('');
        expect(getNoteInStore()).toBe('');
    });
});
