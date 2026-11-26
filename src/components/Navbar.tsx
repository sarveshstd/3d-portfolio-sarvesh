import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'About', href: '#about' },
  { name: 'Skills', href: '#skills' },
  { name: 'Projects', href: '#projects' },
  { name: 'Contact', href: '#contact' },
]

export default function Navbar() {
  const [activeSection, setActiveSection] = useState('home')
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isVisible, setIsVisible] = useState(true)
  const [hasScrolled, setHasScrolled] = useState(false)
  const lastScrollYRef = useRef(0)
  const rafIdRef = useRef(0)

  const updateScrollState = useCallback(() => {
    rafIdRef.current = 0
    const currentScrollY = window.scrollY

    setHasScrolled(currentScrollY > 50)

    if (currentScrollY > lastScrollYRef.current && currentScrollY > 100) {
      setIsVisible(false)
    } else {
      setIsVisible(true)
    }

    lastScrollYRef.current = currentScrollY

    // Determine active section
    const sections = navLinks.map((link) => link.href.slice(1))
    for (let i = sections.length - 1; i >= 0; i--) {
      const section = document.getElementById(sections[i])
      if (section) {
        const rect = section.getBoundingClientRect()
        if (rect.top <= 150) {
          setActiveSection(sections[i])
          break
        }
      }
    }
  }, [])

  useEffect(() => {
    const onScroll = () => {
      if (!rafIdRef.current) {
        rafIdRef.current = requestAnimationFrame(updateScrollState)
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = 0
      }
    }
  }, [updateScrollState])

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isMenuOpen])

  const scrollToSection = (href: string) => {
    setIsMenuOpen(false)
    const id = href.slice(1)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: isVisible ? 0 : -100 }}
        transition={{ duration: 0.35, ease: 'easeInOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          hasScrolled
            ? 'bg-black/60 backdrop-blur-xl border-b border-white/[0.06]'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <motion.a
              href="#home"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('#home')
              }}
              className="relative group cursor-pointer select-none"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span
                className="text-2xl font-black tracking-tighter"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 20px rgba(220, 38, 38, 0.4))',
                }}
              >
                SS
              </span>
              <motion.div
                className="absolute -bottom-1 left-0 right-0 h-[2px] bg-gradient-to-r from-red-600 to-red-400 origin-left"
                initial={{ scaleX: 0 }}
                whileHover={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
              />
            </motion.a>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = activeSection === link.href.slice(1)
                return (
                  <motion.a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault()
                      scrollToSection(link.href)
                    }}
                    className={`relative px-4 py-2 text-sm font-medium tracking-wide uppercase transition-colors duration-300 ${
                      isActive ? 'text-red-400' : 'text-gray-400 hover:text-white'
                    }`}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                  >
                    {link.name}
                    {/* Animated underline */}
                    <motion.span
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-gradient-to-r from-red-600 via-red-500 to-red-400 rounded-full"
                      initial={false}
                      animate={{
                        width: isActive ? '60%' : '0%',
                        opacity: isActive ? 1 : 0,
                      }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      style={{ boxShadow: '0 0 8px rgba(220, 38, 38, 0.6)' }}
                    />
                    {/* Hover underline */}
                    {!isActive && (
                      <motion.span
                        className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] bg-red-500/60 rounded-full"
                        initial={{ width: '0%', opacity: 0 }}
                        whileHover={{ width: '40%', opacity: 1 }}
                        transition={{ duration: 0.25 }}
                      />
                    )}
                  </motion.a>
                )
              })}
            </div>

            {/* Mobile Hamburger */}
            <motion.button
              className="md:hidden relative z-50 w-10 h-10 flex flex-col items-center justify-center gap-[6px]"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              whileTap={{ scale: 0.9 }}
              aria-label="Toggle menu"
            >
              <motion.span
                className="block w-6 h-[2px] bg-white rounded-full origin-center"
                animate={
                  isMenuOpen
                    ? { rotate: 45, y: 8 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.3 }}
              />
              <motion.span
                className="block w-6 h-[2px] bg-white rounded-full"
                animate={isMenuOpen ? { opacity: 0, x: 20 } : { opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
              />
              <motion.span
                className="block w-6 h-[2px] bg-white rounded-full origin-center"
                animate={
                  isMenuOpen
                    ? { rotate: -45, y: -8 }
                    : { rotate: 0, y: 0 }
                }
                transition={{ duration: 0.3 }}
              />
            </motion.button>
          </div>
        </div>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              onClick={() => setIsMenuOpen(false)}
            />
            {/* Slide-in panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 z-40 w-72 bg-black/80 backdrop-blur-2xl border-l border-white/[0.08]"
            >
              <div className="flex flex-col items-start justify-center h-full px-10 gap-2">
                {navLinks.map((link, i) => {
                  const isActive = activeSection === link.href.slice(1)
                  return (
                    <motion.a
                      key={link.name}
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault()
                        scrollToSection(link.href)
                      }}
                      initial={{ opacity: 0, x: 50 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      transition={{ delay: i * 0.08, duration: 0.3 }}
                      className={`text-2xl font-semibold tracking-wide py-3 transition-colors duration-200 ${
                        isActive ? 'text-red-400' : 'text-gray-300 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {isActive && (
                          <motion.span
                            layoutId="mobile-active"
                            className="w-2 h-2 bg-red-500 rounded-full"
                            style={{ boxShadow: '0 0 10px rgba(220, 38, 38, 0.8)' }}
                          />
                        )}
                        {link.name}
                      </span>
                    </motion.a>
                  )
                })}
              </div>
              {/* Decorative gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-red-950/20 to-transparent pointer-events-none" />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
