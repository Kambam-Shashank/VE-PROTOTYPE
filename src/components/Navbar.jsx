import { motion } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'

const Navbar = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [hasShadow, setHasShadow] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0
      const goingDown = y > lastY.current

      // Show only when scrolling down beyond threshold
      if (y > 100 && goingDown) setIsVisible(true)
      if (!goingDown || y <= 100) setIsVisible(false)

      setHasShadow(y > 0)
      lastY.current = y
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = ['Home', 'About', 'Work', 'Skills', 'Contact']

  return (
    <motion.nav
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      initial={{ y: '-100%', opacity: 0 }}
      animate={{ y: isVisible ? 0 : '-100%', opacity: isVisible ? 1 : 0 }}
      transition={{ duration: 0.35, ease: [0.43, 0.13, 0.23, 0.96] }}
    >
      {/* Glassmorphism background */}
      <div className="max-w-7xl mx-auto">
        <div
          className={`relative backdrop-blur-md bg-white/80 rounded-2xl border border-white/20 ${hasShadow ? 'shadow-xl' : 'shadow-lg'}`}
          style={{ boxShadow: hasShadow ? '0 12px 32px rgba(0,0,0,0.12)' : '0 8px 24px rgba(0,0,0,0.08)' }}
        >
          <div className="flex items-center justify-between px-6 md:px-8 py-3 md:py-4">
            {/* Logo */}
            <motion.a
              href="#home"
              className="text-2xl font-bold text-gray-900"
              style={{ fontFamily: "'Bebas Neue', 'Oswald', sans-serif" }}
              whileHover={{ scale: 1.05 }}
            >
              SK
            </motion.a>

            {/* Navigation Items */}
            <div className="hidden md:flex items-center gap-6">
              {navItems.map((item, index) => (
                <motion.a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="relative text-gray-700 font-medium text-sm tracking-wide hover:text-gray-900 transition-colors"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.06 }}
                  whileHover={{ y: -2 }}
                >
                  {item}
                  <motion.span
                    className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gray-900 origin-left"
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    transition={{ duration: 0.25 }}
                  />
                </motion.a>
              ))}
            </div>

            {/* CTA Button */}
            <motion.a
              href="#contact"
              className="hidden md:block px-5 py-2 bg-gray-900 text-white rounded-full text-sm font-medium hover:bg-gray-800 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
            >
              Let's Talk
            </motion.a>

            {/* Mobile Menu Button */}
            <motion.button className="md:hidden p-2" whileTap={{ scale: 0.92 }} aria-label="Open menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </motion.button>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

export default Navbar
