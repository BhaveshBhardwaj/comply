import type { Dashboard } from '@/lib/api'
import { Card } from './ui/card'

function List({ title, empty, rows }: { title: string; empty: string; rows: [string, string][] }) {
  return (
    <Card title={`${title} (${rows.length})`}>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto text-sm">
          {rows.map(([id, text]) => (
            <li key={`${id} ${text}`} className="rounded-md bg-muted p-2">
              <span className="font-medium">{id}</span> {text}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function Gaps({ data }: { data: Dashboard }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <List
        title="Unverified requirements"
        empty="Every requirement has a test."
        rows={data.unverifiedReqs.map((r) => [r.id, r.text])}
      />
      <List
        title="Unimplemented requirements"
        empty="Every requirement has a commit."
        rows={data.unimplementedReqs.map((r) => [r.id, r.text])}
      />
      <List
        title="Failed tests"
        empty="No failing tests."
        rows={data.failedTests.map((t) => [t.test_id, `for requirement ${t.req_id}`])}
      />
      <List
        title="All tests"
        empty="No tests."
        rows={data.tests.map((t) => [t.id, `${t.name} (${t.status})`])}
      />
    </div>
  )
}
