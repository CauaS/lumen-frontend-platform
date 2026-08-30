import type { Path } from '@/types'
import { motion } from 'framer-motion'
import { BookOpen, Check, Star, Lock } from 'lucide-react'
import { isSubjectUnlocked } from '@/src/utils/pathProgress'

interface SectionProps {
  path: Path
  index: number
  completedSubjectIds: string[]
  readPathIds: string[]
  onLesson: () => void
  onQuiz: (id: string) => void
}

// --- Layout Constants for Mobile Map ---
const NODE_HEIGHT = 120
const X_AMPLITUDE = 75
const START_OFFSET_Y = 40
const VIEWBOX_WIDTH = 360

const MobilePathSection: React.FC<SectionProps> = ({
  path,
  index,
  completedSubjectIds,
  readPathIds,
  onLesson,
  onQuiz,
}) => {
  const isPathRead = readPathIds.includes(path.id)
  // const nextSubject = path.subjects.find(s => !completedSubjectIds.includes(s.id));
  // const isPathComplete = !nextSubject;

  // Calculate Node Coordinates (Zig-Zag Pattern)
  const nodes = path.subjects.map((subject, i) => {
    const cycle = i % 4
    let x = 0
    if (cycle === 1) x = -X_AMPLITUDE
    if (cycle === 3) x = X_AMPLITUDE

    return {
      ...subject,
      x,
      y: START_OFFSET_Y + i * NODE_HEIGHT,
    }
  })

  const sectionHeight = START_OFFSET_Y + nodes.length * NODE_HEIGHT - NODE_HEIGHT / 2

  const generatePathData = () => {
    if (nodes.length === 0) return ''
    let d = `M ${nodes[0].x} ${nodes[0].y}`
    for (let i = 0; i < nodes.length - 1; i++) {
      const current = nodes[i]
      const next = nodes[i + 1]
      const cpY = (current.y + next.y) / 2
      d += ` C ${current.x} ${cpY}, ${next.x} ${cpY}, ${next.x} ${next.y}`
    }
    return d
  }

  return (
    <div className="relative max-w-md mx-auto">
      {/* Mobile Path Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        onClick={onLesson}
        className="relative z-20 bg-biblical-card border border-biblical-border rounded-2xl shadow-lg overflow-hidden mb-8 cursor-pointer group transform transition-all active:scale-95"
      >
        <div className="h-32 overflow-hidden relative">
          <img src={path.image} className="w-full h-full object-cover" alt={path.title} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-5">
            <span
              className={`text-xs font-bold uppercase tracking-wider mb-1 ${path.isCustom ? 'text-blue-400' : 'text-biblical-orange'}`}
            >
              {path.isCustom ? 'Community Path' : `Chapter ${index + 1}`}
            </span>
            <h2 className="text-white font-serif font-bold text-2xl leading-none mb-2">
              {path.title}
            </h2>
            <div className="flex items-center gap-2">
              <div
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition-colors ${isPathRead ? 'bg-white/20 text-white' : 'bg-biblical-orange text-white'}`}
              >
                <BookOpen className="w-3 h-3" />
                {isPathRead ? 'Read' : 'Start'}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Nodes & SVG */}
      <div className="relative flex justify-center" style={{ height: sectionHeight }}>
        <svg
          className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none z-0"
          viewBox={`-${VIEWBOX_WIDTH / 2} 0 ${VIEWBOX_WIDTH} ${sectionHeight}`}
          preserveAspectRatio="xMidYMin slice"
        >
          <path
            d={generatePathData()}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="12"
            strokeLinecap="round"
            className="opacity-60"
          />
          {nodes.map((node, i) => {
            if (i === nodes.length - 1) return null
            const next = nodes[i + 1]
            const isUnlocked = completedSubjectIds.includes(node.id)
            if (!isUnlocked) return null
            const cpY = (node.y + next.y) / 2
            return (
              <motion.path
                key={`seg-${i}`}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                transition={{ duration: 1, ease: 'easeInOut' }}
                d={`M ${node.x} ${node.y} C ${node.x} ${cpY}, ${next.x} ${cpY}, ${next.x} ${next.y}`}
                fill="none"
                stroke="#FF6500"
                strokeWidth="12"
                strokeLinecap="round"
              />
            )
          })}
        </svg>

        {nodes.map((node, i) => {
          const isCompleted = completedSubjectIds.includes(node.id)
          const isUnlocked = isSubjectUnlocked(i, path.subjects, completedSubjectIds, isPathRead)
          const state: 'locked' | 'current' | 'completed' = isCompleted
            ? 'completed'
            : isUnlocked
              ? 'current'
              : 'locked'

          return (
            <motion.div
              key={node.id}
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true, margin: '-20px' }}
              className="absolute z-10 flex flex-col items-center justify-center w-20"
              style={{ top: node.y - 40, left: '50%', marginLeft: node.x - 40 }}
            >
              <button
                onClick={() => state !== 'locked' && onQuiz(node.id)}
                className={`
                      w-16 h-16 rounded-full flex items-center justify-center border-b-4 shadow-xl transition-all relative
                      ${
                        state === 'completed'
                          ? 'bg-gradient-to-br from-yellow-400 to-orange-500 border-orange-700 text-white shadow-orange-500/40'
                          : state === 'current'
                            ? 'bg-biblical-orange border-b-biblical-orange/50 text-white shadow-orange-500/50 ring-4 ring-orange-200 dark:ring-orange-900/30'
                            : 'bg-biblical-highlight border-biblical-border text-biblical-muted'
                      }
                    `}
              >
                {state === 'completed' && (
                  <Check className="w-8 h-8 drop-shadow-md" strokeWidth={3} />
                )}
                {state === 'current' && (
                  <Star className="w-7 h-7 fill-white drop-shadow-md animate-pulse" />
                )}
                {state === 'locked' && <Lock className="w-6 h-6 opacity-50" />}
              </button>
              <div
                className={`mt-2 px-3 py-1 rounded-lg text-[10px] font-bold text-center shadow-sm max-w-[100px] backdrop-blur-sm border ${state === 'current' ? 'bg-white dark:bg-black/80 text-biblical-text border-biblical-orange/50' : 'bg-biblical-card/60 text-biblical-muted border-transparent'}`}
              >
                {node.title}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default MobilePathSection
