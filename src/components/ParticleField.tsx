import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleFieldProps {
  mousePosition: { x: number; y: number }
}

const PARTICLE_COUNT = 2200
const SPREAD = 36

export default function ParticleField({ mousePosition }: ParticleFieldProps) {
  const pointsRef = useRef<THREE.Points>(null!)

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const col = new Float32Array(PARTICLE_COUNT * 3)

    const palette = [
      new THREE.Color('#ef4444'), // bright red
      new THREE.Color('#dc2626'), // classic red
      new THREE.Color('#b91c1c'), // deep crimson
      new THREE.Color('#991b1b'), // dark red
      new THREE.Color('#f87171'), // soft red highlight
    ]

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      // Distributed with denser concentration towards center
      const radius = Math.pow(Math.random(), 0.7) * (SPREAD / 2)
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i3] = radius * Math.sin(phi) * Math.cos(theta)
      pos[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
      pos[i3 + 2] = radius * Math.cos(phi)

      const color = palette[Math.floor(Math.random() * palette.length)]
      col[i3] = color.r
      col[i3 + 1] = color.g
      col[i3 + 2] = color.b
    }

    return [pos, col]
  }, [])

  const initialPositions = useMemo(() => new Float32Array(positions), [positions])

  useFrame((state) => {
    if (!pointsRef.current) return

    const time = state.clock.getElapsedTime()
    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array

    // Smooth organic pulse & drift
    for (let i = 0; i < PARTICLE_COUNT; i += 2) {
      const i3 = i * 3
      const ix = initialPositions[i3]
      const iy = initialPositions[i3 + 1]
      const iz = initialPositions[i3 + 2]

      const wave = Math.sin(time * 0.4 + ix * 0.1) * 0.4
      posArray[i3 + 1] = iy + wave
      posArray[i3] = ix + Math.cos(time * 0.3 + iz * 0.1) * 0.3
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true

    // Smooth rotation influenced by mouse
    const targetRotY = time * 0.04 + mousePosition.x * 0.4
    const targetRotX = mousePosition.y * 0.3 + Math.sin(time * 0.05) * 0.1

    pointsRef.current.rotation.y += (targetRotY - pointsRef.current.rotation.y) * 0.05
    pointsRef.current.rotation.x += (targetRotX - pointsRef.current.rotation.x) * 0.05
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-color"
          args={[colors, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.065}
        vertexColors
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}
