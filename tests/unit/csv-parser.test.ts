import { describe, it, expect } from 'vitest'
import { parseCSVFile, sanitizeHeaderName } from '@/lib/csv-parser'

describe('CSV Parser', () => {
  describe('sanitizeHeaderName', () => {
    it('should convert to lowercase', () => {
      expect(sanitizeHeaderName('FirstName')).toBe('firstname')
    })

    it('should replace special characters with underscores', () => {
      expect(sanitizeHeaderName('First Name')).toBe('first_name')
    })

    it('should remove leading/trailing underscores', () => {
      expect(sanitizeHeaderName('_first_name_')).toBe('first_name')
    })

    it('should handle multiple consecutive special chars', () => {
      expect(sanitizeHeaderName('First@@Name!!')).toBe('first_name')
    })

    it('should preserve alphanumeric and underscores', () => {
      expect(sanitizeHeaderName('user_id_123')).toBe('user_id_123')
    })
  })

  describe('parseCSVFile', () => {
    it('should reject non-CSV files', async () => {
      const file = new File(['test'], 'test.txt', { type: 'text/plain' })
      await expect(parseCSVFile(file)).rejects.toThrow('Invalid file type')
    })

    it('should reject empty files', async () => {
      const file = new File([''], 'test.csv', { type: 'text/csv' })
      await expect(parseCSVFile(file)).rejects.toThrow('empty')
    })

    it('should parse valid CSV data', async () => {
      const csvContent = 'name,age,email\nJohn,30,john@example.com\nJane,25,jane@example.com'
      const file = new File([csvContent], 'test.csv', { type: 'text/csv' })
      const result = await parseCSVFile(file)

      expect(result.headers).toEqual(['name', 'age', 'email'])
      expect(result.rows).toHaveLength(2)
      expect(result.fileName).toBe('test.csv')
      expect(result.fileSize).toBe(csvContent.length)
      expect(result.rowCount).toBe(2)
    })
  })
})
