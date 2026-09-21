#!/usr/bin/env bash
# Rebuild and restart the front-end after new code has been copied to /var/www/etherworld-web.
# Run as the deploy user:  sudo -u etherworld-web bash deploy/update.sh   (the restart needs sudo — see RUNBOOK)
set -euo pipefail

cd /var/www/etherworld-web

# NEXT_PUBLIC_* values are baked in at build time and the build pre-renders pages from Ghost, so load the env first.
set -a
# shellcheck disable=SC1091
. /etc/etherworld-web.env
set +a

npm ci
npm run build
echo "Build OK — now run:  sudo systemctl restart etherworld-web"
