import { useRef, useMemo } from 'react'
import type { MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { PulseState } from './OrbitalHologram'

interface MicroFragmentsProps {
  mouseRef: MutableRefObject<{ x: number; y: number }>
  scrollRef: MutableRefObject<number>
  pulseRef: MutableRefObject<PulseState>
  isMobile?: boolean
}

const DESKTOP_INSTANCE_COUNT = 1050
const MOBILE_INSTANCE_COUNT = 420
const DESKTOP_DUST_COUNT = 2600
const MOBILE_DUST_COUNT = 1100

// ─── Balanced Portrait & Atmospheric Palette ──────────────────────────────────
// Crimson red, deep burgundy, warm copper, muted orange, soft silver,
// metallic grey, warm white, and subtle pale gold highlights.
// No dominant pure-black blocks.

type ColorRegion = 'skin' | 'hair' | 'uniform' | 'highlight' | 'burgundy' | 'crimson'

const REGION_PALETTES: Record<ColorRegion, THREE.Color[]> = {
  skin: [
    new THREE.Color('#c47c4a'), // warm copper
    new THREE.Color('#d4916e'), // warm beige
    new THREE.Color('#c97042'), // muted orange-copper
    new THREE.Color('#e0a375'), // soft copper highlight
  ],
  hair: [
    new THREE.Color('#4a2518'), // deep warm chestnut
    new THREE.Color('#5c1a1b'), // deep burgundy
    new THREE.Color('#3f2c27'), // dark espresso
    new THREE.Color('#6b3a2a'), // muted bronze
  ],
  uniform: [
    new THREE.Color('#94a3b8'), // soft silver
    new THREE.Color('#cbd5e1'), // bright silver
    new THREE.Color('#64748b'), // metallic grey
    new THREE.Color('#71717a'), // steel grey
  ],
  highlight: [
    new THREE.Color('#fef3c7'), // warm white
    new THREE.Color('#fde68a'), // pale gold
    new THREE.Color('#fbbf24'), // warm gold accent
    new THREE.Color('#f8fafc'), // crisp warm white
  ],
  burgundy: [
    new THREE.Color('#7f1d1d'), // deep burgundy
    new THREE.Color('#881337'), // rich wine crimson
    new THREE.Color('#991b1b'), // dark crimson
    new THREE.Color('#5c1216'), // subtle deep depth burgundy
  ],
  crimson: [
    new THREE.Color('#dc2626'), // crimson red
    new THREE.Color('#ef4444'), // bright crimson
    new THREE.Color('#ea580c'), // muted orange
    new THREE.Color('#f97316'), // warm orange accent
  ],
}

function uvToRegion(u: number, v: number, rand: () => number): ColorRegion {
  if (v > 0.86 && u > 0.25 && u < 0.75) return rand() > 0.35 ? 'hair' : 'burgundy'
  if (v > 0.54 && v < 0.88 && u > 0.28 && u < 0.72) return rand() > 0.25 ? 'skin' : 'highlight'
  if (v < 0.45) return rand() > 0.3 ? 'uniform' : 'burgundy'
  if (v > 0.74 && (u < 0.3 || u > 0.7)) return 'highlight'
  if (u < 0.2 || u > 0.8) return rand() > 0.4 ? 'crimson' : 'burgundy'
  return rand() > 0.5 ? 'crimson' : 'uniform'
}

function pickColor(region: ColorRegion, rand: () => number): THREE.Color {
  const palette = REGION_PALETTES[region]
  return palette[Math.floor(rand() * palette.length)]
}

function createSoftCircleTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
  gradient.addColorStop(0.35, 'rgba(255, 255, 255, 0.75)')
  gradient.addColorStop(0.72, 'rgba(255, 255, 255, 0.18)')
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  return texture
}

function createTetraGeom() {
  const g = new THREE.TetrahedronGeometry(1, 0)
  g.scale(0.85, 1.5, 0.32)
  return g
}

function createOctoGeom() {
  const g = new THREE.OctahedronGeometry(1, 0)
  g.scale(0.55, 1.25, 0.28)
  return g
}

