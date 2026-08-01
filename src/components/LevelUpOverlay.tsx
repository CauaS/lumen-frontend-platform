import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Crown } from 'lucide-react'

interface LevelUpOverlayProps {
  show: boolean
  newLevel: number
  onClose: () => void
}

const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({ show, newLevel, onClose }) => {
  // Auto close after a few seconds
  useEffect(() => {
    if (show) {
      const timer = setTimeout(onClose, 1500)
      return () => clearTimeout(timer)
    }
  }, [show, onClose])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-biblical-darkoverlay backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, y: 100 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.5, y: -100 }}
            className="text-center p-8 rounded-2xl bg-gradient-to-b from-biblical-orange to-red-600 shadow-2xl border-4 border-biblical-orange w-full max-w-md mx-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              className="inline-block mb-4 p-4 bg-white/20 rounded-full"
            >
              <Crown size={64} className="text-white" />
            </motion.div>

            <h2 className="text-4xl font-serif font-bold text-white mb-2 text-shadow-lg">
              LEVEL UP!
            </h2>
            <p className="text-yellow-100 text-lg mb-6">
              You have reached Level{' '}
              <span className="font-bold text-2xl text-white">{newLevel}</span>
            </p>

            <div className="text-white/80 text-sm">Keep seeking wisdom!</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LevelUpOverlay
