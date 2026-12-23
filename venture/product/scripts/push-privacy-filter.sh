#!/bin/zsh
# Builds the privacy filter's image for Cloudflare (Intel) and puts it in Cloudflare's own registry. cloudflare.config.ts names
# the image by the digest this prints, so a deploy never runs an image nobody chose. Ask the founder before a push.
#   colima start && zsh scripts/push-privacy-filter.sh 2026-12-22
# Not left to `cf deploy`, because that needs Docker's buildx add-on, which this Mac does not have. The base image is named by
# its Intel digest for the same reason. On this Mac the build takes over ten minutes: it runs Intel code on another processor.
setopt PIPE_FAIL
cd "$(dirname "$0")/.." || exit 1
TAG="ledger-desk-privacy-filter:${1:?Give a tag, such as 2026-12-22}"
BASE="node:24-slim@sha256:1e2a191da7ef812346099744c3eabe9206ad21fdde53e9c2f5d2eaa76aeb60e0"
FILE=$(mktemp)
sed "s#^FROM node:24-slim#FROM $BASE#" privacy-filter/Dockerfile > "$FILE"
DOCKER_BUILDKIT=0 docker build -f "$FILE" -t "$TAG" privacy-filter || { rm -f "$FILE"; exit 1; }
rm -f "$FILE"
[[ "$(docker image inspect "$TAG" --format '{{.Architecture}}')" == amd64 ]] || { echo "Not an Intel image. Nothing was pushed."; exit 1; }
npx cf containers push --tag "$TAG"

# Assumed by Claude:
# - The legacy Docker builder goes on working; Docker says it will be removed one day, and then buildx is needed.
