import { useState } from 'react'
import Markdown from 'react-markdown'
import { api, type Requirement, type Similar } from '@/lib/api'
import type { Run } from '@/lib/use-task'
import { Button } from './ui/button'
import { Card } from './ui/card'

type Props = { run: Run; busy: boolean; requirements: Requirement[] }

export function Report({ run, busy, requirements }: Props) {
  const [reqId, setReqId] = useState('')
  const [report, setReport] = useState('')
  const [similar, setSimilar] = useState<Similar[] | null>(null)

  const select = (id: string) => {
    setReqId(id)
    setReport('')
    setSimilar(null)
  }

  return (
    <Card title="Requirement report" description="A draft for a qualified reviewer to check.">
      <select
        aria-label="Requirement"
        value={reqId}
        onChange={(event) => select(event.target.value)}
        className="h-10 w-full rounded-md border border-input bg-background px-2 text-sm"
      >
        <option value="">Choose a requirement</option>
        {requirements.map(({ id, text }) => (
          <option key={id} value={id}>
            {id} - {text}
          </option>
        ))}
      </select>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          disabled={busy || !reqId}
          onClick={() => run('Writing', () => api.report(reqId), (r) => setReport(r.report))}
        >
          Write report
        </Button>
        <Button
          variant="outline"
          disabled={busy || !reqId}
          onClick={() => run('Comparing', () => api.similar(reqId), (r) => setSimilar(r.similar))}
        >
          Find similar wording
        </Button>
      </div>
      {similar && (
        <ul className="mt-4 space-y-2 text-sm">
          {similar.length === 0 && <li>Nothing similar.</li>}
          {similar.map(({ id, text, similarity }) => (
            <li key={id} className="rounded-md bg-muted p-2">
              <span className="font-medium">{id}</span> {text} ({Math.round(similarity * 100)}%)
            </li>
          ))}
        </ul>
      )}
      {report && (
        <article className="markdown mt-4 rounded-md bg-muted p-4 text-sm">
          <Markdown>{report}</Markdown>
        </article>
      )}
    </Card>
  )
}
