import { describe, it, expect, vi, afterEach } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('withBase', () => {
  it('접두사가 없으면 경로를 그대로 둔다', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '')
    const { withBase } = await import('@/lib/base')
    expect(withBase('/api/x')).toBe('/api/x')
  })
  it('접두사가 있으면 루트 절대 경로에만 붙인다', async () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/shopscout/')
    const { withBase } = await import('@/lib/base')
    expect(withBase('/api/x')).toBe('/shopscout/api/x')
    expect(withBase('/')).toBe('/shopscout/')
    expect(withBase('https://cityzen.kr')).toBe('https://cityzen.kr')
  })
})
