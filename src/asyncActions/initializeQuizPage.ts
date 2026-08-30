import { createAsyncThunk } from '@reduxjs/toolkit'
import { populateQuestions } from '../store/reducers/questionsReducer'
import { quizService } from '../services'
import type { Question, Difficulty, QuestionType } from '@/types'

export interface InitializeQuizPageArgs {
  subjectTitle: string
  difficulty: Difficulty
  allowedTypes: QuestionType[]
}

export const initializeQuizPage = createAsyncThunk(
  'questions/populateQuestions',
  async (args: InitializeQuizPageArgs, { dispatch }) => {
    const questionsData: Question[] = await quizService.fetchQuestions(
      args.subjectTitle,
      args.difficulty,
      args.allowedTypes
    )
    dispatch(populateQuestions(questionsData))
    return questionsData
  }
)
