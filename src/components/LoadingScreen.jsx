import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'

const LoadingScreen = ({ onLoadComplete }) => {
  const [progress, setProgress] = useState(0)
  const [animationPhase, setAnimationPhase] = useState(0)

  useEffect(() => {
    // Animation phases:
    // 0: SK appears from bottom
    // 1: S expands to SHARVANA, K expands to KOTHA
    
    // Phase 0 -> 1 transition after 1 second
    const phaseTimer = setTimeout(() => {
      setAnimationPhase(1)
    }, 1000)

    // Simulate loading progress
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval)
          setTimeout(() => {
            onLoadComplete()
          }, 1500)
          return 100
        }
        // Random increment for realistic loading
        const increment = Math.random() * 3 + 1
        return Math.min(prev + increment, 100)
      })
    }, 80)

    return () => {
      clearTimeout(phaseTimer)
      clearInterval(progressInterval)
    }
  }, [onLoadComplete])

  // Calculate the progress for the box animation (0 to 50 for each side)
  const halfProgress = progress / 2

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black overflow-hidden"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Video Background */}
      <div className="absolute inset-0 w-full h-full overflow-hidden">
        <iframe
          className="absolute top-1/2 left-1/2 w-[177.77vh] h-[100vw] min-w-full min-h-full"
          style={{
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none'
          }}
          src="https://www.youtube.com/embed/i0ByiPX2Buo?si=JUjfGrluJjilTTPw&autoplay=1&mute=1&loop=1&playlist=i0ByiPX2Buo&controls=0&showinfo=0&rel=0&modestbranding=1"
          title="Background Video"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
        {/* Dark overlay for better text visibility */}
        <div className="absolute inset-0 bg-black/60" />
      </div>

      {/* Main content container */}
      <div className="relative h-full flex items-center justify-center z-10">
        
        {/* Animated Box Container */}
        <div className="relative w-[500px] h-[150px] md:w-[700px] md:h-[180px]">
          
          {/* Top border - animates from both ends to center */}
          <motion.div
            className="absolute top-0 left-0 h-[2px] bg-white origin-left"
            initial={{ width: '0%' }}
            animate={{ width: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute top-0 right-0 h-[2px] bg-white origin-right"
            initial={{ width: '0%' }}
            animate={{ width: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />

          {/* Bottom border - animates from both ends to center */}
          <motion.div
            className="absolute bottom-0 left-0 h-[2px] bg-white origin-left"
            initial={{ width: '0%' }}
            animate={{ width: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute bottom-0 right-0 h-[2px] bg-white origin-right"
            initial={{ width: '0%' }}
            animate={{ width: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />

          {/* Left border - animates from both ends to center */}
          <motion.div
            className="absolute top-0 left-0 w-[2px] bg-white origin-top"
            initial={{ height: '0%' }}
            animate={{ height: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute bottom-0 left-0 w-[2px] bg-white origin-bottom"
            initial={{ height: '0%' }}
            animate={{ height: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />

          {/* Right border - animates from both ends to center */}
          <motion.div
            className="absolute top-0 right-0 w-[2px] bg-white origin-top"
            initial={{ height: '0%' }}
            animate={{ height: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
          <motion.div
            className="absolute bottom-0 right-0 w-[2px] bg-white origin-bottom"
            initial={{ height: '0%' }}
            animate={{ height: `${halfProgress}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />

          {/* Center content - Expanding SK Animation */}
          <div className="absolute inset-0 flex items-center justify-center px-4 overflow-hidden">
            <motion.div 
              className="flex items-center justify-center"
              initial={{ gap: '0.5rem' }}
              animate={{ gap: animationPhase >= 1 ? '1.5rem' : '0.5rem' }}
              transition={{ duration: 1.2, ease: [0.43, 0.13, 0.23, 0.96] }}
            >
              
              {/* SHARVANA - starts as S */}
              <div className="relative flex items-center justify-end">
                {/* S - always visible, slides up from bottom */}
                <motion.span
                  className="text-3xl md:text-5xl font-bold text-white"
                  style={{ 
                    fontFamily: "'Bebas Neue', 'Oswald', sans-serif",
                    textShadow: '0 0 20px rgba(255, 255, 255, 0.5), 0 0 40px rgba(255, 255, 255, 0.3)'
                  }}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ 
                    duration: 0.8, 
                    ease: [0.43, 0.13, 0.23, 0.96]
                  }}
                >
                  S
                </motion.span>
                
                {/* HARVANA - expands to the right of S */}
                <motion.span
                  className="text-3xl md:text-5xl font-bold text-white overflow-hidden inline-block"
                  style={{ 
                    fontFamily: "'Bebas Neue', 'Oswald', sans-serif",
                    textShadow: '0 0 20px rgba(255, 255, 255, 0.5), 0 0 40px rgba(255, 255, 255, 0.3)',
                    transformOrigin: 'left center'
                  }}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ 
                    width: animationPhase >= 1 ? 'auto' : 0,
                    opacity: animationPhase >= 1 ? 1 : 0
                  }}
                  transition={{ 
                    duration: 1.2, 
                    ease: [0.43, 0.13, 0.23, 0.96],
                    delay: 0.1
                  }}
                >
                  HARVANA
                </motion.span>
              </div>

              {/* KOTHA - starts as K */}
              <div className="relative flex items-center justify-start">
                {/* K - always visible, slides up from bottom */}
                <motion.span
                  className="text-3xl md:text-5xl font-bold text-white"
                  style={{ 
                    fontFamily: "'Bebas Neue', 'Oswald', sans-serif",
                    textShadow: '0 0 20px rgba(255, 255, 255, 0.5), 0 0 40px rgba(255, 255, 255, 0.3)'
                  }}
                  initial={{ y: 100, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ 
                    duration: 0.8, 
                    ease: [0.43, 0.13, 0.23, 0.96],
                    delay: 0.1
                  }}
                >
                  K
                </motion.span>
                
                {/* OTHA - expands to the right of K */}
                <motion.span
                  className="text-3xl md:text-5xl font-bold text-white overflow-hidden inline-block"
                  style={{ 
                    fontFamily: "'Bebas Neue', 'Oswald', sans-serif",
                    textShadow: '0 0 20px rgba(255, 255, 255, 0.5), 0 0 40px rgba(255, 255, 255, 0.3)',
                    transformOrigin: 'left center'
                  }}
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ 
                    width: animationPhase >= 1 ? 'auto' : 0,
                    opacity: animationPhase >= 1 ? 1 : 0
                  }}
                  transition={{ 
                    duration: 1.2, 
                    ease: [0.43, 0.13, 0.23, 0.96],
                    delay: 0.2
                  }}
                >
                  OTHA
                </motion.span>
              </div>
            </motion.div>
          </div>

          {/* Loading text only - moved below the box */}
          <motion.div
            className="absolute -bottom-12 left-0 right-0 flex justify-center"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            {/* Loading text */}
            <motion.p
              className="text-white/50 text-sm tracking-[0.3em] uppercase"
              animate={{
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            >
              Loading
            </motion.p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

export default LoadingScreen
