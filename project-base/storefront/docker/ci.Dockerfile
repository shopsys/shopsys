FROM node:26.15.1-alpine3.24 AS development

ENV COREPACK_HOME=/usr/local/share/corepack
RUN apk add --no-cache icu-data-full libc6-compat
# Node.js 25+ no longer bundles Corepack, so it is installed from npm before it activates the pinned pnpm
RUN npm install --global --no-audit --no-fund --ignore-scripts corepack@0.37.0 && corepack enable && corepack prepare pnpm@10.34.10 --activate

ARG APP_DIR=/home/node/app
WORKDIR $APP_DIR

ENV APP_ENV=development
ENV NEXT_TELEMETRY_DISABLED=1

COPY docker/entrypoint.sh /
ENTRYPOINT ["/entrypoint.sh"]

RUN mkdir -p "$APP_DIR" && chown -R node:node /home/node
USER node

CMD ["dev"]
