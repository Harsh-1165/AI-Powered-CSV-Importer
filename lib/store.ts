import { create } from 'zustand'
import { CSVData, ExtractedField, UIState } from './types'

interface AppState {
  csvData: CSVData | null
  fileName: string | null
  extractedFields: ExtractedField[]
  uiState: UIState
  customizations: Record<string, Partial<ExtractedField>>

  // CSV actions
  setCSVData: (data: CSVData | null) => void
  setFileName: (name: string | null) => void
  setExtractedFields: (fields: ExtractedField[]) => void
  updateField: (index: number, updates: Partial<ExtractedField>) => void
  deleteField: (index: number) => void
  bulkUpdateFields: (updates: Record<number, Partial<ExtractedField>>) => void

  // UI actions
  setUIState: (state: Partial<UIState>) => void
  setLoading: (isLoading: boolean) => void
  setExtracting: (isExtracting: boolean) => void
  setProgress: (progress: number) => void
  setError: (error: string | null) => void
  setCurrentStep: (step: UIState['currentStep']) => void

  // Reset
  reset: () => void

  // Undo/Redo
  pushHistory: () => void
  undo: () => void
  redo: () => void
}

const initialUIState: UIState = {
  isLoading: false,
  isExtracting: false,
  error: null,
  progress: 0,
  currentStep: 'idle',
}

const MAX_HISTORY = 20

interface StoreState extends AppState {
  history: Array<{
    fields: ExtractedField[]
  }>
  historyIndex: number
}

export const useAppStore = create<StoreState>((set) => ({
  csvData: null,
  fileName: null,
  extractedFields: [],
  uiState: initialUIState,
  customizations: {},
  history: [],
  historyIndex: -1,

  setCSVData: (data) => set({ csvData: data }),

  setFileName: (name) => set({ fileName: name }),

  setExtractedFields: (fields) => {
    set((state) => ({
      extractedFields: fields,
      history: state.history.slice(0, state.historyIndex + 1),
      historyIndex: state.historyIndex + 1,
    }))
  },

  updateField: (index, updates) =>
    set((state) => {
      const newFields = [...state.extractedFields]
      newFields[index] = { ...newFields[index], ...updates }
      return {
        extractedFields: newFields,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { fields: newFields },
        ].slice(-MAX_HISTORY),
        historyIndex: Math.min(
          state.historyIndex + 1,
          state.history.length
        ),
      }
    }),

  deleteField: (index) =>
    set((state) => {
      const newFields = state.extractedFields.filter((_, i) => i !== index)
      return {
        extractedFields: newFields,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { fields: newFields },
        ].slice(-MAX_HISTORY),
        historyIndex: Math.min(
          state.historyIndex + 1,
          state.history.length
        ),
      }
    }),

  bulkUpdateFields: (updates) =>
    set((state) => {
      const newFields = state.extractedFields.map((field, idx) => ({
        ...field,
        ...(updates[idx] || {}),
      }))
      return {
        extractedFields: newFields,
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          { fields: newFields },
        ].slice(-MAX_HISTORY),
        historyIndex: Math.min(
          state.historyIndex + 1,
          state.history.length
        ),
      }
    }),

  setUIState: (state) =>
    set((prevState) => ({
      uiState: { ...prevState.uiState, ...state },
    })),

  setLoading: (isLoading) =>
    set((state) => ({
      uiState: { ...state.uiState, isLoading },
    })),

  setExtracting: (isExtracting) =>
    set((state) => ({
      uiState: { ...state.uiState, isExtracting },
    })),

  setProgress: (progress) =>
    set((state) => ({
      uiState: { ...state.uiState, progress },
    })),

  setError: (error) =>
    set((state) => ({
      uiState: { ...state.uiState, error },
    })),

  setCurrentStep: (step) =>
    set((state) => ({
      uiState: { ...state.uiState, currentStep: step },
    })),

  pushHistory: () =>
    set((state) => {
      const currentState = { fields: state.extractedFields }
      const lastState = state.history[state.historyIndex]
      if (JSON.stringify(lastState) === JSON.stringify(currentState)) {
        return state
      }
      return {
        history: [
          ...state.history.slice(0, state.historyIndex + 1),
          currentState,
        ].slice(-MAX_HISTORY),
        historyIndex: Math.min(
          state.historyIndex + 1,
          state.history.length
        ),
      }
    }),

  undo: () =>
    set((state) => {
      if (state.historyIndex <= 0) return state
      const newIndex = state.historyIndex - 1
      return {
        extractedFields: state.history[newIndex].fields,
        historyIndex: newIndex,
      }
    }),

  redo: () =>
    set((state) => {
      if (state.historyIndex >= state.history.length - 1) return state
      const newIndex = state.historyIndex + 1
      return {
        extractedFields: state.history[newIndex].fields,
        historyIndex: newIndex,
      }
    }),

  reset: () =>
    set({
      csvData: null,
      fileName: null,
      extractedFields: [],
      uiState: initialUIState,
      customizations: {},
      history: [],
      historyIndex: -1,
    }),
}))
