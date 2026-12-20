import React from 'react'
import { CV_SECTION_KEYS } from '../../store/useResumeStore'
import {
  hasVisibleSkills,
  getAllSkillCategories,
  renderCompactCategorized,
  renderSkillCategory,
} from '../../utils/renderSkills'
import GenericSection from './GenericSection'
import {
  printStyles,
  getLineHeight,
  getSpacingScale,
  getMargins,
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaLinkedin, FaGithub, FaGlobe } from 'react-icons/fa'

const ATSTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  // Standard hex colors for PDF compatibility (html2canvas doesn't support oklch)
  const colors = {
    text: '#111827',        // gray-900
    textSecondary: '#374151', // gray-700
    textMuted: '#4b5563',    // gray-600
    border: '#1f2937',       // gray-800
    borderLight: '#d1d5db',  // gray-300
    link: '#2563eb',         // blue-600
    white: '#ffffff',
  }

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const rootPadding = getMargins(formatting?.margins)

  const baseStyle = {
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    fontSize: sf(14),
    lineHeight,
    color: colors.text,
  }

  const sectionHeaderStyle = {
    fontSize: sf(16),
    fontWeight: '700',
    color: colors.text,
    marginTop: 0,
    marginBottom: spacing.titleMargin,
    textTransform: 'uppercase',
    borderBottom: `1px solid ${colors.borderLight}`,
    paddingBottom: '4px',
    ...printStyles.header,
  }

  const genericTheme = {
    accentColor: colors.link,
    headingColor: colors.text,
    borderColor: colors.borderLight,
    titleColor: colors.text,
    textColor: colors.textSecondary,
    mutedColor: colors.textMuted,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(16),
    itemTitleFontSize: sf(14),
    bodyFontSize: sf(13),
    metaFontSize: sf(12),
    lineHeight,
    letterSpacing: '0px',
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div
      className="resume-page"
      style={{
        ...baseStyle,
        backgroundColor: colors.white,
        maxWidth: '210mm',
        margin: '0 auto',
        padding: rootPadding,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        boxSizing: 'border-box',
      }}
      id="resume-content"
    >
      {/* Header */}
      <div style={{ borderBottom: `2px solid ${colors.border}`, paddingBottom: spacing.headerPadding, marginBottom: spacing.headerMargin }}>
        <h1 style={{ fontSize: sf(28), fontWeight: '700', color: colors.text, marginTop: 0, marginLeft: 0, marginRight: 0, marginBottom: spacing.titleMargin }}>
          {personalInfo.fullName || 'Your Name'}
        </h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', color: colors.textSecondary, fontSize: sf(12.5) }}>
          {personalInfo.email && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaEnvelope style={{ color: colors.textMuted }} />
              <span>{personalInfo.email}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaPhone style={{ color: colors.textMuted }} />
              <span>{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaMapMarkerAlt style={{ color: colors.textMuted }} />
              <span>{personalInfo.location}</span>
            </div>
          )}
          {personalInfo.linkedin && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaLinkedin style={{ color: colors.textMuted }} />
              <a href={personalInfo.linkedin} style={{ color: colors.link, textDecoration: 'none' }}>
                {formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}
              </a>
            </div>
          )}
          {personalInfo.github && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaGithub style={{ color: colors.textMuted }} />
              <a href={personalInfo.github} style={{ color: colors.link, textDecoration: 'none' }}>
                {formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}
              </a>
            </div>
          )}
          {personalInfo.portfolio && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <FaGlobe style={{ color: colors.textMuted }} />
              <a href={personalInfo.portfolio} style={{ color: colors.link, textDecoration: 'none' }}>
                {formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Professional Summary
          </h2>
          <p style={{ color: colors.textSecondary, margin: 0, fontSize: sf(13) }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Experience
          </h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, ...printStyles.entry }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: spacing.listGap }}>
                <div>
                  <h3 style={{ fontWeight: '700', color: colors.text, margin: 0, fontSize: sf(14) }}>{exp.title}</h3>
                  <div style={{ color: colors.textSecondary, fontSize: sf(13) }}>{exp.company} {exp.location && `• ${exp.location}`}</div>
                </div>
                <div style={{ color: colors.textMuted, textAlign: 'right', fontSize: sf(12), flexShrink: 0 }}>
                  {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                </div>
              </div>
              {exp.description && (
                <ul style={{ paddingLeft: '18px', color: colors.textSecondary, margin: `${spacing.listGap} 0 0 0`, fontSize: sf(12) }}>
                  {exp.description.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} style={{ marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px`, marginBottom: spacing.listGap }}>{stripBulletPrefix(line)}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Education */}
      {education.length > 0 && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Education
          </h2>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, ...printStyles.entry }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                <div>
                  <h3 style={{ fontWeight: '700', color: colors.text, margin: 0, fontSize: sf(14) }}>
                    {edu.degree} {edu.field && `in ${edu.field}`}
                  </h3>
                  <div style={{ color: colors.textSecondary, fontSize: sf(13) }}>{edu.institution} {edu.location && `• ${edu.location}`}</div>
                  {edu.gpa && <div style={{ color: colors.textMuted, fontSize: sf(12) }}>GPA: {edu.gpa}</div>}
                </div>
                <div style={{ color: colors.textMuted, textAlign: 'right', fontSize: sf(12), flexShrink: 0 }}>
                  {edu.graduationDate}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Projects
          </h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, ...printStyles.entry }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: spacing.listGap }}>
                <div>
                  <h3 style={{ fontWeight: '700', color: colors.text, margin: 0, fontSize: sf(14) }}>{proj.name}</h3>
                  {proj.technologies && (
                    <div style={{ color: colors.textMuted, fontStyle: 'italic', fontSize: sf(12) }}>{proj.technologies}</div>
                  )}
                </div>
                {proj.link && (
                  <a href={proj.link} style={{ color: colors.link, textDecoration: 'none', fontSize: sf(12), flexShrink: 0 }}>
                    {formatLinkLabel(proj.link, 'View Project', exportMode)}
                  </a>
                )}
              </div>
              {proj.description && (
                <ul style={{ paddingLeft: '18px', color: colors.textSecondary, margin: `${spacing.listGap} 0 0 0`, fontSize: sf(12) }}>
                  {proj.description.split('\n').filter(Boolean).map((line, i) => (
                    <li key={i} style={{ marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px`, marginBottom: spacing.listGap }}>{stripBulletPrefix(line)}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {hasVisibleSkills(skills) && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Skills
          </h2>

          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(13), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '600', color: colors.text },
                textStyle: { color: colors.textSecondary },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <div style={{ fontSize: sf(13) }}>
              {allSkillCategories.map((cat) => (
                <React.Fragment key={cat.key}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontWeight: '600', color: colors.text },
                    textStyle: { color: colors.textSecondary },
                    rowStyle: { marginBottom: spacing.listGap },
                  })}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
          <h2 style={sectionHeaderStyle}>
            Achievements & Certifications
          </h2>
          <ul style={{ paddingLeft: '18px', color: colors.textSecondary, margin: 0, fontSize: sf(13) }}>
            {achievements.map((achievement, index) => (
              <li key={index} style={{ marginBottom: spacing.listGap }}>
                {achievement.title} {achievement.date && `(${achievement.date})`}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CV Sections */}
      {resume.documentType === 'cv' && CV_SECTION_KEYS.map(key => (
        <GenericSection key={key} title={key} items={resume[key]} theme={genericTheme} />
      ))}

      {/* Custom Sections */}
      {resume.customSections && resume.customSections.map((section, idx) => (
        <GenericSection key={idx} title={section.title} items={section.items} theme={genericTheme} />
      ))}
    </div>
  )
}

export default ATSTemplate
