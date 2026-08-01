import React from 'react'
import { ArrowLeft, AlertCircle, CheckCircle, XCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface QuestionProps {
  foundSubject?: { title: string }
  currentIndex: number
  questions: { length: number }[]
  currentQ: { text: string; explanation: string }
  retryFeedback?: string
  showResult: boolean
  userAnswer: any
  isAnswerCorrect: boolean
  handleCheckAnswer: () => void
  handleNextQuestion: () => void
  navigate: (path: string) => void
  renderQuestion: () => React.JSX.Element
}

const QuestionComponent: React.FC<QuestionProps> = ({
  foundSubject,
  currentIndex,
  questions,
  currentQ,
  retryFeedback,
  showResult,
  userAnswer,
  isAnswerCorrect,
  handleCheckAnswer,
  handleNextQuestion,
  navigate,
  renderQuestion,
}) => {
  return (
    <div className="max-w-2xl mx-auto p-4 md:p-8">
      <div className="flex items-center justify-between mb-6 text-biblical-muted">
        <button onClick={() => navigate('/')}>
          <ArrowLeft className="w-6 h-6" />
        </button>
        <span className="text-xs font-bold uppercase tracking-widest">{foundSubject?.title}</span>
        <span className="text-sm font-bold text-biblical-orange">
          {currentIndex + 1} / {questions.length}
        </span>
      </div>

      <div className="h-2 w-full bg-biblical-highlight rounded-full mb-8 overflow-hidden border border-biblical-border">
        <div
          className="h-full bg-biblical-orange transition-all duration-500"
          style={{ width: `${(currentIndex / questions.length) * 100}%` }}
        />
      </div>

      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="bg-biblical-card p-6 rounded-2xl shadow-lg border border-biblical-border mb-6"
      >
        <h2 className="text-2xl font-serif font-bold text-biblical-text mb-8">{currentQ.text}</h2>
        {renderQuestion()}

        <AnimatePresence>
          {retryFeedback && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg flex items-center gap-2"
            >
              <AlertCircle className="w-5 h-5" />
              <span className="text-sm font-medium">{retryFeedback}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {!showResult ? (
        <button
          onClick={handleCheckAnswer}
          disabled={userAnswer === null}
          className={`w-full py-4 rounded-xl font-bold transition-all ${userAnswer !== null ? 'bg-biblical-orange text-white hover:bg-orange-600' : 'bg-biblical-highlight text-biblical-muted cursor-not-allowed'}`}
        >
          Check Answer
        </button>
      ) : (
        <div className="space-y-4">
          <div
            className={`p-4 rounded-xl border ${!isAnswerCorrect ? 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 border-red-200' : 'bg-green-50 dark:bg-green-900/30 text-green-800 dark:text-green-300 border-green-200 dark:border-green-500/30'}`}
          >
            <div className="flex gap-3">
              {!isAnswerCorrect ? (
                <XCircle className="w-5 h-5" />
              ) : (
                <CheckCircle className="w-5 h-5" />
              )}
              <div>
                <p className="font-bold">{!isAnswerCorrect ? 'Incorrect' : 'Correct!'}</p>
                <p className="text-sm opacity-90">{currentQ.explanation}</p>
              </div>
            </div>
          </div>
          <button
            onClick={handleNextQuestion}
            className="w-full py-4 bg-biblical-orange text-white rounded-xl font-bold hover:bg-orange-600 transition-all"
          >
            {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
          </button>
        </div>
      )}
    </div>
  )
}

export default QuestionComponent
