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

    let startX = 0
    let startY = 0
    let tracking = false

    const onTouchStart = (event) => {
      if (event.touches.length !== 1 || event.target.closest('button, a, input, textarea, select')) {
        tracking = false
        return
      }
      tracking = true
      startX = event.touches[0].clientX
      startY = event.touches[0].clientY
    }

    const onTouchEnd = (event) => {
      if (!tracking) return
      tracking = false
      const touch = event.changedTouches[0]
      if (!touch) return
      const dx = touch.clientX - startX
      const dy = touch.clientY - startY
      const threshold = Math.max(40, window.innerWidth * 0.08)
      if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy) * 1.3) return
      if (dx < 0) setCurrent((value) => Math.min(value + 1, length - 1))
      else setCurrent((value) => Math.max(value - 1, 0))
    }

    const onTouchCancel = () => {
      tracking = false
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('hashchange', onHashChange)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('touchcancel', onTouchCancel, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('touchcancel', onTouchCancel)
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
