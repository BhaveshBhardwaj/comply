import type { FormEvent } from 'react'
import { api } from '@/lib/api'
import type { Run } from '@/lib/use-task'
import { Button } from './ui/button'
import { Card } from './ui/card'

const FILES = [
  { name: 'regulations', label: 'Regulations', accept: '.pdf,.docx,.txt' },
  { name: 'requirements', label: 'Requirements', accept: '.pdf,.docx,.txt' },
  { name: 'tests', label: 'Test cases', accept: '.pdf,.docx,.txt,.csv' },
  { name: 'risks', label: 'Risks', accept: '.pdf,.docx,.txt,.csv' },
]

type Props = { run: Run; busy: boolean; onLoaded: () => Promise<void> }

export function ProjectLoader({ run, busy, onLoaded }: Props) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    run('Reading documents and commit history', () => api.loadProject(form), onLoaded)
  }

  return (
    <Card title="Load a project" description="Loading a project replaces the one in the graph.">
      <Button disabled={busy} onClick={() => run('Loading the demo', api.loadDemo, onLoaded)}>
        Load the demo project
      </Button>
      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-medium">Use your own documents</summary>
        <form onSubmit={submit} className="mt-4 grid gap-4 md:grid-cols-2">
          {FILES.map(({ name, label, accept }) => (
            <label key={name} className="text-sm">
              {label}
              <input
                required
                type="file"
                name={name}
                accept={accept}
                className="mt-1 block w-full rounded-md border border-input p-2"
              />
            </label>
          ))}
          <label className="text-sm md:col-span-2">
            Git repository URL
            <input
              required
              type="url"
              name="repoUrl"
              placeholder="https://github.com/owner/repo"
              className="mt-1 block w-full rounded-md border border-input p-2"
            />
          </label>
          <p className="text-sm text-muted-foreground md:col-span-2">
            Free-form documents are sent to Groq for extraction.
          </p>
          <Button type="submit" disabled={busy} className="md:col-span-2">
            Build graph
          </Button>
        </form>
      </details>
    </Card>
  )
}
