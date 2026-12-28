import type { ReactNode } from "react";

export function KpiCard({ label, support, children, delay, className = "" }: { label: ReactNode; support: ReactNode; children: ReactNode; delay: "d1" | "d2" | "d3"; className?: string }) {
  return (
    <article className={`home-kpi rise ${delay} ${className}`.trim()}>
      <span className="home-kpi-label">{label}</span>
      <div className="home-kpi-number font-display">{children}</div>
      <span className="home-kpi-support">{support}</span>
    </article>
  );
}
