FROM node:26.15.1-alpine3.24 AS development

ENV COREPACK_HOME=/usr/local/share/corepack
RUN apk add --no-cache icu-data-full libc6-compat
# Node.js 25+ no longer bundles Corepack, so it is installed from npm before it activates the pinned pnpm
RUN npm install --global --no-audit --no-fund --ignore-scripts corepack@0.37.0 && corepack enable && corepack prepare pnpm@10.34.10 --activate

ARG HOME_DIR=/home/node
ARG APP_DIR=$HOME_DIR/app

# Ensure that files are mounted with the correct permissions
ARG node_uid
RUN apk add --no-cache shadow

RUN if [[ -n "$node_uid" && "$node_uid" -ne 1000 ]]; then usermod -u $node_uid node && chown -R node $HOME_DIR; fi;

USER node
WORKDIR $APP_DIR

ENV APP_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

COPY docker/entrypoint.sh /
# entrypoint.sh selects the run command (dev|build) from the STOREFRONT_RUN_COMMAND env variable (set in docker-compose.yml), defaulting to `dev`.
ENTRYPOINT ["/entrypoint.sh"]
