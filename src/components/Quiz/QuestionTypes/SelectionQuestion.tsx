import React from 'react'
import { Check, X } from 'lucide-react'
import type { Question } from '@/types'

interface QuestionProps {
  question: Question
  onAnswer: (answer: any) => void
  disabled: boolean
  showResult: boolean
  userAnswer: any // Generic state passed from parent
}

const SelectionQuestion: React.FC<QuestionProps> = ({
  question,
  onAnswer,
  disabled,
  showResult,
  userAnswer,
}) => {
  const options = question.options || []

  return (
    <div className="space-y-4">
      {question.type === 'image' && (
        <div className="w-full h-48 bg-biblical-highlight rounded-xl overflow-hidden mb-4 border border-biblical-border">
          {/* Placeholder or provided URL */}
          <img
            src={
              question.imageUrl ||
              `https://source.unsplash.com/800x600/?bible,${encodeURIComponent(question.text.split(' ').slice(0, 3).join(','))}`
            }
            className="w-full h-full object-cover"
            alt="Quiz visual"
            onError={e => (e.currentTarget.src = 'https://picsum.photos/800/600?grayscale')}
          />
        </div>
      )}

      <div
        className={`grid gap-3 ${question.type === 'true-false' ? 'grid-cols-2' : 'grid-cols-1'}`}
      >
        {options.map((option, idx) => {
          let stateClass =
            'border-biblical-border hover:border-biblical-orange/50 hover:bg-biblical-highlight'

          if (showResult) {
            if (idx === question.correctIndex) {
              stateClass =
                'border-green-500 bg-green-50 dark:bg-green-900/20 ring-1 ring-green-500 font-bold'
            } else if (idx === userAnswer) {
              stateClass = 'border-red-500 bg-red-50 dark:bg-red-900/20 opacity-70'
            } else {
              stateClass = 'border-biblical-border opacity-40'
            }
          } else if (idx === userAnswer) {
            stateClass =
              'border-biblical-orange bg-biblical-orange/10 ring-1 ring-biblical-orange text-biblical-text font-bold'
          }

          return (
            <button
              key={idx}
              onClick={() => !disabled && onAnswer(idx)}
              disabled={disabled}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ${stateClass}`}
            >
              <span className="text-lg text-biblical-text">{option}</span>
              {showResult && idx === question.correctIndex && (
                <Check className="w-5 h-5 text-green-500" />
              )}
              {showResult && idx === userAnswer && idx !== question.correctIndex && (
                <X className="w-5 h-5 text-red-500" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default SelectionQuestion
