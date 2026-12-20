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

const CorporateTemplate = ({ resume, formatting }) => {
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
      padding: '0',
      boxSizing: 'border-box',
    },
    headerBar: {
      backgroundColor: colors.navy800,
      color: colors.white,
      padding: `${spacing.headerMargin} ${padding}`,
      marginBottom: spacing.headerMargin,
    },
    name: {
      fontSize: sf(26),
      fontWeight: '700',
      color: colors.white,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
    },
    contactRow: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '20px',
      fontSize: sf(11),
      color: colors.gray200,
    },
    body: {
      padding: `0 ${padding} ${padding} ${padding}`,
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(13),
      fontWeight: '700',
      color: colors.navy800,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      borderBottom: `2px solid ${colors.navy800}`,
      paddingBottom: '4px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      display: 'grid',
      gridTemplateColumns: '120px 1fr',
      gap: '16px',
      ...printStyles.entry,
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(11),
      textAlign: 'right',
      paddingTop: '2px',
    },
    entryContent: {},
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entryCompany: {
      fontWeight: '600',
      color: colors.navy600,
      fontSize: sf(12),
    },
    entryLocation: {
      color: colors.gray500,
      fontSize: sf(11),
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
    skillsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
      gap: '8px',
      fontSize: sf(11),
    },
    skillCategory: {
      padding: '8px',
      backgroundColor: colors.gray50,
      borderRadius: '4px',
    },
    skillCategoryTitle: {
      fontWeight: '700',
      color: colors.navy800,
      fontSize: sf(10),
      textTransform: 'uppercase',
      marginBottom: '4px',
    },
    link: {
      color: colors.gray200,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: colors.navy600,
    headingColor: colors.navy800,
    borderColor: colors.navy800,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    mutedColor: colors.gray500,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(13),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(11),
    lineHeight,
    letterSpacing: '1px',
  }

  const allSkillCategories = getAllSkillCategories(skills, { softLabel: 'Professional' })

  return (
    <div style={styles.container} className="resume-page">
      {/* Header Bar */}
      <div style={styles.headerBar}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ flex: 1 }}>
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
          {resume.photo?.enabled && resume.photo?.croppedImage && (
            <div style={{ marginLeft: '24px', flexShrink: 0 }}>
              <img
                src={resume.photo.croppedImage}
                alt="Profile"
                style={{
                  width: '80px',
                  height: '80px',
                  objectFit: 'cover',
                  borderRadius: getPhotoRadius(resume.photo.shape, '4px'),
                  border: `2px solid ${colors.white}`,
                }}
              />
            </div>
          )}
        </div>
      </div>

      <div style={styles.body}>
        {/* Summary */}
        {personalInfo.summary && (
          <div className="section" style={styles.section}>
            <h2 style={styles.sectionTitle}>Professional Profile</h2>
            <p style={{ margin: 0, fontSize: sf(12), color: colors.gray700 }}>{personalInfo.summary}</p>
          </div>
        )}

        {/* Experience */}
        {experience.length > 0 && (
          <div className="section" style={styles.section}>
            <h2 style={styles.sectionTitle}>Professional Experience</h2>
            {experience.map((exp, index) => (
              <div key={index} className="entry" style={styles.entry}>
                <div style={styles.entryDate}>{exp.startDate}<br />–<br />{exp.current ? 'Present' : exp.endDate}</div>
                <div style={styles.entryContent}>
                  <div style={styles.entryTitle}>{exp.title}</div>
                  <div style={styles.entryCompany}>{exp.company}</div>
                  {exp.location && <div style={styles.entryLocation}>{exp.location}</div>}
                  {exp.description && (
                    <ul style={styles.list}>
                      {exp.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </div>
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
                <div style={styles.entryDate}>{edu.graduationDate}</div>
                <div style={styles.entryContent}>
                  <div style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</div>
                  <div style={styles.entryCompany}>{edu.institution}</div>
                  {edu.location && <div style={styles.entryLocation}>{edu.location}</div>}
                  {edu.gpa && <div style={{ fontSize: sf(11), color: colors.gray600, marginTop: '2px' }}>GPA: {edu.gpa}</div>}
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
              <div key={index} className="entry" style={{ ...styles.entry, gridTemplateColumns: '1fr' }}>
                <div style={styles.entryContent}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
                    <div style={styles.entryTitle}>{proj.name}</div>
                    {proj.link && <a href={proj.link} style={{ color: colors.navy600, fontSize: sf(11), textDecoration: 'none', flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View', exportMode)}</a>}
                  </div>
                  {proj.technologies && <div style={{ fontSize: sf(10), color: colors.gray500, marginTop: '2px' }}>{proj.technologies}</div>}
                  {proj.description && (
                    <ul style={styles.list}>
                      {proj.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {hasVisibleSkills(skills) && (
          <div className="section" style={styles.section}>
            <h2 style={styles.sectionTitle}>Core Competencies</h2>
            {skillsLayout === 'compact-categorized' ? (
              <div style={{ fontSize: sf(11), lineHeight }}>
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
                      labelStyle: { ...styles.skillCategoryTitle, display: 'block' },
                      textStyle: { color: colors.gray700 },
                      labelSuffix: '',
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
                  <strong>{achievement.title}</strong>{achievement.date && ` (${achievement.date})`}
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
    </div>
  )
}

export default CorporateTemplate
