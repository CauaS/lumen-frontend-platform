import { XP_PER_LEVEL_BASE } from '../constants'
import type { Difficulty } from '../types'

/**
 * Multipliers for different difficulty levels.
 */
const DIFFICULTY_MULTIPLIERS: Record<Difficulty, number> = {
  easy: 1.0,
  medium: 1.5,
  hard: 2.0,
}

/**
 * Calculates XP earned from a quiz based on performance and difficulty.
 * Formula: ((SubjectReward / TotalQuestions) * CorrectAnswers) * DifficultyMultiplier
 */
export const calculateQuizXp = (
  correctCount: number,
  totalQuestions: number,
  difficulty: Difficulty,
  subjectReward: number = 100
): number => {
  if (totalQuestions === 0) return 0

  const xpPerQuestion = subjectReward / totalQuestions
  const baseEarned = correctCount * xpPerQuestion
  const multiplier = DIFFICULTY_MULTIPLIERS[difficulty] || 1.0

  return Math.round(baseEarned * multiplier)
}

/**
 * Calculates the total accumulated XP required to reach a specific level.
 */
export const getTotalXpForLevel = (level: number): number => {
  return (XP_PER_LEVEL_BASE * (level - 1) * level) / 2
}

/**
 * Processes current XP and Level to determine if a level-up occurred.
 * Returns the new level and the remaining XP for that level.
 */
export const calculateNewLevel = (currentLevel: number, currentXp: number, addedXp: number) => {
  let level = currentLevel
  let xp = currentXp + addedXp
  let threshold = level * XP_PER_LEVEL_BASE

  while (xp >= threshold) {
    xp -= threshold
    level += 1
    threshold = level * XP_PER_LEVEL_BASE
  }

  return { level, xp }
}

/**
 * Returns the percentage progress through the current level.
 */
export const getLevelProgress = (xp: number, level: number): number => {
  const threshold = level * XP_PER_LEVEL_BASE
  return Math.min((xp / threshold) * 100, 100)
}
