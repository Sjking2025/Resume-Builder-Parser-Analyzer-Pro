import React, { useState } from 'react'
import useResumeStore from '../store/useResumeStore'
import PersonalInfoForm from '../components/editor/PersonalInfoForm'
import EducationForm from '../components/editor/EducationForm'
import SkillsForm from '../components/editor/SkillsForm'
import ExperienceForm from '../components/editor/ExperienceForm'
import ProjectsForm from '../components/editor/ProjectsForm'
import AchievementsForm from '../components/editor/AchievementsForm'
import GenericSectionForm from '../components/editor/GenericSectionForm'
import CustomSectionForm from '../components/editor/CustomSectionForm'
import LivePreview from '../components/preview/LivePreview'
import ResumeImportModal from '../components/import/ResumeImportModal'
import { FaPalette, FaHome, FaFileUpload, FaExchangeAlt } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { CV_SECTION_LABELS, CV_SECTION_KEYS } from '../store/useResumeStore'
import { COLOR_SCHEME_TEMPLATES } from '../components/templates/PrintStyles'
import { AnimatedContent, Dropdown } from '../components/reactbits'

const TEMPLATE_GROUPS = [
  {
    label: 'Standard',
    options: [
      { value: 'ats', label: 'ATS Friendly', badge: 'ATS', badgeTone: 'green' },
      { value: 'modern', label: 'Modern' },
    ],
  },
  {
    label: 'Traditional',
    options: [
      { value: 'classic', label: 'Classic (Serif)' },
      { value: 'elegant', label: 'Elegant' },
    ],
  },
  {
    label: 'Professional',
    options: [
      { value: 'executive', label: 'Executive' },
      { value: 'corporate', label: 'Corporate' },
      { value: 'professional', label: 'Professional' },
    ],
  },
  {
    label: 'Modern',
    options: [
      { value: 'minimal', label: 'Minimal' },
      { value: 'creative', label: 'Creative' },
    ],
  },
  {
    label: 'Specialized',
    options: [
      { value: 'technical', label: 'Technical' },
      { value: 'academic', label: 'Academic' },
      { value: 'compact', label: 'Compact' },
    ],
  },
  {
    label: 'Sidebar Layouts',
    options: [
      { value: 'sidebar', label: 'Sidebar (Split)' },
      { value: 'twocolumn', label: 'Two Column' },
      { value: 'modernsplit', label: 'Modern Split' },
      { value: 'boldheader', label: 'Bold Header' },
      { value: 'cleangrid', label: 'Clean Grid (2:1)' },
      { value: 'blueaccent', label: 'Blue Accent' },
    ],
  },
]

const FONT_SIZE_OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]

const LINE_SPACING_OPTIONS = [
  { value: 'tight', label: 'Tight', description: 'Extreme ATS compactness' },
  { value: 'compact', label: 'Compact' },
  { value: 'normal', label: 'Normal' },
  { value: 'relaxed', label: 'Relaxed' },
]

const MARGIN_OPTIONS = [
  { value: 'narrow', label: 'Narrow' },
  { value: 'normal', label: 'Normal' },
  { value: 'wide', label: 'Wide' },
]

const COLOR_SCHEME_OPTIONS = [
  { value: 'blue', label: 'Blue', swatch: '#2563eb' },
  { value: 'purple', label: 'Purple', swatch: '#7c3aed' },
  { value: 'green', label: 'Green', swatch: '#059669' },
]

const EXPORT_MODE_OPTIONS = [
  { value: 'digital', label: 'Digital/ATS', description: 'Shows full clickable URLs' },
  { value: 'print', label: 'Print Copy', description: 'Shows clean labels only' },
]

const SKILLS_LAYOUT_OPTIONS = [
  { value: 'tags', label: 'Pill Tags' },
  { value: 'bullets', label: 'Bullets' },
  { value: 'comma', label: 'Comma Separated' },
  { value: 'compact-categorized', label: 'Compact Categorized', description: '2-column ATS density' },
]

