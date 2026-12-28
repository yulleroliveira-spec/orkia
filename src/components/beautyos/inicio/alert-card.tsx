import { Link } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2 } from "lucide-react";
import { formatReais } from "@/lib/beautyos-data";
import { CountUp } from "./count-up";

export function AlertCard({ count, total, loading }: { count: number; total: number; loading: boolean }) {
  const late = count > 0;
  return (
    <Link className={`home-alert rise d3 lift ${late ? "is-late glow" : "is-clear"}`} to="/comandas">
      <div className="home-alert-desktop">
        <span className="home-alert-label">
          {late ? <span className="pole"><AlertTriangle size={16} strokeWidth={2} aria-hidden="true" /></span> : <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />}
          Precisa de atenção
        </span>
        <span className="home-alert-number font-display"><CountUp value={count} loading={loading} /></span>
        <span className="home-alert-support">{late ? <>comandas atrasadas · <span className="home-alert-now">ver agora →</span></> : "Tudo em dia"}</span>
      </div>
      <div className="home-alert-mobile">
        <span className="home-alert-mobile-copy">
          <strong>{loading ? <span className="skel countup-skel" aria-label="Carregando dados" /> : late ? `${count} comandas atrasadas` : "Tudo em dia"}</strong>
          {!loading ? <span>{late ? `${formatReais(total)} para receber` : "Nenhuma comanda atrasada"}</span> : null}
        </span>
        <ArrowRight size={20} strokeWidth={1.75} aria-hidden="true" />
      </div>
    </Link>
  );
}
