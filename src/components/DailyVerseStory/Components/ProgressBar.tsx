import React from 'react'

interface ProgressBarProps {
  numSlides: number
  currentIndex: number
  progress: number
}

const ProgressBar: React.FC<ProgressBarProps> = ({ numSlides, currentIndex, progress }) => {
  return (
    <div className="absolute top-4 left-4 right-4 z-30 flex gap-2">
      {[...Array(numSlides)].map((_, i) => (
        <div key={i} className="flex-1 h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-white transition-all duration-100 ease-linear"
            style={{
              width: i === currentIndex ? `${progress}%` : i < currentIndex ? '100%' : '0%',
            }}
          />
        </div>
      ))}
    </div>
  )
}

export default ProgressBar
