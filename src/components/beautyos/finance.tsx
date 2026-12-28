import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, Section, SubmitButton, closeDialog } from "./ui";
import { formatDay, formatReais, orderPaid, orderTotal, paymentMethodLabel, shiftDay, todayIso, type Payment } from "@/lib/beautyos-data";

function money(raw: string) {
  return Math.round(Number(raw.replace(/\./g, "").replace(",", ".")) * 100);
}

export function FinancePage() {
  const { payables, addPayable, settlePayable } = useOrkia();
  const [filter, setFilter] = useState<"abertos" | "atrasado" | "semana" | "pago" | "todos">("abertos");
  const today = todayIso();
  const week = shiftDay(today, 7);
  const rows = payables.filter((item) => {
    if (filter === "todos") return true;
    if (filter === "pago") return Boolean(item.paidOn);
    if (filter === "abertos") return !item.paidOn;
    if (item.paidOn) return false;
    if (filter === "atrasado") return item.dueOn < today;
    return item.dueOn <= week;
  });
  return <Panel title="Contas a pagar"><div className="desk"><div className="desk-bar">{(["abertos", "atrasado", "semana", "pago", "todos"] as const).map((item) => <button type="button" key={item} className={filter === item ? "btn" : "btn quiet"} onClick={() => setFilter(item)}>{item === "abertos" ? "Abertas" : item === "atrasado" ? "Atrasadas" : item === "semana" ? "Na semana" : item === "pago" ? "Pagas" : "Todas"}</button>)}<Modal label="Novo título" title="Conta a pagar" tone="navy"><form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); addPayable({ description: String(form.get("description") ?? ""), partyName: String(form.get("party") ?? ""), dueOn: String(form.get("due") ?? today), amountCents: money(String(form.get("amount") ?? "0")), chartName: String(form.get("chart") ?? "Outros") }); closeDialog(event.currentTarget); toast.success("Conta a pagar criada."); }}><label>Descrição<input name="description" required /></label><label>Fornecedor ou favorecido<input name="party" required /></label><div className="split"><label>Vencimento<input name="due" type="date" defaultValue={today} required /></label><label>Valor<input name="amount" inputMode="decimal" defaultValue="0,00" required /></label></div><label>Plano de contas<input name="chart" defaultValue="Despesas operacionais" required /></label><SubmitButton label="Salvar título" /></form></Modal><span className="badge bg-secondary-lt">{rows.length} · {formatReais(rows.reduce((sum, item) => sum + item.amountCents, 0))}</span></div><div className="queue" style={{ overflowX: "auto" }}>{rows.length === 0 ? <EmptyState>Nenhuma conta neste filtro.</EmptyState> : <table><thead><tr><th>Vencimento</th><th>Fornecedor</th><th>Nota</th><th>Plano</th><th>Parcela</th><th>Valor</th><th>Situação</th><th>Ação</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td className="mono">{formatDay(item.dueOn)}</td><td>{item.partyName}</td><td>{item.description}</td><td>{item.chartName}</td><td>{item.installment}</td><td className="mono">{formatReais(item.amountCents)}</td><td>{item.paidOn ? `Paga em ${formatDay(item.paidOn)}` : item.dueOn < today ? "Atrasada" : item.dueOn <= week ? "Na semana" : "Aberta"}</td><td>{item.paidOn ? paymentMethodLabel(item.method ?? "outros") : <Modal label="Pagar" title={`Pagar · ${item.partyName}`} tone="blue"><form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); settlePayable(item.id, String(form.get("method") ?? "pix") as Payment["method"]); closeDialog(event.currentTarget); toast.success("Título baixado."); }}><label>Forma<select name="method" defaultValue="pix"><option value="pix">Pix</option><option value="dinheiro">Dinheiro</option><option value="debito">Débito</option><option value="credito">Crédito</option><option value="outros">Outros</option></select></label><SubmitButton label="Confirmar pagamento" /></form></Modal>}</td></tr>)}</tbody></table>}</div></div></Panel>;
}

export function ReceivablesPage() {
  const { orders } = useOrkia();
  const rows = orders.filter((order) => order.kind === "cliente" && orderTotal(order) - orderPaid(order) > 0);
  const total = rows.reduce((sum, order) => sum + orderTotal(order) - orderPaid(order), 0);
  return <Panel title="Contas a receber"><div className="desk"><div className="desk-bar"><span className="day-label mono">Saldo de clientes</span><span className="badge bg-orange-lt text-orange">{formatReais(total)}</span></div><div className="queue" style={{ overflowX: "auto" }}>{rows.length === 0 ? <EmptyState>Nenhum valor a receber.</EmptyState> : <table><thead><tr><th>Cliente</th><th>Dia</th><th>Total</th><th>Pago</th><th>Falta</th><th /></tr></thead><tbody>{rows.map((order) => <tr key={order.id}><td>{order.clientName}</td><td className="mono">{formatDay(order.day)}</td><td className="mono">{formatReais(orderTotal(order))}</td><td className="mono">{formatReais(orderPaid(order))}</td><td className="mono">{formatReais(orderTotal(order) - orderPaid(order))}</td><td><Link to="/comandas/$id" params={{ id: order.id }}>Receber</Link></td></tr>)}</tbody></table>}</div></div></Panel>;
}

