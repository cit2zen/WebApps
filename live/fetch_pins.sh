#!/bin/sh
# live 이미지 빌드 중에 LIVE_PINS(JSON)대로 고정 커밋의 정적 앱을 내려받아 /out 에 놓는다. 값은 형식을 다시 검사한다.
set -eu
OUT=${OUT:-/out}
REPO=cit2zen/WebApps
mkdir -p "$OUT"
echo '[]' > "$OUT/apps.json"
[ -n "${LIVE_PINS:-}" ] || exit 0
echo "$LIVE_PINS" | jq -e 'type=="object"' >/dev/null
LIST='[]'
for name in $(echo "$LIVE_PINS" | jq -r 'keys[]'); do
  echo "$name" | grep -Eq '^[a-z0-9][a-z0-9-]{0,40}$' || { echo "bad name $name" >&2; exit 1; }
  kind=$(echo "$LIVE_PINS" | jq -r --arg n "$name" '.[$n].kind')
  sha=$(echo "$LIVE_PINS" | jq -r --arg n "$name" '.[$n].sha')
  echo "$sha" | grep -Eq '^[0-9a-f]{40}$' || { echo "bad sha for $name" >&2; exit 1; }
  title=$(echo "$LIVE_PINS" | jq -r --arg n "$name" '.[$n].title // $n')
  # 버전 번호(문자열 "1.10" 형식). 없으면 필드를 뺀다. 숫자로 오면 1.1이 되므로 문자열만 받는다.
  ver=$(echo "$LIVE_PINS" | jq -r --arg n "$name" '.[$n].ver | if type=="string" then . else "" end')
  if [ -n "$ver" ]; then echo "$ver" | grep -Eq '^[0-9]{1,4}\.[0-9]{1,4}$' || { echo "bad ver for $name" >&2; exit 1; }; fi
  if [ "$kind" = static ]; then
    dir=$(echo "$LIVE_PINS" | jq -r --arg n "$name" '.[$n].dir')
    echo "$dir" | grep -Eq '^[a-z0-9][a-z0-9-]{0,40}$' || { echo "bad dir for $name" >&2; exit 1; }
    t=$(mktemp -d)
    curl -fsSL --retry 3 -o "$t/a.tgz" "https://codeload.github.com/$REPO/tar.gz/$sha"
    root=$(tar -tzf "$t/a.tgz" | head -1 | cut -d/ -f1)
    tar -xzf "$t/a.tgz" -C "$t" "$root/$dir"
    rm -rf "${OUT:?}/$dir"
    mv "$t/$root/$dir" "$OUT/$dir"
    # 공용 스타일 파일은 같은 커밋의 것이 있으면 덮어쓴다(없으면 이미지에 든 기본본)
    for f in design-tokens.css typography.css polaroid.css pol-ui.css cityzen-ui.css cityzen-ui.js; do
      tar -xzf "$t/a.tgz" -C "$t" "$root/$f" 2>/dev/null && cp "$t/$root/$f" "$OUT/$f" || true
    done
    rm -rf "$t"
    LIST=$(echo "$LIST" | jq -c --arg n "$name" --arg s "$sha" --arg k "$kind" --arg t "$title" --arg p "/$dir/" --arg v "$ver" '. + [{name:$n,kind:$k,sha:$s,title:$t,path:$p} + (if $v=="" then {} else {ver:$v} end)]')
  else
    LIST=$(echo "$LIST" | jq -c --arg n "$name" --arg s "$sha" --arg k "$kind" --arg t "$title" --arg p "/$name/" --arg v "$ver" '. + [{name:$n,kind:$k,sha:$s,title:$t,path:$p} + (if $v=="" then {} else {ver:$v} end)]')
  fi
done
echo "$LIST" > "$OUT/apps.json"
echo "pinned: $(echo "$LIST" | jq -r '[.[]|.name+"@"+.sha[0:7]]|join(" ")')"
