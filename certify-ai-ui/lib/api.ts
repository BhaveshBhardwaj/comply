export type Requirement = { id: string; text: string }
export type Test = { id: string; name: string; status: 'PASS' | 'FAIL' | 'PENDING' }
export type Similar = Requirement & { similarity: number }
export type Suggestion = {
  req_id: string
  req_text: string
  test_id: string
  test_name: string
  status: string
  reason: string
}
export type Dashboard = {
  tests: Test[]
  requirements: Requirement[]
  unverifiedReqs: Requirement[]
  unimplementedReqs: Requirement[]
  failedTests: { test_id: string; req_id: string }[]
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`/api/${path}`, init)
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error ?? `Request failed (${response.status})`)
  return data as T
}

const post = <T>(path: string, body?: unknown) =>
  call<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })

export const api = {
  dashboard: () => call<Dashboard>('dashboard-data'),
  loadDemo: () => post('load-golden-set'),
  loadProject: (form: FormData) => call('process-custom', { method: 'POST', body: form }),
  ask: (question: string) => post<{ answer: string }>('query', { question }),
  report: (reqId: string) => post<{ report: string }>('generate-report', { reqId }),
  similar: (reqId: string) => post<{ similar: Similar[] }>('similar', { reqId }),
  simpleGaps: () => post<{ suggestions: Suggestion[] }>('find-simple-gaps'),
  minedGaps: () => post<{ suggestions: Suggestion[] }>('discover-mining-gaps'),
  approve: (suggestion: Suggestion) => post('approve-suggestion', { suggestion }),
}
