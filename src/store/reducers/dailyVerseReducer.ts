import { DailyVerse, ViewDailyVerseResponse } from '@/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface DailyVerseState extends Partial<DailyVerse> {
  data?: DailyVerse | null
  isVisible: boolean
  isLoading: boolean
  isReadingAloud: boolean
  isCompleted?: boolean
  verseId?: number | null
  viewResult?: ViewDailyVerseResponse | null
}

const initialState: DailyVerseState = {
  data: null,
  isVisible: false,
  isLoading: false,
  isCompleted: false,
  isReadingAloud: false,
  verse: '',
  reference: '',
  blessing: '',
  theme: '',
  verseId: null,
  viewResult: null,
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
        verseId: action.payload.id ?? null,
      }
    },
    handleClose: (state) => {
      state.isVisible = false
      state.isReadingAloud = false
      state.viewResult = null
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel()
      }
    },
    handleComplete: (state) => {
      state.isVisible = false
      state.isCompleted = true
      state.isReadingAloud = false
      state.viewResult = null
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
      state.viewResult = null
    },
    handleReadingAloud: (state, action: PayloadAction<boolean>) => {
      state.isReadingAloud = action.payload
    },
    setVerseViewResult: (state, action: PayloadAction<ViewDailyVerseResponse>) => {
      state.viewResult = action.payload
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
  handleReadingAloud,
  setVerseViewResult,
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
    dispatch(handleReadingAloud(true))
  }

  utterance.onend = () => {
    dispatch(handleReadingAloud(false))
  }

  utterance.onerror = () => {
    dispatch(handleReadingAloud(false))
  }

  window.speechSynthesis.speak(utterance)
}

export const DailyVerseReducer = dailyVerseSlice.reducer
export default dailyVerseSlice.reducer
