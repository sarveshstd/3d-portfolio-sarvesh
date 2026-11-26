import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect, useMemo } from 'react'
import SectionBackdrop from './SectionBackdrop'
import { useSmooth3DTilt } from '../hooks/useSmooth3DTilt'

interface SkillColorTheme {
  accentHex: string
  secondaryHex: string
  gradientText: string
  barGradient: string
  glowShadow: string
  borderGlow: string
  auraBg: string
  badgeBg: string
}

interface Skill {
  name: string
  category: string
  proficiency: number
  description: string
  subCapabilities: string[]
  iconType: 'python' | 'sql' | 'ai'
  theme: SkillColorTheme
}

const skills: Skill[] = [
  {
    name: 'Python',
    category: 'Core AI & Scripting Engine',
    proficiency: 95,
    description:
      'Advanced architectural proficiency in Python for scalable AI/ML pipelines, deep neural computation, asynchronous automation, and backend inference services.',
    subCapabilities: ['PyTorch & TensorFlow', 'OpenCV & MediaPipe', 'NumPy & Pandas', 'FastAPI & Microservices'],
    iconType: 'python',
    theme: {
      accentHex: '#ef4444',
      secondaryHex: '#f59e0b',
      gradientText: 'linear-gradient(135deg, #ffffff 0%, #fca5a5 35%, #ef4444 70%, #f59e0b 100%)',
      barGradient: 'linear-gradient(90deg, #991b1b 0%, #ef4444 55%, #f59e0b 100%)',
      glowShadow: '0 0 48px rgba(239, 68, 68, 0.35), 0 0 90px rgba(245, 158, 11, 0.14)',
      borderGlow: 'rgba(248, 113, 113, 0.55)',
      auraBg: 'radial-gradient(circle at 20% 15%, rgba(239, 68, 68, 0.24) 0%, rgba(245, 158, 11, 0.12) 40%, transparent 72%)',
      badgeBg: 'rgba(239, 68, 68, 0.14)',
    },
  },
  {
    name: 'SQL',
    category: 'Relational Data Architecture',
    proficiency: 90,
    description:
      'Enterprise database design, complex analytical query construction, recursive CTEs, indexing strategies, and automated ETL ingestion pipelines.',
    subCapabilities: ['PostgreSQL & MySQL', 'Query Optimization & Indexing', 'Window Functions & CTEs', 'Data Modeling & ETL'],
    iconType: 'sql',
    theme: {
      accentHex: '#e11d48',
      secondaryHex: '#fb7185',
      gradientText: 'linear-gradient(135deg, #ffffff 0%, #fda4af 38%, #e11d48 75%, #be123c 100%)',
      barGradient: 'linear-gradient(90deg, #881337 0%, #e11d48 55%, #fb7185 100%)',
      glowShadow: '0 0 48px rgba(225, 29, 72, 0.35), 0 0 90px rgba(251, 113, 133, 0.14)',
      borderGlow: 'rgba(251, 113, 133, 0.55)',
      auraBg: 'radial-gradient(circle at 80% 15%, rgba(225, 29, 72, 0.24) 0%, rgba(251, 113, 133, 0.12) 40%, transparent 72%)',
      badgeBg: 'rgba(225, 29, 72, 0.14)',
    },
  },
  {
    name: 'AI Models',
    category: 'Deep Learning & Neural Systems',
    proficiency: 92,
    description:
      'Designing, training, and fine-tuning state-of-the-art neural architectures spanning computer vision, natural language processing, and multimodal deep learning.',
    subCapabilities: ['CNNs & Vision Transformers', 'LLMs & Transformer Encoders', 'Sequence & LSTM Models', 'Edge Model Quantization'],
    iconType: 'ai',
    theme: {
      accentHex: '#dc2626',
      secondaryHex: '#fb923c',
      gradientText: 'linear-gradient(135deg, #ffffff 0%, #fed7aa 32%, #ef4444 68%, #dc2626 100%)',
      barGradient: 'linear-gradient(90deg, #7f1d1d 0%, #dc2626 50%, #fb923c 100%)',
      glowShadow: '0 0 48px rgba(220, 38, 38, 0.38), 0 0 90px rgba(251, 146, 60, 0.16)',
      borderGlow: 'rgba(251, 146, 60, 0.55)',
      auraBg: 'radial-gradient(circle at 50% 10%, rgba(220, 38, 38, 0.26) 0%, rgba(251, 146, 60, 0.13) 42%, transparent 72%)',
      badgeBg: 'rgba(251, 146, 60, 0.14)',
    },
  },
]

function PythonIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 128 128" fill="none">
      <defs>
        <linearGradient id="pyRed1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f87171" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <linearGradient id="pyRed2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <radialGradient id="pyAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ef4444" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="64" cy="64" r="56" fill="url(#pyAura)" />
      <path
        d="M63.5 12C36.8 12 38.5 23.6 38.5 23.6L38.6 35.6H64.2V39.2H28.4C14.7 39.2 3.5 49.3 3.5 66.8C3.5 84.3 14.8 84.7 14.8 84.7H25.3V70.8C25.3 55.4 38.3 54.3 38.3 54.3H63.9C76.9 54.3 77.2 43.1 77.2 43.1V23.7C77.2 23.7 78.4 12 63.5 12ZM48.6 20.3C52.2 20.3 55.1 23.2 55.1 26.8C55.1 30.4 52.2 33.3 48.6 33.3C45 33.3 42.1 30.4 42.1 26.8C42.1 23.2 45 20.3 48.6 20.3Z"
        fill="url(#pyRed1)"
      />
      <path
        d="M64.5 116C91.2 116 89.5 104.4 89.5 104.4L89.4 92.4H63.8V88.8H99.6C113.3 88.8 124.5 78.7 124.5 61.2C124.5 43.7 113.2 43.3 113.2 43.3H102.7V57.2C102.7 72.6 89.7 73.7 89.7 73.7H64.1C51.1 73.7 50.8 84.9 50.8 84.9V104.3C50.8 104.3 49.6 116 64.5 116ZM79.4 107.7C75.8 107.7 72.9 104.8 72.9 101.2C72.9 97.6 75.8 94.7 79.4 94.7C83 94.7 85.9 97.6 85.9 101.2C85.9 104.8 83 107.7 79.4 107.7Z"
        fill="url(#pyRed2)"
      />
    </svg>
  )
}

function SqlIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="sqlGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="50%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="16" rx="24" ry="8" fill="url(#sqlGlow)" opacity="0.9" />
      <ellipse cx="32" cy="16" rx="20" ry="6" fill="#150505" />
      <path d="M8 16v16c0 4.4 10.7 8 24 8s24-3.6 24-8V16" stroke="url(#sqlGlow)" strokeWidth="3" fill="none" />
      <ellipse cx="32" cy="32" rx="24" ry="8" stroke="url(#sqlGlow)" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M8 32v16c0 4.4 10.7 8 24 8s24-3.6 24-8V32" stroke="url(#sqlGlow)" strokeWidth="3" fill="none" />
      <ellipse cx="32" cy="48" rx="24" ry="8" fill="url(#sqlGlow)" opacity="0.3" />
      <circle cx="32" cy="24" r="5.5" fill="#ef4444" opacity="0.28" />
      <circle cx="32" cy="24" r="2.5" fill="#ef4444" />
      <circle cx="44" cy="40" r="4.5" fill="#f87171" opacity="0.26" />
      <circle cx="44" cy="40" r="2" fill="#f87171" />
      <circle cx="20" cy="40" r="4.5" fill="#dc2626" opacity="0.26" />
      <circle cx="20" cy="40" r="2" fill="#dc2626" />
    </svg>
  )
}

function AiIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="aiGlow" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="24" stroke="#dc2626" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
      <circle cx="32" cy="32" r="14" stroke="#ef4444" strokeWidth="2" opacity="0.7" />
      <circle cx="32" cy="32" r="11" fill="#ef4444" opacity="0.25" />
      <circle cx="32" cy="32" r="6" fill="url(#aiGlow)" />
      {[
        [32, 10],
        [50, 20],
        [54, 42],
        [32, 54],
        [10, 42],
        [14, 20],
      ].map(([x, y], i) => (
        <g key={i}>
          <line x1="32" y1="32" x2={x} y2={y} stroke="#ef4444" strokeWidth="1.5" opacity="0.6" />
          <circle cx={x} cy={y} r="5.5" fill="#ef4444" opacity="0.26" />
          <circle cx={x} cy={y} r="3" fill="#ffffff" stroke="#ef4444" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  )
}

function SkillIcon({ type, className }: { type: Skill['iconType']; className?: string }) {
  if (type === 'python') return <PythonIcon className={className} />
  if (type === 'sql') return <SqlIcon className={className} />
  return <AiIcon className={className} />
}

const orbitalInitialStates = [
  { opacity: 0, x: 110, y: 30, z: -260, rotateY: -78, rotateX: 16, scale: 0.78 },
  { opacity: 0, x: 0, y: 45, z: -340, rotateY: 68, rotateX: 18, scale: 0.74 },
  { opacity: 0, x: -110, y: 30, z: -260, rotateY: 82, rotateX: 16, scale: 0.78 },
]

const smoothEase = [0.22, 1, 0.36, 1] as const

const titleContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.032,
      delayChildren: 0.04,
    },
  },
}

const char3DVariants = {
  hidden: { opacity: 0, rotateX: -75, y: 10, scale: 0.78 },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    scale: 1,
    transition: { duration: 0.36, ease: smoothEase },
  },
}

const wordsContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.028,
      delayChildren: 0.14,
    },
  },
}

const word3DVariants = {
  hidden: { opacity: 0, rotateX: -60, y: 8, scale: 0.88 },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    scale: 1,
    transition: { duration: 0.34, ease: smoothEase },
  },
}

