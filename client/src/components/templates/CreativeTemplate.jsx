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
  getPhotoRadius,
} from './PrintStyles'

const CreativeTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padding = getMargins(formatting?.margins)

  // Accent color based on color scheme
  const accentColors = {
    blue: { primary: '#3b82f6', light: '#dbeafe', dark: '#1d4ed8' },
    purple: { primary: '#8b5cf6', light: '#ede9fe', dark: '#6d28d9' },
    green: { primary: '#10b981', light: '#d1fae5', dark: '#047857' },
  }
  const accent = accentColors[formatting?.colorScheme] || accentColors.blue

  const styles = {
    container: {
      fontFamily: fonts.modern,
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
      position: 'relative',
      marginBottom: spacing.headerMargin,
      paddingLeft: '16px',
      borderLeft: `4px solid ${accent.primary}`,
    },
    name: {
      fontSize: sf(28),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: '4px',
    },
    contactRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      fontSize: sf(12),
      color: colors.gray600,
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(13),
      fontWeight: '700',
      color: accent.dark,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      ...printStyles.header,
    },
    sectionLine: {
      flex: '1',
      height: '2px',
      backgroundColor: accent.light,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      padding: '10px 12px',
      backgroundColor: colors.gray50,
      borderRadius: '6px',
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
    entryCompany: {
      color: accent.primary,
      fontSize: sf(12),
      fontWeight: '500',
    },
    entryDate: {
      color: colors.white,
      fontSize: sf(10),
      fontWeight: '600',
      backgroundColor: accent.primary,
      padding: '2px 8px',
      borderRadius: '10px',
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
    skillTags: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
    },
    skillTag: {
      backgroundColor: accent.light,
      color: accent.dark,
      padding: '4px 10px',
      borderRadius: '12px',
      fontSize: sf(11),
      fontWeight: '500',
    },
    link: {
      color: accent.primary,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: accent.primary,
    headingColor: accent.dark,
    borderColor: accent.light,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: accent.primary,
    badgeColor: colors.white,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(13),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
    letterSpacing: '1.5px',
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ flex: 1 }}>
            <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
            <div style={styles.contactRow}>
              {personalInfo.email && <span>📧 {personalInfo.email}</span>}
              {personalInfo.phone && <span>📱 {personalInfo.phone}</span>}
              {personalInfo.location && <span>📍 {personalInfo.location}</span>}
              {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
              {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
              {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
            </div>
          </div>
          {resume.photo?.enabled && resume.photo?.croppedImage && (
            <div style={{ marginLeft: '16px', flexShrink: 0 }}>
              <img
                src={resume.photo.croppedImage}
                alt="Profile"
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'cover',
                  borderRadius: getPhotoRadius(resume.photo.shape, '12px'),
                  boxShadow: `4px 4px 0px ${accent.light}`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600, fontStyle: 'italic', paddingLeft: '16px', borderLeft: `2px solid ${accent.light}` }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            Experience
            <span style={styles.sectionLine}></span>
          </h2>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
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

      {/* Education */}
      {education.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>
            Education
            <span style={styles.sectionLine}></span>
          </h2>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={styles.entryCompany}>{edu.institution}</div>
                  {edu.gpa && <div style={{ fontSize: sf(11), color: colors.gray500 }}>GPA: {edu.gpa}</div>}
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
          <h2 style={styles.sectionTitle}>
            Projects
            <span style={styles.sectionLine}></span>
          </h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{proj.name}</div>
                  {proj.technologies && <div style={{ fontSize: sf(10), color: accent.primary }}>{proj.technologies}</div>}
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
          <h2 style={styles.sectionTitle}>
            Skills
            <span style={styles.sectionLine}></span>
          </h2>
          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(11.5), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '600', color: accent.dark },
                textStyle: { color: colors.gray700 },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.listGap, fontSize: sf(11.5) }}>
              {allSkillCategories.map((cat) => (
                <React.Fragment key={cat.key}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontWeight: '600', color: accent.dark },
                    textStyle: { color: colors.gray700 },
                    tagStyle: cat.type === 'technical'
                      ? styles.skillTag
                      : { ...styles.skillTag, backgroundColor: colors.gray100, color: colors.gray700 },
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
          <h2 style={styles.sectionTitle}>
            Achievements
            <span style={styles.sectionLine}></span>
          </h2>
          <div style={styles.skillTags}>
            {achievements.map((achievement, index) => (
              <span key={index} style={{ ...styles.skillTag, backgroundColor: colors.gold100, color: colors.gold600 }}>
                🏆 {achievement.title}{achievement.date && ` (${achievement.date})`}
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

export default CreativeTemplate
