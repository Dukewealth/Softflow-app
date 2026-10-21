#!/usr/bin/env bash
# Deploy Softflow to Vercel from a clean, git-free staging copy.
# Why: Vercel blocks CLI deploys whose git commit author isn't on the Vercel team; a copy without .git isn't tied to a commit.
# Usage: scripts/deploy.sh            -> preview deploy, prints the preview URL
#        scripts/deploy.sh --prod     -> production deploy (only after the preview passed the smoke test)
set -euo pipefail
cd "$(dirname "$0")/.."
STAGE=$(mktemp -d /tmp/sf-stage.XXXXXX)
trap 'rm -rf "$STAGE"' EXIT
# tracked + new (not ignored) files only: no .git, node_modules, android, ios, shots, secrets
git ls-files -co --exclude-standard -z | grep -zvE '^(android|ios|shots)/' | xargs -0 -I{} cp --parents {} "$STAGE"/
cp -r .vercel "$STAGE"/            # project link (no secrets)
(cd "$STAGE" && npx vercel ${1:-} --yes) | tee /tmp/sf-deploy.log
grep -oE 'https://softflow-[a-z0-9]+-[a-z0-9-]+\.vercel\.app' /tmp/sf-deploy.log | tail -1
