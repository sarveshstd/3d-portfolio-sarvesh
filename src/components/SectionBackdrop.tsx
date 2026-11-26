import { motion, useReducedMotion, useScroll, useTransform, useSpring } from 'framer-motion'
import { useMemo, useRef, useState, useEffect } from 'react'

interface SectionBackdropProps {
  variant?: 'left' | 'right' | 'center'
  particleCount?: number
}

// Deterministic seeded generator so particles never jump across renders
function makeParticles(count: number, seedBase: number) {
  let s = seedBase
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: `${(rand() * 94 + 3).toFixed(2)}%`,
    top: `${(rand() * 90 + 5).toFixed(2)}%`,
    size: 1.5 + rand() * 2,
    duration: 7 + rand() * 8,
    delay: rand() * 4,
    driftX: (rand() - 0.5) * 28,
    driftY: -(18 + rand() * 32),
    opacity: 0.25 + rand() * 0.45,
  }))
}

export default function SectionBackdrop({
  variant = 'center',
  particleCount = 14,
}: SectionBackdropProps) {
  const prefersReduced = useReducedMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.01, rootMargin: '100px 0px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  })

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.001,
  })

  const gridY = useTransform(smoothProgress, [0, 1], [-36, 36])
  const gridRotateX = useTransform(smoothProgress, [0, 1], [62, 50])
  const orbY = useTransform(smoothProgress, [0, 1], [45, -45])

  const particles = useMemo(
    () => makeParticles(particleCount, variant === 'left' ? 101 : variant === 'right' ? 202 : 303),
    [particleCount, variant]
  )

  const shouldAnimate = !prefersReduced && isVisible

  return (
    <div ref={containerRef} className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Subtle technical grid with 3D scroll-driven perspective depth */}
      <div className="absolute inset-0" style={{ perspective: '900px' }}>
        <motion.div
          className="absolute -inset-12 bg-tech-grid opacity-55 will-change-transform"
          style={{
            y: prefersReduced ? 0 : gridY,
            rotateX: prefersReduced ? 0 : gridRotateX,
            transformOrigin: 'center center',
            maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black 35%, transparent 100%)',
            WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, black 35%, transparent 100%)',
          }}
        />
      </div>

      {/* Soft crimson atmospheric radial light (pure radial-gradient, zero expensive blur filter) */}
      <motion.div
        animate={
          shouldAnimate
            ? {
                scale: [1, 1.08, 1],
                opacity: [0.65, 0.95, 0.65],
              }
            : undefined
        }
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute rounded-full will-change-transform"
        style={{
          y: prefersReduced ? 0 : orbY,
          width: 'min(780px, 108vw)',
          height: 'min(780px, 108vw)',
          top: variant === 'left' ? '15%' : variant === 'right' ? '10%' : '50%',
          left: variant === 'left' ? '-16%' : variant === 'right' ? 'auto' : '50%',
          right: variant === 'right' ? '-16%' : 'auto',
          transform: variant === 'center' ? 'translate(-50%, -50%)' : undefined,
          background:
            'radial-gradient(circle, rgba(220, 38, 38, 0.13) 0%, rgba(153, 27, 27, 0.065) 34%, rgba(127, 29, 29, 0.02) 56%, transparent 74%)',
        }}
      />

      {/* Fine ambient micro-particles (paused when off-screen) */}
      {!prefersReduced &&
        particles.map((p) => (
          <motion.span
            key={p.id}
            className="absolute rounded-full bg-red-500"
            style={{
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              boxShadow: '0 0 8px rgba(239, 68, 68, 0.7)',
            }}
            animate={
              shouldAnimate
                ? {
                    x: [0, p.driftX, 0],
                    y: [0, p.driftY, 0],
                    opacity: [p.opacity * 0.4, p.opacity, p.opacity * 0.4],
                  }
                : undefined
            }
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
    </div>
  )
}
