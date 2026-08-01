import React from 'react'
import { ArrowLeft, BookOpen, Shield, Zap } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

interface DifficultySelectionProps {
  setDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void
}

const DifficultySelection: React.FC<DifficultySelectionProps> = ({ setDifficulty }) => {
  const navigate = useNavigate()

  return (
    <div className="max-w-4xl mx-auto p-8 animate-in fade-in slide-in-from-bottom-4">
      <button
        onClick={() => navigate('/')}
        className="mb-6 flex items-center text-biblical-muted hover:text-biblical-text transition-colors"
      >
        <ArrowLeft className="w-5 h-5 mr-2" /> Back
      </button>
      <h2 className="text-3xl font-serif font-bold text-biblical-text text-center mb-10">
        Select Difficulty
      </h2>
      <div className="grid md:grid-cols-3 gap-6">
        {[
          { id: 'easy', icon: BookOpen, label: 'Novice', desc: '1.0x XP Multiplier' },
          { id: 'medium', icon: Shield, label: 'Disciple', desc: '1.5x XP Multiplier' },
          { id: 'hard', icon: Zap, label: 'Apostle', desc: '2.0x XP Multiplier' },
        ].map(lvl => (
          <button
            key={lvl.id}
            onClick={() => setDifficulty(lvl.id as 'easy' | 'medium' | 'hard')}
            className="flex flex-col items-center p-8 bg-biblical-card border border-biblical-border rounded-2xl hover:border-biblical-orange hover:shadow-lg transition-all group"
          >
            <div className="p-4 bg-biblical-highlight rounded-full mb-4 group-hover:scale-110 transition-transform">
              <lvl.icon size={32} className="text-biblical-orange" />
            </div>
            <h3 className="text-xl font-bold text-biblical-text mb-2">{lvl.label}</h3>
            <p className="text-sm text-center text-biblical-muted">{lvl.desc}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

export default DifficultySelection