function SkillDetailPopup({
  skill,
  index,
  isTouch,
  onClose,
}: {
  skill: Skill
  index: number
  isTouch: boolean
  onClose: () => void
}) {
  const prefersReduced = useReducedMotion()
  const titleChars = useMemo(() => skill.name.split(''), [skill.name])
  const words = useMemo(() => skill.description.split(' '), [skill.description])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      onClick={isTouch ? onClose : undefined}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 ${
        isTouch ? 'pointer-events-auto bg-black/75' : 'pointer-events-none bg-black/60'
      }`}
      style={{ perspective: '1400px' }}
    >
      <motion.div
        initial={
          prefersReduced
            ? { opacity: 0, scale: 0.96 }
            : { opacity: 0, scale: 0.86, rotateX: -12, y: 36 }
        }
        animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
        exit={
          prefersReduced
            ? { opacity: 0, scale: 0.96 }
            : { opacity: 0, scale: 0.88, rotateX: 10, y: 48 }
        }
        transition={{
          duration: 0.32,
          ease: smoothEase,
        }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl rounded-3xl p-6 sm:p-8 overflow-hidden will-change-transform"
        style={{
          transformStyle: 'preserve-3d',
          background: 'linear-gradient(145deg, rgba(18, 5, 8, 0.96) 0%, rgba(6, 2, 3, 0.99) 100%)',
          border: `1px solid ${skill.theme.borderGlow}`,
          boxShadow: `0 30px 90px rgba(0, 0, 0, 0.92), ${skill.theme.glowShadow}, inset 0 1px 0 rgba(255,255,255,0.14)`,
        }}
      >
        {/* Dynamic Color-Graded Atmospheric Aura */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: skill.theme.auraBg }}
        />

        {/* Subtle Tech Grid Overlay */}
        <div className="absolute inset-0 bg-tech-grid opacity-20 pointer-events-none" />

        {/* Top Specular Glass Reflection */}
        <div
          className="absolute top-0 left-0 right-0 h-24 pointer-events-none opacity-60"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.09) 0%, transparent 100%)',
          }}
        />

        {/* Top Header Row */}
        <div className="relative z-10 flex items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ scale: 0.72, rotateY: -30 }}
              animate={{ scale: 1, rotateY: 0 }}
              transition={{ duration: 0.36, ease: smoothEase }}
              className="p-3 rounded-2xl border bg-black/55"
              style={{
                borderColor: skill.theme.borderGlow,
                boxShadow: `0 0 24px ${skill.theme.badgeBg}`,
              }}
            >
              <SkillIcon type={skill.iconType} className="w-12 h-12" />
            </motion.div>

            <div style={{ perspective: '700px' }}>
              <span
                className="text-[10px] font-mono uppercase tracking-[0.25em] px-2.5 py-0.5 rounded-full border inline-block mb-1.5"
                style={{
                  color: skill.theme.secondaryHex,
                  borderColor: skill.theme.borderGlow,
                  background: skill.theme.badgeBg,
                }}
              >
                NODE_0{index + 1} // ACTIVE
              </span>
              <motion.h3
                variants={prefersReduced ? undefined : titleContainerVariants}
                initial="hidden"
                animate="visible"
                className="text-3xl sm:text-4xl font-black tracking-tight flex items-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {titleChars.map((ch, i) => (
                  <motion.span
                    key={i}
                    variants={prefersReduced ? undefined : char3DVariants}
                    className="inline-block whitespace-pre"
                    style={{
                      transformStyle: 'preserve-3d',
                      transformOrigin: 'center bottom',
                      backgroundImage: skill.theme.gradientText,
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </motion.h3>
            </div>
          </div>

          {isTouch && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close skill details"
              className="w-9 h-9 rounded-full border border-red-500/40 bg-black/70 text-gray-300 hover:text-white flex items-center justify-center cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Label */}
        <p
          className="relative z-10 text-xs uppercase tracking-[0.24em] font-bold mb-4"
          style={{ color: skill.theme.secondaryHex }}
        >
          {skill.category}
        </p>

        {/* Smooth GPU-Staggered 3D Word-by-Word Typed Description */}
        <div
          className="relative z-10 rounded-2xl p-4 sm:p-5 bg-black/55 border border-white/10 mb-6 min-h-[104px]"
          style={{ perspective: '800px' }}
        >
          <motion.p
            variants={prefersReduced ? undefined : wordsContainerVariants}
            initial="hidden"
            animate="visible"
            className="text-sm sm:text-base text-gray-200 leading-relaxed font-light flex flex-wrap items-center"
            style={{ transformStyle: 'preserve-3d' }}
          >
            {words.map((w, i) => (
              <motion.span
                key={i}
                variants={prefersReduced ? undefined : word3DVariants}
                className="inline-block mr-[0.32em]"
                style={{ transformStyle: 'preserve-3d', transformOrigin: 'center bottom' }}
              >
                {w}
              </motion.span>
            ))}
          </motion.p>
        </div>

        {/* Primary Modules with Smooth 3D Stagger */}
        <div className="relative z-10 mb-6">
          <span className="text-[10px] uppercase tracking-[0.24em] text-gray-400 font-semibold block mb-2.5">
            Primary Modules
          </span>
          <div className="flex flex-wrap gap-2" style={{ perspective: '700px' }}>
            {skill.subCapabilities.map((cap, i) => (
              <motion.span
                key={cap}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.8, rotateX: -35 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                transition={{
                  duration: 0.34,
                  ease: smoothEase,
                  delay: prefersReduced ? 0 : 0.24 + i * 0.05,
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-mono text-gray-100 border"
                style={{
                  background: skill.theme.badgeBg,
                  borderColor: skill.theme.borderGlow,
                  transformStyle: 'preserve-3d',
                }}
              >
                {cap}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Color-Graded Competency Metric */}
        <div className="relative z-10 pt-4 border-t border-white/10">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs uppercase tracking-widest text-gray-400 font-semibold">
              Competency Metric
            </span>
            <span
              className="text-base font-black font-mono"
              style={{ color: skill.theme.secondaryHex }}
            >
              {skill.proficiency}%
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full overflow-hidden bg-black/80 border border-white/15">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: skill.theme.barGradient,
                boxShadow: `0 0 16px ${skill.theme.accentHex}`,
              }}
              initial={{ width: 0 }}
              animate={{ width: `${skill.proficiency}%` }}
              transition={{ duration: prefersReduced ? 0.15 : 0.85, ease: smoothEase }}
            />
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function SkillCard({
  skill,
  index,
  isInView,
  isTouch,
  isDesktop,
  isActive,
  onActivate,
  onDeactivate,
}: {
  skill: Skill
  index: number
  isInView: boolean
  isTouch: boolean
  isDesktop: boolean
  isActive: boolean
  onActivate: () => void
  onDeactivate: () => void
}) {
  const prefersReduced = useReducedMotion()

  const { cardRef, glareRef, handlers } = useSmooth3DTilt<HTMLDivElement>({
    maxTilt: 10,
    perspective: 1050,
    hoverLift: -8,
    hoverScale: 1.025,
    damping: 11,
  })

  const initialPose = prefersReduced
    ? { opacity: 0 }
    : isDesktop
      ? orbitalInitialStates[index]
      : { opacity: 0, y: 36, rotateX: -14, scale: 0.95 }

  return (
    <motion.div
      initial={initialPose}
      animate={
        isInView
          ? { opacity: 1, x: 0, y: 0, z: 0, rotateX: 0, rotateY: 0, scale: 1 }
          : initialPose
      }
      transition={{
        duration: prefersReduced ? 0.3 : 1.0,
        delay: prefersReduced ? 0 : 0.12 + index * 0.3,
        ease: [0.19, 1, 0.22, 1],
      }}
      onMouseEnter={() => {
        handlers.onMouseEnter()
        if (!isTouch) onActivate()
      }}
      onMouseLeave={() => {
        handlers.onMouseLeave()
        if (!isTouch) onDeactivate()
      }}
      onClick={() => {
        if (isTouch) onActivate()
      }}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative"
    >
      <div
        ref={cardRef}
        onMouseMove={handlers.onMouseMove}
        style={{
          transformStyle: 'preserve-3d',
        }}
        className="group relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between overflow-hidden will-change-transform cursor-pointer"
      >
        {/* 3D Holographic Specular Glare */}
        <div
          ref={glareRef}
          className="absolute inset-0 rounded-3xl pointer-events-none z-20 opacity-0"
          style={{ mixBlendMode: 'screen' }}
        />

        {/* Layered Glass Card Surface (no expensive backdrop-filter blur during 3D tilt) */}
        <div
          className="absolute inset-0 rounded-3xl transition-colors duration-300"
          style={{
            background: 'linear-gradient(145deg, rgba(22, 5, 5, 0.92) 0%, rgba(8, 2, 2, 0.98) 100%)',
            border: isActive
              ? `1px solid ${skill.theme.borderGlow}`
              : '1px solid rgba(220, 38, 38, 0.24)',
            boxShadow: isActive
              ? `0 20px 55px rgba(0, 0, 0, 0.85), ${skill.theme.glowShadow}, inset 0 1px 0 rgba(255,255,255,0.12)`
              : '0 14px 40px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        />

        {/* Subtle Top Metallic Reflection */}
        <div
          className="absolute top-0 left-0 right-0 h-16 rounded-t-3xl pointer-events-none opacity-40"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)',
          }}
        />

        {/* Ambient Corner Flare */}
        <div
          className="absolute -top-16 -right-16 w-40 h-40 rounded-full pointer-events-none transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle, ${skill.theme.badgeBg} 0%, transparent 70%)`,
            opacity: isActive ? 1 : 0.35,
          }}
        />

        {/* Compact Card Body */}
        <div className="relative z-10 flex flex-col justify-between gap-5" style={{ transformStyle: 'preserve-3d' }}>
          {/* 3D Icon Header */}
          <div className="flex items-center justify-between">
            <motion.div
              animate={
                isActive && !prefersReduced
                  ? { rotateY: 14, rotateX: -8, scale: 1.08 }
                  : { rotateY: 0, rotateX: 0, scale: 1 }
              }
              transition={{ duration: 0.3, ease: 'easeOut' }}
              style={{ transformStyle: 'preserve-3d' }}
              className="p-3 rounded-2xl bg-red-950/45 border border-red-500/35 group-hover:border-red-400/70 transition-colors shadow-[0_0_20px_rgba(220,38,38,0.22)]"
            >
              <SkillIcon type={skill.iconType} className="w-11 h-11" />
            </motion.div>
            <span className="text-3xl font-black text-red-500/30 font-mono group-hover:text-red-500/60 transition-colors">
              0{index + 1}
            </span>
          </div>

          {/* Compact Title & Category */}
          <div>
            <h3 className="text-2xl font-bold text-white tracking-tight mb-1 group-hover:text-red-400 transition-colors">
              {skill.name}
            </h3>
            <p className="text-[11px] uppercase tracking-widest text-red-400/90 font-semibold">
              {skill.category}
            </p>
          </div>

          {/* Compact Proficiency Bar + Inspect Hint */}
          <div className="pt-3 border-t border-red-500/20">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold font-mono">
                {isTouch ? 'Tap to Inspect' : 'Hover to Inspect'}
              </span>
              <span className="text-sm font-bold text-red-400 font-mono">
                {skill.proficiency}%
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full overflow-hidden bg-black/70 border border-red-500/25">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background: skill.theme.barGradient,
                  boxShadow: `0 0 10px ${skill.theme.accentHex}`,
                }}
                initial={{ width: 0 }}
                animate={isInView ? { width: `${skill.proficiency}%` } : { width: 0 }}
                transition={{
                  duration: prefersReduced ? 0.2 : 1.0,
                  delay: prefersReduced ? 0 : 0.4 + index * 0.25,
                  ease: 'easeOut',
                }}
              />
            </div>
          </div>
        </div>

        {/* Bottom Illuminated Border Accent */}
        <div
          className="absolute bottom-0 left-6 right-6 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `linear-gradient(90deg, transparent, ${skill.theme.secondaryHex}, transparent)`,
          }}
        />
      </div>
    </motion.div>
  )
}

