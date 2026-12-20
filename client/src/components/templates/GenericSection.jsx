import React from 'react'
import { CV_SECTION_LABELS } from '../../store/useResumeStore'
import { printStyles } from './PrintStyles'

const GenericSection = ({ title, items, theme = {} }) => {
  if (!items || items.length === 0) return null

  const {
    accentColor = '#2563eb',
    headingColor,
    borderColor = '#e5e7eb',
    titleColor = '#111827',
    textColor = '#374151',
    mutedColor = '#6b7280',
    badgeBg = '#dbeafe',
    badgeColor = '#6b7280',
    showDatePill = true,
    sectionMargin = '18px',
    headingFontSize = '14px',
    itemTitleFontSize = '13px',
    bodyFontSize = '12px',
    metaFontSize = '11px',
    lineHeight = 'inherit',
    letterSpacing = '0.5px',
    borderBottomWidth = '1px',
    containerStyle = {},
  } = theme

  const displayTitle = CV_SECTION_LABELS[title] || title

  return (
    <div className="section" style={{ marginBottom: sectionMargin, ...printStyles.section, ...containerStyle }}>
      <h2 style={{
        fontSize: headingFontSize,
        fontWeight: '700',
        color: headingColor || accentColor,
        textTransform: 'uppercase',
        letterSpacing,
        marginTop: 0,
        marginBottom: '10px',
        paddingBottom: '4px',
        borderBottom: `${borderBottomWidth} solid ${borderColor}`,
        ...printStyles.header,
      }}>
        {displayTitle}
      </h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {items.map((item, index) => (
          <div key={index} className="entry" style={printStyles.entry}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px', marginBottom: '2px' }}>
              <h3 style={{ fontSize: itemTitleFontSize, fontWeight: '700', color: titleColor, margin: 0 }}>
                {item.title || item.name}
              </h3>
              {item.date && (
                <span style={showDatePill ? {
                  fontSize: metaFontSize,
                  fontWeight: '500',
                  color: badgeColor,
                  backgroundColor: badgeBg,
                  padding: '2px 8px',
                  borderRadius: '4px',
                  flexShrink: 0,
                } : {
                  fontSize: metaFontSize,
                  color: mutedColor,
                  flexShrink: 0,
                }}>
                  {item.date}
                </span>
              )}
            </div>
            {item.description && (
              <p style={{ fontSize: bodyFontSize, color: textColor, lineHeight, whiteSpace: 'pre-wrap', margin: '4px 0 0 0' }}>
                {item.description}
              </p>
            )}
            {item.url && (
              <a href={item.url} target="_blank" rel="noreferrer" style={{ fontSize: metaFontSize, color: accentColor, textDecoration: 'none' }}>
                {item.url}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default GenericSection


