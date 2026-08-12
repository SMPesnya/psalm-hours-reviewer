#!/bin/sh
set -eu

IMAGE_NAME="${IMAGE_NAME:-horologion-review}"
IMAGE_TAG="${IMAGE_TAG:-latest}"

docker build --pull --target runtime -t "${IMAGE_NAME}:${IMAGE_TAG}" .
printf 'Готов образ: %s:%s\n' "$IMAGE_NAME" "$IMAGE_TAG"
