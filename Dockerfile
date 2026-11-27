FROM node:26.13.1-alpine3.24@sha256:6bd9ab43c0ec0190ca7b2d193906cb8b7edf6e7f4afa43ddeccd6452710bffb5 AS base
# The pinned base image predates the Alpine zlib security fix.
# Check https://hub.docker.com/_/node for refreshed images, then verify with:
# docker run --rm --entrypoint sh <candidate-image> -c 'apk list --installed zlib'
# Remove this workaround once the pinned image includes zlib >= 1.3.2-r1.
RUN apk add --no-cache 'zlib>=1.3.2-r1'
WORKDIR /app

FROM base AS build
RUN npm install --global corepack@0.36.0 && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN NODE_ENV=production pnpm build

FROM base AS deps
RUN npm install --global corepack@0.36.0 && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --prod

FROM base AS runtime
ENV NODE_ENV=production
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/public/app.js ./public/app.js
COPY --from=build /app/public/assets ./public/assets
COPY --from=build /app/public/css ./public/css
COPY --from=build /app/public/js ./public/js
COPY --from=build /app/views ./views
COPY --from=build /app/locales ./locales
USER 1000:1000
EXPOSE 3000
CMD ["node", "public/app.js"]