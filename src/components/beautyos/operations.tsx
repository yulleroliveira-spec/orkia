import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, Section, SubmitButton, closeDialog } from "./ui";
import {
  formatDay,
  formatPhone,
  formatReais,
  orderPaid,
  orderTotal,
  paymentMethodLabel,
  shiftDay,
  todayIso,
  type Order,
  type Payment,
} from "@/lib/beautyos-data";
import { commissionCents } from "@/lib/beautyos-rules";

function moneyInput(raw: string) {
  return Math.round(Number(raw.replace(/\./g, "").replace(",", ".")) * 100);
}

function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) return <EmptyState>Nenhuma comanda neste filtro.</EmptyState>;
  return (
    <table>
      <thead><tr><th>Dia</th><th>Quem</th><th>Tipo</th><th>Estado</th><th>Total</th><th>Pago</th><th>Falta</th><th /></tr></thead>
      <tbody>
        {orders.map((order) => {
          const total = orderTotal(order);
          const paid = orderPaid(order);
          const gap = total - paid;
          return (
            <tr key={order.id}>
              <td className="mono">{formatDay(order.day)}</td>
              <td><strong>{order.clientName}</strong>{order.incomplete ? <div>Cadastro pendente</div> : null}</td>
              <td>{order.kind === "consumo" ? "Consumo" : "Cliente"}</td>
              <td><span className={`badge ${order.status === "fechada" ? "bg-green-lt text-green" : "bg-orange-lt text-orange"}`}>{order.status === "fechada" ? "Fechada" : "Aberta"}</span></td>
              <td className="mono">{formatReais(total)}</td>
              <td className="mono">{formatReais(paid)}</td>
              <td>{gap > 0 ? formatReais(gap) : gap < 0 ? `crédito ${formatReais(-gap)}` : "—"}</td>
              <td><Link to="/comandas/$id" params={{ id: order.id }}>Abrir</Link></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function OrdersPage({ view, day = todayIso() }: { view: "dia" | "abertas" | "historico"; day?: string | undefined }) {
  const { clients, orders, openOrder } = useOrkia();
  const rows = orders.filter((order) => {
    if (view === "dia") return order.day === day;
    if (view === "abertas") return order.status === "aberta";
    return order.status === "fechada";
  });
  return (
    <Panel title="Comandas">
      <div className="desk">
        <div className="desk-bar">
          <Link className={view === "dia" ? "btn" : "btn quiet"} to="/comandas" search={{ lista: "dia", dia: day }}>Do dia</Link>
          <Link className={view === "abertas" ? "btn" : "btn quiet"} to="/comandas" search={{ lista: "abertas" }}>Abertas</Link>
          <Link className={view === "historico" ? "btn" : "btn quiet"} to="/comandas" search={{ lista: "historico" }}>Histórico</Link>
          {view === "dia" ? (
            <>
              <Link className="btn btn-outline" to="/comandas" search={{ lista: "dia", dia: shiftDay(day, -1) }}>←</Link>
              <span className="day-label mono">{formatDay(day)}</span>
              <Link className="btn btn-outline" to="/comandas" search={{ lista: "dia", dia: shiftDay(day, 1) }}>→</Link>
              <Link className="btn btn-outline" to="/agenda" search={{ dia: day }}>Agenda</Link>
              <Modal label="Nova comanda" title="Abrir comanda do dia" tone="blue">
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    const form = new FormData(event.currentTarget);
                    try {
                      const order = openOrder(String(form.get("client") ?? ""), day);
                      closeDialog(event.currentTarget);
                      toast.success(`Comanda de ${order.clientName} pronta.`);
                    } catch (error) {
                      toast.error(error instanceof Error ? error.message : "Não foi possível abrir.");
                    }
                  }}
                >
                  <label>Cliente
                    <select name="client" required defaultValue="">
                      <option value="" disabled>Escolha</option>
                      {clients.filter((client) => client.active).map((client) => <option key={client.id} value={client.id}>{client.name} · {formatPhone(client.phone)}</option>)}
                    </select>
                  </label>
                  <SubmitButton label="Abrir" />
                </form>
              </Modal>
            </>
          ) : null}
          <span className="badge bg-secondary-lt">{rows.length}</span>
        </div>
        <div className="queue" style={{ overflowX: "auto" }}><OrdersTable orders={rows} /></div>
      </div>
    </Panel>
  );
}

export function OrderDetailPage({ id }: { id: string }) {
  const { orders, services, products, professionals, addOrderLine, addPayment, closeOrder, reopenOrder } = useOrkia();
  const order = orders.find((item) => item.id === id);
  if (!order) {
    return <Panel title="Comanda"><div className="alert alert-warning">Comanda não encontrada. <Link to="/comandas" search={{ lista: "dia" }}>Voltar para a lista</Link></div></Panel>;
  }
  const total = orderTotal(order);
  const paid = orderPaid(order);
  const missing = total - paid;

  function addService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const service = services.find((item) => item.id === String(form.get("service")));
    const professional = professionals.find((item) => item.id === String(form.get("professional")));
    if (!service || !professional) return;
    addOrderLine(id, { kind: "servico", name: service.name, qty: 1, unitCents: service.priceCents, professionalId: professional.id, professionalName: professional.name });
    closeDialog(event.currentTarget);
    toast.success("Serviço incluído. Ligue a linha a um horário antes de fechar.");
  }

  return (
    <Panel title={`Comanda · ${order.clientName}`}>
      <div className="order-desk">
        <div className="order-hero">
          <div className="order-hero-main">
            <h2>{order.clientName}</h2>
            <p className="meta">{formatDay(order.day)} · {order.kind === "consumo" ? "Consumo interno" : "Atendimento"}</p>
            <div className="order-chips">
              <span className={`badge ${order.status === "fechada" ? "bg-green-lt text-green" : "bg-orange-lt text-orange"}`}>{order.status === "fechada" ? "Fechada" : "Aberta"}</span>
              {missing > 0 ? <span className="badge bg-red-lt text-red">falta {formatReais(missing)}</span> : <span className="badge bg-green-lt text-green">pagamento completo</span>}
            </div>
          </div>
          <div className="order-hero-side">
            <div className="subheader">Total</div>
            <div className="h1">{formatReais(total)}</div>
            <div className="text-secondary">Pago {formatReais(paid)}</div>
          </div>
        </div>

        <div className="desk-bar">
          <Modal label="Incluir serviço" title="Incluir serviço" tone="blue">
            <form onSubmit={addService}>
              <label>Serviço<select name="service" required defaultValue=""><option value="" disabled>Escolha</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name} · {formatReais(service.priceCents)}</option>)}</select></label>
              <label>Profissional<select name="professional" required defaultValue=""><option value="" disabled>Escolha</option>{professionals.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label>
              <SubmitButton label="Incluir" />
            </form>
          </Modal>
          <Modal label="Incluir produto" title="Incluir produto" tone="teal">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const product = products.find((item) => item.id === String(form.get("product")));
                if (!product) return;
                const qty = Number(form.get("qty") ?? 1);
                addOrderLine(order.id, { kind: "produto", name: product.name, qty, unitCents: product.salePriceCents });
                closeDialog(event.currentTarget);
                toast.success("Produto incluído.");
              }}
            >
              <label>Produto<select name="product" required defaultValue=""><option value="" disabled>Escolha</option>{products.filter((product) => product.sellsToClient).map((product) => <option key={product.id} value={product.id}>{product.name} · {formatReais(product.salePriceCents)}</option>)}</select></label>
              <label>Quantidade<input name="qty" type="number" min="1" defaultValue="1" required /></label>
              <SubmitButton label="Incluir" />
            </form>
          </Modal>
          <Modal label="Receber" title="Receber na comanda" tone="blue">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const amount = moneyInput(String(form.get("amount") ?? "0"));
                if (amount <= 0) { toast.error("Informe um valor maior que zero."); return; }
                addPayment(order.id, String(form.get("method") ?? "pix") as Payment["method"], amount);
                closeDialog(event.currentTarget);
                toast.success("Pagamento lançado.");
              }}
            >
              <label>Forma<select name="method" defaultValue="pix"><option value="dinheiro">Dinheiro</option><option value="pix">Pix</option><option value="debito">Débito</option><option value="credito">Crédito</option><option value="outros">Outros</option></select></label>
              <label>Valor<input name="amount" inputMode="decimal" defaultValue={(Math.max(0, missing) / 100).toFixed(2).replace(".", ",")} required /></label>
              <SubmitButton label="Lançar pagamento" />
            </form>
          </Modal>
          {order.status === "aberta" ? (
            <button
              type="button"
              className="btn btn-dark"
              onClick={() => {
                const issue = closeOrder(order.id);
                if (issue) toast.error(issue);
                else toast.success("Comanda fechada.");
              }}
            >Fechar comanda</button>
          ) : <button type="button" className="btn btn-outline" onClick={() => { reopenOrder(order.id); toast.success("Comanda reaberta."); }}>Reabrir</button>}
        </div>

        <Section title="Itens" meta={`${order.lines.length} linhas`}>
          {order.lines.length === 0 ? <EmptyState>Nenhum item ainda.</EmptyState> : (
            <table>
              <thead><tr><th>Item</th><th>Tipo</th><th>Profissional</th><th>Qtd</th><th>Valor</th><th>Agenda</th></tr></thead>
              <tbody>{order.lines.map((line) => <tr key={line.id}><td>{line.name}</td><td>{line.kind}</td><td>{line.professionalName ?? "—"}</td><td>{line.qty}</td><td className="mono">{formatReais(line.unitCents * line.qty)}</td><td>{line.kind === "servico" ? (line.appointmentId ? "ligado" : "falta horário") : "—"}</td></tr>)}</tbody>
            </table>
          )}
        </Section>

        <Section title="Pagamentos" meta={formatReais(paid)}>
          {order.payments.length === 0 ? <EmptyState>Nenhum pagamento lançado.</EmptyState> : null}
          {order.payments.map((payment) => <div className="queue-row" key={payment.id}><strong>{paymentMethodLabel(payment.method)}</strong><span className="mono">{formatReais(payment.amountCents)}</span>{payment.feeCents > 0 ? <span>taxa {formatReais(payment.feeCents)}</span> : null}</div>)}
        </Section>
      </div>
    </Panel>
  );
}

