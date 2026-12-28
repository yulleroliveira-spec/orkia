import { useEffect, useState } from "react";

const integerFormatter = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const moneyFormatter = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function formatValue(value: number, money: boolean) {
  return money ? moneyFormatter.format(value) : integerFormatter.format(Math.round(value));
}

export function CountUp({ value, money = false, loading = false }: { value: number; money?: boolean; loading?: boolean }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (loading) {
      setDisplay(0);
      return;
    }
    let frame = 0;
    const started = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1000);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, loading]);

  if (loading) return <span className="skel countup-skel" aria-label="Carregando dados" />;

  return (
    <span className="countup">
      <span className="sr">{money ? `R$ ${formatValue(value, true)}` : formatValue(value, false)}</span>
      <span className="countup-visual settle" aria-hidden="true">{formatValue(display, money)}</span>
      <span className="countup-reduced" aria-hidden="true">{formatValue(value, money)}</span>
    </span>
  );
}
