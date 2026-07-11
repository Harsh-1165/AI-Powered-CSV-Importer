'use client'

import { useRef, useState } from 'react'
import { useAppStore } from '@/lib/store'
import { parseCSVFile } from '@/lib/csv-parser'
import { extractFieldsFromCSV } from '@/lib/ai-service'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, File, AlertCircle, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export function CSVUploader() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  const {
    csvData,
    setCSVData,
    setFileName,
    setExtractedFields,
    setExtracting,
    setProgress,
    setError,
    setCurrentStep,
    uiState,
  } = useAppStore()

  async function handleFile(file: File) {
    if (!file.type.includes('csv') && !file.name.endsWith('.csv')) {
      setError('Please upload a CSV file')
      return
    }

    setIsProcessing(true)
    setCurrentStep('uploading')
    setProgress(10)
    setError(null)

    try {
      setCurrentStep('analyzing')
      setProgress(30)

      const parsed = await parseCSVFile(file)
      setFileName(file.name)
      setCSVData(parsed)
      setProgress(50)

      // Extract fields
      setExtracting(true)
      const fields = await extractFieldsFromCSV(parsed)
      setExtractedFields(fields)
      setProgress(100)
      setCurrentStep('complete')

      setTimeout(() => {
        setProgress(0)
        setExtracting(false)
      }, 1000)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to process file'
      setError(message)
      setCurrentStep('idle')
      setProgress(0)
    } finally {
      setIsProcessing(false)
    }
  }

  function handleDragEnter(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(true)
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    e.stopPropagation()
    setIsDragActive(false)

    const files = e.dataTransfer.files
    if (files.length > 0) {
      handleFile(files[0])
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload CSV File</CardTitle>
        <CardDescription>
          {csvData ? `File: ${csvData.fileName}` : 'Drag and drop or click to select'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          className={cn(
            'relative rounded-lg border-2 border-dashed transition-colors',
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25',
            isProcessing && 'pointer-events-none opacity-60'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            onChange={(e) => {
              if (e.target.files?.[0]) {
                handleFile(e.target.files[0])
              }
            }}
            disabled={isProcessing}
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center gap-3 p-8">
            {isProcessing ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <div>
                  <p className="font-medium">Processing your file...</p>
                  <p className="text-sm text-muted-foreground">
                    {uiState.currentStep === 'uploading' && 'Uploading...'}
                    {uiState.currentStep === 'analyzing' && 'Analyzing with AI...'}
                    {uiState.currentStep === 'complete' && 'Complete!'}
                  </p>
                </div>
              </>
            ) : csvData ? (
              <>
                <File className="h-8 w-8 text-green-600" />
                <div className="text-center">
                  <p className="font-medium">{csvData.fileName}</p>
                  <p className="text-sm text-muted-foreground">
                    {csvData.rowCount} rows
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  Change File
                </Button>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground" />
                <div className="text-center">
                  <p className="font-medium">Drop your CSV file here</p>
                  <p className="text-sm text-muted-foreground">
                    or click to browse (Max 10MB)
                  </p>
                </div>
                <Button
                  onClick={() => inputRef.current?.click()}
                  disabled={isProcessing}
                >
                  Select File
                </Button>
              </>
            )}
          </div>
        </div>

        {uiState.error && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
            <div>{uiState.error}</div>
          </div>
        )}

        {uiState.progress > 0 && uiState.progress < 100 && (
          <div className="mt-4">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span>Progress</span>
              <span className="font-medium">{Math.round(uiState.progress)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${uiState.progress}%` }}
              />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