export function CashPage() {
  const { orders } = useOrkia();
  const today = todayIso();
  const payments = orders.filter((order) => order.day === today).flatMap((order) => order.payments.map((payment) => ({ ...payment, order })));
  const total = payments.reduce((sum, payment) => sum + payment.amountCents, 0);
  const fees = payments.reduce((sum, payment) => sum + payment.feeCents, 0);
  const methods = ["dinheiro", "pix", "debito", "credito", "outros"] as const;
  return (
    <Panel title="Caixa">
      <div className="desk">
        <div className="desk-bar"><span className="day-label mono">{formatDay(today)}</span><span className="badge bg-green-lt text-green">Recebido {formatReais(total)}</span><span className="badge bg-secondary-lt">Taxas {formatReais(fees)}</span></div>
        <div className="row row-deck row-cards mb-3">
          {methods.map((method) => {
            const amount = payments.filter((payment) => payment.method === method).reduce((sum, payment) => sum + payment.amountCents, 0);
            return <div className="col-sm-6 col-lg" key={method}><div className="card lift"><div className="card-body"><div className="subheader">{paymentMethodLabel(method)}</div><div className="h2 mb-0">{formatReais(amount)}</div></div></div></div>;
          })}
        </div>
        <Section title="Movimentos do dia" meta={`${payments.length} lançamentos`}>
          {payments.length === 0 ? <EmptyState>Nenhum recebimento hoje.</EmptyState> : null}
          {payments.map((payment) => <div className="queue-row" key={payment.id}><Link to="/comandas/$id" params={{ id: payment.order.id }}>{payment.order.clientName}</Link><span>{paymentMethodLabel(payment.method)}</span><strong className="mono">{formatReais(payment.amountCents)}</strong></div>)}
        </Section>
      </div>
    </Panel>
  );
}

