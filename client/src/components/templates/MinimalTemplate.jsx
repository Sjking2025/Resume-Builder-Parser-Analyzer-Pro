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

const MinimalTemplate = ({ resume, formatting }) => {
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
      fontFamily: fonts.sansSerif,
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
      marginBottom: spacing.headerMargin,
    },
    name: {
      fontSize: sf(28),
      fontWeight: '300',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      letterSpacing: '4px',
      textTransform: 'uppercase',
    },
    contactRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '20px',
      fontSize: sf(11),
      color: colors.gray500,
      letterSpacing: '0.5px',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(11),
      fontWeight: '600',
      color: colors.gray400,
      textTransform: 'uppercase',
      letterSpacing: '2px',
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
      alignItems: 'baseline',
      gap: '12px',
      marginBottom: spacing.listGap,
    },
    entryTitle: {
      fontWeight: '500',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entrySubtitle: {
      color: colors.gray600,
      fontSize: sf(12),
    },
    entryDate: {
      color: colors.gray400,
      fontSize: sf(11),
      flexShrink: 0,
    },
    list: {
      paddingLeft: '0',
      margin: `${spacing.listGap} 0 0 0`,
      listStyle: 'none',
      fontSize: sf(12),
      color: colors.gray600,
    },
    listItem: {
      marginBottom: spacing.listGap,
      paddingLeft: '12px',
      position: 'relative',
    },
    skillLine: {
      marginBottom: spacing.listGap,
      fontSize: sf(12),
      color: colors.gray600,
    },
    link: {
      color: colors.gray500,
      textDecoration: 'none',
    },
    divider: {
      height: '1px',
      backgroundColor: colors.gray200,
      margin: `${spacing.sectionMargin} 0`,
    },
  }

  const genericTheme = {
    accentColor: colors.gray600,
    headingColor: colors.gray400,
    borderColor: colors.gray200,
    titleColor: colors.gray900,
    textColor: colors.gray600,
    mutedColor: colors.gray400,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(11),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
    letterSpacing: '2px',
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
        <div style={styles.contactRow}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
          {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600 }}>{personalInfo.summary}</p>
        </div>
      )}

      <div style={styles.divider} />

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Experience</h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <span style={styles.entryTitle}>{exp.title}</span>
                  <span style={{ color: colors.gray400 }}> — </span>
                  <span style={styles.entrySubtitle}>{exp.company}</span>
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
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Education</h2>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <span style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</span>
                  <span style={{ color: colors.gray400 }}> — </span>
                  <span style={styles.entrySubtitle}>{edu.institution}</span>
                </div>
                <div style={styles.entryDate}>{edu.graduationDate}</div>
              </div>
              {edu.gpa && <div style={{ fontSize: sf(11), color: colors.gray500, marginTop: '2px' }}>GPA: {edu.gpa}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Projects</h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <span style={styles.entryTitle}>{proj.name}</span>
                {proj.technologies && <span style={{ fontSize: sf(11), color: colors.gray400 }}>{proj.technologies}</span>}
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

      {/* Skills */}
      {hasVisibleSkills(skills) && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Skills</h2>
          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(12), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '500', color: colors.gray800 },
                textStyle: { color: colors.gray600 },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <div>
              {allSkillCategories.map((cat) => (
                <React.Fragment key={cat.key}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontWeight: '500', color: colors.gray800 },
                    textStyle: { color: colors.gray600 },
                    rowStyle: styles.skillLine,
                  })}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Achievements</h2>
          {achievements.map((achievement, index) => (
            <div key={index} style={{ fontSize: sf(12), color: colors.gray600, marginBottom: spacing.listGap }}>
              {achievement.title}{achievement.date && ` — ${achievement.date}`}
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

export default MinimalTemplate
