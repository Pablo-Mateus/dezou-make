#!/bin/sh
set -e

# Generate runtime env config from environment variables
# This runs at container startup, BEFORE Nginx serves any files

cat <<EOF > /usr/share/nginx/html/env-config.js
window.__ENV__ = {
  VITE_API_URL: "${VITE_API_URL:-http://localhost:8080}",
  VITE_MERCADOPAGO_PUBLIC_KEY: "${VITE_MERCADOPAGO_PUBLIC_KEY:-}"
};
EOF

echo "Runtime env-config.js generated:"
cat /usr/share/nginx/html/env-config.js

# Start Nginx
exec nginx -g "daemon off;"
