import { useEffect, useState } from 'react'

export function useStoryNavigation(images, active = true) {
  const length = images.length
  const getHashIndex = () => {
    const value = Number.parseInt(window.location.hash.replace('#', ''), 10)
    return Number.isFinite(value) ? Math.min(Math.max(value - 1, 0), length - 1) : 0
  }
  const [current, setCurrent] = useState(getHashIndex)
  const showScene = (index) => setCurrent(Math.min(Math.max(index, 0), length - 1))

  useEffect(() => {
    if (!active) return
    const onKeyDown = (event) => {
      if (event.key === 'ArrowRight') setCurrent((value) => Math.min(value + 1, length - 1))
      if (event.key === 'ArrowLeft') setCurrent((value) => Math.max(value - 1, 0))
      if (event.key === 'Home') setCurrent(0)
    }
    const onHashChange = () => setCurrent(getHashIndex())
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [length, active])

  useEffect(() => {
    if (!active) return
    window.history.replaceState(null, '', `#${current + 1}`)
    const storyImages = [
      current > 0 ? images[current - 1] : null,
      images[current],
      current < length - 1 ? images[current + 1] : null,
    ]
    storyImages.forEach((source) => {
      if (source) {
        const image = new Image()
        image.src = source
      }
    })
  }, [current, images, length, active])

  return { current, showScene }
}
