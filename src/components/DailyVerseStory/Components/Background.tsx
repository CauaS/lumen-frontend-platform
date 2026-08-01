import React from 'react'

interface BackgroundProps {
  reference: string
}

const Background: React.FC<BackgroundProps> = ({ reference }) => {
  return (
    <div className="absolute inset-0 z-0">
      <img
        src={`https://picsum.photos/1080/1920?nature,bible,mountains&sig=${reference}`}
        className="w-full h-full object-cover opacity-60 blur-sm"
        alt="bg"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80"></div>
    </div>
  )
}

export default Background
