import React, { useState, useEffect, useMemo } from 'react';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import {
  FaCog,
  FaKey,
  FaTimes,
  FaCheck,
  FaBolt,
  FaRobot,
  FaEye,
  FaEyeSlash,
  FaBrain,
  FaWifi,
  FaExclamationTriangle,
  FaGlobe,
  FaShieldAlt,
  FaExternalLinkAlt,
  FaTrash,
} from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';
import { Dropdown } from '../reactbits';

const ROUTING_OPTIONS = [
  { value: 'free_first', label: 'Free First', description: 'Recommended — tries free models with auto-failover' },
  { value: 'fastest', label: 'Fastest Model', description: 'Prioritizes lowest latency responses' },
  { value: 'highest_quality', label: 'Highest Quality', description: 'Prefers top reasoning quality (slower)' },
];

const PROVIDER_LABELS = {
  google: 'Google AI',
  openrouter: 'OpenRouter',
};

const GOOGLE_CATEGORIES = {
  general: 'Gemini 3 Flash & Lite (Free)',
  reasoning: 'Gemma 4 Reasoning (Free)',
};

const PROVIDER_CONFIG = {
  google: {
    name: 'Google Gemini',
    iconClass: 'text-blue-500',
    activeClass: 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500/20',
    keyPlaceholder: 'AIza...',
    keyPrefix: 'AIza',
    keyUrl: 'https://aistudio.google.com/apikey',
    keyUrlLabel: 'aistudio.google.com/apikey',
    Icon: FaRobot,
  },
  openrouter: {
    name: 'OpenRouter',
    iconClass: 'text-purple-500',
    activeClass: 'border-purple-500 bg-purple-50 text-purple-700 shadow-sm ring-1 ring-purple-500/20',
    keyPlaceholder: 'sk-or-v1-...',
    keyPrefix: 'sk-or-',
    keyUrl: 'https://openrouter.ai/keys',
    keyUrlLabel: 'openrouter.ai/keys',
    Icon: FaGlobe,
  },
};

/**
 * Fallback model list used when the backend /models endpoint is unreachable.
 * Matches the structure of model_registry.json.
 */
