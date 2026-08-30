import React, { useState, useEffect } from 'react'
import { Reorder, useDragControls } from 'framer-motion'
import { ArrowUp, ArrowDown, Check, GripVertical, X } from 'lucide-react'
import type { Question } from '@/types'
import { isOrderingItemCorrect } from '@/src/utils/answerValidation'

interface QuestionProps {
  question: Question
  onAnswer: (answer: any) => void
  disabled: boolean
  showResult: boolean
  userAnswer: any
}

const SortableItem = ({
  item,
  idx,
  disabled,
  showResult,
  isCorrect,
  moveItem,
}: {
  item: string
  idx: number
  disabled: boolean
  showResult: boolean
  isCorrect: boolean
  moveItem: (idx: number, dir: 'up' | 'down') => void
}) => {
  const dragControls = useDragControls()

  let style = 'bg-biblical-card border-biblical-border'
  if (showResult) {
    if (isCorrect) style = 'bg-green-50 dark:bg-green-900/20 border-green-500'
    else style = 'bg-red-50 dark:bg-red-900/20 border-red-500'
  }

  return (
    <Reorder.Item
      value={item}
      id={item}
      dragListener={!disabled && !showResult}
      dragControls={dragControls}
      className={`flex items-center justify-between p-3 md:p-4 rounded-xl border-2 mb-3 shadow-sm select-none ${style} ${!disabled && !showResult ? 'cursor-grab active:cursor-grabbing hover:border-biblical-orange/50' : ''}`}
      whileDrag={{ scale: 1.05, zIndex: 10, boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}
    >
      <div className="flex items-center gap-3 flex-1">
        {/* Drag Handle */}
        {!showResult && !disabled && (
          <div
            onPointerDown={e => dragControls.start(e)}
            className="touch-none text-biblical-muted hover:text-biblical-orange cursor-grab p-1"
          >
            <GripVertical className="w-5 h-5" />
          </div>
        )}

        <span className="w-6 h-6 rounded-full bg-biblical-highlight text-xs flex-shrink-0 flex items-center justify-center text-biblical-muted font-mono">
          {idx + 1}
        </span>

        <span className="font-bold text-biblical-text leading-snug">{item}</span>
      </div>

      {/* Actions / Status */}
      <div className="flex items-center gap-2 pl-2">
        {!showResult && (
          <div className="flex flex-col gap-1 md:hidden">
            {/* Fallback buttons visible mainly on mobile if drag is tricky, or kept for a11y */}
            <button
              onClick={() => moveItem(idx, 'up')}
              disabled={disabled || idx === 0}
              className="p-1 hover:bg-biblical-highlight rounded disabled:opacity-20 text-biblical-muted"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
            <button
              onClick={() => moveItem(idx, 'down')}
              disabled={disabled} // Max index check handled by parent logic mostly or just disabled at end
              className="p-1 hover:bg-biblical-highlight rounded disabled:opacity-20 text-biblical-muted"
            >
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
        )}

        {showResult && isCorrect && <Check className="w-5 h-5 text-green-500" />}
        {showResult && !isCorrect && <X className="w-5 h-5 text-red-500" />}
      </div>
    </Reorder.Item>
  )
}

const OrderingQuestion: React.FC<QuestionProps> = ({
  question,
  onAnswer,
  disabled,
  showResult,
  userAnswer,
}) => {
  // userAnswer will be the current array of items
  const correctOrder = question.correctOrder || []
  const items = userAnswer || []

  // Initialize generic shuffle on mount if answer is empty
  useEffect(() => {
    if (!userAnswer || userAnswer.length === 0) {
      const shuffled = [...correctOrder].sort(() => Math.random() - 0.5)
      onAnswer(shuffled)
    }
  }, [])

  const moveItem = (index: number, direction: 'up' | 'down') => {
    if (disabled) return
    const newItems = [...items]
    const newIndex = direction === 'up' ? index - 1 : index + 1

    if (newIndex >= 0 && newIndex < newItems.length) {
      ;[newItems[index], newItems[newIndex]] = [newItems[newIndex], newItems[index]]
      onAnswer(newItems)
    }
  }

  return (
    <div className="space-y-4">
      {/* Instructions Tip */}
      {!showResult && (
        <p className="text-xs text-center text-biblical-muted italic flex items-center justify-center gap-1">
          <GripVertical className="w-3 h-3" /> Drag items to reorder
        </p>
      )}

      <Reorder.Group axis="y" values={items} onReorder={onAnswer} className="w-full">
        {items.map((item: string, idx: number) => (
          <SortableItem
            key={item} // Assuming unique items for ordering events
            item={item}
            idx={idx}
            disabled={disabled}
            showResult={showResult}
            isCorrect={isOrderingItemCorrect(item, correctOrder[idx])}
            moveItem={(i, dir) => moveItem(i, dir)}
          />
        ))}
      </Reorder.Group>

      {showResult && (
        <div className="mt-4 p-4 bg-biblical-highlight rounded-xl text-sm text-biblical-muted animate-in fade-in">
          <p className="font-bold mb-2">Correct Order:</p>
          <ol className="list-decimal list-inside space-y-1">
            {correctOrder.map((item: string, i: number) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  )
}

export default OrderingQuestion
