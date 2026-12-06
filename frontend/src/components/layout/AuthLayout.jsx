function AuthLayout({ titulo, descripcion, pie, children }) {
  return (
    <div className="auth">
      <aside className="auth__brand">
        <div className="row">
          <strong style={{ fontSize: "var(--text-xl)" }}>Plataforma de Estudio</strong>
        </div>
        <h2>Estudia con constancia, avanza con motivación</h2>
        <ul className="auth__features">
          <li>Gana puntos, niveles e insignias</li>
          <li>🔥 Mantén tu racha de estudio</li>
          <li>Concéntrate con el método Pomodoro</li>
          <li>Mira tu progreso académico</li>
        </ul>
      </aside>

      <main className="auth__panel">
        <div className="auth__form animate-slide-up">
          <div>
            <h1>{titulo}</h1>
            <p className="text-muted">{descripcion}</p>
          </div>
          {children}
          <p className="auth__links">{pie}</p>
        </div>
      </main>
    </div>
  );
}

export default AuthLayout;