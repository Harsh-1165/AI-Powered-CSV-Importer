'use server'

import { generateText } from 'ai'
import { openai } from '@ai-sdk/openai'
import { ExtractedField, CSVData, FieldType } from './types'

const CONFIDENCE_THRESHOLD = 0.3

interface FieldDetectionResult {
  name: string
  type: FieldType
  confidence: number
  sampleValues: string[]
  reasoning: string
}

export async function extractFieldsFromCSV(
  csvData: CSVData
): Promise<ExtractedField[]> {
  const { headers, rows } = csvData

  // Build context from sample data
  const sampleRows = rows.slice(0, Math.min(5, rows.length))
  const context = buildAnalysisContext(headers, sampleRows)

  const prompt = `You are a data analyst expert. Analyze the provided CSV data and identify the data type for each field.

Headers: ${headers.join(', ')}

Sample Data Context:
${context}

For each header, determine:
1. The most likely data type (string, number, date, email, phone, boolean, url, currency, percentage, zip_code, or unknown)
2. Your confidence level (0-1) in this classification
3. Brief reasoning for the classification

Respond with a JSON array where each element has: { "name": "header_name", "type": "detected_type", "confidence": 0.0-1.0, "reasoning": "brief explanation" }

Important:
- Analyze actual values to make type decisions
- Be conservative with confidence scores
- If uncertain, classify as "string" with lower confidence
- For composite types (like currency or phone), check validation patterns
- Return ONLY valid JSON array, no other text`

  try {
    const response = await generateText({
      model: openai('gpt-4o'),
      prompt,
      temperature: 0.3,
      maxTokens: 2000,
    })

    const analysisText = response.text.trim()
    const jsonMatch = analysisText.match(/\[[\s\S]*\]/)

    if (!jsonMatch) {
      throw new Error('Failed to parse AI response as JSON array')
    }

    const results: FieldDetectionResult[] = JSON.parse(jsonMatch[0])

    // Post-process and validate results
    const extractedFields = results
      .filter((r) => r.confidence >= CONFIDENCE_THRESHOLD)
      .map((result) => {
        const sampleValues = getSampleValuesForField(
          result.name,
          rows,
          result.type
        )

        return {
          name: result.name,
          type: result.type,
          confidence: Math.min(1, Math.max(0, result.confidence)),
          sampleValues: sampleValues.slice(0, 3),
          description: `Detected as ${result.type} with ${(result.confidence * 100).toFixed(0)}% confidence`,
        }
      })

    return extractedFields.length > 0 ? extractedFields : createDefaultFields(headers)
  } catch (error) {
    // Fallback to simple type detection
    return createDefaultFields(headers)
  }
}

function buildAnalysisContext(
  headers: string[],
  sampleRows: Record<string, string>[]
): string {
  return sampleRows
    .map((row, idx) => {
      const values = headers.map((h) => `${h}: ${row[h] || ''}`).join(', ')
      return `Row ${idx + 1}: ${values}`
    })
    .join('\n')
}

function getSampleValuesForField(
  fieldName: string,
  rows: Record<string, string>[],
  fieldType: FieldType
): string[] {
  const values = rows
    .map((r) => r[fieldName])
    .filter((v): v is string => Boolean(v) && v.trim().length > 0)
    .slice(0, 5)

  return values
}

function createDefaultFields(headers: string[]): ExtractedField[] {
  return headers.map((header) => ({
    name: header,
    type: 'string',
    confidence: 0.5,
    sampleValues: [],
    description: 'Field type not detected. Defaulted to string.',
  }))
}


