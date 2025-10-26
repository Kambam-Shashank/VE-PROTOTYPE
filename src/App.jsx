import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import LoadingScreen from './components/LoadingScreen'
import MainContent from './components/MainContent'

function App() {
  const [loading, setLoading] = useState(true)

  return (
    <div className="w-full h-full">
      <AnimatePresence mode="wait">
        {loading ? (
          <LoadingScreen key="loading" onLoadComplete={() => setLoading(false)} />
        ) : (
          <MainContent key="main" />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
