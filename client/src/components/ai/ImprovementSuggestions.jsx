import React, { useState } from 'react'
import { FaLightbulb, FaArrowRight, FaCopy, FaCheck, FaExclamationCircle } from 'react-icons/fa'
import { SpotlightCard } from '../reactbits'

/**
 * Improvement Suggestions Component
 * Displays strengths, areas to improve, and copyable rewrite suggestions.
 */
const ImprovementSuggestions = ({
  improvements = [],
  strengths = [],
  weaknesses = [],
}) => {
  const [copiedIndex, setCopiedIndex] = useState(null)

  const safeImprovements = Array.isArray(improvements) ? improvements : []
  const safeStrengths = Array.isArray(strengths) ? strengths : []
  const safeWeaknesses = Array.isArray(weaknesses) ? weaknesses : []

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(245, 158, 11, 0.08)"
      className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
    >
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-500 border border-amber-100">
          <FaLightbulb className="text-sm" />
        </span>
        Improvement Suggestions
      </h3>

      {/* Strengths & Weaknesses */}
      {(safeStrengths.length > 0 || safeWeaknesses.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {safeStrengths.length > 0 && (
            <div className="p-4 bg-emerald-50/70 rounded-xl border border-emerald-200/80">
              <h4 className="font-semibold text-sm text-emerald-800 mb-2.5 flex items-center gap-1.5">
                <FaCheck className="text-emerald-500 text-xs" /> Strengths
              </h4>
              <ul className="space-y-1.5">
                {safeStrengths.slice(0, 5).map((strength, idx) => (
                  <li key={idx} className="text-xs text-emerald-800 flex items-start gap-2 leading-relaxed">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                    <span>{typeof strength === 'string' ? strength : JSON.stringify(strength)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {safeWeaknesses.length > 0 && (
            <div className="p-4 bg-rose-50/70 rounded-xl border border-rose-200/80">
              <h4 className="font-semibold text-sm text-rose-800 mb-2.5 flex items-center gap-1.5">
                <FaExclamationCircle className="text-rose-500 text-xs" /> Areas to Improve
              </h4>
              <ul className="space-y-1.5">
                {safeWeaknesses.slice(0, 5).map((weakness, idx) => (
                  <li key={idx} className="text-xs text-rose-800 flex items-start gap-2 leading-relaxed">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                    <span>{typeof weakness === 'string' ? weakness : JSON.stringify(weakness)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Bullet Point Improvements */}
      {safeImprovements.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-semibold text-sm text-slate-700">Suggested Rewrites</h4>

          {safeImprovements.map((improvement, idx) => (
            <div key={idx} className="p-4 bg-slate-50/80 rounded-xl border border-slate-200/80">
              {improvement?.section && (
                <span className="inline-block rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2.5">
                  {improvement.section}
                </span>
              )}

              {improvement?.original && (
                <div className="mb-2.5">
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wide">Original</span>
                  <p className="text-xs text-slate-500 line-through mt-0.5 leading-relaxed">{improvement.original}</p>
                </div>
              )}

              <div className="flex items-start gap-2.5 rounded-lg bg-white border border-emerald-200/70 p-3">
                <FaArrowRight className="text-emerald-500 mt-0.5 flex-shrink-0 text-xs" />
                <div className="flex-1 min-w-0">
                  <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wide">Improved</span>
                  <p className="text-sm text-slate-800 font-medium mt-0.5 leading-relaxed">
                    {improvement?.improved || (typeof improvement === 'string' ? improvement : '')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(improvement?.improved || String(improvement), idx)}
                  className="p-2 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition-colors shrink-0"
                  title="Copy improved text"
                >
                  {copiedIndex === idx ? (
                    <FaCheck className="text-emerald-500 text-xs" />
                  ) : (
                    <FaCopy className="text-xs" />
                  )}
                </button>
              </div>

              {improvement?.reason && (
                <p className="mt-2 text-xs text-slate-500 italic">{improvement.reason}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {safeImprovements.length === 0 && safeStrengths.length === 0 && safeWeaknesses.length === 0 && (
        <div className="text-center py-8 text-slate-500">
          <FaLightbulb className="text-4xl mx-auto mb-3 text-slate-300" />
          <p className="text-sm">Complete the analysis to see improvement suggestions</p>
        </div>
      )}
    </SpotlightCard>
  )
}

export default ImprovementSuggestions
