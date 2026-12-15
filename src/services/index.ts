import { quizService as devQuizService } from './dev/quizService'
import { lessonService as devLessonService } from './dev/lessonService'
import { achievementsService as devAchievementsService } from './dev/achievementsService'
import { trailsService as devTrailsService } from './dev/trailsService'
import { dailyVerseService as devDailyVerseService } from './dev/dailyVerseService'
import { playerService as devPlayerService } from './dev/playerService'

import { quizService as prodQuizService } from './prod/quizService'
import { lessonService as prodLessonService } from './prod/lessonService'
import { achievementsService as prodAchievementsService } from './prod/achievementsService'
import { trailsService as prodTrailsService } from './prod/trailsService'
import { dailyVerseService as prodDailyVerseService } from './prod/dailyVerseService'
import { playerService as prodPlayerService } from './prod/playerService'

export const quizService = import.meta.env.VITE_SERVICE_ENV === "dev" ? devQuizService : prodQuizService
export const lessonService = import.meta.env.VITE_SERVICE_ENV === "dev" ? devLessonService : prodLessonService
export const achievementsService = import.meta.env.VITE_SERVICE_ENV === "dev"
  ? devAchievementsService
  : prodAchievementsService
export const trailsService = import.meta.env.VITE_SERVICE_ENV === "dev" ? devTrailsService : prodTrailsService
export const dailyVerseService = import.meta.env.VITE_SERVICE_ENV === "dev" ? devDailyVerseService : prodDailyVerseService
export const playerService = import.meta.env.VITE_SERVICE_ENV === "dev" ? devPlayerService : prodPlayerService
