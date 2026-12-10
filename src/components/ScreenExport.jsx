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
      try {
        const canvas = document.createElement('canvas')
        canvas.width = PAGE_WIDTH
        canvas.height = PAGE_HEIGHT
        const context = canvas.getContext('2d')

        if (!context) {
          resolve(null)
          return
        }

        const scale = Math.max(PAGE_WIDTH / image.naturalWidth, PAGE_HEIGHT / image.naturalHeight)
        const width = image.naturalWidth * scale
        const height = image.naturalHeight * scale
        context.fillStyle = '#152331'
        context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT)
        context.drawImage(image, (PAGE_WIDTH - width) / 2, (PAGE_HEIGHT - height) / 2, width, height)

        resolve(canvas.toDataURL('image/jpeg', 0.9))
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

export function ScreenExport({ onReady, onError }) {
  const [images, setImages] = useState([])

  useEffect(() => {
    let cancelled = false

    Promise.all(story.map((scene) => compressSceneImage(scene.image)))
      .then((optimizedImages) => {
        if (cancelled) return
        if (optimizedImages.some((optimized) => !optimized)) {
          onError()
          return
        }
        setImages(optimizedImages)
      })
      .catch((error) => {
        console.error('No se pudieron preparar las imágenes para el PDF.', error)
        if (!cancelled) onError()
      })

    return () => {
      cancelled = true
    }
  }, [onError])

  useEffect(() => {
    if (images.length !== story.length) return undefined

    let cancelled = false
    const pageImages = Array.from(document.querySelectorAll('.screen-export-source-page img'))

    Promise.all(pageImages.map((image) => (image.decode ? image.decode() : Promise.resolve())))
      .then(() => {
        if (!cancelled) onReady()
      })
      .catch(() => {
        if (!cancelled) onReady()
      })

    return () => {
      cancelled = true
    }
  }, [images, onReady])

  return (
    <div className="screen-export-source" aria-hidden="true">
      {story.map((scene, index) => (
        <section className="story screen-export-source-page" key={scene.image}>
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
