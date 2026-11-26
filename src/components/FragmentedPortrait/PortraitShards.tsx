import { useRef, useMemo } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { PulseState } from './OrbitalHologram'

interface ShardData {
  id: number
  restPos: [number, number, number]
  explodeVec: [number, number, number]
  baseRot: [number, number, number]
  rotSpeed: [number, number, number]
  speed: number
  phase: number
  floatRadius: number
  scale: [number, number, number]
  type: 'texture' | 'crystal'
  uvCenter: [number, number]
  uvSize: [number, number]
  edgeColor: string
}

interface PortraitShardsProps {
  texture: THREE.Texture | null
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
  pulseRef: MutableRefObject<PulseState>
}

// Generate realistic 3D faceted shard geometry with refined proportions
function createShardGeometry(uvCenter: [number, number], uvSize: [number, number], thickness = 0.05) {
  const geom = new THREE.BufferGeometry()

  const w = uvSize[0] * 2.2
  const h = uvSize[1] * 2.6
  const t = thickness

  const rx1 = (Math.random() - 0.5) * 0.15
  const ry1 = (Math.random() - 0.5) * 0.15
  const rx2 = (Math.random() - 0.5) * 0.15
  const ry2 = (Math.random() - 0.5) * 0.15

  const p0 = [0 + rx1, h * 0.5, t / 2]
  const p1 = [-w * 0.5, -h * 0.35 + ry1, t / 2]
  const p2 = [w * 0.5 + rx2, -h * 0.35 + ry2, t / 2]

  const p0b = [0 + rx1, h * 0.5, -t / 2]
  const p1b = [-w * 0.5, -h * 0.35 + ry1, -t / 2]
  const p2b = [w * 0.5 + rx2, -h * 0.35 + ry2, -t / 2]

  const vertices = new Float32Array([
    // Front face
    ...p0, ...p1, ...p2,
    // Back face
    ...p0b, ...p2b, ...p1b,
    // Side 1
    ...p0, ...p0b, ...p1b,
    ...p0, ...p1b, ...p1,
    // Side 2
    ...p1, ...p1b, ...p2b,
    ...p1, ...p2b, ...p2,
    // Side 3
    ...p2, ...p2b, ...p0b,
    ...p2, ...p0b, ...p0,
  ])

  const u = uvCenter[0]
  const v = uvCenter[1]
  const uw = uvSize[0] * 0.7
  const vh = uvSize[1] * 0.7

  const uvs = new Float32Array([
    // Front
    u, v + vh,
    u - uw, v - vh,
    u + uw, v - vh,
    // Back
    u, v + vh,
    u + uw, v - vh,
    u - uw, v - vh,
    // Sides
    u, v, u, v, u, v,
    u, v, u, v, u, v,
    u, v, u, v, u, v,
    u, v, u, v, u, v,
  ])

  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
  geom.computeVertexNormals()

  return geom
}

