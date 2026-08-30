import { PATHS } from '@/constants'
import type { Path } from '@/types'

export const getAllPaths = (customPaths: Path[]): Path[] => [...PATHS, ...customPaths]

export const findPathById = (pathId: string | undefined, customPaths: Path[]): Path | undefined =>
  getAllPaths(customPaths).find(p => p.id === pathId)

export const findPathBySubjectId = (
  subjectId: string | undefined,
  customPaths: Path[]
): Path | undefined => getAllPaths(customPaths).find(p => p.subjects.some(s => s.id === subjectId))
