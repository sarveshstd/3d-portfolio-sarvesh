import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import SectionBackdrop from './SectionBackdrop'
import { useSmooth3DTilt } from '../hooks/useSmooth3DTilt'

interface FormData {
  name: string
  email: string
  subject: string
  message: string
}

interface FormErrors {
  name?: string
  email?: string
  subject?: string
  message?: string
}

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-80px' })
  const prefersReduced = useReducedMotion()

  const infoTilt = useSmooth3DTilt<HTMLDivElement>({
    maxTilt: 5,
    perspective: 1200,
    hoverLift: -4,
    hoverScale: 1.01,
    damping: 10,
  })
  const formTilt = useSmooth3DTilt<HTMLDivElement>({
    maxTilt: 3.5,
    perspective: 1300,
    hoverLift: -3,
    hoverScale: 1.005,
    damping: 10,
  })

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [focusedField, setFocusedField] = useState<keyof FormData | null>(null)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.name.trim()) newErrors.name = 'Name is required'
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email'
    }
    if (!formData.subject.trim()) newErrors.subject = 'Subject is required'
    if (!formData.message.trim()) newErrors.message = 'Message is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      await emailjs.send(
        'sarvesh39',
        'template_cskqu1z',
        {
          from_name: formData.name,
          reply_to: formData.email,
          subject: formData.subject,
          message: formData.message,
        },
        { publicKey: 'jyYT7rZA4Pk20_6l4' }
      )

      setIsSubmitting(false)
      setIsSubmitted(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      setTimeout(() => setIsSubmitted(false), 5000)
    } catch (err: unknown) {
      console.error('EmailJS delivery failed:', err)
      const reason =
        typeof err === 'object' && err !== null
          ? (err as { text?: string; message?: string }).text ||
            (err as { text?: string; message?: string }).message
          : undefined
      setIsSubmitting(false)
      setSubmitError(
        reason
          ? `Failed to send message: ${reason}`
          : 'Failed to send message. Please check your connection and try again.'
      )
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const getInputStyle = (field: keyof FormData): React.CSSProperties => {
    const isFocused = focusedField === field
    return {
      background: isFocused ? 'rgba(28, 6, 6, 0.72)' : 'rgba(15, 4, 4, 0.58)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: isFocused
        ? '1px solid rgba(239, 68, 68, 0.75)'
        : '1px solid rgba(220, 38, 38, 0.2)',
      boxShadow: isFocused
        ? '0 0 22px rgba(220, 38, 38, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.06)'
        : 'inset 0 1px 0 rgba(255, 255, 255, 0.03)',
    }
  }

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative py-24 md:py-32 px-4 sm:px-6 lg:px-12 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #000000 0%, #0a0000 50%, #000000 100%)' }}
    >
      <SectionBackdrop variant="right" particleCount={12} />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Heading */}
        <motion.div
          className="text-center mb-16 md:mb-20"
          initial={{ opacity: 0, y: 36 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.75 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-red-500/30 bg-red-950/25 text-red-400 text-xs font-semibold uppercase tracking-[0.3em] mb-4"
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            Communication Terminal
          </motion.div>
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-black text-white tracking-tight">
            Get In{' '}
            <span
              className="bg-clip-text text-transparent"
              style={{ backgroundImage: 'linear-gradient(135deg, #ffffff 0%, #ef4444 50%, #dc2626 100%)' }}
            >
              Touch
            </span>
          </h2>
          <motion.div
            className="mt-6 mx-auto h-[3px] rounded-full"
            style={{
              background: 'linear-gradient(90deg, transparent, #dc2626, transparent)',
              boxShadow: '0 0 15px rgba(239, 68, 68, 0.8)',
            }}
            initial={{ width: 0 }}
            animate={isInView ? { width: 130 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
          />
        </motion.div>

        {/* Contact Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Panel: Info Glass Panels (5 Cols) */}
          <motion.div
            className="lg:col-span-5 flex flex-col justify-between gap-6"
            initial={{ opacity: 0, x: -35 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
          >
            <div
              ref={infoTilt.cardRef}
              {...infoTilt.handlers}
              className="rounded-3xl p-6 sm:p-8 relative overflow-hidden will-change-transform"
              style={{
                background: 'linear-gradient(145deg, rgba(22, 5, 5, 0.82) 0%, rgba(9, 2, 2, 0.94) 100%)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(220, 38, 38, 0.25)',
                boxShadow: '0 16px 45px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                ref={infoTilt.glareRef}
                className="absolute inset-0 rounded-3xl pointer-events-none z-20 opacity-0"
                style={{ mixBlendMode: 'screen' }}
              />
              <div className="flex items-center justify-between border-b border-red-500/20 pb-3 mb-5">
                <span className="text-[11px] font-mono uppercase tracking-[0.22em] text-red-400">
                  CHANNEL // DIRECT_UPLINK
                </span>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  ONLINE
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
                Let&apos;s work together
              </h3>
              <p className="text-gray-300 leading-relaxed text-sm sm:text-base font-light mb-7">
                I&apos;m always open to discussing new projects, creative ideas, or opportunities to be part of your
                vision. Feel free to reach out!
              </p>

              {/* Individual Contact Glass Cards */}
              <div className="space-y-4">
                {/* Email Card */}
                <motion.a
                  href="mailto:sarveshwarensanjeevi@gmail.com"
                  whileHover={prefersReduced ? undefined : { y: -2, borderColor: 'rgba(239, 68, 68, 0.6)' }}
                  className="group flex items-center gap-4 p-4 rounded-2xl bg-black/55 border border-red-500/20 hover:shadow-[0_0_24px_rgba(220,38,38,0.22)] transition-all duration-300"
                >
                  <motion.div
                    whileHover={prefersReduced ? undefined : { rotateY: 18, scale: 1.06 }}
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-red-950/50 border border-red-500/35 shadow-[0_0_16px_rgba(220,38,38,0.2)]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect width="20" height="16" x="2" y="4" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                  </motion.div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 uppercase tracking-[0.22em] mb-1 font-mono">
                      Email
                    </p>
                    <p className="text-white group-hover:text-red-400 transition-colors text-sm font-medium break-all">
                      sarveshwarensanjeevi@gmail.com
                    </p>
                  </div>
                </motion.a>

                {/* Location Card */}
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -2, borderColor: 'rgba(239, 68, 68, 0.5)' }}
                  className="group flex items-center gap-4 p-4 rounded-2xl bg-black/55 border border-red-500/20 hover:shadow-[0_0_24px_rgba(220,38,38,0.18)] transition-all duration-300"
                >
                  <motion.div
                    whileHover={prefersReduced ? undefined : { rotateY: 18, scale: 1.06 }}
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-red-950/50 border border-red-500/35 shadow-[0_0_16px_rgba(220,38,38,0.2)]"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </motion.div>
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-[0.22em] mb-1 font-mono">
                      Location
                    </p>
                    <p className="text-white text-sm font-medium">India</p>
                  </div>
                </motion.div>
              </div>

              {/* Social Links */}
              <div className="mt-7 pt-6 border-t border-red-500/20">
                <p className="text-[10px] text-gray-400 uppercase tracking-[0.25em] mb-4 font-mono">
                  Follow Me
                </p>
                <div className="flex gap-4">
                  {/* GitHub */}
                  <motion.a
                    href="https://github.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="w-12 h-12 rounded-xl flex items-center justify-center bg-black/55 border border-red-500/25 text-gray-300 hover:text-white transition-all duration-300"
                    whileHover={
                      prefersReduced
                        ? undefined
                        : {
                            scale: 1.08,
                            boxShadow: '0 0 22px rgba(220, 38, 38, 0.35)',
                            borderColor: 'rgba(239, 68, 68, 0.65)',
                          }
                    }
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  </motion.a>

                  {/* LinkedIn */}
                  <motion.a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-12 h-12 rounded-xl flex items-center justify-center bg-black/55 border border-red-500/25 text-gray-300 hover:text-white transition-all duration-300"
                    whileHover={
                      prefersReduced
                        ? undefined
                        : {
                            scale: 1.08,
                            boxShadow: '0 0 22px rgba(220, 38, 38, 0.35)',
                            borderColor: 'rgba(239, 68, 68, 0.65)',
                          }
                    }
                    whileTap={{ scale: 0.95 }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </motion.a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Panel: Glassmorphism Form Terminal (7 Cols) */}
          <motion.div
            className="lg:col-span-7"
            initial={{ opacity: 0, x: 35 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.35 }}
          >
            <div
              ref={formTilt.cardRef}
              {...formTilt.handlers}
              className="relative h-full rounded-3xl p-6 sm:p-8 md:p-10 overflow-hidden will-change-transform"
              style={{
                background: 'linear-gradient(145deg, rgba(22, 5, 5, 0.85) 0%, rgba(8, 2, 2, 0.96) 100%)',
                backdropFilter: 'blur(26px)',
                WebkitBackdropFilter: 'blur(26px)',
                border: '1px solid rgba(220, 38, 38, 0.28)',
                boxShadow: '0 20px 55px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
                transformStyle: 'preserve-3d',
              }}
            >
              <div
                ref={formTilt.glareRef}
                className="absolute inset-0 rounded-3xl pointer-events-none z-20 opacity-0"
                style={{ mixBlendMode: 'screen' }}
              />
              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-12 h-[2px] bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute top-0 left-0 w-[2px] h-12 bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute bottom-0 right-0 w-12 h-[2px] bg-red-500 shadow-[0_0_8px_#ef4444]" />
              <div className="absolute bottom-0 right-0 w-[2px] h-12 bg-red-500 shadow-[0_0_8px_#ef4444]" />

              {isSubmitted ? (
                <motion.div
                  className="h-full flex flex-col items-center justify-center text-center py-16"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                    style={{
                      background: 'rgba(220, 38, 38, 0.14)',
                      border: '1px solid rgba(239, 68, 68, 0.45)',
                      boxShadow: '0 0 32px rgba(220, 38, 38, 0.3)',
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ef4444"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <h4 className="text-2xl font-bold text-white mb-2">Message Sent!</h4>
                  <p className="text-gray-400">Thank you for reaching out. I&apos;ll get back to you soon.</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {/* Name */}
                    <div>
                      <label htmlFor="name" className="block text-xs text-gray-400 uppercase tracking-[0.2em] mb-2.5 font-mono">
                        Name
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('name')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full px-4 py-3.5 rounded-xl text-white text-sm placeholder-gray-600 outline-none transition-all duration-300"
                        style={getInputStyle('name')}
                        placeholder="Your name"
                      />
                      {errors.name && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-400 text-xs mt-1.5"
                        >
                          {errors.name}
                        </motion.p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="email" className="block text-xs text-gray-400 uppercase tracking-[0.2em] mb-2.5 font-mono">
                        Email
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField(null)}
                        className="w-full px-4 py-3.5 rounded-xl text-white text-sm placeholder-gray-600 outline-none transition-all duration-300"
                        style={getInputStyle('email')}
                        placeholder="your@email.com"
                      />
                      {errors.email && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-400 text-xs mt-1.5"
                        >
                          {errors.email}
                        </motion.p>
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label htmlFor="subject" className="block text-xs text-gray-400 uppercase tracking-[0.2em] mb-2.5 font-mono">
                      Subject
                    </label>
                    <input
                      type="text"
                      id="subject"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('subject')}
                      onBlur={() => setFocusedField(null)}
                      className="w-full px-4 py-3.5 rounded-xl text-white text-sm placeholder-gray-600 outline-none transition-all duration-300"
                      style={getInputStyle('subject')}
                      placeholder="What's this about?"
                    />
                    {errors.subject && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-400 text-xs mt-1.5"
                      >
                        {errors.subject}
                      </motion.p>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <label htmlFor="message" className="block text-xs text-gray-400 uppercase tracking-[0.2em] mb-2.5 font-mono">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      onFocus={() => setFocusedField('message')}
                      onBlur={() => setFocusedField(null)}
                      rows={5}
                      className="w-full px-4 py-3.5 rounded-xl text-white text-sm placeholder-gray-600 outline-none transition-all duration-300 resize-none"
                      style={getInputStyle('message')}
                      placeholder="Your message..."
                    />
                    {errors.message && (
                      <motion.p
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-red-400 text-xs mt-1.5"
                      >
                        {errors.message}
                      </motion.p>
                    )}
                  </div>

                  {/* Delivery Error Alert */}
                  {submitError && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      role="alert"
                      className="px-4 py-3 rounded-xl border border-red-500/45 bg-red-950/50 text-red-300 text-xs sm:text-sm font-medium flex items-center gap-2.5 shadow-[0_0_20px_rgba(220,38,38,0.2)]"
                    >
                      <span className="w-2 h-2 rounded-full bg-red-500 shrink-0 animate-pulse" />
                      <span>{submitError}</span>
                    </motion.div>
                  )}

                  {/* Premium Glowing Submit Button */}
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 rounded-xl text-white font-bold uppercase tracking-[0.22em] text-sm relative overflow-hidden disabled:opacity-70 border border-red-400/40 cursor-pointer"
                    style={{
                      background: 'linear-gradient(135deg, #991b1b 0%, #dc2626 55%, #ef4444 100%)',
                      boxShadow: '0 0 28px rgba(220, 38, 38, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
                    }}
                    whileHover={
                      prefersReduced
                        ? undefined
                        : {
                            boxShadow: '0 0 42px rgba(239, 68, 68, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                            scale: 1.01,
                          }
                    }
                    whileTap={{ scale: 0.985 }}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2.5">
                        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        Sending...
                      </span>
                    ) : (
                      'Send Message'
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
