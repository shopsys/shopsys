import { getPublicConfigProperty } from 'envConfig';
import { SENTRY_APPLICATION_KEY } from 'sentryApplicationKey';
import * as Sentry from '@sentry/nextjs';
import { sentryDataCollection } from 'utils/sentry/dataCollection';
import { getTracePropagationTargetsFromPublicGraphqlEndpoints as getPublicGraphqlTracePropagationTargets } from 'utils/sentry/tracePropagationTargets';
import { scrubSentryData, sentryFeedbackUrlPrivacyIntegration } from 'utils/sentry/urlPrivacy';

const dsn = getPublicConfigProperty('sentryDsn');
const environment = getPublicConfigProperty('sentryEnvironment');
const release = getPublicConfigProperty('sentryRelease');
const enableFeedback = getPublicConfigProperty('sentryFeedbackEnable');
const enableReplays = getPublicConfigProperty('sentryReplaysEnable');
const isSentryEnabled = dsn.trim() !== '';
const tracePropagationTargets = getPublicGraphqlTracePropagationTargets(
    getPublicConfigProperty('domains').map((domain) => domain.publicGraphqlEndpoint),
);

if (isSentryEnabled) {
    Sentry.init({
        dsn: dsn,
        dataCollection: sentryDataCollection,
        beforeSend: scrubSentryData,
        beforeSendSpan: scrubSentryData,
        environment: environment,
        release: release,
        tracesSampleRate: 0.1,
        denyUrls: [/^https?:\/\/([a-z0-9-]+\.)*(smartsupp\.com|smartsuppchat\.com|smartsuppcdn\.com)\//],
        // Google Maps loads its modules on demand; a failed load is caused by the visitor's network, not our code.
        ignoreErrors: [/^Could not load "\w+"\.$/],
        integrations: [
            sentryFeedbackUrlPrivacyIntegration(),
            Sentry.browserTracingIntegration(),
            Sentry.thirdPartyErrorFilterIntegration({
                filterKeys: [SENTRY_APPLICATION_KEY],
                behaviour: 'apply-tag-if-exclusively-contains-third-party-frames',
            }),
        ],
        tracePropagationTargets: tracePropagationTargets,
        replaysSessionSampleRate: enableReplays ? 0.1 : 0,
        replaysOnErrorSampleRate: enableReplays ? 1.0 : 0,
    });

    // Keep SENTRY_REPLAYS_ENABLE=0 until an SDK fix passes outbound URL privacy checks.
    // In SDK 11.1.0, Replay hooks do not cover initial URLs or DOM links with credentials.
    if (enableReplays) {
        import('utils/sentry/replayIntegration').then(({ replayIntegration }) => {
            Sentry.addIntegration(
                replayIntegration({
                    maskAllText: true,
                    blockAllMedia: true,
                    maskAllInputs: true,
                }),
            );
        });
    }

    // Lazy load feedback integration if enabled
    if (enableFeedback) {
        import('utils/sentry/feedbackIntegration').then(({ feedbackIntegration }) => {
            Sentry.addIntegration(
                feedbackIntegration({
                    colorScheme: 'system',
                }),
            );
        });
    }
}

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
