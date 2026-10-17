import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Mock } from 'vitest'

vi.mock('@/lib/auth', () => ({ auth: vi.fn() }))

import { auth } from '@/lib/auth'
import { requireMarketingId } from '@/lib/auth-helpers'

type SessionValue = { user: { role: string; marketingId: number | null } } | null
const authMock = vi.mocked(auth) as unknown as Mock<() => Promise<SessionValue>>

describe('requireMarketingId', () => {
  beforeEach(() => {
    authMock.mockReset()
  })

  it('rejects when there is no session', async () => {
    authMock.mockResolvedValue(null)
    await expect(requireMarketingId()).rejects.toThrow(/Unauthorized/)
  })

  it('rejects when session role is not marketing', async () => {
    authMock.mockResolvedValue({ user: { role: 'admin', marketingId: null } })
    await expect(requireMarketingId()).rejects.toThrow(/Unauthorized/)
  })

  it('rejects when marketing role has no marketingId', async () => {
    authMock.mockResolvedValue({ user: { role: 'marketing', marketingId: null } })
    await expect(requireMarketingId()).rejects.toThrow(/Unauthorized/)
  })

  it('resolves the marketingId for a marketing session', async () => {
    authMock.mockResolvedValue({ user: { role: 'marketing', marketingId: 42 } })
    await expect(requireMarketingId()).resolves.toBe(42)
  })
})
