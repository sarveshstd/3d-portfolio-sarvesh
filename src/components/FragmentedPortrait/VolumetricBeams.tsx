import { useRef, useMemo } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface VolumetricBeamsProps {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
}

export default function VolumetricBeams({ mouseRef, scrollRef }: VolumetricBeamsProps) {
  const beamsGroupRef = useRef<THREE.Group>(null!)
  const matRefs = useRef<(THREE.LineBasicMaterial | null)[]>([])

  // Subtle 3D Laser Ray lines connecting coordinates across shattered shards
  const laserLines = useMemo(() => {
    const lines = [
      [-2.6, -1.0, 0.3, -0.8, 1.6, 0.8],
      [-2.2, -1.8, 0.2, 1.6, 0.3, 0.7],
      [2.5, -0.8, 0.3, 0.5, 1.8, 0.8],
      [2.0, -1.6, 0.2, -1.2, 0.2, 0.6],
      [-1.6, 2.6, 0.6, 2.0, 2.0, 0.5],
      [-2.8, 0.4, 0.5, 2.2, -1.4, 1.0],
      [-1.8, 1.0, 0.8, 1.0, -2.0, 0.6],
    ]

    return lines.map((pts) => {
      const geom = new THREE.BufferGeometry()
      const vertices = new Float32Array(pts)
      geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
      return geom
    })
  }, [])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const scroll = scrollRef.current

    if (beamsGroupRef.current) {
      beamsGroupRef.current.rotation.y = THREE.MathUtils.damp(
        beamsGroupRef.current.rotation.y,
        mouseRef.current.x * 0.14 - scroll * 0.25,
        4.5,
        delta
      )
      beamsGroupRef.current.rotation.x = THREE.MathUtils.damp(
        beamsGroupRef.current.rotation.x,
        -mouseRef.current.y * 0.08,
        4.5,
        delta
      )
    }

    matRefs.current.forEach((mat, idx) => {
      if (!mat) return
      const fadeOut = Math.max(0, 1 - scroll * 1.4)
      mat.opacity = (0.22 + Math.sin(t * 1.5 + idx * 0.9) * 0.12) * fadeOut
    })
  })

  return (
    <group ref={beamsGroupRef}>
      {laserLines.map((geom, idx) => (
        <lineSegments key={idx} geometry={geom}>
          <lineBasicMaterial
            ref={(el) => {
              matRefs.current[idx] = el
            }}
            color={idx % 2 === 0 ? '#ef4444' : '#f97316'}
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </lineSegments>
      ))}
    </group>
  )
}
