import { useEffect, useRef, useState } from 'react'

// Custom red-theme cursor — Feature 6
// pointer-events: none on decorative layers, cursor: none on body
// Disabled on touch devices & respects prefers-reduced-motion

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const rippleContainerRef = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    if (isTouch) return

    setEnabled(true)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    document.body.style.cursor = 'none'

    let mouseX = window.innerWidth / 2
    let mouseY = window.innerHeight / 2
    let dotX = mouseX
    let dotY = mouseY
    let ringX = mouseX
    let ringY = mouseY
    let rafId = 0
    let isClick = false
    let visible = false

    const DOT_LERP = reduced ? 1 : 0.28
    const RING_LERP = reduced ? 1 : 0.13

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const tick = () => {
      dotX = lerp(dotX, mouseX, DOT_LERP)
      dotY = lerp(dotY, mouseY, DOT_LERP)
      ringX = lerp(ringX, mouseX, RING_LERP)
      ringY = lerp(ringY, mouseY, RING_LERP)

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX}px, ${dotY}px, 0) translate(-50%, -50%)`
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`
      }
      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
      if (!visible) {
        visible = true
        if (dotRef.current) dotRef.current.style.opacity = '1'
        if (ringRef.current) ringRef.current.style.opacity = '1'
      }
    }

    const onMouseLeave = () => {
      visible = false
      if (dotRef.current) dotRef.current.style.opacity = '0'
      if (ringRef.current) ringRef.current.style.opacity = '0'
    }

    const onMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const isButton = target.closest('button, [role="button"]')
      const isLink = !isButton && target.closest('a, input, textarea, select, label')

      if (isButton) {
        dotRef.current?.classList.add('cursor-hover')
        ringRef.current?.classList.remove('ring-hover-link')
        ringRef.current?.classList.add('ring-hover-btn')
      } else if (isLink) {
        dotRef.current?.classList.add('cursor-hover')
        ringRef.current?.classList.remove('ring-hover-btn')
        ringRef.current?.classList.add('ring-hover-link')
      }
    }

    const onMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null
      if (!target) return
      const interactive = target.closest('a, button, [role="button"], input, textarea, select, label')
      if (interactive) {
        dotRef.current?.classList.remove('cursor-hover')
        ringRef.current?.classList.remove('ring-hover-btn', 'ring-hover-link')
      }
    }

    const onMouseDown = (e: MouseEvent) => {
      if (!isClick) {
        isClick = true
        dotRef.current?.classList.add('cursor-click')
        setTimeout(() => {
          dotRef.current?.classList.remove('cursor-click')
          isClick = false
        }, 220)
      }

      if (!reduced && rippleContainerRef.current) {
        const ripple = document.createElement('div')
        ripple.style.cssText = `
          position: fixed;
          left: ${e.clientX}px;
          top: ${e.clientY}px;
          width: 8px;
          height: 8px;
          border-radius: 50%;
          border: 1.5px solid rgba(239,68,68,0.9);
          box-shadow: 0 0 10px rgba(239,68,68,0.6);
          transform: translate(-50%, -50%) scale(1);
          pointer-events: none;
          animation: cursor-ripple 0.48s ease-out forwards;
          z-index: 9998;
        `
        rippleContainerRef.current.appendChild(ripple)
        setTimeout(() => ripple.remove(), 500)

        // Playful click spark burst
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 + (Math.random() - 0.5) * 0.4
          const dist = 22 + Math.random() * 18
          const sx = Math.cos(angle) * dist
          const sy = Math.sin(angle) * dist
          const spark = document.createElement('div')
          spark.style.cssText = `
            position: fixed;
            left: ${e.clientX}px;
            top: ${e.clientY}px;
            width: 4px;
            height: 4px;
            border-radius: 50%;
            background: ${i % 2 === 0 ? '#ef4444' : '#fb923c'};
            box-shadow: 0 0 8px rgba(239,68,68,0.9);
            pointer-events: none;
            z-index: 9998;
            transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.42s ease-out;
            transform: translate(-50%, -50%) scale(1);
            opacity: 1;
          `
          rippleContainerRef.current.appendChild(spark)
          requestAnimationFrame(() => {
            spark.style.transform = `translate(calc(-50% + ${sx}px), calc(-50% + ${sy}px)) scale(0.2)`
            spark.style.opacity = '0'
          })
          setTimeout(() => spark.remove(), 450)
        }
      }
    }

    document.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('mouseleave', onMouseLeave, { passive: true })
    document.addEventListener('mouseover', onMouseOver, { passive: true })
    document.addEventListener('mouseout', onMouseOut, { passive: true })
    document.addEventListener('mousedown', onMouseDown, { passive: true })

    return () => {
      cancelAnimationFrame(rafId)
      document.body.style.cursor = ''
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseover', onMouseOver)
      document.removeEventListener('mouseout', onMouseOut)
      document.removeEventListener('mousedown', onMouseDown)
    }
  }, [])

  if (!enabled) return null

  return (
    <>
      <style>{`
        @media (pointer: fine) {
          a, button, [role="button"], input, textarea, select, label {
            cursor: none !important;
          }
        }
        @keyframes cursor-ripple {
          0%   { transform: translate(-50%, -50%) scale(1); opacity: 0.9; }
          100% { transform: translate(-50%, -50%) scale(4.8); opacity: 0; }
        }
        .cursor-hover {
          background: #ffffff !important;
          box-shadow: 0 0 10px #ef4444, 0 0 22px rgba(239,68,68,0.85) !important;
        }
        .ring-hover-btn {
          width: 48px !important;
          height: 48px !important;
          border-color: rgba(248, 113, 113, 0.95) !important;
          box-shadow: 0 0 16px rgba(239,68,68,0.55), inset 0 0 10px rgba(239,68,68,0.18) !important;
        }
        .ring-hover-link {
          width: 22px !important;
          height: 22px !important;
          border-color: rgba(239, 68, 68, 0.95) !important;
          box-shadow: 0 0 12px rgba(239,68,68,0.65) !important;
        }
        .cursor-click {
          background: #ffffff !important;
          box-shadow: 0 0 14px #ffffff, 0 0 24px #ef4444 !important;
        }
      `}</style>

      {/* Ripple container */}
      <div
        ref={rippleContainerRef}
        style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998 }}
      />

      {/* Outer ring — smooth trailing motion */}
      <div
        ref={ringRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 32,
          height: 32,
          opacity: 0,
          borderRadius: '50%',
          border: '1.5px solid rgba(239,68,68,0.65)',
          boxShadow: '0 0 10px rgba(220,38,38,0.35)',
          pointerEvents: 'none',
          zIndex: 9999,
          willChange: 'transform',
          transition: 'width 0.2s ease, height 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s ease',
        }}
      />

      {/* Inner dot — fast follow */}
      <div
        ref={dotRef}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 7,
          height: 7,
          opacity: 0,
          borderRadius: '50%',
          background: '#ef4444',
          boxShadow: '0 0 6px #ef4444, 0 0 14px rgba(239,68,68,0.6)',
          pointerEvents: 'none',
          zIndex: 10000,
          willChange: 'transform',
          transition: 'opacity 0.2s ease, background 0.15s ease',
        }}
      />
    </>
  )
}
