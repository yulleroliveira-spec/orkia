import { Link } from "@tanstack/react-router";

export function EmptyAgenda() {
  return (
    <div className="home-empty">
      <svg className="home-empty-illustration" width="88" height="64" viewBox="0 0 88 64" aria-hidden="true">
        <rect x="10" y="10" width="68" height="48" rx="8" fill="var(--brand-soft)" stroke="var(--brand)" strokeWidth="1.5" />
        <path d="M10 22h68" stroke="var(--brand)" strokeWidth="1.5" />
        <path d="M28 4v12M60 4v12" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="44" cy="40" r="9" fill="none" stroke="var(--brand)" strokeWidth="1.5" />
        <path d="M44 35v5l3 2" stroke="var(--brand)" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      </svg>
      <strong className="home-empty-title">Nenhum horário ainda hoje.</strong>
      <span className="home-empty-copy">Os atendimentos do dia aparecem aqui assim que forem marcados.</span>
      <Link className="btn home-empty-action" to="/agenda">+ Marcar horário</Link>
    </div>
  );
}
