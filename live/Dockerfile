# live.cityzen.kr — 배포(live) 페이지 게이트웨이: 허브 + 배포용으로 고정한 정적 앱(fps). 테스트(games)와 별개 이미지.
FROM nginx:alpine
COPY default.conf.template /etc/nginx/templates/default.conf.template
COPY . /usr/share/nginx/html
RUN rm -f /usr/share/nginx/html/default.conf.template /usr/share/nginx/html/Dockerfile
ENV PORT=80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${PORT}/healthz >/dev/null || exit 1
