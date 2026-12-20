import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { FaHome, FaBullseye, FaSearch, FaRocket, FaSpinner, FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaClock, FaEdit, FaPaperPlane, FaTimes, FaMagic, FaArrowRight, FaShieldAlt, FaFileAlt, FaPrint, FaRedo, FaArrowLeft } from 'react-icons/fa'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import useResumeStore from '../store/useResumeStore'
import { API_ENDPOINTS } from '../config/api'
import { useAIRequest } from '../hooks/useAIRequest'
import BanterLoader from '../components/common/BanterLoader'
import PencilLoader from '../components/common/PencilLoader'
import PreflightIndicator from '../components/ai/PreflightIndicator'
import {
  Stepper,
  CountUp,
  AnimatedList,
  SpotlightCard,
  BlurText,
  ShinyText,
  Magnet,
  ClickSpark,
  AnimatedContent,
} from '../components/reactbits'

/**
 * SkillGapAnalyzer - Main page for analyzing resume vs JD and generating roadmaps
 */
const SkillGapAnalyzer = () => {
  const navigate = useNavigate()
  const { resume, loadResume } = useResumeStore()
  
  // State
  const [step, setStep] = useState('input') // 'input', 'analyzing', 'report', 'profile', 'generating', 'roadmap'
  const [jobDescription, setJobDescription] = useState('')
  const [gapAnalysis, setGapAnalysis] = useState(null)
  const [roadmap, setRoadmap] = useState(null)
  const [error, setError] = useState(null)
  
  
  // Exit confirmation
  const [showExitConfirm, setShowExitConfirm] = useState(false)
  const [pendingNavigation, setPendingNavigation] = useState(null)
  
  // Check if user has unsaved progress (beyond input step)
  const hasProgress = step !== 'input' && (jobDescription || gapAnalysis || roadmap)
  
  // Handle browser back button and page close
  useEffect(() => {
    if (!hasProgress) return
    
    // Warn on page close/refresh
    const handleBeforeUnload = (e) => {
      e.preventDefault()
      e.returnValue = 'You have unsaved analysis progress. Are you sure you want to leave?'
      return e.returnValue
    }
    
    // Intercept back button
    const handlePopState = (e) => {
      e.preventDefault()
      window.history.pushState(null, '', window.location.pathname)
      setShowExitConfirm(true)
      setPendingNavigation('back')
    }
    
    window.addEventListener('beforeunload', handleBeforeUnload)
    window.addEventListener('popstate', handlePopState)
    window.history.pushState(null, '', window.location.pathname)
    
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      window.removeEventListener('popstate', handlePopState)
    }
  }, [hasProgress])
  
  // Safe navigation with confirmation
  const handleSafeNavigation = useCallback((path) => {
    if (hasProgress) {
      setShowExitConfirm(true)
      setPendingNavigation(path)
    } else {
      navigate(path)
    }
  }, [hasProgress, navigate])
  
  // Confirm exit
  const confirmExit = () => {
    setShowExitConfirm(false)
    if (pendingNavigation === 'back') {
      window.history.go(-2) // Go back past our pushed state
    } else if (pendingNavigation) {
      navigate(pendingNavigation)
    }
  }
  
  // Cancel exit
  const cancelExit = () => {
    setShowExitConfirm(false)
    setPendingNavigation(null)
  }
  
  // Learner profile
  const [learnerProfile, setLearnerProfile] = useState({
    hoursPerDay: 2,
    learningSpeed: 'moderate',
    targetDays: 30,
    preferredStyle: 'mixed',
    preferredLanguages: ['english']  // Array for multi-select
  })
  
  // Stream progress
  const [streamProgress, setStreamProgress] = useState(0)
  const [streamStatus, setStreamStatus] = useState('')
  const [weeks, setWeeks] = useState([])
  
  // Modification
  const [modifyRequest, setModifyRequest] = useState('')
  

  // API Requests
  const { execute: executeTailor, preflightState: tailorPreflight, isLoading: tailorLoading } = useAIRequest()
  const { execute: executeAnalyze, preflightState: analyzePreflight, isLoading: analyzeLoading } = useAIRequest()
  const { execute: executeRoadmap, preflightState: roadmapPreflight } = useAIRequest()
  const { execute: executeModify, preflightState: modifyPreflight } = useAIRequest()

  const tailorReq = { execute: executeTailor, isLoading: tailorLoading, preflightState: tailorPreflight }
  const analyzeReq = { execute: executeAnalyze, isLoading: analyzeLoading, preflightState: analyzePreflight }
  const roadmapReq = { execute: executeRoadmap, preflightState: roadmapPreflight }
  const modifyReqAI = { execute: executeModify, preflightState: modifyPreflight }

  const handleAutoTailor = async () => {
    if (!jobDescription || !resume) return

    try {
      const result = await tailorReq.execute(API_ENDPOINTS.tailorResume, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_data: resume,
          job_description: jobDescription
        })
      })

      if (!result) return; // aborted

      // The pipeline now returns { success, data: finalResume, qualityReport }
      const finalResume = result.data || result // fallback for shape variations
      const qualityReport = result.qualityReport || null
      
      if (!finalResume || typeof finalResume !== 'object') {
        throw new Error('Invalid response from tailoring pipeline')
      }

      // Load the rewritten data into the Zustand store
      loadResume(finalResume)
      
      // Navigate to editor to see the changes, passing the quality report in state
      navigate('/editor', {
        state: {
          tailored: true,
          atsScore: qualityReport?.atsScore ?? null,
          keywordCoverage: qualityReport?.keywordCoverage ?? null,
        }
      })
      
    } catch (err) {
      console.error('Auto-Tailor Error:', err)
    }
  }

  /**
   * Normalize JD text to reduce token count
   * - Removes excessive line breaks (3+ newlines → 2)
   * - Trims leading/trailing whitespace per line
   * - Removes multiple consecutive spaces
   * - Preserves paragraph structure
   */
  const normalizeJDText = (text) => {
    return text
      // Replace Windows line endings
      .replace(/\r\n/g, '\n')
      // Replace multiple spaces with single space
      .replace(/[^\S\n]+/g, ' ')
      // Trim each line
      .split('\n')
      .map(line => line.trim())
      .join('\n')
      // Replace 3+ consecutive newlines with 2
      .replace(/\n{3,}/g, '\n\n')
      // Final trim
      .trim()
  }

  // Handle paste event to normalize text
  const handleJDPaste = (e) => {
    e.preventDefault()
    const pastedText = e.clipboardData.getData('text')
    const normalized = normalizeJDText(pastedText)
    setJobDescription(normalized)
  }

  // Normalize on blur for manual typing edge cases
  const handleJDBlur = () => {
    if (jobDescription) {
      setJobDescription(normalizeJDText(jobDescription))
    }
  }

  // Check if resume has content
  const hasResumeContent = resume.personalInfo?.fullName || 
    resume.experience?.length > 0 || 
    resume.skills?.technical?.length > 0

  // Analyze skill gap
  const [analysisProgress, setAnalysisProgress] = useState(0)
  
  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      setError('Please paste a job description')
      return
    }
    
    setStep('analyzing')
    setError(null)
    setAnalysisProgress(0)
    
    // Simulate progress animation
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev // Cap at 90% until complete
        const increment = Math.random() * 15 + 5 // Random 5-20% increments
        return Math.min(prev + increment, 90)
      })
    }, 500)
    
    try {
      const result = await analyzeReq.execute(API_ENDPOINTS.skillGapAnalyze, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          resume_data: resume,
          job_description: jobDescription 
        })
      })
      
      clearInterval(progressInterval)
      setAnalysisProgress(100) // Complete!
      
      if (!result) return; // aborted

      if (result.success && result.data) {
        setGapAnalysis(result.data)
        setTimeout(() => setStep('report'), 500) // Brief pause to show 100%
      } else {
        throw new Error(result.error || 'Analysis failed')
      }
    } catch {
      clearInterval(progressInterval)
      setStep('input')
    }
  }

  // Generate roadmap with SSE streaming
  const [targetProgress, setTargetProgress] = useState(0) // Target from backend
  
  // Smooth progress interpolation
  useEffect(() => {
    if (step !== 'generating') return
    
    const interval = setInterval(() => {
      setStreamProgress(prev => {
        if (prev >= targetProgress) return targetProgress
        // Smoothly catch up to target
        const diff = targetProgress - prev
        const increment = Math.max(0.5, diff * 0.15)
        return Math.min(prev + increment, targetProgress)
      })
    }, 50) // Update every 50ms for smooth animation
    
    return () => clearInterval(interval)
  }, [targetProgress, step])
  
  const handleGenerateRoadmap = async () => {
    setStep('generating')
    setStreamProgress(0)
    setTargetProgress(0)
    setStreamStatus('Initializing...')
    setWeeks([])
    
    try {
      const response = await roadmapReq.execute(API_ENDPOINTS.skillGapRoadmapStream, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          gap_analysis: gapAnalysis,
          learner_profile: learnerProfile 
        })
      }, { returnRaw: true })

      if (!response) return; // aborted
      
      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let fullRoadmap = null
      
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6))
              
              if (data.error) {
                setError(data.error)
                setStep('report')
                return
              }
              
              setTargetProgress(data.progress || 0)
              setStreamStatus(data.status || '')
              
              if (data.section?.startsWith('week_')) {
                setWeeks(prev => [...prev, data.data])
              }
              
              if (data.complete && data.fullRoadmap) {
                fullRoadmap = data.fullRoadmap
              }
            } catch (e) {
              console.error('Parse error:', e)
            }
          }
        }
      }
      
      if (fullRoadmap) {
        setRoadmap(fullRoadmap)
        setTimeout(() => setStep('roadmap'), 1000)
      }
      
    } catch (err) {
      setError(err.message)
      setStep('report')
    }
  }

  // Modify roadmap with AI
  const handleModifyRoadmap = async () => {
    if (!modifyRequest.trim() || !weeks.length) return
    
    try {
      const result = await modifyReqAI.execute(API_ENDPOINTS.skillGapRoadmapModify, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_plan: weeks,
          modification_request: modifyRequest,
          learner_profile: learnerProfile
        })
      })
      
      if (!result) return;
      if (result.success && result.data) {
        setWeeks(result.data)
        setModifyRequest('')
        
      } else {
        throw new Error('Modification failed')
      }
    } catch (err) {
      console.error("Modification error:", err)
    }
  }

  const jdCharCount = jobDescription.length
  const jdWordCount = jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0

  const activePreflight =
    (tailorReq.isLoading ? tailorReq.preflightState : null) ||
    (analyzeReq.isLoading ? analyzeReq.preflightState : null) ||
    tailorReq.preflightState ||
    modifyReqAI.preflightState ||
    roadmapReq.preflightState ||
    analyzeReq.preflightState

  const matchScore = gapAnalysis?.matchScore || 0
  const matchBadge =
    matchScore >= 70
      ? { label: 'Strong Match', color: '#16a34a', pill: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
      : matchScore >= 50
        ? { label: 'Moderate Match', color: '#d97706', pill: 'bg-amber-50 text-amber-700 border-amber-200' }
        : { label: 'Needs Prep', color: '#dc2626', pill: 'bg-rose-50 text-rose-700 border-rose-200' }

  return (
    <>
    <PreflightIndicator preflightState={activePreflight} />
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-50/80 pb-28">
      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs sticky top-0 z-40 no-print">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleSafeNavigation('/')}
              className="text-slate-600 hover:text-sky-600 transition-colors flex items-center gap-2 text-sm font-medium"
            >
              <FaHome /> Home
            </button>
            <div className="h-5 w-px bg-slate-200" />
            <h1 className="text-xl font-bold bg-gradient-to-r from-sky-600 to-indigo-600 bg-clip-text text-transparent flex items-center gap-2">
              <FaBullseye className="text-sky-500" />
              Skill Gap Analyzer
            </h1>
          </div>

          {/* Progress Steps */}
          <div className="hidden md:flex items-center">
            <Stepper
              steps={['Input', 'Analysis', 'Roadmap']}
              activeIndex={
                step === 'input' || step === 'analyzing'
                  ? 0
                  : step === 'report' || step === 'profile'
                    ? 1
                    : 2
              }
            />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 pt-8 pb-4">
        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-3.5 flex items-center gap-3 text-sm no-print">
            <FaExclamationTriangle className="text-red-500 shrink-0" />
            <span className="text-red-700 flex-1">{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 p-1"
              aria-label="Dismiss error"
            >
              <FaTimes className="text-xs" />
            </button>
          </div>
        )}

        {/* Step: Input */}
        {step === 'input' && (
          <div className="space-y-6">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-3.5 py-1 text-xs font-semibold shadow-xs mb-3">
                <FaShieldAlt className="text-emerald-500 text-[10px]" />
                <ShinyText text="Gap Detection • Auto-Tailor • Learning Roadmap" speed={4.5} />
              </div>
              <BlurText
                text="Analyze Your Skill Gap"
                as="h2"
                delay={0.05}
                className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight"
              />
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Paste a job description to see matched skills, prioritize gaps, and generate a custom prep plan.
              </p>
            </div>

            <AnimatedContent distance={14} duration={0.32}>
              <SpotlightCard
                spotlightColor="rgba(14, 165, 233, 0.08)"
                className="bg-white rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200/80 p-6 sm:p-7"
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Job Description */}
                  <div className="lg:col-span-8 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <label htmlFor="jd-input" className="text-base font-bold text-slate-800 flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-100">
                          <FaSearch className="text-xs" />
                        </span>
                        Target Job Description
                      </label>
                      {jdCharCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setJobDescription('')}
                          className="text-xs text-slate-400 hover:text-slate-600 inline-flex items-center gap-1 transition-colors"
                        >
                          <FaTimes className="text-[10px]" /> Clear
                        </button>
                      )}
                    </div>

                    <textarea
                      id="jd-input"
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      onPaste={handleJDPaste}
                      onBlur={handleJDBlur}
                      placeholder="Paste the complete job description here... (Auto-formatted to remove extra spaces)"
                      className="w-full h-64 p-4 border border-slate-200 bg-slate-50/50 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none resize-none text-sm text-slate-800 placeholder:text-slate-400 transition-all"
                    />
                    <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
                      <span>Auto-cleaned on paste to optimize AI token usage</span>
                      <span className="tabular-nums text-slate-400">
                        {jdWordCount} words &middot; {jdCharCount} chars
                      </span>
                    </div>
                  </div>

                  {/* Right: Resume Status */}
                  <div className="lg:col-span-4 lg:pl-6 lg:border-l border-slate-100 flex flex-col">
                    <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-3">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                        <FaFileAlt className="text-xs" />
                      </span>
                      Your Resume
                    </h3>

                    {hasResumeContent ? (
                      <div className="flex-1 flex flex-col justify-between p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
                        <div className="flex items-start gap-3">
                          <FaCheckCircle className="text-emerald-500 text-lg mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-bold text-sm text-emerald-900 truncate">
                              {resume.personalInfo?.fullName || 'Resume Ready'}
                            </p>
                            <p className="text-xs text-emerald-700 mt-0.5">
                              Synced directly from your editor
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5 mt-4">
                          <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                            {resume.skills?.technical?.length || 0} Tech Skills
                          </span>
                          <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                            {resume.experience?.length || 0} Experiences
                          </span>
                          <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                            {resume.projects?.length || 0} Projects
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate('/editor')}
                          className="mt-4 text-xs font-semibold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1 underline"
                        >
                          Edit resume data <FaArrowRight className="text-[10px]" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col justify-center p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                        <div className="flex items-start gap-2.5">
                          <FaExclamationTriangle className="text-amber-500 text-base mt-0.5 shrink-0" />
                          <div>
                            <p className="font-semibold text-sm text-amber-900">No resume data</p>
                            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                              Add your skills and experience in the editor for an accurate gap score.
                            </p>
                            <button
                              type="button"
                              onClick={() => navigate('/editor')}
                              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline"
                            >
                              Go to Editor <FaArrowRight className="text-[10px]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Bar */}
                <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <FaShieldAlt className="text-emerald-500 text-[11px]" />
                    Free-tier AI models &middot; Personal info is protected during tailoring
                  </p>
                  <ClickSpark sparkColor="#0ea5e9" sparkCount={10} sparkRadius={26} className="w-full sm:w-auto">
                    <Magnet magnetStrength={0.16} disabled={!jobDescription.trim() || analyzeReq.isLoading} className="w-full sm:w-auto">
                      <button
                        type="button"
                        onClick={handleAnalyze}
                        disabled={!jobDescription.trim() || analyzeReq.isLoading}
                        className="w-full sm:w-auto btn-primary px-8 py-3.5 text-base font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                      >
                        <FaSearch /> Analyze Skill Gap
                      </button>
                    </Magnet>
                  </ClickSpark>
                </div>
              </SpotlightCard>
            </AnimatedContent>
          </div>
        )}

        {/* Step: Analyzing */}
        {step === 'analyzing' && (
          <AnimatedContent distance={12} duration={0.3}>
            <div className="max-w-lg mx-auto bg-white rounded-2xl shadow-lg border border-slate-200/80 p-10 text-center my-8">
              <div className="mb-4 flex justify-center">
                <PencilLoader />
              </div>
              <div className="text-4xl font-bold text-sky-600 tabular-nums mb-3">
                {Math.round(analysisProgress)}%
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1.5">
                <ShinyText text="Analyzing Your Skills..." speed={3.2} />
              </h2>
              <p className="text-sm text-slate-600">Comparing your resume with job description requirements</p>
            </div>
          </AnimatedContent>
        )}

        {/* Step: Report */}
        {step === 'report' && gapAnalysis && (
          <div className="space-y-6">
            {/* Header */}
            <div className="text-center mb-2">
              <h2 className="text-3xl font-bold text-slate-900 mb-1">
                Gap Analysis Report
              </h2>
              {(gapAnalysis.jobTitle || gapAnalysis.company) && (
                <p className="text-sm text-slate-600">
                  {gapAnalysis.jobTitle} {gapAnalysis.company && `at ${gapAnalysis.company}`}
                </p>
              )}
            </div>

            {/* Match Score Card */}
            <AnimatedContent distance={14} delay={0.03}>
              <SpotlightCard
                spotlightColor="rgba(14, 165, 233, 0.08)"
                className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-7 text-center"
              >
                <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold mb-3 ${matchBadge.pill}`}>
                  {matchBadge.label}
                </span>
                <div className="text-6xl font-bold mb-1 tabular-nums" style={{ color: matchBadge.color }}>
                  <CountUp to={matchScore} suffix="%" duration={0.9} />
                </div>
                <p className="text-sm text-slate-500 mb-5">Overall Match Score</p>
                <div className="max-w-xl mx-auto w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-1000"
                    style={{
                      width: `${Math.min(100, Math.max(0, matchScore))}%`,
                      backgroundColor: matchBadge.color,
                    }}
                  />
                </div>
                {gapAnalysis.estimatedPrepTime && (
                  <p className="mt-4 text-xs font-medium text-slate-500 flex items-center justify-center gap-1.5">
                    <FaClock className="text-sky-500" /> Estimated prep time: {gapAnalysis.estimatedPrepTime}
                  </p>
                )}
              </SpotlightCard>
            </AnimatedContent>

            {/* Skills Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Matched */}
              <AnimatedContent distance={14} delay={0.06}>
                <SpotlightCard
                  spotlightColor="rgba(16, 185, 129, 0.09)"
                  className="h-full bg-white rounded-2xl shadow-sm border border-emerald-200/80 p-5"
                >
                  <h3 className="flex items-center gap-2 text-base font-bold text-emerald-700 mb-4">
                    <FaCheckCircle /> Matched ({gapAnalysis.matchedSkills?.length || 0})
                  </h3>
                  {gapAnalysis.matchedSkills?.length > 0 ? (
                    <div className="space-y-2">
                      {gapAnalysis.matchedSkills.map((skill, i) => (
                        <div key={i} className="flex items-center gap-2 rounded-lg bg-emerald-50/60 border border-emerald-100 px-3 py-2 text-sm">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${skill.confidence === 'strong' ? 'bg-emerald-500' : 'bg-emerald-300'}`} />
                          <span className="font-medium text-slate-800 truncate">{skill.name}</span>
                          <span className="text-emerald-700 text-[11px] font-medium ml-auto capitalize shrink-0">{skill.confidence}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No direct matches detected yet.</p>
                  )}
                </SpotlightCard>
              </AnimatedContent>

              {/* Missing */}
              <AnimatedContent distance={14} delay={0.1}>
                <SpotlightCard
                  spotlightColor="rgba(244, 63, 94, 0.09)"
                  className="h-full bg-white rounded-2xl shadow-sm border border-rose-200/80 p-5"
                >
                  <h3 className="flex items-center gap-2 text-base font-bold text-rose-700 mb-4">
                    <FaTimesCircle /> Missing ({gapAnalysis.missingSkills?.length || 0})
                  </h3>
                  {gapAnalysis.missingSkills?.length > 0 ? (
                    <div className="space-y-2">
                      {gapAnalysis.missingSkills.map((skill, i) => (
                        <div key={i} className="flex items-center gap-2 rounded-lg bg-rose-50/60 border border-rose-100 px-3 py-2 text-sm">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${skill.priority === 'high' ? 'bg-rose-500' : 'bg-amber-400'}`} />
                          <span className="font-medium text-slate-800 truncate">{skill.name}</span>
                          <span className={`text-[10px] font-bold uppercase ml-auto px-2 py-0.5 rounded-full shrink-0 ${
                            skill.priority === 'high' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                          }`}>{skill.priority}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No missing skills found!</p>
                  )}
                </SpotlightCard>
              </AnimatedContent>

              {/* Weak */}
              <AnimatedContent distance={14} delay={0.14}>
                <SpotlightCard
                  spotlightColor="rgba(245, 158, 11, 0.09)"
                  className="h-full bg-white rounded-2xl shadow-sm border border-amber-200/80 p-5"
                >
                  <h3 className="flex items-center gap-2 text-base font-bold text-amber-700 mb-4">
                    <FaExclamationTriangle /> Needs Work ({gapAnalysis.weakSkills?.length || 0})
                  </h3>
                  {gapAnalysis.weakSkills?.length > 0 ? (
                    <div className="space-y-2">
                      {gapAnalysis.weakSkills.map((skill, i) => (
                        <div key={i} className="rounded-lg bg-amber-50/60 border border-amber-100 px-3 py-2 text-sm">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                            <span className="font-medium text-slate-800">{skill.name}</span>
                          </div>
                          <p className="text-xs text-amber-800/80 ml-4 mt-0.5">
                            {skill.currentLevel} → {skill.requiredLevel}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No partial-match skills flagged.</p>
                  )}
                </SpotlightCard>
              </AnimatedContent>
            </div>

            {/* Recommendations */}
            {(() => {
              const recs = Array.isArray(gapAnalysis.recommendations)
                ? gapAnalysis.recommendations
                : typeof gapAnalysis.recommendations === 'string'
                  ? [gapAnalysis.recommendations]
                  : [];
              return recs.length > 0 ? (
                <div className="bg-sky-50/80 rounded-2xl p-6 border border-sky-200/80">
                  <h3 className="font-bold text-sky-900 mb-3 text-base">💡 Recommendations</h3>
                  <AnimatedList
                    items={recs}
                    className="space-y-2"
                    renderItem={(rec) => (
                      <div className="flex items-start gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-sm text-slate-700 border border-sky-100 shadow-xs">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>{typeof rec === 'string' ? rec : rec.text || JSON.stringify(rec)}</span>
                      </div>
                    )}
                  />
                </div>
              ) : null;
            })()}

            {/* Auto-Tailor Resume Card */}
            <SpotlightCard
              spotlightColor="rgba(147, 51, 234, 0.1)"
              className="bg-gradient-to-r from-indigo-50/90 via-white to-purple-50/90 border border-indigo-200/80 rounded-2xl p-6 shadow-sm"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-bold flex items-center gap-2 text-indigo-950 mb-1.5">
                    <FaMagic className="text-purple-500" />
                    Auto-Tailor Your Resume
                  </h3>
                  <p className="text-slate-600 text-sm leading-relaxed">
                    Run our 5-agent pipeline to align your summary and experience bullets with this JD — highlighting gaps like{' '}
                    <span className="font-semibold text-indigo-700">{gapAnalysis.missingSkills?.[0]?.name || 'key skills'}</span>{' '}
                    while strictly protecting your personal info.
                  </p>
                </div>
                <ClickSpark sparkColor="#7c3aed" sparkCount={8} className="shrink-0 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={handleAutoTailor}
                    disabled={tailorReq.isLoading}
                    className={`w-full md:w-auto py-3 px-6 rounded-xl font-bold text-sm text-white shadow-md transition-all flex items-center justify-center gap-2 ${
                      tailorReq.isLoading
                        ? 'bg-slate-400 cursor-not-allowed'
                        : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/25 hover:shadow-lg'
                    }`}
                  >
                    {tailorReq.isLoading ? (
                      <>
                        <FaSpinner className="animate-spin" />
                        Tailoring...
                      </>
                    ) : (
                      <>
                        <FaEdit />
                        Apply Tailored Resume
                      </>
                    )}
                  </button>
                </ClickSpark>
              </div>
            </SpotlightCard>

            {/* Generate Roadmap Button */}
            <ClickSpark sparkColor="#6366f1" sparkCount={12} sparkRadius={30} className="w-full">
              <Magnet magnetStrength={0.1} className="w-full">
                <button
                  type="button"
                  onClick={() => setStep('profile')}
                  className="w-full py-4 text-base sm:text-lg font-bold flex items-center justify-center gap-2.5 rounded-xl text-white bg-gradient-to-r from-sky-600 via-indigo-600 to-purple-600 hover:from-sky-700 hover:via-indigo-700 hover:to-purple-700 shadow-lg shadow-indigo-500/30 hover:shadow-xl transition-all"
                >
                  <FaRocket />
                  <span>Generate Practice Roadmap</span>
                </button>
              </Magnet>
            </ClickSpark>
          </div>
        )}

        {/* Step: Learner Profile */}
        {step === 'profile' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-4">
              <h2 className="text-3xl font-bold text-slate-900 mb-1.5">
                Customize Your Roadmap
              </h2>
              <p className="text-sm text-slate-600">
                Tell us about your pace and preferences so we can schedule your prep
              </p>
            </div>

            <SpotlightCard
              spotlightColor="rgba(14, 165, 233, 0.07)"
              className="bg-white rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200/80 p-6 sm:p-7 space-y-6"
            >
              {/* Hours per day */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
                  🕐 Available Time (hours/day)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[1, 2, 4, 6].map(h => (
                    <button
                      type="button"
                      key={h}
                      onClick={() => setLearnerProfile(p => ({ ...p, hoursPerDay: h }))}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                        learnerProfile.hoursPerDay === h
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {h} hr{h > 1 ? 's' : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Learning Speed */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
                  📈 Learning Speed
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['slow', 'moderate', 'fast'].map(speed => (
                    <button
                      type="button"
                      key={speed}
                      onClick={() => setLearnerProfile(p => ({ ...p, learningSpeed: speed }))}
                      className={`py-2.5 rounded-xl text-sm font-semibold border capitalize transition-all ${
                        learnerProfile.learningSpeed === speed
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Days */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
                  🎯 Target Timeline
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[14, 30, 60, 90].map(days => (
                    <button
                      type="button"
                      key={days}
                      onClick={() => setLearnerProfile(p => ({ ...p, targetDays: days }))}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                        learnerProfile.targetDays === days
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {days < 30 ? `${days} days` : `${days / 30} mo`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Style */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5">
                  📚 Preferred Learning Style
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { value: 'video', label: '🎥 Video + Practice' },
                    { value: 'reading', label: '📖 Reading + Practice' },
                    { value: 'practice', label: '⚡ Just Practice' },
                    { value: 'mixed', label: '🔀 Mix of Everything' }
                  ].map(style => (
                    <button
                      type="button"
                      key={style.value}
                      onClick={() => setLearnerProfile(p => ({ ...p, preferredStyle: style.value }))}
                      className={`py-3 px-3 rounded-xl text-sm font-semibold border transition-all ${
                        learnerProfile.preferredStyle === style.value
                          ? 'bg-sky-600 border-sky-600 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Languages */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                  🌐 Video Language Preferences
                </label>
                <p className="text-xs text-slate-500 mb-2.5">
                  Select all languages you&apos;re comfortable with (multiple allowed)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { value: 'english', label: 'English', flag: '🇺🇸' },
                    { value: 'hindi', label: 'Hindi', flag: '🇮🇳' },
                    { value: 'tamil', label: 'Tamil', flag: '🇮🇳' },
                    { value: 'telugu', label: 'Telugu', flag: '🇮🇳' },
                    { value: 'spanish', label: 'Spanish', flag: '🇪🇸' },
                    { value: 'portuguese', label: 'Portuguese', flag: '🇧🇷' },
                    { value: 'arabic', label: 'Arabic', flag: '🇸🇦' },
                    { value: 'japanese', label: 'Japanese', flag: '🇯🇵' }
                  ].map(lang => {
                    const isSelected = learnerProfile.preferredLanguages?.includes(lang.value)
                    return (
                      <label
                        key={lang.value}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all border ${
                          isSelected
                            ? 'bg-sky-50 border-sky-400 text-sky-800 shadow-xs'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            setLearnerProfile(p => {
                              const current = p.preferredLanguages || ['english']
                              if (current.includes(lang.value)) {
                                const filtered = current.filter(l => l !== lang.value)
                                return { ...p, preferredLanguages: filtered.length > 0 ? filtered : ['english'] }
                              } else {
                                return { ...p, preferredLanguages: [...current, lang.value] }
                              }
                            })
                          }}
                          className="w-3.5 h-3.5 accent-sky-600 rounded"
                        />
                        <span className="text-base">{lang.flag}</span>
                        <span className="text-xs font-semibold">{lang.label}</span>
                      </label>
                    )
                  })}
                </div>
                {learnerProfile.preferredLanguages?.length > 1 && (
                  <p className="text-xs text-sky-600 font-medium mt-2">
                    ✨ Videos from {learnerProfile.preferredLanguages.length} language communities will be suggested
                  </p>
                )}
              </div>
            </SpotlightCard>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('report')}
                className="flex-1 btn-secondary py-3.5 flex items-center justify-center gap-2"
              >
                <FaArrowLeft className="text-xs" /> Back
              </button>
              <ClickSpark sparkColor="#0ea5e9" sparkCount={10} className="flex-1">
                <button
                  type="button"
                  onClick={handleGenerateRoadmap}
                  className="w-full btn-primary py-3.5 font-bold flex items-center justify-center gap-2"
                >
                  <FaRocket /> Generate Roadmap
                </button>
              </ClickSpark>
            </div>
          </div>
        )}

        {/* Step: Generating */}
        {step === 'generating' && (
          <AnimatedContent distance={12} duration={0.3}>
            <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-lg border border-slate-200/80 p-8 sm:p-10 text-center my-6">
              <div className="flex justify-center mb-6">
                <BanterLoader />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-1.5">
                <ShinyText text="Generating Your Roadmap" speed={3.2} />
              </h2>
              <p className="text-sm text-slate-600 mb-7">{streamStatus || 'Building week-by-week plan...'}</p>

              {/* Progress Bar */}
              <div className="mb-7">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Progress</span>
                  <span className="text-lg font-bold text-sky-600 tabular-nums">{Math.round(streamProgress)}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3.5 overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-500 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(100, Math.max(0, streamProgress))}%` }}
                  />
                  <Motion.div
                    aria-hidden="true"
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
                    className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent"
                  />
                </div>
              </div>

              {/* Weeks Preview */}
              {weeks.length > 0 && (
                <AnimatedList
                  items={weeks}
                  className="text-left space-y-2"
                  renderItem={(week) => (
                    <div className="flex items-center gap-3 p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-xl text-sm">
                      <FaCheckCircle className="text-emerald-500 shrink-0" />
                      <span className="font-medium text-slate-800">Week {week.weekNumber}: {week.focus}</span>
                    </div>
                  )}
                />
              )}
            </div>
          </AnimatedContent>
        )}

        {/* Step: Roadmap */}
        {step === 'roadmap' && roadmap && (
          <div className="space-y-6">
            {/* Header */}
            <SpotlightCard
              spotlightColor="rgba(14, 165, 233, 0.08)"
              className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 mb-1">
                    🗺️ Your Practice Roadmap
                  </h2>
                  <p className="text-sm text-slate-600">
                    {roadmap.targetJob} • {roadmap.totalWeeks} weeks • ~{roadmap.totalHours} hours
                  </p>
                </div>
                <div className="flex items-baseline gap-1.5 rounded-xl bg-sky-50 border border-sky-200 px-4 py-2">
                  <span className="text-3xl font-bold text-sky-700 tabular-nums">
                    <CountUp to={roadmap.totalWeeks || 0} duration={0.7} />
                  </span>
                  <span className="text-xs font-semibold text-sky-600 uppercase">weeks</span>
                </div>
              </div>
            </SpotlightCard>

            {/* Weeks */}
            <div className="space-y-4">
              {roadmap.weeks?.map((week, i) => (
                <AnimatedContent key={i} trigger="inView" delay={Math.min(i * 0.05, 0.25)} distance={14}>
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 overflow-hidden">
                    <div className="bg-gradient-to-r from-sky-600 to-indigo-600 text-white px-6 py-4">
                      <h3 className="text-lg font-bold">Week {week.weekNumber}: {week.focus}</h3>
                      <p className="text-xs text-sky-100 mt-0.5">{week.totalHours} hours • {week.skills?.join(', ')}</p>
                    </div>

                    <div className="p-6 grid md:grid-cols-2 gap-6">
                      {/* Learn */}
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-2">
                          📚 Learn ({week.learn?.hours} hrs)
                        </h4>
                        <ul className="space-y-1.5 text-sm text-slate-600">
                          {week.learn?.topics?.map((topic, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-sky-500 shrink-0" />
                              <span>{topic}</span>
                            </li>
                          ))}
                        </ul>

                        {week.learn?.resources && (
                          <div className="mt-4 space-y-3">
                            {week.learn.resources.videos?.length > 0 && (
                              <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">
                                  📺 Videos ({week.learn.resources.videos.length})
                                </p>
                                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                  {week.learn.resources.videos.map((vid, j) => (
                                    <a
                                      key={j}
                                      href={vid.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block p-2.5 bg-slate-50 border border-slate-200/70 rounded-xl text-sm hover:bg-sky-50/50 hover:border-sky-200 transition"
                                    >
                                      <div className="flex items-start gap-2">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                                          vid.level === 'beginner' ? 'bg-emerald-100 text-emerald-700' :
                                          vid.level === 'intermediate' ? 'bg-amber-100 text-amber-700' :
                                          'bg-rose-100 text-rose-700'
                                        }`}>
                                          {vid.level || 'video'}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-semibold text-xs text-sky-700 truncate">{vid.title}</p>
                                          <p className="text-[11px] text-slate-500 mt-0.5">
                                            {vid.channel && `${vid.channel} • `}{vid.duration}{vid.views && ` • ${vid.views}`}
                                          </p>
                                        </div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(week.learn.resources.docs?.length > 0 || week.learn.resources.courses?.length > 0) && (
                              <div className="flex gap-4 flex-wrap">
                                {week.learn.resources.docs?.length > 0 && (
                                  <div className="flex-1 min-w-32">
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">📄 Docs</p>
                                    {week.learn.resources.docs.slice(0, 2).map((doc, j) => (
                                      <a
                                        key={j}
                                        href={doc.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block text-xs text-sky-600 hover:underline truncate"
                                      >
                                        {doc.title}
                                      </a>
                                    ))}
                                  </div>
                                )}
                                {week.learn.resources.courses?.length > 0 && (
                                  <div className="flex-1 min-w-32">
                                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-1">🎓 Courses</p>
                                    {week.learn.resources.courses.slice(0, 2).map((course, j) => (
                                      <a
                                        key={j}
                                        href={course.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="block text-xs text-sky-600 hover:underline truncate"
                                      >
                                        {course.title} {course.platform && `(${course.platform})`}
                                      </a>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}

                            {Array.isArray(week.learn.resources) && week.learn.resources.length > 0 && (
                              <div>
                                <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wide mb-2">📚 Resources</p>
                                <div className="space-y-2">
                                  {week.learn.resources.map((res, j) => (
                                    <a
                                      key={j}
                                      href={res.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block p-2.5 bg-slate-50 border border-slate-200/70 rounded-xl text-sm hover:bg-sky-50/50 hover:border-sky-200 transition"
                                    >
                                      <div className="flex items-start gap-2">
                                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase shrink-0 ${
                                          res.type === 'video' ? 'bg-rose-100 text-rose-700' :
                                          res.type === 'docs' ? 'bg-sky-100 text-sky-700' :
                                          'bg-purple-100 text-purple-700'
                                        }`}>
                                          {res.type || 'link'}
                                        </span>
                                        <div className="flex-1 min-w-0">
                                          <p className="font-semibold text-xs text-sky-700 truncate">{res.title}</p>
                                          {(res.views || res.duration) && (
                                            <p className="text-[11px] text-slate-500 mt-0.5">
                                              {res.duration}{res.views && ` • ${res.views}`}
                                            </p>
                                          )}
                                        </div>
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Practice */}
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 mb-3 flex items-center gap-2">
                          🛠️ Practice ({week.practice?.hours} hrs)
                        </h4>
                        <div className="space-y-3">
                          {week.practice?.projects?.map((project, j) => (
                            <div key={j} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 border-l-4 border-l-sky-500">
                              <p className="font-semibold text-sm text-slate-800">{project.name}</p>
                              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{project.description}</p>
                              {project.expectedErrors?.length > 0 && (
                                <p className="text-xs text-rose-600 mt-2 flex items-center gap-1">
                                  <FaExclamationTriangle className="flex-shrink-0 text-[11px]" /> Expected: {project.expectedErrors.slice(0, 2).join(', ')}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {week.validation?.length > 0 && (
                      <div className="px-6 pb-5 pt-2 border-t border-slate-100">
                        <h4 className="font-bold text-xs uppercase tracking-wide text-slate-500 mb-2 flex items-center gap-1.5">
                          <FaCheckCircle className="text-emerald-500" /> Validation Milestones
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {week.validation.map((v, j) => (
                            <span key={j} className="px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-full">
                              {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </AnimatedContent>
              ))}
            </div>

            {/* Modification Chat */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6 no-print">
              <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2 text-base">
                <FaEdit className="text-sky-500" /> Modify Your Roadmap
              </h3>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={modifyRequest}
                  onChange={(e) => setModifyRequest(e.target.value)}
                  placeholder="e.g., 'Push Kubernetes to week 2' or 'Make React harder'"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none"
                  onKeyDown={(e) => e.key === 'Enter' && handleModifyRoadmap()}
                />
                <button
                  type="button"
                  onClick={handleModifyRoadmap}
                  disabled={modifyReqAI.isLoading || !modifyRequest.trim()}
                  className="btn-primary px-6 py-2.5 flex items-center justify-center gap-2 text-sm font-semibold shrink-0"
                >
                  {modifyReqAI.isLoading ? <FaSpinner className="animate-spin" /> : <FaPaperPlane className="text-xs" />}
                  Apply
                </button>
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Examples: &ldquo;I have less time&rdquo;, &ldquo;Skip Docker, I know it&rdquo;, &ldquo;Add more practice for React&rdquo;
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 no-print">
              <button
                type="button"
                onClick={() => setStep('input')}
                className="flex-1 btn-secondary py-3.5 flex items-center justify-center gap-2"
              >
                <FaRedo className="text-xs" /> Analyze Another JD
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 btn-primary py-3.5 flex items-center justify-center gap-2"
              >
                <FaPrint className="text-xs" /> Export / Print
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitConfirm && (
          <Motion.div
            key="exit-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => { if (e.target === e.currentTarget) cancelExit() }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 no-print"
          >
            <Motion.div
              key="exit-dialog"
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FaExclamationTriangle className="text-amber-500" />
                  Leave Analysis?
                </h3>
                <button
                  type="button"
                  onClick={cancelExit}
                  className="p-1.5 hover:bg-slate-100 rounded-lg transition text-slate-400 hover:text-slate-600"
                  aria-label="Close modal"
                >
                  <FaTimes />
                </button>
              </div>

              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                You have unsaved progress in your skill gap analysis. If you leave now, your
                {gapAnalysis && ' analysis results'}
                {roadmap && ' and generated roadmap'}
                {' '}will be lost.
              </p>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={cancelExit}
                  className="flex-1 py-2.5 px-4 bg-sky-600 text-white text-sm font-bold rounded-xl hover:bg-sky-700 transition"
                >
                  Stay &amp; Continue
                </button>
                <button
                  type="button"
                  onClick={confirmExit}
                  className="flex-1 py-2.5 px-4 bg-slate-100 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-200 transition"
                >
                  Leave Anyway
                </button>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  )
}

export default SkillGapAnalyzer
