import type { Question, Difficulty, QuestionType } from '@/types'

export const quizService = {
  async fetchQuestions(
    _subjectTitle: string,
    _difficulty?: Difficulty,
    _allowedTypes?: QuestionType[]
  ): Promise<Question[]> {
    throw new Error('quizService.fetchQuestions: no prod backend is specified yet')
  },
}
