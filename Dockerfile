# syntax=docker/dockerfile:1

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Public configuration. NEXT_PUBLIC_* values are compiled into the bundle by `next build`,
# so each one arrives as a build argument (see .env.example for what they mean).
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_GTM_ID
ARG NEXT_PUBLIC_APP_STORE_ID
ARG NEXT_PUBLIC_ANDROID_PACKAGE
ARG NEXT_PUBLIC_IOS_DOWNLOAD_URL
ARG NEXT_PUBLIC_APP_ONELINK_URL
ARG NEXT_PUBLIC_ANDROID_APK_URL
ARG NEXT_PUBLIC_WINDOWS_ZIP_URL
ARG NEXT_PUBLIC_SIDEQUEST_URL
ARG NEXT_PUBLIC_TELEGRAM_BOT_URL
ARG NEXT_PUBLIC_DNS_LEAK_API_URL
ARG NEXT_PUBLIC_SUPPORT_EMAIL
ARG NEXT_PUBLIC_APP_DEVELOPER
ARG NEXT_PUBLIC_FIREBASE_API_KEY
ARG NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ARG NEXT_PUBLIC_FIREBASE_PROJECT_ID
ARG NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ARG NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ARG NEXT_PUBLIC_FIREBASE_APP_ID

ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_GTM_ID=$NEXT_PUBLIC_GTM_ID
ENV NEXT_PUBLIC_APP_STORE_ID=$NEXT_PUBLIC_APP_STORE_ID
ENV NEXT_PUBLIC_ANDROID_PACKAGE=$NEXT_PUBLIC_ANDROID_PACKAGE
ENV NEXT_PUBLIC_IOS_DOWNLOAD_URL=$NEXT_PUBLIC_IOS_DOWNLOAD_URL
ENV NEXT_PUBLIC_APP_ONELINK_URL=$NEXT_PUBLIC_APP_ONELINK_URL
ENV NEXT_PUBLIC_ANDROID_APK_URL=$NEXT_PUBLIC_ANDROID_APK_URL
ENV NEXT_PUBLIC_WINDOWS_ZIP_URL=$NEXT_PUBLIC_WINDOWS_ZIP_URL
ENV NEXT_PUBLIC_SIDEQUEST_URL=$NEXT_PUBLIC_SIDEQUEST_URL
ENV NEXT_PUBLIC_TELEGRAM_BOT_URL=$NEXT_PUBLIC_TELEGRAM_BOT_URL
ENV NEXT_PUBLIC_DNS_LEAK_API_URL=$NEXT_PUBLIC_DNS_LEAK_API_URL
ENV NEXT_PUBLIC_SUPPORT_EMAIL=$NEXT_PUBLIC_SUPPORT_EMAIL
ENV NEXT_PUBLIC_APP_DEVELOPER=$NEXT_PUBLIC_APP_DEVELOPER
ENV NEXT_PUBLIC_FIREBASE_API_KEY=$NEXT_PUBLIC_FIREBASE_API_KEY
ENV NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
ENV NEXT_PUBLIC_FIREBASE_PROJECT_ID=$NEXT_PUBLIC_FIREBASE_PROJECT_ID
ENV NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=$NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
ENV NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=$NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
ENV NEXT_PUBLIC_FIREBASE_APP_ID=$NEXT_PUBLIC_FIREBASE_APP_ID

# Copy package files
COPY package*.json ./

# Install dependencies.
# duality-config is a git dependency, so npm needs git; its repository is public and is
# fetched without a token.
RUN apk add --no-cache git python3
RUN npm ci

# Copy source code
COPY . .

# Build Next.js app (creates standalone output) with the real icons, texts and product
# catalogue. They are not in this repository (see https://github.com/dualityvpn/site/wiki/Build#what-a-build-downloads).
# deps/fetch.sh clones the private assets repository at the tag in deps/downloads.lock and
# copies them in; --require-real makes the build fail rather than ship the stand-ins.
# The catalogue lands in catalog/ and duality-config reads it from DUALITY_CONFIG_CATALOG:
# a build whose catalog/ lacks a document stops with the package's CatalogNotFound.
# The repository URL carries a read-only token, so it arrives as a BuildKit secret
# (docker build --secret id=assets_repo_url,...).
# The clone keeps that URL in its git config, so it is deleted in this same RUN,
# after the build (whose prebuild step runs fetch.sh again and needs the clone):
# neither the URL nor the clone is written to a layer.
ENV DUALITY_CONFIG_CATALOG=/app/catalog
RUN --mount=type=secret,id=assets_repo_url,required=true \
    ASSETS_REPO_URL="$(cat /run/secrets/assets_repo_url)" sh deps/fetch.sh --require-real \
    && npm run build \
    && rm -rf .assets-cache

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

# Set environment to production
ENV NODE_ENV=production

# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy necessary files from builder
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# The product catalogue the build was made with; the server reads the same one and does not
# start without it (src/instrumentation.ts).
COPY --from=builder --chown=nextjs:nodejs /app/catalog ./catalog
ENV DUALITY_CONFIG_CATALOG=/app/catalog

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the application
CMD ["node", "server.js"]
