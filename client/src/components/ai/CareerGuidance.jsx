import React from 'react'
import { FaGraduationCap, FaCertificate, FaRocket, FaCalendarAlt } from 'react-icons/fa'
import { SpotlightCard } from '../reactbits'

/**
 * Career Guidance Component
 * Displays career strategy, recommended skills, certifications, and project ideas.
 */
const CareerGuidance = ({
  careerGuidance = '',
  recommendedSkills = [],
  recommendedCertifications = [],
  projectIdeas = [],
}) => {
  const safeSkills = Array.isArray(recommendedSkills) ? recommendedSkills : []
  const safeCerts = Array.isArray(recommendedCertifications) ? recommendedCertifications : []
  const safeProjects = Array.isArray(projectIdeas) ? projectIdeas : []

  if (!careerGuidance && safeSkills.length === 0 && safeCerts.length === 0 && safeProjects.length === 0) {
    return null
  }

  return (
    <SpotlightCard
      spotlightColor="rgba(147, 51, 234, 0.08)"
      className="bg-white rounded-2xl shadow-sm border border-slate-200/80 p-6"
    >
      <h3 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
          <FaGraduationCap className="text-sm" />
        </span>
        Career Guidance
      </h3>

      {careerGuidance && (
        <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl border border-purple-200/70">
          <p className="text-sm text-slate-700 leading-relaxed">{careerGuidance}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {safeSkills.length > 0 && (
          <div className="rounded-xl bg-sky-50/40 border border-sky-100 p-4">
            <h4 className="font-semibold text-sm text-slate-800 mb-3 flex items-center gap-2">
              <FaRocket className="text-sky-500 text-xs" /> Skills to Learn
            </h4>
            <ul className="space-y-2">
              {safeSkills.map((skill, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 bg-sky-100 text-sky-700 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-xs text-slate-700 leading-relaxed">
                    {typeof skill === 'string' ? skill : skill?.name || JSON.stringify(skill)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {safeCerts.length > 0 && (
          <div className="rounded-xl bg-emerald-50/40 border border-emerald-100 p-4">
            <h4 className="font-semibold text-sm text-slate-800 mb-3 flex items-center gap-2">
              <FaCertificate className="text-emerald-500 text-xs" /> Certifications
            </h4>
            <ul className="space-y-2">
              {safeCerts.map((cert, idx) => (
                <li key={idx} className="p-2.5 bg-white rounded-lg border border-emerald-200/70 text-xs text-slate-700 leading-relaxed">
                  {typeof cert === 'string' ? cert : cert?.name || JSON.stringify(cert)}
                </li>
              ))}
            </ul>
          </div>
        )}

        {safeProjects.length > 0 && (
          <div className="rounded-xl bg-amber-50/40 border border-amber-100 p-4">
            <h4 className="font-semibold text-sm text-slate-800 mb-3 flex items-center gap-2">
              <FaCalendarAlt className="text-amber-500 text-xs" /> Project Ideas
            </h4>
            <ul className="space-y-2">
              {safeProjects.map((project, idx) => (
                <li key={idx} className="p-2.5 bg-white rounded-lg border border-amber-200/70 text-xs text-slate-700 leading-relaxed">
                  {typeof project === 'string' ? project : project?.title || JSON.stringify(project)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </SpotlightCard>
  )
}

export default CareerGuidance
