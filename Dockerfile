FROM node:22-bookworm-slim AS base

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

FROM base AS build

WORKDIR /app

ENV HUSKY=0

COPY package.json package-lock.json ./
RUN npm ci

COPY prisma ./prisma
COPY prisma7.config.mts tsconfig.json tsconfig.build.json ./
COPY src ./src

RUN npx prisma generate --schema prisma/schema.prisma --config prisma7.config.mts
RUN npm run build
RUN npm prune --omit=dev

FROM base AS runtime

WORKDIR /app

ENV NODE_ENV=production
ENV SERVER_PORT=3000

COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist

USER node

EXPOSE 3000

CMD ["node", "dist/server.js"]
