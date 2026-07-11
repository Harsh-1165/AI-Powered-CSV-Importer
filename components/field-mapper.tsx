'use client'

import { useState, useMemo } from 'react'
import { useAppStore } from '@/lib/store'
import { useVirtualizer } from '@tanstack/react-virtual'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FieldType } from '@/lib/types'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Trash2, Copy, Download, RotateCcw, RotateCw, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

const FIELD_TYPES: FieldType[] = [
  'string',
  'number',
  'date',
  'email',
  'phone',
  'boolean',
  'url',
  'currency',
  'percentage',
  'zip_code',
  'unknown',
]

export function FieldMapper() {
  const {
    extractedFields,
    updateField,
    deleteField,
    bulkUpdateFields,
    undo,
    redo,
  } = useAppStore()

  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'name' | 'confidence'>('name')

  const filteredFields = useMemo(() => {
    let filtered = extractedFields.filter((f) =>
      f.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (sortBy === 'confidence') {
      filtered.sort((a, b) => b.confidence - a.confidence)
    }

    return filtered
  }, [extractedFields, searchTerm, sortBy])

  const parentRef = useMemo(() => ({ current: null }), [])
  const virtualizer = useVirtualizer({
    count: filteredFields.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 10,
  })

  const virtualItems = virtualizer.getVirtualItems()

  function handleExport() {
    const schema = {
      version: '1.0',
      fields: extractedFields,
      exportedAt: new Date().toISOString(),
    }

    const json = JSON.stringify(schema, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `schema-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleCopyJSON() {
    const json = JSON.stringify(extractedFields, null, 2)
    navigator.clipboard.writeText(json).then(() => {
      alert('Schema copied to clipboard!')
    })
  }

  if (extractedFields.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center gap-3 py-12">
          <div className="text-muted-foreground">
            <p>No fields extracted yet.</p>
            <p className="text-sm">Upload a CSV file to get started.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Extracted Fields ({extractedFields.length})</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={undo}
                title="Undo"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={redo}
                title="Redo"
              >
                <RotateCw className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyJSON}
                title="Copy JSON"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExport}
                title="Download JSON"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search fields..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded border border-input bg-background text-sm"
              />
            </div>
            <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Sort by Name</SelectItem>
                <SelectItem value="confidence">Sort by Confidence</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div
            ref={parentRef}
            className="h-96 overflow-y-auto rounded border border-border"
          >
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {virtualItems.map((virtualItem) => {
                const index = virtualItem.index
                const field = filteredFields[index]
                const originalIndex = extractedFields.findIndex(
                  (f) => f.name === field.name
                )

                return (
                  <div
                    key={virtualItem.key}
                    data-index={virtualItem.index}
                    className="absolute w-full"
                    style={{
                      transform: `translateY(${virtualItem.start}px)`,
                    }}
                  >
                    <div className="flex items-center gap-3 border-b border-border px-4 py-3 hover:bg-muted/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          {field.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Confidence:{' '}
                          <span className="font-medium">
                            {(field.confidence * 100).toFixed(0)}%
                          </span>
                        </div>
                      </div>

                      <Select
                        value={field.type}
                        onValueChange={(type) =>
                          updateField(originalIndex, { type: type as FieldType })
                        }
                      >
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FIELD_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteField(originalIndex)}
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
