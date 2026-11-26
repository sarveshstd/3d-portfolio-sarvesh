import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useSmooth3DTilt } from '../hooks/useSmooth3DTilt'

interface HeroProps {
  startIntro?: boolean
}

const firstName = 'SARVESHWARAN'
const lastName = 'SANJEEVI'
const totalNameChars = firstName.length + lastName.length
const targetTitle = 'AI & ML DEVELOPER'
const targetDesc =
  'Crafting intelligent architectures and next-generation neural systems that redefine possibilities.'
const descWords = targetDesc.split(' ')
const playfulBadges = ['Deep Learning', 'Computer Vision', 'Neural Systems']

function Character3D({
  char,
  index,
  isLatest,
  waveActive,
  gradient,
  reducedMotion,
}: {
  char: string
  index: number
  isLatest?: boolean
  waveActive?: boolean
  gradient?: boolean
  reducedMotion: boolean | null
}) {
  const dir = index % 2 === 0 ? 1 : -1

  return (
    <motion.span
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, rotateX: -95, rotateY: 36 * dir, rotateZ: 8 * dir, z: -120, y: 18, scale: 0.62 }
      }
      animate={
        waveActive && !reducedMotion
          ? {
              opacity: 1,
              rotateX: [0, -18, 0],
              rotateY: [0, 12 * dir, 0],
              rotateZ: 0,
              z: [0, 22, 0],
              y: [0, -8, 0],
              scale: [1, 1.1, 1],
              transition: {
                duration: 0.48,
                delay: index * 0.025,
                ease: [0.22, 1, 0.36, 1],
              },
            }
          : { opacity: 1, rotateX: 0, rotateY: 0, rotateZ: 0, z: 0, y: 0, scale: 1 }
      }
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: -8,
              rotateY: 18 * dir,
              rotateX: -14,
              scale: 1.18,
              transition: { type: 'spring', stiffness: 440, damping: 14 },
            }
      }
      transition={
        reducedMotion
          ? { duration: 0.12 }
          : {
              type: 'spring',
              stiffness: 310,
              damping: 16,
              mass: 0.78,
            }
      }
      className="inline-block cursor-default relative will-change-transform"
      style={{
        transformStyle: 'preserve-3d',
        transformOrigin: 'center bottom',
        ...(gradient
          ? {
              background:
                'linear-gradient(135deg, #ffffff 0%, #fca5a5 24%, #ef4444 58%, #f59e0b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }
          : {
              color: '#ffffff',
              textShadow: isLatest
                ? '0 0 22px #ffffff, 0 0 36px rgba(239, 68, 68, 0.9)'
                : '0 2px 0 rgba(220, 38, 38, 0.4), 0 6px 14px rgba(0,0,0,0.9), 0 0 22px rgba(220, 38, 38, 0.35)',
            }),
      }}
    >
      {char}
    </motion.span>
  )
}

function RoleChar3D({
  char,
  reducedMotion,
}: {
  char: string
  reducedMotion: boolean | null
}) {
  return (
    <motion.span
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, rotateX: 85, rotateY: -22, z: -60, scale: 0.7 }
      }
      animate={{ opacity: 1, rotateX: 0, rotateY: 0, z: 0, scale: 1 }}
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: -3,
              scale: 1.15,
              color: '#ffffff',
              transition: { type: 'spring', stiffness: 450, damping: 15 },
            }
      }
      transition={
        reducedMotion
          ? { duration: 0.1 }
          : {
              type: 'spring',
              stiffness: 340,
              damping: 18,
            }
      }
      className="inline-block whitespace-pre"
      style={{ transformStyle: 'preserve-3d', transformOrigin: 'center center' }}
    >
      {char}
    </motion.span>
  )
}

function Word3D({
  word,
  reducedMotion,
}: {
  word: string
  reducedMotion: boolean | null
}) {
  return (
    <motion.span
      initial={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, rotateX: -70, z: -45, y: 10, scale: 0.85 }
      }
      animate={{ opacity: 1, rotateX: 0, z: 0, y: 0, scale: 1 }}
      transition={
        reducedMotion
          ? { duration: 0.1 }
          : {
              type: 'spring',
              stiffness: 300,
              damping: 20,
            }
      }
      className="inline-block mr-[0.3em]"
      style={{ transformStyle: 'preserve-3d', transformOrigin: 'center bottom' }}
    >
      {word}
    </motion.span>
  )
}

