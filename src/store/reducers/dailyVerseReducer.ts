import { DailyVerse } from '@/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface DailyVerseState extends Partial<DailyVerse> {
  data?: DailyVerse | null
  isVisible: boolean
  isLoading: boolean
  isReading: boolean
  isCompleted?: boolean
}

const initialState: DailyVerseState = {
  data: null,
  isVisible: false,
  isLoading: false,
  isCompleted: false,
  isReading: false,
  verse: '',
  reference: '',
  blessing: '',
  theme: '',
}

export const dailyVerseSlice = createSlice({
  name: 'dailyVerse',
  initialState,
  reducers: {
    populateDailyVerse: (state, action: PayloadAction<DailyVerse>) => {
      return {
        ...state,
        ...action.payload,
        data: action.payload,
      }
    },
    handleClose: (state) => {
      state.isVisible = false
      state.isReading = false
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    },
    handleComplete: (state) => {
      state.isVisible = false
      state.isCompleted = true
      state.isReading = false
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    },
    handleLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload
    },
    handleVisibility: (state, action: PayloadAction<boolean>) => {
      state.isVisible = action.payload
    },
    completeDailyVerse: (state) => {
      state.isVisible = false
      state.isCompleted = true
    },
    handleReading: (state, action: PayloadAction<boolean>) => {
      state.isReading = action.payload
    },
  },
})

export const {
  populateDailyVerse,
  handleClose,
  handleComplete,
  handleLoading,
  handleVisibility,
  completeDailyVerse,
  handleReading
} = dailyVerseSlice.actions

export const readAloud = (textToRead?: string) => (dispatch: any, getState: any) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return

  window.speechSynthesis.cancel()

  const state = getState()
  const currentVerse = state.dailyVerse?.data || state.dailyVerse
  const text = textToRead || `${currentVerse?.verse || ''}. ${currentVerse?.reference || ''}`

  if (!text.trim()) return

  const utterance = new SpeechSynthesisUtterance(text)

  utterance.onstart = () => {
    dispatch(handleReading(true))
  }

  utterance.onend = () => {
    dispatch(handleReading(false))
  }

  utterance.onerror = () => {
    dispatch(handleReading(false))
  }

  window.speechSynthesis.speak(utterance)
}

export const DailyVerseReducer = dailyVerseSlice.reducer
export default dailyVerseSlice.reducer