import React, { useState } from 'react'
import Configuration from './Configuration/Configuration'
import Header from './Header/Header'
import KnowledgeMastery from './Content/knowledgeMastery/knowledgeMastery'
import Achievements from './Content/Achievements/Achievements'
import Statistics from './Content/Statistics/Statistics'

const Profile: React.FC = () => {
  const [showConfig, setShowConfig] = useState(false)

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 relative">
      {/* Configuration Popup */}
      <Configuration showConfig={showConfig} onClose={setShowConfig} />
      {/* Header Stats */}
      <Header setShowConfig={setShowConfig} />

      <div className="grid md:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          {/* Knowledge Mastery Section */}
          <KnowledgeMastery />

          {/* Achievements Section */}
          <Achievements />
        </div>

        {/* Sidebar Stats */}
        <Statistics />
      </div>
    </div>
  )
}

export default Profile
