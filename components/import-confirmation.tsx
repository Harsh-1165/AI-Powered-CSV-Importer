'use client'

import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { FileText, X, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function ImportConfirmation() {
  const { extractedFields, csvData, fileName } = useAppStore()
  const [isConfirming, setIsConfirming] = useState(false)
  const [isConfirmed, setIsConfirmed] = useState(false)

  if (extractedFields.length === 0 || !csvData) {
    return null
  }

  if (isConfirmed) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-background rounded-lg p-8 max-w-md text-center space-y-4 shadow-lg">
          <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto" />
          <h3 className="text-xl font-bold">Import Confirmed</h3>
          <p className="text-sm text-muted-foreground">
            {extractedFields.length} fields from {csvData.rows.length} rows are ready for import. The data will be processed and imported into your system.
          </p>
          <Button
            onClick={() => {
              setIsConfirmed(false)
              // Reset store for next import
            }}
            className="w-full bg-primary hover:bg-primary/90"
          >
            New Import
          </Button>
        </div>
      </div>
    )
  }

  // Calculate file size
  const fileSize = fileName
    ? `${(new Blob([JSON.stringify(csvData)]).size / 1024).toFixed(2)} KB`
    : 'Unknown'

  // Get preview rows (first 5)
  const previewRows = csvData.rows.slice(0, 5)

  const handleConfirm = async () => {
    setIsConfirming(true)
    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1200))
      setIsConfirmed(true)
    } catch (error) {
      console.error('Confirmation failed:', error)
    } finally {
      setIsConfirming(false)
    }
  }

  const handleCancel = () => {
    // Reset the import state
    useAppStore.getState().reset()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background">
          <h2 className="text-xl font-bold">Import Data via CSV</h2>
          <button
            onClick={handleCancel}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* File Info */}
          <div className="bg-muted/50 rounded-lg p-4 flex items-start gap-3">
            <FileText className="h-6 w-6 text-primary mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">{fileName || 'data.csv'}</p>
              <p className="text-sm text-muted-foreground">{fileSize}</p>
            </div>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{extractedFields.length}</p>
              <p className="text-sm text-muted-foreground">Fields</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">{csvData.rows.length}</p>
              <p className="text-sm text-muted-foreground">Rows</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary">
                {(
                  (extractedFields.reduce((sum, f) => sum + f.confidence, 0) /
                    extractedFields.length) *
                  100
                ).toFixed(0)}
                %
              </p>
              <p className="text-sm text-muted-foreground">Confidence</p>
            </div>
          </div>

          {/* Data Preview */}
          <div className="space-y-3">
            <h3 className="font-semibold">Data Preview</h3>
            <div className="border border-border rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    {extractedFields.map((field) => (
                      <th
                        key={field.id}
                        className="px-4 py-2 text-left font-semibold text-xs uppercase text-muted-foreground"
                      >
                        {field.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {previewRows.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      className={cn(
                        'border-b border-border',
                        rowIdx % 2 === 0 ? 'bg-background' : 'bg-muted/30'
                      )}
                    >
                      {extractedFields.map((field) => (
                        <td key={`${rowIdx}-${field.id}`} className="px-4 py-3 text-foreground">
                          <span className="line-clamp-1">
                            {(row as Record<string, string>)[field.name] || '-'}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {csvData.rows.length > 5 && (
              <p className="text-xs text-muted-foreground text-center">
                Showing 5 of {csvData.rows.length} rows
              </p>
            )}
          </div>

          {/* Description */}
          <p className="text-sm text-muted-foreground bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 rounded p-3">
            Review the data above. Only after clicking "Upload File" will the backend API be called to finalize the import.
          </p>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t border-border sticky bottom-0 bg-background">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={isConfirming}
            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
          >
            {isConfirming ? 'Uploading...' : 'Upload File'}
          </Button>
        </div>
      </div>
    </div>
  )
}
