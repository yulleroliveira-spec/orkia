import { useEffect, useRef, type ReactNode } from "react";
import { APPOINTMENT_STATUS, type AppointmentStatus } from "@/lib/beautyos-data";

export function Modal({
  label,
  title,
  tone = "navy",
  children,
  startOpen = false,
}: {
  label: string;
  title: string;
  tone?: "navy" | "teal" | "amber" | "rose" | "blue";
  children: ReactNode;
  startOpen?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (startOpen) dialog.current?.showModal();
  }, [startOpen]);
  const openClass = tone === "amber" ? "btn btn-warning" : tone === "rose" ? "btn btn-danger" : tone === "navy" ? "btn btn-dark" : "btn btn-primary";
  return (
    <>
      <button type="button" className={openClass} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog ref={dialog} className="bos-dialog">
        <header className={`bos-dialog-head tone-${tone}`}>
          <h2>{title}</h2>
          <button type="button" className="btn btn-outline" onClick={() => dialog.current?.close()}>
            Fechar
          </button>
        </header>
        <div className="bos-dialog-body">{children}</div>
      </dialog>
    </>
  );
}

export function closeDialog(element: HTMLElement) {
  element.closest("dialog")?.close();
}

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const paint = APPOINTMENT_STATUS[status];
  return (
    <span className="badge" style={{ background: paint.bg, color: paint.fg }}>
      {paint.word}
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="queue-empty">{children}</p>;
}

export function Section({ title, meta, children }: { title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section className="queue">
      <div className="queue-head">
        <h2>{title}</h2>
        {meta ? <span className="meta">{meta}</span> : null}
      </div>
      {children}
    </section>
  );
}

export function SubmitButton({ label, className = "btn btn-primary" }: { label: string; className?: string }) {
  return (
    <button type="submit" className={className}>
      {label}
    </button>
  );
}
