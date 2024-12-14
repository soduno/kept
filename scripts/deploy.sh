#!/usr/bin/env bash
set -euo pipefail

cd /srv/apps/kept-booking
exec 9>.git/kept-deploy.lock
flock -n 9 || { echo "Another deployment is running" >&2; exit 1; }

echo "==> Updating main"
if [[ "$(git branch --show-current)" != main || -n "$(git status --porcelain)" ]]; then
  echo "Expected a clean checkout of main in $PWD" >&2
  exit 1
fi
git pull --ff-only origin main
if [[ "$(git rev-parse HEAD)" != "$(git rev-parse FETCH_HEAD)" ]]; then
  echo "Server has local commits ahead of origin/main" >&2
  exit 1
fi

compose=(docker compose -f compose.prod.yml)
echo "==> Building and starting Kept"
"${compose[@]}" up -d --build

check_http() {
  local address
  address=$("${compose[@]}" port "$1" "$2")
  echo "==> Checking $1"
  curl -fsS --retry 15 --retry-all-errors --retry-delay 2 --max-time 5 \
    -o /dev/null "http://$address$3"
}

check_http frontend 3000 /api/health
check_http frontend 3000 /
echo "==> Deployed $(git rev-parse --short HEAD)"
