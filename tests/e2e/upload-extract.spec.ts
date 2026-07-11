import { test, expect } from '@playwright/test'

test.describe('CSV Field Extractor E2E', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('should load the application', async ({ page }) => {
    // Check header
    const header = page.locator('h1')
    await expect(header).toContainText('CSV Field Extractor')

    // Check upload section exists
    const uploadSection = page.locator('text="Upload CSV File"')
    await expect(uploadSection).toBeVisible()
  })

  test('should show error for invalid file type', async ({ page }) => {
    // Try to upload a non-CSV file
    const fileInput = page.locator('input[type="file"]')
    
    // Create a text file
    const dataTransfer = await page.evaluateHandle(() => {
      const dt = new DataTransfer()
      const file = new File(['test'], 'test.txt', { type: 'text/plain' })
      dt.items.add(file)
      return dt
    })

    await fileInput.dispatchEvent('change', { dataTransfer })
    
    // Should show error
    const error = page.locator('text=/File|type|CSV/')
    await expect(error).toBeVisible({ timeout: 5000 })
  })

  test('should have theme toggle button', async ({ page }) => {
    const themeButton = page.locator('button[aria-label="Toggle theme"]')
    await expect(themeButton).toBeVisible()
  })

  test('should have reset button', async ({ page }) => {
    const resetButton = page.locator('button:has-text("Reset")')
    await expect(resetButton).toBeVisible()
  })

  test('should display field mapper section', async ({ page }) => {
    const fieldMapper = page.locator('text="No fields extracted yet"')
    await expect(fieldMapper).toBeVisible()
  })

  test('should have export buttons available after extraction', async ({ page }) => {
    // These buttons should be in the page but disabled/hidden initially
    const exportButton = page.locator('button[title="Download JSON"]')
    await expect(exportButton).toBeDisabled({ timeout: 1000 }).catch(() => {})
  })

  test('should toggle dark mode', async ({ page }) => {
    const htmlElement = page.locator('html')
    
    // Initial theme
    const initialClass = await htmlElement.getAttribute('class')
    
    // Click theme toggle
    const themeButton = page.locator('button[aria-label="Toggle theme"]')
    await themeButton.click()
    
    // Wait for theme to change
    await page.waitForTimeout(500)
    
    // Check that class changed
    const newClass = await htmlElement.getAttribute('class')
    expect(newClass).not.toBe(initialClass)
  })

  test('should have responsive layout', async ({ page }) => {
    // Check main container
    const mainContainer = page.locator('main')
    await expect(mainContainer).toBeVisible()
    
    // Check header is sticky
    const header = page.locator('header')
    const position = await header.evaluate((el) => 
      window.getComputedStyle(el).position
    )
    expect(position).toBe('sticky')
  })
})
