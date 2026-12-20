import React from 'react'
import { CV_SECTION_KEYS } from '../../store/useResumeStore'
import {
  hasVisibleSkills,
  getAllSkillCategories,
  getTechnicalSkillGroups,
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

const TechnicalTemplate = ({ resume, formatting }) => {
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
      fontSize: sf(26),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: '4px',
    },
    contactRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '12px',
      fontSize: sf(11),
      color: colors.gray600,
    },
    contactItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(12),
      fontWeight: '700',
      color: colors.green600,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      ...printStyles.header,
    },
    sectionIcon: {
      width: '16px',
      height: '16px',
      backgroundColor: colors.green100,
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: sf(10),
    },
    skillsGrid: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '8px',
      marginBottom: spacing.itemMargin,
    },
    skillCategory: {
      padding: '10px',
      backgroundColor: colors.gray50,
      borderRadius: '6px',
      borderLeft: `3px solid ${colors.green600}`,
    },
    skillCategoryTitle: {
      fontWeight: '600',
      fontSize: sf(11),
      color: colors.gray800,
      marginBottom: '6px',
    },
    skillTag: {
      backgroundColor: colors.white,
      border: `1px solid ${colors.gray200}`,
      padding: '2px 8px',
      borderRadius: '4px',
      fontSize: sf(10),
      color: colors.gray700,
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
      fontWeight: '600',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entryTech: {
      fontSize: sf(10),
      color: colors.green600,
      fontFamily: '"Consolas", "Monaco", monospace',
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(10),
      fontWeight: '500',
      flexShrink: 0,
    },
    list: {
      paddingLeft: '16px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(11),
      color: colors.gray600,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    link: {
      color: colors.green600,
      textDecoration: 'none',
    },
    projectCard: {
      padding: '10px',
      backgroundColor: colors.gray50,
      borderRadius: '6px',
      marginBottom: spacing.itemMargin,
      borderLeft: `3px solid ${colors.green600}`,
      ...printStyles.entry,
    },
  }

  const genericTheme = {
    accentColor: colors.green600,
    headingColor: colors.green600,
    borderColor: colors.green100,
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: colors.green100,
    badgeColor: colors.green600,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(12),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
    letterSpacing: '1px',
  }

  const allSkillCategories = getAllSkillCategories(skills)
  const techGroups = getTechnicalSkillGroups(skills)
  const usesAutoSplit = !skills.useCategorizedTechnical && (skills.technical?.length || 0) > 0
  const displayedTechCards = usesAutoSplit
    ? [
        { key: 'lf', name: 'Languages & Frameworks', skills: skills.technical.slice(0, Math.ceil(skills.technical.length / 2)) },
        { key: 'tt', name: 'Tools & Technologies', skills: skills.technical.slice(Math.ceil(skills.technical.length / 2)) },
      ].filter(c => c.skills.length > 0)
    : techGroups

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
        <div style={styles.contactRow}>
          {personalInfo.email && <span style={styles.contactItem}>📧 {personalInfo.email}</span>}
          {personalInfo.phone && <span style={styles.contactItem}>📱 {personalInfo.phone}</span>}
          {personalInfo.location && <span style={styles.contactItem}>📍 {personalInfo.location}</span>}
          {personalInfo.github && <a href={personalInfo.github} style={{ ...styles.contactItem, ...styles.link }}>{formatLinkLabel(personalInfo.github, '⌨️ GitHub', exportMode)}</a>}
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={{ ...styles.contactItem, ...styles.link }}>{formatLinkLabel(personalInfo.linkedin, '💼 LinkedIn', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={{ ...styles.contactItem, ...styles.link }}>{formatLinkLabel(personalInfo.portfolio, '🌐 Portfolio', exportMode)}</a>}
        </div>
      </div>

      {/* Skills - First for technical template */}
      {hasVisibleSkills(skills) && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>⚡</span>
            Technical Skills
          </h2>
          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(11), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '600', color: colors.gray800 },
                textStyle: { color: colors.gray600 },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <>
              {displayedTechCards.length > 0 && (
                <div style={styles.skillsGrid}>
                  {displayedTechCards.map((card) => (
                    <div key={card.key} style={styles.skillCategory}>
                      {renderSkillCategory(card.name, card.skills, skillsLayout, {
                        labelStyle: { ...styles.skillCategoryTitle, display: 'block' },
                        textStyle: { fontSize: sf(11), color: colors.gray700 },
                        tagStyle: styles.skillTag,
                        labelSuffix: '',
                      })}
                    </div>
                  ))}
                </div>
              )}
              {skills.includeSoftSkills !== false && skills.soft.length > 0 && (
                <div style={{ fontSize: sf(11), color: colors.gray600, marginBottom: spacing.listGap }}>
                  {renderSkillCategory('Soft Skills', skills.soft, skillsLayout, {
                    labelStyle: { fontWeight: '600', color: colors.gray800 },
                    textStyle: { color: colors.gray600 },
                    tagStyle: styles.skillTag,
                  })}
                </div>
              )}
              {skills.languages.length > 0 && (
                <div style={{ fontSize: sf(11), color: colors.gray600 }}>
                  {renderSkillCategory('Languages', skills.languages, skillsLayout, {
                    labelStyle: { fontWeight: '600', color: colors.gray800 },
                    textStyle: { color: colors.gray600 },
                    tagStyle: styles.skillTag,
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>👤</span>
            Summary
          </h2>
          <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600 }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Projects - Prominent in technical template */}
      {projects.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>🚀</span>
            Projects
          </h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.projectCard}>
              <div style={styles.entryHeader}>
                <div>
                  <span style={styles.entryTitle}>{proj.name}</span>
                  {proj.link && <a href={proj.link} style={{ ...styles.link, marginLeft: '8px', fontSize: sf(10) }}>{formatLinkLabel(proj.link, '↗', exportMode)}</a>}
                </div>
              </div>
              {proj.technologies && <div style={styles.entryTech}>{proj.technologies}</div>}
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

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>💼</span>
            Experience
          </h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{exp.title}</div>
                  <div style={{ fontSize: sf(12), color: colors.gray600 }}>{exp.company}{exp.location && ` • ${exp.location}`}</div>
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
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>🎓</span>
            Education
          </h2>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={{ fontSize: sf(11), color: colors.gray600 }}>{edu.institution}</div>
                </div>
                <div style={styles.entryDate}>{edu.graduationDate}{edu.gpa && ` | GPA: ${edu.gpa}`}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>🏆</span>
            Certifications
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {achievements.map((achievement, index) => (
              <span key={index} style={{ ...styles.skillTag, backgroundColor: colors.green100, borderColor: colors.green600 }}>
                {achievement.title}{achievement.date && ` (${achievement.date})`}
              </span>
            ))}
          </div>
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

export default TechnicalTemplate
