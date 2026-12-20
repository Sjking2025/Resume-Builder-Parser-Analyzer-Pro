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

// Uses Roboto from Google Fonts - clean, modern, professional
const SidebarTemplate = ({ resume, formatting }) => {
  const { personalInfo, education, skills, projects, experience, achievements } = resume
  const exportMode = formatting?.exportMode || 'digital'
  const sizeKey = formatting?.fontSize || 'medium'
  const spacingKey = formatting?.lineSpacing || 'normal'
  const skillsLayout = formatting?.skillsLayout || 'tags'
  const sf = (px) => scaleFont(px, sizeKey)

  const lineHeight = getLineHeight(spacingKey)
  const spacing = getSpacingScale(spacingKey)
  const padMap = { narrow: '18px', normal: '26px', wide: '34px' }
  const pad = padMap[formatting?.margins] || padMap.normal

  const accentColors = {
    blue: { primary: '#1e40af', light: '#dbeafe', bg: '#1e3a5f' },
    purple: { primary: '#6b21a8', light: '#f3e8ff', bg: '#4c1d95' },
    green: { primary: '#166534', light: '#dcfce7', bg: '#14532d' },
  }
  const accent = accentColors[formatting?.colorScheme] || accentColors.blue

  const styles = {
    container: {
      fontFamily: "'Roboto', 'Segoe UI', system-ui, sans-serif",
      fontSize: sf(12),
      lineHeight,
      color: colors.gray800,
      backgroundColor: colors.white,
      maxWidth: '210mm',
      margin: '0 auto',
      boxSizing: 'border-box',
    },
    splitRow: {
      display: 'flex',
      minHeight: '297mm',
    },
    sidebar: {
      width: '35%',
      backgroundColor: accent.bg,
      color: colors.white,
      padding: `${pad} 20px`,
      boxSizing: 'border-box',
    },
    main: {
      width: '65%',
      padding: pad,
      backgroundColor: colors.white,
      boxSizing: 'border-box',
    },
    name: {
      fontSize: sf(22),
      fontWeight: '700',
      color: colors.white,
      marginTop: 0,
      marginBottom: '4px',
      letterSpacing: '0.5px',
    },
    contactItem: {
      fontSize: sf(11),
      color: colors.gray200,
      marginBottom: '6px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      wordBreak: 'break-word',
    },
    sidebarSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    sidebarTitle: {
      fontSize: sf(11),
      fontWeight: '700',
      color: accent.light,
      textTransform: 'uppercase',
      letterSpacing: '1.5px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '4px',
      borderBottom: `1px solid ${accent.light}40`,
      ...printStyles.header,
    },
    mainSection: {
      marginBottom: spacing.sectionMargin,
      ...printStyles.section,
    },
    mainTitle: {
      fontSize: sf(13),
      fontWeight: '700',
      color: accent.primary,
      textTransform: 'uppercase',
      letterSpacing: '1px',
      marginTop: 0,
      marginBottom: spacing.titleMargin,
      paddingBottom: '4px',
      borderBottom: `2px solid ${accent.primary}`,
      ...printStyles.header,
    },
    entry: {
      marginBottom: spacing.itemMargin,
      ...printStyles.entry,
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
      color: colors.gray500,
      fontSize: sf(10),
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
    skillTag: {
      backgroundColor: 'rgba(255, 255, 255, 0.14)',
      color: colors.white,
      padding: '3px 8px',
      borderRadius: '3px',
      fontSize: sf(10),
    },
    link: {
      color: colors.gray200,
      textDecoration: 'none',
      fontSize: sf(10),
    },
  }

  const genericTheme = {
    accentColor: accent.primary,
    headingColor: accent.primary,
    borderColor: accent.primary,
    borderBottomWidth: '2px',
    titleColor: colors.gray900,
    textColor: colors.gray600,
    badgeBg: accent.light,
    badgeColor: accent.primary,
    sectionMargin: spacing.sectionMargin,
    headingFontSize: sf(13),
    itemTitleFontSize: sf(13),
    bodyFontSize: sf(11),
    metaFontSize: sf(10),
    lineHeight,
  }

  const techGroups = getTechnicalSkillGroups(skills)
  const allSkillCategories = getAllSkillCategories(skills)
  const hasCVSections = (resume.documentType === 'cv' && CV_SECTION_KEYS.some(key => resume[key]?.length > 0)) ||
    (resume.customSections && resume.customSections.length > 0)

  return (
    <div style={styles.container} className="resume-page">
      <div style={{ ...styles.splitRow, minHeight: hasCVSections ? 'auto' : '297mm' }}>
        {/* Left Sidebar */}
        <div style={styles.sidebar}>
          {/* Name & Contact */}
          <div style={{ marginBottom: spacing.headerMargin }}>
            <h1 style={styles.name}>{personalInfo.fullName || 'Your Name'}</h1>
            <div style={{ marginTop: '12px' }}>
              {personalInfo.email && <div style={styles.contactItem}>✉️ {personalInfo.email}</div>}
              {personalInfo.phone && <div style={styles.contactItem}>📞 {personalInfo.phone}</div>}
              {personalInfo.location && <div style={styles.contactItem}>📍 {personalInfo.location}</div>}
              {personalInfo.linkedin && <div style={styles.contactItem}><a href={personalInfo.linkedin} style={styles.link}>{formatLinkLabel(personalInfo.linkedin, 'LinkedIn', exportMode)}</a></div>}
              {personalInfo.github && <div style={styles.contactItem}><a href={personalInfo.github} style={styles.link}>{formatLinkLabel(personalInfo.github, 'GitHub', exportMode)}</a></div>}
              {personalInfo.portfolio && <div style={styles.contactItem}><a href={personalInfo.portfolio} style={styles.link}>{formatLinkLabel(personalInfo.portfolio, 'Portfolio', exportMode)}</a></div>}
            </div>
          </div>

          {skillsLayout === 'compact-categorized' ? (
            hasVisibleSkills(skills) && (
              <div className="section" style={styles.sidebarSection}>
                <h2 style={styles.sidebarTitle}>Skills</h2>
                <div style={{ fontSize: sf(10.5), lineHeight }}>
                  {renderCompactCategorized(allSkillCategories, {
                    columns: 1,
                    labelStyle: { fontWeight: '700', color: accent.light },
                    textStyle: { color: colors.gray200 },
                    rowGap: spacing.listGap,
                  })}
                </div>
              </div>
            )
          ) : (
            <>
              {/* Skills */}
              {(techGroups.length > 0 || (skills.includeSoftSkills !== false && skills.soft.length > 0)) && (
                <div className="section" style={styles.sidebarSection}>
                  <h2 style={styles.sidebarTitle}>Skills</h2>
                  {techGroups.map((group) => (
                    <div key={group.key} style={{ marginBottom: '8px', fontSize: sf(10.5), color: colors.gray200 }}>
                      {skills.useCategorizedTechnical && (
                        <div style={{ fontWeight: '600', color: accent.light, marginBottom: '2px' }}>{group.name}</div>
                      )}
                      {renderSkillsList(group.skills, skillsLayout, styles.skillTag, { color: colors.gray200 })}
                    </div>
                  ))}
                  {skills.includeSoftSkills !== false && skills.soft.length > 0 && (
                    <div style={{ fontSize: sf(10.5), color: colors.gray200 }}>
                      {(skills.useCategorizedTechnical || skillsLayout !== 'tags') && (
                        <div style={{ fontWeight: '600', color: accent.light, marginBottom: '2px' }}>Soft Skills</div>
                      )}
                      {renderSkillsList(
                        skills.soft,
                        skillsLayout,
                        { ...styles.skillTag, backgroundColor: `${accent.light}30` },
                        { color: colors.gray200 }
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Languages */}
              {skills.languages.length > 0 && (
                <div className="section" style={styles.sidebarSection}>
                  <h2 style={styles.sidebarTitle}>Languages</h2>
                  {skillsLayout === 'tags' ? (
                    skills.languages.map((lang, idx) => (
                      <div key={idx} style={{ fontSize: sf(11), color: colors.gray200, marginBottom: '3px' }}>• {lang}</div>
                    ))
                  ) : (
                    <div style={{ fontSize: sf(11), color: colors.gray200 }}>
                      {renderSkillsList(skills.languages, skillsLayout, styles.skillTag, { color: colors.gray200 })}
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Education */}
          {education.length > 0 && (
            <div className="section" style={styles.sidebarSection}>
              <h2 style={styles.sidebarTitle}>Education</h2>
              {education.map((edu, idx) => (
                <div key={idx} className="entry" style={{ marginBottom: spacing.itemMargin }}>
                  <div style={{ fontWeight: '600', fontSize: sf(12), color: colors.white }}>{edu.degree}</div>
                  <div style={{ fontSize: sf(11), color: colors.gray300 }}>{edu.institution}</div>
                  <div style={{ fontSize: sf(10), color: colors.gray400 }}>{edu.graduationDate}{edu.gpa && ` • GPA: ${edu.gpa}`}</div>
                </div>
              ))}
            </div>
          )}

          {/* Achievements */}
          {achievements.length > 0 && (
            <div className="section" style={styles.sidebarSection}>
              <h2 style={styles.sidebarTitle}>Achievements</h2>
              {achievements.map((ach, idx) => (
                <div key={idx} style={{ fontSize: sf(11), color: colors.gray200, marginBottom: '4px' }}>
                  🏆 {ach.title}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div style={styles.main}>
          {/* Summary */}
          {personalInfo.summary && (
            <div className="section" style={styles.mainSection}>
              <h2 style={styles.mainTitle}>Profile</h2>
              <p style={{ margin: 0, fontSize: sf(12), color: colors.gray600 }}>{personalInfo.summary}</p>
            </div>
          )}

          {/* Experience */}
          {experience.length > 0 && (
            <div className="section" style={styles.mainSection}>
              <h2 style={styles.mainTitle}>Experience</h2>
              {experience.map((exp, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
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

          {/* Projects */}
          {projects.length > 0 && (
            <div className="section" style={styles.mainSection}>
              <h2 style={styles.mainTitle}>Projects</h2>
              {projects.map((proj, idx) => (
                <div key={idx} className="entry" style={styles.entry}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px' }}>
                    <div style={styles.entryTitle}>{proj.name}</div>
                    {proj.link && <a href={proj.link} style={{ color: accent.primary, fontSize: sf(10), textDecoration: 'none', flexShrink: 0 }}>{formatLinkLabel(proj.link, 'View →', exportMode)}</a>}
                  </div>
                  {proj.technologies && <div style={{ fontSize: sf(10), color: colors.gray500 }}>{proj.technologies}</div>}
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

      {/* CV & Custom Sections — full-width below the flex split row */}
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

export default SidebarTemplate
