import React from 'react'
import { CV_SECTION_KEYS } from '../../store/useResumeStore'
import {
  hasVisibleSkills,
  renderCompactCategorized,
  renderSkillCategory,
  renderSkillsList,
} from '../../utils/renderSkills'
import GenericSection from './GenericSection'
import {
  printStyles,
  getLineHeight,
  getSpacingScale,
  getMargins,
  scaleFont,
  stripBulletPrefix,
  formatLinkLabel,
} from './PrintStyles'

// Blue Accent template - Single column with blue section headers and categorized skills
// Uses system-ui font for maximum compatibility
const BlueAccentTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padding = getMargins(formatting?.margins)

  const accentColors = {
    blue: { primary: '#2563eb', light: '#dbeafe' },
    purple: { primary: '#7c3aed', light: '#f3e8ff' },
    green: { primary: '#059669', light: '#d1fae5' },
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
    header: {
      textAlign: 'center',
      marginBottom: spacing.headerMargin,
      borderBottom: `2px solid ${accent.primary}`,
      paddingBottom: spacing.headerPadding,
    },
    name: {
      fontSize: sf(32),
      fontWeight: '700',
      color: '#111827',
      letterSpacing: '2px',
      margin: 0,
    },
    contactRow: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '12px',
      fontSize: sf(12),
      color: '#4b5563',
      marginTop: '8px',
    },
    contactItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    contactLink: {
      color: accent.primary,
      textDecoration: 'none',
    },
    section: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sectionTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: accent.primary,
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: spacing.titleMargin,
      marginTop: '0',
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
    },
    entryTitle: {
      fontSize: sf(14),
      fontWeight: '700',
      color: '#111827',
    },
    entryCompany: {
      fontSize: sf(13),
      color: '#111827',
    },
    entryDate: {
      fontSize: sf(12),
      color: '#4b5563',
      flexShrink: 0,
    },
    list: {
      margin: `${spacing.listGap} 0 0`,
      paddingLeft: '18px',
      fontSize: sf(12),
      color: '#374151',
    },
    listItem: {
      marginBottom: spacing.listGap,
      lineHeight,
    },
    paragraph: {
      margin: `0 0 ${spacing.listGap}`,
      fontSize: sf(12),
      lineHeight,
      color: '#374151',
    },
    skillsGrid: {
      fontSize: sf(12),
      color: '#374151',
    },
    skillRow: {
      marginBottom: spacing.listGap,
      lineHeight,
    },
    skillLabel: {
      fontWeight: '700',
      color: '#111827',
    },
  }

  const genericTheme = {
    accentColor: accent.primary,
    headingColor: accent.primary,
    borderColor: accent.light,
    titleColor: '#111827',
    textColor: '#374151',
    badgeBg: accent.light,
    badgeColor: accent.primary,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(14),
    itemTitleFontSize: sf(14),
    bodyFontSize: sf(12),
    metaFontSize: sf(11),
    lineHeight,
  }

  // Helper to categorize technical skills when useCategorizedTechnical is off
  const categorizeSkills = (technicalSkills) => {
    const languages = ['Python', 'Java', 'JavaScript', 'C', 'C++', 'TypeScript', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin']
    const webDev = ['HTML', 'HTML5', 'CSS', 'CSS3', 'React', 'React.js', 'Angular', 'Vue', 'Vue.js', 'Node.js', 'Express', 'Express.js', 'Bootstrap', 'Tailwind', 'WordPress', 'Next.js', 'jQuery']
    const databases = ['MongoDB', 'MySQL', 'PostgreSQL', 'SQL', 'SQLite', 'Redis', 'Oracle', 'Firebase']
    const tools = ['Git', 'GitHub', 'VS Code', 'Postman', 'Figma', 'Docker', 'Linux', 'AWS', 'Azure', 'Canva', 'Power BI', 'Microsoft Office', 'Jira']

    const result = {
      programmingLanguages: [],
      webDevelopment: [],
      databases: [],
      tools: [],
      other: [],
    }

    technicalSkills.forEach(skill => {
      const skillLower = skill.toLowerCase()
      if (languages.some(l => skillLower.includes(l.toLowerCase()))) {
        result.programmingLanguages.push(skill)
      } else if (webDev.some(w => skillLower.includes(w.toLowerCase()))) {
        result.webDevelopment.push(skill)
      } else if (databases.some(d => skillLower.includes(d.toLowerCase()))) {
        result.databases.push(skill)
      } else if (tools.some(t => skillLower.includes(t.toLowerCase()))) {
        result.tools.push(skill)
      } else {
        result.other.push(skill)
      }
    })

    return result
  }

  const autoCategorized = categorizeSkills(skills.technical || [])
  const hasAutoTech = !skills.useCategorizedTechnical && (skills.technical?.length || 0) > 0
  const hasCustomTech = skills.useCategorizedTechnical && (skills.technicalCategories || []).some(c => c.skills?.length > 0)

  const techGroups = hasCustomTech
    ? skills.technicalCategories.filter(c => c.skills?.length > 0).map((c, idx) => ({ key: `custom-${idx}`, name: c.name, skills: c.skills }))
    : hasAutoTech
      ? [
          { key: 'prog', name: 'Programming Languages', skills: autoCategorized.programmingLanguages },
          { key: 'web', name: 'Web Development', skills: autoCategorized.webDevelopment },
          { key: 'db', name: 'Databases', skills: autoCategorized.databases },
          { key: 'tools', name: 'Tools', skills: autoCategorized.tools },
          { key: 'other', name: 'Other', skills: autoCategorized.other },
        ].filter(g => g.skills.length > 0)
      : []

  const allCompactCategories = [
    ...techGroups,
    ...(skills.includeSoftSkills !== false && skills.soft?.length > 0 ? [{ key: 'soft', name: 'Soft Skills', skills: skills.soft }] : []),
    ...(skills.languages?.length > 0 ? [{ key: 'lang', name: 'Languages', skills: skills.languages }] : []),
  ]

  return (
    <div style={styles.container} className="resume-page">
      {/* Header */}
      <header style={styles.header}>
        <h1 style={styles.name}>{personalInfo.fullName || 'YOUR NAME'}</h1>
        <div style={styles.contactRow}>
          {personalInfo.location && (
            <span style={styles.contactItem}>📍 {personalInfo.location}</span>
          )}
          {personalInfo.phone && (
            <span style={styles.contactItem}>📞 {personalInfo.phone}</span>
          )}
          {personalInfo.email && (
            <span style={styles.contactItem}>✉️ <a href={`mailto:${personalInfo.email}`} style={styles.contactLink}>{personalInfo.email}</a></span>
          )}
          {personalInfo.linkedin && (
            <span style={styles.contactItem}>🔗 <a href={personalInfo.linkedin} style={styles.contactLink}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a></span>
          )}
          {personalInfo.github && (
            <span style={styles.contactItem}>💻 <a href={personalInfo.github} style={styles.contactLink}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a></span>
          )}
          {personalInfo.portfolio && (
            <span style={styles.contactItem}>🌐 <a href={personalInfo.portfolio} style={styles.contactLink}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a></span>
          )}
        </div>
      </header>

      {/* Career Objective / Summary */}
      {personalInfo.summary && (
        <section className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Career Objective</h2>
          <p style={styles.paragraph}>{personalInfo.summary}</p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Internship Experience</h2>
          {experience.map((exp, idx) => (
            <article key={idx} className="entry" style={styles.entry}>
              <div style={styles.entryHeader}>
                <div>
                  <span style={styles.entryTitle}>{exp.title}</span>
                  <span style={styles.entryCompany}> – {exp.company}</span>
                </div>
                <span style={styles.entryDate}>{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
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
              <div style={styles.entryTitle}>
                {proj.name}
                {proj.technologies && <span style={{ fontWeight: '400', color: '#4b5563' }}> ({proj.technologies})</span>}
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

      {/* Education */}
      {education.length > 0 && (
        <section className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Education</h2>
          {education.map((edu, idx) => (
            <article key={idx} className="entry" style={styles.entry}>
              <div>
                <span style={styles.entryTitle}>{edu.degree}{edu.field && ` in ${edu.field}`}</span>
                <span style={styles.entryCompany}> – {edu.institution}{edu.location && `, ${edu.location}`}</span>
                <span style={styles.entryDate}> ({edu.graduationDate})</span>
              </div>
              {edu.gpa && <div style={{ fontSize: sf(12), color: '#4b5563' }}>CGPA: {edu.gpa}</div>}
            </article>
          ))}
        </section>
      )}

      {skillsLayout === 'compact-categorized' ? (
        hasVisibleSkills(skills) && (
          <section className="section" style={styles.section}>
            <h2 style={styles.sectionTitle}>Skills</h2>
            <div style={styles.skillsGrid}>
              {renderCompactCategorized(allCompactCategories, {
                columns: 2,
                labelStyle: styles.skillLabel,
                textStyle: { color: '#374151' },
                rowGap: spacing.listGap,
              })}
            </div>
          </section>
        )
      ) : (
        <>
          {/* Technical Skills - Categorized */}
          {techGroups.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Technical Skills</h2>
              <div style={styles.skillsGrid}>
                {techGroups.map((group) => (
                  <React.Fragment key={group.key}>
                    {renderSkillCategory(group.name, group.skills, skillsLayout, {
                      labelStyle: styles.skillLabel,
                      textStyle: { color: '#374151' },
                      rowStyle: styles.skillRow,
                      tagStyle: { backgroundColor: accent.light, color: accent.primary },
                    })}
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}

          {/* Soft Skills */}
          {(skills.includeSoftSkills !== false && skills.soft.length > 0) && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Soft Skills</h2>
              <div style={{ fontSize: sf(12), color: '#374151' }}>
                {renderSkillsList(skills.soft, skillsLayout)}
              </div>
            </section>
          )}

          {/* Certifications / Achievements */}
          {achievements.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Certifications</h2>
              <ul style={styles.list}>
                {achievements.map((ach, idx) => (
                  <li key={idx} style={styles.listItem}>
                    {ach.title}{ach.date && ` (${ach.date})`}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Additional Information - Languages */}
          {skills.languages.length > 0 && (
            <section className="section" style={styles.section}>
              <h2 style={styles.sectionTitle}>Additional Information</h2>
              <div style={{ fontSize: sf(12), color: '#374151' }}>
                {renderSkillCategory('Languages Known', skills.languages, skillsLayout, {
                  labelStyle: styles.skillLabel,
                  textStyle: { color: '#374151' },
                })}
              </div>
            </section>
          )}
        </>
      )}

      {/* Certifications in compact-categorized mode too */}
      {skillsLayout === 'compact-categorized' && achievements.length > 0 && (
        <section className="section" style={styles.section}>
          <h2 style={styles.sectionTitle}>Certifications</h2>
          <ul style={styles.list}>
            {achievements.map((ach, idx) => (
              <li key={idx} style={styles.listItem}>
                {ach.title}{ach.date && ` (${ach.date})`}
              </li>
            ))}
          </ul>
        </section>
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

export default BlueAccentTemplate
