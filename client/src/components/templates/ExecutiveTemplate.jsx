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

const ExecutiveTemplate = ({ resume, formatting }) => {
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
      color: colors.gray900,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      padding,
      boxSizing: 'border-box',
    },
    header: {
      borderBottom: `3px solid ${colors.navy800}`,
      paddingBottom: spacing.headerPadding,
      marginBottom: spacing.headerMargin,
    },
    name: {
      fontSize: sf(32),
      fontWeight: '800',
      color: colors.navy800,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      letterSpacing: '1px',
    },
    contactGrid: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '20px',
      fontSize: sf(12),
      color: colors.gray700,
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: colors.navy800,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      borderBottom: `2px solid ${colors.navy800}`,
      paddingBottom: '6px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      paddingLeft: '12px',
      borderLeft: `3px solid ${colors.navy100}`,
      ...printStyles.entry,
    },
    entryHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '12px',
    },
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(14),
      color: colors.gray900,
    },
    entryCompany: {
      fontWeight: '600',
      color: colors.navy800,
      fontSize: sf(13),
    },
    entryLocation: {
      color: colors.gray600,
      fontSize: sf(12),
    },
    entryDate: {
      color: colors.gray600,
      fontSize: sf(11),
      fontWeight: '600',
      backgroundColor: colors.gray100,
      padding: '2px 8px',
      borderRadius: '4px',
      flexShrink: 0,
    },
    list: {
      paddingLeft: '16px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(12),
      color: colors.gray700,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    skillsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '8px',
      fontSize: sf(12),
    },
    skillCategory: {
      marginBottom: spacing.listGap,
    },
    link: {
      color: colors.navy800,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: colors.navy800,
    headingColor: colors.navy800,
    borderColor: colors.navy800,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray700,
    badgeBg: colors.gray100,
    badgeColor: colors.gray600,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(14),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
    letterSpacing: '1.5px',
  }

  const allSkillCategories = getAllSkillCategories(skills, { softLabel: 'Leadership' })

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
        <div style={styles.contactGrid}>
          {personalInfo.email && <span>✉ {personalInfo.email}</span>}
          {personalInfo.phone && <span>📞 {personalInfo.phone}</span>}
          {personalInfo.location && <span>📍 {personalInfo.location}</span>}
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
          {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Executive Summary</h2>
          <p style={{ margin: 0, fontSize: sf(13), color: colors.gray700 }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Professional Experience</h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{exp.title}</div>
                  <div style={styles.entryCompany}>{exp.company}</div>
                  {exp.location && <div style={styles.entryLocation}>{exp.location}</div>}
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
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={styles.entryCompany}>{edu.institution}</div>
                  {edu.location && <div style={styles.entryLocation}>{edu.location}</div>}
                  {edu.gpa && <div style={{ fontSize: sf(11), color: colors.gray600, marginTop: '2px' }}>GPA: {edu.gpa}</div>}
                </div>
                <div style={styles.entryDate}>{edu.graduationDate}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Key Projects</h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{proj.name}</div>
                  {proj.technologies && <div style={{ fontSize: sf(11), color: colors.gray600 }}>{proj.technologies}</div>}
                </div>
                {proj.link && <a href={proj.link} style={{ ...styles.link, fontSize: sf(11), flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View →', exportMode)}</a>}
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
          <h2 style={styles.sectionTitle}>Core Competencies</h2>
          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(12), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '700', color: colors.navy800 },
                textStyle: { color: colors.gray700 },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <div style={styles.skillsGrid}>
              {allSkillCategories.map((cat) => (
                <div key={cat.key} style={styles.skillCategory}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontWeight: '700', color: colors.navy800 },
                    textStyle: { color: colors.gray700 },
                    tagStyle: { backgroundColor: colors.gray100, color: colors.gray700 },
                  })}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Awards & Certifications</h2>
          <ul style={{ ...styles.list, paddingLeft: '16px' }}>
            {achievements.map((achievement, index) => (
              <li key={index} style={styles.listItem}>
                <strong>{achievement.title}</strong>{achievement.date && ` — ${achievement.date}`}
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

export default ExecutiveTemplate
