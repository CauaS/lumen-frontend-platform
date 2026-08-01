import React from 'react'
import { ChevronRight, Save } from 'lucide-react'

interface FooterNavigationProps {
  step: number
  setStep: (step: number) => void
  handleSavePath: () => void
}
const FooterNavigation: React.FC<FooterNavigationProps> = ({ step, setStep, handleSavePath }) => {
  return (
    <div className="p-6 bg-biblical-highlight border-t border-biblical-border flex justify-between items-center mt-auto">
      <button
        onClick={() => setStep(Math.max(0, step - 1))}
        disabled={step === 0}
        className="px-6 py-2 rounded-lg font-bold text-biblical-muted disabled:opacity-30 hover:bg-biblical-card transition-colors"
      >
        Back
      </button>

      {step < 2 ? (
        <button
          onClick={() => setStep(step + 1)}
          className="px-6 py-2 bg-biblical-text text-biblical-main rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      ) : (
        <button
          onClick={handleSavePath}
          className="px-8 py-2 bg-biblical-orange text-white rounded-lg font-bold shadow-lg shadow-orange-500/30 hover:bg-orange-600 transition-all flex items-center gap-2"
        >
          <Save className="w-4 h-4" /> Save Creation
        </button>
      )}
    </div>
  )
}

export default FooterNavigation