export default function Hero({ startIntro = true }: HeroProps) {
  const [typedCount, setTypedCount] = useState(0)
  const [typedTitleCount, setTypedTitleCount] = useState(0)
  const [typedWordCount, setTypedWordCount] = useState(0)
  const [areButtonsVisible, setAreButtonsVisible] = useState(false)
  const [isIntroComplete, setIsIntroComplete] = useState(false)
  const prefersReduced = useReducedMotion()

  const hasStartedRef = useRef(false)

  const { cardRef: descCardRef, glareRef: descGlareRef, handlers: descHandlers } =
    useSmooth3DTilt<HTMLDivElement>({
      maxTilt: 6,
      perspective: 1000,
      hoverLift: -4,
      hoverScale: 1.015,
      damping: 10,
    })

  useEffect(() => {
    if (!startIntro || hasStartedRef.current) return
    hasStartedRef.current = true

    if (prefersReduced) {
      setTypedCount(totalNameChars)
      setTypedTitleCount(targetTitle.length)
      setTypedWordCount(descWords.length)
      setAreButtonsVisible(true)
      setIsIntroComplete(true)
      return
    }

    let nameInterval: ReturnType<typeof setInterval>
    let titleInterval: ReturnType<typeof setInterval>
    let descInterval: ReturnType<typeof setInterval>

    // Step 1: Allow portrait rocket-in & blast on the right, then start 3D name typing
    const startTimer = setTimeout(() => {
      let count = 0
      nameInterval = setInterval(() => {
        count++
        setTypedCount(count)
        if (count >= totalNameChars) {
          clearInterval(nameInterval)

          // Step 2: 3D character-by-character AI & ML DEVELOPER
          setTimeout(() => {
            let tCount = 0
            titleInterval = setInterval(() => {
              tCount++
              setTypedTitleCount(tCount)
              if (tCount >= targetTitle.length) {
                clearInterval(titleInterval)

                // Step 3: 3D word-by-word description typing
                setTimeout(() => {
                  let wIdx = 0
                  descInterval = setInterval(() => {
                    wIdx++
                    setTypedWordCount(wIdx)
                    if (wIdx >= descWords.length) {
                      clearInterval(descInterval)

                      // Step 4: Reveal CTA buttons & playful badges
                      setTimeout(() => {
                        setAreButtonsVisible(true)
                        setIsIntroComplete(true)
                      }, 220)
                    }
                  }, 75)
                }, 180)
              }
            }, 34)
          }, 180)
        }
      }, 45)
    }, 300)

    return () => {
      clearTimeout(startTimer)
      clearInterval(nameInterval)
      clearInterval(titleInterval)
      clearInterval(descInterval)
    }
  }, [startIntro, prefersReduced])

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  const firstChars = firstName.slice(0, Math.min(typedCount, firstName.length)).split('')
  const lastChars =
    typedCount > firstName.length
      ? lastName.slice(0, typedCount - firstName.length).split('')
      : []

  const titleChars = useMemo(
    () => targetTitle.slice(0, typedTitleCount).split(''),
    [typedTitleCount]
  )
  const visibleWords = useMemo(
    () => descWords.slice(0, typedWordCount),
    [typedWordCount]
  )

  const isTypingFirst = startIntro && typedCount < firstName.length
  const isTypingLast =
    startIntro && typedCount >= firstName.length && typedCount < totalNameChars
  const isNameComplete = startIntro && typedCount >= totalNameChars

  return (
    <div className="relative w-full h-full flex flex-col justify-between select-none pointer-events-none">
      {/* Main Two-Column Hero Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex-1 flex flex-col lg:flex-row items-start lg:items-center px-4 sm:px-6 lg:px-12 pt-24 sm:pt-28 pb-56 sm:pb-64 lg:py-0">
        {/* LEFT COLUMN: 3D Typed Name, Role, Description & Actions */}
        <div className="w-full lg:w-[55%] flex flex-col items-start text-left pointer-events-auto">
          {/* 3D Character-by-Character Name with Playful Spring & Hover Bounce */}
          <h1
            className="flex flex-col items-start gap-1.5 sm:gap-2.5 text-3xl sm:text-5xl xl:text-6xl font-black tracking-wider leading-[1.08]"
            style={{
              fontFamily: "'Orbitron', 'Inter', sans-serif",
              perspective: '1000px',
              minHeight: '2.3em',
            }}
          >
            {/* SARVESHWARAN */}
            <span
              className="flex flex-nowrap items-center min-h-[1.1em]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {firstChars.map((ch, idx) => (
                <Character3D
                  key={`f-${idx}`}
                  char={ch}
                  index={idx}
                  isLatest={isTypingFirst && idx === firstChars.length - 1}
                  waveActive={isNameComplete}
                  reducedMotion={prefersReduced}
                />
              ))}
              {isTypingFirst && (
                <span className="inline-block w-2.5 sm:w-3 h-7 sm:h-11 ml-1.5 bg-gradient-to-b from-amber-300 via-red-500 to-red-700 shadow-[0_0_16px_#ef4444] animate-pulse rounded-xs" />
              )}
            </span>

            {/* SANJEEVI */}
            <span
              className="flex flex-nowrap items-center min-h-[1.1em]"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {lastChars.map((ch, idx) => (
                <Character3D
                  key={`l-${idx}`}
                  char={ch}
                  index={firstName.length + idx}
                  isLatest={isTypingLast && idx === lastChars.length - 1}
                  waveActive={isNameComplete}
                  gradient
                  reducedMotion={prefersReduced}
                />
              ))}
              {isTypingLast && (
                <span className="inline-block w-2.5 sm:w-3 h-7 sm:h-11 ml-1.5 bg-gradient-to-b from-amber-300 via-red-500 to-red-700 shadow-[0_0_16px_#ef4444] animate-pulse rounded-xs" />
              )}
            </span>
          </h1>

          {/* Cinematic Red Divider Line */}
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: typedTitleCount > 0 ? 1 : 0 }}
            transition={{ duration: 0.55, ease: [0.215, 0.61, 0.355, 1] }}
            className="w-40 sm:w-56 h-[2.5px] bg-gradient-to-r from-red-500 via-red-400 to-transparent mt-5 origin-left"
            style={{ boxShadow: '0 0 15px rgba(239, 68, 68, 0.8)' }}
          />

          {/* Professional Role: 3D Character-by-Character Typing */}
          <div className="mt-4 min-h-[28px] sm:min-h-[34px] flex items-center" style={{ perspective: '800px' }}>
            <p
              className="text-base sm:text-xl md:text-2xl font-black tracking-[0.26em] sm:tracking-[0.32em] uppercase text-red-400 flex flex-wrap items-center"
              style={{
                textShadow: '0 0 24px rgba(239, 68, 68, 0.55)',
                fontFamily: "'Orbitron', sans-serif",
                transformStyle: 'preserve-3d',
              }}
            >
              {titleChars.map((ch, idx) => (
                <RoleChar3D key={`t-${idx}`} char={ch} reducedMotion={prefersReduced} />
              ))}
              {typedTitleCount > 0 && typedTitleCount < targetTitle.length && (
                <span className="inline-block w-2 h-5 ml-1 bg-red-400 animate-pulse align-middle" />
              )}
            </p>
          </div>

          {/* 3D Word-by-Word Typed Description inside a 3D Tilting Glass Terminal */}
          <motion.div
            initial={{ opacity: 0, rotateX: -12 }}
            animate={{ opacity: typedWordCount > 0 ? 1 : 0, rotateX: typedWordCount > 0 ? 0 : -12 }}
            transition={{ duration: 0.35 }}
            className="mt-5 w-full max-w-xl"
            style={{ perspective: '1000px' }}
          >
            <div
              ref={descCardRef}
              {...descHandlers}
              className="relative px-5 py-4 rounded-2xl bg-[#0a0304]/90 border border-red-500/25 shadow-[0_12px_36px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.06)] min-h-[72px] flex items-center overflow-hidden will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <div
                ref={descGlareRef}
                className="absolute inset-0 rounded-2xl pointer-events-none z-10 opacity-0"
                style={{ mixBlendMode: 'screen' }}
              />
              <p
                className="relative z-20 text-sm sm:text-base text-zinc-100 font-light leading-relaxed tracking-wide flex flex-wrap items-center"
                style={{ perspective: '700px', transformStyle: 'preserve-3d' }}
              >
                {visibleWords.map((word, idx) => (
                  <Word3D key={`w-${idx}`} word={word} reducedMotion={prefersReduced} />
                ))}
                {!isIntroComplete && typedWordCount > 0 && typedWordCount < descWords.length && (
                  <span className="inline-block w-1.5 h-4 ml-1 bg-red-400 animate-pulse align-middle" />
                )}
              </p>
            </div>
          </motion.div>

          {/* Playful 3D Pop-in Specialty Chips */}
          <div className="mt-4 flex flex-wrap gap-2" style={{ perspective: '700px' }}>
            {playfulBadges.map((badge, idx) => (
              <motion.span
                key={badge}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotateX: -60, y: 12 }}
                animate={
                  areButtonsVisible
                    ? { opacity: 1, scale: 1, rotateX: 0, y: 0 }
                    : prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.6, rotateX: -60, y: 12 }
                }
                whileHover={
                  prefersReduced
                    ? undefined
                    : {
                        scale: 1.08,
                        y: -3,
                        rotateZ: idx % 2 === 0 ? -2 : 2,
                        boxShadow: '0 0 18px rgba(239, 68, 68, 0.45)',
                      }
                }
                transition={{
                  type: 'spring',
                  stiffness: 360,
                  damping: 18,
                  delay: prefersReduced ? 0 : idx * 0.08,
                }}
                className="px-3 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider bg-red-950/40 border border-red-500/35 text-red-300 cursor-default"
                style={{ transformStyle: 'preserve-3d' }}
              >
                ✦ {badge}
              </motion.span>
            ))}
          </div>

          {/* Action Buttons with Playful Spring & Shimmer */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: areButtonsVisible ? 1 : 0, y: areButtonsVisible ? 0 : 20 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="mt-6 flex flex-wrap items-center gap-4 pointer-events-auto"
          >
            <motion.button
              type="button"
              onClick={() => scrollTo('projects')}
              whileHover={{ scale: 1.05, y: -2, boxShadow: '0 0 34px rgba(239, 68, 68, 0.7)' }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="group relative px-6 sm:px-8 py-3.5 bg-gradient-to-r from-red-600 via-red-700 to-red-800 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-lg overflow-hidden transition-all duration-300 border border-red-500/60 shadow-[0_0_24px_rgba(220,38,38,0.38)] cursor-pointer"
            >
              <span className="relative z-10 flex items-center gap-2">
                Explore Projects
                <svg className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
              <span className="absolute inset-0 bg-gradient-to-r from-red-500 to-red-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => scrollTo('contact')}
              whileHover={{
                scale: 1.05,
                y: -2,
                borderColor: 'rgba(239, 68, 68, 0.85)',
                backgroundColor: 'rgba(220, 38, 38, 0.18)',
                boxShadow: '0 0 24px rgba(220, 38, 38, 0.35)',
              }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              className="px-6 sm:px-8 py-3.5 border border-red-500/50 bg-black/80 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-lg backdrop-blur-md transition-all duration-300 shadow-[0_0_15px_rgba(0,0,0,0.5)] cursor-pointer"
            >
              Initiate Contact
            </motion.button>
          </motion.div>
        </div>

        {/* RIGHT COLUMN SPACER: reserves space for the 3D portrait on desktop */}
        <div className="hidden lg:block lg:w-[45%]" aria-hidden="true" />
      </div>

      {/* Subtle Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: areButtonsVisible ? 1 : 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="relative z-10 pb-6 flex flex-col items-center gap-1 cursor-pointer pointer-events-auto"
        onClick={() => scrollTo('about')}
      >
        <span className="text-[9px] uppercase tracking-[0.3em] text-red-400/85 font-semibold font-mono">
          Scroll
        </span>
        <motion.div
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center"
        >
          <svg className="w-3.5 h-3.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.div>

      {/* Subtle Top/Bottom Vignettes for Section Blending */}
      <div className="absolute inset-0 z-[5] pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-black/75 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#050505] via-[#050505]/55 to-transparent" />
      </div>
    </div>
  )
}
