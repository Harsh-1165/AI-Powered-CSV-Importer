export type FieldType = 'string' | 'number' | 'date' | 'email' | 'phone' | 'boolean' | 'url' | 'currency' | 'percentage' | 'zip_code' | 'unknown'

export interface ExtractedField {
  name: string
  type: FieldType
  confidence: number
  sampleValues: string[]
  description?: string
}

export interface CSVData {
  headers: string[]
  rows: Record<string, string>[]
  fileName: string
  fileSize: number
  rowCount: number
}

export interface ExtractionResult {
  success: boolean
  fields: ExtractedField[]
  rawData?: CSVData
  error?: string
  duration: number
}

export interface UIState {
  isLoading: boolean
  isExtracting: boolean
  error: string | null
  progress: number
  currentStep: 'idle' | 'uploading' | 'analyzing' | 'complete'
}
