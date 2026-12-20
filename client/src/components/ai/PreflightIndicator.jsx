import React, { useEffect, useState } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  FaCheckCircle,
  FaTimesCircle,
  FaSpinner,
  FaWifi,
  FaServer,
  FaKey,
  FaCubes,
  FaTachometerAlt,
  FaFileAlt,
  FaTimes,
  FaShieldAlt,
  FaMinusCircle,
} from 'react-icons/fa';

/**
 * PreflightIndicator — Clean, light-mode-consistent AI readiness toast panel.
 * Positioned above the floating AI Settings button (bottom-24 right-6) so it never collides.
 */
const PreflightIndicator = ({ preflightState }) => {
  const [dismissedRef, setDismissedRef] = useState(null);

  const isVisible = Boolean(preflightState?.isVisible);
  const status = preflightState?.status || 'checking';
  const checks = preflightState?.checks;
  const error = preflightState?.error;
  const suggestion = preflightState?.suggestion;

  const isDismissed = dismissedRef === preflightState;

  // Auto-dismiss cleanly 3s after success
  useEffect(() => {
    if (!isVisible || status !== 'success') return;
    const timer = setTimeout(() => setDismissedRef(preflightState), 3000);
    return () => clearTimeout(timer);
  }, [isVisible, status, preflightState]);

  const checkItems = [
    { key: 'network', label: 'Network Connection', icon: FaWifi, status: checks?.network },
    { key: 'provider_healthy', label: 'Provider Status', icon: FaServer, status: checks?.provider_healthy },
    { key: 'authentication_valid', label: 'Authentication', icon: FaKey, status: checks?.authentication_valid },
    { key: 'model_available', label: 'Model Availability', icon: FaCubes, status: checks?.model_available },
    { key: 'rate_limit_ok', label: 'Rate Limit', icon: FaTachometerAlt, status: checks?.rate_limit_ok },
    { key: 'document_ready', label: 'Document Ready', icon: FaFileAlt, status: checks?.document_ready },
  ];

  const passedCount = checkItems.filter((item) => item.status === true).length;
  const progressPct = Math.round((passedCount / checkItems.length) * 100);

  const headerConfig = {
    checking: {
      bg: 'bg-gradient-to-r from-sky-600 to-indigo-600',
      bar: 'bg-sky-300',
      label: 'Validating AI Readiness',
      Icon: FaSpinner,
      iconClass: 'animate-spin',
    },
    success: {
      bg: 'bg-gradient-to-r from-emerald-600 to-teal-600',
      bar: 'bg-emerald-300',
      label: 'System Ready',
      Icon: FaShieldAlt,
      iconClass: '',
    },
    error: {
      bg: 'bg-gradient-to-r from-rose-600 to-red-600',
      bar: 'bg-rose-300',
      label: 'Readiness Check Failed',
      Icon: FaTimesCircle,
      iconClass: '',
    },
  };

  const activeHeader = headerConfig[status] || headerConfig.checking;
  const HeaderIcon = activeHeader.Icon;
  const showPanel = isVisible && !isDismissed;

  return (
    <AnimatePresence>
      {showPanel && (
        <Motion.div
          key="preflight-panel"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="fixed bottom-24 right-6 w-80 max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden z-[60] font-sans no-print"
          role="status"
          aria-live="polite"
        >
          {/* Header */}
          <div className={`relative px-4 py-3 flex items-center justify-between text-white ${activeHeader.bg}`}>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/20 shrink-0">
                <HeaderIcon className={`h-3.5 w-3.5 ${activeHeader.iconClass}`} />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm leading-tight truncate">
                  {activeHeader.label}
                </div>
                <div className="text-[11px] text-white/80 leading-tight mt-0.5">
                  {passedCount}/{checkItems.length} checks passed
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDismissedRef(preflightState)}
              className="text-white/75 hover:text-white hover:bg-white/15 rounded-lg transition-colors p-1.5 shrink-0"
              aria-label="Dismiss readiness check"
            >
              <FaTimes className="h-3 w-3" />
            </button>

            {/* Thin progress bar along header bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-white/20">
              <Motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className={`h-full ${activeHeader.bar}`}
              />
            </div>
          </div>

          {/* Check Items */}
          <div className="p-3 space-y-1">
            {checkItems.map((item, index) => (
              <Motion.div
                key={item.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: status === 'checking' ? index * 0.05 : 0, duration: 0.18 }}
              >
                <CheckItem
                  label={item.label}
                  icon={item.icon}
                  status={item.status}
                  overallStatus={status}
                />
              </Motion.div>
            ))}

            {/* Error message */}
            {error && (
              <Motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-2 p-2.5 bg-red-50 text-red-700 rounded-xl text-xs break-words border border-red-200/80"
              >
                <div className="flex items-start gap-2">
                  <FaTimesCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0 text-red-500" />
                  <span className="leading-relaxed">{error}</span>
                </div>
              </Motion.div>
            )}

            {/* Suggestion */}
            {suggestion && (
              <Motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-1.5 p-2.5 bg-sky-50 text-sky-700 rounded-xl text-xs break-words border border-sky-200/80 leading-relaxed"
              >
                {suggestion}
              </Motion.div>
            )}
          </div>

          {/* Compact success footer */}
          {status === 'success' && (
            <div className="px-3 py-2 bg-emerald-50 text-emerald-700 text-center text-xs font-medium flex items-center justify-center gap-1.5 border-t border-emerald-100">
              <FaCheckCircle className="h-3 w-3 text-emerald-500" />
              All systems operational
            </div>
          )}
        </Motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * CheckItem — Single check row with icon, label, status dot/badge.
 */
const CheckItem = ({ label, icon, status, overallStatus }) => {
  const RowIcon = icon;
  const isSkipped = status == null && overallStatus === 'error';

  return (
    <div
      className={`flex items-center justify-between gap-2.5 py-1.5 px-2.5 rounded-lg transition-colors ${
        status === true
          ? 'bg-emerald-50/70'
          : status === false
            ? 'bg-red-50/80'
            : 'bg-slate-50/70'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <RowIcon
          className={`h-3.5 w-3.5 flex-shrink-0 ${
            status === true
              ? 'text-emerald-600'
              : status === false
                ? 'text-red-500'
                : 'text-slate-400'
          }`}
        />
        <span
          className={`text-xs font-medium truncate ${
            status === true
              ? 'text-slate-700'
              : status === false
                ? 'text-red-700'
                : isSkipped
                  ? 'text-slate-400'
                  : 'text-slate-600'
          }`}
        >
          {label}
        </span>
      </div>

      {/* Right-aligned status indicator */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {status === true && (
          <FaCheckCircle className="h-3.5 w-3.5 text-emerald-500" />
        )}
        {status === false && (
          <FaTimesCircle className="h-3.5 w-3.5 text-red-500" />
        )}
        {status == null && !isSkipped && (
          <div className="h-3.5 w-3.5 border-2 border-sky-400 border-t-transparent rounded-full animate-spin" />
        )}
        {isSkipped && (
          <FaMinusCircle className="h-3.5 w-3.5 text-slate-300" />
        )}
      </div>
    </div>
  );
};

export default PreflightIndicator;
