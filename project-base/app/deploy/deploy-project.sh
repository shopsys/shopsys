#!/bin/bash -e

BASE_PATH="$(realpath "$(dirname "$0")/..")"
CONFIGURATION_TARGET_PATH="${BASE_PATH}/var/deployment/kubernetes"
BASIC_AUTH_PATH="${BASE_PATH}/deploy/basicHttpAuth"
DEPLOY_TARGET_PATH="${BASE_PATH}/var/deployment/deploy"
CI_ENVIRONMENT_SLUG=${CI_ENVIRONMENT_SLUG}
SENTRY_DSN=${SENTRY_DSN:-}
SENTRY_FEEDBACK_ENABLE=${SENTRY_FEEDBACK_ENABLE}
SENTRY_REPLAYS_ENABLE=${SENTRY_REPLAYS_ENABLE}
S3_REGION=${S3_REGION:-'us-east-1'}
IGNORE_DEFAULT_ADMIN_PASSWORD_CHECK=${IGNORE_DEFAULT_ADMIN_PASSWORD_CHECK:-0}

function deploy() {
    DOMAINS=(
        DOMAIN_HOSTNAME_1
        DOMAIN_HOSTNAME_2
        DOMAIN_HOSTNAME_3
    )

    ENABLE_AUTOSCALING=true

    declare -A PARAMETERS=(
        ["parameters.trusted_proxies[+]"]=10.0.0.0/8
    )

    declare -A ENVIRONMENT_VARIABLES=(
        ["ADMIN_URL"]=${ADMIN_URL:-'admin'}
        ["APP_SECRET"]=${APP_SECRET}
        ["DATABASE_HOST"]=${POSTGRES_DATABASE_IP_ADDRESS}
        ["DATABASE_PORT"]=${POSTGRES_DATABASE_PORT}
        ["DATABASE_NAME"]=${PROJECT_NAME}
        ["DATABASE_USER"]=${PROJECT_NAME}
        ["DATABASE_PASSWORD"]=${POSTGRES_DATABASE_PASSWORD}
        ["MCP_DATABASE_USER"]=${MCP_DATABASE_USER:-}
        ["MCP_DATABASE_PASSWORD"]=${MCP_DATABASE_PASSWORD:-}
        ["ELASTICSEARCH_HOST"]=${ELASTICSEARCH_URLS}
        ["ELASTIC_SEARCH_INDEX_PREFIX"]=${PROJECT_NAME}
        ["REDIS_PREFIX"]=${PROJECT_NAME}
        ["MAILER_DSN"]=${MAILER_DSN}
        ["MESSENGER_TRANSPORT_DSN"]=${MESSENGER_TRANSPORT_DSN}
        ["GOTENBERG_DSN"]=${GOTENBERG_DSN:-'http://gotenberg:3000'}
        ["IGNORE_DEFAULT_ADMIN_PASSWORD_CHECK"]=${IGNORE_DEFAULT_ADMIN_PASSWORD_CHECK}

        ["GOPAY_CONFIG"]=${GOPAY_CONFIG}

        ["DATA_BRIDGE_ENABLED"]=${DATA_BRIDGE_ENABLED}
        ["DATA_BRIDGE_BASE_URI"]=${DATA_BRIDGE_BASE_URI}
        ["DATA_BRIDGE_USER"]=${DATA_BRIDGE_USER}
        ["DATA_BRIDGE_PASSWORD"]=${DATA_BRIDGE_PASSWORD}

        ["S3_ENDPOINT"]=${S3_ENDPOINT}
        ["S3_ACCESS_KEY"]=${PROJECT_NAME}
        ["S3_SECRET"]=${S3_SECRET}
        ["S3_REGION"]=${S3_REGION}
        ["S3_BUCKET_NAME"]=${PROJECT_NAME}

        ["CDN_DOMAIN"]=${CDN_DOMAIN}
        ["CDN_API_KEY"]=${CDN_API_KEY}
        ["CDN_API_SALT"]=${CDN_API_SALT}
        ["CDN_RESIZE_DISABLE"]=${CDN_RESIZE_DISABLE}

        ["PACKETERY_ENABLED"]=${PACKETERY_ENABLED}
        ["PACKETERY_REST_API_URL"]=${PACKETERY_REST_API_URL}
        ["PACKETERY_API_PASSWORD"]=${PACKETERY_API_PASSWORD}
        ["PACKETERY_SENDER"]=${PACKETERY_SENDER}

        ["VEVERKA_URL"]=${VEVERKA_URL}
        ["VEVERKA_API_WRITE_TOKEN"]=${VEVERKA_API_WRITE_TOKEN}
        ["VEVERKA_API_READ_TOKEN"]=${VEVERKA_API_READ_TOKEN}

        ["GOOGLE_GEOCODING_API_KEY"]=${GOOGLE_GEOCODING_API_KEY}

        ["SENTRY_ENVIRONMENT"]=${CI_ENVIRONMENT_SLUG}
        ["SENTRY_RELEASE"]=${CI_COMMIT_SHORT_SHA}
        ["FORCE_ELASTIC_LIMITS"]=${FORCE_ELASTIC_LIMITS:-false}

        ["LUIGIS_BOX_API_URL"]=${LUIGIS_BOX_API_URL}
        ["LUIGIS_BOX_TRACKER_IDS_BY_DOMAIN_IDS"]=${LUIGIS_BOX_TRACKER_IDS_BY_DOMAIN_IDS}
        ["LUIGIS_BOX_ENABLED_DOMAIN_IDS"]=${LUIGIS_BOX_ENABLED_DOMAIN_IDS}

        ["GOOGLE_CLIENT_ID"]=${GOOGLE_CLIENT_ID}
        ["GOOGLE_CLIENT_SECRET"]=${GOOGLE_CLIENT_SECRET}
        ["FACEBOOK_CLIENT_ID"]=${FACEBOOK_CLIENT_ID}
        ["FACEBOOK_CLIENT_SECRET"]=${FACEBOOK_CLIENT_SECRET}
        ["SEZNAM_CLIENT_ID"]=${SEZNAM_CLIENT_ID}
        ["SEZNAM_CLIENT_SECRET"]=${SEZNAM_CLIENT_SECRET}

        ["USERSNAP_PROJECT_API_KEY"]=${USERSNAP_PROJECT_API_KEY}
    )

    declare -A STOREFRONT_ENVIRONMENT_VARIABLES=(
        ["SERVER_TIMING"]=${SERVER_TIMING:-0}
        ["GTM_ID"]=${GTM_ID}
        ["SENTRY_ENVIRONMENT"]=${CI_ENVIRONMENT_SLUG}
        ["SENTRY_RELEASE"]=${CI_COMMIT_SHORT_SHA}
        ["SENTRY_FEEDBACK_ENABLE"]=${SENTRY_FEEDBACK_ENABLE}
        ["SENTRY_REPLAYS_ENABLE"]=${SENTRY_REPLAYS_ENABLE}
        ["PACKETERY_API_KEY"]=${PACKETERY_API_KEY}
        ["REDIS_PREFIX"]=${PROJECT_NAME}

        ["CDN_DOMAIN"]=${CDN_DOMAIN}

        ["LUIGIS_BOX_ENABLED_DOMAIN_IDS"]=${LUIGIS_BOX_ENABLED_DOMAIN_IDS}

        ["GOOGLE_MAP_API_KEY"]=${GOOGLE_MAP_API_KEY}

        ["USERSNAP_PROJECT_API_KEY"]=${USERSNAP_PROJECT_API_KEY}
        ["USERSNAP_STOREFRONT_ENABLED_BY_DEFAULT"]=${USERSNAP_STOREFRONT_ENABLED_BY_DEFAULT}
    )

    declare -A CRON_INSTANCES=(
        ["cron-service"]='*/5 * * * *'
        ["cron-export"]='*/5 * * * *'
        ["cron-products"]='*/5 * * * *'
        ["cron-gopay"]='*/5 * * * *'
        ["cron-data-bridge-import"]='*/5 * * * *'
        ["cron-packetery"]='*/5 * * * *'
        ["cron-watchdog"]='*/10 * * * *'
    )

    if [ -n "${SENTRY_DSN}" ]; then
        ENVIRONMENT_VARIABLES["SENTRY_DSN"]=${SENTRY_DSN}
        STOREFRONT_ENVIRONMENT_VARIABLES["SENTRY_DSN"]=${SENTRY_DSN}
    fi

    # Default whitelisted IPs (will be merged with WHITELIST_IPS environment variable if set)
    # You can define whitelisted IPs here when using HTTP authentication, see https://github.com/shopsys/deployment#whitelist-ip-addresses
    GOPAY_WHITELIST_IPS="52.28.190.73,52.28.96.25,54.93.75.231,54.93.48.200,52.28.11.107"
    PAGESPEEDONE_WHITELIST_IPS="18.192.177.19"
    DEFAULT_WHITELIST_IPS="${GOPAY_WHITELIST_IPS},${PAGESPEEDONE_WHITELIST_IPS}"

    VARS=(
        TAG
        STOREFRONT_TAG
        PROJECT_NAME
        BASE_PATH
        CI_ENVIRONMENT_SLUG
        RABBITMQ_DEFAULT_USER
        RABBITMQ_DEFAULT_PASS
        RABBITMQ_IP_WHITELIST
    )

    source "${DEPLOY_TARGET_PATH}/functions.sh"
    source "${DEPLOY_TARGET_PATH}/parts/domains.sh"
    source "${DEPLOY_TARGET_PATH}/parts/domain-rabbitmq-management.sh"
    source "${DEPLOY_TARGET_PATH}/parts/environment-variables.sh"
    source "${DEPLOY_TARGET_PATH}/parts/kubernetes-variables.sh"
    source "${DEPLOY_TARGET_PATH}/parts/cron.sh"
    source "${DEPLOY_TARGET_PATH}/parts/autoscaling.sh"
    source "${DEPLOY_TARGET_PATH}/parts/deploy.sh"
}

function merge() {
    # Specify consumers configuration with the default configuration in the format:
    # <consumer-name>:<transport-names-separated-by-space>:<number-of-consumers>
    DEFAULT_CONSUMERS=(
        "product-recalculation:product_recalculation_priority_high product_recalculation_priority_regular:1"
        "placed-order:placed_order_transport:1"
        "send-email:send_email_transport:1"
        "article-export:article_export_transport:1"
    )

    source "${BASE_PATH}/vendor/shopsys/deployment/deploy/functions.sh"
    merge_configuration
    create_consumer_manifests "${DEFAULT_CONSUMERS[@]}"
}

case "$1" in
"deploy")
    deploy
    ;;
"merge")
    merge
    ;;
*)
    echo "invalid option"
    exit 1
    ;;
esac
