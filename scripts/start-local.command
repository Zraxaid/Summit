#!/bin/bash
cd /Users/Brendan/.aside/u/0/projects/summit-public-site || exit 1
export PATH=/Users/Brendan/.aside/u/0/tools/node22/node-v22.23.5-darwin-arm64/bin:$PATH
export NODE_OPTIONS='--require /Users/Brendan/.aside/u/0/tools/wasm-shims/preload.cjs'
export NEXT_TEST_WASM=1
export NEXT_TEST_WASM_DIR=/Users/Brendan/.aside/u/0/projects/summit-public-site/node_modules/next/wasm/@next/swc-wasm-nodejs
export SUPABASE_URL=http://127.0.0.1:9
export SUPABASE_SERVICE_ROLE_KEY=preview-not-a-real-key
export RESEND_API_KEY=''
export LEAD_NOTIFICATION_EMAIL=''
printf '\nSummit local development: http://localhost:3100\nLive site unchanged. Local lead persistence and email are disabled.\n\n'
exec node node_modules/next/dist/bin/next dev --webpack --hostname 127.0.0.1 --port 3100
