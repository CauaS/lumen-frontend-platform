
import { ACHIEVEMENTS } from '@/constants'
import { RenderIcon } from '@/src/components/Icons'
import { playerSelector } from '@/src/store/selectors/playerSelectors'
import { Award } from 'lucide-react'
import { useSelector } from 'react-redux'

const Achievements: React.FC = () => {
  const player = useSelector(playerSelector)
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <Award className="text-biblical-orange" />
        <h2 className="text-xl font-serif font-bold text-biblical-text">Achievements</h2>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {ACHIEVEMENTS.map(ach => {
          const isUnlocked = player.unlockedAchievements.includes(ach.id)
          return (
            <div
              key={ach.id}
              className={`p-4 rounded-xl border flex items-start gap-4 transition-all ${
                isUnlocked
                  ? 'bg-biblical-card border-biblical-orange/30 shadow-sm'
                  : 'bg-biblical-highlight border-biblical-border opacity-60 grayscale'
              }`}
            >
              <div
                className={`p-3 rounded-full ${isUnlocked ? 'bg-biblical-orange/10 text-biblical-orange' : 'bg-biblical-highlight text-biblical-muted'}`}
              >
                <RenderIcon name={ach.icon} className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-biblical-text">{ach.title}</h3>
                <p className="text-sm text-biblical-muted leading-snug">{ach.description}</p>
                {isUnlocked && (
                  <span className="inline-block mt-2 text-xs font-semibold text-biblical-orange bg-biblical-orange/10 px-2 py-0.5 rounded-full border border-biblical-orange/20">
                    Unlocked
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Achievements
