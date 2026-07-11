'use client'

import Image from 'next/image'
import { ThemeToggle } from './theme-toggle'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { RotateCcw } from 'lucide-react'

export function Header() {
  const { reset } = useAppStore()

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Image
            src="/csv-logo.png"
            alt="CSV Field Extractor"
            width={32}
            height={32}
            className="rounded"
          />
          <div>
            <h1 className="font-bold text-lg">CSV Field Extractor</h1>
            <p className="text-xs text-muted-foreground">
              AI-powered field detection
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={reset}
            className="gap-2"
            title="Reset all data"
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