const EditorPage = () => {
  const { setTemplate, resume, formatting, updateFormatting, isDirty, loadResume } = useResumeStore()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('personal')
  const [showImportModal, setShowImportModal] = useState(false)

  // Handle resume import from parsed PDF
  const handleImport = (parsedData) => {
    // Define empty personal info to ensure we clear data if it's missing in parsed content
    const emptyPersonalInfo = {
      fullName: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      github: '',
      portfolio: '',
      summary: '',
    }

    loadResume({
      ...resume,
      id: resume.id,
      templateId: resume.templateId, // Keep current template
      personalInfo: parsedData.personalInfo || emptyPersonalInfo,
      education: parsedData.education || [],
      experience: parsedData.experience || [],
      projects: parsedData.projects || [],
      skills: parsedData.skills || { technical: [], soft: [], languages: [] },
      achievements: parsedData.achievements || [],
      // Ensure CV sections are retained if present
      documentType: parsedData.documentType || 'resume',
      ...CV_SECTION_KEYS.reduce((acc, key) => ({ ...acc, [key]: parsedData[key] || [] }), {}),
      customSections: parsedData.customSections || [],
    })
  }

  // Base resume sections
  const baseSections = [
    { id: 'personal', name: 'Personal Info', component: PersonalInfoForm },
    { id: 'experience', name: 'Experience', component: ExperienceForm },
    { id: 'education', name: 'Education', component: EducationForm },
    { id: 'projects', name: 'Projects', component: ProjectsForm },
    { id: 'skills', name: 'Skills', component: SkillsForm },
    { id: 'achievements', name: 'Achievements', component: AchievementsForm },
  ]

  // Add CV sections dynamically if they have data or if in CV mode
  const cvSections = resume.documentType === 'cv' ? CV_SECTION_KEYS.map(key => ({
    id: key,
    name: CV_SECTION_LABELS[key],
    component: () => <GenericSectionForm sectionKey={key} fields={[
      { name: 'title', label: 'Title / Name', placeholder: 'Enter title' },
      { name: 'description', label: 'Description', type: 'textarea', placeholder: 'Details...' },
      { name: 'date', label: 'Date / Year', placeholder: 'e.g. 2024' },
      // Optional fields for certain sections
      ...(key === 'publications' ? [{ name: 'url', label: 'URL / DOI', placeholder: 'https://...' }] : [])
    ]} />
  })) : []

  // Custom sections tab
  const customSectionTab = resume.documentType === 'cv' || (resume.customSections && resume.customSections.length > 0)
    ? [{ id: 'custom', name: 'Custom Sections', component: CustomSectionForm }]
    : []

  const sections = [...baseSections, ...cvSections, ...customSectionTab]

  const supportsColorScheme = COLOR_SCHEME_TEMPLATES.includes(resume.templateId)

  const ActiveComponent = sections.find(s => s.id === activeSection)?.component

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-md sticky top-0 z-40">
        <div className="max-w-screen-2xl mx-auto px-6 py-3 space-y-2.5">
          {/* Top Bar: Navigation & Actions */}
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/')}
                className="text-gray-600 hover:text-primary-600 transition-colors flex items-center gap-2 shrink-0"
              >
                <FaHome /> Home
              </button>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent shrink-0">
                Resume Builder
              </h1>
              {isDirty && (
                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full shrink-0">
                  Unsaved Changes
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              {resume.documentType === 'cv' && (
                <button
                  onClick={() => navigate('/convert')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors text-sm font-medium shrink-0"
                >
                  <FaExchangeAlt /> Convert to Resume
                </button>
              )}
              <button
                onClick={() => setShowImportModal(true)}
                className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium shrink-0"
              >
                <FaFileUpload /> {resume.documentType === 'cv' ? 'Import Document' : 'Import Resume'}
              </button>
            </div>
          </div>

          {/* Template Customization Bar — horizontally aligned */}
          <div className="flex flex-nowrap items-center gap-3 pt-2 border-t border-gray-100 overflow-x-auto">
            {/* Template Selector */}
            <div className="flex items-center gap-1.5 shrink-0">
              <FaPalette className="text-gray-500 shrink-0" />
              <label htmlFor="tpl-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Template</label>
              <Dropdown
                id="tpl-select"
                size="sm"
                value={resume.templateId}
                onChange={setTemplate}
                groups={TEMPLATE_GROUPS}
                minMenuWidth={220}
                triggerClassName="min-w-[160px]"
                title="Choose Resume Template"
              />
            </div>

            <div className="h-5 w-px bg-gray-200 shrink-0" />

            {/* Font Size */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="font-size-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Size</label>
              <Dropdown
                id="font-size-select"
                size="sm"
                value={formatting.fontSize}
                onChange={(val) => updateFormatting({ fontSize: val })}
                options={FONT_SIZE_OPTIONS}
                minMenuWidth={130}
                title="Font Size"
              />
            </div>

            {/* Line Spacing */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="spacing-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Spacing</label>
              <Dropdown
                id="spacing-select"
                size="sm"
                value={formatting.lineSpacing}
                onChange={(val) => updateFormatting({ lineSpacing: val })}
                options={LINE_SPACING_OPTIONS}
                minMenuWidth={195}
                title="Line & Section Spacing"
              />
            </div>

            {/* Margins */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="margins-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Margins</label>
              <Dropdown
                id="margins-select"
                size="sm"
                value={formatting.margins || 'normal'}
                onChange={(val) => updateFormatting({ margins: val })}
                options={MARGIN_OPTIONS}
                minMenuWidth={130}
                title="Page Margins"
              />
            </div>

            {/* Color Scheme (for templates that support it) */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="color-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Color</label>
              <Dropdown
                id="color-select"
                size="sm"
                value={formatting.colorScheme}
                onChange={(val) => updateFormatting({ colorScheme: val })}
                options={COLOR_SCHEME_OPTIONS}
                disabled={!supportsColorScheme}
                minMenuWidth={130}
                title={
                  supportsColorScheme
                    ? 'Accent Color Scheme'
                    : 'Fixed palette on this template. Supported on: Modern, Blue Accent, Bold Header, Clean Grid, Creative, Modern Split, Sidebar'
                }
              />
            </div>

            {/* Export Mode */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="export-mode-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Mode</label>
              <Dropdown
                id="export-mode-select"
                size="sm"
                value={formatting.exportMode || 'digital'}
                onChange={(val) => updateFormatting({ exportMode: val })}
                options={EXPORT_MODE_OPTIONS}
                minMenuWidth={205}
                title="Digital: Shows URLs for AI analysis | Print: Shows labels only"
              />
            </div>

            {/* Skills Layout */}
            <div className="flex items-center gap-1.5 shrink-0">
              <label htmlFor="skills-layout-select" className="text-xs font-medium text-gray-500 whitespace-nowrap">Skills</label>
              <Dropdown
                id="skills-layout-select"
                size="sm"
                value={formatting.skillsLayout || 'tags'}
                onChange={(val) => updateFormatting({ skillsLayout: val })}
                options={SKILLS_LAYOUT_OPTIONS}
                minMenuWidth={210}
                title="Format of the skills section"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-screen-2xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-160px)] min-h-[540px]">
          {/* Left Panel - Editor */}
          <div className="flex flex-col h-full">
            {/* Section Tabs */}
            <div className="bg-white rounded-xl shadow-md p-2 mb-4 flex flex-wrap gap-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    activeSection === section.id
                      ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {section.name}
                </button>
              ))}
            </div>

            {/* Form Content */}
            <div className="flex-1 overflow-auto pb-20">
              {ActiveComponent && (
                <AnimatedContent key={activeSection} distance={10} duration={0.22}>
                  <ActiveComponent />
                </AnimatedContent>
              )}
            </div>
          </div>

          {/* Right Panel - Live Preview */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden h-full">
            <LivePreview />
          </div>
        </div>
      </div>

      {/* Resume Import Modal */}
      <ResumeImportModal
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        onImport={handleImport}
        onNavigateToConversion={(data) => {
          // Pre-load data into store before navigating
          handleImport({ ...data, documentType: 'cv' })
          navigate('/convert')
        }}
      />
    </div>
  )
}

export default EditorPage
