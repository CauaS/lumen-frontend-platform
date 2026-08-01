import React from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const BackButton: React.FC = () => {
  const navigate = useNavigate()

  return (
    <button
      onClick={() => navigate('/')}
      className="mb-8 flex items-center text-biblical-muted hover:text-biblical-text transition-colors group"
    >
      <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
      Back to Dashboard
    </button>
  )
}

export default BackButton
