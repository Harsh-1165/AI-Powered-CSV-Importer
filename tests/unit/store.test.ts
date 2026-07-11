import { describe, it, expect, beforeEach } from 'vitest'
import { useAppStore } from '@/lib/store'
import { ExtractedField } from '@/lib/types'

describe('App Store (Zustand)', () => {
  beforeEach(() => {
    useAppStore.setState({
      csvData: null,
      extractedFields: [],
      uiState: {
        isLoading: false,
        isExtracting: false,
        error: null,
        progress: 0,
        currentStep: 'idle',
      },
      customizations: {},
      history: [],
      historyIndex: -1,
    })
  })

  it('should initialize with empty state', () => {
    const state = useAppStore.getState()
    expect(state.csvData).toBeNull()
    expect(state.extractedFields).toHaveLength(0)
  })

  it('should set extracted fields', () => {
    const fields: ExtractedField[] = [
      {
        name: 'email',
        type: 'email',
        confidence: 0.95,
        sampleValues: ['test@example.com'],
      },
    ]

    useAppStore.getState().setExtractedFields(fields)
    const state = useAppStore.getState()

    expect(state.extractedFields).toHaveLength(1)
    expect(state.extractedFields[0].name).toBe('email')
  })

  it('should update a field', () => {
    const fields: ExtractedField[] = [
      {
        name: 'age',
        type: 'string',
        confidence: 0.5,
        sampleValues: ['25', '30'],
      },
    ]

    useAppStore.getState().setExtractedFields(fields)
    useAppStore.getState().updateField(0, { type: 'number', confidence: 0.9 })

    const state = useAppStore.getState()
    expect(state.extractedFields[0].type).toBe('number')
    expect(state.extractedFields[0].confidence).toBe(0.9)
  })

  it('should delete a field', () => {
    const fields: ExtractedField[] = [
      { name: 'field1', type: 'string', confidence: 0.8, sampleValues: [] },
      { name: 'field2', type: 'number', confidence: 0.9, sampleValues: [] },
    ]

    useAppStore.getState().setExtractedFields(fields)
    useAppStore.getState().deleteField(0)

    const state = useAppStore.getState()
    expect(state.extractedFields).toHaveLength(1)
    expect(state.extractedFields[0].name).toBe('field2')
  })

  it('should set UI state', () => {
    useAppStore.getState().setLoading(true)
    expect(useAppStore.getState().uiState.isLoading).toBe(true)

    useAppStore.getState().setProgress(50)
    expect(useAppStore.getState().uiState.progress).toBe(50)

    useAppStore.getState().setCurrentStep('analyzing')
    expect(useAppStore.getState().uiState.currentStep).toBe('analyzing')
  })

  it('should reset store', () => {
    const fields: ExtractedField[] = [
      { name: 'test', type: 'string', confidence: 0.8, sampleValues: [] },
    ]

    useAppStore.getState().setExtractedFields(fields)
    useAppStore.getState().setLoading(true)

    useAppStore.getState().reset()

    const state = useAppStore.getState()
    expect(state.extractedFields).toHaveLength(0)
    expect(state.uiState.isLoading).toBe(false)
  })

  it('should handle undo/redo', () => {
    const field1: ExtractedField[] = [
      { name: 'field1', type: 'string', confidence: 0.8, sampleValues: [] },
    ]
    const field2: ExtractedField[] = [
      { name: 'field2', type: 'number', confidence: 0.9, sampleValues: [] },
    ]

    useAppStore.getState().setExtractedFields(field1)
    useAppStore.getState().setExtractedFields(field2)

    // Undo
    useAppStore.getState().undo()
    expect(useAppStore.getState().extractedFields[0].name).toBe('field1')

    // Redo
    useAppStore.getState().redo()
    expect(useAppStore.getState().extractedFields[0].name).toBe('field2')
  })
})
