import React, { useState, useCallback, useEffect, useRef } from 'react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import {
  FaUpload,
  FaCheck,
  FaTimes,
  FaFilePdf,
  FaFileWord,
  FaFileAlt,
  FaMagic,
  FaExchangeAlt,
  FaRobot,
  FaExclamationCircle,
  FaShieldAlt,
  FaArrowRight,
  FaBriefcase,
  FaGraduationCap,
  FaTools,
  FaCode,
  FaBook,
  FaFlask,
  FaRedo,
} from 'react-icons/fa'
import { API_ENDPOINTS } from '../../config/api'
import { useAIRequest } from '../../hooks/useAIRequest'
import PreflightIndicator from '../ai/PreflightIndicator'
import { ClickSpark, ShinyText, CountUp, SpotlightCard } from '../reactbits'

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 MB (matches backend multer limit)

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

const getSkillsCount = (skills) => {
  if (!skills) return 0
  if (Array.isArray(skills)) return skills.length
  if (typeof skills === 'object') {
    return Object.values(skills).reduce((total, value) => {
      return total + (Array.isArray(value) ? value.length : 0)
    }, 0)
  }
  return 0
}

const STEP_ORDER = ['upload', 'parsing', 'detection']
const STEP_LABELS = [
  { id: 'upload', label: 'Upload' },
  { id: 'parsing', label: 'Extract' },
  { id: 'detection', label: 'Review' },
]

const EXTRACTION_STAGES = [
  { threshold: 0, label: 'Uploading & reading document text' },
  { threshold: 35, label: 'Detecting Resume vs Curriculum Vitae' },
  { threshold: 68, label: 'Structuring experience, skills & education' },
]

/**
 * ResumeImportModal - Upload and parse existing resume/CV PDF/DOCX
 */
