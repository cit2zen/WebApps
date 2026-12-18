# live.cityzen.kr — 배포(live) 게이트웨이: 허브 + 고정한 커밋의 정적 앱. 테스트(games)와 별개 이미지.
# 앱과 게임은 LIVE_PINS로 관리하고, 3D 모델은 공개 배포본의 SHA-256을 고정한다.
FROM alpine:3.20 AS pins
RUN apk add --no-cache curl jq tar
ARG LIVE_PINS=""
COPY fetch_pins.sh /fetch_pins.sh
RUN LIVE_PINS="$LIVE_PINS" OUT=/out sh /fetch_pins.sh

COPY models/ /out/models/
COPY models.sha256 /models.sha256
RUN cd /out/models && sha256sum -c /models.sha256

FROM nginx:alpine
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html design-tokens.css typography.css polaroid.css pol-ui.css /usr/share/nginx/html/
COPY --from=pins /out/ /usr/share/nginx/html/
ENV PORT=80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/healthz >/dev/null || exit 1
