import { z } from 'zod'
import { FieldType } from './types'

export const extractedFieldSchema = z.object({
  name: z.string().min(1, 'Field name is required'),
  type: z.enum([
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
  ] as const),
  confidence: z.number().min(0).max(1),
  sampleValues: z.array(z.string()),
  description: z.string().optional(),
})

export const csvDataSchema = z.object({
  headers: z.array(z.string()),
  rows: z.array(z.record(z.string())),
  fileName: z.string(),
  fileSize: z.number(),
  rowCount: z.number(),
})

export const extractionResultSchema = z.object({
  success: z.boolean(),
  fields: z.array(extractedFieldSchema),
  rawData: csvDataSchema.optional(),
  error: z.string().optional(),
  duration: z.number(),
})

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[\d\s\-\(\)]{10,}$/.test(phone.replace(/\s/g, ''))
}

export function isValidURL(url: string): boolean {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export function isValidDate(dateStr: string): boolean {
  const timestamp = Date.parse(dateStr)
  return !isNaN(timestamp)
}

export function isValidZipCode(zip: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(zip.replace(/\s/g, ''))
}

export function isValidCurrency(value: string): boolean {
  return /^[$€£¥₹]?[\d,]+\.?\d{0,2}$/.test(value.trim())
}

export function isValidPercentage(value: string): boolean {
  const num = parseFloat(value.replace('%', '').trim())
  return !isNaN(num) && num >= 0 && num <= 100
}
