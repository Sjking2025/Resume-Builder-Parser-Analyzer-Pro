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

// Uses Lato from Google Fonts - elegant, professional, highly readable
const TwoColumnTemplate = ({ resume, formatting }) => {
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

  const styles = {
    container: {
      fontFamily: "'Lato', 'Helvetica Neue', Arial, sans-serif",
      fontSize: sf(12),
      lineHeight,
      color: colors.gray800,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      padding: '0',
      boxSizing: 'border-box',
    },
    header: {
      backgroundColor: colors.gray900,
      color: colors.white,
      padding: `${spacing.headerMargin} ${pad}`,
      textAlign: 'center',
    },
    name: {
      fontSize: sf(26),
      fontWeight: '700',
      color: colors.white,
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      letterSpacing: '2px',
      textTransform: 'uppercase',
    },
    contactRow: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '16px',
      fontSize: sf(11),
      color: colors.gray300,
    },
    body: {
      display: 'flex',
      padding: '0',
    },
    leftColumn: {
      width: '40%',
      padding: pad,
      backgroundColor: colors.gray50,
      borderRight: `1px solid ${colors.gray200}`,
      boxSizing: 'border-box',
    },
    rightColumn: {
      width: '60%',
      padding: pad,
      boxSizing: 'border-box',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(12),
      fontWeight: '700',
      color: colors.gray900,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '6px',
      borderBottom: `2px solid ${colors.gray900}`,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      ...printStyles.entry,
    },
    entryTitle: {
      fontWeight: '700',
      fontSize: sf(13),
      color: colors.gray900,
    },
    entrySubtitle: {
      color: colors.gray600,
      fontSize: sf(12),
    },
    entryDate: {
      color: colors.gray500,
      fontSize: sf(10),
      marginTop: '2px',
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
    skillItem: {
      fontSize: sf(11),
      color: colors.gray700,
      padding: '4px 0',
      borderBottom: `1px solid ${colors.gray200}`,
    },
    link: {
      color: colors.gray300,
      textDecoration: 'none',
    },
  }

  const genericTheme = {
    accentColor: colors.gray900,
    headingColor: colors.gray900,
    borderColor: colors.gray900,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    mutedColor: colors.gray500,
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(12),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
    letterSpacing: '1.5px',
  }

  const techGroups = getTechnicalSkillGroups(skills)
  const allSkillCategories = getAllSkillCategories(skills)
  const hasCVSections = (resume.documentType === 'cv' && CV_SECTION_KEYS.some(key => resume[key]?.length > 0)) ||
    (resume.customSections && resume.customSections.length > 0)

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
        <div style={{ ...styles.contactRow, marginTop: '6px' }}>
          {personalInfo.linkedin && <a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a>}
          {personalInfo.github && <a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a>}
          {personalInfo.portfolio && <a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>}
        </div>
      </div>

      {/* Two Column Body */}
      <div style={styles.body}>
        {/* Left Column */}
        <div style={styles.leftColumn}>
          {/* Summary */}
          {personalInfo.summary && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>About Me</h2>
              <p style={{ margin: 0, fontSize: sf(11), color: colors.gray600 }}>{personalInfo.summary}</p>
            </div>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={styles.entryTitle}>{edu.degree}</div>
                  <div style={styles.entrySubtitle}>{edu.institution}</div>
                  <div style={styles.entryDate}>{edu.graduationDate}{edu.gpa && ` | GPA: ${edu.gpa}`}</div>
                </div>
              ))}
            </div>
          )}

          {skillsLayout === 'compact-categorized' ? (
            hasVisibleSkills(skills) && (
              <div className="section" style={styles.section}>
                <h2 style={styles.sectionTitle}>Skills</h2>
                <div style={{ fontSize: sf(11), lineHeight }}>
                  {renderCompactCategorized(allSkillCategories, {
                    columns: 1,
                    labelStyle: { fontWeight: '700', color: colors.gray900 },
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
                <div className="section" style={styles.section}>
                  <h2 style={styles.sectionTitle}>Technical Skills</h2>
                  {techGroups.map((group) => (
                    <div key={group.key} style={{ marginBottom: techGroups.length > 1 ? '8px' : 0 }}>
                      {skills.useCategorizedTechnical && (
                        <div style={{ fontWeight: '700', fontSize: sf(10.5), color: colors.gray900, marginBottom: '2px' }}>{group.name}</div>
                      )}
                      {skillsLayout === 'tags' && !skills.useCategorizedTechnical ? (
                        group.skills.map((skill, idx) => (
                          <div key={idx} style={styles.skillItem}>{skill}</div>
                        ))
                      ) : (
                        <div style={{ fontSize: sf(11), color: colors.gray700 }}>
                          {renderSkillsList(group.skills, skillsLayout, { backgroundColor: colors.white, border: `1px solid ${colors.gray200}`, color: colors.gray700 }, { color: colors.gray700 })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Soft Skills */}
              {(skills.includeSoftSkills !== false && skills.soft.length > 0) && (
                <div className="section" style={styles.section}>
                  <h2 style={styles.sectionTitle}>Soft Skills</h2>
                  {skillsLayout === 'tags' ? (
                    skills.soft.map((skill, idx) => (
                      <div key={idx} style={styles.skillItem}>{skill}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(11), color: colors.gray700 }}>
                      {renderSkillsList(skills.soft, skillsLayout, { backgroundColor: colors.white, border: `1px solid ${colors.gray200}`, color: colors.gray700 }, { color: colors.gray700 })}
                    </div>
                  )}
                </div>
              )}

              {/* Languages */}
              {skills.languages.length > 0 && (
                <div className="section" style={styles.section}>
                  <h2 style={styles.sectionTitle}>Languages</h2>
                  {skillsLayout === 'tags' ? (
                    skills.languages.map((lang, idx) => (
                      <div key={idx} style={styles.skillItem}>{lang}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(11), color: colors.gray700 }}>
                      {renderSkillsList(skills.languages, skillsLayout, { backgroundColor: colors.white, border: `1px solid ${colors.gray200}`, color: colors.gray700 }, { color: colors.gray700 })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Achievements</h2>
              {achievements.map((ach, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ fontSize: sf(11), color: colors.gray700 }}>{ach.title}</div>
                  {ach.date && <div style={{ fontSize: sf(10), color: colors.gray500 }}>{ach.date}</div>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={styles.rightColumn}>
          {/* Experience */}
          {experience.length > 0 && (
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Work Experience</h2>
              {experience.map((exp, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div style={styles.entryTitle}>{exp.title}</div>
                    <div style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</div>
                  </div>
                  <div style={styles.entrySubtitle}>{exp.company}{exp.location && `, ${exp.location}`}</div>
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
            <div className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Projects</h2>
              {projects.map((proj, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div style={styles.entryTitle}>{proj.name}</div>
                    {proj.link && <a href={proj.link} style={{ color: colors.gray600, fontSize: sf(10), textDecoration: 'none', flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View →', exportMode)}</a>}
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
              ))}
            </div>
          )}
        </div>
      </div>

      {/* CV & Custom Sections — inside padded full-width wrapper */}
      {hasCVSections && (
        <div style={{ padding: `${spacing.sectionMargin} ${pad} ${pad} ${pad}` }}>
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

export default TwoColumnTemplate