export function BanksPage() {
  const [banks, setBanks] = useState([{ id: "b1", name: "Conta principal", institution: "Banco do Brasil", kind: "corrente", opening: 125000 }, { id: "b2", name: "Reserva", institution: "Nubank", kind: "poupanca", opening: 300000 }]);
  return <Panel title="Bancos"><div className="desk"><div className="desk-bar"><Modal label="Novo banco" title="Conta bancária" tone="blue"><form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); setBanks((current) => [...current, { id: `b-${Date.now()}`, name: String(form.get("name") ?? ""), institution: String(form.get("institution") ?? ""), kind: "corrente", opening: money(String(form.get("opening") ?? "0")) }]); closeDialog(event.currentTarget); toast.success("Conta bancária salva."); }}><label>Nome<input name="name" required /></label><label>Instituição<input name="institution" required /></label><label>Saldo inicial<input name="opening" inputMode="decimal" defaultValue="0,00" /></label><SubmitButton label="Salvar" /></form></Modal></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Conta</th><th>Instituição</th><th>Tipo</th><th>Saldo inicial</th></tr></thead><tbody>{banks.map((bank) => <tr key={bank.id}><td>{bank.name}</td><td>{bank.institution}</td><td>{bank.kind}</td><td className="mono">{formatReais(bank.opening)}</td></tr>)}</tbody></table></div></div></Panel>;
}

export function CardsPage() {
  const [cards, setCards] = useState([{ id: "card1", name: "Cartão da casa", institution: "Banco do Brasil", limit: 500000, closing: 25, due: 5 }, { id: "card2", name: "Cartão reserva", institution: "Nubank", limit: 250000, closing: 20, due: 1 }]);
  return <Panel title="Cartões"><div className="desk"><div className="desk-bar"><Modal label="Novo cartão" title="Cartão de crédito" tone="blue"><form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); setCards((current) => [...current, { id: `card-${Date.now()}`, name: String(form.get("name") ?? ""), institution: String(form.get("institution") ?? ""), limit: money(String(form.get("limit") ?? "0")), closing: Number(form.get("closing") ?? 25), due: Number(form.get("due") ?? 5) }]); closeDialog(event.currentTarget); toast.success("Cartão salvo."); }}><label>Nome<input name="name" required /></label><label>Instituição<input name="institution" required /></label><label>Limite<input name="limit" inputMode="decimal" defaultValue="0,00" /></label><div className="split"><label>Fechamento<input name="closing" type="number" min="1" max="31" defaultValue="25" /></label><label>Vencimento<input name="due" type="number" min="1" max="31" defaultValue="5" /></label></div><SubmitButton label="Salvar" /></form></Modal></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Cartão</th><th>Instituição</th><th>Limite</th><th>Fecha</th><th>Vence</th></tr></thead><tbody>{cards.map((card) => <tr key={card.id}><td>{card.name}</td><td>{card.institution}</td><td className="mono">{formatReais(card.limit)}</td><td>dia {card.closing}</td><td>dia {card.due}</td></tr>)}</tbody></table></div></div></Panel>;
}

export function ChartOfAccountsPage() {
  const rows = [{ code: "1", name: "Receitas", group: "DRE", synthetic: "Receita operacional" }, { code: "2", name: "Despesas operacionais", group: "DRE", synthetic: "Custos da casa" }, { code: "2.1", name: "Estoque", group: "DRE", synthetic: "Custos da casa" }, { code: "2.2", name: "Ocupação", group: "DRE", synthetic: "Despesas fixas" }, { code: "3", name: "Bancos", group: "DFC", synthetic: "Disponibilidades" }];
  return <Panel title="Plano de contas"><div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Código</th><th>Nome</th><th>Sintética</th><th>Grupo</th></tr></thead><tbody>{rows.map((row) => <tr key={row.code}><td>{row.code}</td><td>{row.name}</td><td>{row.synthetic}</td><td>{row.group}</td></tr>)}</tbody></table></div></div></Panel>;
}

export function CashFlowPage() {
  const { orders, payables } = useOrkia();
  const days = Array.from({ length: 7 }, (_, index) => shiftDay(todayIso(), index - 3));
  return <Panel title="Fluxo de caixa"><div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Dia</th><th>Entradas</th><th>Saídas previstas</th><th>Saldo</th></tr></thead><tbody>{days.map((day) => { const incoming = orders.filter((order) => order.day === day).reduce((sum, order) => sum + orderPaid(order), 0); const outgoing = payables.filter((item) => item.dueOn === day && !item.paidOn).reduce((sum, item) => sum + item.amountCents, 0); return <tr key={day}><td className="mono">{formatDay(day)}</td><td className="mono">{formatReais(incoming)}</td><td className="mono">{formatReais(outgoing)}</td><td className="mono">{formatReais(incoming - outgoing)}</td></tr>; })}</tbody></table></div></div></Panel>;
}
