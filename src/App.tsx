import { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react'
import LoadingScreen from './components/LoadingScreen'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import CustomCursor from './components/CustomCursor'
import ScrollProgress3D from './components/ScrollProgress3D'
import CyberRunner from './components/CyberRunner'

const FragmentedScene = lazy(() => import('./components/FragmentedPortrait/FragmentedScene'))
const About = lazy(() => import('./components/About'))
const Skills = lazy(() => import('./components/Skills'))
const Projects = lazy(() => import('./components/Projects'))
const Contact = lazy(() => import('./components/Contact'))
const Footer = lazy(() => import('./components/Footer'))

function App() {
  const [isLoading, setIsLoading] = useState(true)
  // Mutable ref avoids 60-120fps React re-renders across the entire app on mouse move
  const mouseRef = useRef({ x: 0, y: 0 })

  // Always start at the very top of the Hero page on load/refresh
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [])

  // Prevent accidental scrolling behind the loading overlay and reset to top when loading completes
  useEffect(() => {
    if (isLoading) {
      document.body.style.overflow = 'hidden'
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    } else {
      document.body.style.overflow = ''
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isLoading])

  const handleLoadingComplete = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
    setIsLoading(false)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1
    mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1
  }, [])

  return (
    <div className="relative min-h-screen bg-[#050505] text-white selection:bg-red-600 selection:text-white" onMouseMove={handleMouseMove}>
      {/* Custom Red-Theme Desktop Cursor */}
      <CustomCursor />

      {/* 3D Depth Scroll Progress Indicator */}
      {!isLoading && <ScrollProgress3D />}

      {/* Interactive Cyber Runner Mascot */}
      {!isLoading && <CyberRunner />}

      {/* Cinematic AI Loading Experience with Straight Progress Line & 3D Name Assembly */}
      <LoadingScreen isLoading={isLoading} onComplete={handleLoadingComplete} />

      {/* Navigation Bar (reveals smoothly after loading completes) */}
      {!isLoading && <Navbar />}

      <main>
        {/* Hero Section with 3D Fragmented Human Portrait & Coordinated 3D Typing Intro */}
        <section id="home" className="relative min-h-screen lg:h-screen w-full overflow-hidden">
          <div className="absolute inset-0">
            <Suspense fallback={<div className="absolute inset-0 bg-[#050505]" />}>
              <FragmentedScene mouseRef={mouseRef} startIntro={!isLoading} />
            </Suspense>
          </div>
          <div className="relative z-10 min-h-screen lg:h-full w-full">
            <Hero startIntro={!isLoading} />
          </div>
        </section>

        {/* Lazy Loaded Core Sections */}
        <Suspense fallback={<div className="h-96 flex items-center justify-center bg-[#050505] text-red-500 font-mono text-xs">INITIALIZING_MODULES...</div>}>
          <About />
          <Skills />
          <Projects />
          <Contact />
          <Footer />
        </Suspense>
      </main>
    </div>
  )
}

export default App
