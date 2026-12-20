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

const ProfessionalTemplate = ({ resume, formatting }) => {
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
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px',
      marginBottom: spacing.headerMargin,
      paddingBottom: spacing.headerPadding,
      borderBottom: `2px solid ${colors.blue600}`,
    },
    nameSection: {},
    name: {
      fontSize: sf(26),
      fontWeight: '700',
      color: colors.gray900,
      marginTop: 0,
      marginBottom: '2px',
    },
    location: {
      fontSize: sf(13),
      color: colors.gray600,
    },
    contactSection: {
      textAlign: 'right',
      fontSize: sf(12),
      color: colors.gray600,
    },
    contactItem: {
      marginBottom: '2px',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: colors.blue600,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '4px',
      borderBottom: `1px solid ${colors.gray200}`,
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
    entryCompany: {
      color: colors.blue600,
      fontSize: sf(12),
      fontWeight: '500',
    },
    entryLocation: {
      color: colors.gray500,
      fontSize: sf(11),
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(11),
      backgroundColor: colors.blue100,
      padding: '2px 8px',
      borderRadius: '4px',
      flexShrink: 0,
    },
    list: {
      paddingLeft: '16px',
      margin: `${spacing.listGap} 0 0 0`,
      fontSize: sf(12),
      color: colors.gray600,
    },
    listItem: {
      marginBottom: spacing.listGap,
    },
    skillsRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '6px',
      marginBottom: spacing.listGap,
    },
    skillTag: {
      backgroundColor: colors.gray100,
      color: colors.gray700,
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: sf(11),
    },
    skillTagPrimary: {
      backgroundColor: colors.blue100,
      color: colors.blue600,
      padding: '3px 10px',
      borderRadius: '4px',
      fontSize: sf(11),
    },
    link: {
      color: colors.blue600,
      textDecoration: 'none',
    },
    summaryBox: {
      backgroundColor: colors.gray50,
      padding: '12px 16px',
      borderRadius: '6px',
      borderLeft: `3px solid ${colors.blue600}`,
    },
  }

  const genericTheme = {
    accentColor: colors.blue600,
    headingColor: colors.blue600,
    borderColor: colors.gray200,
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: colors.blue100,
    badgeColor: colors.gray500,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          {resume.photo?.enabled && resume.photo?.croppedImage && (
            <div style={{ flexShrink: 0 }}>
              <img
                src={resume.photo.croppedImage}
                alt="Profile"
                style={{
                  width: '72px',
                  height: '72px',
                  objectFit: 'cover',
                  borderRadius: getPhotoRadius(resume.photo.shape, '4px'),
                }}
              />
            </div>
          )}
          <div style={styles.nameSection}>
            <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
            {personalInfo.location && <div style={styles.location}>📍 {personalInfo.location}</div>}
          </div>
        </div>
        <div style={styles.contactSection}>
          {personalInfo.email && <div style={styles.contactItem}>✉️ {personalInfo.email}</div>}
          {personalInfo.phone && <div style={styles.contactItem}>📞 {personalInfo.phone}</div>}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'flex-end', marginTop: '4px' }}>
            {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
            {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
            {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
          </div>
        </div>
      </div>

      {/* Summary */}
      {personalInfo.summary && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Professional Summary</h2>
          <div style={styles.summaryBox}>
            <p style={{ margin: 0, fontSize: sf(12), color: colors.gray700 }}>{personalInfo.summary}</p>
          </div>
        </div>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <div className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Work Experience</h2>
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
          <h2 style={styles.sectionTitle}>Projects</h2>
          {projects.map((proj, index) => (
            <div key={index} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <div style={styles.entryTitle}>{proj.name}</div>
                  {proj.technologies && <div style={{ fontSize: sf(11), color: colors.gray500 }}>{proj.technologies}</div>}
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
          <h2 style={styles.sectionTitle}>Skills</h2>
          {skillsLayout === 'compact-categorized' ? (
            <div style={{ fontSize: sf(12), lineHeight }}>
              {renderCompactCategorized(allSkillCategories, {
                columns: 2,
                labelStyle: { fontWeight: '600', color: colors.gray700 },
                textStyle: { color: colors.gray600 },
                rowGap: spacing.listGap,
              })}
            </div>
          ) : (
            <div style={{ fontSize: sf(12) }}>
              {allSkillCategories.map((cat) => (
                <React.Fragment key={cat.key}>
                  {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                    labelStyle: { fontSize: sf(11), fontWeight: '600', color: colors.gray700 },
                    textStyle: { color: colors.gray600 },
                    rowStyle: { marginBottom: spacing.listGap },
                    tagStyle: cat.type === 'technical' ? styles.skillTagPrimary : styles.skillTag,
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
          <h2 style={styles.sectionTitle}>Certifications & Awards</h2>
          <div style={styles.skillsRow}>
            {achievements.map((achievement, index) => (
              <span key={index} style={{ ...styles.skillTagPrimary, backgroundColor: colors.gold100, color: colors.gold600 }}>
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

export default ProfessionalTemplate
