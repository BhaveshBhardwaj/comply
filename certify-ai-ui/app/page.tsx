'use client'

import { useCallback, useEffect, useState } from 'react'
import { Ask } from '@/components/ask'
import { Gaps } from '@/components/gaps'
import { ProjectLoader } from '@/components/project-loader'
import { Report } from '@/components/report'
import { Suggestions } from '@/components/suggestions'
import { Card } from '@/components/ui/card'
import { Tabs } from '@/components/ui/tabs'
import { api, type Dashboard } from '@/lib/api'
import { useTask } from '@/lib/use-task'

const LEGEND = [
  ['Requirement', '#FFC72C'],
  ['Regulation', '#DA291C'],
  ['Test', '#00B2A9'],
  ['Commit', '#005EB8'],
  ['Risk', '#F58220'],
]

function Graph() {
  return (
    <Card title="Knowledge graph" description="Opens an interactive drawing in a new tab.">
      <a
        href="/api/view-graph"
        target="_blank"
        rel="noreferrer"
        className="text-sm font-medium text-primary underline"
      >
        Open the graph
      </a>
      <ul className="mt-4 flex flex-wrap gap-4 text-sm">
        {LEGEND.map(([label, colour]) => (
          <li key={label} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colour }} />
            {label}
          </li>
        ))}
      </ul>
    </Card>
  )
}

export default function Home() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [version, setVersion] = useState(0)
  const { run, task, error } = useTask()
  const busy = task !== null

  const refresh = useCallback(async () => setData(await api.dashboard()), [])
  const onLoaded = useCallback(async () => {
    await refresh()
    setVersion((v) => v + 1) // clears answers and reports about the previous project
  }, [refresh])

  useEffect(() => {
    run('Loading', api.dashboard, setData)
  }, [run])

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <header>
        <h1 className="text-2xl font-bold">Certify AI</h1>
        <p className="text-sm text-muted-foreground">
          Trace regulations to requirements, code and tests, and see what is missing.
        </p>
      </header>
      <div aria-live="polite" className="min-h-6 text-sm text-muted-foreground">
        {task && `${task}...`}
      </div>
      {error && (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <ProjectLoader run={run} busy={busy} onLoaded={onLoaded} />
      {data && data.requirements.length > 0 && (
        <Tabs
          key={version}
          tabs={[
            { label: 'Gaps', content: <Gaps data={data} /> },
            { label: 'Ask', content: <Ask run={run} busy={busy} /> },
            {
              label: 'Reports',
              content: <Report run={run} busy={busy} requirements={data.requirements} />,
            },
            {
              label: 'Suggested tests',
              content: <Suggestions run={run} busy={busy} onApproved={refresh} />,
            },
            { label: 'Graph', content: <Graph /> },
          ]}
        />
      )}
    </main>
  )
}
