import React from 'react'
import { CV_SECTION_KEYS } from '../../store/useResumeStore'
import {
  hasVisibleSkills,
  getTechnicalSkillGroups,
  getAllSkillCategories,
  renderCompactCategorized,
  renderSkillsList,
} from '../../utils/renderSkills'
import GenericSection from './GenericSection'
import {
  colors,
  printStyles,
  getLineHeight,
  getSpacingScale,
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'

// Uses Montserrat from Google Fonts - modern, geometric, professional
const ModernSplitTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padMap = { narrow: '18px', normal: '26px', wide: '34px' }
  const pad = padMap[formatting?.margins] || padMap.normal

  const accentColors = {
    blue: { primary: '#0ea5e9', dark: '#0284c7', bg: '#f0f9ff' },
    purple: { primary: '#a855f7', dark: '#9333ea', bg: '#faf5ff' },
    green: { primary: '#22c55e', dark: '#16a34a', bg: '#f0fdf4' },
  }
  const accent = accentColors[formatting?.colorScheme] || accentColors.blue

  const styles = {
    container: {
      fontFamily: "'Montserrat', 'Helvetica Neue', Arial, sans-serif",
      fontSize: sf(12),
      lineHeight,
      color: colors.gray800,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      boxSizing: 'border-box',
    },
    splitRow: {
      display: 'flex',
      minHeight: '297mm',
    },
    leftPanel: {
      width: '32%',
      backgroundColor: accent.bg,
      padding: `${pad} 20px`,
      borderRight: `3px solid ${accent.primary}`,
      boxSizing: 'border-box',
    },
    rightPanel: {
      width: '68%',
      padding: pad,
      boxSizing: 'border-box',
    },
    name: {
      fontSize: sf(20),
      fontWeight: '800',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: '4px',
      lineHeight: '1.2',
    },
    contactSection: {
      marginTop: '16px',
      paddingTop: '16px',
      borderTop: `1px solid ${accent.primary}40`,
    },
    contactItem: {
      fontSize: sf(10),
      color: colors.gray600,
      marginBottom: '6px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      wordBreak: 'break-word',
    },
    leftSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    leftTitle: {
      fontSize: sf(10),
      fontWeight: '700',
      color: accent.dark,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      ...printStyles.header,
    },
    rightSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    rightTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '6px',
      borderBottom: `2px solid ${accent.primary}`,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      padding: '10px',
      backgroundColor: colors.gray50,
      borderRadius: '6px',
      borderLeft: `3px solid ${accent.primary}`,
      ...printStyles.entry,
    },
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entryCompany: {
      color: accent.dark,
      fontSize: sf(11),
      fontWeight: '600',
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(10),
      flexShrink: 0,
    },
    list: {
      paddingLeft: '14px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(11),
      color: colors.gray600,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    skillBar: {
      marginBottom: '8px',
    },
    skillName: {
      fontSize: sf(10),
      color: colors.gray700,
      marginBottom: '2px',
    },
    skillBarBg: {
      height: '4px',
      backgroundColor: colors.gray200,
      borderRadius: '2px',
    },
    skillBarFill: {
      height: '100%',
      backgroundColor: accent.primary,
      borderRadius: '2px',
    },
    link: {
      color: accent.dark,
      textDecoration: 'none',
      fontSize: sf(10),
    },
  }

  const genericTheme = {
    accentColor: accent.primary,
    headingColor: colors.gray900,
    borderColor: accent.primary,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: accent.bg,
    badgeColor: accent.dark,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
  }

  const techGroups = getTechnicalSkillGroups(skills)
  const allSkillCategories = getAllSkillCategories(skills)
  const hasCVSections = (resume.documentType === 'cv' && CV_SECTION_KEYS.some(key => resume[key]?.length > 0)) ||
    (resume.customSections && resume.customSections.length > 0)

  return (
    <div style={styles.container} className="resume-page">
      <div style={{ ...styles.splitRow, minHeight: hasCVSections ? 'auto' : '297mm' }}>
        {/* Left Panel */}
        <div style={styles.leftPanel}>
          {/* Name */}
          <div>
            <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
          </div>

          {/* Contact */}
          <div style={styles.contactSection}>
            {personalInfo.email && <div style={styles.contactItem}>✉️ {personalInfo.email}</div>}
            {personalInfo.phone && <div style={styles.contactItem}>📞 {personalInfo.phone}</div>}
            {personalInfo.location && <div style={styles.contactItem}>📍 {personalInfo.location}</div>}
            {personalInfo.linkedin && <div style={styles.contactItem}><a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, '🔗 LinkedIn', exportMode)}</a></div>}
            {personalInfo.github && <div style={styles.contactItem}><a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, '💻 GitHub', exportMode)}</a></div>}
            {personalInfo.portfolio && <div style={styles.contactItem}><a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, '🌐 Portfolio', exportMode)}</a></div>}
          </div>

          {skillsLayout === 'compact-categorized' ? (
            hasVisibleSkills(skills) && (
              <div className="section" style={{ ...styles.leftSection, marginTop: '20px' }}>
                <h2 style={styles.leftTitle}>Skills</h2>
                <div style={{ fontSize: sf(10), lineHeight }}>
                  {renderCompactCategorized(allSkillCategories, {
                    columns: 1,
                    labelStyle: { fontWeight: '700', color: accent.dark },
                    textStyle: { color: colors.gray700 },
                    rowGap: spacing.listGap,
                  })}
                </div>
              </div>
            )
          ) : (
            <>
              {/* Technical Skills */}
              {techGroups.length > 0 && (
                <div className="section" style={{ ...styles.leftSection, marginTop: '20px' }}>
                  <h2 style={styles.leftTitle}>Technical Skills</h2>
                  {skillsLayout === 'tags' && !skills.useCategorizedTechnical ? (
                    skills.technical.slice(0, 8).map((skill, idx) => (
                      <div key={idx} style={styles.skillBar}>
                        <div style={styles.skillName}>{skill}</div>
                        <div style={styles.skillBarBg}>
                          <div style={{ ...styles.skillBarFill, width: `${Math.max(40, 85 - (idx * 5))}%` }}></div>
                        </div>
                      </div>
                    ))
                  ) : (
                    techGroups.map((group) => (
                      <div key={group.key} style={{ marginBottom: techGroups.length > 1 ? '8px' : 0, fontSize: sf(10), color: colors.gray700 }}>
                        {skills.useCategorizedTechnical && (
                          <div style={{ fontWeight: '600', color: accent.dark, marginBottom: '2px' }}>{group.name}</div>
                        )}
                        {renderSkillsList(group.skills, skillsLayout, { backgroundColor: colors.white, color: accent.dark, border: `1px solid ${accent.primary}40`, fontSize: sf(9.5) }, { color: colors.gray700 })}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Soft Skills */}
              {(skills.includeSoftSkills !== false && skills.soft.length > 0) && (
                <div className="section" style={styles.leftSection}>
                  <h2 style={styles.leftTitle}>Soft Skills</h2>
                  {skillsLayout === 'tags' ? (
                    skills.soft.map((skill, idx) => (
                      <div key={idx} style={{ fontSize: sf(10), color: colors.gray600, marginBottom: '4px' }}>• {skill}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(10), color: colors.gray600 }}>
                      {renderSkillsList(skills.soft, skillsLayout, {}, { color: colors.gray600 })}
                    </div>
                  )}
                </div>
              )}

              {/* Languages */}
              {skills.languages.length > 0 && (
                <div className="section" style={styles.leftSection}>
                  <h2 style={styles.leftTitle}>Languages</h2>
                  {skillsLayout === 'tags' ? (
                    skills.languages.map((lang, idx) => (
                      <div key={idx} style={{ fontSize: sf(10), color: colors.gray600, marginBottom: '4px' }}>• {lang}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(10), color: colors.gray600 }}>
                      {renderSkillsList(skills.languages, skillsLayout, {}, { color: colors.gray600 })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="section" style={styles.leftSection}>
              <h2 style={styles.leftTitle}>Achievements</h2>
              {achievements.map((ach, idx) => (
                <div key={idx} style={{ fontSize: sf(10), color: colors.gray600, marginBottom: '6px' }}>
                  🏆 {ach.title}
                  {ach.date && <div style={{ fontSize: sf(9), color: colors.gray400 }}>{ach.date}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={styles.rightPanel}>
          {/* Summary */}
          {personalInfo.summary && (
            <div className="section" style={styles.rightSection}>
              <h2 style={styles.rightTitle}>Profile Summary</h2>
              <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600 }}>{personalInfo.summary}</p>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div className="section" style={styles.rightSection}>
              <h2 style={styles.rightTitle}>Work Experience</h2>
              {experience.map((exp, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div>
                      <div style={styles.entryTitle}>{exp.title}</div>
                      <div style={styles.entryCompany}>{exp.company}</div>
                    </div>
                    <div style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</div>
                  </div>
                  {exp.description && (
                    <ul style={styles.list}>
                      {exp.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="section" style={styles.rightSection}>
              <h2 style={styles.rightTitle}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div>
                      <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                      <div style={styles.entryCompany}>{edu.institution}</div>
                    </div>
                    <div style={styles.entryDate}>{edu.graduationDate}{edu.gpa && ` | GPA: ${edu.gpa}`}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <div className="section" style={styles.rightSection}>
              <h2 style={styles.rightTitle}>Projects</h2>
              {projects.map((proj, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div style={styles.entryTitle}>{proj.name}</div>
                    {proj.link && <a href={proj.link} style={{ ...styles.link, flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View →', exportMode)}</a>}
                  </div>
                  {proj.technologies && <div style={{ fontSize: sf(10), color: colors.gray500 }}>{proj.technologies}</div>}
                  {proj.description && (
                    <ul style={styles.list}>
                      {proj.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CV & Custom Sections — full-width below the flex split row */}
      {hasCVSections && (
        <div style={{ padding: `${spacing.sectionMargin} ${pad} ${pad} ${pad}` }}>
          {resume.documentType === 'cv' && CV_SECTION_KEYS.map(key => (
            <GenericSection key={key} title={key} items={resume[key]} theme={genericTheme} />
          ))}

          {resume.customSections && resume.customSections.map((section, idx) => (
            <GenericSection key={idx} title={section.title} items={section.items} theme={genericTheme} />
          ))}
        </div>
      )}
    </div>
  )
}

export default ModernSplitTemplate
