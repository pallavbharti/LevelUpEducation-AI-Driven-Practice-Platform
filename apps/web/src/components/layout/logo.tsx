import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn('font-semibold tracking-tight', className)}>
      LevelUp<span className="text-primary">Education</span>
    </div>
  )
}


