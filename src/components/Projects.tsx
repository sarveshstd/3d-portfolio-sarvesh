import { motion, useInView, useReducedMotion, AnimatePresence } from 'framer-motion'
import { useRef, useState, useEffect } from 'react'
import SectionBackdrop from './SectionBackdrop'
import { useSmooth3DTilt } from '../hooks/useSmooth3DTilt'

interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  tags: string[]
  metrics: { label: string; value: string }[]
  previewType: 'legal' | 'cv'
}

const projects: Project[] = [
  {
    id: '01',
    title: 'Lawyers Connect',
    subtitle: 'Intelligent Legal Tech & Real-time Consultation Platform',
    description:
      'A comprehensive, secure platform engineered to bridge the gap between clients and verified legal practitioners. Powered by semantic matching algorithms and real-time consultation dispatch, optimizing case triage and client-attorney pairing with enterprise-grade encryption.',
    tags: ['Python', 'AI Matching Engine', 'Web Platform', 'NLP Case Triage'],
    metrics: [
      { label: 'Match Accuracy', value: '98.4%' },
      { label: 'Triage Latency', value: '< 250ms' },
    ],
    previewType: 'legal',
  },
  {
    id: '02',
    title: 'Sign Language Detection',
    subtitle: 'Real-time Computer Vision & Neural Gesture Translation',
    description:
      'An end-to-end edge AI vision system engineered to bridge accessibility barriers for the hearing impaired. Leverages deep spatial hand landmark extraction and temporal recurrent models to translate dynamic sign gestures into synthesized speech and text in real-time.',
    tags: ['Python', 'AI Models', 'Computer Vision', 'Deep Learning', 'MediaPipe'],
    metrics: [
      { label: 'Gesture Accuracy', value: '99.2%' },
      { label: 'Inference Speed', value: '60 FPS' },
    ],
    previewType: 'cv',
  },
]

