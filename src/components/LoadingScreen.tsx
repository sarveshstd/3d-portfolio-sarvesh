import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'

interface LoadingScreenProps {
  isLoading: boolean
  onComplete?: () => void
}

const fullName = 'SARVESHWARAN SANJEEVI'
const CIPHER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*'

function LoadingChar3D({
  char,
  index,
  totalLength,
  progress,
  isCrimson,
}: {
  char: string
  index: number
  totalLength: number
  progress: number
  isCrimson?: boolean
}) {
  const threshold = (index / totalLength) * 76
  const isLocked = progress >= threshold + 7
  const isScrambling = progress >= threshold - 6 && !isLocked

  const displayChar = isLocked
    ? char
    : isScrambling
      ? CIPHER_CHARS[(Math.floor(progress * 2.5) + index * 7) % CIPHER_CHARS.length]
      : char

  return (
    <motion.span
      initial={false}
      animate={
        isLocked
          ? { opacity: 1, rotateX: 0, rotateY: 0, y: 0, scale: 1 }
          : isScrambling
            ? {
                opacity: 0.9,
                rotateX: (index % 2 === 0 ? 1 : -1) * 28,
                rotateY: (index % 3 === 0 ? 1 : -1) * 20,
                y: -3,
                scale: 1.08,
              }
            : { opacity: 0, rotateX: 75, rotateY: -20, y: 14, scale: 0.72 }
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      className="inline-block will-change-transform"
      style={{
        transformStyle: 'preserve-3d',
        transformOrigin: 'center bottom',
        ...(isScrambling
          ? {
              color: '#fbbf24',
              textShadow: '0 0 14px rgba(251, 191, 36, 0.9)',
            }
          : isCrimson
            ? {
                background: 'linear-gradient(135deg, #ffffff 0%, #fca5a5 28%, #ef4444 65%, #dc2626 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }
            : {
                background: 'linear-gradient(180deg, #ffffff 0%, #f4f4f5 50%, #a1a1aa 90%, #ffffff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }),
      }}
    >
      {displayChar}
    </motion.span>
  )
}

// ─── GPU-smooth straight progress bar with persistent ref-driven spark canvas ─
function PremiumProgressLine({
  progress,
  progressRef,
}: {
  progress: number
  progressRef: MutableRefObject<number>
}) {
  const particleCanvasRef = useRef<HTMLCanvasElement>(null)

  // Persistent rAF loop — never restarts on progress updates
  useEffect(() => {
    const canvas = particleCanvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId = 0
    const particles: {
      x: number
      y: number
      vx: number
      vy: number
      life: number
      maxLife: number
      size: number
      color: string
    }[] = []

    const W = canvas.width
    const H = canvas.height
    const TIP_Y = H / 2
    const colors = ['#ef4444', '#f97316', '#fbbf24', '#ffffff', '#dc2626']

    const render = () => {
      ctx.clearRect(0, 0, W, H)
      const pVal = progressRef.current
      const tipX = (pVal / 100) * W

      if (tipX > 2 && pVal < 100 && particles.length < 48) {
        particles.push({
          x: tipX,
          y: TIP_Y,
          vx: (Math.random() - 0.35) * 1.4,
          vy: (Math.random() - 0.5) * 1.6,
          life: 0,
          maxLife: 18 + Math.random() * 18,
          size: 1.2 + Math.random() * 1.8,
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.035
        p.life++
        if (p.life > p.maxLife) {
          particles.splice(i, 1)
          continue
        }
        ctx.globalAlpha = (1 - p.life / p.maxLife) * 0.85
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    return () => cancelAnimationFrame(animId)
  }, [progressRef])

  const scale = Math.max(0, Math.min(1, progress / 100))

  return (
    <div className="relative w-full max-w-xl mx-auto px-4 mt-8 flex flex-col items-center select-none">
      {/* Upper telemetry row */}
      <div className="w-full flex items-center justify-between text-[10px] font-mono tracking-[0.22em] text-red-500/85 mb-2.5 uppercase">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          SYS_BOOT // 01
        </span>
        <span className="text-zinc-400 tracking-[0.18em] hidden sm:inline">QUANTUM_NEURAL_LINK</span>
        <span className="text-red-400 font-bold tabular-nums">{progress}%</span>
      </div>

      {/* Main track container */}
      <div className="relative w-full" style={{ height: 22 }}>
        {/* Layer 1: Deep glow base track */}
        <div
          className="absolute left-0 right-0 rounded-full"
          style={{
            top: '50%',
            transform: 'translateY(-50%)',
            height: 10,
            background: 'linear-gradient(90deg, #0d0101 0%, #1d0404 50%, #0d0101 100%)',
            boxShadow: '0 0 22px rgba(220,38,38,0.18)',
            border: '1px solid rgba(220,38,38,0.28)',
          }}
        />

        {/* Layer 2: GPU scaleX primary fill bar */}
        <div
          className="absolute left-0 right-0 rounded-full origin-left will-change-transform"
          style={{
            top: '50%',
            height: 6,
            transform: `translateY(-50%) scaleX(${scale})`,
            background: 'linear-gradient(90deg, #7f1d1d 0%, #dc2626 42%, #ef4444 75%, #fbbf24 94%, #ffffff 100%)',
            boxShadow: '0 0 16px rgba(239,68,68,0.85), 0 0 32px rgba(239,68,68,0.4)',
          }}
        />

        {/* Layer 3: Bright inner core line */}
        <div
          className="absolute left-0 right-0 rounded-full origin-left will-change-transform"
          style={{
            top: '50%',
            height: 2,
            transform: `translateY(-50%) scaleX(${scale})`,
            background: 'linear-gradient(90deg, transparent 0%, #ffe4e6 65%, #ffffff 100%)',
            opacity: progress > 1 ? 0.85 : 0,
          }}
        />

        {/* Layer 4: Smooth CSS-animated scanning beam */}
        <motion.div
          className="absolute rounded-full pointer-events-none will-change-transform"
          style={{
            top: '50%',
            y: '-50%',
            height: 10,
            width: 96,
            background:
              'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.45) 45%, rgba(255,255,255,0.75) 55%, rgba(251,191,36,0.45) 75%, transparent 100%)',
          }}
          animate={{ x: [-96, 560] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Layer 5: Glowing progress tip dot */}
        {progress > 1 && progress < 100 && (
          <div
            className="absolute rounded-full pointer-events-none will-change-transform"
            style={{
              top: '50%',
              left: `${progress}%`,
              transform: 'translate(-50%, -50%)',
              width: 12,
              height: 12,
              background: '#ffffff',
              boxShadow: '0 0 10px #ffffff, 0 0 22px #ef4444, 0 0 36px rgba(239,68,68,0.7)',
              zIndex: 10,
            }}
          />
        )}

        {/* Layer 6: Persistent spark emission canvas */}
        <canvas
          ref={particleCanvasRef}
          width={560}
          height={40}
          style={{
            position: 'absolute',
            top: '50%',
            left: 0,
            transform: 'translateY(-50%)',
            width: '100%',
            height: 40,
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Bottom segmented telemetry indicator */}
      <div className="w-full flex items-center justify-between text-[8px] font-mono tracking-[0.28em] text-red-500/50 mt-2.5 uppercase">
        <span>[ SCANNING_GEOMETRY ]</span>
        <div className="flex gap-1.5">
          {[...Array(10)].map((_, i) => (
            <span
              key={i}
              className={`w-2 h-1 rounded-xs transition-colors duration-200 ${
                progress >= (i + 1) * 10
                  ? 'bg-gradient-to-r from-red-500 to-amber-400 shadow-[0_0_6px_#ef4444]'
                  : 'bg-red-950/70'
              }`}
            />
          ))}
        </div>
        <span>[ ASSETS_DEPLOYED ]</span>
      </div>
    </div>
  )
}

export default function LoadingScreen({ isLoading, onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const [statusText, setStatusText] = useState('INITIALIZING_NEURAL_KERNEL')

  useEffect(() => {
    let animationFrameId = 0
    let currentProgress = 0
    let targetProgress = 18
    let lastReported = -1

    const img = new Image()
    img.src = '/portrait.webp'
    img.onload = () => {
      targetProgress = Math.max(targetProgress, 65)
    }

    if (document.fonts) {
      document.fonts.ready.then(() => {
        targetProgress = Math.max(targetProgress, 88)
      })
    }

    if (document.readyState === 'complete') {
      targetProgress = Math.max(targetProgress, 95)
    } else {
      window.addEventListener('load', () => {
        targetProgress = 100
      })
    }

    const startTime = performance.now()
    const updateProgress = (now: number) => {
      const elapsed = (now - startTime) / 1000
      if (elapsed > 0.35 && targetProgress < 45) targetProgress = 45
      if (elapsed > 0.75 && targetProgress < 78) targetProgress = 78
      if (elapsed > 1.35) targetProgress = 100

      const step = (targetProgress - currentProgress) * 0.085 + 0.42
      currentProgress = Math.min(currentProgress + step, targetProgress)
      progressRef.current = currentProgress

      const floored = Math.floor(currentProgress)
      // Throttle React state updates only when integer percentage changes
      if (floored !== lastReported) {
        lastReported = floored
        setProgress(floored)

        if (floored < 30) setStatusText('INITIALIZING_NEURAL_KERNEL')
        else if (floored < 65) setStatusText('CALIBRATING_3D_SILHOUETTE_MATRIX')
        else if (floored < 92) setStatusText('ASSEMBLING_FRAGMENTED_GEOMETRY')
        else setStatusText('NEURAL_CORE_ONLINE // SYSTEM_READY')
      }

      if (currentProgress >= 100) {
        setTimeout(() => {
          onComplete?.()
        }, 420)
      } else {
        animationFrameId = requestAnimationFrame(updateProgress)
      }
    }

    animationFrameId = requestAnimationFrame(updateProgress)
    return () => cancelAnimationFrame(animationFrameId)
  }, [onComplete])

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050505] overflow-hidden select-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* 3D Perspective Grid Floor */}
          <div className="absolute inset-0 pointer-events-none" style={{ perspective: '700px' }}>
            <div
              className="absolute inset-x-[-20%] bottom-[-15%] h-[65%] bg-tech-grid opacity-35"
              style={{
                transform: 'rotateX(64deg)',
                transformOrigin: 'center bottom',
                maskImage: 'radial-gradient(ellipse 70% 70% at 50% 60%, black 25%, transparent 100%)',
                WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 60%, black 25%, transparent 100%)',
              }}
            />
          </div>

          {/* Ambient centered crimson radial glow */}
          <div
            className="absolute w-[640px] h-[640px] rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, rgba(220,38,38,0.14) 0%, rgba(153,27,27,0.04) 45%, transparent 70%)',
            }}
          />

          {/* Centered Main Content */}
          <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center">
            {/* Top AI Telemetry Badge */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="mb-6 flex items-center justify-center"
            >
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-red-500/40 bg-black/85 shadow-[0_0_24px_rgba(220,38,38,0.28)]">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.25em] text-red-400 font-semibold font-mono">
                  {statusText}
                </span>
              </div>
            </motion.div>

            {/* 3D Metallic + Cyber-Scramble Assembled Name */}
            <div
              className="relative h-16 sm:h-24 flex items-center justify-center w-full"
              style={{ perspective: 1200 }}
            >
              {progress >= 82 && (
                <motion.div
                  initial={{ x: '-55%', opacity: 0 }}
                  animate={{ x: '55%', opacity: [0, 0.75, 0] }}
                  transition={{ duration: 0.85, ease: 'easeInOut' }}
                  className="absolute inset-y-0 w-44 pointer-events-none z-20"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(255,255,255,0.28), rgba(239,68,68,0.38), transparent)',
                    filter: 'blur(8px)',
                  }}
                />
              )}

              <h1
                className="flex flex-wrap sm:flex-nowrap justify-center items-center gap-x-3 sm:gap-x-5 gap-y-1 text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-wider leading-none"
                style={{
                  fontFamily: "'Orbitron', 'Inter', sans-serif",
                  transformStyle: 'preserve-3d',
                  textShadow: '0 6px 24px rgba(0,0,0,0.85)',
                }}
              >
                <span className="inline-flex flex-nowrap whitespace-nowrap" style={{ transformStyle: 'preserve-3d' }}>
                  {'SARVESHWARAN'.split('').map((char, idx) => (
                    <LoadingChar3D
                      key={idx}
                      char={char}
                      index={idx}
                      totalLength={fullName.length}
                      progress={progress}
                    />
                  ))}
                </span>

                <span className="inline-flex flex-nowrap whitespace-nowrap" style={{ transformStyle: 'preserve-3d' }}>
                  {'SANJEEVI'.split('').map((char, idx) => (
                    <LoadingChar3D
                      key={idx}
                      char={char}
                      index={'SARVESHWARAN '.length + idx}
                      totalLength={fullName.length}
                      progress={progress}
                      isCrimson
                    />
                  ))}
                </span>
              </h1>
            </div>

            {/* Enhanced 0-100% Progress Bar & Readout */}
            <div className="w-full flex flex-col items-center">
              <PremiumProgressLine progress={progress} progressRef={progressRef} />

              {/* Large tabular-nums percentage readout with glowing ring indicator */}
              <div className="mt-6 flex items-center gap-3">
                <div className="relative flex items-baseline gap-1.5 px-5 py-2 rounded-2xl bg-black/70 border border-red-500/25 shadow-[0_0_24px_rgba(220,38,38,0.18)]">
                  <span
                    className="text-3xl sm:text-4xl font-black font-mono text-transparent bg-clip-text tracking-widest tabular-nums"
                    style={{
                      backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #fca5a5 45%, #ef4444 80%, #fbbf24 100%)',
                    }}
                  >
                    {progress < 10 ? `0${progress}` : progress}
                  </span>
                  <span className="text-sm font-mono font-bold text-red-400">%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom copyright telemetry */}
          <p className="absolute bottom-6 text-[10px] uppercase font-mono tracking-[0.3em] text-zinc-500">
            SECURE NEURAL INITIALIZATION // SARVESHWARAN SANJEEVI
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
