# Step 1: Build the Angular app
# Base images are pinned by digest; Dependabot bumps the digest when the tag is rebuilt.
FROM node:26.13.1-trixie@sha256:f8e5d4bb28fa55c74f1345166a082a10b7c68f22304350c1ce0d18358ae94996 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# Step 2: Use Nginx to serve the Angular app
FROM nginx:1.31.11-alpine@sha256:05bbdd396baa23e1a0d84ea5d8794b5fc2ff3f1039570159041fd859d7fec96e
COPY --chown=nginx:nginx docker-entrypoint.d/00-public-hostname.envsh /docker-entrypoint.d/00-public-hostname.envsh
COPY --chown=nginx:nginx nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build --chown=nginx:nginx /app/dist/datacatalog-frontend /usr/share/nginx/html

# Upgrade the packages with known findings by name instead of `apk upgrade`.
# Versions stay unpinned so the next Alpine revision still installs.
# hadolint ignore=DL3018
RUN chmod 755 /docker-entrypoint.d/00-public-hostname.envsh \
    && apk add --no-cache --upgrade brotli-libs zlib musl musl-utils libxml2 libxslt libexpat libcrypto3 libssl3 \
    && chown -R nginx:nginx /var/cache/nginx /etc/nginx/conf.d \
    && install -o nginx -g nginx -m 0644 /dev/null /var/run/nginx.pid

# Default for compose on port 80. Helm and PUBLIC_HOST override this at start.
ENV PUBLIC_HOSTNAME=localhost
USER 101
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
