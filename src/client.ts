export class TraceLaneError extends Error {
  code?: string
  status?: number
  constructor(message: string, options?: { code?: string; status?: number }) {
    super(message)
    this.name = 'TraceLaneError'
    this.code = options?.code
    this.status = options?.status
  }
}

export class TraceLaneClient {
  private apiKey: string | undefined
  private baseUrl: string

  constructor(options: { apiKey?: string; baseUrl?: string } = {}) {
    this.apiKey = options.apiKey || process.env.TALOCODE_API_KEY
    this.baseUrl = (
      options.baseUrl ||
      process.env.TALOCODE_BASE_URL ||
      'https://api.talocode.site'
    ).replace(/\/+$/, '')
  }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (this.apiKey) headers.Authorization = `Bearer ${this.apiKey}`
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string; code?: string }
      throw new TraceLaneError(
        typeof data.error === 'string' ? data.error : `Request failed (${response.status})`,
        { code: data.code, status: response.status },
      )
    }
    return (await response.json()) as T
  }

  health() {
    return this.request('GET', '/v1/tracelane/health')
  }
  pricing() {
    return this.request('GET', '/v1/tracelane/pricing')
  }
  capabilities() {
    return this.request('GET', '/v1/tracelane/capabilities')
  }
  createRun(input?: Record<string, unknown>) {
    return this.request('POST', '/v1/tracelane/runs', input || {})
  }
  startSpan(runId: string, input: Record<string, unknown>) {
    return this.request('POST', `/v1/tracelane/runs/${encodeURIComponent(runId)}/spans`, input)
  }
  endSpan(runId: string, spanId: string, input?: Record<string, unknown>) {
    return this.request(
      'POST',
      `/v1/tracelane/runs/${encodeURIComponent(runId)}/spans/${encodeURIComponent(spanId)}/end`,
      input || {},
    )
  }
  completeRun(runId: string, input?: Record<string, unknown>) {
    return this.request('POST', `/v1/tracelane/runs/${encodeURIComponent(runId)}/complete`, input || {})
  }
  getRun(runId: string) {
    return this.request('GET', `/v1/tracelane/runs/${encodeURIComponent(runId)}`)
  }
  listRuns() {
    return this.request('GET', '/v1/tracelane/runs')
  }
  exportRun(runId: string) {
    return this.request('GET', `/v1/tracelane/runs/${encodeURIComponent(runId)}/export`)
  }
}

export function createTraceLaneClient(options?: { apiKey?: string; baseUrl?: string }) {
  return new TraceLaneClient(options)
}
