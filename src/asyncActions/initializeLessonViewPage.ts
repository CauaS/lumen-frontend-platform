import { createAsyncThunk } from '@reduxjs/toolkit'
import { markPathRead } from '../store/reducers/playerReducer'
import { lessonService } from '../services'
import type { LessonContent, Path } from '@/types'

export const initializeLessonViewPage = createAsyncThunk(
  'player/initializeLessonViewPage',
  async (path: Path, { dispatch }): Promise<LessonContent> => {
    dispatch(markPathRead(path.id))

    // Custom paths with authored intro content skip the fetch entirely.
    if (path.isCustom && path.introContent && path.introContent.length > 0) {
      return {
        title: path.title,
        content: path.introContent,
        extraReadings: [],
      }
    }

    return lessonService.fetchLessonContent(
      path.title,
      path.subjects.map(s => s.title)
    )
  }
)
