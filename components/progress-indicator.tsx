'use client'

import { useAppStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const STEPS = [
  { id: 'uploading', label: 'Upload' },
  { id: 'analyzing', label: 'Analyzing' },
  { id: 'complete', label: 'Complete' },
] as const

export function ProgressIndicator() {
  const { uiState } = useAppStore()

  if (uiState.currentStep === 'idle') {
    return null
  }

  const currentStepIndex = STEPS.findIndex(
    (s) => s.id === uiState.currentStep
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        {STEPS.map((step, index) => (
          <div key={step.id} className="flex flex-1 items-center gap-2">
            <div
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-medium transition-all',
                index <= currentStepIndex
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-muted-foreground/25 text-muted-foreground'
              )}
            >
              {index < currentStepIndex ? '✓' : index + 1}
            </div>
            <span className="text-sm font-medium hidden sm:inline">
              {step.label}
            </span>

            {index < STEPS.length - 1 && (
              <div
                className={cn(
                  'h-1 flex-1 rounded-full transition-all',
                  index < currentStepIndex
                    ? 'bg-primary'
                    : 'bg-muted-foreground/25'
                )}
              />
            )}
          </div>
        ))}
      </div>

      {uiState.progress > 0 && uiState.progress < 100 && (
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span>Processing</span>
            <span className="font-medium">
              {Math.round(uiState.progress)}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${uiState.progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
