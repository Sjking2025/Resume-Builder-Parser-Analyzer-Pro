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
  colors,
  fonts,
  printStyles,
  getLineHeight,
  getSpacingScale,
  getMargins,
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'

const AcademicTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padding = getMargins(formatting?.margins)

  const styles = {
    container: {
      fontFamily: fonts.serif,
      fontSize: sf(12),
      lineHeight,
      color: colors.gray800,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      padding,
      boxSizing: 'border-box',
    },
    header: {
      textAlign: 'center',
      marginBottom: spacing.headerMargin,
      paddingBottom: spacing.headerPadding,
      borderBottom: `1px solid ${colors.gray300}`,
    },
    name: {
      fontSize: sf(24),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
    },
    contactRow: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      fontSize: sf(11),
      color: colors.gray600,
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: colors.gray800,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      borderBottom: `1px solid ${colors.gray400}`,
      paddingBottom: '4px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      ...printStyles.entry,
    },
    entryHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '12px',
      marginBottom: spacing.listGap,
    },
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entryInstitution: {
      fontStyle: 'italic',
      color: colors.gray700,
      fontSize: sf(12),
    },
    entryDate: {
      color: colors.gray600,
      fontSize: sf(11),
      textAlign: 'right',
      flexShrink: 0,
    },
    entryGPA: {
      fontSize: sf(12),
      color: colors.gray700,
      marginTop: '2px',
    },
    list: {
      paddingLeft: '20px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(12),
      color: colors.gray700,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    publicationStyle: {
      fontSize: sf(12),
      color: colors.gray700,
      marginBottom: spacing.listGap,
      paddingLeft: '20px',
      textIndent: '-20px',
    },
    skillsSection: {
      fontSize: sf(12),
      color: colors.gray700,
    },
    link: {
      color: colors.gray700,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: colors.gray800,
    headingColor: colors.gray800,
    borderColor: colors.gray400,
    titleColor: colors.gray900,
    textColor: colors.gray700,
    mutedColor: colors.gray600,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
    letterSpacing: '1px',
  }

  const allSkillCategories = getAllSkillCategories(skills, { technicalLabel: 'Technical Skills' })

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
        <div style={styles.contactRow}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>|</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>|</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div style={{ ...styles.contactRow, marginTop: '4px' }}>
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
          {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
        </div>
      </div>

      {/* Education - First for academic template */}
      {education.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Education</h2>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={styles.entryInstitution}>{edu.institution}{edu.location && `, ${edu.location}`}</div>
                  {edu.gpa && <div style={styles.entryGPA}>GPA: {edu.gpa}</div>}
                </div>
                <span style={styles.entryDate}>{edu.graduationDate}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary / Research Interests */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Research Interests</h2>
          <p style={{ margin: 0, fontSize: sf(12), color: colors.gray700 }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Experience</h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{exp.title}</div>
                  <div style={styles.entryInstitution}>{exp.company}{exp.location && `, ${exp.location}`}</div>
                </div>
                <span style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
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

      {/* Projects / Publications */}
      {projects.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Projects & Publications</h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.publicationStyle}>
              <strong>{proj.name}</strong>
              {proj.technologies && <span> ({proj.technologies})</span>}
              {proj.description && <span>. {proj.description.split('\n')[0]}</span>}
              {proj.link && <span>. Available at: <a href={proj.link} style={styles.link}>{proj.link}</a></span>}
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {hasVisibleSkills(skills) && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Skills & Competencies</h2>
          <div style={styles.skillsSection}>
            {skillsLayout === 'compact-categorized' ? (
              renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '700', color: colors.gray900 },
                textStyle: { color: colors.gray700 },
                rowGap: spacing.listGap,
              })
            ) : (
              allSkillCategories.map((cat) => (
                <React.Fragment key={cat.key}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontWeight: '700', color: colors.gray900 },
                    textStyle: { color: colors.gray700 },
                    rowStyle: { marginBottom: spacing.listGap },
                  })}
                </React.Fragment>
              ))
            )}
          </div>
        </div>
      )}

      {/* Achievements / Honors */}
      {achievements.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Honors & Awards</h2>
          {achievements.map((achievement, index) => (
            <div key={index} style={{ fontSize: sf(12), color: colors.gray700, marginBottom: spacing.listGap }}>
              <strong>{achievement.title}</strong>{achievement.date && `, ${achievement.date}`}
            </div>
          ))}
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

export default AcademicTemplate
