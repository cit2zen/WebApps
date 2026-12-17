// next.config.ts
import type { NextConfig } from 'next'

// 하위 경로 배포: Traefik이 /<앱> 접두사를 떼므로 basePath 대신 assetPrefix만 쓴다(비면 루트 동작).
const prefix = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '')

const nextConfig: NextConfig = {
  output: 'standalone',
  ...(prefix ? { assetPrefix: prefix } : {}),
}

export default nextConfig
