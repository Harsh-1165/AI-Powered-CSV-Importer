import Papa from 'papaparse'
import { CSVData } from './types'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const MAX_ROWS_TO_ANALYZE = 1000
const ALLOWED_MIME_TYPES = ['text/csv', 'application/vnd.ms-excel']

export async function parseCSVFile(file: File): Promise<CSVData> {
  // Validate file
  if (!file) {
    throw new Error('No file provided')
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error(
      `File size exceeds maximum limit of ${MAX_FILE_SIZE / 1024 / 1024}MB`
    )
  }

  const fileName = file.name
  const fileSize = file.size

  if (
    !ALLOWED_MIME_TYPES.includes(file.type) &&
    !fileName.endsWith('.csv')
  ) {
    throw new Error('Invalid file type. Please upload a CSV file.')
  }

  const text = await file.text()

  if (!text.trim()) {
    throw new Error('CSV file is empty')
  }

  return new Promise((resolve, reject) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: true,
      error: (error: any) => {
        reject(new Error(`CSV parsing error: ${error.message}`))
      },
      complete: (results: any) => {
        try {
          const { data, meta } = results

          if (!data || data.length === 0) {
            reject(new Error('CSV file has no data rows'))
            return
          }

          const headers = meta.fields || Object.keys(data[0])

          if (headers.length === 0) {
            reject(new Error('CSV file has no headers'))
            return
          }

          // Limit rows for analysis
          const rowsToAnalyze = data.slice(0, MAX_ROWS_TO_ANALYZE)

          const csvData: CSVData = {
            headers: headers.map((h: string) => h.trim()),
            rows: rowsToAnalyze,
            fileName,
            fileSize,
            rowCount: data.length,
          }

          resolve(csvData)
        } catch (error) {
          reject(
            new Error(
              `Error processing CSV: ${error instanceof Error ? error.message : 'Unknown error'}`
            )
          )
        }
      },
    })
  })
}

export function getCSVPreview(
  data: CSVData,
  rowsToShow: number = 5
): string {
  const headers = data.headers.join(',')
  const rows = data.rows
    .slice(0, rowsToShow)
    .map((row) =>
      data.headers.map((h) => {
        const val = row[h] || ''
        return typeof val === 'string' && val.includes(',')
          ? `"${val}"`
          : val
      })
    )

  return [headers, ...rows.map((r) => r.join(','))].join('\n')
}

export function sanitizeHeaderName(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '')
}
