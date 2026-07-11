import { describe, it, expect } from 'vitest'
import {
  isValidEmail,
  isValidPhone,
  isValidURL,
  isValidDate,
  isValidZipCode,
  isValidCurrency,
  isValidPercentage,
} from '@/lib/validators'

describe('Validators', () => {
  describe('isValidEmail', () => {
    it('should validate correct emails', () => {
      expect(isValidEmail('user@example.com')).toBe(true)
      expect(isValidEmail('test.user+tag@example.co.uk')).toBe(true)
    })

    it('should reject invalid emails', () => {
      expect(isValidEmail('notanemail')).toBe(false)
      expect(isValidEmail('user@')).toBe(false)
      expect(isValidEmail('@example.com')).toBe(false)
    })
  })

  describe('isValidPhone', () => {
    it('should validate phone numbers', () => {
      expect(isValidPhone('1234567890')).toBe(true)
      expect(isValidPhone('+1-234-567-8900')).toBe(true)
      expect(isValidPhone('(123) 456-7890')).toBe(true)
    })

    it('should reject short numbers', () => {
      expect(isValidPhone('123')).toBe(false)
    })
  })

  describe('isValidURL', () => {
    it('should validate URLs', () => {
      expect(isValidURL('https://example.com')).toBe(true)
      expect(isValidURL('http://www.example.com/path')).toBe(true)
    })

    it('should reject invalid URLs', () => {
      expect(isValidURL('not a url')).toBe(false)
      expect(isValidURL('example.com')).toBe(false)
    })
  })

  describe('isValidDate', () => {
    it('should validate date strings', () => {
      expect(isValidDate('2024-01-15')).toBe(true)
      expect(isValidDate('01/15/2024')).toBe(true)
      expect(isValidDate('January 15, 2024')).toBe(true)
    })

    it('should reject invalid dates', () => {
      expect(isValidDate('not a date')).toBe(false)
      expect(isValidDate('2024-13-40')).toBe(false)
    })
  })

  describe('isValidZipCode', () => {
    it('should validate US zip codes', () => {
      expect(isValidZipCode('12345')).toBe(true)
      expect(isValidZipCode('12345-6789')).toBe(true)
    })

    it('should reject invalid zips', () => {
      expect(isValidZipCode('123')).toBe(false)
      expect(isValidZipCode('ABCDE')).toBe(false)
    })
  })

  describe('isValidCurrency', () => {
    it('should validate currency amounts', () => {
      expect(isValidCurrency('$100.00')).toBe(true)
      expect(isValidCurrency('100.50')).toBe(true)
      expect(isValidCurrency('€1,234.56')).toBe(true)
    })

    it('should reject invalid amounts', () => {
      expect(isValidCurrency('abc')).toBe(false)
    })
  })

  describe('isValidPercentage', () => {
    it('should validate percentages', () => {
      expect(isValidPercentage('50%')).toBe(true)
      expect(isValidPercentage('75')).toBe(true)
      expect(isValidPercentage('0.5%')).toBe(true)
    })

    it('should reject invalid percentages', () => {
      expect(isValidPercentage('150%')).toBe(false)
      expect(isValidPercentage('-10%')).toBe(false)
      expect(isValidPercentage('abc')).toBe(false)
    })
  })
})
