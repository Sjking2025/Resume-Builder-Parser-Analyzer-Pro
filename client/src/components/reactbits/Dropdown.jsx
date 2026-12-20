import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react'
import { createPortal } from 'react-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { FaChevronDown, FaCheck } from 'react-icons/fa'

const ACCENT_STYLES = {
  sky: {
    ring: 'focus-visible:border-sky-500 focus-visible:ring-2 focus-visible:ring-sky-500/20',
    openBorder: 'border-sky-500 ring-2 ring-sky-500/20',
    selectedItem: 'bg-sky-50 text-sky-700',
    check: 'text-sky-600',
    highlightItem: 'bg-slate-100 text-slate-900',
  },
  purple: {
    ring: 'focus-visible:border-purple-500 focus-visible:ring-2 focus-visible:ring-purple-500/20',
    openBorder: 'border-purple-500 ring-2 ring-purple-500/20',
    selectedItem: 'bg-purple-50 text-purple-700',
    check: 'text-purple-600',
    highlightItem: 'bg-purple-50/50 text-slate-900',
  },
  amber: {
    ring: 'focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/20',
    openBorder: 'border-amber-500 ring-2 ring-amber-500/20',
    selectedItem: 'bg-amber-50 text-amber-800',
    check: 'text-amber-600',
    highlightItem: 'bg-amber-50/50 text-slate-900',
  },
}

/**
 * Dropdown (React Bits style)
 * Portal-rendered, animated, accessible dropdown with groups, badges, swatches,
 * smart viewport flipping, and full keyboard navigation.
 */
