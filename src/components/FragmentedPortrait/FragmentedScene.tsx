import { Suspense, useState, useEffect, useMemo, useRef } from 'react'
import type { MutableRefObject } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import PortraitMesh from './PortraitMesh'
import PortraitShards from './PortraitShards'
import MicroFragments from './MicroFragments'
import PortraitLighting from './PortraitLighting'
import OrbitalHologram, { type PulseState } from './OrbitalHologram'
import VolumetricBeams from './VolumetricBeams'

interface FragmentedSceneProps {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  startIntro?: boolean
}

function createGlowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 128)
  grad.addColorStop(0, 'rgba(220, 38, 38, 0.52)')
  grad.addColorStop(0.45, 'rgba(153, 27, 27, 0.24)')
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(canvas)
}

function SceneContent({
  mouseRef,
  scrollRef,
  pulseRef,
  startIntro = true,
  isMobile = false,
}: {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
  pulseRef: MutableRefObject<PulseState>
  startIntro?: boolean
  isMobile?: boolean
}) {
  const { viewport } = useThree()

  const texture = useTexture('/portrait.webp')
  texture.colorSpace = THREE.SRGBColorSpace

  const glowTexture = useMemo(() => createGlowTexture(), [])

  // Desktop: dominant portrait on the right; Tablet/Mobile: stacked below hero text
  const isWide = viewport.width >= 8.2
  const groupPos: [number, number, number] = isWide
    ? [Math.min(2.45, viewport.width * 0.22), -0.05, 0]
    : [0, -1.65, -0.7]
  const groupScale = isWide ? 1.05 : 0.72

  return (
    <>
      <PortraitLighting mouseRef={mouseRef} scrollRef={scrollRef} />

      {/* Main 3D Fragmented Human Portrait Composition (Right on desktop, lower on mobile) */}
      <group position={groupPos} scale={[groupScale, groupScale, groupScale]}>
        {/* Soft red ambient glow behind the portrait */}
        {glowTexture && (
          <mesh position={[0, 0.1, -1.2]}>
            <planeGeometry args={[7.4, 7.4]} />
            <meshBasicMaterial
              map={glowTexture}
              transparent
              opacity={0.85}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        )}

        {/* 3D Orbital Hologram Rings + Interactive Click Shockwave */}
        <OrbitalHologram mouseRef={mouseRef} scrollRef={scrollRef} pulseRef={pulseRef} />

        {/* 3D Volumetric Laser Beams connecting shattered portrait shards */}
        <VolumetricBeams mouseRef={mouseRef} scrollRef={scrollRef} />

        <PortraitMesh
          texture={texture}
          mouseRef={mouseRef}
          scrollRef={scrollRef}
          pulseRef={pulseRef}
          startIntro={startIntro}
        />
        <PortraitShards
          texture={texture}
          mouseRef={mouseRef}
          scrollRef={scrollRef}
          pulseRef={pulseRef}
        />
      </group>

      {/* Balanced Colored Polygon Shards + GPU-Accelerated Luminous Dust Atmosphere */}
      <MicroFragments mouseRef={mouseRef} scrollRef={scrollRef} pulseRef={pulseRef} isMobile={isMobile} />
    </>
  )
}

export default function FragmentedScene({ mouseRef, startIntro = true }: FragmentedSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef(0)
  const pulseRef = useRef<PulseState>({ time: 0, x: 0, y: 0, active: false })
  const [isVisible, setIsVisible] = useState(true)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768
      : false
  )

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768)
    }
    window.addEventListener('resize', checkMobile, { passive: true })
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY
      const maxScroll = window.innerHeight * 1.2
      scrollRef.current = Math.min(Math.max(scrollY / maxScroll, 0), 1)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Pause WebGL rendering when the hero section is completely scrolled out of view
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.01 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Trigger a 3D shockwave pulse on hero click without blocking UI clicks
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (window.scrollY > window.innerHeight * 0.9) return
      pulseRef.current = {
        time: performance.now() * 0.001,
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
        active: true,
      }
    }
    window.addEventListener('pointerdown', handlePointerDown, { passive: true })
    return () => window.removeEventListener('pointerdown', handlePointerDown)
  }, [])

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none">
      <Canvas
        frameloop={isVisible ? 'always' : 'never'}
        camera={{ position: [0, 0, 6.6], fov: 50, near: 0.1, far: 50 }}
        gl={{
          antialias: !isMobile,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      >
        <Suspense fallback={null}>
          <SceneContent
            mouseRef={mouseRef}
            scrollRef={scrollRef}
            pulseRef={pulseRef}
            startIntro={startIntro}
            isMobile={isMobile}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}
