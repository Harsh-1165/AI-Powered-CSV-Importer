'use client'

import { Header } from '@/components/header'
import { CSVUploader } from '@/components/csv-uploader'
import { ProgressIndicator } from '@/components/progress-indicator'
import { FieldMapper } from '@/components/field-mapper'
import { ImportConfirmation } from '@/components/import-confirmation'

export default function Page() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 container max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-6">
          <CSVUploader />
          <ProgressIndicator />
          <FieldMapper />
          <ImportConfirmation />
        </div>
      </main>

      <footer className="border-t border-border bg-muted/30 py-6 mt-8">
        <div className="container max-w-4xl mx-auto px-4">
          <p className="text-center text-sm text-muted-foreground">
            Powered by OpenAI GPT-4o for intelligent field detection
          </p>
        </div>
      </footer>
    </div>
  )
}
