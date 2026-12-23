import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Props = { title: string; description?: string; className?: string; children: ReactNode }

export function Card({ title, description, className, children }: Props) {
  return (
    <section className={cn('rounded-lg border bg-card p-5 text-card-foreground', className)}>
      <h2 className="font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}
