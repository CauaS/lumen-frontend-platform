import React from 'react'

// import { useCreationModeStore } from "../../../stores/creationModeStore";
interface Step1Props {
  pathTitle: string
  setPathTitle: (title: string) => void
  pathDesc: string
  setPathDesc: (desc: string) => void
  pathImage: string
  setPathImage: (image: string) => void
}

const Step1: React.FC<Step1Props> = ({
  pathTitle,
  setPathTitle,
  pathDesc,
  setPathDesc,
  pathImage,
  setPathImage,
}) => {
  return (
    <div className="p-8 space-y-6 animate-in slide-in-from-right-4 fade-in">
      <div>
        <label className="block text-sm font-bold text-biblical-muted uppercase mb-2">
          Path Title
        </label>
        <input
          className="w-full bg-biblical-highlight border border-biblical-border rounded-xl p-4 text-xl font-bold text-biblical-text focus:outline-none focus:border-biblical-orange"
          placeholder="e.g., The Life of David"
          value={pathTitle}
          onChange={e => setPathTitle(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-bold text-biblical-muted uppercase mb-2">
          Description
        </label>
        <textarea
          className="w-full bg-biblical-highlight border border-biblical-border rounded-xl p-4 text-biblical-text focus:outline-none focus:border-biblical-orange h-32"
          placeholder="Short summary of what this path covers..."
          value={pathDesc}
          onChange={e => setPathDesc(e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm font-bold text-biblical-muted uppercase mb-2">
          Cover Image URL
        </label>
        <div className="flex gap-4">
          <input
            className="flex-1 bg-biblical-highlight border border-biblical-border rounded-xl p-4 text-biblical-text focus:outline-none focus:border-biblical-orange"
            placeholder="https://..."
            value={pathImage}
            onChange={e => setPathImage(e.target.value)}
          />
          <div className="w-32 h-20 rounded-xl overflow-hidden bg-gray-200 border border-biblical-border">
            <img
              src={pathImage}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={e => (e.currentTarget.src = 'https://via.placeholder.com/150')}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Step1
