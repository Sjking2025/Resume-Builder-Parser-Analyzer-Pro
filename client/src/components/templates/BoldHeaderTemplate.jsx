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

// Uses Source Sans Pro from Google Fonts - clean, professional, highly readable
const BoldHeaderTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padMap = { narrow: '18px', normal: '24px', wide: '32px' }
  const pad = padMap[formatting?.margins] || padMap.normal

  const accentColors = {
    blue: { primary: '#2563eb', dark: '#1d4ed8', gradient: 'linear-gradient(135deg, #1e3a5f 0%, #2563eb 100%)' },
    purple: { primary: '#7c3aed', dark: '#6d28d9', gradient: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)' },
    green: { primary: '#059669', dark: '#047857', gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)' },
  }
  const accent = accentColors[formatting?.colorScheme] || accentColors.blue

  const styles = {
    container: {
      fontFamily: "'Source Sans 3', 'Source Sans Pro', 'Segoe UI', Arial, sans-serif",
      fontSize: sf(12),
      lineHeight,
      color: colors.gray800,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      boxSizing: 'border-box',
    },
    header: {
      background: accent.gradient,
      color: colors.white,
      padding: `${spacing.headerMargin} ${pad}`,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px',
    },
    nameSection: {
      flex: '1',
    },
    name: {
      fontSize: sf(32),
      fontWeight: '700',
      color: colors.white,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      letterSpacing: '1px',
    },
    summary: {
      fontSize: sf(12),
      color: colors.gray200,
      lineHeight,
      maxWidth: '400px',
      margin: 0,
    },
    contactSection: {
      textAlign: 'right',
      fontSize: sf(11),
      color: colors.gray200,
      flexShrink: 0,
    },
    contactItem: {
      marginBottom: '4px',
    },
    body: {
      display: 'flex',
    },
    sidebar: {
      width: '30%',
      backgroundColor: colors.gray50,
      padding: `${pad} 20px`,
      borderRight: `1px solid ${colors.gray200}`,
      boxSizing: 'border-box',
    },
    main: {
      width: '70%',
      padding: pad,
      boxSizing: 'border-box',
    },
    sideSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sideTitle: {
      fontSize: sf(11),
      fontWeight: '700',
      color: accent.dark,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '4px',
      borderBottom: `2px solid ${accent.primary}`,
      ...printStyles.header,
    },
    mainSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    mainTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: accent.dark,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingLeft: '12px',
      borderLeft: `3px solid ${accent.primary}`,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      ...printStyles.entry,
    },
    entryHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: '8px',
      marginBottom: spacing.listGap,
    },
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entryCompany: {
      color: accent.primary,
      fontSize: sf(12),
      fontWeight: '600',
    },
    entryDate: {
      color: colors.white,
      backgroundColor: accent.primary,
      fontSize: sf(10),
      padding: '2px 8px',
      borderRadius: '10px',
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
    skillChip: {
      backgroundColor: colors.white,
      border: `1px solid ${colors.gray300}`,
      color: colors.gray700,
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: sf(10),
    },
    link: {
      color: colors.gray200,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: accent.primary,
    headingColor: accent.dark,
    borderColor: accent.primary,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: accent.primary,
    badgeColor: colors.white,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
  }

  const techGroups = getTechnicalSkillGroups(skills)
  const allSkillCategories = getAllSkillCategories(skills, { softLabel: 'Strengths' })

  return (
    <div style={styles.container} className="resume-page">
      {/* Bold Header */}
      <div style={styles.header}>
        <div style={styles.nameSection}>
          <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
          {personalInfo.summary && (
            <p style={styles.summary}>{personalInfo.summary}</p>
          )}
        </div>
        <div style={styles.contactSection}>
          {personalInfo.email && <div style={styles.contactItem}>✉️ {personalInfo.email}</div>}
          {personalInfo.phone && <div style={styles.contactItem}>📞 {personalInfo.phone}</div>}
          {personalInfo.location && <div style={styles.contactItem}>📍 {personalInfo.location}</div>}
          {personalInfo.linkedin && <div style={styles.contactItem}><a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a></div>}
          {personalInfo.github && <div style={styles.contactItem}><a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a></div>}
          {personalInfo.portfolio && <div style={styles.contactItem}><a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a></div>}
        </div>
      </div>

      {/* Body */}
      <div style={styles.body}>
        {/* Sidebar */}
        <div style={styles.sidebar}>
          {/* Education */}
          {education.length > 0 && (
            <div className="section" style={styles.sideSection}>
              <h2 style={styles.sideTitle}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="entry" style={{ marginBottom: spacing.itemMargin }}>
                  <div style={{ fontWeight: '600', fontSize: sf(12), color: colors.gray900 }}>{edu.degree}</div>
                  <div style={{ fontSize: sf(11), color: colors.gray600 }}>{edu.institution}</div>
                  <div style={{ fontSize: sf(10), color: colors.gray500 }}>{edu.graduationDate}</div>
                  {edu.gpa && <div style={{ fontSize: sf(10), color: accent.primary }}>GPA: {edu.gpa}</div>}
                </div>
              ))}
            </div>
          )}

          {skillsLayout === 'compact-categorized' ? (
            hasVisibleSkills(skills) && (
              <div className="section" style={styles.sideSection}>
                <h2 style={styles.sideTitle}>Skills</h2>
                <div style={{ fontSize: sf(10.5), lineHeight }}>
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
              {/* Skills */}
              {techGroups.length > 0 && (
                <div className="section" style={styles.sideSection}>
                  <h2 style={styles.sideTitle}>Skills</h2>
                  {techGroups.map((group) => (
                    <div key={group.key} style={{ marginBottom: techGroups.length > 1 ? '8px' : 0, fontSize: sf(11) }}>
                      {skills.useCategorizedTechnical && (
                        <div style={{ fontWeight: '600', fontSize: sf(10.5), color: colors.gray800, marginBottom: '2px' }}>{group.name}</div>
                      )}
                      {renderSkillsList(group.skills, skillsLayout, styles.skillChip, { color: colors.gray700 })}
                    </div>
                  ))}
                </div>
              )}

              {/* Soft Skills */}
              {(skills.includeSoftSkills !== false && skills.soft.length > 0) && (
                <div className="section" style={styles.sideSection}>
                  <h2 style={styles.sideTitle}>Strengths</h2>
                  {skillsLayout === 'tags' ? (
                    skills.soft.map((skill, idx) => (
                      <div key={idx} style={{ fontSize: sf(11), color: colors.gray600, marginBottom: '4px' }}>✓ {skill}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(11), color: colors.gray600 }}>
                      {renderSkillsList(skills.soft, skillsLayout, styles.skillChip, { color: colors.gray600 })}
                    </div>
                  )}
                </div>
              )}

              {/* Languages */}
              {skills.languages.length > 0 && (
                <div className="section" style={styles.sideSection}>
                  <h2 style={styles.sideTitle}>Languages</h2>
                  {skillsLayout === 'tags' ? (
                    skills.languages.map((lang, idx) => (
                      <div key={idx} style={{ fontSize: sf(11), color: colors.gray600, marginBottom: '4px' }}>• {lang}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(11), color: colors.gray600 }}>
                      {renderSkillsList(skills.languages, skillsLayout, styles.skillChip, { color: colors.gray600 })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="section" style={styles.sideSection}>
              <h2 style={styles.sideTitle}>Awards</h2>
              {achievements.map((ach, idx) => (
                <div key={idx} style={{ fontSize: sf(11), color: colors.gray600, marginBottom: '6px' }}>
                  🏆 {ach.title}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div style={styles.main}>
          {/* Experience */}
          {experience.length > 0 && (
            <div className="section" style={styles.mainSection}>
              <h2 style={styles.mainTitle}>Professional Experience</h2>
              {experience.map((exp, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={styles.entryHeader}>
                    <div>
                      <div style={styles.entryTitle}>{exp.title}</div>
                      <div style={styles.entryCompany}>{exp.company}{exp.location && ` • ${exp.location}`}</div>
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

          {/* Projects */}
          {projects.length > 0 && (
            <div className="section" style={styles.mainSection}>
              <h2 style={styles.mainTitle}>Projects</h2>
              {projects.map((proj, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={styles.entryHeader}>
                    <div>
                      <div style={styles.entryTitle}>{proj.name}</div>
                      {proj.technologies && <div style={{ fontSize: sf(10), color: colors.gray500 }}>{proj.technologies}</div>}
                    </div>
                    {proj.link && <a href={proj.link} style={{ color: accent.primary, fontSize: sf(10), textDecoration: 'none', flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View →', exportMode)}</a>}
                  </div>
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

      {/* CV & Custom Sections — inside padded full-width wrapper */}
      {((resume.documentType === 'cv' && CV_SECTION_KEYS.some(key => resume[key]?.length > 0)) ||
        (resume.customSections && resume.customSections.length > 0)) && (
        <div style={{ padding: `0 ${pad} ${pad} ${pad}` }}>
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

export default BoldHeaderTemplate
