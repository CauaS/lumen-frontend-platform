import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Settings,
  X,
  AlertTriangle,
  CheckSquare,
  Edit2,
  ImageIcon,
  Link2,
  ListOrdered,
  Puzzle,
} from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { playerSelector } from '../../../store/selectors/playerSelectors'
import { toggleRetryPreference, toggleQuestionTypePreference } from '../../../store/reducers/playerReducer'
import type { QuestionType } from '@/types'


interface ConfigurationProps {
  onClose: (show: boolean) => void
  showConfig: boolean
}
const Configuration: React.FC<ConfigurationProps> = ({ onClose, showConfig }) => {
  const player = useSelector(playerSelector)
  const dispatch = useDispatch()

  const handleToggleRetry = () => {
    dispatch(toggleRetryPreference())
  }

  const handleToggleType = (type: string) => {
    dispatch(toggleQuestionTypePreference(type as Exclude<QuestionType, 'multiple-choice'>))
  }

  const typeConfigOptions: {
    id: Exclude<QuestionType, 'multiple-choice'>
    label: string
    icon: React.FC<any>
    desc: string
  }[] = [
    {
      id: 'true-false',
      label: 'True or False',
      icon: CheckSquare,
      desc: 'Simple fact verification.',
    },
    {
      id: 'fill-blank',
      label: 'Fill in Blanks',
      icon: Edit2,
      desc: 'Complete sentences or verses.',
    },
    { id: 'matching', label: 'Matching', icon: Link2, desc: 'Link characters to actions.' },
    {
      id: 'ordering',
      label: 'Ordering Events',
      icon: ListOrdered,
      desc: 'Chronological sequences.',
    },
    { id: 'image', label: 'Image-Based', icon: ImageIcon, desc: 'Visual questions and maps.' },
    { id: 'puzzle', label: 'Puzzles', icon: Puzzle, desc: 'Unscramble verses and riddles.' },
  ]

  return (
    <AnimatePresence>
      {showConfig && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-biblical-darkoverlay backdrop-blur-sm p-4"
          onClick={() => onClose(false)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            onClick={e => e.stopPropagation()}
            className="bg-biblical-card w-full max-w-2xl rounded-2xl shadow-2xl border border-biblical-border overflow-hidden max-h-[90vh] flex flex-col"
          >
            <div className="bg-biblical-highlight p-6 border-b border-biblical-border flex justify-between items-center flex-shrink-0">
              <h3 className="text-xl font-serif font-bold text-biblical-text flex items-center gap-2">
                <Settings className="w-6 h-6 text-biblical-orange" />
                Configuration
              </h3>
              <button
                onClick={() => onClose(false)}
                className="text-biblical-muted hover:text-biblical-text"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto custom-scrollbar space-y-8">
              {/* General Settings */}
              <section>
                <h4 className="text-sm font-bold text-biblical-muted uppercase tracking-widest mb-4">
                  Gameplay
                </h4>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <label className="text-lg font-bold text-biblical-text block mb-1">
                      Allow Quiz Retry
                    </label>
                    <p className="text-sm text-biblical-muted mb-3">
                      If enabled, you can try answering a question again if you get it wrong.
                    </p>
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 flex gap-3 items-start">
                      <AlertTriangle className="w-5 h-5 text-orange-500 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-orange-600 dark:text-orange-400 font-medium">
                        Note: This feature is only available for{' '}
                        <span className="underline">Novice</span> and{' '}
                        <span className="underline">Disciple</span> difficulties.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={handleToggleRetry}
                    className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-biblical-orange focus:ring-offset-2 focus:ring-offset-biblical-main ${player.preferences?.allowRetry ? 'bg-biblical-orange' : 'bg-biblical-highlight border border-biblical-border'}`}
                  >
                    <span
                      className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${player.preferences?.allowRetry ? 'translate-x-7' : 'translate-x-1'}`}
                    />
                  </button>
                </div>
              </section>

              <hr className="border-biblical-border" />

              {/* Question Types */}
              <section>
                <h4 className="text-sm font-bold text-biblical-muted uppercase tracking-widest mb-4">
                  Quiz Question Types
                </h4>
                <p className="text-sm text-biblical-muted mb-6">
                  Customize your learning experience.{' '}
                  <span className="text-biblical-text font-bold">Multiple Choice</span> is always
                  enabled. Enable other types to diversify your quizzes.
                </p>

                <div className="grid md:grid-cols-2 gap-4">
                  {typeConfigOptions.map(opt => (
                    <div
                      key={opt.id}
                      className="flex items-center justify-between p-4 bg-biblical-highlight/50 rounded-xl border border-biblical-border"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-biblical-card rounded-lg text-biblical-orange border border-biblical-border">
                          <opt.icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-bold text-biblical-text">{opt.label}</div>
                          <div className="text-xs text-biblical-muted">{opt.desc}</div>
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleType(opt.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${player.preferences?.questionTypes?.[opt.id] ? 'bg-biblical-orange' : 'bg-gray-300 dark:bg-gray-700'}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${player.preferences?.questionTypes?.[opt.id] ? 'translate-x-6' : 'translate-x-1'}`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className="p-4 bg-biblical-highlight border-t border-biblical-border flex justify-end flex-shrink-0">
              <button
                onClick={() => onClose(false)}
                className="px-6 py-2 bg-biblical-text text-biblical-main rounded-lg font-bold hover:opacity-90 transition-opacity"
              >
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Configuration