export default function PortraitShards({ texture, mouseRef, scrollRef, pulseRef }: PortraitShardsProps) {
  const groupRef = useRef<THREE.Group>(null!)

  // Generate 42 refined proportional 3D crystal shards evenly balanced
  const shardsData: ShardData[] = useMemo(() => {
    const list: ShardData[] = []
    let seed = 5678
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280
      return seed / 233280
    }

    // 1. Left shoulder & arm shards (balanced)
    for (let i = 0; i < 14; i++) {
      const u = 0.2 + rand() * 0.25
      const v = 0.25 + rand() * 0.4
      const px = -2.1 + rand() * 1.1
      const py = -1.6 + rand() * 1.8
      const pz = -0.1 + rand() * 0.6
      list.push({
        id: list.length,
        restPos: [px, py, pz],
        explodeVec: [px * 1.5 - 0.5, py * 1.2, pz + 1.2 + rand() * 1.2],
        baseRot: [rand() * 0.4, rand() * 0.4, rand() * 0.6],
        rotSpeed: [(rand() - 0.5) * 0.4, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.4],
        speed: 0.7 + rand() * 0.7,
        phase: rand() * Math.PI * 2,
        floatRadius: 0.12 + rand() * 0.14,
        scale: [0.45 + rand() * 0.35, 0.45 + rand() * 0.35, 0.45 + rand() * 0.35],
        type: rand() > 0.35 ? 'texture' : 'crystal',
        uvCenter: [u, v],
        uvSize: [0.06 + rand() * 0.05, 0.06 + rand() * 0.05],
        edgeColor: rand() > 0.4 ? '#ef4444' : '#f97316',
      })
    }

    // 2. Right shoulder & arm shards (balanced with left)
    for (let i = 0; i < 14; i++) {
      const u = 0.55 + rand() * 0.25
      const v = 0.25 + rand() * 0.4
      const px = 1.0 + rand() * 1.1
      const py = -1.6 + rand() * 1.8
      const pz = -0.1 + rand() * 0.6
      list.push({
        id: list.length,
        restPos: [px, py, pz],
        explodeVec: [px * 1.5 + 0.5, py * 1.2, pz + 1.2 + rand() * 1.2],
        baseRot: [rand() * 0.4, -rand() * 0.4, -rand() * 0.6],
        rotSpeed: [(rand() - 0.5) * 0.4, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.4],
        speed: 0.7 + rand() * 0.7,
        phase: rand() * Math.PI * 2,
        floatRadius: 0.12 + rand() * 0.14,
        scale: [0.45 + rand() * 0.35, 0.45 + rand() * 0.35, 0.45 + rand() * 0.35],
        type: rand() > 0.35 ? 'texture' : 'crystal',
        uvCenter: [u, v],
        uvSize: [0.06 + rand() * 0.05, 0.06 + rand() * 0.05],
        edgeColor: rand() > 0.4 ? '#ef4444' : '#f97316',
      })
    }

    // 3. Torso & lower contour perimeter (pushed back/out from text)
    for (let i = 0; i < 8; i++) {
      const u = 0.35 + rand() * 0.3
      const v = 0.15 + rand() * 0.25
      const px = (rand() > 0.5 ? 1 : -1) * (1.2 + rand() * 0.6)
      const py = -1.8 + rand() * 1.0
      const pz = 0.1 + rand() * 0.5
      list.push({
        id: list.length,
        restPos: [px, py, pz],
        explodeVec: [px * 1.4, py * 1.3 - 0.4, pz + 1.3 + rand() * 1.2],
        baseRot: [rand() * 0.3, rand() * 0.3, rand() * 0.3],
        rotSpeed: [(rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4, (rand() - 0.5) * 0.3],
        speed: 0.8 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
        floatRadius: 0.1 + rand() * 0.12,
        scale: [0.4 + rand() * 0.3, 0.4 + rand() * 0.3, 0.4 + rand() * 0.3],
        type: 'texture',
        uvCenter: [u, v],
        uvSize: [0.05 + rand() * 0.05, 0.05 + rand() * 0.05],
        edgeColor: '#ef4444',
      })
    }

    // 4. Upper crown & halo facets (framing the head)
    for (let i = 0; i < 12; i++) {
      const angle = rand() * Math.PI * 2
      const dist = 1.8 + rand() * 1.0
      const px = Math.cos(angle) * dist * 1.05
      const py = 1.3 + Math.sin(angle) * dist * 0.7
      const pz = rand() * 0.8
      list.push({
        id: list.length,
        restPos: [px, py, pz],
        explodeVec: [px * 1.6, py * 1.4, pz + 1.5 + rand() * 1.2],
        baseRot: [rand() * 0.8, rand() * 0.8, rand() * 0.8],
        rotSpeed: [(rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5, (rand() - 0.5) * 0.5],
        speed: 0.6 + rand() * 0.8,
        phase: rand() * Math.PI * 2,
        floatRadius: 0.14 + rand() * 0.16,
        scale: [0.38 + rand() * 0.35, 0.38 + rand() * 0.35, 0.38 + rand() * 0.35],
        type: rand() > 0.45 ? 'crystal' : 'texture',
        uvCenter: [0.5 + (px / 6), 0.7 + (py / 7)],
        uvSize: [0.05 + rand() * 0.05, 0.05 + rand() * 0.05],
        edgeColor: rand() > 0.5 ? '#f97316' : '#ef4444',
      })
    }

    return list
  }, [])

  const shardGeometries = useMemo(() => {
    return shardsData.map((s) => createShardGeometry(s.uvCenter, s.uvSize, 0.04))
  }, [shardsData])

  const edgeGeometries = useMemo(() => {
    return shardGeometries.map((geom) => new THREE.EdgesGeometry(geom))
  }, [shardGeometries])

  const meshRefs = useRef<(THREE.Group | null)[]>([])

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const exp = Math.min(Math.max(scrollRef.current * 1.5, 0), 1)

    const mx = mouseRef.current.x
    const my = mouseRef.current.y

    let pulseStrength = 0
    if (pulseRef.current.active) {
      const elapsed = performance.now() * 0.001 - pulseRef.current.time
      if (elapsed < 1.15) {
        // Sharp explosive outward burst followed by smooth spring settle
        const p = elapsed / 1.15
        pulseStrength = Math.sin(p * Math.PI) * Math.pow(1 - p, 0.6) * 2.1
      }
    }

    shardsData.forEach((s, idx) => {
      const el = meshRefs.current[idx]
      if (!el) return

      const floatX = Math.sin(t * s.speed + s.phase) * s.floatRadius
      const floatY = Math.cos(t * s.speed * 0.85 + s.phase) * s.floatRadius
      const floatZ = Math.sin(t * s.speed * 0.7 + s.phase * 1.3) * (s.floatRadius * 0.7)

      const dx = el.position.x - mx * 2.5
      const dy = el.position.y - my * 2.0
      const distSq = dx * dx + dy * dy
      const mouseRepel = Math.max(0, 1 - distSq / 9) * 0.48

      const blastX = (s.explodeVec[0] - s.restPos[0]) * pulseStrength * 0.65
      const blastY = (s.explodeVec[1] - s.restPos[1]) * pulseStrength * 0.65
      const blastZ = (s.explodeVec[2] - s.restPos[2]) * pulseStrength * 0.75

      const targetX = THREE.MathUtils.lerp(s.restPos[0], s.explodeVec[0], exp) + floatX + dx * mouseRepel * 0.16 + blastX
      const targetY = THREE.MathUtils.lerp(s.restPos[1], s.explodeVec[1], exp) + floatY + dy * mouseRepel * 0.16 + blastY
      const targetZ = THREE.MathUtils.lerp(s.restPos[2], s.explodeVec[2], exp) + floatZ + mouseRepel * 0.65 + blastZ

      el.position.x = THREE.MathUtils.damp(el.position.x, targetX, 7.5, delta)
      el.position.y = THREE.MathUtils.damp(el.position.y, targetY, 7.5, delta)
      el.position.z = THREE.MathUtils.damp(el.position.z, targetZ, 7.5, delta)

      el.rotation.x = s.baseRot[0] + Math.sin(t * 0.25 + s.phase) * 0.18 + (exp + pulseStrength * 0.5) * s.rotSpeed[0] * 2.8
      el.rotation.y = s.baseRot[1] + Math.cos(t * 0.3 + s.phase) * 0.2 + (exp + pulseStrength * 0.5) * s.rotSpeed[1] * 2.8
      el.rotation.z = s.baseRot[2] + Math.sin(t * 0.2 + s.phase) * 0.12 + (exp + pulseStrength * 0.5) * s.rotSpeed[2] * 2.2
    })
  })

  const textureMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.25,
      metalness: 0.35,
      emissive: new THREE.Color('#3b0808'),
      emissiveIntensity: 0.3,
      side: THREE.DoubleSide,
    })
  }, [texture])

  const crystalMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#dc2626'),
      emissive: new THREE.Color('#991b1b'),
      emissiveIntensity: 0.48,
      roughness: 0.12,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.95,
      transparent: true,
      opacity: 0.85,
      side: THREE.DoubleSide,
    })
  }, [])

  return (
    <group ref={groupRef}>
      {shardsData.map((shard, idx) => (
        <group
          key={shard.id}
          ref={(ref) => { meshRefs.current[idx] = ref }}
          position={shard.restPos}
          rotation={shard.baseRot}
          scale={shard.scale}
        >
          <mesh
            geometry={shardGeometries[idx]}
            material={shard.type === 'texture' && texture ? textureMaterial : crystalMaterial}
          />
          <lineSegments geometry={edgeGeometries[idx]}>
            <lineBasicMaterial
              color={shard.edgeColor}
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  )
}