function LegalPreview({ reducedMotion }: { reducedMotion: boolean | null }) {
  return (
    <div className="relative w-full h-60 sm:h-64 rounded-2xl overflow-hidden bg-black/85 border border-red-500/30 p-4 font-mono text-xs flex flex-col justify-between select-none shadow-[inset_0_0_30px_rgba(220,38,38,0.12)]">
      {/* Subtle Grid */}
      <div className="absolute inset-0 bg-tech-grid opacity-30 pointer-events-none" />

      {/* Animated Scanning Line */}
      {!reducedMotion && (
        <motion.div
          animate={{ y: [0, 220, 0] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'linear' }}
          className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500/90 to-transparent shadow-[0_0_12px_#ef4444] pointer-events-none z-10"
        />
      )}

      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between border-b border-red-500/20 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          <span className="text-red-400 font-bold uppercase tracking-wider text-[11px]">
            AI Legal Match Dispatch
          </span>
        </div>
        <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-500/40 text-red-300 text-[10px]">
          CASE_ID #LC-9482
        </span>
      </div>

      {/* Center Simulated UI */}
      <div className="relative z-20 my-auto grid grid-cols-1 sm:grid-cols-2 gap-3 py-2">
        <div className="bg-red-950/25 border border-red-500/30 rounded-xl p-3 shadow-[0_4px_15px_rgba(0,0,0,0.4)]">
          <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Attorney Match</div>
          <div className="text-white font-semibold text-sm">Adv. R. Sharma</div>
          <div className="text-red-400 text-[11px] mt-1 font-bold">98.4% Domain Affinity</div>
          <div className="w-full bg-red-950/80 h-1.5 rounded-full mt-2 overflow-hidden">
            <div className="bg-gradient-to-r from-red-600 to-red-400 h-full w-[98%]" />
          </div>
        </div>

        <div className="bg-red-950/25 border border-red-500/30 rounded-xl p-3 flex flex-col justify-between shadow-[0_4px_15px_rgba(0,0,0,0.4)]">
          <div>
            <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Status</div>
            <div className="text-emerald-400 font-semibold text-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Secure Channel Open
            </div>
          </div>
          <div className="text-[10px] text-gray-400 font-mono mt-2">
            AES-256 Consultation Node
          </div>
        </div>
      </div>

      {/* Bottom Live Waveform */}
      <div className="relative z-20 flex items-center justify-between pt-2 border-t border-red-500/15">
        <span className="text-[10px] text-gray-400 truncate pr-2">REALTIME AUDIO/TEXT SYNCHRONIZATION</span>
        <div className="flex items-center gap-1 shrink-0">
          {[40, 75, 55, 90, 60, 100, 45, 80, 60, 30].map((h, i) => (
            <div
              key={i}
              className="w-1 bg-red-500/85 rounded-full animate-pulse"
              style={{ height: `${h * 0.16}px`, animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ComputerVisionPreview({ reducedMotion }: { reducedMotion: boolean | null }) {
  return (
    <div className="relative w-full h-60 sm:h-64 rounded-2xl overflow-hidden bg-black/90 border border-red-500/30 p-4 font-mono text-xs flex flex-col justify-between select-none shadow-[inset_0_0_30px_rgba(220,38,38,0.12)]">
      {/* Subtle Grid */}
      <div className="absolute inset-0 bg-tech-grid opacity-30 pointer-events-none" />

      {/* Scanner Sweep Line */}
      {!reducedMotion && (
        <motion.div
          animate={{ y: [0, 220, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent shadow-[0_0_12px_#ef4444] pointer-events-none z-10"
        />
      )}

      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between border-b border-red-500/20 pb-2.5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 animate-pulse" />
          <span className="text-red-400 font-bold uppercase tracking-wider text-[11px] truncate">
            CV Neural Landmark Engine
          </span>
        </div>
        <div className="flex gap-1.5 shrink-0">
          <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-500/30 text-red-300 text-[10px]">
            60 FPS
          </span>
          <span className="px-2 py-0.5 rounded bg-red-950/70 border border-red-500/30 text-red-300 text-[10px] hidden sm:inline">
            12ms Latency
          </span>
        </div>
      </div>

      {/* Center Simulated Hand Landmark Skeleton */}
      <div className="relative z-20 flex-grow flex items-center justify-center my-1">
        <svg className="w-32 h-28 text-red-500/80" viewBox="0 0 100 90" fill="none" stroke="currentColor">
          <line x1="50" y1="80" x2="30" y2="50" strokeWidth="1.5" stroke="#ef4444" opacity="0.6" />
          <line x1="50" y1="80" x2="45" y2="40" strokeWidth="1.5" stroke="#ef4444" opacity="0.6" />
          <line x1="50" y1="80" x2="55" y2="35" strokeWidth="1.5" stroke="#ef4444" opacity="0.6" />
          <line x1="50" y1="80" x2="68" y2="42" strokeWidth="1.5" stroke="#ef4444" opacity="0.6" />
          <line x1="50" y1="80" x2="78" y2="58" strokeWidth="1.5" stroke="#ef4444" opacity="0.6" />

          <line x1="30" y1="50" x2="20" y2="30" strokeWidth="1.5" stroke="#f87171" />
          <line x1="45" y1="40" x2="42" y2="15" strokeWidth="1.5" stroke="#f87171" />
          <line x1="55" y1="35" x2="55" y2="10" strokeWidth="1.5" stroke="#f87171" />
          <line x1="68" y1="42" x2="72" y2="20" strokeWidth="1.5" stroke="#f87171" />
          <line x1="78" y1="58" x2="88" y2="45" strokeWidth="1.5" stroke="#f87171" />

          {[
            [50, 80],
            [30, 50],
            [20, 30],
            [45, 40],
            [42, 15],
            [55, 35],
            [55, 10],
            [68, 42],
            [72, 20],
            [78, 58],
            [88, 45],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="2.5" fill="#ef4444" filter="drop-shadow(0 0 4px #ff0000)" />
          ))}
        </svg>

        <div className="absolute right-1 sm:right-2 bottom-2 bg-black/85 border border-red-500/50 rounded-lg px-2.5 py-1.5 text-right shadow-[0_0_15px_rgba(220,38,38,0.2)]">
          <div className="text-[9px] text-gray-400">DETECTED GESTURE</div>
          <div className="text-red-400 font-black text-xs">&quot;THANK YOU&quot;</div>
          <div className="text-[10px] text-emerald-400 font-bold">99.2% Conf.</div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-20 flex items-center justify-between pt-2 border-t border-red-500/20 text-[10px] text-gray-400 gap-2">
        <span className="truncate">MODEL: MOBILENET-V2 + SPATIAL LSTM</span>
        <span className="text-red-400/90 shrink-0">21 3D LANDMARKS</span>
      </div>
    </div>
  )
}

function ProjectCard({
  project,
  index,
  isTouch,
  isDesktop,
  onSelect,
}: {
  project: Project
  index: number
  isTouch: boolean
  isDesktop: boolean
  onSelect: (p: Project) => void
}) {
  const [isHovered, setIsHovered] = useState(false)
  const prefersReduced = useReducedMotion()

  const { cardRef, glareRef, handlers } = useSmooth3DTilt<HTMLDivElement>({
    maxTilt: 8,
    perspective: 1200,
    hoverLift: -7,
    hoverScale: 1.015,
    damping: 10,
  })

  const entranceInitial = prefersReduced
    ? { opacity: 0 }
    : isDesktop
      ? {
          opacity: 0,
          y: 60,
          z: -120,
          rotateY: index === 0 ? -16 : 16,
          rotateX: 10,
        }
      : { opacity: 0, y: 40 }

  return (
    <motion.div
      initial={entranceInitial}
      whileInView={{ opacity: 1, y: 0, z: 0, rotateY: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{
        duration: prefersReduced ? 0.3 : 0.85,
        delay: prefersReduced ? 0 : index * 0.24,
        ease: [0.19, 1, 0.22, 1],
      }}
      style={{ transformStyle: 'preserve-3d' }}
      className="relative h-full"
    >
      <div
        ref={cardRef}
        onMouseMove={handlers.onMouseMove}
        onMouseEnter={() => {
          if (!isTouch) setIsHovered(true)
          handlers.onMouseEnter()
        }}
        onMouseLeave={() => {
          setIsHovered(false)
          handlers.onMouseLeave()
        }}
        style={{
          transformStyle: 'preserve-3d',
        }}
        className="group relative rounded-3xl p-6 sm:p-8 md:p-10 h-full flex flex-col justify-between overflow-hidden will-change-transform"
      >
        {/* 3D Holographic Specular Glare */}
        <div
          ref={glareRef}
          className="absolute inset-0 rounded-3xl pointer-events-none z-20 opacity-0"
          style={{ mixBlendMode: 'screen' }}
        />
        {/* Card Background & Layered Glassmorphism */}
        <div
          className="absolute inset-0 rounded-3xl transition-all duration-500"
          style={{
            background: 'linear-gradient(145deg, rgba(22, 5, 5, 0.86) 0%, rgba(9, 2, 2, 0.96) 100%)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: isHovered ? '1px solid rgba(239, 68, 68, 0.65)' : '1px solid rgba(220, 38, 38, 0.24)',
            boxShadow: isHovered
              ? '0 25px 65px rgba(0, 0, 0, 0.85), 0 0 48px rgba(220, 38, 38, 0.35), inset 0 1px 0 rgba(255,255,255,0.12)'
              : '0 14px 42px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        />

        {/* Top Specular Edge */}
        <div
          className="absolute top-0 left-0 right-0 h-20 rounded-t-3xl pointer-events-none opacity-40"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)',
          }}
        />

        {/* Ambient Red Glow on Hover */}
        <div
          className="absolute -top-24 -right-24 w-60 h-60 rounded-full pointer-events-none transition-opacity duration-500"
          style={{
            background: 'radial-gradient(circle, rgba(239, 68, 68, 0.25) 0%, transparent 70%)',
            opacity: isHovered ? 1 : 0.2,
          }}
        />

        {/* Card Content */}
        <div className="relative z-10 flex flex-col justify-between h-full" style={{ transformStyle: 'preserve-3d' }}>
          <div>
            {/* Header Row */}
            <div className="flex items-center justify-between gap-3 mb-4">
              <span className="text-4xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-800 font-mono opacity-85">
                {project.id}
              </span>
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/45 border border-red-500/35 text-red-400 text-[11px] font-semibold tracking-wider uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                Featured Case Study
              </div>
            </div>

            <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-2 group-hover:text-red-400 transition-colors">
              {project.title}
            </h3>
            <p className="text-red-400/90 text-xs md:text-sm font-semibold tracking-wide uppercase mb-5">
              {project.subtitle}
            </p>

            {/* Layered 3D Frame for Visual Animated Preview */}
            <div
              className="my-6 rounded-2xl p-1.5 bg-gradient-to-br from-red-500/20 via-transparent to-red-900/20 border border-red-500/20 transition-transform duration-300"
              style={{
                transform: isHovered && !isTouch ? 'translateZ(18px) scale(1.015)' : 'translateZ(0px) scale(1)',
              }}
            >
              {project.previewType === 'legal' ? (
                <LegalPreview reducedMotion={prefersReduced} />
              ) : (
                <ComputerVisionPreview reducedMotion={prefersReduced} />
              )}
            </div>

            <p className="text-gray-300 text-sm leading-relaxed mb-6 font-light">
              {project.description}
            </p>
          </div>

          {/* Metrics, Tags & Action */}
          <div className="pt-5 border-t border-red-500/20">
            <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6">
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="bg-black/55 border border-red-500/25 rounded-xl p-3 sm:p-3.5 group-hover:border-red-500/45 transition-colors"
                >
                  <div className="text-[10px] text-gray-400 uppercase tracking-widest">{m.label}</div>
                  <div className="text-base sm:text-lg font-bold text-red-400 font-mono mt-0.5">{m.value}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full text-xs font-medium bg-red-950/40 text-red-300 border border-red-500/30"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Prominent VIEW DETAILS Action */}
            <div className="flex items-center justify-between gap-4 pt-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-gray-400 font-semibold hidden sm:inline">
                Interactive Architecture
              </span>
              <motion.button
                type="button"
                onClick={() => onSelect(project)}
                whileHover={isTouch ? undefined : { scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="ml-auto inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-700 to-red-600 text-white font-bold text-xs uppercase tracking-widest border border-red-400/40 shadow-[0_0_20px_rgba(220,38,38,0.35)] hover:shadow-[0_0_30px_rgba(239,68,68,0.55)] transition-shadow cursor-pointer"
              >
                <span>View Details</span>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function Projects() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const prefersReduced = useReducedMotion()
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isTouch, setIsTouch] = useState(false)
  const [isDesktop, setIsDesktop] = useState(true)

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
    const mq = window.matchMedia('(min-width: 1024px)')
    setIsDesktop(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (!selectedProject) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedProject(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [selectedProject])

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-12 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #050505 0%, #0c0202 50%, #050505 100%)' }}
    >
      <SectionBackdrop variant="right" particleCount={14} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <motion.div
          className="text-center mb-16 md:mb-24"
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
            Engineering Showcase
          </motion.div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
            Featured{' '}
            <span
              className="text-transparent bg-clip-text"
              style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #ef4444 50%, #dc2626 100%)' }}
            >
              Projects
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
            Architected for enterprise scale, algorithmic precision, and transformative human accessibility.
          </p>
        </motion.div>

        {/* Projects Grid */}
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-stretch"
          style={{ perspective: '1400px' }}
        >
          {projects.map((project, index) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={index}
              isTouch={isTouch}
              isDesktop={isDesktop}
              onSelect={setSelectedProject}
            />
          ))}
        </div>
      </div>

      {/* Smooth Project Details Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md"
          >
            <motion.div
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl rounded-3xl p-6 sm:p-8 border border-red-500/40 overflow-hidden max-h-[90vh] overflow-y-auto"
              style={{
                background: 'linear-gradient(145deg, rgba(22, 5, 5, 0.96) 0%, rgba(8, 2, 2, 0.98) 100%)',
                boxShadow: '0 25px 80px rgba(0, 0, 0, 0.9), 0 0 50px rgba(220, 38, 38, 0.25)',
              }}
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <span className="text-xs font-mono uppercase tracking-[0.25em] text-red-400">
                    Case Study // {selectedProject.id}
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-white mt-1">
                    {selectedProject.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-red-400/90 font-semibold uppercase tracking-wide mt-1">
                    {selectedProject.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  aria-label="Close project details"
                  className="p-2 rounded-xl bg-red-950/50 border border-red-500/30 text-gray-300 hover:text-white hover:border-red-400 transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="mb-6">
                {selectedProject.previewType === 'legal' ? (
                  <LegalPreview reducedMotion={prefersReduced} />
                ) : (
                  <ComputerVisionPreview reducedMotion={prefersReduced} />
                )}
              </div>

              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6 font-light">
                {selectedProject.description}
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                {selectedProject.metrics.map((m) => (
                  <div key={m.label} className="bg-black/60 border border-red-500/25 rounded-xl p-4">
                    <div className="text-[10px] text-gray-400 uppercase tracking-widest">{m.label}</div>
                    <div className="text-xl font-bold text-red-400 font-mono mt-1">{m.value}</div>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2">
                {selectedProject.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-red-950/45 text-red-300 border border-red-500/30"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
