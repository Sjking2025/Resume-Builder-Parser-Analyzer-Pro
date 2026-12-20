import React from 'react'
import { motion as Motion } from 'framer-motion'
import { FaCheck } from 'react-icons/fa'

/**
 * Stepper (React Bits style)
 * Gliding horizontal step progress indicator with spring active pill.
 */
const Stepper = ({ steps = [], activeIndex = 0, className = '' }) => {
  return (
    <div className={`flex items-center gap-1.5 sm:gap-2 ${className}`}>
      {steps.map((label, idx) => {
        const isActive = idx === activeIndex
        const isComplete = idx < activeIndex

        return (
          <React.Fragment key={label}>
            <div
              className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                isActive
                  ? 'text-primary-700'
                  : isComplete
                    ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                    : 'text-gray-400 bg-gray-100'
              }`}
            >
              {isActive && (
                <Motion.span
                  layoutId="rb-stepper-active"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-primary-100 border border-primary-300"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                {isComplete ? (
                  <FaCheck className="text-[10px]" />
                ) : (
                  <span
                    className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-primary-600 text-white' : 'bg-gray-300 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>
                )}
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={`h-0.5 w-4 sm:w-6 rounded-full transition-colors ${
                  idx < activeIndex ? 'bg-emerald-400' : 'bg-gray-200'
                }`}
              />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}

export default Stepper
