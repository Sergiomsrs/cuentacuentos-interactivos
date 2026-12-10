import './Landing.css'

export function Landing({ onStart }) {
  return (
    <main className="landing">
      <img className="landing-art" src="./images/01.webp" alt="" />
      <div className="landing-shade" aria-hidden="true" />

      <header className="landing-header">
        <div className="landing-brand" aria-label="Cuentos de invierno">
          <span className="landing-brand-mark" aria-hidden="true">✦</span>
          <span className="landing-brand-copy">
            <strong>CUENTOS</strong>
            <small>DE INVIERNO</small>
          </span>
        </div>
        <div className="landing-header-note">UNA HISTORIA PARA COMPARTIR</div>
        <button className="landing-header-cta" type="button" onClick={onStart}>
          <span>Comenzar</span>
          <span className="landing-arrow" aria-hidden="true">↗</span>
        </button>
      </header>

      <section className="landing-copy" aria-labelledby="landing-title">
        <p className="landing-eyebrow"><span aria-hidden="true" /> UNA AVENTURA DE INVIERNO</p>
        <h1 id="landing-title">
          El farolillo
          <br />
          de los copos
          <br />
          <span>cantores.</span>
        </h1>
        <p className="landing-description">
          Una luz mágica, tres amigos y una aventura que demuestra que juntos todo brilla más.
        </p>
        <button className="landing-start" type="button" onClick={onStart}>
          <span>Entrar en el cuento</span>
          <span className="landing-start-arrow" aria-hidden="true">→</span>
        </button>
      </section>

      <footer className="landing-footer">
        <span className="landing-footer-caption">UNA HISTORIA PARA LEER EN VOZ ALTA</span>
        <div className="landing-details" aria-label="Duración y formato del cuento">
          <span>5 escenas</span>
          <i aria-hidden="true" />
          <span>7 minutos</span>
          <i aria-hidden="true" />
          <span>Baile final</span>
        </div>
        <span className="landing-footer-note">AMISTAD · IMAGINACIÓN · MÚSICA</span>
      </footer>
    </main>
  )
}
