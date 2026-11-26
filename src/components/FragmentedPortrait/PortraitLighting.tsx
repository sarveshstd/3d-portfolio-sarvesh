import { useRef } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface PortraitLightingProps {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
}

export default function PortraitLighting({ mouseRef, scrollRef }: PortraitLightingProps) {
  const rimLightRef = useRef<THREE.PointLight>(null!)
  const dynamicSpotRef = useRef<THREE.PointLight>(null!)

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const mx = mouseRef.current.x
    const my = mouseRef.current.y
    const scrollProgress = scrollRef.current

    // Frame-rate-independent smooth camera parallax & scroll dolly
    const targetCamX = mx * 0.65
    const targetCamY = my * 0.42
    const targetCamZ = 6.4 + scrollProgress * 1.65

    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, targetCamX, 4.5, delta)
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, targetCamY, 4.5, delta)
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, targetCamZ, 4.5, delta)
    state.camera.lookAt(0, 0.2, 0)

    // Subtle organic breathing on the signature orange rim light
    if (rimLightRef.current) {
      rimLightRef.current.intensity = 4.2 + Math.sin(t * 1.6) * 0.45
    }

    // Cursor-tracking dynamic accent light
    if (dynamicSpotRef.current) {
      dynamicSpotRef.current.position.x = THREE.MathUtils.damp(
        dynamicSpotRef.current.position.x,
        mx * 4.5,
        5,
        delta
      )
      dynamicSpotRef.current.position.y = THREE.MathUtils.damp(
        dynamicSpotRef.current.position.y,
        my * 3.5,
        5,
        delta
      )
    }
  })

  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 8, 26]} />

      {/* Ambient Base Light */}
      <ambientLight intensity={0.55} color="#451818" />

      {/* Front Key Light for Facial Silhouette Clarity */}
      <directionalLight
        position={[0, 1.5, 5]}
        intensity={1.85}
        color="#ffffff"
      />

      {/* Signature Orange Rim Light (Back Right - produces golden/orange edge glow) */}
      <pointLight
        ref={rimLightRef}
        position={[4.0, 2.5, -1.0]}
        intensity={4.2}
        color="#f97316"
        distance={16}
        decay={2}
      />

      {/* Deep Crimson Key Light (Left Side - produces side profile contrast) */}
      <pointLight
        position={[-4.5, -0.5, 1.8]}
        intensity={2.8}
        color="#dc2626"
        distance={16}
        decay={2}
      />

      {/* Cursor-Tracking Interactive Accent Light */}
      <pointLight
        ref={dynamicSpotRef}
        position={[0, 0, 3.8]}
        intensity={1.6}
        color="#ef4444"
        distance={11}
        decay={2}
      />

      {/* Top Hair Highlight Light (Warm Amber) */}
      <pointLight
        position={[0.5, 5.0, 0.5]}
        intensity={2.2}
        color="#fb923c"
        distance={12}
        decay={2}
      />

      {/* Subtle Back Glow (Dark Crimson) */}
      <pointLight
        position={[0, -2.0, -1.8]}
        intensity={1.5}
        color="#991b1b"
        distance={12}
        decay={2}
      />
    </>
  )
}
