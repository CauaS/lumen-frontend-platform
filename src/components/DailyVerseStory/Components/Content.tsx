import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, ChevronRight, Sparkles, Heart, Quote } from 'lucide-react'

interface ContentProps {
  currentIndex: number
  data: {
    verse: string
    reference: string
    blessing: string
  }
  streak: number
  isReadingAloud: boolean
  readAloud: (e: React.MouseEvent) => void
  handleCompleteClick: (e: React.MouseEvent) => void
}

const Content: React.FC<ContentProps> = ({
  currentIndex,
  data,
  streak,
  isReadingAloud,
  readAloud,
  handleCompleteClick,
}) => {
  return (
    <div className="flex-1 flex flex-col justify-center items-center p-8 text-center relative z-30 pointer-events-none">
      <AnimatePresence mode="wait">
        {currentIndex === 0 ? (
          <motion.div
            key="verse"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            className="space-y-8"
          >
            <div className="flex justify-center">
              <Quote className="w-12 h-12 text-biblical-orange opacity-80" />
            </div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-white leading-relaxed text-shadow-lg">
              "{data.verse}"
            </h2>
            <p className="text-xl font-serif text-biblical-orange italic">â€” {data.reference}</p>

            <div className="pt-4">
              <button
                onClick={readAloud}
                className={`relative z-[40] pointer-events-auto flex items-center gap-2 mx-auto px-6 py-2 rounded-full border-2 border-white/30 text-white font-bold transition-all ${isReadingAloud ? 'bg-white text-black border-white' : 'hover:bg-white/10'}`}
              >
                <Volume2 className={`w-5 h-5 ${isReadingAloud ? 'animate-pulse' : ''}`} />
                {isReadingAloud ? 'Listening...' : 'Listen'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="blessing"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            className="space-y-10"
          >
            <div className="flex justify-center">
              <div className="p-4 bg-biblical-orange/20 rounded-full">
                <Heart className="w-12 h-12 text-biblical-orange fill-biblical-orange" />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-3xl font-serif font-bold text-white">Today's Blessing</h3>
              <p className="text-lg md:text-xl text-white/90 leading-relaxed font-serif">
                {data.blessing}
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/20">
              <div className="flex items-center justify-center gap-2 text-biblical-orange font-bold">
                <Sparkles className="w-5 h-5" />
                Daily Streak: {streak} Days
              </div>
            </div>

            <button
              onClick={handleCompleteClick}
              className="relative z-[40] pointer-events-auto w-full py-4 bg-biblical-orange text-white rounded-xl font-bold text-lg shadow-xl shadow-orange-500/30 hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
            >
              Claim +50 XP & Blessing
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Content
