import { useState } from 'react'
import { api } from '@/lib/api'
import type { Run } from '@/lib/use-task'
import { Button } from './ui/button'
import { Card } from './ui/card'

export function Ask({ run, busy }: { run: Run; busy: boolean }) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  return (
    <Card title="Ask about the project" description="Answers come only from the compliance graph.">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          run('Thinking', () => api.ask(question), (result) => setAnswer(result.answer))
        }}
      >
        <input
          aria-label="Question"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Which test verifies requirement 002?"
          className="h-10 flex-1 rounded-md border border-input px-3 text-sm"
        />
        <Button type="submit" disabled={busy || !question.trim()}>
          Ask
        </Button>
      </form>
      {answer && <p className="mt-4 whitespace-pre-wrap rounded-md bg-muted p-4 text-sm">{answer}</p>}
    </Card>
  )
}
