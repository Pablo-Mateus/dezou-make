# Build Stage
FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (caching layer)
COPY package.json package-lock.json* ./
RUN npm install --legacy-peer-deps

# Copy source and build
COPY . .
RUN npm run build

# Production Stage
FROM nginxinc/nginx-unprivileged:alpine

# Switch to root temporarily to configure files
USER root

# Remove default nginx static assets
RUN rm -rf /usr/share/nginx/html/*

# Copy built assets from builder
COPY --chown=nginx:nginx --from=builder /app/dist /usr/share/nginx/html

# Ensure nginx user can write to html dir (for env-config.js at runtime)
RUN chown nginx:nginx /usr/share/nginx/html

# Copy custom Nginx configuration
COPY --chown=nginx:nginx nginx.conf /etc/nginx/conf.d/default.conf

# Copy entrypoint script for runtime env variable injection
COPY --chown=nginx:nginx docker-entrypoint.sh /docker-entrypoint.sh
RUN chmod +x /docker-entrypoint.sh

# Switch back to non-root user
USER nginx

# Expose port
EXPOSE 8080

# Use entrypoint to generate env-config.js at startup
ENTRYPOINT ["/docker-entrypoint.sh"]
