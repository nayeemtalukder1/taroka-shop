#!/bin/sh
# Only production deploys touch the database; previews must not change live data.
set -e
if [ "$VERCEL_ENV" = "production" ]; then
  npm run db:migrate
  npm run db:seed -- --demo-orders
fi
npm run build
