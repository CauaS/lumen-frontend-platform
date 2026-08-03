import { Question } from '@/types'
import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export const questionsSlice = createSlice({
  name: 'questions',
  initialState: [] as Question[],
  reducers: {
    populateQuestions: (_state, action: PayloadAction<Question[]>) => {
      return action.payload
    },
  },
})

export const { populateQuestions } = questionsSlice.actions
export default questionsSlice.reducer
