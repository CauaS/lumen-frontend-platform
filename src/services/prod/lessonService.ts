import type { LessonContent } from '@/types'

export const lessonService = {
  async fetchLessonContent(_pathTitle: string, _subjects: string[] = []): Promise<LessonContent> {
    throw new Error('lessonService.fetchLessonContent: no prod backend is specified yet')
  },
}
