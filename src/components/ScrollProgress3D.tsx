import { motion, useScroll, useSpring } from 'framer-motion'

export default function ScrollProgress3D() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none"
      style={{ perspective: '600px' }}
      aria-hidden="true"
    >
      <motion.div
        className="h-full w-full origin-left"
        style={{
          scaleX,
          background: 'linear-gradient(90deg, #7f1d1d 0%, #dc2626 50%, #ef4444 85%, #ffffff 100%)',
          boxShadow: '0 0 12px rgba(239, 68, 68, 0.85), 0 0 24px rgba(220, 38, 38, 0.45)',
          transform: 'translateZ(0)',
        }}
      />
    </div>
  )
}

