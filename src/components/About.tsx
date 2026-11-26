import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef, useEffect, useState } from 'react'
import SectionBackdrop from './SectionBackdrop'
import { useSmooth3DTilt } from '../hooks/useSmooth3DTilt'

const descriptionParagraph1 =
  "I'm Sarveshwaran Sanjeevi, an AI & ML Developer driven by an obsession with building high-performance intelligent systems that bridge theoretical machine learning research with mission-critical production environments."

const descriptionParagraph2 =
  'Specializing in deep learning, real-time computer vision, and predictive data engineering, I engineer resilient neural architectures designed to solve complex real-world challenges. From real-time sign language detection to algorithmic consultation platforms, my focus is delivering measurable impact through artificial intelligence.'

const specializations = [
  'Deep Learning & CNNs',
  'Computer Vision & MediaPipe',
  'Natural Language Processing',
  'Predictive Data Engineering',
]

const stats = [
  { label: 'Featured Projects', value: 2, suffix: '+' },
  { label: 'Core Competencies', value: 3, suffix: '' },
  { label: 'Continuous Innovation', value: 100, suffix: '%' },
]

function AnimatedCounter({
  target,
  suffix,
  inView,
}: {
  target: number
  suffix: string
  inView: boolean
}) {
  const [count, setCount] = useState(0)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (!inView) return
    if (prefersReduced) {
      setCount(target)
      return
    }
    let start = 0
    const duration = 1400
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target, prefersReduced])

  return (
    <span>
      {count}
      {suffix}
    </span>
  )
}

