import React from 'react'
import { X } from 'lucide-react'

interface CloseButtonProps {
  currentIndex: number
  onClose: (e: React.MouseEvent) => void
}

const CloseButton: React.FC<CloseButtonProps> = ({ currentIndex, onClose }) => {
  if (currentIndex !== 1) return null

  return (
    <button
      onClick={e => {
        e.stopPropagation()
        onClose(e)
      }}
      className="absolute top-10 right-4 z-[50] p-2 text-white/80 hover:text-white bg-black/20 rounded-full backdrop-blur-md transition-colors"
    >
      <X className="w-6 h-6" />
    </button>
  )
}

export default CloseButton
