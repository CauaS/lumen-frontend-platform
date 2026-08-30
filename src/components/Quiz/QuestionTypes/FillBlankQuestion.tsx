import React from 'react'
import type { Question } from '@/types'
import { isFillBlankCorrect } from '@/src/utils/answerValidation'

interface QuestionProps {
  question: Question
  onAnswer: (answer: any) => void
  disabled: boolean
  showResult: boolean
  userAnswer: any // Generic state passed from parent
}

const FillBlankQuestion: React.FC<QuestionProps> = ({
  question,
  onAnswer,
  disabled,
  showResult,
  userAnswer,
}) => {
  // Split text by '_____'
  const parts = question.text.split('_____')

  return (
    <div className="bg-biblical-highlight/30 p-6 rounded-xl border border-biblical-border text-center">
      <div className="text-xl md:text-2xl font-serif leading-relaxed text-biblical-text">
        {parts[0]}
        <input
          type="text"
          value={userAnswer || ''}
          onChange={e => onAnswer(e.target.value)}
          disabled={disabled}
          placeholder="?"
          className={`mx-2 bg-biblical-card border-b-2 font-sans font-bold text-center w-40 px-2 py-1 focus:outline-none transition-colors
             ${
               showResult
                 ? isFillBlankCorrect(userAnswer, question.correctAnswer)
                   ? 'border-green-500 text-green-600'
                   : 'border-red-500 text-red-500'
                 : 'border-biblical-orange text-biblical-text focus:border-orange-600'
             }
          `}
        />
        {parts[1]}
      </div>

      {showResult &&
        !isFillBlankCorrect(userAnswer, question.correctAnswer) && (
          <div className="mt-4 text-green-600 dark:text-green-400 font-bold animate-in fade-in">
            Correct answer: {question.correctAnswer}
          </div>
        )}
    </div>
  )
}

export default FillBlankQuestion
