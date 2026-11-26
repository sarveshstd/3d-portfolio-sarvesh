import { useRef, useMemo } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export interface PulseState {
  time: number
  x: number
  y: number
  active: boolean
}

interface OrbitalHologramProps {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
  pulseRef: MutableRefObject<PulseState>
}

export default function OrbitalHologram({ mouseRef, scrollRef, pulseRef }: OrbitalHologramProps) {
  const groupRef = useRef<THREE.Group>(null!)
  const ring1Ref = useRef<THREE.Mesh>(null!)
  const ring2Ref = useRef<THREE.Mesh>(null!)
  const ring3Ref = useRef<THREE.Mesh>(null!)
  const shockwaveRef = useRef<THREE.Mesh>(null!)
  const shockMatRef = useRef<THREE.MeshBasicMaterial>(null!)

  const nodePositions = useMemo(() => {
    const pts: [number, number, number][] = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2
      pts.push([Math.cos(a) * 3.15, Math.sin(a) * 3.15, 0])
    }
    return pts
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const scroll = scrollRef.current
    const mx = mouseRef.current.x
    const my = mouseRef.current.y

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        mx * 0.22 - scroll * 0.4,
        4.5,
        delta
      )
      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -my * 0.15 + 0.12,
        4.5,
        delta
      )
      const targetScale = Math.max(0.65, 1 - scroll * 0.25)
      const s = THREE.MathUtils.damp(groupRef.current.scale.x, targetScale, 5, delta)
      groupRef.current.scale.set(s, s, s)
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.18
      ring1Ref.current.rotation.x = Math.sin(t * 0.3) * 0.12
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.14
      ring2Ref.current.rotation.y = Math.cos(t * 0.25) * 0.22
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.09
    }

    // Interactive 3D click shockwave ring
    if (shockwaveRef.current && shockMatRef.current) {
      if (pulseRef.current.active) {
        const elapsed = performance.now() * 0.001 - pulseRef.current.time
        if (elapsed < 1.1) {
          const progress = elapsed / 1.1
          const eased = 1 - Math.pow(1 - progress, 3)
          const scale = 0.3 + eased * 4.4
          shockwaveRef.current.position.set(pulseRef.current.x * 2.2, pulseRef.current.y * 1.8, 0.8)
          shockwaveRef.current.scale.set(scale, scale, 1)
          shockMatRef.current.opacity = (1 - eased) * 0.75
        } else {
          pulseRef.current.active = false
          shockMatRef.current.opacity = 0
        }
      } else {
        shockMatRef.current.opacity = 0
      }
    }
  })

  return (
    <group ref={groupRef} position={[0, 0.05, -0.55]}>
      {/* Primary Segmented Gyro Ring */}
      <mesh ref={ring1Ref}>
        <torusGeometry args={[3.15, 0.012, 12, 96, Math.PI * 1.45]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.42}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Secondary Counter-Rotating Amber/Red Ring */}
      <mesh ref={ring2Ref} rotation={[0.45, 0.2, 0]}>
        <torusGeometry args={[3.45, 0.009, 12, 96, Math.PI * 1.2]} />
        <meshBasicMaterial
          color="#f97316"
          transparent
          opacity={0.28}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle Inner Halo Ring + Orbital Nodes */}
      <group ref={ring3Ref}>
        <mesh>
          <ringGeometry args={[2.72, 2.745, 96]} />
          <meshBasicMaterial
            color="#dc2626"
            transparent
            opacity={0.22}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {nodePositions.map((pos, i) => (
          <mesh key={i} position={pos}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#f87171' : '#fb923c'}
              transparent
              opacity={0.7}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      </group>

      {/* Interactive 3D Click Shockwave */}
      <mesh ref={shockwaveRef}>
        <ringGeometry args={[0.92, 1.0, 64]} />
        <meshBasicMaterial
          ref={shockMatRef}
          color="#ef4444"
          transparent
          opacity={0}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

