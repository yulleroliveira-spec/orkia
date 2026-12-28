import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, StatusBadge, SubmitButton, closeDialog } from "./ui";
import { formatDay, formatReais, orderPaid, orderTotal, todayIso } from "@/lib/beautyos-data";
import { AlertCard } from "./inicio/alert-card";
import { CountUp } from "./inicio/count-up";
import { EmptyAgenda } from "./inicio/empty-agenda";
import { KpiCard } from "./inicio/kpi-card";
import { ReceivableRow } from "./inicio/receivable-row";

export function DashboardPage() {
  const { user, clients, appointments, orders, cloudReady } = useOrkia();
  const today = todayIso();
  const todayAppointments = appointments.filter((item) => item.day === today && item.kind === "horario");
  const receivables = orders.filter((order) => order.kind === "cliente" && orderTotal(order) - orderPaid(order) > 0);
  const dueTotal = receivables.reduce((sum, order) => sum + Math.max(0, orderTotal(order) - orderPaid(order)), 0);
  const lateReceivables = receivables.filter((order) => order.day < today);
  const lateDueTotal = lateReceivables.reduce((sum, order) => sum + Math.max(0, orderTotal(order) - orderPaid(order)), 0);
  const queueOrder = receivables[0];
  const firstName = user.name.split(/\s+/)[0] ?? user.name;
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "America/Sao_Paulo" }).format(new Date()));
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const date = new Date(`${today}T12:00:00Z`);
  const weekday = date.toLocaleDateString("pt-BR", { weekday: "long", timeZone: "UTC" }).replace("-feira", "");
  const longDay = date.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
  const dateLabel = `${weekday} · ${longDay}`.toLocaleUpperCase("pt-BR");
  const loading = !cloudReady;

  const rulesForm = (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        closeDialog(event.currentTarget);
        toast.success("Regras salvas.");
      }}
    >
      <label>
        Comissão de quem indicou (%)
        <input name="referral" type="number" min="0" max="100" defaultValue="10" required />
      </label>
      <label>
        Consumo do profissional (% do preço de venda)
        <input name="consumption" type="number" min="0" max="100" defaultValue="30" required />
      </label>
      <label>
        Desconto do serviço entre profissionais (%)
        <input name="discount" type="number" min="0" max="100" defaultValue="20" required />
      </label>
      <label>
        Taxa de cartão abatida da comissão (%)
        <input name="card" type="number" min="0" max="100" defaultValue="50" required />
      </label>
      <SubmitButton label="Salvar regras" />
    </form>
  );

  return (
    <Panel title="Início">
      <div className="home-dashboard">
        <header className="home-header rise">
          <div className="home-header-copy">
            <span className="home-date">{dateLabel}</span>
            <h1 className="home-greeting font-display">{greeting}, {firstName}</h1>
          </div>
          <div className="home-header-actions">
            {user.role === "administrador" ? <div className="home-rules home-rules-desktop"><Modal label="Regras da casa" title="Regras da casa" tone="navy">{rulesForm}</Modal></div> : null}
            <Link className="btn btn-primary home-new sheen" to="/agenda"><Plus size={18} strokeWidth={2} aria-hidden="true" />Novo horário</Link>
          </div>
        </header>

        <section className="home-kpis" aria-label="Resumo do dia">
          <KpiCard
            delay="d1"
            label={<><span className="pulse home-pulse" aria-hidden="true" />Horários hoje</>}
            support={todayAppointments.length === 0 ? "Agenda livre por enquanto" : `${todayAppointments.length} atendimentos`}
          >
            <CountUp value={todayAppointments.length} loading={loading} />
          </KpiCard>
          <KpiCard delay="d2" label="A receber" support={`${receivables.length} comandas em aberto`}>
            <span className="home-money"><span className="home-currency font-display" aria-hidden="true">R$</span><CountUp value={dueTotal / 100} money loading={loading} /></span>
          </KpiCard>
          <AlertCard count={lateReceivables.length} total={lateDueTotal} loading={loading} />
        </section>

        <Link className="btn btn-primary home-new sheen home-new-mobile" to="/agenda"><Plus size={18} strokeWidth={2} aria-hidden="true" />Novo horário</Link>

        <div className="home-main-grid">
          <div className="home-left-column">
            <section className="home-card home-agenda rise d2">
              <div className="home-section-head">
                <h2 className="font-display">Agenda de hoje</h2>
                <Link className="home-section-link" to="/agenda">Abrir agenda →</Link>
              </div>
              {todayAppointments.length === 0 ? <EmptyAgenda /> : (
                <div className="home-appointments">
                  {todayAppointments.map((item) => (
                    <div className="home-appointment" key={item.id}>
                      <strong className="home-appointment-time mono">{item.start}</strong>
                      <span className="home-appointment-main"><strong>{item.clientName}</strong><span>{item.serviceName}</span></span>
                      <StatusBadge status={item.status} />
                      {item.orderId ? <Link className="home-appointment-order" to="/comandas/$id" params={{ id: item.orderId }}>Comanda</Link> : null}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="home-card home-queue rise d3">
              <div className="home-section-head">
                <div className="home-queue-title">
                  <span className="home-queue-eyebrow">NA FILA</span>
                  <h2 className="font-display">{queueOrder?.clientName || "Sem nome"}</h2>
                </div>
                <Link className="home-section-link" to="/comandas">Abrir a fila →</Link>
              </div>
              {queueOrder ? (
                <Link className="home-queue-line" to="/comandas/$id" params={{ id: queueOrder.id }}>
                  <span className="home-queue-date mono">{formatDay(queueOrder.day)}</span>
                  <span className="home-queue-value mono">{formatReais(orderTotal(queueOrder))}</span>
                  <span className="home-queue-chip">falta {formatReais(orderTotal(queueOrder) - orderPaid(queueOrder))}</span>
                </Link>
              ) : <EmptyState>Nenhuma comanda na fila.</EmptyState>}
            </section>
          </div>

          <section className="home-card home-receivables rise d3">
            <div className="home-section-head">
              <h2 className="font-display">A receber <span className="home-receivable-total-desktop mono">{formatReais(dueTotal)}</span></h2>
              <span className="home-receivable-count-desktop">{receivables.length} comandas</span>
              <span className="home-receivable-count-mobile">{receivables.length} comandas · {formatReais(dueTotal)}</span>
            </div>
            {receivables.length === 0 ? <EmptyState>Nenhum valor pendente.</EmptyState> : (
              <div className="home-receivables-list">
                {receivables.slice(0, 6).map((order) => <ReceivableRow key={order.id} order={order} client={clients.find((client) => client.id === order.clientId)} today={today} />)}
              </div>
            )}
          </section>
        </div>

        {user.role === "administrador" ? <div className="home-rules home-rules-mobile"><Modal label="Regras da casa" title="Regras da casa" tone="navy">{rulesForm}</Modal></div> : null}
      </div>
    </Panel>
  );
}
