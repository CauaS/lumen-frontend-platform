import React from 'react'
import { Trophy } from 'lucide-react'

interface FinishPopupProps {
  finalStats: {
    score: number
    xp: number
  }
  questions: { length: number }
  handleFinishQuiz: () => void
}

const FinishPopup: React.FC<FinishPopupProps> = ({ finalStats, questions, handleFinishQuiz }) => {
  return (
    <div className="max-w-xl mx-auto p-8 animate-in zoom-in-95">
      <div className="bg-biblical-card border border-biblical-border rounded-2xl p-8 text-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-biblical-orange to-red-500"></div>
        <Trophy className="w-16 h-16 text-biblical-orange mx-auto mb-6" />
        <h2 className="text-3xl font-serif font-bold text-biblical-text mb-6">Quiz Complete!</h2>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-biblical-highlight rounded-xl border border-biblical-border">
            <div className="text-3xl font-bold text-biblical-text">
              {finalStats.score}/{questions.length}
            </div>
            <div className="text-xs font-bold uppercase text-biblical-muted mt-1">Score</div>
          </div>
          <div className="p-4 bg-biblical-highlight rounded-xl border border-biblical-border">
            <div className="text-3xl font-bold text-biblical-orange">+{finalStats.xp}</div>
            <div className="text-xs font-bold uppercase text-biblical-muted mt-1">XP Earned</div>
          </div>
        </div>
        <button
          onClick={handleFinishQuiz}
          className="w-full py-4 bg-biblical-orange text-white rounded-xl font-bold shadow-lg hover:bg-orange-600 transition-all"
        >
          Continue Journey
        </button>
      </div>
    </div>
  )
}

export default FinishPopup
