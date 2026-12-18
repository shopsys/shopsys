import { CombinedError } from 'urql';
import { isWithErrorDebugging } from './isWithErrorDebugging';
import { mapGraphqlErrorForDevelopment } from './mapGraphqlErrorForDevelopment';

export const hasInternalServerError = (error: CombinedError | undefined): error is CombinedError =>
    !!error?.graphQLErrors.some(({ extensions }) => extensions.code === 500);

/**
 * Throws an error that shows the 500 error page. Without debugging, its message stays generic so that Sentry groups
 * the failures per page, and the GraphQL error is attached as the cause, which Sentry reports along with it.
 */
export const throwOnInternalServerError = (error: CombinedError | undefined): void => {
    if (!hasInternalServerError(error)) {
        return;
    }

    const message = isWithErrorDebugging
        ? JSON.stringify(mapGraphqlErrorForDevelopment(error.graphQLErrors[0]))
        : 'Internal Server Error';

    throw new Error(message, { cause: error });
};
