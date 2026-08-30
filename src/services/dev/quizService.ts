import type { Question, Difficulty, QuestionType } from '@/types'
import { generateQuestionsForSubject } from '@/src/mock/mockData'

export const quizService = {
  async fetchQuestions(
    subjectTitle: string,
    difficulty?: Difficulty,
    allowedTypes?: QuestionType[]
  ): Promise<Question[]> {
    return generateQuestionsForSubject(subjectTitle, difficulty, allowedTypes)
  },
}
