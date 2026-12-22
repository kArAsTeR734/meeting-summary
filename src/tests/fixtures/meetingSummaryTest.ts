import { test as base } from '@playwright/test'
import { createSimpleClawStub } from './createSimpleClawStub'

export const test = base.extend<{ simpleClaw: ReturnType<typeof createSimpleClawStub> }>({
  simpleClaw: async ({}, use) => {
    const stub = createSimpleClawStub()
    await stub.start()
    try {
      await use(stub)
    } finally {
      await stub.stop()
    }
  },
})

export { expect } from '@playwright/test'
