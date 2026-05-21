'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  void value
  void children
  return null
}
SelectItem.displayName = 'SelectItem'

type Item = { value: string; label: React.ReactNode }

function walkForItems(node: React.ReactNode): Item[] {
  const out: Item[] = []
  React.Children.forEach(node, (child) => {
    if (!React.isValidElement(child)) return
    if (child.type === SelectItem) {
      const p = child.props as { value: string; children?: React.ReactNode }
      out.push({ value: p.value, label: p.children })
      return
    }
    const inner = (child.props as { children?: React.ReactNode })?.children
    if (inner) out.push(...walkForItems(inner))
  })
  return out
}

function Select({
  value,
  onValueChange,
  children,
  className,
}: {
  value: string
  onValueChange: (value: string) => void
  children: React.ReactNode
  className?: string
}) {
  const items = React.useMemo(() => walkForItems(children), [children])
  return (
    <div className={cn('relative w-full', className)}>
      <select
        className="flex h-10 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 py-2 pr-8 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-600 dark:bg-slate-900"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
      >
        {items.map((i) => (
          <option key={i.value} value={i.value}>
            {typeof i.label === 'string' || typeof i.label === 'number' ? i.label : i.value}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-500" aria-hidden>
        ▼
      </span>
    </div>
  )
}

function SelectTrigger({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('hidden', className)} aria-hidden>
      {children}
    </div>
  )
}
SelectTrigger.displayName = 'SelectTrigger'

function SelectValue(_props?: { placeholder?: string; className?: string }) {
  return null
}
SelectValue.displayName = 'SelectValue'

function SelectContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

export { Select, SelectTrigger, SelectValue, SelectContent }
