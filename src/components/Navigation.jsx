export function Navigation({ current, total, onChange, fullscreenActive, onFullscreen, onPdf, pdfReady = true, pdfError = false }) {
  return (
    <nav className="controls" aria-label="Controles del cuento">
      <button className="previous-button" type="button" aria-label="Escena anterior" disabled={current === 0} onClick={() => onChange(current - 1)}>
        <span aria-hidden="true">←</span><span className="button-label">Anterior</span>
      </button>
      <div className="progress" aria-label="Progreso del cuento">
        {Array.from({ length: total }, (_, index) => (
          <button key={index} type="button" className={`progress-dot ${index === current ? 'active' : ''}`}
            aria-label={`Escena ${index + 1}`} aria-current={index === current ? 'step' : undefined} onClick={() => onChange(index)} />
        ))}
      </div>
      <button className="fullscreen-button" type="button" aria-label={fullscreenActive ? 'Salir de pantalla completa' : 'Activar pantalla completa'}
        onClick={onFullscreen}>{fullscreenActive ? '×' : '⛶'}</button>
      <button className="pdf-button" type="button" aria-label={pdfError ? 'No se pudo preparar el PDF' : 'Exportar las cinco pantallas a PDF'}
        title={pdfError ? 'Recarga la página para volver a prepararlo' : undefined} disabled={!pdfReady}
        onClick={onPdf}>{pdfError ? '!' : pdfReady ? 'PDF' : '…'}</button>
      <button className="next-button" type="button" aria-label="Siguiente escena" disabled={current === total - 1} onClick={() => onChange(current + 1)}>
        <span className="button-label">Siguiente</span><span aria-hidden="true">→</span>
      </button>
    </nav>
  )
}