export function CommissionPage() {
  const { orders, professionals, services } = useOrkia();
  const rows = professionals.map((professional) => {
    const lines = orders.flatMap((order) => order.lines.filter((line) => line.professionalId === professional.id));
    const base = lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
    const commission = lines.reduce((sum, line) => {
      const service = services.find((item) => item.name === line.name);
      return sum + commissionCents(line.unitCents * line.qty, service?.commissionPercent ?? 0);
    }, 0);
    return { professional, base, commission, qty: lines.length };
  });
  return (
    <Panel title="Comissão">
      <div className="desk">
        <div className="desk-bar"><span className="day-label mono">{formatDay(todayIso())}</span><span className="badge bg-secondary-lt">Extrato por profissional</span></div>
        <div className="queue" style={{ overflowX: "auto" }}>
          <table><thead><tr><th>Profissional</th><th>Linhas</th><th>Base</th><th>Comissão</th><th>Líquido</th></tr></thead><tbody>
            {rows.map((row) => <tr key={row.professional.id}><td><strong>{row.professional.name}</strong></td><td>{row.qty}</td><td className="mono">{formatReais(row.base)}</td><td className="mono">{formatReais(row.commission)}</td><td className="mono">{formatReais(row.commission)}</td></tr>)}
          </tbody></table>
        </div>
        <p className="desk-hint">A comissão usa o valor da linha e o percentual do serviço. Venda de pacote e consumo interno seguem regras próprias.</p>
      </div>
    </Panel>
  );
}

