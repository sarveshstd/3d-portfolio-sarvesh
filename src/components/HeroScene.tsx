import { Suspense, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'
import ParticleField from './ParticleField'

interface HeroSceneProps {
  mousePosition: { x: number; y: number }
}

function CinematicCore() {
  const outerGroup = useRef<THREE.Group>(null!)
  const innerIcosa = useRef<THREE.Mesh>(null!)
  const ring1 = useRef<THREE.Mesh>(null!)
  const ring2 = useRef<THREE.Mesh>(null!)
  const ring3 = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()

    if (innerIcosa.current) {
      innerIcosa.current.rotation.x = t * 0.15
      innerIcosa.current.rotation.y = t * 0.22
      const scale = 1.35 + Math.sin(t * 1.5) * 0.05
      innerIcosa.current.scale.set(scale, scale, scale)
    }

    if (ring1.current) {
      ring1.current.rotation.x = t * 0.3
      ring1.current.rotation.y = t * 0.1
    }

    if (ring2.current) {
      ring2.current.rotation.y = t * 0.25
      ring2.current.rotation.z = t * 0.18
    }

    if (ring3.current) {
      ring3.current.rotation.x = -t * 0.2
      ring3.current.rotation.z = t * 0.28
    }
  })

  return (
    <group ref={outerGroup} position={[0, 0, 0]}>
      {/* Central Wireframe Icosahedron */}
      <mesh ref={innerIcosa}>
        <icosahedronGeometry args={[1.2, 1]} />
        <meshStandardMaterial
          color="#dc2626"
          emissive="#ef4444"
          emissiveIntensity={0.8}
          wireframe
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* Inner glowing core sphere */}
      <mesh scale={0.65}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial
          color="#ef4444"
          transparent
          opacity={0.25}
          wireframe
        />
      </mesh>

      {/* Orbiting Gyro Ring 1 */}
      <mesh ref={ring1}>
        <torusGeometry args={[2.0, 0.015, 16, 100]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#dc2626"
          emissiveIntensity={0.7}
          transparent
          opacity={0.6}
        />
      </mesh>

      {/* Orbiting Gyro Ring 2 */}
      <mesh ref={ring2}>
        <torusGeometry args={[2.4, 0.012, 16, 100]} />
        <meshStandardMaterial
          color="#f87171"
          emissive="#991b1b"
          emissiveIntensity={0.5}
          transparent
          opacity={0.4}
        />
      </mesh>

      {/* Orbiting Gyro Ring 3 */}
      <mesh ref={ring3}>
        <torusGeometry args={[2.8, 0.01, 16, 100]} />
        <meshStandardMaterial
          color="#dc2626"
          emissive="#ef4444"
          emissiveIntensity={0.6}
          transparent
          opacity={0.35}
        />
      </mesh>
    </group>
  )
}

function FloatingTechArtifacts() {
  const mesh1 = useRef<THREE.Mesh>(null!)
  const mesh2 = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (mesh1.current) {
      mesh1.current.rotation.x = t * 0.12
      mesh1.current.rotation.y = t * 0.18
      mesh1.current.position.y = 2.2 + Math.sin(t * 0.6) * 0.3
      mesh1.current.position.x = 4.2 + Math.cos(t * 0.4) * 0.2
    }
    if (mesh2.current) {
      mesh2.current.rotation.x = -t * 0.15
      mesh2.current.rotation.z = t * 0.12
      mesh2.current.position.y = -2.2 + Math.sin(t * 0.5 + 1) * 0.3
      mesh2.current.position.x = -4.2 + Math.cos(t * 0.35 + 1) * 0.2
    }
  })

  return (
    <>
      <mesh ref={mesh1} scale={0.55}>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#dc2626"
          emissive="#ef4444"
          emissiveIntensity={0.4}
          wireframe
          transparent
          opacity={0.3}
        />
      </mesh>
      <mesh ref={mesh2} scale={0.45}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#991b1b"
          emissive="#dc2626"
          emissiveIntensity={0.35}
          wireframe
          transparent
          opacity={0.25}
        />
      </mesh>
    </>
  )
}

function SceneCameraRigger({ mousePosition }: { mousePosition: { x: number; y: number } }) {
  useFrame((state) => {
    // Subtle smooth parallax shift
    const targetX = mousePosition.x * 0.8
    const targetY = mousePosition.y * 0.5
    state.camera.position.x += (targetX - state.camera.position.x) * 0.04
    state.camera.position.y += (targetY - state.camera.position.y) * 0.04
    state.camera.lookAt(0, 0, 0)
  })

  return null
}

function SceneContent({ mousePosition }: { mousePosition: { x: number; y: number } }) {
  return (
    <>
      <color attach="background" args={['#050505']} />
      <fog attach="fog" args={['#050505', 6, 26]} />

      {/* Dramatic cinematic red lighting */}
      <ambientLight intensity={0.2} color="#2b0505" />
      <pointLight position={[0, 0, 0]} intensity={2.5} color="#ef4444" distance={8} decay={2} />
      <pointLight position={[6, 4, 4]} intensity={1.5} color="#dc2626" distance={20} decay={2} />
      <pointLight position={[-6, -4, 4]} intensity={1.2} color="#991b1b" distance={20} decay={2} />
      <pointLight position={[0, 6, -3]} intensity={0.8} color="#ef4444" distance={15} decay={2} />

      <SceneCameraRigger mousePosition={mousePosition} />

      <Float speed={1.8} rotationIntensity={0.3} floatIntensity={0.4}>
        <CinematicCore />
      </Float>

      <FloatingTechArtifacts />
      <ParticleField mousePosition={mousePosition} />
    </>
  )
}

export default function HeroScene({ mousePosition }: HeroSceneProps) {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 7.5], fov: 55, near: 0.1, far: 50 }}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        dpr={[1, 2]}
      >
        <Suspense fallback={null}>
          <SceneContent mousePosition={mousePosition} />
        </Suspense>
      </Canvas>
    </div>
  )
}
