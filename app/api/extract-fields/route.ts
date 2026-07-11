import { NextRequest, NextResponse } from 'next/server'
import { parseCSVFile } from '@/lib/csv-parser'
import { extractFieldsFromCSV } from '@/lib/ai-service'
import { ExtractionResult } from '@/lib/types'

export const runtime = 'nodejs'

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        {
          success: false,
          error: 'No file provided',
          fields: [],
          duration: Date.now() - startTime,
        } as ExtractionResult,
        { status: 400 }
      )
    }

    // Parse CSV
    const csvData = await parseCSVFile(file)

    // Extract fields using AI
    const extractedFields = await extractFieldsFromCSV(csvData)

    const result: ExtractionResult = {
      success: true,
      fields: extractedFields,
      rawData: {
        ...csvData,
        rows: csvData.rows.slice(0, 5), // Only return preview rows
      },
      duration: Date.now() - startTime,
    }

    return NextResponse.json(result)
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred'

    console.error('Extraction error:', errorMessage)

    const result: ExtractionResult = {
      success: false,
      error: errorMessage,
      fields: [],
      duration: Date.now() - startTime,
    }

    return NextResponse.json(result, { status: 500 })
  }
}
