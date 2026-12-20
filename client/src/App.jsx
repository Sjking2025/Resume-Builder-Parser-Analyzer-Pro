import React from 'react'
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import { FaHome, FaFileAlt, FaRocket, FaBullseye, FaGlobe, FaExchangeAlt } from 'react-icons/fa'
import DraftProtection from './components/DraftProtection/DraftProtection'
import EditorPage from './pages/EditorPage'
import HomePage from './pages/HomePage'
import AIAnalysisPage from './pages/AIAnalysisPage'
import PortfolioBuilder from './pages/PortfolioBuilder'
import SkillGapAnalyzer from './pages/SkillGapAnalyzer'
import CVConversionPage from './pages/CVConversionPage'
import ApiKeyModal from './components/common/ApiKeyModal'
import PaidConsentModal from './components/common/PaidConsentModal'
import { Dock } from './components/reactbits'
import './App.css'

const AppDock = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const items = [
    { path: '/', label: 'Home', icon: FaHome, onClick: () => navigate('/') },
    { path: '/editor', label: 'Resume Editor', icon: FaFileAlt, onClick: () => navigate('/editor') },
    { path: '/analyze', label: 'AI Analysis', icon: FaRocket, onClick: () => navigate('/analyze') },
    { path: '/skill-gap', label: 'Skill Gap', icon: FaBullseye, onClick: () => navigate('/skill-gap') },
    { path: '/portfolio', label: 'Portfolio', icon: FaGlobe, onClick: () => navigate('/portfolio') },
    { path: '/convert', label: 'CV Convert', icon: FaExchangeAlt, onClick: () => navigate('/convert') },
  ]

  return <Dock items={items} activePath={location.pathname} />
}

function App() {
  return (
    <DraftProtection>
      <div className="min-h-screen">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/editor" element={<EditorPage />} />
          <Route path="/analyze" element={<AIAnalysisPage />} />
          <Route path="/portfolio" element={<PortfolioBuilder />} />
          <Route path="/skill-gap" element={<SkillGapAnalyzer />} />
          <Route path="/convert" element={<CVConversionPage />} />
        </Routes>
        <AppDock />
        <ApiKeyModal />
        <PaidConsentModal />
      </div>
    </DraftProtection>
  )
}

export default App

