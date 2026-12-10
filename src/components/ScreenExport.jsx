import { useEffect, useRef, useState } from 'react'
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

        const webp = canvas.toDataURL('image/webp', 0.68)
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

function getStylesheetText() {
  const serializeRules = (rules) => Array.from(rules).map((rule) => {
    if (rule.type === CSSRule.STYLE_RULE && rule.selectorText.split(',').some((selector) => selector.includes('.landing'))) {
      return ''
    }
    if (rule.type === CSSRule.MEDIA_RULE) {
      const nestedRules = serializeRules(rule.cssRules)
      return nestedRules ? `@media ${rule.conditionText}{${nestedRules}}` : ''
    }
    if (rule.type === CSSRule.KEYFRAMES_RULE && rule.name.indexOf('landing-') === 0) return ''
    return rule.cssText
  }).join('\n')

  return Array.from(document.styleSheets).map((sheet) => serializeRules(sheet.cssRules)).join('\n')
}

async function createPageImage(page, stylesheetText) {
  const clone = page.cloneNode(true)
  clone.classList.remove('screen-export-source-page')
  clone.classList.add('screen-export-page')
  const pdfButton = clone.querySelector('.pdf-button')
  if (pdfButton) pdfButton.remove()

  page.querySelectorAll('img').forEach((image, index) => {
    clone.querySelectorAll('img')[index]?.setAttribute('src', image.currentSrc || image.src)
  })

  const serializedPage = new XMLSerializer().serializeToString(clone)
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xhtml="http://www.w3.org/1999/xhtml"
      width="${PAGE_WIDTH}" height="${PAGE_HEIGHT}" viewBox="0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}">
      <foreignObject width="${PAGE_WIDTH}" height="${PAGE_HEIGHT}">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${PAGE_WIDTH}px;height:${PAGE_HEIGHT}px;overflow:hidden">
          <style><![CDATA[${stylesheetText}]]></style>
          ${serializedPage}
        </div>
      </foreignObject>
    </svg>
  `
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  const image = new Image()
  image.src = url

  try {
    await image.decode()
    return url
  } catch (error) {
    URL.revokeObjectURL(url)
    throw error
  }
}

export function ScreenExport({ onReady, onError }) {
  const [images, setImages] = useState([])
  const [pageImages, setPageImages] = useState([])
  const objectUrls = useRef([])

  useEffect(() => {
    let cancelled = false

    Promise.all(story.map((scene) => compressSceneImage(scene.image)))
      .then((optimizedImages) => {
        if (!cancelled) setImages(optimizedImages)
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
    let frame = 0

    frame = window.requestAnimationFrame(async () => {
      try {
        const stylesheetText = getStylesheetText()
        const pages = Array.from(document.querySelectorAll('.screen-export-source-page'))
        if (pages.length !== story.length) {
          throw new Error(`Se esperaban ${story.length} pantallas para el PDF y se encontraron ${pages.length}.`)
        }

        const results = await Promise.all(pages.map(async (page) => {
          try {
            return { url: await createPageImage(page, stylesheetText) }
          } catch (error) {
            return { error }
          }
        }))
        const failed = results.find((result) => result.error)

        if (failed) {
          results.forEach((result) => {
            if (result.url) URL.revokeObjectURL(result.url)
          })
          throw failed.error
        }

        const urls = results.map((result) => result.url)
        if (cancelled) {
          urls.forEach((url) => URL.revokeObjectURL(url))
          return
        }

        objectUrls.current = urls
        setPageImages(urls)
        onReady()
      } catch (error) {
        console.error('No se pudieron aplanar las pantallas para el PDF.', error)
        if (!cancelled) onError()
      }
    })

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frame)
    }
  }, [images, onError, onReady])

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url))
    objectUrls.current = []
  }, [])

  return (
    <>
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
      <div className="screen-export" aria-hidden="true">
        {pageImages.map((src, index) => (
          <section className="screen-export-page" key={src}>
            <img src={src} alt={`Pantalla ${index + 1} de ${story.length}`} />
          </section>
        ))}
      </div>
    </>
  )
}