const Dropdown = ({
  id,
  value,
  onChange,
  options = [],
  groups = null,
  placeholder = 'Select...',
  disabled = false,
  title,
  size = 'md', // 'sm' | 'md'
  accent = 'sky', // 'sky' | 'purple' | 'amber'
  fullWidth = false,
  minMenuWidth = 180,
  className = '',
  triggerClassName = '',
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0, openUp: false })

  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const itemRefs = useRef([])
  const theme = ACCENT_STYLES[accent] || ACCENT_STYLES.sky

  const flatOptions = useMemo(() => {
    if (groups && groups.length > 0) {
      return groups.flatMap((g) => g.options || [])
    }
    return options
  }, [groups, options])

  const selectedOption = useMemo(
    () => flatOptions.find((opt) => opt.value === value) || null,
    [flatOptions, value]
  )

  const updatePosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const menuWidth = Math.max(rect.width, minMenuWidth)
    const estMenuHeight = Math.min(300, Math.max(96, flatOptions.length * 38 + (groups ? groups.length * 26 : 0) + 16))
    const spaceBelow = window.innerHeight - rect.bottom - 12
    const spaceAbove = rect.top - 12
    const openUp = spaceBelow < estMenuHeight && spaceAbove > spaceBelow

    let left = rect.left
    if (left + menuWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - menuWidth - 12)
    }

    setCoords({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width: menuWidth,
      openUp,
    })
  }, [flatOptions.length, groups, minMenuWidth])

  useEffect(() => {
    if (!isOpen) return
    updatePosition()

    const handleScrollOrResize = () => updatePosition()
    const handlePointerDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return
      }
      setIsOpen(false)
    }

    window.addEventListener('resize', handleScrollOrResize)
    window.addEventListener('scroll', handleScrollOrResize, true)
    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      window.removeEventListener('resize', handleScrollOrResize)
      window.removeEventListener('scroll', handleScrollOrResize, true)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isOpen, updatePosition])

  // Scroll active/highlighted item into view
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0) return
    itemRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [isOpen, highlightedIndex])

  const openMenu = () => {
    if (disabled) return
    updatePosition()
    const currentIdx = flatOptions.findIndex((o) => o.value === value)
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0)
    setIsOpen(true)
  }

  const toggleMenu = () => {
    if (disabled) return
    if (isOpen) {
      setIsOpen(false)
    } else {
      openMenu()
    }
  }

  const selectOption = (opt) => {
    if (!opt || opt.disabled) return
    onChange(opt.value)
    setIsOpen(false)
    triggerRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (disabled) return
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        openMenu()
      }
      return
    }

    if (e.key === 'Escape') {
      e.preventDefault()
      setIsOpen(false)
      triggerRef.current?.focus()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev + 1) % Math.max(1, flatOptions.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex((prev) => (prev - 1 + flatOptions.length) % Math.max(1, flatOptions.length))
    } else if (e.key === 'Home') {
      e.preventDefault()
      setHighlightedIndex(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setHighlightedIndex(flatOptions.length - 1)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (highlightedIndex >= 0 && flatOptions[highlightedIndex]) {
        selectOption(flatOptions[highlightedIndex])
      }
    }
  }

  const sizeClasses =
    size === 'sm'
      ? 'px-2.5 py-1.5 text-sm rounded-lg gap-2'
      : 'px-3.5 py-2.5 text-sm rounded-xl gap-2.5'

  const renderOptionRow = (opt, flatIdx) => {
    const isSelected = opt.value === value
    const isHighlighted = flatIdx === highlightedIndex

    return (
      <button
        key={String(opt.value) || `opt-${flatIdx}`}
        ref={(el) => {
          itemRefs.current[flatIdx] = el
        }}
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={opt.disabled}
        onMouseEnter={() => setHighlightedIndex(flatIdx)}
        onClick={() => selectOption(opt)}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-left text-sm transition-colors ${
          opt.disabled
            ? 'opacity-45 cursor-not-allowed text-slate-400'
            : isSelected
              ? `${theme.selectedItem} font-semibold`
              : isHighlighted
                ? theme.highlightItem
                : 'text-slate-700 hover:bg-slate-100'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {opt.swatch && (
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0 border border-black/10"
              style={{ backgroundColor: opt.swatch }}
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate">{opt.label}</span>
              {opt.badge && (
                <span
                  className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold leading-none ${
                    opt.badgeTone === 'green'
                      ? 'bg-emerald-100 text-emerald-700'
                      : opt.badgeTone === 'amber'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {opt.badge}
                </span>
              )}
            </div>
            {opt.description && (
              <div className="text-[11px] font-normal text-slate-500 leading-snug mt-0.5">
                {opt.description}
              </div>
            )}
          </div>
        </div>
        {isSelected && <FaCheck className={`h-3 w-3 shrink-0 ${theme.check}`} />}
      </button>
    )
  }

  let runningIndex = 0

  return (
    <div className={`relative ${fullWidth ? 'w-full' : 'inline-block'} ${className}`}>
      <button
        id={id}
        ref={triggerRef}
        type="button"
        disabled={disabled}
        title={title}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={toggleMenu}
        onKeyDown={handleKeyDown}
        className={`flex items-center justify-between border bg-white text-slate-800 outline-none transition-all shadow-xs ${sizeClasses} ${
          fullWidth ? 'w-full' : 'w-auto'
        } ${
          disabled
            ? 'opacity-55 cursor-not-allowed bg-slate-50 border-slate-200 text-slate-500'
            : isOpen
              ? theme.openBorder
              : `border-slate-300 hover:border-slate-400 hover:bg-slate-50/70 ${theme.ring}`
        } ${triggerClassName}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {selectedOption?.swatch && (
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0 border border-black/10"
              style={{ backgroundColor: selectedOption.swatch }}
            />
          )}
          <span className={`truncate ${selectedOption ? 'font-medium' : 'text-slate-400'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <FaChevronDown
          className={`h-2.5 w-2.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-slate-600' : ''
          }`}
        />
      </button>

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <Motion.div
                ref={menuRef}
                role="listbox"
                aria-labelledby={id}
                initial={{ opacity: 0, y: coords.openUp ? 6 : -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: coords.openUp ? 4 : -4, scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  position: 'fixed',
                  left: coords.left,
                  width: coords.width,
                  ...(coords.openUp
                    ? { bottom: window.innerHeight - coords.top }
                    : { top: coords.top }),
                  transformOrigin: coords.openUp ? 'bottom center' : 'top center',
                }}
                className="z-[250] max-h-[300px] overflow-y-auto rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-2xl shadow-slate-900/12 backdrop-blur-xl no-print"
              >
                {groups && groups.length > 0 ? (
                  groups.map((group, gIdx) => (
                    <div key={group.label} className={gIdx > 0 ? 'mt-1.5 pt-1.5 border-t border-slate-100' : ''}>
                      <div className="px-2.5 pt-1 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {group.label}
                      </div>
                      <div className="space-y-0.5">
                        {(group.options || []).map((opt) => {
                          const idx = runningIndex++
                          return renderOptionRow(opt, idx)
                        })}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="space-y-0.5">
                    {flatOptions.map((opt, idx) => renderOptionRow(opt, idx))}
                  </div>
                )}
              </Motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  )
}

export default Dropdown
