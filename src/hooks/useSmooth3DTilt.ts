import { useRef, useEffect, useCallback } from 'react'

interface Smooth3DTiltOptions {
  maxTilt?: number
  perspective?: number
  hoverLift?: number
  hoverScale?: number
  damping?: number
}

/**
 * Frame-rate-independent, zero-rerender 3D tilt + holographic specular glare hook.
 * Mutates DOM transform and glare CSS custom properties inside a rAF loop.
 */
export function useSmooth3DTilt<T extends HTMLElement = HTMLDivElement>({
  maxTilt = 10,
  perspective = 1100,
  hoverLift = -8,
  hoverScale = 1.02,
  damping = 10,
}: Smooth3DTiltOptions = {}) {
  const cardRef = useRef<T>(null)
  const glareRef = useRef<HTMLDivElement>(null)

  const stateRef = useRef({
    targetRx: 0,
    targetRy: 0,
    targetLift: 0,
    targetScale: 1,
    targetGx: 50,
    targetGy: 50,
    targetGlareOpacity: 0,
    rx: 0,
    ry: 0,
    lift: 0,
    scale: 1,
    gx: 50,
    gy: 50,
    glareOpacity: 0,
    active: false,
    rafId: 0,
    lastTime: 0,
    disabled: false,
  })

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stateRef.current.disabled = isTouch || reduced
  }, [])

  const runLoop = useCallback(() => {
    const s = stateRef.current
    const now = performance.now()
    const dt = s.lastTime ? Math.min((now - s.lastTime) / 1000, 0.05) : 0.016
    s.lastTime = now

    const alpha = 1 - Math.exp(-damping * dt)

    s.rx += (s.targetRx - s.rx) * alpha
    s.ry += (s.targetRy - s.ry) * alpha
    s.lift += (s.targetLift - s.lift) * alpha
    s.scale += (s.targetScale - s.scale) * alpha
    s.gx += (s.targetGx - s.gx) * alpha
    s.gy += (s.targetGy - s.gy) * alpha
    s.glareOpacity += (s.targetGlareOpacity - s.glareOpacity) * alpha

    if (cardRef.current) {
      cardRef.current.style.transform = `perspective(${perspective}px) rotateX(${s.rx.toFixed(3)}deg) rotateY(${s.ry.toFixed(3)}deg) translate3d(0, ${s.lift.toFixed(2)}px, 0) scale(${s.scale.toFixed(4)})`
    }

    if (glareRef.current) {
      glareRef.current.style.opacity = s.glareOpacity.toFixed(3)
      glareRef.current.style.background = `radial-gradient(circle 280px at ${s.gx.toFixed(1)}% ${s.gy.toFixed(1)}%, rgba(255, 255, 255, 0.14) 0%, rgba(239, 68, 68, 0.12) 35%, transparent 75%)`
    }

    const settled =
      !s.active &&
      Math.abs(s.rx - s.targetRx) < 0.01 &&
      Math.abs(s.ry - s.targetRy) < 0.01 &&
      Math.abs(s.lift - s.targetLift) < 0.02 &&
      Math.abs(s.scale - s.targetScale) < 0.0005 &&
      Math.abs(s.glareOpacity - s.targetGlareOpacity) < 0.005

    if (!settled) {
      s.rafId = requestAnimationFrame(runLoop)
    } else {
      s.rafId = 0
      s.lastTime = 0
      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translate3d(0, 0px, 0) scale(1)`
      }
      if (glareRef.current) {
        glareRef.current.style.opacity = '0'
      }
    }
  }, [damping, perspective])

  const startLoop = useCallback(() => {
    const s = stateRef.current
    if (!s.rafId && !s.disabled) {
      s.lastTime = performance.now()
      s.rafId = requestAnimationFrame(runLoop)
    }
  }, [runLoop])

  useEffect(() => {
    return () => {
      if (stateRef.current.rafId) {
        cancelAnimationFrame(stateRef.current.rafId)
      }
    }
  }, [])

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      const s = stateRef.current
      if (s.disabled || !cardRef.current) return
      const rect = cardRef.current.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width // 0..1
      const ny = (e.clientY - rect.top) / rect.height // 0..1

      s.targetRx = -(ny - 0.5) * 2 * maxTilt
      s.targetRy = (nx - 0.5) * 2 * maxTilt
      s.targetLift = hoverLift
      s.targetScale = hoverScale
      s.targetGx = nx * 100
      s.targetGy = ny * 100
      s.targetGlareOpacity = 1
      s.active = true
      startLoop()
    },
    [hoverLift, hoverScale, maxTilt, startLoop]
  )

  const onMouseEnter = useCallback(() => {
    const s = stateRef.current
    if (s.disabled) return
    s.active = true
    s.targetLift = hoverLift
    s.targetScale = hoverScale
    s.targetGlareOpacity = 1
    startLoop()
  }, [hoverLift, hoverScale, startLoop])

  const onMouseLeave = useCallback(() => {
    const s = stateRef.current
    s.active = false
    s.targetRx = 0
    s.targetRy = 0
    s.targetLift = 0
    s.targetScale = 1
    s.targetGlareOpacity = 0
    startLoop()
  }, [startLoop])

  return {
    cardRef,
    glareRef,
    handlers: {
      onMouseMove,
      onMouseEnter,
      onMouseLeave,
    },
  }
}

