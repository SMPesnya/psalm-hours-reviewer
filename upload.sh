#!/bin/sh
set -eu

IMAGE_NAME="${IMAGE_NAME:-horologion-review}"
IMAGE_TAG="${IMAGE_TAG:-latest}"
CONTAINER_NAME="${CONTAINER_NAME:-horologion-review}"
HOST_ADDRESS="${HOST_ADDRESS:-127.0.0.1}"
HOST_PORT="${HOST_PORT:-8080}"

if docker container inspect "$CONTAINER_NAME" >/dev/null 2>&1; then
  printf 'Контейнер %s уже существует. Удалите его явно перед повторным запуском.\n' "$CONTAINER_NAME" >&2
  exit 1
fi

docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --read-only \
  --tmpfs /tmp:rw,noexec,nosuid,size=64m \
  --security-opt no-new-privileges:true \
  --cap-drop ALL \
  -p "${HOST_ADDRESS}:${HOST_PORT}:3000" \
  "${IMAGE_NAME}:${IMAGE_TAG}"

printf 'Сайт запущен: http://%s:%s\n' "$HOST_ADDRESS" "$HOST_PORT"
