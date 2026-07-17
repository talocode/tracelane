/**
 * TraceLane — agent run / span tracing (in-memory store, exportable).
 */

export const TRACELANE_VERSION = '0.1.0'

export type SpanKind = 'llm' | 'tool' | 'retrieval' | 'handoff' | 'custom' | 'agent'

export interface Span {
  id: string
  name: string
  kind: SpanKind
  startedAt: string
  endedAt?: string
  durationMs?: number
  status: 'ok' | 'error' | 'running'
  error?: string
  input?: unknown
  output?: unknown
  meta?: Record<string, unknown>
  parentId?: string
  tokensIn?: number
  tokensOut?: number
  costCredits?: number
}

export interface AgentRun {
  id: string
  name?: string
  startedAt: string
  endedAt?: string
  status: 'running' | 'ok' | 'error'
  error?: string
  spans: Span[]
  tags?: Record<string, string>
  meta?: Record<string, unknown>
  totals: {
    spans: number
    errors: number
    tokensIn: number
    tokensOut: number
    costCredits: number
    durationMs?: number
  }
}

const runs = new Map<string, AgentRun>()

function id(prefix: string) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`
}

function recompute(run: AgentRun) {
  let tokensIn = 0
  let tokensOut = 0
  let costCredits = 0
  let errors = 0
  for (const s of run.spans) {
    tokensIn += s.tokensIn || 0
    tokensOut += s.tokensOut || 0
    costCredits += s.costCredits || 0
    if (s.status === 'error') errors++
  }
  run.totals = {
    spans: run.spans.length,
    errors,
    tokensIn,
    tokensOut,
    costCredits,
    durationMs: run.endedAt
      ? new Date(run.endedAt).getTime() - new Date(run.startedAt).getTime()
      : undefined,
  }
}

export function createRun(input?: { name?: string; tags?: Record<string, string>; meta?: Record<string, unknown> }): AgentRun {
  const run: AgentRun = {
    id: id('run'),
    name: input?.name,
    startedAt: new Date().toISOString(),
    status: 'running',
    spans: [],
    tags: input?.tags,
    meta: input?.meta,
    totals: { spans: 0, errors: 0, tokensIn: 0, tokensOut: 0, costCredits: 0 },
  }
  runs.set(run.id, run)
  return structuredClone(run)
}

export function startSpan(
  runId: string,
  input: {
    name: string
    kind?: SpanKind
    parentId?: string
    input?: unknown
    meta?: Record<string, unknown>
  },
): Span {
  const run = runs.get(runId)
  if (!run) throw new Error(`run not found: ${runId}`)
  if (run.status !== 'running') throw new Error('run is not running')
  const span: Span = {
    id: id('span'),
    name: input.name,
    kind: input.kind || 'custom',
    startedAt: new Date().toISOString(),
    status: 'running',
    input: input.input,
    meta: input.meta,
    parentId: input.parentId,
  }
  run.spans.push(span)
  recompute(run)
  return structuredClone(span)
}

export function endSpan(
  runId: string,
  spanId: string,
  input?: {
    status?: 'ok' | 'error'
    error?: string
    output?: unknown
    tokensIn?: number
    tokensOut?: number
    costCredits?: number
    meta?: Record<string, unknown>
  },
): Span {
  const run = runs.get(runId)
  if (!run) throw new Error(`run not found: ${runId}`)
  const span = run.spans.find((s) => s.id === spanId)
  if (!span) throw new Error(`span not found: ${spanId}`)
  span.endedAt = new Date().toISOString()
  span.durationMs = new Date(span.endedAt).getTime() - new Date(span.startedAt).getTime()
  span.status = input?.status || (input?.error ? 'error' : 'ok')
  if (input?.error) span.error = input.error
  if (input?.output !== undefined) span.output = input.output
  if (input?.tokensIn != null) span.tokensIn = input.tokensIn
  if (input?.tokensOut != null) span.tokensOut = input.tokensOut
  if (input?.costCredits != null) span.costCredits = input.costCredits
  if (input?.meta) span.meta = { ...span.meta, ...input.meta }
  recompute(run)
  return structuredClone(span)
}

export function completeRun(
  runId: string,
  input?: { status?: 'ok' | 'error'; error?: string; meta?: Record<string, unknown> },
): AgentRun {
  const run = runs.get(runId)
  if (!run) throw new Error(`run not found: ${runId}`)
  for (const s of run.spans) {
    if (s.status === 'running') {
      s.status = 'error'
      s.error = s.error || 'span left running at run complete'
      s.endedAt = new Date().toISOString()
      s.durationMs = new Date(s.endedAt).getTime() - new Date(s.startedAt).getTime()
    }
  }
  run.endedAt = new Date().toISOString()
  run.status = input?.status || (run.spans.some((s) => s.status === 'error') ? 'error' : 'ok')
  if (input?.error) run.error = input.error
  if (input?.meta) run.meta = { ...run.meta, ...input.meta }
  recompute(run)
  return structuredClone(run)
}

export function getRun(runId: string): AgentRun {
  const run = runs.get(runId)
  if (!run) throw new Error(`run not found: ${runId}`)
  return structuredClone(run)
}

export function listRuns(limit = 50): AgentRun[] {
  return [...runs.values()]
    .sort((a, b) => (a.startedAt < b.startedAt ? 1 : -1))
    .slice(0, Math.min(100, Math.max(1, limit)))
    .map((r) => structuredClone(r))
}

export function exportRun(runId: string): { run: AgentRun; product: string; version: string } {
  return { product: 'tracelane', version: TRACELANE_VERSION, run: getRun(runId) }
}

/** Clear in-memory store (tests / local only). */
export function _resetStore() {
  runs.clear()
}

export function getTraceLanePricing() {
  return {
    product: 'tracelane',
    version: TRACELANE_VERSION,
    credits: {
      'tracelane.run.create': 1,
      'tracelane.span.start': 0,
      'tracelane.span.end': 0,
      'tracelane.run.complete': 1,
      'tracelane.run.get': 0,
      'tracelane.runs.list': 1,
      'tracelane.run.export': 2,
    },
    note: 'Agent observability traces. Spans free within a billed run window; storage is process-local in v0.1.',
  }
}

export function getTraceLaneCapabilities() {
  return {
    product: 'tracelane',
    version: TRACELANE_VERSION,
    endpoints: [
      'GET /v1/tracelane/health',
      'GET /v1/tracelane/pricing',
      'GET /v1/tracelane/capabilities',
      'POST /v1/tracelane/runs',
      'POST /v1/tracelane/runs/:id/spans',
      'POST /v1/tracelane/runs/:id/spans/:spanId/end',
      'POST /v1/tracelane/runs/:id/complete',
      'GET /v1/tracelane/runs/:id',
      'GET /v1/tracelane/runs',
      'GET /v1/tracelane/runs/:id/export',
    ],
    spanKinds: ['llm', 'tool', 'retrieval', 'handoff', 'custom', 'agent'],
    limitations: ['In-memory store in v0.1 (lost on process restart)', 'Not full OpenTelemetry wire protocol yet'],
  }
}
