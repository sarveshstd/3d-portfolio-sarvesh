import { useEffect, useRef, useState } from 'react'

type Emotion = 'happy' | 'power' | 'fear' | 'hang' | 'idle' | 'cool' | 'dizzy'
type ActionState =
  | 'run'
  | 'walk'
  | 'idle'
  | 'power_jump'
  | 'falling'
  | 'hanging'
  | 'dance'
  | 'moonwalk'
  | 'spin'

interface Platform {
  left: number
  right: number
  top: number
  bottom: number
}

interface FxParticle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
  kind: 'spark' | 'ring'
}

interface PromptBubble {
  text: string
  target?: string
  isGreeting?: boolean
}

const WELCOME_PROMPT: PromptBubble = {
  text: 'Hi! Hello! Welcome! 👋',
  isGreeting: true,
}

const PROMPT_MESSAGES: PromptBubble[] = [
  { text: 'Want to see Projects? →', target: 'projects' },
  { text: 'Hi! Catch me if you can! 😄', isGreeting: true },
  { text: 'Want to Contact? →', target: 'contact' },
  { text: 'Watch my Back Flip! 🤸', isGreeting: true },
  { text: 'Check out Skills? →', target: 'skills' },
  { text: 'Welcome! Click me for tricks! ✨', isGreeting: true },
  { text: 'Know About Me? →', target: 'about' },
  { text: 'Back to Top? ↑', target: 'home' },
]

const CHAR_W = 38
const CHAR_H = 44
const GRAVITY = 1350

