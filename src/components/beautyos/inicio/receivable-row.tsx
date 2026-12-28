import { Link } from "@tanstack/react-router";
import { formatDay, formatPhone, formatReais, orderPaid, orderTotal, type Client, type Order } from "@/lib/beautyos-data";

export function ReceivableRow({ order, client, today }: { order: Order; client?: Client | undefined; today: string }) {
  const hasName = order.clientName.trim() !== "" && order.clientName !== "Sem nome";
  const clientName = hasName ? order.clientName : "Sem nome";
  const initials = hasName ? order.clientName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0] ?? "").join("").toUpperCase() : "?";
  const remaining = Math.max(0, orderTotal(order) - orderPaid(order));
  const late = order.day < today;

  return (
    <Link className="receivable-row lift" to="/comandas/$id" params={{ id: order.id }}>
      <span className={`receivable-avatar${hasName ? "" : " is-empty"}`} aria-hidden="true">{initials}</span>
      <span className="receivable-copy">
        <strong className="receivable-name">{clientName}</strong>
        <span className="receivable-meta">
          {client?.phone ? <span className="mono">{formatPhone(client.phone)}</span> : null}
          <span className="mono">{formatDay(order.day)}</span>
          {late ? <span className="receivable-chip">atrasada</span> : null}
        </span>
      </span>
      <span className="receivable-amount"><small>falta</small><strong className="mono">{formatReais(remaining)}</strong></span>
    </Link>
  );
}
