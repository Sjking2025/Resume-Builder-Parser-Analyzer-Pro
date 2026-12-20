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
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'

const CompactTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'compact'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const marginMap = { narrow: '16px 20px', normal: '24px 28px', wide: '32px 36px' }
  const padding = marginMap[formatting?.margins] || marginMap.normal

  const styles = {
    container: {
      fontFamily: fonts.sansSerif,
      fontSize: sf(11),
      lineHeight,
      color: colors.gray900,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      padding,
      boxSizing: 'border-box',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px',
      borderBottom: `1px solid ${colors.gray300}`,
      paddingBottom: spacing.headerPadding,
      marginBottom: spacing.headerMargin,
    },
    nameSection: {
      flex: '1',
    },
    name: {
      fontSize: sf(20),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: '2px',
    },
    contactSection: {
      textAlign: 'right',
      fontSize: sf(10),
      color: colors.gray600,
      lineHeight,
      flexShrink: 0,
    },
    twoColumn: {
      display: 'flex',
      gap: '20px',
    },
    mainColumn: {
      flex: '2',
      minWidth: 0,
    },
    sideColumn: {
      flex: '1',
      minWidth: 0,
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(11),
      fontWeight: '700',
      color: colors.gray800,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      borderBottom: `1px solid ${colors.gray200}`,
      paddingBottom: '2px',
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
      gap: '8px',
    },
    entryTitle: {
      fontWeight: '600',
      fontSize: sf(11),
      color: colors.gray900,
    },
    entrySubtitle: {
      color: colors.gray600,
      fontSize: sf(10),
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(10),
      flexShrink: 0,
    },
    list: {
      paddingLeft: '12px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(10),
      color: colors.gray700,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    skillsCompact: {
      fontSize: sf(10),
      color: colors.gray700,
      marginBottom: spacing.listGap,
    },
    link: {
      color: colors.gray600,
      textDecoration: 'none',
    },
    summaryText: {
      margin: 0,
      fontSize: sf(10),
      color: colors.gray700,
      lineHeight,
    },
  }

  const genericTheme = {
    accentColor: colors.gray700,
    headingColor: colors.gray800,
    borderColor: colors.gray200,
    titleColor: colors.gray900,
    textColor: colors.gray700,
    mutedColor: colors.gray500,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(11),
    itemTitleFontSize: sf(11),
    bodyFontSize: sf(10),
    metaFontSize: sf(9.5),
    lineHeight,
    letterSpacing: '0.5px',
  }

  const allSkillCategories = getAllSkillCategories(skills, {
    technicalLabel: 'Tech',
    softLabel: 'Soft',
    languagesLabel: 'Lang',
  })

  return (
    <div style={styles.container} className="resume-page">
      {/* Compact Header */}
      <div style={styles.header}>
        <div style={styles.nameSection}>
          <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
          {personalInfo.summary && (
            <p style={styles.summaryText}>{personalInfo.summary}</p>
          )}
        </div>
        <div style={styles.contactSection}>
          {personalInfo.email && <div>{personalInfo.email}</div>}
          {personalInfo.phone && <div>{personalInfo.phone}</div>}
          {personalInfo.location && <div>{personalInfo.location}</div>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end', marginTop: '4px' }}>
            {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
            {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
            {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
          </div>
        </div>
      </div>

      {/* Two Column Layout */}
      <div style={styles.twoColumn}>
        {/* Main Column */}
        <div style={styles.mainColumn}>
          {/* Experience */}
          {experience.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Experience</h2>
              {experience.map((exp, index) => (
                <div key={index} className="entry" style={styles.entry}>
                  <div style={styles.entryHeader}>
                    <div>
                      <span style={styles.entryTitle}>{exp.title}</span>
                      <span style={styles.entrySubtitle}> | {exp.company}</span>
                    </div>
                    <div style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</div>
                  </div>
                  {exp.description && (
                    <ul style={styles.list}>
                      {exp.description.split('\n').filter(Boolean).slice(0, 3).map((line, i) => (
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
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Projects</h2>
              {projects.map((proj, index) => (
                <div key={index} className="entry" style={styles.entry}>
                  <div style={styles.entryHeader}>
                    <span style={styles.entryTitle}>{proj.name}</span>
                    {proj.technologies && <span style={{ fontSize: sf(9), color: colors.gray500 }}>{proj.technologies}</span>}
                  </div>
                  {proj.description && (
                    <ul style={styles.list}>
                      {proj.description.split('\n').filter(Boolean).slice(0, 2).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Side Column */}
        <div style={styles.sideColumn}>
          {/* Education */}
          {education.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Education</h2>
              {education.map((edu, index) => (
                <div key={index} className="entry" style={{ marginBottom: spacing.itemMargin }}>
                  <div style={styles.entryTitle}>{edu.degree}</div>
                  <div style={{ fontSize: sf(10), color: colors.gray600 }}>{edu.institution}</div>
                  <div style={{ fontSize: sf(9), color: colors.gray500 }}>{edu.graduationDate}{edu.gpa && ` | GPA: ${edu.gpa}`}</div>
                </div>
              ))}
            </div>
          )}

          {/* Skills */}
          {hasVisibleSkills(skills) && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Skills</h2>
              {skillsLayout === 'compact-categorized' ? (
                <div style={{ fontSize: sf(10), lineHeight }}>
                  {renderCompactCategorized(allSkillCategories, {
                    columns: 1,
                    labelStyle: { fontWeight: '700', color: colors.gray800 },
                    textStyle: { color: colors.gray700 },
                    rowGap: spacing.listGap,
                  })}
                </div>
              ) : (
                allSkillCategories.map((cat) => (
                  <React.Fragment key={cat.key}>
                    {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                      labelStyle: { fontWeight: '700', color: colors.gray800 },
                      textStyle: { color: colors.gray700 },
                      rowStyle: styles.skillsCompact,
                    })}
                  </React.Fragment>
                ))
              )}
            </div>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Awards</h2>
              {achievements.map((achievement, index) => (
                <div key={index} style={{ fontSize: sf(10), color: colors.gray600, marginBottom: spacing.listGap }}>
                  • {achievement.title}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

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

export default CompactTemplate