const ResumeImportModal = ({ isOpen, onClose, onImport, onNavigateToConversion }) => {
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const { execute, isLoading, error, setError, cancel, preflightState } = useAIRequest()

  const [parsedData, setParsedData] = useState(null)
  const [documentDetection, setDocumentDetection] = useState(null)
  const [progress, setProgress] = useState(0)

  // Steps: 'upload' -> 'parsing' -> 'detection'
  const [step, setStep] = useState('upload')
  const fileInputRef = useRef(null)

  const validateAndSetFile = useCallback((selectedFile) => {
    if (!selectedFile) return

    const lowerName = selectedFile.name.toLowerCase()
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]
    const isValidType =
      validTypes.includes(selectedFile.type) ||
      lowerName.endsWith('.pdf') ||
      lowerName.endsWith('.docx')

    if (!isValidType) {
      setError('Please upload a valid PDF or DOCX file.')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      setError(`File is too large (${formatFileSize(selectedFile.size)}). Maximum allowed size is 10 MB.`)
      return
    }

    setFile(selectedFile)
    setError(null)
  }, [setError])

  // Handle file drop
  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    validateAndSetFile(droppedFile)
  }, [validateAndSetFile])

  // Handle file selection
  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0]
    validateAndSetFile(selectedFile)
    e.target.value = ''
  }

  // Smooth simulated progress during AI parsing (no sync setState in effect)
  useEffect(() => {
    if (!isLoading) return undefined
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev
        return Math.min(90, prev + Math.random() * 6 + 1.5)
      })
    }, 380)
    return () => clearInterval(interval)
  }, [isLoading])

  // Reset and close
  const handleClose = useCallback(() => {
    cancel()
    setFile(null)
    setParsedData(null)
    setDocumentDetection(null)
    setError(null)
    setIsDragging(false)
    setStep('upload')
    setProgress(0)
    onClose()
  }, [cancel, setError, onClose])

  // Escape key closes modal when not actively parsing
  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && step !== 'parsing') {
        handleClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, step, handleClose])

  // Parse document using AI
  const handleParse = async () => {
    if (!file) return

    setError(null)
    setProgress(12)
    setStep('parsing')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const result = await execute(API_ENDPOINTS.importDocument, {
        method: 'POST',
        body: formData,
      })

      if (result && result.success && result.data) {
        setProgress(100)
        setTimeout(() => {
          setParsedData(result.data)
          setDocumentDetection(result.documentDetection || { type: 'resume', confidence: 100 })
          setStep('detection')
        }, 280)
      } else {
        throw new Error('Invalid response from server')
      }
    } catch (err) {
      console.error('Import error:', err)
      setProgress(0)
      setStep('upload')
    }
  }

  const handleCancelParsing = () => {
    cancel()
    setProgress(0)
    setStep('upload')
  }

  // Edit directly
  const handleEditDirectly = () => {
    if (parsedData) {
      const dataToImport = {
        ...parsedData,
        documentType: documentDetection?.type || 'resume',
      }
      onImport(dataToImport)
      handleClose()
    }
  }

  // Go to convert CV page
  const handleConvertToResume = () => {
    if (parsedData && onNavigateToConversion) {
      onNavigateToConversion(parsedData)
      handleClose()
    }
  }

  const handleTryAnother = () => {
    setFile(null)
    setParsedData(null)
    setDocumentDetection(null)
    setError(null)
    setProgress(0)
    setStep('upload')
  }

  const isDocx = file?.name?.toLowerCase().endsWith('.docx')
  const isCV = documentDetection?.type === 'cv'
  const confidence = Math.max(0, Math.min(100, Math.round(documentDetection?.confidence ?? 100)))
  const currentStepIndex = STEP_ORDER.indexOf(step)
  const errorMessage = typeof error === 'string' ? error : error?.message || (error ? 'Failed to extract document data.' : '')

  const previewStats = [
    {
      label: 'Experience',
      value: parsedData?.experience?.length || 0,
      icon: FaBriefcase,
      tone: 'text-sky-600 bg-sky-50 border-sky-100',
    },
    {
      label: 'Education',
      value: parsedData?.education?.length || 0,
      icon: FaGraduationCap,
      tone: 'text-indigo-600 bg-indigo-50 border-indigo-100',
    },
    {
      label: 'Skills',
      value: getSkillsCount(parsedData?.skills),
      icon: FaTools,
      tone: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Projects',
      value: parsedData?.projects?.length || 0,
      icon: FaCode,
      tone: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    ...(isCV
      ? [
          {
            label: 'Publications',
            value: parsedData?.publications?.length || 0,
            icon: FaBook,
            tone: 'text-purple-600 bg-purple-50 border-purple-100',
          },
          {
            label: 'Research',
            value: parsedData?.research?.length || 0,
            icon: FaFlask,
            tone: 'text-rose-600 bg-rose-50 border-rose-100',
          },
        ]
      : []),
  ]

  return (
    <>
      <PreflightIndicator preflightState={preflightState} />
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            key="import-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget && step !== 'parsing') {
                handleClose()
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 backdrop-blur-sm p-4 no-print"
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-modal-title"
          >
            <Motion.div
              key="import-modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-xl max-h-[90vh] flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="px-6 pt-5 pb-4 bg-gradient-to-r from-slate-50 via-blue-50/70 to-indigo-50/70 border-b border-slate-200/70 shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-sm shrink-0">
                      {step === 'detection' ? <FaMagic size={16} /> : <FaUpload size={16} />}
                    </div>
                    <div>
                      <h2 id="import-modal-title" className="text-lg font-bold text-slate-900 leading-tight">
                        {step === 'upload'
                          ? 'Import Resume or CV'
                          : step === 'parsing'
                          ? 'Extracting Your Document'
                          : 'Review Extracted Data'}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {step === 'upload'
                          ? 'Upload a PDF or DOCX to auto-fill the editor with AI'
                          : step === 'parsing'
                          ? 'AI is reading sections and detecting document format'
                          : 'Confirm document type and import into your workspace'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close import dialog"
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors shrink-0"
                  >
                    <FaTimes size={15} />
                  </button>
                </div>

                {/* Compact Step Pills */}
                <div className="flex items-center gap-2 mt-4">
                  {STEP_LABELS.map((item, idx) => {
                    const isActive = idx === currentStepIndex
                    const isComplete = idx < currentStepIndex
                    return (
                      <React.Fragment key={item.id}>
                        <div
                          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-sky-600 text-white shadow-sm'
                              : isComplete
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-white/80 text-slate-400 border border-slate-200'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : isComplete
                                ? 'bg-emerald-500 text-white'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            {isComplete ? <FaCheck size={8} /> : idx + 1}
                          </span>
                          <span>{item.label}</span>
                        </div>
                        {idx < STEP_LABELS.length - 1 && (
                          <div
                            className={`flex-1 h-0.5 rounded-full transition-colors ${
                              isComplete ? 'bg-emerald-300' : 'bg-slate-200'
                            }`}
                          />
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="p-6 overflow-y-auto flex-1 bg-white">
                <AnimatePresence mode="wait">
                  {step === 'upload' && (
                    <Motion.div
                      key="step-upload"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                    >
                      {/* Dropzone */}
                      <div
                        onDrop={handleDrop}
                        onDragOver={(e) => {
                          e.preventDefault()
                          setIsDragging(true)
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onClick={() => {
                          if (!file) fileInputRef.current?.click()
                        }}
                        role={file ? undefined : 'button'}
                        tabIndex={file ? undefined : 0}
                        onKeyDown={(e) => {
                          if (!file && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault()
                            fileInputRef.current?.click()
                          }
                        }}
                        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                          isDragging
                            ? 'border-sky-500 bg-sky-50/80 scale-[1.01] shadow-inner'
                            : file
                            ? 'border-emerald-300 bg-emerald-50/40'
                            : 'border-slate-300 bg-slate-50/60 hover:border-sky-400 hover:bg-sky-50/30 cursor-pointer'
                        }`}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={handleFileSelect}
                          className="hidden"
                        />

                        {file ? (
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-sm border ${
                                isDocx
                                  ? 'bg-blue-50 text-blue-600 border-blue-200'
                                  : 'bg-rose-50 text-rose-600 border-rose-200'
                              }`}
                            >
                              {isDocx ? <FaFileWord size={26} /> : <FaFilePdf size={26} />}
                            </div>
                            <p className="font-semibold text-slate-900 break-all max-w-full px-2">
                              {file.name}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide ${
                                  isDocx
                                    ? 'bg-blue-100 text-blue-700'
                                    : 'bg-rose-100 text-rose-700'
                                }`}
                              >
                                {isDocx ? 'DOCX' : 'PDF'}
                              </span>
                              <span className="text-xs text-slate-500">
                                {formatFileSize(file.size)}
                              </span>
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                <FaCheck size={10} /> Ready
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-4">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  fileInputRef.current?.click()
                                }}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 transition-colors"
                              >
                                Replace file
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setFile(null)
                                  setError(null)
                                }}
                                className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <div
                              className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-colors border ${
                                isDragging
                                  ? 'bg-sky-100 text-sky-600 border-sky-300'
                                  : 'bg-white text-slate-400 border-slate-200 shadow-sm'
                              }`}
                            >
                              <FaUpload size={22} />
                            </div>
                            <p className="text-sm font-semibold text-slate-800">
                              {isDragging ? 'Drop your document here' : 'Drag & drop your Resume or CV'}
                            </p>
                            <p className="text-xs text-slate-500 mt-1 mb-4">
                              Supports PDF and DOCX files up to 10 MB
                            </p>
                            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm hover:shadow-md transition-all">
                              <FaFileAlt size={12} />
                              Browse Files
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Error Alert */}
                      {errorMessage && (
                        <Motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mt-4 flex items-start gap-2.5 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm"
                        >
                          <FaExclamationCircle className="mt-0.5 shrink-0" />
                          <p className="flex-1 text-xs leading-relaxed">{errorMessage}</p>
                          <button
                            type="button"
                            onClick={() => setError(null)}
                            aria-label="Dismiss error"
                            className="text-rose-400 hover:text-rose-700 transition-colors"
                          >
                            <FaTimes size={12} />
                          </button>
                        </Motion.div>
                      )}

                      {/* Capability Badges */}
                      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                          <FaMagic className="text-indigo-500 shrink-0" size={12} />
                          <span>Resume / CV detection</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                          <FaRobot className="text-sky-500 shrink-0" size={12} />
                          <span>Auto-fills all sections</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600">
                          <FaShieldAlt className="text-emerald-500 shrink-0" size={12} />
                          <span>Saved only in browser</span>
                        </div>
                      </div>
                    </Motion.div>
                  )}

                  {step === 'parsing' && (
                    <Motion.div
                      key="step-parsing"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="py-4"
                    >
                      <div className="text-center mb-6">
                        <div className="relative inline-flex items-center justify-center w-16 h-16 mb-4">
                          <Motion.span
                            animate={{ scale: [1, 1.22, 1], opacity: [0.45, 0.15, 0.45] }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                            className="absolute inset-0 rounded-2xl bg-sky-400/30"
                          />
                          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shadow-lg">
                            <FaRobot size={26} />
                          </div>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">
                          <ShinyText text="Parsing your document with AI..." speed={3} />
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 truncate max-w-sm mx-auto">
                          {file?.name}
                        </p>
                      </div>

                      {/* Animated Progress Bar */}
                      <div className="mb-5">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-slate-600">Extraction progress</span>
                          <span className="font-semibold text-sky-700 tabular-nums">
                            {Math.round(progress)}%
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
                          <Motion.div
                            className="h-full rounded-full bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600"
                            animate={{ width: `${Math.max(6, progress)}%` }}
                            transition={{ duration: 0.35, ease: 'easeOut' }}
                          />
                        </div>
                      </div>

                      {/* Extraction Stage Checklist */}
                      <div className="space-y-2.5 bg-slate-50/80 border border-slate-200/70 rounded-2xl p-4">
                        {EXTRACTION_STAGES.map((stage, idx) => {
                          const nextThreshold = EXTRACTION_STAGES[idx + 1]?.threshold ?? 100
                          const isDone = progress >= nextThreshold
                          const isCurrent = progress >= stage.threshold && progress < nextThreshold
                          return (
                            <div key={stage.label} className="flex items-center gap-3 text-xs">
                              <span
                                className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                  isDone
                                    ? 'bg-emerald-500 text-white'
                                    : isCurrent
                                    ? 'bg-sky-100 text-sky-600 border border-sky-300'
                                    : 'bg-white text-slate-300 border border-slate-200'
                                }`}
                              >
                                {isDone ? (
                                  <FaCheck size={9} />
                                ) : isCurrent ? (
                                  <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                                ) : (
                                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                                )}
                              </span>
                              <span
                                className={
                                  isDone
                                    ? 'text-emerald-700 font-medium'
                                    : isCurrent
                                    ? 'text-slate-900 font-semibold'
                                    : 'text-slate-400'
                                }
                              >
                                {stage.label}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </Motion.div>
                  )}

                  {step === 'detection' && (
                    <Motion.div
                      key="step-detection"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-5"
                    >
                      {/* Detection Summary Card */}
                      <SpotlightCard
                        spotlightColor={
                          isCV ? 'rgba(139, 92, 246, 0.12)' : 'rgba(14, 165, 233, 0.12)'
                        }
                        className={`rounded-2xl p-5 border ${
                          isCV
                            ? 'bg-gradient-to-br from-purple-50/70 via-white to-indigo-50/60 border-purple-200/80'
                            : 'bg-gradient-to-br from-sky-50/70 via-white to-emerald-50/50 border-sky-200/80'
                        }`}
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                              isCV
                                ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white'
                                : 'bg-gradient-to-br from-sky-500 to-emerald-500 text-white'
                            }`}
                          >
                            <FaMagic size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900">
                                {isCV ? 'Curriculum Vitae Detected' : 'Resume Detected'}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  confidence >= 75
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {confidence}% confidence
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 truncate">
                              {file?.name || 'Uploaded document'}
                            </p>
                            <div className="w-full h-1.5 bg-white/90 rounded-full overflow-hidden mt-3 border border-slate-200/60">
                              <Motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${confidence}%` }}
                                transition={{ duration: 0.6, ease: 'easeOut' }}
                                className={`h-full rounded-full ${
                                  isCV
                                    ? 'bg-gradient-to-r from-purple-500 to-indigo-600'
                                    : 'bg-gradient-to-r from-sky-500 to-emerald-500'
                                }`}
                              />
                            </div>
                          </div>
                        </div>
                      </SpotlightCard>

                      {/* Low-confidence manual selector */}
                      {confidence < 75 && (
                        <div className="p-4 bg-amber-50/80 border border-amber-200 rounded-2xl">
                          <p className="text-xs font-semibold text-amber-900 mb-2.5">
                            Low confidence — please confirm the document type:
                          </p>
                          <div className="grid grid-cols-2 gap-2.5">
                            {[
                              { value: 'resume', title: 'Resume', desc: 'Concise 1–2 page job profile' },
                              { value: 'cv', title: 'Curriculum Vitae', desc: 'Academic / detailed history' },
                            ].map((opt) => {
                              const selected = documentDetection?.type === opt.value
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() =>
                                    setDocumentDetection({ ...documentDetection, type: opt.value })
                                  }
                                  className={`p-3 rounded-xl text-left border transition-all ${
                                    selected
                                      ? 'bg-white border-sky-500 ring-2 ring-sky-500/20 shadow-sm'
                                      : 'bg-white/70 border-amber-200/80 hover:bg-white'
                                  }`}
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-900">{opt.title}</span>
                                    {selected && <FaCheck size={10} className="text-sky-600" />}
                                  </div>
                                  <p className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</p>
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}

                      {/* Extracted Section Stats */}
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                          Extracted Sections
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {previewStats.map((stat) => {
                            const StatIcon = stat.icon
                            return (
                              <div
                                key={stat.label}
                                className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 flex flex-col gap-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span
                                    className={`w-7 h-7 rounded-lg border flex items-center justify-center ${stat.tone}`}
                                  >
                                    <StatIcon size={12} />
                                  </span>
                                  <span className="text-lg font-bold text-slate-900 tabular-nums">
                                    <CountUp to={stat.value} duration={0.7} />
                                  </span>
                                </div>
                                <span className="text-[11px] font-medium text-slate-500">
                                  {stat.label}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Footer Actions */}
              <div className="px-6 py-4 bg-slate-50/90 border-t border-slate-200/70 shrink-0">
                {step === 'upload' && (
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors"
                    >
                      Cancel
                    </button>
                    <ClickSpark sparkColor="#38bdf8" sparkSize={9} sparkCount={8}>
                      <button
                        type="button"
                        onClick={handleParse}
                        disabled={!file || isLoading}
                        className={`px-5 py-2.5 rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-all ${
                          !file || isLoading
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-sky-600 to-indigo-600 text-white shadow-sm hover:shadow-md'
                        }`}
                      >
                        <FaRobot size={14} />
                        AI Extract Data
                        <FaArrowRight size={12} />
                      </button>
                    </ClickSpark>
                  </div>
                )}

                {step === 'parsing' && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      This usually takes 10–25 seconds
                    </span>
                    <button
                      type="button"
                      onClick={handleCancelParsing}
                      className="px-4 py-2 rounded-xl text-sm font-medium text-rose-600 bg-white border border-rose-200 hover:bg-rose-50 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {step === 'detection' && (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={handleTryAnother}
                      className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <FaRedo size={10} />
                      Different file
                    </button>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      {isCV && (
                        <button
                          type="button"
                          onClick={handleEditDirectly}
                          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors inline-flex items-center justify-center gap-1.5"
                        >
                          <FaCheck size={11} />
                          Edit as full CV
                        </button>
                      )}
                      {isCV ? (
                        <ClickSpark sparkColor="#a78bfa" sparkSize={9} sparkCount={8}>
                          <button
                            type="button"
                            onClick={handleConvertToResume}
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 shadow-sm hover:shadow-md transition-all inline-flex items-center justify-center gap-2"
                          >
                            <FaExchangeAlt size={12} />
                            Convert CV to Resume
                          </button>
                        </ClickSpark>
                      ) : (
                        <ClickSpark sparkColor="#34d399" sparkSize={9} sparkCount={8}>
                          <button
                            type="button"
                            onClick={handleEditDirectly}
                            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-emerald-600 to-teal-600 shadow-sm hover:shadow-md transition-all inline-flex items-center justify-center gap-2"
                          >
                            <FaCheck size={12} />
                            Import to Editor
                          </button>
                        </ClickSpark>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ResumeImportModal
