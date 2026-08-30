export const isSelectionCorrect = (answer: unknown, correctIndex: number | undefined): boolean =>
  answer === correctIndex

export const isFillBlankCorrect = (answer: unknown, correctAnswer: string | undefined): boolean =>
  typeof answer === 'string' && answer.toLowerCase().trim() === correctAnswer?.toLowerCase().trim()

export const isMatchingPairCorrect = (
  userRight: string | undefined,
  correctRight: string
): boolean => userRight === correctRight

export const isMatchingFullyCorrect = (
  pairs: { left: string; right: string }[],
  userMatches: Record<string, string>
): boolean =>
  pairs.length === Object.keys(userMatches).length &&
  pairs.every(p => isMatchingPairCorrect(userMatches[p.left], p.right))

export const isOrderingItemCorrect = (item: string, correctItem: string | undefined): boolean =>
  item === correctItem

export const isOrderingFullyCorrect = (
  answer: unknown,
  correctOrder: string[] | undefined
): boolean => JSON.stringify(answer) === JSON.stringify(correctOrder)
