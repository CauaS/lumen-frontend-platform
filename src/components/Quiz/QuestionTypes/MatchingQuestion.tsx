import type { Question } from '@/types'
import React, { useState, useEffect } from 'react'
import { isMatchingPairCorrect } from '@/src/utils/answerValidation'

interface QuestionProps {
  question: Question
  onAnswer: (answer: any) => void
  disabled: boolean
  showResult: boolean
  userAnswer: any // Generic state passed from parent
}

const MatchingQuestion: React.FC<QuestionProps> = ({
  question,
  onAnswer,
  disabled,
  showResult,
}) => {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null)
  const [matches, setMatches] = useState<Record<string, string>>({}) // Left -> Right
  const pairs = question.pairs || []

  // Scramble right side for display
  const [rightSideOptions] = useState(() => [...pairs].sort(() => Math.random() - 0.5))

  useEffect(() => {
    onAnswer(matches)
  }, [matches, onAnswer])

  const handleLeftClick = (left: string) => {
    if (disabled) return
    // If already matched, remove match
    if (matches[left]) {
      const newMatches = { ...matches }
      delete newMatches[left]
      setMatches(newMatches)
    } else {
      setSelectedLeft(left)
    }
  }

  const handleRightClick = (right: string) => {
    if (disabled || !selectedLeft) return

    // Check if this right is already used
    if (Object.values(matches).includes(right)) return

    setMatches(prev => ({ ...prev, [selectedLeft]: right }))
    setSelectedLeft(null)
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:gap-8">
      {/* Left Column */}
      <div className="space-y-3">
        {pairs.map((pair, i) => {
          const isMatched = !!matches[pair.left]
          const isSelected = selectedLeft === pair.left

          let style = 'bg-biblical-card border-biblical-border'
          if (showResult) {
            // Correct match?
            const userRight = matches[pair.left]
            if (isMatchingPairCorrect(userRight, pair.right))
              style = 'bg-green-50 dark:bg-green-900/20 border-green-500'
            else style = 'bg-red-50 dark:bg-red-900/20 border-red-500'
          } else {
            if (isMatched)
              style = 'bg-biblical-orange/10 border-biblical-orange text-biblical-orange'
            if (isSelected)
              style =
                'bg-biblical-orange text-white border-biblical-orange shadow-lg transform scale-105'
          }

          return (
            <button
              key={i}
              onClick={() => handleLeftClick(pair.left)}
              disabled={disabled && !showResult} // Allow clicking to see connections in result? No, better freeze.
              className={`w-full p-3 md:p-4 rounded-xl border-2 text-sm md:text-base font-bold transition-all ${style}`}
            >
              {pair.left}
            </button>
          )
        })}
      </div>

      {/* Right Column */}
      <div className="space-y-3">
        {rightSideOptions.map((pair, i) => {
          // Find if this is matched
          const matchedLeftKey = Object.keys(matches).find(key => matches[key] === pair.right)

          let style = 'bg-biblical-card border-biblical-border'
          if (showResult) {
            // We can't easily show color here without cross-referencing, simpler to color left side
            if (matchedLeftKey) {
              // Check if the pair is actually correct
              const originalPair = pairs.find(p => p.left === matchedLeftKey)
              if (isMatchingPairCorrect(originalPair?.right, pair.right))
                style = 'bg-green-50 dark:bg-green-900/20 border-green-500'
              else style = 'bg-red-50 dark:bg-red-900/20 border-red-500'
            }
          } else {
            if (matchedLeftKey)
              style = 'bg-biblical-highlight border-biblical-orange/50 text-biblical-muted' // Used
            if (selectedLeft && !matchedLeftKey)
              style =
                'bg-biblical-card border-biblical-orange border-dashed animate-pulse cursor-pointer' // Targetable
          }

          return (
            <button
              key={i}
              onClick={() => handleRightClick(pair.right)}
              disabled={disabled}
              className={`w-full p-3 md:p-4 rounded-xl border-2 text-sm md:text-base transition-all ${style}`}
            >
              {pair.right}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default MatchingQuestion
