# live.cityzen.kr — 배포(live) 게이트웨이: 허브 + 고정한 커밋의 정적 앱. 테스트(games)와 별개 이미지.
# LIVE_PINS(빌드 인자, Coolify 환경 변수)에 적힌 커밋의 앱만 들어간다 — test.cityzen.kr 화면에서 바꾼다.
FROM alpine:3.20 AS pins
RUN apk add --no-cache curl jq tar
ARG LIVE_PINS=""
COPY fetch_pins.sh /fetch_pins.sh
RUN LIVE_PINS="$LIVE_PINS" OUT=/out sh /fetch_pins.sh

FROM nginx:alpine
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY index.html design-tokens.css typography.css polaroid.css pol-ui.css /usr/share/nginx/html/
COPY --from=pins /out/ /usr/share/nginx/html/
ENV PORT=80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/healthz >/dev/null || exit 1
