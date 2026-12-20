import React from 'react'
import { CV_SECTION_KEYS } from '../../store/useResumeStore'
import {
  hasVisibleSkills,
  getAllSkillCategories,
  renderCompactCategorized,
  renderSkillsList,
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

const ElegantTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padding = getMargins(formatting?.margins)

  const elegantColors = {
    gold: '#b8860b',
    goldLight: '#f5f0e1',
    charcoal: '#36454f',
  }

  const styles = {
    container: {
      fontFamily: fonts.serif,
      fontSize: sf(12),
      lineHeight,
      color: elegantColors.charcoal,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      padding,
      border: `1px solid ${colors.gray200}`,
      boxSizing: 'border-box',
    },
    header: {
      textAlign: 'center',
      marginBottom: spacing.headerMargin,
      paddingBottom: spacing.headerPadding,
      position: 'relative',
    },
    headerDecor: {
      position: 'absolute',
      bottom: '0',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '120px',
      height: '2px',
      backgroundColor: elegantColors.gold,
    },
    name: {
      fontSize: sf(32),
      fontWeight: '400',
      color: elegantColors.charcoal,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      letterSpacing: '4px',
      textTransform: 'uppercase',
    },
    contactRow: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '24px',
      fontSize: sf(11),
      color: colors.gray600,
      letterSpacing: '0.5px',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(11),
      fontWeight: '400',
      color: elegantColors.gold,
      textTransform: 'uppercase',
      letterSpacing: '3px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      textAlign: 'center',
      ...printStyles.header,
    },
    sectionDivider: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: spacing.titleMargin,
      ...printStyles.header,
    },
    dividerLine: {
      flex: '1',
      height: '1px',
      backgroundColor: colors.gray300,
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
      fontWeight: '600',
      fontSize: sf(14),
      color: elegantColors.charcoal,
    },
    entrySubtitle: {
      fontStyle: 'italic',
      color: colors.gray600,
      fontSize: sf(12),
    },
    entryDate: {
      color: elegantColors.gold,
      fontSize: sf(11),
      fontStyle: 'italic',
      flexShrink: 0,
    },
    list: {
      paddingLeft: '20px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(12),
      color: colors.gray600,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    skillsElegant: {
      textAlign: skillsLayout === 'bullets' || skillsLayout === 'compact-categorized' ? 'left' : 'center',
      fontSize: sf(12),
      color: colors.gray600,
    },
    link: {
      color: elegantColors.gold,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: elegantColors.gold,
    headingColor: elegantColors.gold,
    borderColor: colors.gray300,
    titleColor: elegantColors.charcoal,
    textColor: colors.gray600,
    mutedColor: elegantColors.gold,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(11),
    itemTitleFontSize: sf(14),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
    letterSpacing: '3px',
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        {resume.photo?.enabled && resume.photo?.croppedImage && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <img
              src={resume.photo.croppedImage}
              alt="Profile"
              style={{
                width: '96px',
                height: '96px',
                objectFit: 'cover',
                borderRadius: getPhotoRadius(resume.photo.shape, '8px'),
                border: `3px solid ${elegantColors.goldLight}`,
                padding: '4px',
              }}
            />
          </div>
        )}
        <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
        <div style={styles.contactRow}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
        </div>
        <div style={{ ...styles.contactRow, marginTop: '8px' }}>
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
          {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
        </div>
        <div style={styles.headerDecor}></div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600, textAlign: 'center', fontStyle: 'italic', padding: '0 20px' }}>{personalInfo.summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <div style={styles.sectionDivider}>
            <span style={styles.dividerLine}></span>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Experience</h2>
            <span style={styles.dividerLine}></span>
          </div>
          {experience.map((exp, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{exp.title}</div>
                  <div style={styles.entrySubtitle}>{exp.company}{exp.location && ` — ${exp.location}`}</div>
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
          <div style={styles.sectionDivider}>
            <span style={styles.dividerLine}></span>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Education</h2>
            <span style={styles.dividerLine}></span>
          </div>
          {education.map((edu, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={styles.entrySubtitle}>{edu.institution}{edu.location && ` — ${edu.location}`}</div>
                  {edu.gpa && <div style={{ fontSize: sf(11), color: colors.gray500, marginTop: '2px' }}>GPA: {edu.gpa}</div>}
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
          <div style={styles.sectionDivider}>
            <span style={styles.dividerLine}></span>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Projects</h2>
            <span style={styles.dividerLine}></span>
          </div>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{proj.name}</div>
                  {proj.technologies && <div style={{ fontSize: sf(11), fontStyle: 'italic', color: colors.gray500 }}>{proj.technologies}</div>}
                </div>
                {proj.link && <a href={proj.link} style={{ ...styles.link, fontSize: sf(11), flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View Project', exportMode)}</a>}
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
          <div style={styles.sectionDivider}>
            <span style={styles.dividerLine}></span>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Expertise</h2>
            <span style={styles.dividerLine}></span>
          </div>
          <div style={styles.skillsElegant}>
            {skillsLayout === 'compact-categorized' ? (
              renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '600', color: elegantColors.charcoal },
                textStyle: { color: colors.gray600 },
                rowGap: spacing.listGap,
              })
            ) : (
              allSkillCategories.map((cat) => (
                <div key={cat.key} style={{ marginBottom: spacing.listGap, fontStyle: cat.type === 'soft' ? 'italic' : 'normal' }}>
                  {cat.type === 'languages' || (skills.useCategorizedTechnical && cat.type === 'technical') ? (
                    <span style={{ fontWeight: '600', color: elegantColors.charcoal }}>{cat.name}: </span>
                  ) : null}
                  {renderSkillsList(
                    cat.skills,
                    skillsLayout,
                    { backgroundColor: elegantColors.goldLight, color: elegantColors.charcoal },
                    { color: colors.gray600 },
                    skillsLayout === 'tags' ? { justifyContent: 'center' } : {}
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="section" style={styles.section}>
          <div style={styles.sectionDivider}>
            <span style={styles.dividerLine}></span>
            <h2 style={{ ...styles.sectionTitle, marginBottom: 0 }}>Honors</h2>
            <span style={styles.dividerLine}></span>
          </div>
          <div style={{ textAlign: 'center' }}>
            {achievements.map((achievement, index) => (
              <span key={index} style={{ fontSize: sf(12), color: colors.gray600 }}>
                {achievement.title}{achievement.date && ` (${achievement.date})`}
                {index < achievements.length - 1 && ' • '}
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

export default ElegantTemplate
