import React, { useState, useRef } from 'react'
import useResumeStore from '../../store/useResumeStore'
// Existing templates
import ATSTemplate from '../templates/ATSTemplate'
import ModernTemplate from '../templates/ModernTemplate'
// Single-column templates
import ClassicTemplate from '../templates/ClassicTemplate'
import ExecutiveTemplate from '../templates/ExecutiveTemplate'
import MinimalTemplate from '../templates/MinimalTemplate'
import CompactTemplate from '../templates/CompactTemplate'
import CreativeTemplate from '../templates/CreativeTemplate'
import CorporateTemplate from '../templates/CorporateTemplate'
import AcademicTemplate from '../templates/AcademicTemplate'
import TechnicalTemplate from '../templates/TechnicalTemplate'
import ElegantTemplate from '../templates/ElegantTemplate'
import ProfessionalTemplate from '../templates/ProfessionalTemplate'
// Sidebar/Split layout templates
import SidebarTemplate from '../templates/SidebarTemplate'
import TwoColumnTemplate from '../templates/TwoColumnTemplate'
import ModernSplitTemplate from '../templates/ModernSplitTemplate'
import BoldHeaderTemplate from '../templates/BoldHeaderTemplate'
import CleanGridTemplate from '../templates/CleanGridTemplate'
import BlueAccentTemplate from '../templates/BlueAccentTemplate'
import { FaDownload, FaSpinner } from 'react-icons/fa'
import { ClickSpark } from '../reactbits'

// Template map for easy switching
const templateMap = {
  ats: ATSTemplate,
  modern: ModernTemplate,
  classic: ClassicTemplate,
  executive: ExecutiveTemplate,
  minimal: MinimalTemplate,
  compact: CompactTemplate,
  creative: CreativeTemplate,
  corporate: CorporateTemplate,
  academic: AcademicTemplate,
  technical: TechnicalTemplate,
  elegant: ElegantTemplate,
  professional: ProfessionalTemplate,
  // Sidebar layouts
  sidebar: SidebarTemplate,
  twocolumn: TwoColumnTemplate,
  modernsplit: ModernSplitTemplate,
  boldheader: BoldHeaderTemplate,
  cleangrid: CleanGridTemplate,
  blueaccent: BlueAccentTemplate,
}

const LivePreview = () => {
  const { resume, formatting } = useResumeStore()
  const [isExporting, setIsExporting] = useState(false)
  const resumeRef = useRef(null)

  const handleExportPDF = async () => {
    if (!resumeRef.current) return
    
    setIsExporting(true)
    
    try {
      // Get the resume HTML with inline styles
      const resumeHTML = resumeRef.current.innerHTML
      
      // Create a new window with print-optimized content
      const printWindow = window.open('', '_blank', 'width=800,height=600')
      
      if (!printWindow) {
        alert('Please allow popups to export the PDF.')
        setIsExporting(false)
        return
      }

      // Write the complete HTML document with print styles
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${resume.personalInfo.fullName || 'Resume'} - Resume</title>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Lato:wght@300;400;700&family=Montserrat:wght@400;500;600;700;800&family=Outfit:wght@300;400;500;600;700&family=Roboto:wght@300;400;500;700&family=Source+Sans+3:wght@400;600;700&display=swap" rel="stylesheet">
          <style>
            /* Reset and base styles */
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            
            html, body {
              font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
              font-size: 14px;
              line-height: 1.5;
              color: #111827;
              background: white;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .resume-page h1, .resume-page h2, .resume-page h3,
            .resume-page h4, .resume-page h5, .resume-page h6,
            #resume-content h1, #resume-content h2, #resume-content h3,
            #resume-content h4, #resume-content h5, #resume-content h6 {
              font-family: inherit;
            }
            
            /* Container for the resume */
            .resume-wrapper {
              max-width: 210mm;
              margin: 0 auto;
              background: white;
            }
            
            /* Ensure colors print correctly */
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
            }
            
            /* Handle page breaks - never break headings away from content or split entries */
            h1, h2, h3, h4, h5, h6 {
              page-break-after: avoid;
              break-after: avoid;
            }
            
            .entry, li {
              page-break-inside: avoid;
              break-inside: avoid;
            }
            
            /* Print-specific styles */
            @media print {
              @page {
                size: A4;
                margin: 8mm 8mm 8mm 8mm;
              }
              
              html, body {
                width: 210mm;
                min-height: 297mm;
              }
              
              .resume-wrapper {
                width: 100%;
                max-width: none;
                margin: 0;
                padding: 0;
              }

              .resume-page, #resume-content {
                box-shadow: none !important;
              }
              
              /* Ensure gradients and backgrounds print */
              [style*="gradient"], [style*="background"] {
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              
              /* Add some space between pages if needed */
              .page-break {
                page-break-before: always;
              }
            }
            
            /* Screen preview styles */
            @media screen {
              body {
                padding: 20px;
                background: #f3f4f6;
              }
              
              .resume-wrapper {
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              }
            }
          </style>
        </head>
        <body>
          <div class="resume-wrapper">
            ${resumeHTML}
          </div>
          <script>
            // Wait for fonts and content to load
            window.onload = function() {
              // Small delay to ensure styles are applied
              setTimeout(function() {
                window.print();
                // Close window after print dialog
                window.onafterprint = function() {
                  window.close();
                };
              }, 500);
            };
          </script>
        </body>
        </html>
      `)
      
      printWindow.document.close()
      
    } catch (error) {
      console.error('Error exporting PDF:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  // Get the correct template component
  const Template = templateMap[resume.templateId] || ATSTemplate

  return (
    <div className="h-full flex flex-col">
      {/* Export Controls */}
      <div className="bg-white shadow-md p-4 flex justify-between items-center no-print">
        <h3 className="text-lg font-semibold text-gray-900">Live Preview</h3>
        <ClickSpark sparkColor="#0ea5e9" sparkCount={8} sparkRadius={22}>
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className="btn-primary flex items-center gap-2"
          >
            {isExporting ? (
              <>
                <FaSpinner className="animate-spin" />
                Exporting...
              </>
            ) : (
              <>
                <FaDownload />
                Export PDF
              </>
            )}
          </button>
        </ClickSpark>
      </div>

      {/* Resume Preview */}
      <div className="flex-1 overflow-auto bg-gray-100 p-8">
        <div ref={resumeRef} className="animate-fade-in">
          <Template resume={resume} formatting={formatting} />
        </div>
      </div>
    </div>
  )
}

export default LivePreview
