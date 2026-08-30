import { playerSelector } from '@/src/store/selectors/playerSelectors'
import { TrendingUp } from 'lucide-react'
import { useSelector } from 'react-redux'

const Statistics: React.FC = () => {
  const player = useSelector(playerSelector)
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="text-biblical-orange" />
          <h2 className="text-xl font-serif font-bold text-biblical-text">Statistics</h2>
        </div>
        <div className="bg-biblical-card p-6 rounded-2xl shadow-sm border border-biblical-border space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-biblical-muted">Accuracy</span>
              <span className="font-bold text-biblical-text">
                {player.totalQuestionsAnswered > 0
                  ? Math.round((player.correctAnswers / player.totalQuestionsAnswered) * 100)
                  : 0}
                %
              </span>
            </div>
            <div className="h-2 bg-biblical-highlight rounded-full overflow-hidden border border-biblical-border">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{
                  width: `${player.totalQuestionsAnswered > 0 ? (player.correctAnswers / player.totalQuestionsAnswered) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <div className="flex justify-between items-center py-2 border-b border-biblical-border">
            <span className="text-biblical-muted">Subjects Completed</span>
            <span className="font-bold text-biblical-text">{player.completedSubjectIds.length}</span>
          </div>

          <div className="flex justify-between items-center py-2">
            <span className="text-biblical-muted">Rank</span>
            <span className="font-bold text-biblical-orange">Disciple</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Statistics
