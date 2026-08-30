import type { Subject } from '@/types'

/**
 * A subject is unlocked when the path has been read (for the first subject)
 * or when the previous subject in the path has been completed.
 */
export const isSubjectUnlocked = (
  index: number,
  subjects: Subject[],
  completedSubjectIds: string[],
  isPathRead: boolean
): boolean => {
  if (index === 0) return isPathRead
  return completedSubjectIds.includes(subjects[index - 1].id)
}