const FALLBACK_MODELS = [
  {
    id: 'google/gemini-3.8-flash',
    provider: 'google',
    display_name: 'Gemini 3.8 Flash',
    is_free: true,
    context_window: 1048576,
    capabilities: { vision: true, reasoning: true, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'fast',
    quality: 'very_high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'google/gemini-3.6-flash',
    provider: 'google',
    display_name: 'Gemini 3.6 Flash',
    is_free: true,
    context_window: 1048576,
    capabilities: { vision: true, reasoning: false, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'fast',
    quality: 'high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'google/gemini-3.5-flash-lite',
    provider: 'google',
    display_name: 'Gemini 3.5 Flash-Lite',
    is_free: true,
    context_window: 1048576,
    capabilities: { vision: true, reasoning: false, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'very_fast',
    quality: 'high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'google/gemini-3.1-flash-lite',
    provider: 'google',
    display_name: 'Gemini 3.1 Flash-Lite',
    is_free: true,
    context_window: 1048576,
    capabilities: { vision: true, reasoning: false, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'very_fast',
    quality: 'good',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'google/gemma-4-31b-it',
    provider: 'google',
    display_name: 'Gemma 4 31B',
    is_free: true,
    context_window: 131072,
    capabilities: { vision: true, reasoning: true, streaming: true, tool_calling: true },
    category: 'reasoning',
    speed: 'fast',
    quality: 'very_high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'google/gemma-4-26b-a4b-it',
    provider: 'google',
    display_name: 'Gemma 4 26B',
    is_free: true,
    context_window: 131072,
    capabilities: { vision: true, reasoning: false, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'very_fast',
    quality: 'high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'deepseek/deepseek-r1:free',
    provider: 'openrouter',
    display_name: 'DeepSeek R1',
    is_free: true,
    context_window: 163840,
    capabilities: { reasoning: true, streaming: true },
    category: 'reasoning',
    speed: 'medium',
    quality: 'very_high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
  {
    id: 'meta-llama/llama-4-scout:free',
    provider: 'openrouter',
    display_name: 'Llama 4 Scout',
    is_free: true,
    context_window: 512000,
    capabilities: { vision: true, streaming: true, tool_calling: true },
    category: 'general',
    speed: 'fast',
    quality: 'high',
    input_price_per_million: 0,
    output_price_per_million: 0,
  },
];

/**
 * AI Settings Modal — Ephemeral session-bound API key & dynamic model selection.
 */
const ApiKeyModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [provider, setProvider] = useState(() => sessionStorage.getItem('customAiProvider') || 'google');
  const [apiKey, setApiKey] = useState(() => sessionStorage.getItem('customApiKey') || '');
  const [model, setModel] = useState(() => sessionStorage.getItem('customAiModel') || '');
  const [routingPref, setRoutingPref] = useState(() => sessionStorage.getItem('customAiRoutingPref') || 'free_first');
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [models, setModels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const hasSavedKey = Boolean(sessionStorage.getItem('customApiKey'));

  // Close cleanly on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Fetch model catalog when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();
    const fetchModels = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(API_ENDPOINTS.models, { signal: controller.signal });
        if (!res.ok) throw new Error('Failed to fetch models');
        const data = await res.json();
        setModels(data.models || []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.warn('Could not fetch model catalog, using fallback:', err.message);
        setError('Could not load model catalog from server. Using built-in list.');
        setModels(FALLBACK_MODELS);
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
    return () => controller.abort();
  }, [isOpen]);

  // Filter & group models by selected provider
  const groupedModels = useMemo(() => {
    const filtered = models.filter((m) => m.provider === provider);
    const groups = {};

    filtered.forEach((m) => {
      const prov = m.provider || 'other';
      let groupKey = prov;
      let label = PROVIDER_LABELS[prov] || prov;

      if (prov === 'google' && m.category) {
        const catName = GOOGLE_CATEGORIES[m.category] || m.category;
        groupKey = `google_${m.category}`;
        label = `Google AI — ${catName}`;
      }

      if (!groups[groupKey]) groups[groupKey] = { label, models: [] };
      groups[groupKey].models.push(m);
    });

    Object.values(groups).forEach((group) => {
      group.models.sort((a, b) => (a.is_free === b.is_free ? 0 : a.is_free ? -1 : 1));
    });
    return groups;
  }, [models, provider]);

  const handleProviderChange = (newProvider) => {
    setProvider(newProvider);
    setModel('');
  };

  const handleSave = () => {
    sessionStorage.setItem('customAiProvider', provider);

    if (apiKey.trim()) {
      sessionStorage.setItem('customApiKey', apiKey.trim());
    } else {
      sessionStorage.removeItem('customApiKey');
    }

    if (model) {
      sessionStorage.setItem('customAiModel', model);
    } else {
      sessionStorage.removeItem('customAiModel');
    }

    sessionStorage.setItem('customAiRoutingPref', routingPref);

    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setIsOpen(false);
    }, 900);
  };

  const handleClear = () => {
    setApiKey('');
    setModel('');
    setProvider('google');
    setRoutingPref('free_first');
    setShowKey(false);
    sessionStorage.removeItem('customApiKey');
    sessionStorage.removeItem('customAiModel');
    sessionStorage.removeItem('customAiProvider');
    sessionStorage.removeItem('customAiRoutingPref');
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setIsOpen(false);
    }, 900);
  };

  const selectedModel = models.find((m) => m.id === model);
  const activeProvider = PROVIDER_CONFIG[provider] || PROVIDER_CONFIG.google;
  const trimmedKey = apiKey.trim();
  const keyMatchesPrefix = !trimmedKey || trimmedKey.startsWith(activeProvider.keyPrefix);

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 bg-slate-900 text-white p-3.5 rounded-full shadow-xl border border-slate-700/80 hover:bg-slate-800 hover:scale-105 transition-all z-50 flex items-center justify-center group no-print"
        title="AI API Key & Model Settings"
        aria-label="Open AI Settings"
      >
        <FaCog className="text-xl group-hover:rotate-90 transition-transform duration-500" />
        <span
          className={`absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
            hasSavedKey ? 'bg-emerald-500' : 'bg-sky-400'
          }`}
          title={hasSavedKey ? 'Custom session API key active' : 'Using default free-tier pool'}
        />
        <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity group-hover:opacity-100">
          AI Settings
        </span>
      </button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <Motion.div
            key="api-key-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsOpen(false);
            }}
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4 no-print"
          >
            <Motion.div
              key="api-key-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="ai-settings-title"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ type: 'spring', damping: 28, stiffness: 320 }}
              className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden max-h-[88vh] flex flex-col"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 px-5 py-4 flex justify-between items-center text-white shrink-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 border border-sky-400/30">
                    <FaRobot className="text-sky-300 text-lg" />
                  </div>
                  <div>
                    <h2 id="ai-settings-title" className="text-base font-bold leading-tight">
                      AI Model & Key Settings
                    </h2>
                    <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5">
                      <FaShieldAlt className="text-emerald-400 text-[10px]" />
                      Ephemeral session storage &middot; cleared on tab close
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="text-slate-300 hover:text-white hover:bg-white/10 rounded-lg p-2 transition-colors"
                  aria-label="Close AI Settings"
                >
                  <FaTimes size={16} />
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="p-5 overflow-y-auto flex-1 space-y-5">
                {/* Provider Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                    AI Provider
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {Object.entries(PROVIDER_CONFIG).map(([key, cfg]) => {
                      const ProviderIcon = cfg.Icon;
                      const isActive = provider === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleProviderChange(key)}
                          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 text-sm font-semibold transition-all ${
                            isActive
                              ? cfg.activeClass
                              : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <ProviderIcon className={`text-base ${cfg.iconClass}`} />
                          <span>{cfg.name}</span>
                          {isActive && <FaCheck className="ml-auto text-xs" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* API Key Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="ai-api-key-input" className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                      <FaKey className="text-[10px]" /> {activeProvider.name} API Key
                    </label>
                    <a
                      href={activeProvider.keyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] font-medium text-sky-600 hover:text-sky-700 inline-flex items-center gap-1"
                    >
                      Get key <FaExternalLinkAlt className="text-[9px]" />
                    </a>
                  </div>
                  <div className="relative">
                    <input
                      id="ai-api-key-input"
                      type={showKey ? 'text' : 'password'}
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder={activeProvider.keyPlaceholder}
                      autoComplete="off"
                      spellCheck={false}
                      className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl border text-sm font-mono outline-none transition-all ${
                        !keyMatchesPrefix
                          ? 'border-amber-400 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20'
                          : 'border-slate-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowKey((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
                      aria-label={showKey ? 'Hide API key' : 'Show API key'}
                    >
                      {showKey ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                    </button>
                  </div>
                  {!keyMatchesPrefix ? (
                    <p className="text-[11px] text-amber-600 mt-1.5 flex items-center gap-1">
                      <FaExclamationTriangle className="text-[10px] shrink-0" />
                      Expected {activeProvider.name} keys to start with <code className="font-mono font-semibold">{activeProvider.keyPrefix}</code>
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500 mt-1.5">
                      Optional — leave blank to use the platform&apos;s free-tier fallback key.
                    </p>
                  )}
                </div>

                {/* Routing & Model Row */}
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label htmlFor="ai-routing-select" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                      <FaBolt className="inline mr-1 text-[10px]" /> Routing Strategy
                    </label>
                    <Dropdown
                      id="ai-routing-select"
                      fullWidth
                      value={routingPref}
                      onChange={setRoutingPref}
                      options={ROUTING_OPTIONS}
                    />
                  </div>

                  <div>
                    <label htmlFor="ai-model-select" className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
                      <FaBrain className="inline mr-1 text-[10px]" /> AI Model
                    </label>
                    {loading ? (
                      <div className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
                        <div className="w-4 h-4 border-2 border-sky-500 border-t-transparent rounded-full animate-spin" />
                        Loading model catalog...
                      </div>
                    ) : (
                      <Dropdown
                        id="ai-model-select"
                        fullWidth
                        value={model}
                        onChange={setModel}
                        groups={[
                          {
                            label: 'Default',
                            options: [
                              {
                                value: '',
                                label: `Auto (Best Free ${activeProvider.name} Model)`,
                                badge: 'AUTO',
                                badgeTone: 'green',
                              },
                            ],
                          },
                          ...Object.entries(groupedModels).map(([, group]) => ({
                            label: group.label,
                            options: group.models.map((m) => ({
                              value: m.id,
                              label: m.display_name,
                              badge: m.is_free ? 'FREE' : `$${m.input_price_per_million}/M`,
                              badgeTone: m.is_free ? 'green' : 'amber',
                              description: m.context_window
                                ? `${Math.round(m.context_window / 1024)}K context${m.speed ? ` · ${m.speed.replace('_', ' ')} speed` : ''}`
                                : undefined,
                            })),
                          })),
                        ]}
                      />
                    )}

                    {error && (
                      <p className="text-[11px] text-amber-600 mt-1.5 flex items-center gap-1.5">
                        <FaExclamationTriangle className="text-[10px] shrink-0" /> {error}
                      </p>
                    )}
                  </div>
                </div>

                {/* Selected Model Info Card */}
                {selectedModel && (
                  <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-semibold text-sm text-slate-800 truncate">{selectedModel.display_name}</span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                          selectedModel.is_free
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {selectedModel.is_free ? 'FREE' : `$${selectedModel.input_price_per_million}/M in`}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedModel.capabilities?.reasoning && (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                          <FaBrain className="text-[9px]" /> Reasoning
                        </span>
                      )}
                      {selectedModel.capabilities?.vision && (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                          <FaEye className="text-[9px]" /> Vision
                        </span>
                      )}
                      {selectedModel.capabilities?.tool_calling && (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full">
                          <FaBolt className="text-[9px]" /> Tools
                        </span>
                      )}
                      {selectedModel.capabilities?.streaming && (
                        <span className="inline-flex items-center gap-1 text-[11px] bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded-full">
                          <FaWifi className="text-[9px]" /> Stream
                        </span>
                      )}
                      {selectedModel.context_window && (
                        <span className="text-[11px] bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded-full">
                          {Math.round(selectedModel.context_window / 1024)}K context
                        </span>
                      )}
                      {selectedModel.speed && (
                        <span className="text-[11px] bg-slate-200/70 text-slate-700 px-2 py-0.5 rounded-full capitalize">
                          {selectedModel.speed.replace('_', ' ')} speed
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Free Tier Info Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-emerald-50 border border-emerald-200/70 rounded-xl px-3 py-2.5">
                  <span className="flex items-center gap-1.5 font-semibold text-emerald-800">
                    <FaCheck className="text-emerald-600 text-[10px]" /> Free-Tier Verified Models
                  </span>
                  <span className="text-emerald-700 text-[11px]">Zero Cost &middot; Auto-Failover</span>
                </div>
              </div>

              {/* Sticky Footer */}
              <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center gap-2.5 shrink-0">
                {(apiKey || model || hasSavedKey) && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="px-3.5 py-2.5 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 text-sm font-semibold transition-colors inline-flex items-center gap-1.5 shrink-0"
                    title="Clear custom API key and reset defaults"
                  >
                    <FaTrash className="text-xs" /> Reset
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  className={`flex-1 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-sm ${
                    saved
                      ? 'bg-emerald-500 hover:bg-emerald-600'
                      : 'bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700'
                  }`}
                >
                  {saved ? (
                    <span className="flex items-center justify-center gap-2">
                      <FaCheck /> Saved for this session
                    </span>
                  ) : (
                    'Save Settings'
                  )}
                </button>
              </div>
            </Motion.div>
          </Motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ApiKeyModal;
