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
  getPhotoRadius,
} from './PrintStyles'
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaLinkedin, FaGithub, FaGlobe, FaBriefcase, FaGraduationCap, FaCode, FaTrophy } from 'react-icons/fa'

const ModernTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  // Standard hex colors for PDF compatibility (html2canvas doesn't support oklch)
  const colorSchemes = {
    blue: {
      primary: '#2563eb',
      primaryDark: '#1d4ed8',
      primaryLight: '#eff6ff',
      gradient: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 100%)',
    },
    purple: {
      primary: '#9333ea',
      primaryDark: '#7e22ce',
      primaryLight: '#faf5ff',
      gradient: 'linear-gradient(135deg, #7e22ce 0%, #9333ea 100%)',
    },
    green: {
      primary: '#16a34a',
      primaryDark: '#15803d',
      primaryLight: '#f0fdf4',
      gradient: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
    },
  }

  const colors = {
    text: '#111827',
    textSecondary: '#374151',
    textMuted: '#4b5563',
    textLight: '#6b7280',
    border: '#e5e7eb',
    borderDark: '#d1d5db',
    bgGray: '#f3f4f6',
    white: '#ffffff',
  }

  const scheme = colorSchemes[formatting?.colorScheme] || colorSchemes.blue
  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const bodyPadding = getMargins(formatting?.margins)

  const baseStyle = {
    fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
    fontSize: sf(14),
    lineHeight,
    color: colors.text,
  }

  const genericTheme = {
    accentColor: scheme.primary,
    headingColor: scheme.primary,
    borderColor: colors.border,
    titleColor: colors.text,
    textColor: colors.textSecondary,
    badgeBg: colors.bgGray,
    badgeColor: colors.textMuted,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(20),
    itemTitleFontSize: sf(15),
    bodyFontSize: sf(13),
    metaFontSize: sf(12),
    lineHeight,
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
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
      id="resume-content"
    >
      {/* Header with gradient */}
      <div style={{ background: scheme.gradient, color: colors.white, padding: `${spacing.headerMargin} ${bodyPadding}` }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: sf(32), fontWeight: '700', marginTop: 0, marginLeft: 0, marginRight: 0, marginBottom: spacing.titleMargin }}>
              {personalInfo.fullName || 'Your Name'}
            </h1>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', opacity: '0.9', fontSize: sf(13) }}>
              {personalInfo.email && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FaEnvelope />
                  <span>{personalInfo.email}</span>
                </div>
              )}
              {personalInfo.phone && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FaPhone />
                  <span>{personalInfo.phone}</span>
                </div>
              )}
              {personalInfo.location && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <FaMapMarkerAlt />
                  <span>{personalInfo.location}</span>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginTop: '8px', fontSize: sf(13) }}>
              {personalInfo.linkedin && (
                <a href={personalInfo.linkedin} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: colors.white, textDecoration: 'none' }}>
                  <FaLinkedin />
                  <span>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</span>
                </a>
              )}
              {personalInfo.github && (
                <a href={personalInfo.github} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: colors.white, textDecoration: 'none' }}>
                  <FaGithub />
                  <span>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</span>
                </a>
              )}
              {personalInfo.portfolio && (
                <a href={personalInfo.portfolio} style={{ display: 'flex', alignItems: 'center', gap: '4px', color: colors.white, textDecoration: 'none' }}>
                  <FaGlobe />
                  <span>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</span>
                </a>
              )}
            </div>
          </div>

          {resume.photo?.enabled && resume.photo?.croppedImage && (
            <div style={{ marginLeft: '24px', flexShrink: 0 }}>
              <img
                src={resume.photo.croppedImage}
                alt="Profile"
                style={{
                  width: '100px',
                  height: '100px',
                  objectFit: 'cover',
                  borderRadius: getPhotoRadius(resume.photo.shape, '8px'),
                  border: '3px solid rgba(255, 255, 255, 0.3)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div style={{ padding: bodyPadding }}>
        {/* Summary */}
        {personalInfo.summary && (
          <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
            <div style={{
              backgroundColor: scheme.primaryLight,
              borderRadius: '8px',
              padding: '16px',
              borderLeft: `4px solid ${scheme.primary}`,
            }}>
              <p style={{ color: colors.textSecondary, fontStyle: 'italic', margin: 0, fontSize: sf(13.5) }}>{personalInfo.summary}</p>
            </div>
          </div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div className="section" style={{ marginBottom: spacing.sectionMargin, ...printStyles.section }}>
            <h2 style={{ fontSize: sf(22), fontWeight: '700', color: scheme.primary, marginTop: 0, marginBottom: spacing.titleMargin, display: 'flex', alignItems: 'center', gap: '8px', ...printStyles.header }}>
              <FaBriefcase />
              Experience
            </h2>
            {experience.map((exp, index) => (
              <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, paddingLeft: '16px', borderLeft: `2px solid ${colors.border}`, ...printStyles.entry }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: spacing.listGap }}>
                  <div>
                    <h3 style={{ fontWeight: '700', color: colors.text, fontSize: sf(16), margin: 0 }}>{exp.title}</h3>
                    <div style={{ color: scheme.primary, fontWeight: '600', fontSize: sf(14) }}>{exp.company}</div>
                    {exp.location && <div style={{ color: colors.textMuted, fontSize: sf(13) }}>{exp.location}</div>}
                  </div>
                  <div style={{ color: colors.textMuted, fontSize: sf(12.5), backgroundColor: colors.bgGray, padding: '4px 12px', borderRadius: '16px', flexShrink: 0 }}>
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </div>
                </div>
                {exp.description && (
                  <ul style={{ paddingLeft: '20px', color: colors.textSecondary, margin: `${spacing.listGap} 0 0 8px`, fontSize: sf(13.5) }}>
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
            <h2 style={{ fontSize: sf(22), fontWeight: '700', color: scheme.primary, marginTop: 0, marginBottom: spacing.titleMargin, display: 'flex', alignItems: 'center', gap: '8px', ...printStyles.header }}>
              <FaGraduationCap />
              Education
            </h2>
            {education.map((edu, index) => (
              <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, paddingLeft: '16px', borderLeft: `2px solid ${colors.border}`, ...printStyles.entry }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
                  <div>
                    <h3 style={{ fontWeight: '700', color: colors.text, margin: 0, fontSize: sf(15) }}>
                      {edu.degree} {edu.field && `in ${edu.field}`}
                    </h3>
                    <div style={{ color: scheme.primary, fontWeight: '600', fontSize: sf(14) }}>{edu.institution}</div>
                    {edu.location && <div style={{ color: colors.textMuted, fontSize: sf(13) }}>{edu.location}</div>}
                    {edu.gpa && <div style={{ color: colors.textSecondary, fontSize: sf(13) }}>GPA: {edu.gpa}</div>}
                  </div>
                  <div style={{ color: colors.textMuted, fontSize: sf(12.5), backgroundColor: colors.bgGray, padding: '4px 12px', borderRadius: '16px', flexShrink: 0 }}>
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
            <h2 style={{ fontSize: sf(22), fontWeight: '700', color: scheme.primary, marginTop: 0, marginBottom: spacing.titleMargin, display: 'flex', alignItems: 'center', gap: '8px', ...printStyles.header }}>
              <FaCode />
              Projects
            </h2>
            {projects.map((proj, index) => (
              <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin, paddingLeft: '16px', borderLeft: `2px solid ${colors.border}`, ...printStyles.entry }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', marginBottom: spacing.listGap }}>
                  <div>
                    <h3 style={{ fontWeight: '700', color: colors.text, margin: 0, fontSize: sf(15) }}>{proj.name}</h3>
                    {proj.technologies && (
                      <div style={{ color: colors.textMuted, fontStyle: 'italic', fontSize: sf(13) }}>{proj.technologies}</div>
                    )}
                  </div>
                  {proj.link && (
                    <a href={proj.link} style={{ color: scheme.primary, textDecoration: 'none', fontSize: sf(13), fontWeight: '600', flexShrink: 0 }}>
                      {formatLinkLabel(proj.link, 'View →', exportMode)}
                    </a>
                  )}
                </div>
                {proj.description && (
                  <ul style={{ paddingLeft: '20px', color: colors.textSecondary, margin: `${spacing.listGap} 0 0 8px`, fontSize: sf(13.5) }}>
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
            <h2 style={{ fontSize: sf(22), fontWeight: '700', color: scheme.primary, marginTop: 0, marginBottom: spacing.titleMargin, ...printStyles.header }}>Skills</h2>
            {skillsLayout === 'compact-categorized' ? (
              <div style={{ fontSize: sf(13.5), lineHeight }}>
                {renderCompactCategorized(allSkillCategories, {
                  columns: 2,
                  labelStyle: { fontWeight: '600', color: colors.text },
                  textStyle: { color: colors.textSecondary },
                  rowGap: spacing.listGap,
                })}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.titleMargin, fontSize: sf(13.5) }}>
                {allSkillCategories.map((cat) => (
                  <React.Fragment key={cat.key}>
                    {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                      labelStyle: { fontWeight: '600', color: colors.text },
                      textStyle: { color: colors.textSecondary },
                      tagStyle: cat.type === 'technical'
                        ? { backgroundColor: scheme.primaryLight, color: scheme.primary, padding: '4px 12px', borderRadius: '16px', fontSize: sf(12.5) }
                        : cat.type === 'soft'
                          ? { backgroundColor: colors.bgGray, color: colors.textSecondary, padding: '4px 12px', borderRadius: '16px', fontSize: sf(12.5) }
                          : { backgroundColor: colors.bgGray, color: colors.textSecondary, padding: '4px 12px', borderRadius: '16px', fontSize: sf(12.5) },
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
            <h2 style={{ fontSize: sf(22), fontWeight: '700', color: scheme.primary, marginTop: 0, marginBottom: spacing.titleMargin, display: 'flex', alignItems: 'center', gap: '8px', ...printStyles.header }}>
              <FaTrophy />
              Achievements & Certifications
            </h2>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: sf(13.5) }}>
              {achievements.map((achievement, index) => (
                <li key={index} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: spacing.listGap }}>
                  <span style={{ color: scheme.primary, marginTop: '2px' }}>✓</span>
                  <span style={{ color: colors.textSecondary }}>
                    {achievement.title} {achievement.date && <span style={{ color: colors.textLight }}>({achievement.date})</span>}
                  </span>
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
    </div>
  )
}

export default ModernTemplate
