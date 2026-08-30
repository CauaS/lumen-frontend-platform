import type { LessonContent } from '@/types'
import { generateLessonContent } from '@/src/mock/mockData'

export const lessonService = {
  async fetchLessonContent(pathTitle: string, subjects: string[] = []): Promise<LessonContent> {
    return generateLessonContent(pathTitle, subjects)
  },
}
