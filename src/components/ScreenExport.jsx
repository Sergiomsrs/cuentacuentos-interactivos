import { useEffect, useState } from 'react'
import { story } from '../data/story'
import { Navigation } from './Navigation'
import { Scene } from './Scene'

const PAGE_WIDTH = 1028
const PAGE_HEIGHT = 768

function compressSceneImage(src) {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = PAGE_WIDTH
      canvas.height = PAGE_HEIGHT
      const context = canvas.getContext('2d')

      if (!context) {
        console.error('No se pudo crear el contexto para optimizar las imágenes del PDF.')
        resolve(null)
        return
      }

      const scale = Math.max(PAGE_WIDTH / image.naturalWidth, PAGE_HEIGHT / image.naturalHeight)
      const width = image.naturalWidth * scale
      const height = image.naturalHeight * scale
      context.fillStyle = '#152331'
      context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT)
      context.drawImage(image, (PAGE_WIDTH - width) / 2, (PAGE_HEIGHT - height) / 2, width, height)

      try {
        const webp = canvas.toDataURL('image/webp', 0.78)
        resolve(webp.startsWith('data:image/webp;') ? webp : canvas.toDataURL('image/jpeg', 0.72))
      } catch (error) {
        console.error(`No se pudo optimizar la imagen ${src} para el PDF.`, error)
        resolve(null)
      }
    }
    image.onerror = () => {
      console.error(`No se pudo cargar la imagen ${src} para el PDF.`)
      resolve(null)
    }
    image.src = src
  })
}

export function ScreenExport({ onReady }) {
  const [images, setImages] = useState([])

  useEffect(() => {
    let cancelled = false

    Promise.all(story.map((scene) => compressSceneImage(scene.image))).then((optimizedImages) => {
      if (cancelled) return
      setImages(optimizedImages)
      onReady()
    })

    return () => {
      cancelled = true
    }
  }, [onReady])

  return (
    <div className="screen-export" aria-hidden="true">
      {story.map((scene, index) => (
        <section className="story screen-export-page" key={scene.image} aria-label={`Pantalla ${index + 1} de ${story.length}`}>
          <header className="story-header">
            <h1>El farolillo de los copos cantores</h1>
            <span>Un cuento interactivo · 7 minutos</span>
          </header>
          <Scene scene={scene} index={index} total={story.length} imageSrc={images[index] || scene.image} />
          <Navigation
            current={index}
            total={story.length}
            onChange={() => {}}
            fullscreenActive={false}
            onFullscreen={() => {}}
            onPdf={() => {}}
          />
        </section>
      ))}
    </div>
  )
}
