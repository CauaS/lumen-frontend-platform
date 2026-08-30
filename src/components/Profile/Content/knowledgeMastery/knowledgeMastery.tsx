import React from 'react'
import { motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import { playerSelector } from '../../../../store/selectors/playerSelectors'
import { BarChart2 } from 'lucide-react'
import { PATHS } from '@/constants'

const KnowledgeMastery: React.FC = () => {
  const player = useSelector(playerSelector)
  // Calculate Mastery per Path
  const masteryData = PATHS.map(path => {
    const totalSubjects = path.subjects.length
    const completedSubjects = path.subjects.filter(s =>
      player.completedSubjectIds.includes(s.id)
    ).length
    const percentage = totalSubjects > 0 ? (completedSubjects / totalSubjects) * 100 : 0

    return {
      id: path.id,
      title: path.title,
      percentage,
      completed: completedSubjects,
      total: totalSubjects,
    }
  }).sort((a, b) => b.percentage - a.percentage) // Sort by highest mastery

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <BarChart2 className="text-biblical-orange" />
        <h2 className="text-xl font-serif font-bold text-biblical-text">Knowledge Mastery</h2>
      </div>
      <div className="bg-biblical-card p-6 rounded-2xl border border-biblical-border shadow-sm space-y-5">
        {masteryData.map(item => (
          <div key={item.id} className="group">
            <div className="flex justify-between items-end mb-2">
              <span className="font-bold text-biblical-text text-lg">{item.title}</span>
              <div className="text-right">
                <span className="text-sm font-bold text-biblical-orange">
                  {Math.round(item.percentage)}%
                </span>
                <span className="text-xs text-biblical-muted ml-2">
                  ({item.completed}/{item.total})
                </span>
              </div>
            </div>
            <div className="h-3 bg-biblical-highlight rounded-full overflow-hidden border border-biblical-border/50">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${item.percentage}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className={`h-full rounded-full shadow-lg ${
                  item.percentage === 100
                    ? 'bg-gradient-to-r from-green-500 to-emerald-400'
                    : 'bg-gradient-to-r from-biblical-orange to-orange-400'
                }`}
              />
            </div>
          </div>
        ))}
        {masteryData.length === 0 && (
          <p className="text-center text-biblical-muted py-4">
            Start your first lesson to see your mastery grow!
          </p>
        )}
      </div>
    </div>
  )
}

export default KnowledgeMastery