export default function About() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const prefersReduced = useReducedMotion()
  const [isTouch, setIsTouch] = useState(false)

  useEffect(() => {
    setIsTouch(window.matchMedia('(pointer: coarse)').matches)
  }, [])

  const { cardRef: coreRef, glareRef: coreGlareRef, handlers: coreHandlers } = useSmooth3DTilt<HTMLDivElement>({
    maxTilt: 16,
    perspective: 1000,
    hoverLift: -6,
    hoverScale: 1.03,
    damping: 9,
  })

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-12 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #050505 0%, #090101 50%, #000000 100%)' }}
    >
      <SectionBackdrop variant="left" particleCount={14} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75 }}
          className="text-center mb-16 md:mb-24"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-red-500/30 bg-red-950/25 text-red-400 text-xs font-semibold uppercase tracking-[0.3em] mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Identity &amp; Vision
          </div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white">
            About{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #ffffff 0%, #ef4444 50%, #dc2626 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Me
            </span>
          </h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={isInView ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ delay: 0.25, duration: 0.8, ease: [0.215, 0.61, 0.355, 1] }}
            className="mx-auto mt-6 w-32 h-[3px] bg-gradient-to-r from-transparent via-red-500 to-transparent origin-center"
            style={{ boxShadow: '0 0 15px rgba(239, 68, 68, 0.8)' }}
          />
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Column: 3D Orbital Identity Core (5 Cols) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.88 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="lg:col-span-5 flex justify-center py-6"
          >
            <div
              className="relative w-64 h-64 sm:w-80 sm:h-80 md:w-[340px] md:h-[340px] flex items-center justify-center"
              style={{
                perspective: '1000px',
              }}
            >
              {/* Parallax 3D Stage (zero-rerender damped rAF tilt + specular glare) */}
              <div
                ref={coreRef}
                {...coreHandlers}
                className="relative w-full h-full flex items-center justify-center will-change-transform rounded-full"
                style={{
                  transformStyle: 'preserve-3d',
                }}
              >
                <div
                  ref={coreGlareRef}
                  className="absolute inset-0 rounded-full pointer-events-none z-20 opacity-0"
                  style={{ mixBlendMode: 'screen' }}
                />
                {/* Outer Pulsing Aura */}
                <motion.div
                  animate={prefersReduced ? undefined : { scale: [1, 1.1, 1], opacity: [0.3, 0.55, 0.3] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-2 rounded-full bg-red-600/15 blur-2xl pointer-events-none"
                  style={{ transform: 'translateZ(-40px)' }}
                />

                {/* 3D Orbital Ring 1 (Outer Tilted Dashed Gyro) */}
                <div
                  className="absolute inset-0 pointer-events-none flex items-center justify-center"
                  style={{
                    transform: 'rotateX(68deg) rotateY(16deg) translateZ(10px)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { rotateZ: 360 }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                    className="w-full h-full rounded-full border border-dashed border-red-500/45 relative shadow-[0_0_20px_rgba(220,38,38,0.18)]"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-red-400 shadow-[0_0_12px_#ef4444,0_0_24px_#ef4444] absolute -top-1.5 left-1/2 -translate-x-1/2" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_10px_#ffffff] absolute -bottom-1 left-1/2 -translate-x-1/2" />
                  </motion.div>
                </div>

                {/* 3D Orbital Ring 2 (Counter-Tilted Crimson Track) */}
                <div
                  className="absolute inset-3 pointer-events-none flex items-center justify-center"
                  style={{
                    transform: 'rotateX(70deg) rotateY(-24deg) translateZ(24px)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { rotateZ: -360 }}
                    transition={{ duration: 13, repeat: Infinity, ease: 'linear' }}
                    className="w-full h-full rounded-full border border-red-500/35 relative"
                  >
                    <span className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_14px_#ff0000] absolute top-1/2 -right-1.5 -translate-y-1/2" />
                    <span className="w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_10px_#f97316] absolute top-1/2 -left-1 -translate-y-1/2" />
                  </motion.div>
                </div>

                {/* 3D Orbital Ring 3 (Inner High-Speed Accent Ring) */}
                <div
                  className="absolute inset-7 pointer-events-none flex items-center justify-center"
                  style={{
                    transform: 'rotateX(52deg) rotateY(8deg) translateZ(-12px)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { rotateZ: 360 }}
                    transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
                    className="w-full h-full rounded-full border border-red-400/25 relative"
                  >
                    <span className="w-2 h-2 rounded-full bg-red-400 shadow-[0_0_10px_#ef4444] absolute -top-1 left-1/2 -translate-x-1/2" />
                  </motion.div>
                </div>

                {/* Metallic Red 3D Core Avatar Capsule */}
                <div
                  className="relative w-44 h-44 sm:w-56 sm:h-56 rounded-full p-[3px] flex items-center justify-center"
                  style={{
                    transform: 'translateZ(30px)',
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.45) 0%, rgba(239,68,68,0.85) 28%, rgba(45,5,5,0.95) 55%, rgba(220,38,38,0.85) 85%, rgba(255,255,255,0.3) 100%)',
                    boxShadow:
                      '0 18px 50px rgba(0,0,0,0.85), 0 0 45px rgba(220,38,38,0.32), inset 0 1px 2px rgba(255,255,255,0.3)',
                  }}
                >
                  <div className="w-full h-full rounded-full bg-gradient-to-b from-[#200505] via-[#0d0202] to-black flex flex-col items-center justify-center overflow-hidden relative">
                    {/* Specular metallic reflection arc */}
                    <div
                      className="absolute -top-1/3 left-1/2 -translate-x-1/2 w-[130%] h-[75%] rounded-full pointer-events-none opacity-30"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(255,255,255,0.35) 0%, transparent 70%)',
                      }}
                    />

                    {/* Subtle Matrix Grid */}
                    <div className="absolute inset-0 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />

                    {/* 3D Metallic SS Monogram */}
                    <span
                      className="text-5xl sm:text-6xl font-black tracking-tighter select-none relative z-10"
                      style={{
                        background:
                          'linear-gradient(155deg, #ffffff 0%, #fca5a5 28%, #ef4444 58%, #7f1d1d 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        filter:
                          'drop-shadow(0 3px 6px rgba(0,0,0,0.9)) drop-shadow(0 0 22px rgba(239, 68, 68, 0.55))',
                        fontFamily: "'Orbitron', sans-serif",
                      }}
                    >
                      SS
                    </span>
                    <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-red-400/90 font-mono mt-1.5 relative z-10 font-bold">
                      DEV_ID // SARVESH
                    </span>
                  </div>
                </div>

                {/* Floating Data Badges (Safe bounds on mobile) */}
                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transform: 'translateZ(48px)' }}
                  className="absolute -top-2 right-0 sm:right-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-black/90 border border-red-500/40 text-[9px] sm:text-[10px] text-red-300 font-mono shadow-[0_0_15px_rgba(220,38,38,0.28)] backdrop-blur-md whitespace-nowrap"
                >
                  STATUS: READY_FOR_INNOVATION
                </motion.div>

                <motion.div
                  animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
                  transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ transform: 'translateZ(48px)' }}
                  className="absolute -bottom-2 left-0 sm:left-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-black/90 border border-red-500/40 text-[9px] sm:text-[10px] text-red-300 font-mono shadow-[0_0_15px_rgba(220,38,38,0.28)] backdrop-blur-md whitespace-nowrap"
                >
                  LOC: INDIA // GLOBAL_CONNECT
                </motion.div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Layered Glassmorphism Bio Panel (7 Cols) */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.75, delay: 0.25 }}
            className="lg:col-span-7"
          >
            <div
              className="relative p-6 sm:p-8 md:p-10 rounded-3xl overflow-hidden"
              style={{
                background: 'linear-gradient(145deg, rgba(24, 5, 5, 0.78) 0%, rgba(10, 2, 2, 0.92) 100%)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(220, 38, 38, 0.28)',
                boxShadow:
                  '0 20px 50px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
              }}
            >
              {/* Top Glass Specular Reflection */}
              <div
                className="absolute top-0 left-0 right-0 h-24 pointer-events-none opacity-40"
                style={{
                  background: 'linear-gradient(180deg, rgba(255,255,255,0.06) 0%, transparent 100%)',
                }}
              />

              {/* Corner Sci-Fi Accents */}
              <div className="absolute top-0 left-0 w-14 h-[2px] bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute top-0 left-0 w-[2px] h-14 bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute bottom-0 right-0 w-14 h-[2px] bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute bottom-0 right-0 w-[2px] h-14 bg-red-500 shadow-[0_0_8px_#ef4444]" />

              <div className="relative z-10">
                <motion.h3
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.35 }}
                  className="text-xl sm:text-2xl font-bold text-white mb-5 flex items-center gap-3"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0 shadow-[0_0_10px_#ef4444]" />
                  <span>Pioneering Intelligent Architectures</span>
                </motion.h3>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.45 }}
                  className="text-gray-200 leading-relaxed text-base md:text-[17px] font-light mb-5"
                >
                  {descriptionParagraph1}
                </motion.p>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.55 }}
                  className="text-gray-400 leading-relaxed text-sm md:text-base font-light"
                >
                  {descriptionParagraph2}
                </motion.p>

                {/* Specialization Badges with Individual 3D Staggered Entrance */}
                <div
                  className="mt-8 pt-6 border-t border-red-500/20"
                  style={{ perspective: '900px' }}
                >
                  <div className="text-xs uppercase tracking-[0.25em] text-red-400 font-semibold mb-4">
                    Core Architectural Focus
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {specializations.map((item, i) => (
                      <motion.div
                        key={item}
                        initial={{ opacity: 0, y: 14, rotateX: -30 }}
                        animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
                        transition={{
                          duration: 0.55,
                          delay: 0.6 + i * 0.09,
                          ease: [0.215, 0.61, 0.355, 1],
                        }}
                        whileHover={
                          isTouch
                            ? undefined
                            : {
                                y: -2,
                                scale: 1.015,
                                borderColor: 'rgba(239, 68, 68, 0.6)',
                                boxShadow: '0 6px 20px rgba(220, 38, 38, 0.2)',
                              }
                        }
                        className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-red-950/30 border border-red-500/20 text-xs sm:text-[13px] text-gray-200 transition-colors"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 shadow-[0_0_8px_#ef4444]" />
                        <span>{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Floating 3D Glass Stats Row */}
        <div
          className="mt-16 md:mt-20 grid grid-cols-1 sm:grid-cols-3 gap-5 md:gap-6"
          style={{ perspective: '1000px' }}
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30, rotateX: -15 }}
              animate={isInView ? { opacity: 1, y: 0, rotateX: 0 } : {}}
              transition={{ duration: 0.65, delay: 0.55 + i * 0.14, ease: [0.215, 0.61, 0.355, 1] }}
              whileHover={isTouch ? undefined : { y: -6, transition: { duration: 0.25 } }}
              className="group relative p-7 md:p-8 rounded-2xl backdrop-blur-xl border border-red-500/25 text-center hover:border-red-500/60 transition-colors duration-300 overflow-hidden"
              style={{
                background: 'linear-gradient(145deg, rgba(18, 4, 4, 0.8) 0%, rgba(6, 2, 2, 0.92) 100%)',
                boxShadow:
                  '0 15px 35px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-red-600/12 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

              <div className="relative z-10">
                <div
                  className="text-4xl md:text-5xl font-black mb-2 font-mono"
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #ef4444 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 0 16px rgba(239, 68, 68, 0.35))',
                  }}
                >
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} inView={isInView} />
                </div>
                <p className="text-xs uppercase tracking-[0.22em] text-gray-400 font-semibold">
                  {stat.label}
                </p>
              </div>

              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
