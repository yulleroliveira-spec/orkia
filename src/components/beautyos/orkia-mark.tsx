export function OrkiaMark({ accountName }: { accountName?: string }) {
  return (
    <span className="orkia-mark">
      <svg className="orkia-mark-symbol" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="var(--accent)" strokeWidth="2.5" />
        <path d="M9 26 C 15 10, 25 10, 31 26" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="31" cy="26" r="3" fill="var(--accent)" />
      </svg>
      <span className="brand-word font-display">
        Orkia
        {accountName ? <small>{accountName}</small> : null}
      </span>
    </span>
  );
}
