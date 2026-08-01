import React from 'react'
import { Clock } from 'lucide-react'

interface HeroImageProps {
  path: {
    image: string
    title: string
  }
  readingTime: number
  data?: {
    title?: string
  }
}

const HeroImage: React.FC<HeroImageProps> = ({ path, readingTime, data }) => {
  return (
    <div className="h-48 md:h-64 overflow-hidden relative">
      <img src={path.image} alt={path.title} className="w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-biblical-card to-transparent"></div>
      <div className="absolute bottom-6 left-6 md:left-10 w-full pr-12">
        <div className="flex items-center gap-3 mb-3">
          <span className="bg-biblical-orange/90 text-white text-xs font-bold uppercase px-3 py-1 rounded-full shadow-sm">
            Introduction
          </span>
          <div className="flex items-center text-white/90 text-xs font-semibold bg-black/30 px-3 py-1 rounded-full backdrop-blur-sm">
            <Clock className="w-3 h-3 mr-1.5" />
            {readingTime} min read
          </div>
        </div>
        <h1 className="text-3xl md:text-5xl font-serif font-bold text-biblical-text drop-shadow-sm leading-tight">
          {data?.title || path.title}
        </h1>
      </div>
    </div>
  )
}

export default HeroImage
