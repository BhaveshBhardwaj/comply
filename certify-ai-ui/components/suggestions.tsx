import { useState } from 'react'
import { api, type Suggestion } from '@/lib/api'
import type { Run } from '@/lib/use-task'
import { Button } from './ui/button'
import { Card } from './ui/card'

type Props = { run: Run; busy: boolean; onApproved: () => Promise<void> }

export function Suggestions({ run, busy, onApproved }: Props) {
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null)
  const find = (request: typeof api.simpleGaps) =>
    run('Suggesting tests', request, (result) => setSuggestions(result.suggestions))

  const approve = (suggestion: Suggestion) =>
    run('Saving', () => api.approve(suggestion), async () => {
      setSuggestions((all) => all?.filter((s) => s.test_id !== suggestion.test_id) ?? null)
      await onApproved()
    })

  return (
    <Card
      title="Suggested tests"
      description="For requirements that have none. Nothing is saved until you approve it."
    >
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} onClick={() => find(api.simpleGaps)}>
          All unverified requirements
        </Button>
        <Button variant="outline" disabled={busy} onClick={() => find(api.minedGaps)}>
          Only those that break a mined pattern
        </Button>
      </div>
      {suggestions?.length === 0 && <p className="mt-4 text-sm">No gaps left to review.</p>}
      <ul className="mt-4 space-y-3">
        {suggestions?.map((s) => (
          <li key={s.test_id} className="flex items-start justify-between gap-4 rounded-md border p-4 text-sm">
            <div className="space-y-1">
              <p>
                <span className="font-medium">{s.req_id}</span> {s.req_text}
              </p>
              <p className="text-muted-foreground">{s.reason}</p>
              <p>
                Add test <span className="font-medium">{s.test_id}</span>: {s.test_name}
              </p>
            </div>
            <Button disabled={busy} onClick={() => approve(s)}>
              Approve
            </Button>
          </li>
        ))}
      </ul>
    </Card>
  )
}
