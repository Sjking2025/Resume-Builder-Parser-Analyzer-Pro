import React from 'react'
import { FaCheckCircle, FaExclamationTriangle, FaTimesCircle, FaSearch } from 'react-icons/fa'
import { SpotlightCard } from '../reactbits'

/**
 * Skill Gap Analysis Component
 * Displays matched and missing skills with defensive array checks.
 */
const SkillGapAnalysis = ({
  matchedSkills = [],
  missingSkills = [],
  skillGaps = [],
  matchedKeywords = [],
  missingKeywords = [],
}) => {
  const safeMatched = Array.isArray(matchedSkills) ? matchedSkills : []
  const safeMissing = Array.isArray(missingSkills) ? missingSkills : []
  const safeGaps = Array.isArray(skillGaps) ? skillGaps : []
  const safeMatchedKw = Array.isArray(matchedKeywords) ? matchedKeywords : []
  const safeMissingKw = Array.isArray(missingKeywords) ? missingKeywords : []

  const getImportanceColor = (importance) => {
    switch (importance?.toLowerCase()) {
      case 'critical':
        return 'bg-red-50 text-red-800 border-red-200'
      case 'important':
        return 'bg-amber-50 text-amber-800 border-amber-200'
      default:
        return 'bg-sky-50 text-sky-800 border-sky-200'
    }
  }

  const getImportanceIcon = (importance) => {
    switch (importance?.toLowerCase()) {
      case 'critical':
        return <FaTimesCircle className="text-red-500 mt-0.5 shrink-0" />
      case 'important':
        return <FaExclamationTriangle className="text-amber-500 mt-0.5 shrink-0" />
      default:
        return <FaCheckCircle className="text-sky-500 mt-0.5 shrink-0" />
    }
  }

  const renderLabel = (item) => (typeof item === 'string' ? item : item?.name || item?.skill || String(item))

  return (
    <SpotlightCard
      spotlightColor="rgba(16, 185, 129, 0.08)"
      className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
        <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <FaSearch className="text-sm" />
          </span>
          Skill & Keyword Analysis
        </h3>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1">
            {safeMatched.length} Matched
          </span>
          <span className="rounded-full bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1">
            {safeMissing.length} Missing
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Matched Skills */}
        <div className="rounded-xl bg-emerald-50/50 border border-emerald-100 p-4">
          <h4 className="font-semibold text-sm text-emerald-800 mb-3 flex items-center gap-2">
            <FaCheckCircle className="text-emerald-500" /> Skills You Have
          </h4>
          <div className="flex flex-wrap gap-2">
            {safeMatched.length > 0 ? (
              safeMatched.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-white text-emerald-700 border border-emerald-200 rounded-full text-xs font-medium shadow-xs"
                >
                  {renderLabel(skill)}
                </span>
              ))
            ) : (
              <p className="text-slate-500 text-xs">Add a job description to see matched skills</p>
            )}
          </div>
        </div>

        {/* Missing Skills */}
        <div className="rounded-xl bg-rose-50/50 border border-rose-100 p-4">
          <h4 className="font-semibold text-sm text-rose-800 mb-3 flex items-center gap-2">
            <FaTimesCircle className="text-rose-500" /> Skills to Add
          </h4>
          <div className="flex flex-wrap gap-2">
            {safeMissing.length > 0 ? (
              safeMissing.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-white text-rose-700 border border-rose-200 rounded-full text-xs font-medium shadow-xs"
                >
                  {renderLabel(skill)}
                </span>
              ))
            ) : (
              <p className="text-slate-500 text-xs">No missing skills identified</p>
            )}
          </div>
        </div>
      </div>

      {/* Keyword Match */}
      {(safeMatchedKw.length > 0 || safeMissingKw.length > 0) && (
        <div className="mt-5 pt-5 border-t border-slate-100">
          <h4 className="font-semibold text-sm text-slate-700 mb-3">Keyword Coverage</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {safeMatchedKw.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">Found ({safeMatchedKw.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {safeMatchedKw.slice(0, 12).map((kw, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md text-[11px] font-medium">
                      {renderLabel(kw)}
                    </span>
                  ))}
                  {safeMatchedKw.length > 12 && (
                    <span className="px-2 py-0.5 text-slate-400 text-[11px]">+{safeMatchedKw.length - 12} more</span>
                  )}
                </div>
              </div>
            )}

            {safeMissingKw.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 mb-2">Missing ({safeMissingKw.length})</p>
                <div className="flex flex-wrap gap-1.5">
                  {safeMissingKw.slice(0, 12).map((kw, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-100 rounded-md text-[11px] font-medium">
                      {renderLabel(kw)}
                    </span>
                  ))}
                  {safeMissingKw.length > 12 && (
                    <span className="px-2 py-0.5 text-slate-400 text-[11px]">+{safeMissingKw.length - 12} more</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detailed Skill Gaps */}
      {safeGaps.length > 0 && (
        <div className="mt-5 pt-5 border-t border-slate-100">
          <h4 className="font-semibold text-sm text-slate-700 mb-3">Skill Gap Recommendations</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {safeGaps.map((gap, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border ${getImportanceColor(gap?.importance)}`}
              >
                <div className="flex items-start gap-2.5">
                  {getImportanceIcon(gap?.importance)}
                  <div className="min-w-0">
                    <p className="font-semibold text-sm">{typeof gap === 'string' ? gap : gap?.skill}</p>
                    {gap?.recommendation && (
                      <p className="text-xs opacity-85 mt-0.5 leading-relaxed">{gap.recommendation}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </SpotlightCard>
  )
}

export default SkillGapAnalysis
