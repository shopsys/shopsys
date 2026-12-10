import { useNewsletterSubscribeMutation } from 'graphql/requests/newsletterSubscription/mutations/NewsletterSubscribeMutation.generated';
import { SubmitHandler } from 'react-hook-form';
import { NewsletterFormType } from 'types/form';
import { useErrorHandler } from 'utils/errors/useErrorHandler';
import { blurInput } from 'utils/forms/blurInput';
import { clearForm } from 'utils/forms/clearForm';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';
import { useNewsletterForm, useNewsletterFormMeta } from './newsletterFormMeta';

/**
 * The form and the submit of a newsletter subscription, shared by the newsletter band and the form in the footer.
 * The form name tells the forms apart when a page shows both.
 */
export const useNewsletterSubscription = (formName?: string) => {
    const [, subscribeToNewsletter] = useNewsletterSubscribeMutation();
    const [formProviderMethods, defaultValues] = useNewsletterForm();
    const formMeta = useNewsletterFormMeta(formName);
    const handleError = useErrorHandler({
        form: formProviderMethods,
        customMessage: formMeta.messages.error,
    });

    const subscribe: SubmitHandler<NewsletterFormType> = async (newsletterFormData) => {
        blurInput();
        const subscribeToNewsletterResult = await subscribeToNewsletter(newsletterFormData);

        if (subscribeToNewsletterResult.data?.NewsletterSubscribe !== undefined) {
            showSuccessMessage(formMeta.messages.success);
        }

        handleError(subscribeToNewsletterResult.error);

        clearForm(subscribeToNewsletterResult.error, formProviderMethods, defaultValues);
    };

    return {
        formProviderMethods,
        formMeta,
        onSubmit: formProviderMethods.handleSubmit(subscribe),
    };
};
