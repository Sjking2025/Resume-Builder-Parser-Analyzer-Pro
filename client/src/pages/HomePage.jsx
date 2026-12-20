import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaFileAlt,
  FaRocket,
  FaShieldAlt,
  FaStar,
  FaArrowRight,
  FaGlobe,
  FaBullseye,
  FaExchangeAlt,
  FaCheck,
} from 'react-icons/fa'
import {
  DotGrid,
  BlurText,
  RotatingText,
  ShinyText,
  SpotlightCard,
  Magnet,
  ClickSpark,
  CountUp,
  AnimatedContent,
} from '../components/reactbits'

const HomePage = () => {
  const navigate = useNavigate()

  const tools = [
    {
      title: 'AI Resume Analysis',
      description: 'Multi-agent ATS scoring, keyword coverage, and actionable rewrite tips.',
      icon: FaRocket,
      path: '/analyze',
      iconBg: 'bg-purple-50 text-purple-600 border-purple-100',
      spotlight: 'rgba(147, 51, 234, 0.14)',
      tag: 'ATS Audit',
    },
    {
      title: 'Skill Gap Analyzer',
      description: 'Compare your resume to any JD and generate a personalized learning roadmap.',
      icon: FaBullseye,
      path: '/skill-gap',
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
      spotlight: 'rgba(245, 158, 11, 0.14)',
      tag: 'Auto-Tailor',
    },
    {
      title: 'Generate Portfolio',
      description: 'Turn your resume into a clean, responsive developer portfolio in seconds.',
      icon: FaGlobe,
      path: '/portfolio',
      iconBg: 'bg-teal-50 text-teal-600 border-teal-100',
      spotlight: 'rgba(20, 184, 166, 0.14)',
      tag: 'SSE Stream',
    },
    {
      title: 'Convert CV to Resume',
      description: 'Distill a multi-page academic CV into a crisp, targeted 1–2 page industry resume.',
      icon: FaExchangeAlt,
      path: '/convert',
      iconBg: 'bg-indigo-50 text-indigo-600 border-indigo-100',
      spotlight: 'rgba(99, 102, 241, 0.14)',
      tag: 'Smart Condense',
    },
  ]

  const stats = [
    { value: 18, suffix: '', label: 'ATS Templates' },
    { value: 5, suffix: '', label: 'AI Pipeline Agents' },
    { value: 0, suffix: '', label: 'Watermarks or Paywalls' },
    { value: 100, suffix: '%', label: 'Browser-Local Privacy' },
  ]

  const features = [
    {
      icon: <FaFileAlt className="text-3xl text-primary-500" />,
      title: 'Professional Templates',
      description: 'Choose from 18 ATS-optimized and modern templates designed to impress recruiters.',
      spotlight: 'rgba(14, 165, 233, 0.14)',
    },
    {
      icon: <FaRocket className="text-3xl text-accent-500" />,
      title: 'AI-Powered Features',
      description: 'Import resumes from PDF, get AI analysis, ATS scoring, and job description matching.',
      spotlight: 'rgba(217, 70, 239, 0.12)',
    },
    {
      icon: <FaShieldAlt className="text-3xl text-emerald-500" />,
      title: 'Privacy First',
      description: 'Your data stays on your device. No accounts required, no watermarks, 100% free.',
      spotlight: 'rgba(16, 185, 129, 0.14)',
    },
    {
      icon: <FaStar className="text-3xl text-amber-500" />,
      title: 'Smart Protection',
      description: 'Auto-save, draft protection, and real-time preview for a seamless editing experience.',
      spotlight: 'rgba(245, 158, 11, 0.14)',
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/70 to-indigo-50/80 pb-24">
      {/* Hero Section with Interactive DotGrid */}
      <section className="relative overflow-hidden border-b border-slate-200/70">
        <DotGrid
          dotSize={2}
          gap={28}
          baseColor="rgba(148, 163, 184, 0.36)"
          activeColor="#0ea5e9"
          proximity={130}
        />

        <div className="relative z-10 container mx-auto px-6 pt-20 pb-16">
          <div className="text-center max-w-4xl mx-auto">
            {/* Shiny Badge */}
            <AnimatedContent distance={10} duration={0.4}>
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/85 px-4 py-1.5 text-sm font-semibold shadow-sm backdrop-blur-sm mb-6">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <ShinyText text="100% Free • Open Source • Student First" speed={4.5} />
              </div>
            </AnimatedContent>

            {/* Headline */}
            <BlurText
              text="Build Your Dream Resume"
              as="h1"
              delay={0.07}
              className="text-5xl sm:text-6xl font-bold mb-6 tracking-tight text-slate-900"
            />

            {/* Rotating Value Prop */}
            <p className="text-lg sm:text-xl text-slate-600 mb-9 leading-relaxed max-w-2xl mx-auto">
              Craft standout resumes that are{' '}
              <span className="inline-flex items-center rounded-lg bg-primary-50 border border-primary-200 px-2.5 py-0.5 font-semibold text-primary-700 align-baseline">
                <RotatingText
                  texts={['ATS-Optimized', 'Privacy-First', 'Watermark-Free', 'AI-Powered']}
                  interval={2400}
                />
              </span>
              .
              <br className="hidden sm:inline" /> No watermarks. No paywalls. No account required.
            </p>

            {/* Dominant Primary CTA + Clean Secondary */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <ClickSpark sparkColor="#0ea5e9" sparkCount={10} sparkRadius={28}>
                <Magnet magnetStrength={0.2}>
                  <button
                    onClick={() => navigate('/editor')}
                    className="btn-primary text-lg px-9 py-4 inline-flex items-center gap-3 shadow-lg shadow-primary-500/25"
                  >
                    Start Building Free <FaArrowRight />
                  </button>
                </Magnet>
              </ClickSpark>

              <button
                onClick={() => navigate('/analyze')}
                className="btn-secondary text-lg px-8 py-4 inline-flex items-center gap-2.5"
              >
                <FaRocket className="text-primary-600" /> Try AI Analysis
              </button>
            </div>

            <p className="text-xs text-slate-500 mt-4">
              Your resume stays in your browser • Bring your own key or use free-tier AI models
            </p>
          </div>

          {/* Impact Stats Row */}
          <AnimatedContent distance={18} delay={0.18} className="max-w-3xl mx-auto mt-14">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur-md">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-3xl font-bold text-slate-900">
                    <CountUp to={stat.value} suffix={stat.suffix} duration={0.95} />
                  </div>
                  <div className="text-xs font-medium text-slate-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </AnimatedContent>
        </div>
      </section>

      <div className="container mx-auto px-6">
        {/* AI Career Suite Launcher (4 SpotlightCards) */}
        <section className="mt-16 max-w-6xl mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-slate-900">AI Career Suite</h2>
            <p className="text-slate-600 mt-2">
              Everything you need to analyze, tailor, and present your profile
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tools.map((tool, index) => {
              const Icon = tool.icon
              return (
                <AnimatedContent key={tool.path} trigger="inView" delay={index * 0.06} distance={18}>
                  <SpotlightCard
                    as="button"
                    type="button"
                    onClick={() => navigate(tool.path)}
                    spotlightColor={tool.spotlight}
                    className="group w-full h-full text-left rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-slate-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tool.iconBg}`}>
                        <Icon className="text-lg" />
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                        {tool.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-1.5 group-hover:text-primary-600 transition-colors">
                      {tool.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {tool.description}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600">
                      Open <FaArrowRight className="text-xs transition-transform group-hover:translate-x-1" />
                    </span>
                  </SpotlightCard>
                </AnimatedContent>
              )
            })}
          </div>
        </section>

        {/* Core Features Grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-20 max-w-6xl mx-auto">
          {features.map((feature, index) => (
            <AnimatedContent key={feature.title} trigger="inView" delay={index * 0.06} distance={18}>
              <SpotlightCard
                spotlightColor={feature.spotlight}
                className="h-full rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex justify-center mb-4">{feature.icon}</div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed">{feature.description}</p>
              </SpotlightCard>
            </AnimatedContent>
          ))}
        </section>

        {/* Why Choose Us */}
        <AnimatedContent trigger="inView" distance={20} className="mt-20 max-w-4xl mx-auto">
          <SpotlightCard
            spotlightColor="rgba(99, 102, 241, 0.1)"
            className="glass-effect rounded-3xl p-8 sm:p-12"
          >
            <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8 text-slate-900">
              Why Students Love Us
            </h2>
            <div className="grid sm:grid-cols-2 gap-4 text-slate-700">
              {[
                ['100% Free Forever', 'No hidden costs or premium tiers. Everyone gets full access.'],
                ['ATS-Optimized', '18 templates designed to pass Applicant Tracking Systems.'],
                ['Draft Protection', 'Never lose your work. Auto-save keeps your resume safe.'],
                ['Privacy Respected', 'No login required. Resume data stays in your browser.'],
                ['Student-First', 'Built with zero dark patterns and a 402 paid-consent barrier.'],
                ['Ephemeral AI Keys', 'Custom keys live only in sessionStorage and vanish on close.'],
              ].map(([heading, desc]) => (
                <div key={heading} className="flex items-start gap-3 rounded-xl bg-white/70 p-4 border border-slate-200/60">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <FaCheck className="text-xs" />
                  </span>
                  <p className="text-sm">
                    <strong className="text-slate-900">{heading}:</strong> {desc}
                  </p>
                </div>
              ))}
            </div>
          </SpotlightCard>
        </AnimatedContent>

        {/* Bottom CTA */}
        <AnimatedContent trigger="inView" distance={16} className="text-center mt-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            Ready to Land Your Dream Job?
          </h2>
          <p className="text-lg text-slate-600 mb-8">
            Build, analyze, and tailor your resume in minutes — free forever.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <ClickSpark sparkColor="#0ea5e9" sparkCount={10}>
              <Magnet magnetStrength={0.18}>
                <button
                  onClick={() => navigate('/editor')}
                  className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-3"
                >
                  Create Resume Now <FaArrowRight />
                </button>
              </Magnet>
            </ClickSpark>
            <button
              onClick={() => navigate('/skill-gap')}
              className="bg-white text-primary-600 border-2 border-primary-600 hover:bg-primary-50 text-lg px-8 py-4 rounded-xl font-semibold transition-colors inline-flex items-center gap-3"
            >
              <FaBullseye /> Check Skill Gap
            </button>
          </div>
        </AnimatedContent>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-8 mt-20">
        <div className="container mx-auto px-6 text-center">
          <p className="text-slate-300">Built for students everywhere</p>
          <p className="text-sm text-slate-500 mt-2">
            Open source • Privacy focused • Student first
          </p>
        </div>
      </footer>
    </div>
  )
}

export default HomePage
