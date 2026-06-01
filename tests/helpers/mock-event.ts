import type { H3Event } from 'h3'
import { vi } from 'vitest'

export function createMockEvent(options: {
  cookies?: Record<string, string>
  body?: unknown
  query?: Record<string, string>
} = {}): H3Event {
  const mockEvent = {
    context: {},
    node: { req: {} },
    headers: new Map(),
    path: '/',
    method: 'GET',
  } as unknown as H3Event

  const { getCookie, readBody, setResponseStatus } = vi.hoisted(() => {
    const h3 = require('h3')
    return {
      getCookie: h3.getCookie,
      readBody: h3.readBody,
      setResponseStatus: h3.setResponseStatus,
    }
  })

  return mockEvent
}
