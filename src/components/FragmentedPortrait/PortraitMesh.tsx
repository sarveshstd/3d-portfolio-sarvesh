import { useRef, useMemo } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { PulseState } from './OrbitalHologram'

function easeOutExpo(t: number): number {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

function easeOutBack(t: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

interface PortraitMeshProps {
  texture: THREE.Texture | null
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
  pulseRef: MutableRefObject<PulseState>
  startIntro?: boolean
}

function createFeatherAlphaTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, 512, 512)

  const grad = ctx.createRadialGradient(256, 256, 135, 256, 256, 252)
  grad.addColorStop(0, '#ffffff')
  grad.addColorStop(0.75, '#ffffff')
  grad.addColorStop(0.92, '#999999')
  grad.addColorStop(1, '#000000')

  ctx.fillStyle = grad
  ctx.beginPath()
  ctx.arc(256, 256, 252, 0, Math.PI * 2)
  ctx.fill()

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.ClampToEdgeWrapping
  return tex
}

export default function PortraitMesh({
  texture,
  mouseRef,
  scrollRef,
  pulseRef,
  startIntro = true,
}: PortraitMeshProps) {
  const meshRef = useRef<THREE.Mesh>(null!)
  const matRef = useRef<THREE.MeshStandardMaterial>(null!)
  const haloRef = useRef<THREE.Mesh>(null!)
  const introRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0
  )
  const blastedRef = useRef(false)

  const width = 4.9
  const height = 5.9

  const alphaMap = useMemo(() => createFeatherAlphaTexture(), [])

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(width, height, 48, 48)
    const pos = geo.attributes.position

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (width / 2)
      const y = pos.getY(i) / (height / 2)
      const r = Math.sqrt(x * x + y * y)
      const depth = Math.max(0, 1 - r) * 0.48
      pos.setZ(i, depth)
    }
    geo.computeVertexNormals()
    return geo
  }, [width, height])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    const t = state.clock.getElapsedTime()
    const mousePos = mouseRef.current
    const scrollProgress = scrollRef.current

    if (startIntro && introRef.current < 1) {
      introRef.current = Math.min(1, introRef.current + delta * 0.72)
    }

    // Trigger synchronized 3D BLAST at impact moment
    if (startIntro && !blastedRef.current && introRef.current >= 0.52) {
      blastedRef.current = true
      pulseRef.current = {
        time: performance.now() * 0.001,
        x: 0,
        y: 0,
        active: true,
      }
    }

    // Phase 1 (0 -> 0.52): Rocket in from deep space; Phase 2 (0.52 -> 1.0): Blast impact & elastic settle
    const flyProgress = Math.min(1, introRef.current / 0.55)
    const impactProgress = Math.max(0, Math.min(1, (introRef.current - 0.52) / 0.48))

    const introZ = THREE.MathUtils.lerp(-11.5, 0, easeOutExpo(flyProgress))
    const introScale =
      introRef.current < 0.55
        ? THREE.MathUtils.lerp(0.28, 1.08, easeOutExpo(flyProgress))
        : THREE.MathUtils.lerp(1.08, 1.0, easeOutBack(impactProgress))

    // Playful spin during fly-in that snaps into place on blast
    const introSpinY = (1 - easeOutExpo(flyProgress)) * -1.4
    const introSpinZ = (1 - easeOutExpo(flyProgress)) * 0.28

    // Blast flash & vibrant portrait illumination
    let pulseKick = 0
    if (pulseRef.current.active) {
      const elapsed = performance.now() * 0.001 - pulseRef.current.time
      if (elapsed < 0.8) {
        pulseKick = Math.sin((elapsed / 0.8) * Math.PI)
      }
    }

    if (matRef.current) {
      const blastFlash = Math.max(0, 1 - Math.abs(introRef.current - 0.54) / 0.16)
      matRef.current.emissiveIntensity = 0.88 + blastFlash * 1.45 + pulseKick * 0.45
      matRef.current.opacity = startIntro ? Math.min(1, 0.15 + easeOutExpo(flyProgress) * 0.85) : 0
    }

    const targetRotY = mousePos.x * 0.22 - scrollProgress * 0.35 - 0.06 + introSpinY
    const targetRotX = -mousePos.y * 0.15 + Math.sin(t * 0.9) * 0.025
    const targetZ = introZ - scrollProgress * 1.5 + pulseKick * 0.22

    meshRef.current.rotation.y = THREE.MathUtils.damp(meshRef.current.rotation.y, targetRotY, 7, delta)
    meshRef.current.rotation.x = THREE.MathUtils.damp(meshRef.current.rotation.x, targetRotX, 6, delta)
    meshRef.current.rotation.z = THREE.MathUtils.damp(meshRef.current.rotation.z, introSpinZ, 7, delta)

    if (introRef.current < 0.58) {
      meshRef.current.position.z = targetZ
    } else {
      meshRef.current.position.z = THREE.MathUtils.damp(meshRef.current.position.z, targetZ, 7, delta)
    }

    const targetScale = Math.max(0.7, 1 - scrollProgress * 0.2) * introScale * (1 + pulseKick * 0.04)
    const currentScale = THREE.MathUtils.damp(meshRef.current.scale.x, targetScale, 8, delta)
    meshRef.current.scale.set(currentScale, currentScale, currentScale)

    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.22
      const haloScale = currentScale * (1 + Math.sin(t * 2.2) * 0.02 + pulseKick * 0.08)
      haloRef.current.scale.set(haloScale, haloScale, 1)
    }
  })

  return (
    <group>
      {/* Subtle 3D Luminous Rim Halo framing the portrait */}
      <mesh ref={haloRef} position={[0, 0.02, -0.35]}>
        <ringGeometry args={[2.18, 2.24, 96]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.35}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={meshRef} position={[0, -0.05, -11.5]} geometry={geometry}>
        <meshStandardMaterial
          ref={matRef}
          map={texture}
          alphaMap={alphaMap}
          roughness={0.24}
          metalness={0.08}
          emissiveMap={texture}
          emissive={new THREE.Color('#5a5a5a')}
          emissiveIntensity={0.88}
          side={THREE.DoubleSide}
          transparent
          opacity={0.98}
        />
      </mesh>
    </group>
  )
}
