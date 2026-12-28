import { useEffect, useState } from "react";

export function OrkiaMark({ accountName }: { accountName?: string }) {
  const [drawing, setDrawing] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset["orkiaMarkPlayed"] === "true") return;
    setDrawing(true);
    const frame = requestAnimationFrame(() => {
      root.dataset["orkiaMarkPlayed"] = "true";
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <span className="orkia-mark">
      <svg className={`orkia-mark-symbol${drawing ? " is-drawing" : ""}`} width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        <path className="orkia-mark-arc" d="M9 26 C 15 10, 25 10, 31 26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle className="orkia-mark-dot" cx="31" cy="26" r="3" fill="var(--accent)" />
      </svg>
      <span className="brand-word font-display">
        Orkia
        {accountName ? <small>{accountName}</small> : null}
      </span>
    </span>
  );
}
