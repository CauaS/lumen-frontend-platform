import React, { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Background, ProgressBar, CloseButton, Content } from './Components'
import { DailyVerse } from '@/types'
import { dailyVerseSelector } from '@/src/store/selectors/dailyVerseSelector'
import { playerSelector } from '@/src/store/selectors/playerSelectors'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/src/store/hook'
import { readAloud } from '@/src/store/reducers/dailyVerseReducer'

interface DailyVerseStoryProps {
  data?: DailyVerse
  streak?: number
  onComplete: () => void
  onClose: () => void
}

const STORY_DURATION = 8000 // 8 seconds per slide

const DailyVerseStory: React.FC<DailyVerseStoryProps> = ({
  data: propData,
  streak: propStreak,
  onComplete,
  onClose,
}) => {
  const dailyVerse = useSelector(dailyVerseSelector)
  const player = useSelector(playerSelector)
  const dispatch = useAppDispatch();

  // Use props if provided, otherwise fallback to redux state
  const data: DailyVerse = propData || (dailyVerse as DailyVerse) || ({} as DailyVerse)
  const streak = propStreak !== undefined ? propStreak : (player?.dailyStreak || 0) + 1
  const [currentIndex, setCurrentIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  //const [isReadingAloud, setIsReading] = useState(false)
  const isReadingAloud = Boolean(dailyVerse?.isReadingAloud)

  const numSlides = 2

  const next = useCallback(() => {
    if (currentIndex < numSlides - 1) {
      setCurrentIndex(prev => prev + 1)
      setProgress(0)
    }
  }, [currentIndex])

  const prev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1)
      setProgress(0)
    }
  }, [currentIndex])

  // Auto-progress logic
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 100) {
          if (currentIndex < numSlides - 1) {
            next()
            return 0
          }
          return 100
        }
        return p + 100 / (STORY_DURATION / 100)
      })
    }, 100)

    return () => clearInterval(timer)
  }, [currentIndex, next])

  const handleReadAloud = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent trigger navigation
    dispatch(readAloud(`${data.verse}. ${data.reference}`))
  }

  const handleCompleteClick = (e: React.MouseEvent) => {
    e.stopPropagation() // Prevent trigger navigation
    onComplete()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden"
    >
      {/* Background with Blur */}
      <Background reference={data?.reference} />

      <div className="relative z-10 w-full max-w-md h-full md:h-[90vh] md:rounded-3xl overflow-hidden flex flex-col shadow-2xl">
        {/* Progress Bars */}
        <ProgressBar numSlides={numSlides} currentIndex={currentIndex} progress={progress} />

        {/* Close Button - Ensuring it is above tap navigation */}
        <CloseButton currentIndex={currentIndex} onClose={onClose} />

        {/* Tap areas for navigation - z-20 covers the background */}
        <div className="absolute inset-0 z-20 flex">
          <div className="flex-1 cursor-pointer" onClick={prev}></div>
          <div className="flex-1 cursor-pointer" onClick={next}></div>
        </div>

        {/* Content Area - Increased z-index to z-30 so buttons are above tap areas */}
        <Content
          currentIndex={currentIndex}
          data={data}
          streak={streak}
          isReadingAloud={isReadingAloud}
          readAloud={handleReadAloud}
          handleCompleteClick={handleCompleteClick}
        />
      </div>
    </motion.div>
  )
}

export default DailyVerseStory
