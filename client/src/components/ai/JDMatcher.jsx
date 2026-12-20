import React from 'react'
import { FaBriefcase, FaSpinner, FaMagic, FaTimesCircle, FaTimes } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import useResumeStore from '../../store/useResumeStore'
import { API_ENDPOINTS } from '../../config/api'
import { useAIRequest } from '../../hooks/useAIRequest'
import { CountUp } from '../reactbits'

/**
 * JD Matcher Component
 * Supports `embedded` mode to avoid nested double-card shadows inside AIAnalysisPage.
 */
const JDMatcher = ({
  jobDescription,
  setJobDescription,
  matchPercentage,
  matchDetails,
  tailoredSummary,
  isLoading,
  embedded = false,
}) => {
  const navigate = useNavigate()
  const { resume, loadResume } = useResumeStore()
  const { execute, isLoading: isTailoring, error: tailorError } = useAIRequest()

  const handleAutoTailor = async () => {
    if (!jobDescription || !resume) return

    try {
      const result = await execute(API_ENDPOINTS.tailorResume, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_data: resume,
          job_description: jobDescription,
        }),
      })

      if (!result) return

      const finalResume = result.data || result
      const qualityReport = result.qualityReport || null

      if (!finalResume || typeof finalResume !== 'object') {
        throw new Error('Invalid response from tailoring pipeline')
      }

      loadResume(finalResume)

      navigate('/editor', {
        state: {
          tailored: true,
          atsScore: qualityReport?.atsScore ?? null,
          keywordCoverage: qualityReport?.keywordCoverage ?? null,
        },
      })
    } catch (err) {
      console.error('Auto-Tailor Error:', err)
    }
  }

  const getMatchColor = (percentage) => {
    if (percentage >= 80) return 'text-emerald-700 bg-emerald-100 border-emerald-200'
    if (percentage >= 60) return 'text-amber-700 bg-amber-100 border-amber-200'
    if (percentage >= 40) return 'text-orange-700 bg-orange-100 border-orange-200'
    return 'text-red-700 bg-red-100 border-red-200'
  }

  const charCount = (jobDescription || '').length
  const wordCount = (jobDescription || '').trim() ? (jobDescription || '').trim().split(/\s+/).length : 0

  const wrapperClass = embedded
    ? 'flex flex-col h-full'
    : 'bg-white rounded-2xl shadow-lg p-6 border border-slate-200/80'

  return (
    <div className={wrapperClass}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-50 text-sky-600 border border-sky-100">
            <FaBriefcase className="text-xs" />
          </span>
          Job Description Matching
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
            Optional
          </span>
        </h3>

        {charCount > 0 && (
          <button
            type="button"
            onClick={() => setJobDescription('')}
            className="text-xs text-slate-400 hover:text-slate-600 inline-flex items-center gap-1 transition-colors"
            title="Clear job description"
          >
            <FaTimes className="text-[10px]" /> Clear
          </button>
        )}
      </div>

      {/* Job Description Input */}
      <div className="flex-1 flex flex-col">
        <textarea
          value={jobDescription || ''}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the job description here to unlock keyword matching, skill gap scoring, and tailored rewrites..."
          className="w-full flex-1 min-h-[180px] p-3.5 border border-slate-200 bg-slate-50/50 rounded-xl focus:bg-white focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none resize-none text-sm text-slate-800 placeholder:text-slate-400 transition-all"
        />
        <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-500">
          <span>Enables keyword matching & tailored suggestions</span>
          <span className="tabular-nums text-slate-400">
            {wordCount} words &middot; {charCount} chars
          </span>
        </div>
      </div>

      {/* Match Results */}
      {matchPercentage !== null && matchPercentage !== undefined && (
        <div className="mt-5 pt-5 border-t border-slate-200/80">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-slate-700">JD Match Score</h4>
            <div className={`px-3 py-1 rounded-full border font-bold text-sm ${getMatchColor(matchPercentage)}`}>
              <CountUp to={matchPercentage} suffix="%" duration={0.85} />
            </div>
          </div>

          {/* Match Progress Bar */}
          <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden mb-3">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                matchPercentage >= 80
                  ? 'bg-emerald-500'
                  : matchPercentage >= 60
                    ? 'bg-amber-500'
                    : matchPercentage >= 40
                      ? 'bg-orange-500'
                      : 'bg-red-500'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, matchPercentage))}%` }}
            />
          </div>

          {matchDetails && (
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">{matchDetails}</p>
          )}

          {tailoredSummary && (
            <div className="mt-3 p-3.5 bg-sky-50 rounded-xl border border-sky-200">
              <h5 className="font-semibold text-xs text-sky-700 mb-1.5">Suggested Summary for This Role</h5>
              <p className="text-xs text-slate-700 leading-relaxed">{tailoredSummary}</p>
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(tailoredSummary)}
                className="mt-2 text-xs font-medium text-sky-600 hover:text-sky-700 underline"
              >
                Copy to clipboard
              </button>
            </div>
          )}

          {/* Auto-Tailor Action */}
          <div className="mt-4 pt-4 border-t border-slate-200/80">
            <h5 className="font-semibold text-sm text-slate-800 mb-1">Want a stronger match?</h5>
            <p className="text-xs text-slate-600 mb-3 leading-relaxed">
              Run our 5-agent tailoring pipeline to align your summary and bullets with this JD while protecting your personal info.
            </p>

            {tailorError && (
              <div className="mb-3 p-2.5 bg-red-50 text-red-600 rounded-xl border border-red-200 text-xs flex items-center gap-2">
                <FaTimesCircle className="flex-shrink-0" /> {tailorError}
              </div>
            )}

            <button
              type="button"
              onClick={handleAutoTailor}
              disabled={isTailoring || isLoading}
              className={`w-full py-2.5 px-4 rounded-xl text-sm text-white font-semibold shadow-sm transition-all flex items-center justify-center gap-2 ${
                isTailoring || isLoading
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 hover:shadow-md'
              }`}
            >
              {isTailoring ? (
                <>
                  <FaSpinner className="animate-spin" />
                  Auto-Tailoring Resume...
                </>
              ) : (
                <>
                  <FaMagic />
                  Auto-Tailor Resume to JD
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default JDMatcher