export default function MicroFragments({
  mouseRef,
  scrollRef,
  pulseRef,
  isMobile = false,
}: MicroFragmentsProps) {
  const instanceCount = isMobile ? MOBILE_INSTANCE_COUNT : DESKTOP_INSTANCE_COUNT
  const dustCount = isMobile ? MOBILE_DUST_COUNT : DESKTOP_DUST_COUNT

  const tetraRef = useRef<THREE.InstancedMesh>(null!)
  const octoRef = useRef<THREE.InstancedMesh>(null!)
  const dustPointsRef = useRef<THREE.Points>(null!)
  const reducedMotionRef = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
  const lastStaticSigRef = useRef('')

  const circleTexture = useMemo(() => createSoftCircleTexture(), [])
  const tetraGeom = useMemo(() => createTetraGeom(), [])
  const octoGeom = useMemo(() => createOctoGeom(), [])

  const makeRand = (seed: number) => {
    let s = seed
    return () => {
      s = (s * 9301 + 49297) % 233280
      return s / 233280
    }
  }

  // ── 1. Instanced 3D Shards across the hero atmosphere ──────────────────────
  const { tetraData, octoData } = useMemo(() => {
    const rand = makeRand(4321)
    const tData: {
      basePos: THREE.Vector3
      explodeVec: THREE.Vector3
      rotAxis: THREE.Vector3
      rotSpeed: number
      phase: number
      driftSpeed: number
      floatRadius: number
      scale: number
      uvU: number
      uvV: number
      mouseWeight: number
    }[] = []
    const oData: typeof tData = []

    const TETRA = Math.floor(instanceCount * 0.6)
    const OCTO = instanceCount - TETRA

    const makeShardDatum = () => {
      // Distribute across both sides of the hero with richer density near the right-side portrait
      const nearPortrait = rand() < 0.58
      let x: number
      let y: number
      let z: number

      if (nearPortrait) {
        const angle = rand() * Math.PI * 2
        const radius = 1.5 + rand() * 3.1
        x = 2.0 + Math.cos(angle) * radius * 1.15
        y = Math.sin(angle) * radius * 0.98 - 0.05
        z = (rand() - 0.45) * 3.4
      } else {
        // Balanced ambient distribution across left & center-back
        x = (rand() - 0.52) * 11.5
        y = (rand() - 0.5) * 6.8
        z = -0.6 - rand() * 3.2
      }

      const uvU = Math.max(0, Math.min(1, 0.5 + ((x - 2.0) / 5.5)))
      const uvV = Math.max(0, Math.min(1, 0.5 + (y / 6.0)))

      return {
        basePos: new THREE.Vector3(x, y, z),
        explodeVec: new THREE.Vector3(
          x * (1.45 + rand() * 0.35),
          y * (1.35 + rand() * 0.3),
          z + (rand() - 0.25) * 3.0
        ),
        rotAxis: new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
        rotSpeed: 0.55 + rand() * 2.1,
        phase: rand() * Math.PI * 2,
        driftSpeed: 0.4 + rand() * 0.85,
        floatRadius: 0.06 + rand() * 0.14,
        scale: 0.022 + rand() * 0.052, // Refined smaller shards — no large distracting blocks
        uvU,
        uvV,
        mouseWeight: rand() > 0.72 ? -(0.28 + rand() * 0.38) : 0.9,
      }
    }

    for (let i = 0; i < TETRA; i++) tData.push(makeShardDatum())
    for (let i = 0; i < OCTO; i++) oData.push(makeShardDatum())

    return { tetraData: tData, octoData: oData }
  }, [instanceCount])

  const tetraColors = useMemo(() => {
    const rand = makeRand(9876)
    const colors = new Float32Array(tetraData.length * 3)
    tetraData.forEach((d, i) => {
      const region = uvToRegion(d.uvU, d.uvV, rand)
      const c = pickColor(region, rand)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    })
    return colors
  }, [tetraData])

  const octoColors = useMemo(() => {
    const rand = makeRand(1234)
    const colors = new Float32Array(octoData.length * 3)
    octoData.forEach((d, i) => {
      const region = uvToRegion(d.uvU, d.uvV, rand)
      const c = pickColor(region, rand)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    })
    return colors
  }, [octoData])

  // ── 2. Fine Luminous Dust Particles ─────────────────────────────────────────
  const [dustPositions, dustColors] = useMemo(() => {
    const rand = makeRand(7891)
    const pos = new Float32Array(dustCount * 3)
    const col = new Float32Array(dustCount * 3)
    const regions: ColorRegion[] = ['crimson', 'burgundy', 'skin', 'highlight', 'uniform']

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3
      const x = (rand() - 0.48) * 12.8
      const y = (rand() - 0.5) * 7.8
      const z = (rand() - 0.45) * 4.6

      pos[i3] = x
      pos[i3 + 1] = y
      pos[i3 + 2] = z

      const region = regions[Math.floor(rand() * regions.length)]
      const c = pickColor(region, rand)
      col[i3] = c.r
      col[i3 + 1] = c.g
      col[i3 + 2] = c.b
    }

    return [pos, col]
  }, [dustCount])

  const tempObj = useMemo(() => new THREE.Object3D(), [])

  const tetraColorApplied = useRef(false)
  const dustShaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uScroll: { value: 0 },
        uPulsePos: { value: new THREE.Vector2(0, 0) },
        uPulseStrength: { value: 0 },
        uMap: { value: circleTexture },
      },
      vertexShader: /* glsl */ `
        attribute vec3 color;
        varying vec3 vColor;
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uScroll;
        uniform vec2 uPulsePos;
        uniform float uPulseStrength;

        void main() {
          vColor = color;
          vec3 pos = position;

          vec2 mWorld = vec2(uMouse.x * 2.475, uMouse.y * 1.575);
          vec2 delta = pos.xy - mWorld;
          float distSq = dot(delta, delta);
          float repel = distSq < 8.5 ? max(0.0, 1.0 - distSq / 8.5) * 0.14 : 0.0;

          pos.x += cos(uTime * 0.28 + position.y * 0.42) * 0.12 + uMouse.x * 0.08 + delta.x * repel;
          pos.y += sin(uTime * 0.38 + position.x * 0.48) * 0.14 + delta.y * repel;
          pos.z += uScroll * 0.8;

          if (uPulseStrength > 0.001) {
            vec2 pDelta = pos.xy - uPulsePos;
            float pDist = length(pDelta) + 0.001;
            float wave = exp(-pDist * 0.55) * uPulseStrength;
            pos.xy += (pDelta / pDist) * wave * 0.65;
            pos.z += wave * 0.5;
          }

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = (0.032 * 420.0) / max(1.0, -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vColor;
        uniform sampler2D uMap;

        void main() {
          vec4 tex = texture2D(uMap, gl_PointCoord);
          if (tex.a < 0.02) discard;
          gl_FragColor = vec4(vColor, tex.a * 0.88);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  }, [circleTexture])

  const octoColorApplied = useRef(false)

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime()
    const scrollProgress = scrollRef.current
    const mousePos = mouseRef.current
    const exp = Math.min(Math.max(scrollProgress * 1.4, 0), 1)

    const mwx = mousePos.x * 5.5
    const mwy = mousePos.y * 4.5
    const REPEL_RADIUS_SQ = 6.0 * 6.0
    const ATTRACT_RADIUS_SQ = 4.0 * 4.0

    let pulseStrength = 0
    if (pulseRef.current.active) {
      const elapsed = performance.now() * 0.001 - pulseRef.current.time
      if (elapsed < 1.0) {
        pulseStrength = Math.sin((elapsed / 1.0) * Math.PI)
      }
    }

    if (tetraRef.current && !tetraColorApplied.current) {
      tetraRef.current.instanceColor = new THREE.InstancedBufferAttribute(tetraColors, 3)
      tetraColorApplied.current = true
    }
    if (octoRef.current && !octoColorApplied.current) {
      octoRef.current.instanceColor = new THREE.InstancedBufferAttribute(octoColors, 3)
      octoColorApplied.current = true
    }

    // Avoid redundant instanceMatrix CPU loops & GPU uploads when objects are static
    const isReduced = reducedMotionRef.current
    const staticSig = `${exp.toFixed(3)}|${mousePos.x.toFixed(3)}|${mousePos.y.toFixed(3)}|${pulseStrength.toFixed(3)}`
    const shouldUpdateMatrices = !isReduced || lastStaticSigRef.current !== staticSig
    if (isReduced) {
      lastStaticSigRef.current = staticSig
    }

    if (tetraRef.current && shouldUpdateMatrices) {
      tetraData.forEach((shard, i) => {
        const fx = Math.sin(t * shard.driftSpeed + shard.phase) * shard.floatRadius
        const fy = Math.cos(t * shard.driftSpeed * 0.88 + shard.phase) * shard.floatRadius
        const fz = Math.sin(t * shard.driftSpeed * 0.65 + shard.phase * 1.3) * shard.floatRadius * 0.6

        let bx = THREE.MathUtils.lerp(shard.basePos.x, shard.explodeVec.x, exp) + fx
        let by = THREE.MathUtils.lerp(shard.basePos.y, shard.explodeVec.y, exp) + fy
        const bz = THREE.MathUtils.lerp(shard.basePos.z, shard.explodeVec.z, exp) + fz

        const dx = bx - mwx
        const dy = by - mwy
        const distSq = dx * dx + dy * dy

        if (shard.mouseWeight > 0) {
          if (distSq < REPEL_RADIUS_SQ) {
            const force = Math.max(0, 1 - distSq / REPEL_RADIUS_SQ) * shard.mouseWeight * 0.5
            bx += dx * force
            by += dy * force
          }
        } else if (distSq < ATTRACT_RADIUS_SQ && distSq > 0.01) {
          const force = Math.max(0, 1 - distSq / ATTRACT_RADIUS_SQ) * Math.abs(shard.mouseWeight) * 0.28
          bx -= dx * force
          by -= dy * force
        }

        if (pulseStrength > 0.01) {
          bx += dx * pulseStrength * 0.08
          by += dy * pulseStrength * 0.08
        }

        tempObj.position.set(bx, by, bz)
        tempObj.rotation.set(
          shard.rotAxis.x * (t * shard.rotSpeed + exp * 4.2),
          shard.rotAxis.y * (t * shard.rotSpeed + exp * 4.2),
          shard.rotAxis.z * (t * shard.rotSpeed * 0.85 + exp * 3.2)
        )
        const sc = shard.scale * (1 + exp * 0.16)
        tempObj.scale.set(sc, sc, sc)
        tempObj.updateMatrix()
        tetraRef.current.setMatrixAt(i, tempObj.matrix)
      })
      tetraRef.current.instanceMatrix.needsUpdate = true
    }

    if (octoRef.current && shouldUpdateMatrices) {
      octoData.forEach((shard, i) => {
        const fx = Math.cos(t * shard.driftSpeed + shard.phase + 1.2) * shard.floatRadius
        const fy = Math.sin(t * shard.driftSpeed * 0.92 + shard.phase) * shard.floatRadius
        const fz = Math.cos(t * shard.driftSpeed * 0.7 + shard.phase) * shard.floatRadius * 0.5

        let bx = THREE.MathUtils.lerp(shard.basePos.x, shard.explodeVec.x, exp) + fx
        let by = THREE.MathUtils.lerp(shard.basePos.y, shard.explodeVec.y, exp) + fy
        const bz = THREE.MathUtils.lerp(shard.basePos.z, shard.explodeVec.z, exp) + fz

        const dx = bx - mwx
        const dy = by - mwy
        const distSq = dx * dx + dy * dy

        if (shard.mouseWeight > 0 && distSq < REPEL_RADIUS_SQ) {
          const force = Math.max(0, 1 - distSq / REPEL_RADIUS_SQ) * shard.mouseWeight * 0.38
          bx += dx * force
          by += dy * force
        }

        tempObj.position.set(bx, by, bz)
        tempObj.rotation.set(
          shard.rotAxis.x * (t * shard.rotSpeed * 0.8 + exp * 3.6),
          shard.rotAxis.y * (t * shard.rotSpeed + exp * 3.8),
          shard.rotAxis.z * (t * shard.rotSpeed * 0.7 + exp * 2.8)
        )
        const sc = shard.scale * (1 + exp * 0.14)
        tempObj.scale.set(sc, sc * 0.72, sc * 0.42)
        tempObj.updateMatrix()
        octoRef.current.setMatrixAt(i, tempObj.matrix)
      })
      octoRef.current.instanceMatrix.needsUpdate = true
    }

    // Update GPU shader uniforms for 2,600 dust particles (zero CPU per-particle loop)
    dustShaderMaterial.uniforms.uTime.value = t
    dustShaderMaterial.uniforms.uMouse.value.set(mousePos.x, mousePos.y)
    dustShaderMaterial.uniforms.uScroll.value = scrollProgress
    dustShaderMaterial.uniforms.uPulsePos.value.set(pulseRef.current.x * 2.2, pulseRef.current.y * 1.8)
    dustShaderMaterial.uniforms.uPulseStrength.value = pulseStrength

    if (dustPointsRef.current) {
      dustPointsRef.current.rotation.y = THREE.MathUtils.damp(
        dustPointsRef.current.rotation.y,
        t * 0.01 + mousePos.x * 0.05,
        4,
        delta
      )
    }
  })

  return (
    <>
      <instancedMesh ref={tetraRef} args={[tetraGeom, undefined, tetraData.length]}>
        <meshPhysicalMaterial
          vertexColors
          emissiveIntensity={0.45}
          roughness={0.22}
          metalness={0.45}
          clearcoat={0.9}
          clearcoatRoughness={0.12}
          transparent
          opacity={0.92}
          blending={THREE.NormalBlending}
        />
      </instancedMesh>

      <instancedMesh ref={octoRef} args={[octoGeom, undefined, octoData.length]}>
        <meshStandardMaterial
          vertexColors
          emissiveIntensity={0.35}
          roughness={0.3}
          metalness={0.35}
          transparent
          opacity={0.85}
        />
      </instancedMesh>

      <points ref={dustPointsRef} material={dustShaderMaterial}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
          <bufferAttribute attach="attributes-color" args={[dustColors, 3]} />
        </bufferGeometry>
      </points>
    </>
  )
}
