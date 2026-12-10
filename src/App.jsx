import { useCallback, useState } from 'react'
import './App.css'
import { story } from './data/story'
import { Scene } from './components/Scene'
import { Navigation } from './components/Navigation'
import { ScreenExport } from './components/ScreenExport'
import { Landing } from './components/Landing'
import { useStoryNavigation } from './hooks/useStoryNavigation'
import { useFullscreen } from './hooks/useFullscreen'
import './screen-export.css'

const storyImages = story.map((scene) => scene.image)
const isStoryUrl = () => /^#([1-5])$/.test(window.location.hash)

function App() {
  const [showLanding, setShowLanding] = useState(() => !isStoryUrl())
  const { current, showScene } = useStoryNavigation(storyImages, !showLanding)
  const { active: fullscreenActive, toggleFullscreen } = useFullscreen()
  const [printReady, setPrintReady] = useState(false)
  const [printError, setPrintError] = useState(false)
  const handlePrintReady = useCallback(() => setPrintReady(true), [])
  const handlePrintError = useCallback(() => setPrintError(true), [])
  const scene = story[current]
  const returnToLanding = () => {
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
    setShowLanding(true)
  }

  return (
    <>
      {showLanding ? (
        <Landing onStart={() => setShowLanding(false)} />
      ) : (
        <main className="story live-story">
          <header className="story-header">
            <button className="story-home" type="button" onClick={returnToLanding} aria-label="Volver a la portada">
              <span className="story-home-mark" aria-hidden="true">✦</span>
              <h1>El farolillo de los copos cantores</h1>
            </button>
            <span>Un cuento interactivo · 7 minutos</span>
          </header>
          <Scene scene={scene} index={current} total={story.length} />
          <Navigation
            current={current}
            total={story.length}
            onChange={showScene}
            fullscreenActive={fullscreenActive}
            onFullscreen={toggleFullscreen}
            onPdf={() => window.print()}
            pdfReady={printReady}
            pdfError={printError}
          />
          {printError && <p className="pdf-error" role="alert">No se pudo preparar el PDF. Recarga la página e inténtalo de nuevo.</p>}
        </main>
      )}
      <ScreenExport onReady={handlePrintReady} onError={handlePrintError} />
    </>
  )
}

export default App
