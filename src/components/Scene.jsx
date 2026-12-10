import { useEffect, useState } from 'react'
import { DanceScene } from './DanceScene'

export function Scene({ scene, index, total, imageSrc = scene.image }) {
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    setVisible(false)
    const timer = window.setTimeout(() => setVisible(true), 120)
    return () => window.clearTimeout(timer)
  }, [scene.image])

  return (
    <div className="scene-stage">
      <figure className="scene-art">
        <img className={visible ? '' : 'changing'} src={imageSrc} alt={scene.alt} />
      </figure>
      <section className={`narration ${scene.dance ? 'dance' : ''}`} aria-live="polite">
        <div className="scene-heading">
          <span>{scene.dance ? 'Baile final' : `Escena ${index + 1} · ${scene.duration}`}</span>
          <span>{index + 1} / {total}</span>
        </div>
        {scene.title && <h1 className="scene-title">{scene.title}</h1>}
        <p id="scene-text">{scene.text}</p>
        {scene.interaction && <div className="interaction">{scene.interaction}</div>}
        {scene.dance && <DanceScene />}
      </section>
    </div>
  )
}
