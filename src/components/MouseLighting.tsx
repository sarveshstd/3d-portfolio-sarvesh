import { useEffect, useState } from 'react'
import { motion, useSpring } from 'framer-motion'

export default function MouseLighting() {
  const [isVisible, setIsVisible] = useState(false)

  const springConfig = { damping: 28, stiffness: 300, mass: 0.5 }
  const mouseX = useSpring(-500, springConfig)
  const mouseY = useSpring(-500, springConfig)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
      if (!isVisible) setIsVisible(true)
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    window.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseleave', handleMouseLeave)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
    }
  }, [mouseX, mouseY, isVisible])

  if (!isVisible) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {/* Primary cinematic red spotlight */}
      <motion.div
        className="absolute rounded-full"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
          width: 500,
          height: 500,
          background: 'radial-gradient(circle, rgba(220, 38, 38, 0.12) 0%, rgba(185, 28, 28, 0.04) 40%, transparent 70%)',
          filter: 'blur(30px)',
        }}
      />
      {/* Concentrated red center accent */}
      <motion.div
        className="absolute rounded-full"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
          width: 140,
          height: 140,
          background: 'radial-gradient(circle, rgba(239, 68, 68, 0.18) 0%, transparent 70%)',
          filter: 'blur(10px)',
        }}
      />
    </div>
  )
}
