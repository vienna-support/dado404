# Dado404 (التطبيقة السوداء): static production image.
#
#   stage 1 (build):   Node.js LTS, npm ci (exact lockfile), npm run build → dist/
#   stage 2 (runtime): nginx on Alpine serving dist/ only. No Node.js, npm,
#                      source code or dev dependencies end up in this image.
#
# Node 24 LTS: Vite 8, Rolldown and @vitejs/plugin-react require ^20.19 || >=22.12.
# Debian slim (glibc) for the build stage: the lockfile's native optional
# packages (Rolldown, Tailwind oxide) are resolved for glibc, as in development.

ARG NODE_IMAGE=node:24-bookworm-slim
ARG NGINX_IMAGE=nginx:1.28-alpine

FROM ${NODE_IMAGE} AS build
WORKDIR /app
ENV CI=true \
    npm_config_audit=false \
    npm_config_fund=false \
    npm_config_update_notifier=false

# Dependencies first (cached until the lockfile changes). Install scripts are
# disabled: the build needs none (artwork is pre-generated in src/assets/hero).
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts

# Only what the build reads.
COPY index.html vite.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src
RUN npm run build \
 && test -s dist/index.html \
 && test -n "$(ls dist/assets/*.js 2>/dev/null)" \
 && echo "build ok: $(find dist -type f | wc -l) files, $(du -sh dist | cut -f1)"

FROM ${NGINX_IMAGE} AS runtime
LABEL org.opencontainers.image.title="dado404" \
      org.opencontainers.image.description="التطبيقة السوداء: static site served by nginx" \
      org.opencontainers.image.source="https://github.com/vienna-support/dado404"

# Our configuration replaces the stock one entirely.
RUN rm -f /etc/nginx/conf.d/default.conf && rm -rf /usr/share/nginx/html/*
COPY deploy/nginx/nginx.conf /etc/nginx/nginx.conf
COPY deploy/nginx/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html

# Configuration check at build time: a broken config never ships.
RUN nginx -t

ENV NGINX_ENTRYPOINT_QUIET_LOGS=1
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
