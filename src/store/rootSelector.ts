import type { RootState } from './index'

export const questionsState = ({ questions }: RootState) => questions
export const trailsState = ({ trails }: RootState) => trails
export const achievementsState = ({ achievements }: RootState) => achievements
export const playerState = ({ player }: RootState) => player
export const dailyVerseState = ({ dailyVerse }: RootState) => dailyVerse
