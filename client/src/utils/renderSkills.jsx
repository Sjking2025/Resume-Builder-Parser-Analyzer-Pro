import React from 'react';

/**
 * Checks if there are any visible skills respecting includeSoftSkills and categorized technical skills.
 */
export const hasVisibleSkills = (skills) => {
  if (!skills) return false;
  const hasTech = skills.useCategorizedTechnical && Array.isArray(skills.technicalCategories)
    ? skills.technicalCategories.some(cat => Array.isArray(cat.skills) && cat.skills.length > 0)
    : Array.isArray(skills.technical) && skills.technical.length > 0;
  const hasSoft = skills.includeSoftSkills !== false && Array.isArray(skills.soft) && skills.soft.length > 0;
  const hasLang = Array.isArray(skills.languages) && skills.languages.length > 0;
  return hasTech || hasSoft || hasLang;
};

/**
 * Builds normalized technical skill groups honoring useCategorizedTechnical.
 */
export const getTechnicalSkillGroups = (skills, fallbackName = 'Technical') => {
  if (!skills) return [];
  if (skills.useCategorizedTechnical && Array.isArray(skills.technicalCategories)) {
    return skills.technicalCategories
      .filter(cat => Array.isArray(cat.skills) && cat.skills.length > 0)
      .map((cat, idx) => ({ key: `tech-cat-${idx}`, name: cat.name || fallbackName, skills: cat.skills }));
  }
  if (Array.isArray(skills.technical) && skills.technical.length > 0) {
    return [{ key: 'tech-default', name: fallbackName, skills: skills.technical }];
  }
  return [];
};

/**
 * Builds normalized skill categories (technical, optional soft skills, languages).
 */
export const getAllSkillCategories = (skills, options = {}) => {
  if (!skills) return [];
  const {
    technicalLabel = 'Technical',
    softLabel = 'Soft Skills',
    languagesLabel = 'Languages',
    includeLanguages = true,
  } = options;

  const categories = getTechnicalSkillGroups(skills, technicalLabel).map(g => ({
    ...g,
    type: 'technical',
  }));

  if (skills.includeSoftSkills !== false && Array.isArray(skills.soft) && skills.soft.length > 0) {
    categories.push({ key: 'soft', name: softLabel, skills: skills.soft, type: 'soft' });
  }

  if (includeLanguages && Array.isArray(skills.languages) && skills.languages.length > 0) {
    categories.push({ key: 'languages', name: languagesLabel, skills: skills.languages, type: 'languages' });
  }

  return categories;
};

/**
 * Renders an array of skills based on the user's layout preference.
 * Supports: 'tags', 'bullets', 'comma' (and 'compact-categorized' falls back to inline comma here).
 */
export const renderSkillsList = (skillArray, layout = 'tags', tagStyle = {}, textStyle = {}, containerStyle = {}) => {
  if (!skillArray || skillArray.length === 0) return null;

  if (layout === 'comma' || layout === 'compact-categorized') {
    return (
      <span style={{ ...textStyle, lineHeight: 'inherit', ...containerStyle }}>
        {skillArray.join(', ')}
      </span>
    );
  }

  if (layout === 'bullets') {
    return (
      <ul style={{ ...textStyle, listStyleType: 'disc', paddingLeft: '18px', margin: '3px 0 0 0', lineHeight: 'inherit', ...containerStyle }}>
        {skillArray.map((skill, i) => (
          <li key={i} style={{ marginBottom: '2px' }}>{skill}</li>
        ))}
      </ul>
    );
  }

  // tags (default)
  const defaultTagStyle = {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    padding: '2px 8px',
    borderRadius: '14px',
    fontSize: '0.88em',
    fontWeight: '500',
    display: 'inline-block',
    color: textStyle?.color || 'inherit',
    lineHeight: '1.35',
    ...tagStyle,
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '3px', ...containerStyle }}>
      {skillArray.map((skill, i) => (
        <span key={i} style={defaultTagStyle}>
          {skill}
        </span>
      ))}
    </div>
  );
};

/**
 * Renders categories in the compact 2-column (or 1-column for sidebars) text layout.
 */
export const renderCompactCategorized = (categories, options = {}) => {
  if (!categories || categories.length === 0) return null;
  const {
    columns = 2,
    labelStyle = { fontWeight: '600' },
    textStyle = {},
    rowGap = '4px',
    containerStyle = {},
  } = options;

  if (columns <= 1) {
    return (
      <div style={{ lineHeight: 'inherit', ...containerStyle }}>
        {categories.map((cat) => (
          <div key={cat.key} style={{ marginBottom: rowGap }}>
            <span style={labelStyle}>{cat.name}: </span>
            <span style={textStyle}>{cat.skills.join(', ')}</span>
          </div>
        ))}
      </div>
    );
  }

  const rows = [];
  for (let i = 0; i < categories.length; i += 2) {
    rows.push(categories.slice(i, i + 2));
  }

  return (
    <div style={{ lineHeight: 'inherit', ...containerStyle }}>
      {rows.map((row, rIdx) => (
        <div key={`comp-row-${rIdx}`} style={{ display: 'flex', marginBottom: rowGap }}>
          <div style={{ flex: '1 1 0%', paddingRight: row[1] ? '12px' : 0 }}>
            <span style={labelStyle}>{row[0].name}: </span>
            <span style={textStyle}>{row[0].skills.join(', ')}</span>
          </div>
          {row[1] && (
            <div style={{ flex: '1 1 0%', paddingLeft: '12px' }}>
              <span style={labelStyle}>{row[1].name}: </span>
              <span style={textStyle}>{row[1].skills.join(', ')}</span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

/**
 * Renders a labeled skill category with valid HTML nesting across all layouts.
 */
export const renderSkillCategory = (label, skillArray, layout = 'tags', options = {}) => {
  if (!skillArray || skillArray.length === 0) return null;
  const {
    tagStyle = {},
    textStyle = {},
    labelStyle = { fontWeight: '600' },
    containerStyle = {},
    rowStyle = {},
    labelSuffix = ': ',
  } = options;

  const isInline = layout === 'comma' || layout === 'compact-categorized';

  return (
    <div style={rowStyle}>
      <span style={labelStyle}>{label}{isInline ? labelSuffix : ':'}</span>
      {renderSkillsList(skillArray, layout, tagStyle, textStyle, containerStyle)}
    </div>
  );
};