export default function Skills() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const [isTouch, setIsTouch] = useState(false)
  const [isDesktop, setIsDesktop] = useState(true)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
    const mq = window.matchMedia('(min-width: 768px)')
    setIsDesktop(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-12 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #000000 0%, #0a0101 50%, #050505 100%)' }}
    >
      <SectionBackdrop variant="center" particleCount={16} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <motion.div
          className="text-center mb-14 md:mb-20"
          initial={{ opacity: 0, y: 36 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-red-500/30 bg-red-950/25 text-red-400 text-xs font-semibold uppercase tracking-[0.3em] mb-4"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Specialized Tech Stack
          </motion.div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
            Skills &amp;{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #ef4444 50%, #dc2626 100%)' }}
            >
              Expertise
            </span>
          </h2>
          <motion.div
            className="mt-6 mx-auto h-[3px] rounded-full bg-gradient-to-r from-transparent via-red-500 to-transparent"
            style={{ boxShadow: '0 0 15px rgba(239, 68, 68, 0.8)' }}
            initial={{ width: 0 }}
            animate={isInView ? { width: 140 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
          <p className="mt-4 text-gray-400 max-w-xl mx-auto text-sm md:text-base font-light">
            Focused exclusively on artificial intelligence, algorithmic efficiency, and scalable data intelligence.
          </p>
        </motion.div>

        {/* 3 Compact Skill Cards */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-center max-w-5xl mx-auto"
          style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        >
          {skills.map((skill, index) => (
            <SkillCard
              key={skill.name}
              skill={skill}
              index={index}
              isInView={isInView}
              isTouch={isTouch}
              isDesktop={isDesktop}
              isActive={activeIndex === index}
              onActivate={() => setActiveIndex(index)}
              onDeactivate={() => setActiveIndex((prev) => (prev === index ? null : prev))}
            />
          ))}
        </div>
      </div>

      {/* Centered 3D Typing & Color-Graded Popup Screen */}
      <AnimatePresence mode="wait">
        {activeIndex !== null && (
          <SkillDetailPopup
            key={skills[activeIndex].name}
            skill={skills[activeIndex]}
            index={activeIndex}
            isTouch={isTouch}
            onClose={() => setActiveIndex(null)}
          />
        )}
      </AnimatePresence>
    </section>
  )
}