export function WaitlistPage() {
  const { clients, services } = useOrkia();
  const [entries, setEntries] = useState([{ id: "w1", client: "Diego Martins", service: "Corte + Barba", day: todayIso(), note: "prefere depois das 16h" }]);
  return (
    <Panel title="Lista de espera">
      <div className="desk">
        <div className="desk-bar">
          <Modal label="Entrar na espera" title="Nova espera" tone="blue">
            <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); setEntries((current) => [...current, { id: `w-${Date.now()}`, client: String(form.get("client") ?? ""), service: String(form.get("service") ?? ""), day: String(form.get("day") ?? todayIso()), note: String(form.get("note") ?? "") }]); closeDialog(event.currentTarget); toast.success("Cliente colocado na espera."); }}>
              <label>Cliente<select name="client" required defaultValue=""><option value="" disabled>Escolha</option>{clients.map((client) => <option key={client.id} value={client.name}>{client.name}</option>)}</select></label>
              <label>Serviço<select name="service" required defaultValue=""><option value="" disabled>Escolha</option>{services.map((service) => <option key={service.id} value={service.name}>{service.name}</option>)}</select></label>
              <label>Dia<input name="day" type="date" defaultValue={todayIso()} required /></label>
              <label>Observação<input name="note" placeholder="Preferência de horário" /></label>
              <SubmitButton label="Salvar" />
            </form>
          </Modal>
          <span className="badge bg-secondary-lt">{entries.length} na fila</span>
        </div>
        <Section title="Fila da IA" meta="cancela sozinha depois da data">
          {entries.map((entry) => <div className="queue-row" key={entry.id}><strong>{entry.client}</strong><span>{entry.service}</span><span className="mono">{formatDay(entry.day)}</span><span>{entry.note}</span><button type="button" className="btn btn-outline" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}>Sair da espera</button></div>)}
        </Section>
      </div>
    </Panel>
  );
}

export function RemindersPage() {
  const { appointments } = useOrkia();
  const tomorrow = shiftDay(todayIso(), 1);
  const rows = appointments.filter((item) => item.day >= todayIso() && item.kind === "horario" && item.status !== "cancelado");
  return (
    <Panel title="Lembretes">
      <div className="desk">
        <div className="desk-bar"><span className="day-label mono">Próximos horários</span><span className="badge bg-secondary-lt">{rows.length}</span></div>
        <Section title="Confirmações e lembretes" meta={`próximo dia ${formatDay(tomorrow)}`}>
          {rows.length === 0 ? <EmptyState>Nenhum lembrete pendente.</EmptyState> : null}
          {rows.map((item) => <div className="queue-row" key={item.id}><strong className="mono">{formatDay(item.day)} · {item.start}</strong><span>{item.clientName}</span><span className="mono">{formatPhone(item.phone)}</span><span>{item.serviceName}</span><button type="button" className="btn btn-outline" onClick={() => toast.success("Lembrete marcado como enviado.")}>Marcar enviado</button></div>)}
        </Section>
      </div>
    </Panel>
  );
}
