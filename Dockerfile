# Static export served by Apache, using the same public/.htaccess
# (redirects, headers, caching) as production.

FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM httpd:2.4-alpine AS runner
# Enable the modules .htaccess relies on and let it override config.
RUN sed -i \
      -e 's/^#\(LoadModule rewrite_module\)/\1/' \
      -e 's/^#\(LoadModule headers_module\)/\1/' \
      -e 's/^#\(LoadModule expires_module\)/\1/' \
      -e 's/^#\(LoadModule deflate_module\)/\1/' \
      -e 's/AllowOverride None/AllowOverride All/g' \
      /usr/local/apache2/conf/httpd.conf
COPY --from=builder /app/out/ /usr/local/apache2/htdocs/
EXPOSE 80
