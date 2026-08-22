import React, { useEffect, useState } from 'react'
import { RefreshCw, Edit2, Check, X, Settings } from 'lucide-react'
import { useSelector } from 'react-redux'
import { initializePlayerProfilePage } from '@/src/asyncActions/InitializeProfilePage'
import { useAppDispatch } from '@/src/store/hook'
import { playerSelector } from '@/src/store/selectors/playerSelectors'
import { updatePlayer } from '@/src/store/reducers/playerReducer'

interface HeaderProps {
  setShowConfig: (show: boolean) => void
}
const Header: React.FC<HeaderProps> = ({ setShowConfig }) => {
  const player = useSelector(playerSelector)

  const dispatch = useAppDispatch()
   useEffect(() => {
     dispatch(initializePlayerProfilePage("1"))
  }, [dispatch])

  const [isEditingName, setIsEditingName] = useState(false)
  const [editName, setEditName] = useState(player.name)

  const handleRandomizeAvatar = () => {
    const newSeed = Math.random().toString(36).substring(7) + Date.now().toString()
    dispatch(updatePlayer({ avatarSeed: newSeed }))
  }

  const handleSaveName = () => {
    if (editName.trim()) {
      dispatch(updatePlayer({ name: editName.trim() }))
      setIsEditingName(false)
    }
  }

  const handleCancelEdit = () => {
    setEditName(player.name)
    setIsEditingName(false)
  }

  return (
    <div className="bg-biblical-card rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/20 border border-biblical-border overflow-hidden relative">
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={() => setShowConfig(true)}
          className="p-2 text-biblical-muted hover:text-biblical-text hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors"
          title="Open Configuration"
        >
          <Settings className="w-6 h-6" />
        </button>
      </div>

      <div className="bg-gradient-to-r from-biblical-orange/20 to-biblical-card h-32 absolute w-full top-0 left-0"></div>
      <div className="relative pt-16 px-6 pb-6 flex flex-col md:flex-row items-center md:items-end gap-6">
        <div className="w-32 h-32 bg-biblical-card rounded-full p-2 shadow-xl z-10 border-4 border-biblical-main relative group">
          <div className="w-full h-full bg-biblical-highlight rounded-full flex items-center justify-center text-4xl overflow-hidden relative">
            <img
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${player.avatarSeed}`}
              alt="avatar"
              className="w-full h-full object-cover"
            />
          </div>
          <button
            onClick={handleRandomizeAvatar}
            title="Randomize Avatar"
            className="absolute bottom-0 right-0 p-2 bg-biblical-orange rounded-full text-white shadow-lg hover:bg-orange-600 hover:scale-105 transition-all z-20"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 text-center md:text-left z-10 mb-2">
          {isEditingName ? (
            <div className="flex items-center justify-center md:justify-start gap-2 mb-1">
              <input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="bg-biblical-highlight border border-biblical-border rounded px-3 py-1 text-2xl font-serif font-bold text-biblical-text w-full md:w-auto focus:outline-none focus:border-biblical-orange"
                autoFocus
              />
              <button
                onClick={handleSaveName}
                className="p-1.5 bg-green-500/10 text-green-500 rounded hover:bg-green-500/20"
              >
                <Check className="w-5 h-5" />
              </button>
              <button
                onClick={handleCancelEdit}
                className="p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500/20"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-center md:justify-start gap-3 group">
              <h1 className="text-3xl font-serif font-bold text-biblical-text">{player.name}</h1>
              <button
                onClick={() => setIsEditingName(true)}
                className="opacity-0 group-hover:opacity-100 transition-opacity text-biblical-muted hover:text-biblical-orange"
                title="Edit Name"
              >
                <Edit2 className="w-5 h-5" />
              </button>
            </div>
          )}
          <p className="text-biblical-orange font-medium">Faithful Learner</p>
        </div>

        <div className="grid grid-cols-3 gap-4 w-full md:w-auto z-10">
          {/* Level Stat with Tooltip */}
          <div className="group relative bg-biblical-main/80 backdrop-blur-sm p-4 rounded-xl border border-biblical-border shadow-sm text-center cursor-help hover:bg-biblical-highlight/50 transition-colors">
            <div className="text-2xl font-bold text-biblical-text">{player.level}</div>
            <div className="text-xs text-biblical-muted uppercase font-semibold">Level</div>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-biblical-text text-biblical-main text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl font-medium">
              Gain XP to level up. The threshold increases with each level.
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-biblical-text"></div>
            </div>
          </div>

          {/* XP Stat with Tooltip */}
          <div className="group relative bg-biblical-main/80 backdrop-blur-sm p-4 rounded-xl border border-biblical-border shadow-sm text-center cursor-help hover:bg-biblical-highlight/50 transition-colors">
            <div className="text-2xl font-bold text-biblical-orange">{player.xp}</div>
            <div className="text-xs text-biblical-muted uppercase font-semibold">Total XP</div>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-biblical-text text-biblical-main text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 shadow-xl font-medium">
              Earn XP by completing lessons, creating paths, and answering quiz questions correctly.
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-biblical-text"></div>
            </div>
          </div>

          <div className="bg-biblical-main/80 backdrop-blur-sm p-4 rounded-xl border border-biblical-border shadow-sm text-center">
            <div className="text-2xl font-bold text-green-500">{player.correctAnswers}</div>
            <div className="text-xs text-biblical-muted uppercase font-semibold">Correct</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Header
