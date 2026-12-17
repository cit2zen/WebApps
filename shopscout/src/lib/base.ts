/** 하위 경로 배포(test.cityzen.kr/<앱>/)용 접두사. 비어 있으면 루트 동작. Traefik이 접두사를 떼므로 basePath는 쓰지 않는다. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '')

/** 루트 절대 경로(/x)에 접두사를 붙인다. 외부 URL(스킴 포함)과 // 시작은 그대로 둔다. */
export function withBase(path: string): string {
  if (!BASE_PATH || !path.startsWith('/') || path.startsWith('//')) return path
  return BASE_PATH + path
}

/** 내부 API 호출용 fetch 래퍼 */
export function api(path: string, init?: RequestInit): Promise<Response> {
  return fetch(withBase(path), init)
}
