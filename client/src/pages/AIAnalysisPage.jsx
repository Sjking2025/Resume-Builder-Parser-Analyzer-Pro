import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaHome,
  FaRobot,
  FaUpload,
  FaSpinner,
  FaEdit,
  FaFileAlt,
  FaDownload,
  FaCheckCircle,
  FaExclamationTriangle,
  FaTimes,
  FaArrowRight,
  FaShieldAlt,
} from 'react-icons/fa'
import useResumeStore from '../store/useResumeStore'
import { API_ENDPOINTS } from '../config/api'
import { useAIRequest } from '../hooks/useAIRequest'
import ATSScoreCard from '../components/ai/ATSScoreCard'
import SkillGapAnalysis from '../components/ai/SkillGapAnalysis'
import ImprovementSuggestions from '../components/ai/ImprovementSuggestions'
import JDMatcher from '../components/ai/JDMatcher'
import CareerGuidance from '../components/ai/CareerGuidance'
import AnalysisProgress from '../components/ai/AnalysisProgress'
import PreflightIndicator from '../components/ai/PreflightIndicator'
import {
  SpotlightCard,
  BlurText,
  ShinyText,
  Magnet,
  ClickSpark,
  AnimatedContent,
} from '../components/reactbits'

const AIAnalysisPage = () => {
  const navigate = useNavigate()
  const { resume } = useResumeStore()
  
  // Analysis state
  const { execute, isLoading: isAnalyzing, error, setError, preflightState } = useAIRequest()
  const [analysisResult, setAnalysisResult] = useState(null)
  
  // Input state
  const [jobDescription, setJobDescription] = useState('')
  const [inputMode, setInputMode] = useState('editor') // 'editor' or 'upload'
  const [uploadedFile, setUploadedFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  
  // Check if resume has content
  const hasResumeContent = resume.personalInfo?.fullName || 
    resume.experience?.length > 0 || 
    resume.education?.length > 0 ||
    resume.projects?.length > 0

  const validateAndSetFile = useCallback((file) => {
    if (!file) return
    if (file.type !== 'application/pdf') {
      setError('Please upload a PDF file')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('PDF exceeds the 10MB file size limit')
      return
    }
    setUploadedFile(file)
    setError(null)
  }, [setError])

  // Handle file upload
  const handleFileUpload = useCallback((event) => {
    validateAndSetFile(event.target.files?.[0])
  }, [validateAndSetFile])

  const handleDrop = useCallback((event) => {
    event.preventDefault()
    setIsDragging(false)
    validateAndSetFile(event.dataTransfer.files?.[0])
  }, [validateAndSetFile])

  // Analyze resume
  const handleAnalyze = async () => {
    setError(null)
    
    try {
      let result
      
      if (inputMode === 'upload' && uploadedFile) {
        // Upload PDF for analysis
        const formData = new FormData()
        formData.append('file', uploadedFile)
        if (jobDescription) {
          formData.append('job_description', jobDescription)
        }
        
        result = await execute(API_ENDPOINTS.analyzePdf, {
          method: 'POST',
          body: formData
        })
      } else {
        // Use resume data from editor
        result = await execute(API_ENDPOINTS.analyze, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resume_data: resume,
            job_description: jobDescription || null
          })
        })
      }
      
      if (!result) return; // aborted
      setAnalysisResult(result)
    } catch (err) {
      console.error('Analysis error:', err)
      // Error handled by hook
    }
  }

  // Export analysis as formatted text
  const handleExportAnalysis = () => {
    if (!analysisResult) return

    const date = new Date().toLocaleDateString()
    const time = new Date().toLocaleTimeString()
    
    let exportText = `
================================================================================
                         AI RESUME ANALYSIS REPORT
================================================================================
Generated: ${date} at ${time}
Powered by CrewAI + Google Gemini 3.8 Flash (Free Tier)

================================================================================
1. RESUME OVERVIEW
================================================================================
${analysisResult.resume_overview || 'No overview available'}

================================================================================
2. ATS COMPATIBILITY SCORE
================================================================================
Overall Score: ${analysisResult.ats_score}/100

Score Breakdown:
  - Keyword Match:       ${analysisResult.ats_breakdown?.keyword_match || 0}/100 (35% weight)
  - Experience Relevance: ${analysisResult.ats_breakdown?.experience_relevance || 0}/100 (25% weight)
  - Formatting Score:    ${analysisResult.ats_breakdown?.formatting_score || 0}/100 (20% weight)
  - Skill Coverage:      ${analysisResult.ats_breakdown?.skill_coverage || 0}/100 (10% weight)
  - Language Quality:    ${analysisResult.ats_breakdown?.language_quality || 0}/100 (10% weight)

${analysisResult.ats_explanation || ''}

================================================================================
3. SKILL & KEYWORD MATCH ANALYSIS
================================================================================

STRENGTHS:
${(analysisResult.strengths || []).map((s, i) => `  ${i + 1}. ${s}`).join('\n') || '  No strengths identified'}

WEAKNESSES:
${(analysisResult.weaknesses || []).map((w, i) => `  ${i + 1}. ${w}`).join('\n') || '  No weaknesses identified'}

MATCHED KEYWORDS:
${(analysisResult.matched_keywords || []).map(k => `  • ${k}`).join('\n') || '  None identified'}

MISSING KEYWORDS:
${(analysisResult.missing_keywords || []).map(k => `  • ${k}`).join('\n') || '  None identified'}

SKILL GAPS:
${(analysisResult.skill_gaps || []).map(g => `  • ${g.skill} (${g.importance})\n    Recommendation: ${g.recommendation}`).join('\n\n') || '  No skill gaps identified'}

================================================================================
4. EXPERIENCE QUALITY REVIEW
================================================================================

BULLET POINT IMPROVEMENTS:
${(analysisResult.bullet_improvements || []).map((imp, i) => `
  ${i + 1}. [${imp.section || 'General'}]
     Original: "${imp.original}"
     Improved: "${imp.improved}"
     Reason: ${imp.reason}
`).join('\n') || '  No improvements suggested'}

================================================================================
5. CAREER GROWTH RECOMMENDATIONS
================================================================================

${analysisResult.career_guidance || 'No career guidance available'}

RECOMMENDED SKILLS TO LEARN:
${(analysisResult.recommended_skills || []).map((s, i) => `  ${i + 1}. ${s}`).join('\n') || '  None recommended'}

RECOMMENDED CERTIFICATIONS:
${(analysisResult.recommended_certifications || []).map((c, i) => `  ${i + 1}. ${c}`).join('\n') || '  None recommended'}

PROJECT IDEAS:
${(analysisResult.project_ideas || []).map((p, i) => `  ${i + 1}. ${p}`).join('\n') || '  None suggested'}

================================================================================
6. TOP 5 PRIORITIZED ACTIONS
================================================================================
${(analysisResult.top_5_priorities || []).map((p, i) => `  ${i + 1}. ${p}`).join('\n') || '  No priority actions identified'}

${analysisResult.jd_match_percentage ? `
================================================================================
7. JOB DESCRIPTION MATCH
================================================================================
Match Percentage: ${analysisResult.jd_match_percentage}%

${analysisResult.jd_match_details || ''}
` : ''}

================================================================================
                              END OF REPORT
================================================================================
`

    // Create and download file
    const blob = new Blob([exportText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `resume-analysis-${date.replace(/\//g, '-')}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const isAnalyzeDisabled =
    isAnalyzing ||
    (inputMode === 'editor' && !hasResumeContent) ||
    (inputMode === 'upload' && !uploadedFile)

  return (
    <>
    <PreflightIndicator preflightState={preflightState} />
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-50/80 pb-28">
      {/* Analysis Progress Overlay */}
      <AnalysisProgress isAnalyzing={isAnalyzing} />

      {/* Header */}
      <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-6 py-3.5">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="text-slate-600 hover:text-sky-600 transition-colors flex items-center gap-2 text-sm font-medium"
              >
                <FaHome /> Home
              </button>
              <div className="h-5 w-px bg-slate-200" />
              <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-sky-500 bg-clip-text text-transparent flex items-center gap-2">
                <FaRobot className="text-indigo-500" /> AI Resume Analysis
              </h1>
            </div>
            <button
              type="button"
              onClick={() => navigate('/editor')}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50/50 transition-all text-sm font-semibold flex items-center gap-2 shadow-xs"
            >
              <FaEdit className="text-xs" /> Edit Resume
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-screen-xl mx-auto px-6 pt-8 pb-4">
        {/* Compact Intro Banner */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-3.5 py-1 text-xs font-semibold shadow-xs mb-3">
            <FaShieldAlt className="text-emerald-500 text-[10px]" />
            <ShinyText text="Multi-Agent ATS Audit • Free-Tier AI Models" speed={4.5} />
          </div>
          <BlurText
            text="Analyze & Score Your Resume"
            as="h2"
            delay={0.05}
            className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight"
          />
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Get an ATS compatibility breakdown, keyword gaps, and copyable bullet rewrites in under a minute.
          </p>
        </div>

        {/* Unified 2-Column Setup Card (no nested double card!) */}
        <AnimatedContent distance={14} duration={0.32}>
          <SpotlightCard
            spotlightColor="rgba(99, 102, 241, 0.08)"
            className="bg-white rounded-2xl shadow-lg shadow-slate-200/60 border border-slate-200/80 p-6 sm:p-7 mb-8"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Resume Source */}
              <div className="lg:col-span-5 flex flex-col">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
                    <FaFileAlt className="text-xs" />
                  </span>
                  Resume Source
                </h3>

                {/* Mode Toggle */}
                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <button
                    type="button"
                    onClick={() => setInputMode('editor')}
                    className={`relative p-3.5 rounded-xl border-2 transition-all text-left ${
                      inputMode === 'editor'
                        ? 'border-sky-500 bg-sky-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    {inputMode === 'editor' && (
                      <FaCheckCircle className="absolute top-2.5 right-2.5 text-sky-500 text-xs" />
                    )}
                    <FaFileAlt
                      className={`text-lg mb-2 ${
                        inputMode === 'editor' ? 'text-sky-600' : 'text-slate-400'
                      }`}
                    />
                    <p
                      className={`font-semibold text-sm leading-tight ${
                        inputMode === 'editor' ? 'text-sky-800' : 'text-slate-700'
                      }`}
                    >
                      Current Resume
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">From editor</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setInputMode('upload')}
                    className={`relative p-3.5 rounded-xl border-2 transition-all text-left ${
                      inputMode === 'upload'
                        ? 'border-sky-500 bg-sky-50/70 shadow-xs'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    {inputMode === 'upload' && (
                      <FaCheckCircle className="absolute top-2.5 right-2.5 text-sky-500 text-xs" />
                    )}
                    <FaUpload
                      className={`text-lg mb-2 ${
                        inputMode === 'upload' ? 'text-sky-600' : 'text-slate-400'
                      }`}
                    />
                    <p
                      className={`font-semibold text-sm leading-tight ${
                        inputMode === 'upload' ? 'text-sky-800' : 'text-slate-700'
                      }`}
                    >
                      Upload PDF
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1">External file</p>
                  </button>
                </div>

                {/* Source Details */}
                <div className="flex-1 flex flex-col">
                  {inputMode === 'upload' ? (
                    <label
                      onDragOver={(e) => {
                        e.preventDefault()
                        setIsDragging(true)
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={handleDrop}
                      className={`flex-1 min-h-[140px] flex flex-col items-center justify-center p-5 border-2 border-dashed rounded-xl transition-all cursor-pointer text-center ${
                        isDragging
                          ? 'border-sky-500 bg-sky-50'
                          : uploadedFile
                            ? 'border-emerald-300 bg-emerald-50/50'
                            : 'border-slate-300 bg-slate-50/50 hover:border-sky-400 hover:bg-sky-50/30'
                      }`}
                    >
                      <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      {uploadedFile ? (
                        <div className="w-full">
                          <FaFileAlt className="text-3xl mx-auto mb-2 text-emerald-500" />
                          <p className="font-semibold text-sm text-emerald-800 truncate px-2">
                            {uploadedFile.name}
                          </p>
                          <p className="text-[11px] text-emerald-600 mt-0.5">
                            {(uploadedFile.size / 1024).toFixed(0)} KB &middot; Ready to analyze
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault()
                              e.stopPropagation()
                              setUploadedFile(null)
                            }}
                            className="mt-2.5 inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:text-red-600 hover:border-red-200 transition-colors"
                          >
                            <FaTimes className="text-[9px]" /> Remove
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-slate-200 shadow-xs mb-2.5">
                            <FaUpload className="text-slate-400" />
                          </div>
                          <p className="text-sm font-medium text-slate-700">
                            Drop your PDF here or <span className="text-sky-600 underline">browse</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-1">PDF only &middot; Max 10MB</p>
                        </>
                      )}
                    </label>
                  ) : hasResumeContent ? (
                    <div className="flex-1 min-h-[140px] flex flex-col justify-between p-4 rounded-xl bg-emerald-50/60 border border-emerald-200/80">
                      <div className="flex items-start gap-3">
                        <FaCheckCircle className="text-emerald-500 text-lg mt-0.5 shrink-0" />
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-emerald-900 truncate">
                            {resume.personalInfo?.fullName || 'Unnamed Resume'}
                          </p>
                          <p className="text-xs text-emerald-700 mt-0.5">
                            Ready for multi-agent ATS analysis
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                          {resume.experience?.length || 0} Experiences
                        </span>
                        <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                          {resume.projects?.length || 0} Projects
                        </span>
                        <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                          {resume.skills?.technical?.length || 0} Tech Skills
                        </span>
                        <span className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                          {resume.education?.length || 0} Education
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex-1 min-h-[140px] flex flex-col items-start justify-center p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                      <div className="flex items-start gap-2.5">
                        <FaExclamationTriangle className="text-amber-500 text-base mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold text-sm text-amber-900">No resume data yet</p>
                          <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                            Create your resume in the editor or switch to <strong>Upload PDF</strong> to analyze an existing file.
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate('/editor')}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950 underline"
                          >
                            Open Resume Editor <FaArrowRight className="text-[10px]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right: Embedded JD Matcher (seamless, no nested shadow) */}
              <div className="lg:col-span-7 lg:pl-6 lg:border-l border-slate-100">
                <JDMatcher
                  embedded
                  jobDescription={jobDescription}
                  setJobDescription={setJobDescription}
                  matchPercentage={analysisResult?.jd_match_percentage}
                  matchDetails={analysisResult?.jd_match_details}
                  tailoredSummary={null}
                  isLoading={isAnalyzing}
                />
              </div>
            </div>

            {/* Action Row */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <FaShieldAlt className="text-emerald-500 text-[11px]" />
                Powered by free-tier Gemini &amp; OpenRouter models &middot; Zero storage
              </p>

              <ClickSpark sparkColor="#0ea5e9" sparkCount={10} sparkRadius={26} className="w-full sm:w-auto">
                <Magnet magnetStrength={0.16} disabled={isAnalyzeDisabled} className="w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzeDisabled}
                    className="w-full sm:w-auto btn-primary px-8 py-3.5 text-base font-bold flex items-center justify-center gap-2.5 shadow-lg shadow-sky-500/20 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {isAnalyzing ? (
                      <>
                        <FaSpinner className="animate-spin" /> Analyzing Resume...
                      </>
                    ) : (
                      <>
                        <FaRobot /> Analyze Resume with AI
                      </>
                    )}
                  </button>
                </Magnet>
              </ClickSpark>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2.5">
                <FaExclamationTriangle className="mt-0.5 shrink-0 text-red-500" />
                <span className="flex-1">{error}</span>
                <button
                  type="button"
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600 p-0.5"
                  aria-label="Dismiss error"
                >
                  <FaTimes className="text-xs" />
                </button>
              </div>
            )}
          </SpotlightCard>
        </AnimatedContent>

        {/* Analysis Results */}
        {analysisResult && (
          <div className="space-y-6">
            {/* Results Header */}
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Analysis Results</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Review your score breakdown, skill gaps, and rewrite suggestions below
                </p>
              </div>
              <ClickSpark sparkColor="#0ea5e9" sparkCount={8}>
                <button
                  type="button"
                  onClick={handleExportAnalysis}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-sky-300 hover:text-sky-700 hover:bg-sky-50/50 transition-all text-sm font-semibold flex items-center gap-2 shadow-xs"
                >
                  <FaDownload className="text-xs" /> Export Report
                </button>
              </ClickSpark>
            </div>

            {/* ATS Score */}
            <AnimatedContent delay={0.04} distance={14}>
              <ATSScoreCard
                score={analysisResult.ats_score}
                breakdown={analysisResult.ats_breakdown}
                explanation={analysisResult.ats_explanation}
              />
            </AnimatedContent>

            {/* Skill Gap Analysis */}
            <AnimatedContent delay={0.08} distance={14}>
              <SkillGapAnalysis
                matchedSkills={analysisResult.matched_keywords}
                missingSkills={analysisResult.missing_keywords}
                skillGaps={analysisResult.skill_gaps}
                matchedKeywords={analysisResult.matched_keywords}
                missingKeywords={analysisResult.missing_keywords}
              />
            </AnimatedContent>

            {/* Improvement Suggestions */}
            <AnimatedContent delay={0.12} distance={14}>
              <ImprovementSuggestions
                improvements={analysisResult.bullet_improvements}
                strengths={analysisResult.strengths}
                weaknesses={analysisResult.weaknesses}
              />
            </AnimatedContent>

            {/* Career Guidance */}
            <AnimatedContent delay={0.16} distance={14}>
              <CareerGuidance
                careerGuidance={analysisResult.career_guidance}
                recommendedSkills={analysisResult.recommended_skills}
                recommendedCertifications={analysisResult.recommended_certifications}
                projectIdeas={analysisResult.project_ideas}
              />
            </AnimatedContent>

            {/* Resume Overview */}
            {analysisResult.resume_overview && (
              <AnimatedContent delay={0.2} distance={14}>
                <SpotlightCard
                  spotlightColor="rgba(14, 165, 233, 0.08)"
                  className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
                >
                  <h3 className="text-xl font-bold text-slate-900 mb-3">Resume Overview</h3>
                  <div className="text-sm leading-relaxed text-slate-600 whitespace-pre-wrap">
                    {analysisResult.resume_overview}
                  </div>
                </SpotlightCard>
              </AnimatedContent>
            )}
          </div>
        )}

        {/* Empty State */}
        {!analysisResult && !isAnalyzing && (
          <AnimatedContent delay={0.1} distance={12}>
            <div className="rounded-2xl border border-dashed border-slate-300/80 bg-white/60 backdrop-blur-xs py-12 px-6 text-center">
              <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-100 to-indigo-100 text-indigo-500">
                <FaRobot className="text-2xl" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">Ready to Analyze Your Resume</h3>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Choose your resume source above, optionally paste a job description, and run the multi-agent ATS audit.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-medium text-slate-500">
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1">ATS Score &amp; Breakdown</span>
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1">Keyword Gap Map</span>
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1">Copyable Bullet Rewrites</span>
                <span className="rounded-full bg-white border border-slate-200 px-3 py-1">Career Growth Tips</span>
              </div>
            </div>
          </AnimatedContent>
        )}
      </main>
    </div>
    </>
  )
}

export default AIAnalysisPage