export default function CyberRunner() {
  const [enabled, setEnabled] = useState(false)
  const [emotion, setEmotion] = useState<Emotion>('happy')
  const [trickLabel, setTrickLabel] = useState<string | null>(null)
  const [activePrompt, setActivePrompt] = useState<PromptBubble | null>(null)

  const runnerRef = useRef<HTMLDivElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const legLRef = useRef<SVGGElement>(null)
  const legRRef = useRef<SVGGElement>(null)
  const armLRef = useRef<SVGGElement>(null)
  const armRRef = useRef<SVGGElement>(null)
  const flameRef = useRef<SVGGElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const emotionRef = useRef<Emotion>('happy')
  const trickLabelRef = useRef<string | null>(null)
  const platformsRef = useRef<Platform[]>([])
  const particlesRef = useRef<FxParticle[]>([])
  const canvasDirtyRef = useRef(false)
  const isPromptPausedRef = useRef(false)

  const physRef = useRef({
    x: 180,
    y: 140,
    vx: 115,
    vy: 0,
    facing: 1,
    state: 'idle' as ActionState,
    stateTimer: 1.6,
    hangTargetY: 0,
    hangPlatform: null as Platform | null,
    sx: 1,
    sy: 1,
    flipAngle: 0,
    flipDir: 1, // 1 = front flip, -1 = back flip
    isFlipping: false,
    spinScaleX: 1,
    stridePhase: 0,
    stepSparkCooldown: 0,
  })

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    setEnabled(true)
  }, [])

  // Welcome greeting immediately + periodic interactive/funny bubbles
  useEffect(() => {
    if (!enabled) return
    let showTimer = 0
    let hideTimer = 0
    let idx = 0

    // Initial "Hi! Hello! Welcome!" greeting right after loading
    const welcomeTimer = window.setTimeout(() => {
      setActivePrompt(WELCOME_PROMPT)
      hideTimer = window.setTimeout(() => {
        if (!isPromptPausedRef.current) setActivePrompt(null)
        scheduleNext(2600)
      }, 3600)
    }, 500)

    const scheduleNext = (delayMs: number) => {
      showTimer = window.setTimeout(() => {
        const st = physRef.current.state
        if (st === 'run' || st === 'walk' || st === 'idle' || st === 'dance' || st === 'moonwalk') {
          const msg = PROMPT_MESSAGES[idx % PROMPT_MESSAGES.length]
          idx++
          setActivePrompt(msg)
          hideTimer = window.setTimeout(() => {
            if (!isPromptPausedRef.current) {
              setActivePrompt(null)
            }
            scheduleNext(3200 + Math.random() * 2200)
          }, 4000)
        } else {
          scheduleNext(1400)
        }
      }, delayMs)
    }

    return () => {
      clearTimeout(welcomeTimer)
      clearTimeout(showTimer)
      clearTimeout(hideTimer)
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) return

    const setEmotionSafe = (next: Emotion) => {
      if (emotionRef.current !== next) {
        emotionRef.current = next
        setEmotion(next)
      }
    }

    const setTrickSafe = (next: string | null) => {
      if (trickLabelRef.current !== next) {
        trickLabelRef.current = next
        setTrickLabel(next)
      }
    }

    const scanPlatforms = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const els = document.querySelectorAll(
        'main h1, main h2, main .rounded-3xl, main .rounded-2xl, main button'
      )
      const list: Platform[] = []
      els.forEach((el) => {
        const r = el.getBoundingClientRect()
        if (
          r.width >= 50 &&
          r.height >= 22 &&
          r.bottom > 20 &&
          r.top < vh - 20 &&
          r.right > 10 &&
          r.left < vw - 10
        ) {
          list.push({
            left: r.left,
            right: r.right,
            top: r.top,
            bottom: r.bottom,
          })
        }
      })
      platformsRef.current = list
    }

    const spawnSparks = (x: number, y: number, count: number, colors: string[], speed = 130) => {
      const arr = particlesRef.current
      for (let i = 0; i < count; i++) {
        if (arr.length > 75) arr.shift()
        const angle = -Math.PI * Math.random()
        const spd = (0.35 + Math.random() * 0.75) * speed
        arr.push({
          x,
          y,
          vx: Math.cos(angle) * spd + (Math.random() - 0.5) * 40,
          vy: Math.sin(angle) * spd - 20,
          life: 0,
          maxLife: 0.28 + Math.random() * 0.25,
          size: 2 + Math.random() * 2.2,
          color: colors[Math.floor(Math.random() * colors.length)],
          kind: 'spark',
        })
      }
    }

    const spawnLandingRing = (x: number, y: number, color = '#ef4444') => {
      const arr = particlesRef.current
      if (arr.length > 75) arr.shift()
      arr.push({
        x,
        y,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 0.36,
        size: 6,
        color,
        kind: 'ring',
      })
    }

    const triggerFlip = (kind: 'front' | 'back' | 'random' = 'random', target?: Platform) => {
      const p = physRef.current
      const vw = window.innerWidth
      const vh = window.innerHeight
      const list = platformsRef.current

      let dest = target
      if (!dest && list.length > 0 && Math.random() < 0.75) {
        const candidates = list.filter(
          (pl) => pl.top > 70 && pl.top < vh - 60 && Math.abs(pl.left - p.x) < vw * 0.75
        )
        if (candidates.length > 0) {
          dest = candidates[Math.floor(Math.random() * candidates.length)]
        }
      }

      if (dest) {
        const destX = dest.left + 20 + Math.random() * Math.max(10, dest.right - dest.left - 40)
        const destY = dest.top - CHAR_H
        const dx = destX - p.x
        const dy = destY - p.y
        const flightTime = Math.min(0.85, Math.max(0.45, Math.hypot(dx, dy) / 520))

        p.vx = dx / flightTime
        p.vy = (dy - 0.5 * GRAVITY * flightTime * flightTime) / flightTime
        p.facing = dx >= 0 ? 1 : -1
      } else {
        p.vx = (Math.random() > 0.5 ? 1 : -1) * (120 + Math.random() * 90)
        p.vy = -(470 + Math.random() * 130)
        p.facing = p.vx >= 0 ? 1 : -1
      }

      const flipType = kind === 'random' ? (Math.random() > 0.5 ? 'front' : 'back') : kind
      p.state = 'power_jump'
      p.stateTimer = 1.6
      p.sx = 0.76
      p.sy = 1.28
      p.isFlipping = true
      p.flipDir = flipType === 'front' ? 1 : -1
      p.flipAngle = 0
      setEmotionSafe('power')
      setTrickSafe(flipType === 'front' ? 'FRONT FLIP!' : 'BACK FLIP!')
      spawnLandingRing(p.x + CHAR_W / 2, p.y + CHAR_H, '#fbbf24')
      spawnSparks(p.x + CHAR_W / 2, p.y + CHAR_H, 10, ['#ef4444', '#fbbf24', '#ffffff'], 160)
    }

    const initTimer = setTimeout(() => {
      scanPlatforms()
      const first = platformsRef.current[0]
      if (first) {
        physRef.current.x = Math.min(window.innerWidth - 80, first.left + 44)
        physRef.current.y = first.top - CHAR_H
      }
    }, 350)

    let mutationTimer = 0
    const mainEl = document.querySelector('main')
    const mutationObserver =
      mainEl && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            clearTimeout(mutationTimer)
            mutationTimer = window.setTimeout(scanPlatforms, 200)
          })
        : null
    if (mutationObserver && mainEl) {
      mutationObserver.observe(mainEl, { childList: true, subtree: true })
    }

    let lastScrollY = window.scrollY
    let scrollEndTimer = 0

    const onScroll = () => {
      const curY = window.scrollY
      const dy = curY - lastScrollY
      lastScrollY = curY

      for (let i = 0; i < platformsRef.current.length; i++) {
        platformsRef.current[i].top -= dy
        platformsRef.current[i].bottom -= dy
      }

      const p = physRef.current
      if (Math.abs(dy) > 8) {
        if (
          p.state === 'run' ||
          p.state === 'walk' ||
          p.state === 'idle' ||
          p.state === 'dance' ||
          p.state === 'moonwalk' ||
          p.state === 'spin'
        ) {
          p.state = 'falling'
          p.vy = -120 - Math.min(180, Math.abs(dy) * 3)
          p.vx = (Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 60)
          p.sx = 0.85
          p.sy = 1.18
          p.isFlipping = false
          p.flipAngle = 0
          p.spinScaleX = 1
          setEmotionSafe('fear')
          setTrickSafe('AAAH!')
        } else if (p.state === 'hanging') {
          p.y -= dy * 0.4
          if (Math.abs(dy) > 28) {
            p.state = 'falling'
            p.vy = 40
            setEmotionSafe('fear')
            setTrickSafe('AAAH!')
          }
        }
      }

      clearTimeout(scrollEndTimer)
      scrollEndTimer = window.setTimeout(scanPlatforms, 140)
    }

    const onResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth
        canvasRef.current.height = window.innerHeight
      }
      scanPlatforms()
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize, { passive: true })
    onResize()

    let rafId = 0
    let lastTime = performance.now()

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04)
      lastTime = now

      const vw = window.innerWidth
      const vh = window.innerHeight
      const p = physRef.current

      const squashAlpha = 1 - Math.exp(-14 * dt)
      p.sx += (1 - p.sx) * squashAlpha
      p.sy += (1 - p.sy) * squashAlpha

      // ── Grounded & Funny States ──
      if (
        p.state === 'run' ||
        p.state === 'walk' ||
        p.state === 'idle' ||
        p.state === 'dance' ||
        p.state === 'moonwalk' ||
        p.state === 'spin'
      ) {
        p.stateTimer -= dt
        p.x += p.vx * dt
        p.flipAngle = 0
        p.isFlipping = false

        if (p.state === 'spin') {
          p.stridePhase += dt * 22
          p.spinScaleX = Math.cos(p.stridePhase)
        } else {
          p.spinScaleX = 1
        }

        if (p.state === 'run' || p.state === 'walk' || p.state === 'moonwalk') {
          p.stridePhase += dt * (p.state === 'run' ? 18 : 10)
          p.stepSparkCooldown -= dt
          if ((p.state === 'run' || p.state === 'moonwalk') && p.stepSparkCooldown <= 0) {
            p.stepSparkCooldown = 0.09
            spawnSparks(p.x + CHAR_W / 2, p.y + CHAR_H - 2, 2, ['#ef4444', '#fb923c'], 55)
          }
        } else if (p.state === 'dance') {
          p.stridePhase += dt * 16
          // Funny hop-dance bounce
          p.sy = 1 + Math.sin(p.stridePhase) * 0.14
          p.sx = 1 - Math.sin(p.stridePhase) * 0.1
        } else {
          p.stridePhase += dt * 7
        }

        const footY = p.y + CHAR_H
        const cx = p.x + CHAR_W / 2
        const onFloor = footY >= vh - 16
        const supporting = platformsRef.current.find(
          (pl) => cx >= pl.left - 4 && cx <= pl.right + 4 && Math.abs(footY - pl.top) <= 10
        )

        if (!supporting && !onFloor) {
          if (Math.random() < 0.78) {
            triggerFlip('random')
          } else {
            p.state = 'falling'
            p.vy = 0
            p.spinScaleX = 1
            setEmotionSafe('fear')
            setTrickSafe('AAAH!')
          }
        } else {
          if (supporting) {
            p.y = supporting.top - CHAR_H
          } else if (onFloor) {
            p.y = vh - 14 - CHAR_H
          }

          if (p.x < 16) {
            p.x = 16
            p.vx = Math.abs(p.vx) || 100
            if (p.state !== 'moonwalk') p.facing = 1
          } else if (p.x > vw - CHAR_W - 16) {
            p.x = vw - CHAR_W - 16
            p.vx = -(Math.abs(p.vx) || 100)
            if (p.state !== 'moonwalk') p.facing = -1
          }

          if (p.stateTimer <= 0) {
            setTrickSafe(null)
            const roll = Math.random()
            if (roll < 0.34) {
              triggerFlip('random')
            } else if (roll < 0.56) {
              p.state = 'run'
              p.facing = Math.random() > 0.5 ? 1 : -1
              p.vx = p.facing * (125 + Math.random() * 55)
              p.stateTimer = 1.6 + Math.random() * 1.6
              setEmotionSafe('happy')
            } else if (roll < 0.7) {
              p.state = 'walk'
              p.facing = Math.random() > 0.5 ? 1 : -1
              p.vx = p.facing * 58
              p.stateTimer = 1.4 + Math.random() * 1.2
              setEmotionSafe('happy')
            } else if (roll < 0.8) {
              // Funny Moonwalk!
              p.state = 'moonwalk'
              p.facing = Math.random() > 0.5 ? 1 : -1
              p.vx = -p.facing * 68 // moves backward!
              p.stateTimer = 1.4 + Math.random() * 0.8
              setEmotionSafe('cool')
              setTrickSafe('MOONWALK! 😎')
            } else if (roll < 0.9) {
              // Funny Victory Dance!
              p.state = 'dance'
              p.vx = 0
              p.stateTimer = 1.3 + Math.random() * 0.7
              setEmotionSafe('happy')
              setTrickSafe('DANCE! 🕺')
            } else if (roll < 0.96) {
              // Funny Tornado Spin!
              p.state = 'spin'
              p.vx = 0
              p.stateTimer = 0.95
              setEmotionSafe('dizzy')
              setTrickSafe('WHEEE! 🌪️')
            } else {
              p.state = 'idle'
              p.vx = 0
              p.stateTimer = 1.1 + Math.random() * 0.9
              setEmotionSafe('idle')
            }
          }
        }
      } else if (p.state === 'power_jump' || p.state === 'falling') {
        const prevFootY = p.y + CHAR_H
        p.vy += GRAVITY * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.spinScaleX = 1

        if (p.isFlipping) {
          p.flipAngle += p.facing * p.flipDir * 680 * dt
        }

        if (p.state === 'power_jump' && Math.random() < 0.75) {
          spawnSparks(p.x + CHAR_W / 2, p.y + CHAR_H - 4, 2, ['#ef4444', '#fbbf24', '#ffffff'], 85)
        }

        if (p.state === 'falling' && p.vy > 480 && p.y > vh * 0.68 && Math.random() < 0.03) {
          triggerFlip('back')
        } else if (p.state === 'power_jump' && p.vy > 380) {
          p.isFlipping = false
          p.flipAngle = 0
          setEmotionSafe('fear')
          setTrickSafe('AAAH!')
        }

        if (p.x < 12) {
          p.x = 12
          p.vx = Math.abs(p.vx) * 0.7
          p.facing = 1
        } else if (p.x > vw - CHAR_W - 12) {
          p.x = vw - CHAR_W - 12
          p.vx = -Math.abs(p.vx) * 0.7
          p.facing = -1
        }

        const newFootY = p.y + CHAR_H
        const cx = p.x + CHAR_W / 2

        if (p.vy > 0) {
          if (p.state === 'falling' && p.vy > 90) {
            const handsY = p.y + 12
            const ledge = platformsRef.current.find(
              (pl) =>
                pl.top > 50 &&
                pl.top < vh - 50 &&
                cx >= pl.left - 10 &&
                cx <= pl.right + 10 &&
                handsY >= pl.top - 10 &&
                handsY <= pl.top + 18
            )
            if (ledge && Math.random() < 0.65) {
              p.state = 'hanging'
              p.vx = 0
              p.vy = 0
              p.y = ledge.top - 10
              p.hangTargetY = ledge.top - CHAR_H
              p.hangPlatform = ledge
              p.stateTimer = 0.95 + Math.random() * 0.45
              p.sx = 0.86
              p.sy = 1.15
              p.isFlipping = false
              p.flipAngle = 0
              setEmotionSafe('hang')
              setTrickSafe('WHEW!')
              spawnSparks(cx, ledge.top, 5, ['#fbbf24', '#ef4444'], 70)
            }
          }

          if (p.state !== 'hanging') {
            const landed = platformsRef.current.find(
              (pl) =>
                pl.top > 40 &&
                pl.top < vh - 20 &&
                cx >= pl.left &&
                cx <= pl.right &&
                prevFootY <= pl.top + 14 &&
                newFootY >= pl.top
            )

            if (landed) {
              p.y = landed.top - CHAR_H
              p.vy = 0
              p.state = 'run'
              p.facing = Math.random() > 0.5 ? 1 : -1
              p.vx = p.facing * (110 + Math.random() * 50)
              p.stateTimer = 1.8 + Math.random() * 1.4
              p.sx = 1.32
              p.sy = 0.72
              p.isFlipping = false
              p.flipAngle = 0
              setEmotionSafe('happy')
              setTrickSafe(null)
              spawnLandingRing(cx, landed.top, '#ef4444')
              spawnSparks(cx, landed.top, 9, ['#ef4444', '#fb923c', '#ffffff'], 135)
            } else if (newFootY >= vh - 14) {
              p.y = vh - 14 - CHAR_H
              p.vy = 0
              p.state = 'run'
              p.facing = Math.random() > 0.5 ? 1 : -1
              p.vx = p.facing * 125
              p.stateTimer = 1.4
              p.sx = 1.3
              p.sy = 0.74
              p.isFlipping = false
              p.flipAngle = 0
              setEmotionSafe('happy')
              setTrickSafe(null)
              spawnLandingRing(cx, vh - 14, '#ef4444')
              spawnSparks(cx, vh - 14, 8, ['#ef4444', '#fbbf24'], 120)
            }
          }
        }
      } else if (p.state === 'hanging') {
        p.stateTimer -= dt
        p.stridePhase += dt * 14
        if (p.stateTimer <= 0) {
          p.y = p.hangTargetY
          p.vy = -170
          p.vx = p.facing * 95
          p.state = 'power_jump'
          p.sx = 0.84
          p.sy = 1.2
          setEmotionSafe('happy')
          setTrickSafe(null)
          spawnSparks(p.x + CHAR_W / 2, p.y + CHAR_H, 6, ['#ef4444', '#ffffff'], 90)
        }
      }

      // ── Direct DOM Transform Updates (Zero React Re-renders) ──
      if (runnerRef.current) {
        runnerRef.current.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`
      }
      if (bodyRef.current) {
        const lean = p.isFlipping
          ? p.flipAngle
          : p.state === 'run'
            ? p.facing * 8
            : p.state === 'moonwalk'
              ? -p.facing * 7
              : p.state === 'falling'
                ? Math.sin(now * 0.02) * 10
                : 0
        bodyRef.current.style.transform = `scaleX(${(p.facing * p.sx * p.spinScaleX).toFixed(3)}) scaleY(${p.sy.toFixed(3)}) rotate(${lean.toFixed(1)}deg)`
      }

      const swing =
        p.state === 'run' || p.state === 'walk' || p.state === 'moonwalk'
          ? Math.sin(p.stridePhase) * 28
          : p.state === 'hanging'
            ? Math.sin(p.stridePhase) * 18
            : p.state === 'falling'
              ? Math.sin(now * 0.025) * 35
              : 0
      if (legLRef.current) legLRef.current.style.transform = `rotate(${swing.toFixed(1)}deg)`
      if (legRRef.current) legRRef.current.style.transform = `rotate(${(-swing).toFixed(1)}deg)`
      if (armLRef.current) {
        const armAngle =
          p.state === 'hanging'
            ? -145
            : p.state === 'falling'
              ? -130 + swing * 0.5
              : p.state === 'power_jump'
                ? -115
                : p.state === 'dance'
                  ? -120 + Math.sin(p.stridePhase) * 35
                  : -swing * 0.8
        armLRef.current.style.transform = `rotate(${armAngle.toFixed(1)}deg)`
      }
      if (armRRef.current) {
        const armAngle =
          p.state === 'hanging'
            ? -145
            : p.state === 'falling'
              ? -130 - swing * 0.5
              : p.state === 'power_jump'
                ? -115
                : p.state === 'idle' || p.state === 'dance'
                  ? -125 + Math.cos(p.stridePhase) * 30
                  : swing * 0.8
        armRRef.current.style.transform = `rotate(${armAngle.toFixed(1)}deg)`
      }
      if (flameRef.current) {
        flameRef.current.style.opacity = p.state === 'power_jump' ? '1' : '0'
        const flicker = 0.85 + Math.sin(now * 0.04) * 0.25
        flameRef.current.style.transform = `scaleY(${flicker.toFixed(2)})`
      }

      // ── Particle FX Canvas (only clear/draw when particles are active or final clear needed) ──
      const arr = particlesRef.current
      if (arr.length > 0 || canvasDirtyRef.current) {
        const canvas = canvasRef.current
        const ctx = canvas?.getContext('2d')
        if (canvas && ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height)
          if (arr.length === 0) {
            canvasDirtyRef.current = false
          } else {
            canvasDirtyRef.current = true
            for (let i = arr.length - 1; i >= 0; i--) {
              const pt = arr[i]
              pt.life += dt
              if (pt.life >= pt.maxLife) {
                arr.splice(i, 1)
                continue
              }
              const t = pt.life / pt.maxLife
              if (pt.kind === 'ring') {
                ctx.beginPath()
                ctx.ellipse(pt.x, pt.y, pt.size + t * 28, (pt.size + t * 28) * 0.35, 0, 0, Math.PI * 2)
                ctx.strokeStyle = pt.color
                ctx.lineWidth = 2 * (1 - t)
                ctx.globalAlpha = 1 - t
                ctx.stroke()
              } else {
                pt.x += pt.vx * dt
                pt.y += pt.vy * dt
                pt.vy += 320 * dt
                ctx.beginPath()
                ctx.arc(pt.x, pt.y, pt.size * (1 - t * 0.5), 0, Math.PI * 2)
                ctx.fillStyle = pt.color
                ctx.globalAlpha = 1 - t
                ctx.fill()
              }
            }
            ctx.globalAlpha = 1
          }
        }
      }

      if (!document.hidden) {
        rafId = requestAnimationFrame(tick)
      }
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId)
        rafId = 0
      } else if (!rafId) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(tick)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    rafId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(rafId)
      clearTimeout(initTimer)
      clearTimeout(scrollEndTimer)
      clearTimeout(mutationTimer)
      mutationObserver?.disconnect()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [enabled])

  if (!enabled) return null

  const doRandomFlip = () => {
    const p = physRef.current
    const isFront = Math.random() > 0.5
    p.vy = -490
    p.vx = (Math.random() > 0.5 ? 1 : -1) * 175
    p.facing = p.vx >= 0 ? 1 : -1
    p.state = 'power_jump'
    p.isFlipping = true
    p.flipDir = isFront ? 1 : -1
    p.flipAngle = 0
    p.spinScaleX = 1
    p.sx = 0.72
    p.sy = 1.3
    setEmotion('power')
    setTrickLabel(isFront ? 'FRONT FLIP!' : 'BACK FLIP!')
  }

  const handlePromptClick = (e: React.MouseEvent, bubble: PromptBubble) => {
    e.stopPropagation()
    setActivePrompt(null)
    isPromptPausedRef.current = false
    if (bubble.target) {
      document.getElementById(bubble.target)?.scrollIntoView({ behavior: 'smooth' })
    }
    doRandomFlip()
  }

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[45]" />

      <div
        ref={runnerRef}
        onClick={doRandomFlip}
        title="Click me for a Front/Back Flip!"
        className="fixed top-0 left-0 z-[46] cursor-pointer select-none will-change-transform"
        style={{ width: CHAR_W, height: CHAR_H }}
      >
        {/* Trick / Emotion Mini-Bubble or Interactive Greeting/Navigation Bubble */}
        {trickLabel ? (
          <div
            className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[9px] font-black font-mono whitespace-nowrap pointer-events-none shadow-md"
            style={{
              background:
                emotion === 'fear'
                  ? 'rgba(220, 38, 38, 0.95)'
                  : emotion === 'hang' || emotion === 'cool'
                    ? 'rgba(245, 158, 11, 0.95)'
                    : 'rgba(239, 68, 68, 0.95)',
              color: '#ffffff',
              boxShadow: '0 0 10px rgba(239, 68, 68, 0.7)',
            }}
          >
            {trickLabel}
          </div>
        ) : (
          activePrompt && (
            <button
              type="button"
              onClick={(e) => handlePromptClick(e, activePrompt)}
              onMouseEnter={() => {
                isPromptPausedRef.current = true
              }}
              onMouseLeave={() => {
                isPromptPausedRef.current = false
              }}
              className="absolute -top-9 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-xl text-[11px] font-bold tracking-wide whitespace-nowrap text-white border border-red-400/65 bg-black/90 hover:bg-red-950/90 hover:border-red-300 transition-colors shadow-[0_6px_20px_rgba(0,0,0,0.85),0_0_16px_rgba(239,68,68,0.45)] cursor-pointer pointer-events-auto"
            >
              <span>{activePrompt.text}</span>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 bg-black border-r border-b border-red-400/65" />
            </button>
          )
        )}

        <div
          ref={bodyRef}
          className="w-full h-full will-change-transform"
          style={{ transformOrigin: 'center bottom' }}
        >
          <svg viewBox="0 0 40 46" className="w-full h-full overflow-visible">
            {/* Lightweight Ground Contact Shadow */}
            <ellipse cx="20" cy="43.5" rx="10" ry="2.2" fill="rgba(0, 0, 0, 0.48)" />
            {/* Power-Jump Thruster Flame */}
            <g ref={flameRef} style={{ opacity: 0, transformOrigin: '20px 38px' }}>
              <polygon points="15,37 20,49 25,37" fill="#ef4444" />
              <polygon points="17,37 20,45 23,37" fill="#fbbf24" />
            </g>

            {/* Left Arm */}
            <g ref={armLRef} style={{ transformOrigin: '13px 25px' }}>
              <rect x="9" y="24" width="4.5" height="10" rx="2.2" fill="#dc2626" />
            </g>

            {/* Left Leg */}
            <g ref={legLRef} style={{ transformOrigin: '16px 34px' }}>
              <rect x="13.5" y="33" width="5" height="9.5" rx="2.5" fill="#18181b" stroke="#ef4444" strokeWidth="1" />
            </g>

            {/* Right Leg */}
            <g ref={legRRef} style={{ transformOrigin: '24px 34px' }}>
              <rect x="21.5" y="33" width="5" height="9.5" rx="2.5" fill="#18181b" stroke="#ef4444" strokeWidth="1" />
            </g>

            {/* Cyber Torso */}
            <rect x="12" y="21" width="16" height="14" rx="5" fill="#18181b" stroke="#ef4444" strokeWidth="1.4" />
            <circle cx="20" cy="28" r="2.6" fill="#ef4444" />

            {/* Right Arm */}
            <g ref={armRRef} style={{ transformOrigin: '27px 25px' }}>
              <rect x="26.5" y="24" width="4.5" height="10" rx="2.2" fill="#ef4444" />
            </g>

            {/* Antenna */}
            <line x1="20" y1="6" x2="20" y2="2" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round" />
            <circle cx="20" cy="2" r="2" fill={emotion === 'power' ? '#fbbf24' : '#ef4444'} />

            {/* Head & Glowing Visor */}
            <rect x="9" y="5" width="22" height="17" rx="7" fill="#09090b" stroke="#ef4444" strokeWidth="1.5" />
            <rect x="11.5" y="8.5" width="17" height="10" rx="4" fill="#1c0606" />

            {/* Expressive LED Eyes */}
            {emotion === 'happy' && (
              <g stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M14 14 Q16 11 18 14" />
                <path d="M22 14 Q24 11 26 14" />
              </g>
            )}
            {emotion === 'power' && (
              <g stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" fill="none">
                <path d="M14 11.5 L18 13.5 L14 15.5" />
                <path d="M26 11.5 L22 13.5 L26 15.5" />
              </g>
            )}
            {emotion === 'fear' && (
              <g fill="#ffffff" stroke="#ef4444" strokeWidth="1">
                <circle cx="16" cy="13.5" r="2.6" />
                <circle cx="24" cy="13.5" r="2.6" />
                <circle cx="16" cy="13.5" r="0.9" fill="#000000" />
                <circle cx="24" cy="13.5" r="0.9" fill="#000000" />
              </g>
            )}
            {emotion === 'hang' && (
              <g stroke="#fbbf24" strokeWidth="1.6" strokeLinecap="round" fill="none">
                <line x1="14" y1="12" x2="18" y2="14" />
                <line x1="26" y1="12" x2="22" y2="14" />
                <circle cx="16" cy="15.5" r="1" fill="#fbbf24" />
                <circle cx="24" cy="15.5" r="1" fill="#fbbf24" />
              </g>
            )}
            {emotion === 'cool' && (
              <g fill="#fbbf24">
                <rect x="13" y="11" width="5.5" height="3.5" rx="1" />
                <rect x="21.5" y="11" width="5.5" height="3.5" rx="1" />
                <line x1="18.5" y1="12.5" x2="21.5" y2="12.5" stroke="#fbbf24" strokeWidth="1.2" />
              </g>
            )}
            {emotion === 'dizzy' && (
              <g stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round">
                <line x1="14" y1="11.5" x2="18" y2="15.5" />
                <line x1="18" y1="11.5" x2="14" y2="15.5" />
                <line x1="22" y1="11.5" x2="26" y2="15.5" />
                <line x1="26" y1="11.5" x2="22" y2="15.5" />
              </g>
            )}
            {emotion === 'idle' && (
              <g fill="#ef4444">
                <circle cx="16" cy="13.5" r="1.7" />
                <circle cx="24" cy="13.5" r="1.7" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </>
  )
}
