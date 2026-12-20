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
  printStyles,
  getLineHeight,
  getSpacingScale,
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'

// Clean Grid template - 2:1 two-column layout with header
// Uses system-ui font for maximum compatibility
const CleanGridTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const marginMap = { narrow: '16px 20px', normal: '24px 32px', wide: '36px 44px' }
  const padding = marginMap[formatting?.margins] || marginMap.normal

  const accentColors = {
    blue: '#2563eb',
    purple: '#7c3aed',
    green: '#059669',
  }
  const accent = accentColors[formatting?.colorScheme] || accentColors.blue

  const styles = {
    container: {
      fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      fontSize: sf(12),
      lineHeight,
      color: '#111827',
      backgroundColor: '#ffffff',
      maxWidth: '210mm',
      margin: '0 auto',
      padding,
      boxSizing: 'border-box',
    },
    headerTop: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '16px',
      marginBottom: spacing.titleMargin,
    },
    name: {
      fontSize: sf(28),
      fontWeight: '600',
      color: '#111827',
      letterSpacing: '0.03em',
      textTransform: 'uppercase',
      margin: 0,
    },
    tagline: {
      fontSize: sf(13),
      marginTop: '4px',
      marginBottom: 0,
      color: '#111827',
      lineHeight,
    },
    contact: {
      textAlign: 'right',
      fontSize: sf(12),
      lineHeight,
      color: '#111827',
      flexShrink: 0,
    },
    contactLink: {
      color: accent,
      textDecoration: 'none',
    },
    section: {
      marginTop: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(16),
      fontWeight: '600',
      color: '#111827',
      textTransform: 'uppercase',
      borderBottom: '1px solid #e5e7eb',
      paddingBottom: '4px',
      marginBottom: spacing.titleMargin,
      marginTop: 0,
      ...printStyles.header,
    },
    twoColumn: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '24px',
    },
    entry: {
      marginBottom: spacing.itemMargin,
      ...printStyles.entry,
    },
    entryTitle: {
      fontSize: sf(14),
      fontWeight: '600',
      color: '#111827',
      margin: 0,
    },
    subRow: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '8px',
      fontSize: sf(12),
      color: '#4b5563',
      marginTop: '1px',
    },
    list: {
      margin: `${spacing.listGap} 0 0`,
      paddingLeft: '18px',
      fontSize: sf(13),
      lineHeight,
    },
    listItem: {
      marginBottom: spacing.listGap,
      color: '#111827',
    },
    muted: {
      color: '#4b5563',
      fontSize: sf(12),
    },
    label: {
      fontWeight: '600',
    },
    paragraph: {
      margin: `2px 0 ${spacing.listGap}`,
      fontSize: sf(12.5),
      lineHeight,
      color: '#111827',
    },
  }

  const genericTheme = {
    accentColor: accent,
    headingColor: '#111827',
    borderColor: '#e5e7eb',
    titleColor: '#111827',
    textColor: '#111827',
    mutedColor: '#4b5563',
    showDatePill: false,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(16),
    itemTitleFontSize: sf(14),
    bodyFontSize: sf(12.5),
    metaFontSize: sf(12),
    lineHeight,
    letterSpacing: '0px',
  }

  const allSkillCategories = getAllSkillCategories(skills)

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <header>
        <div style={styles.headerTop}>
          <div>
            <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
            {personalInfo.summary && (
              <p style={styles.tagline}>{personalInfo.summary}</p>
            )}
          </div>
          <div style={styles.contact}>
            {personalInfo.location && <div>{personalInfo.location}</div>}
            {personalInfo.phone && <div>Phone: {personalInfo.phone}</div>}
            {personalInfo.email && <div>Email: {personalInfo.email}</div>}
            {personalInfo.linkedin && (
              <div>
                LinkedIn: <a href={personalInfo.linkedin} style={styles.contactLink}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn Profile', exportMode)}</a>
              </div>
            )}
            {personalInfo.github && (
              <div>
                GitHub: <a href={personalInfo.github} style={styles.contactLink}>{formatLinkLabel(personalInfo.github, 'GitHub Profile', exportMode)}</a>
              </div>
            )}
            {personalInfo.portfolio && (
              <div>
                Portfolio: <a href={personalInfo.portfolio} style={styles.contactLink}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Two-Column Layout */}
      <div style={styles.twoColumn}>
        {/* Left Column - Experience & Projects */}
        <div>
          {/* Experience */}
          {experience.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Experience</h2>
              {experience.map((exp, idx) => (
                <article key={idx} className="entry" style={styles.entry}>
                  <h3 style={styles.entryTitle}>{exp.title}</h3>
                  <div style={styles.subRow}>
                    <span style={styles.muted}>{exp.company}{exp.location && ` · ${exp.location}`}</span>
                    <span style={{ ...styles.muted, flexShrink: 0 }}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                  </div>
                  {exp.description && (
                    <ul style={styles.list}>
                      {exp.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </section>
          )}

          {/* Projects */}
          {projects.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Projects</h2>
              {projects.map((proj, idx) => (
                <article key={idx} className="entry" style={styles.entry}>
                  <h3 style={styles.entryTitle}>{proj.name}</h3>
                  <div style={styles.subRow}>
                    <span style={styles.muted}>{proj.technologies}</span>
                  </div>
                  {proj.description && (
                    <ul style={styles.list}>
                      {proj.description.split('\n').filter(Boolean).map((line, i) => (
                        <li key={i} style={{ ...styles.listItem, marginLeft: `${(line.match(/^\s*/)[0].length) * 8}px` }}>{stripBulletPrefix(line)}</li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </section>
          )}
        </div>

        {/* Right Column - Education, Skills, Achievements */}
        <div>
          {/* Education */}
          {education.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Education</h2>
              {education.map((edu, idx) => (
                <article key={idx} className="entry" style={styles.entry}>
                  <h3 style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</h3>
                  <p style={{ ...styles.muted, margin: 0 }}>{edu.institution}</p>
                  <p style={{ ...styles.muted, margin: 0 }}>Expected Graduation: {edu.graduationDate}</p>
                  {edu.gpa && <p style={{ ...styles.muted, margin: 0 }}>CGPA: {edu.gpa}</p>}
                </article>
              ))}
            </section>
          )}

          {/* Skills */}
          {hasVisibleSkills(skills) && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Technical Skills</h2>
              {skillsLayout === 'compact-categorized' ? (
                <div style={{ fontSize: sf(12), lineHeight }}>
                  {renderCompactCategorized(allSkillCategories, {
                    columns: 1,
                    labelStyle: styles.label,
                    textStyle: { color: '#111827' },
                    rowGap: spacing.listGap,
                  })}
                </div>
              ) : (
                allSkillCategories.map((cat) => (
                  <React.Fragment key={cat.key}>
                    {renderSkillCategory(cat.name, cat.skills, skillsLayout, {
                      labelStyle: styles.label,
                      textStyle: { color: '#111827' },
                      rowStyle: styles.paragraph,
                    })}
                  </React.Fragment>
                ))
              )}
            </section>
          )}

          {/* Achievements / Certifications */}
          {achievements.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Certifications</h2>
              <ul style={styles.list}>
                {achievements.map((ach, idx) => (
                  <li key={idx} style={styles.listItem}>
                    {ach.title}{ach.date && `, ${ach.date}`}
                  </li>
                ))}
              </ul>
            </section>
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

export default CleanGridTemplate
