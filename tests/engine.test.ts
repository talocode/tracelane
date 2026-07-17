import { describe, it, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { createRun, startSpan, endSpan, completeRun, _resetStore } from '../src/engine.js'

describe('tracelane', () => {
  beforeEach(() => _resetStore())

  it('records a run with spans', () => {
    const run = createRun({ name: 'demo' })
    const span = startSpan(run.id, { name: 'llm.chat', kind: 'llm' })
    endSpan(run.id, span.id, { status: 'ok', tokensIn: 10, tokensOut: 20, costCredits: 3 })
    const done = completeRun(run.id)
    assert.equal(done.status, 'ok')
    assert.equal(done.totals.spans, 1)
    assert.equal(done.totals.tokensOut, 20)
  })
})
