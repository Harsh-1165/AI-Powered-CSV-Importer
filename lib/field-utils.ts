import { FieldType } from './types'
import {
  isValidEmail,
  isValidPhone,
  isValidURL,
  isValidDate,
  isValidZipCode,
  isValidCurrency,
  isValidPercentage,
} from './validators'

// Client-side type detection utility
export const detectFieldTypeClient = (values: string[]): {
  type: FieldType
  confidence: number
} => {
  if (values.length === 0) return { type: 'unknown', confidence: 0 }

  let typeScores: Record<FieldType, number> = {
    string: 0,
    number: 0,
    date: 0,
    email: 0,
    phone: 0,
    boolean: 0,
    url: 0,
    currency: 0,
    percentage: 0,
    zip_code: 0,
    unknown: 0,
  }

  values.forEach((val) => {
    const trimmed = val.trim().toLowerCase()

    if (isValidEmail(val)) typeScores.email += 2
    if (isValidPhone(val)) typeScores.phone += 2
    if (isValidURL(val)) typeScores.url += 2
    if (isValidDate(val)) typeScores.date += 1
    if (isValidZipCode(val)) typeScores.zip_code += 2
    if (isValidCurrency(val)) typeScores.currency += 1
    if (isValidPercentage(val)) typeScores.percentage += 1

    if (trimmed === 'true' || trimmed === 'false')
      typeScores.boolean += 2
    if (!isNaN(Number(val))) typeScores.number += 1

    typeScores.string += 0.5 // Base score for any string
  })

  const scores = Object.entries(typeScores)
    .filter(([type]) => type !== 'unknown')
    .sort(([, a], [, b]) => b - a)

  if (scores.length === 0) return { type: 'string', confidence: 0.5 }

  const [detectedType, score] = scores[0] as [FieldType, number]
  const confidence = Math.min(1, score / (values.length * 2))

  return { type: detectedType, confidence }
}
