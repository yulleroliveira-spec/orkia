import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, Section, StatusBadge, SubmitButton, closeDialog } from "./ui";
import { formatDay, formatPhone, formatReais, orderPaid, orderTotal, todayIso } from "@/lib/beautyos-data";

export function DashboardPage() {
  const { user, clients, products, appointments, orders, clientPackages } = useOrkia();
  const today = todayIso();
  const todayAppointments = appointments.filter((item) => item.day === today && item.kind === "horario");
  const onFloor = todayAppointments.filter((item) => item.status === "chegou" || item.status === "em_atendimento");
  const receivables = orders.filter((order) => order.kind === "cliente" && orderTotal(order) - orderPaid(order) > 0);
  const dueTotal = receivables.reduce((sum, order) => sum + Math.max(0, orderTotal(order) - orderPaid(order)), 0);
  const lowStock = products.filter((product) => product.active && product.minQty > 0 && product.balance <= product.minQty);
  const birthdays = clients.filter((client) => client.birthDate?.slice(5) === today.slice(5));
  const received = orders.reduce((sum, order) => sum + orderPaid(order), 0);
  const lateClients = clients.filter((client) => client.lastVisit && client.lastVisit < today && !client.fromOutside);

  return (
    <Panel title="Início">
      <div className="desk">
        <div className="desk-bar">
          <span className="day-label mono">{formatDay(today)}</span>
          <span className="badge bg-secondary-lt">{todayAppointments.length} horários</span>
          {receivables.length > 0 ? (
            <Link className="badge bg-orange-lt text-orange" to="/financeiro/receber">
              A receber {formatReais(dueTotal)}
            </Link>
          ) : null}
          {birthdays.length > 0 ? (
            <Link className="badge bg-orange-lt text-orange" to="/aniversariantes">
              {birthdays.length} aniversário{birthdays.length === 1 ? "" : "s"} hoje
            </Link>
          ) : null}
          <Link className="btn btn-primary" to="/agenda">
            Abrir agenda
          </Link>
          {user.role === "administrador" ? (
            <Modal label="Regras da casa" title="Regras da casa" tone="navy">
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
            </Modal>
          ) : null}
        </div>

        <div className="row row-deck row-cards mb-3">
          <div className="col-sm-6 col-lg-3">
            <div className="card lift"><div className="card-body"><div className="subheader">Recebido hoje</div><div className="h1 mb-1">{formatReais(received)}</div><div className="text-secondary">{orders.length} comandas no dia</div></div></div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="card lift"><div className="card-body"><div className="subheader">Na casa</div><div className="h1 mb-1">{onFloor.length}</div><div className="text-secondary">chegou ou em atendimento</div></div></div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="card lift"><div className="card-body"><div className="subheader">A receber</div><div className="h1 mb-1">{formatReais(dueTotal)}</div><div className="text-secondary">{receivables.length} comandas com falta</div></div></div>
          </div>
          <div className="col-sm-6 col-lg-3">
            <div className="card lift"><div className="card-body"><div className="subheader">Pacotes ativos</div><div className="h1 mb-1">{clientPackages.filter((item) => item.status === "ativa").length}</div><div className="text-secondary">créditos e próximas idas</div></div></div>
          </div>
        </div>

        {onFloor.length > 0 ? (
          <div className="desk-floor">
            <span className="label">Na casa</span>
            {onFloor.map((item) => (
              <Link key={item.id} className="badge bg-green-lt text-green" to="/comandas/$id" params={{ id: item.orderId ?? "" }}>
                {item.status === "chegou" ? "Chegou" : "Em atendimento"} · {item.start} · {item.clientName}
              </Link>
            ))}
          </div>
        ) : null}

        <Section title="Agenda de hoje" meta={<Link to="/agenda">Abrir grade</Link>}>
          {todayAppointments.length === 0 ? <EmptyState>Nenhum horário ainda hoje.</EmptyState> : null}
          {todayAppointments.map((item) => (
            <div className="queue-row" key={item.id}>
              <strong className="mono">{item.start}</strong>
              <span>{item.clientName}</span>
              <span>{item.serviceName}</span>
              <StatusBadge status={item.status} />
              {item.orderId ? <Link to="/comandas/$id" params={{ id: item.orderId }}>Comanda</Link> : null}
            </div>
          ))}
        </Section>

        <div className="row row-deck row-cards">
          <div className="col-lg-6">
            <Section title={`A receber · ${formatReais(dueTotal)}`} meta={<Link to="/financeiro/receber">Ver todas</Link>}>
              {receivables.length === 0 ? <EmptyState>Nenhum valor pendente.</EmptyState> : null}
              {receivables.slice(0, 6).map((order) => (
                <div className="queue-row" key={order.id}>
                  <Link to="/comandas/$id" params={{ id: order.id }}>{order.clientName}</Link>
                  <span className="mono">{formatDay(order.day)}</span>
                  <span className="badge bg-orange-lt text-orange">falta {formatReais(orderTotal(order) - orderPaid(order))}</span>
                </div>
              ))}
            </Section>
          </div>
          <div className="col-lg-6">
            <Section title="Estoque no mínimo" meta={<Link to="/produtos">Lista</Link>}>
              {lowStock.length === 0 ? <EmptyState>Nenhum produto no mínimo.</EmptyState> : null}
              {lowStock.map((product) => (
                <div className="queue-row" key={product.id}>
                  <Link to="/produtos/$id" params={{ id: product.id }}>{product.name}</Link>
                  <span>saldo {product.balance}</span>
                  <span>mín. {product.minQty}</span>
                  <span>{product.supplierName}</span>
                </div>
              ))}
            </Section>
          </div>
        </div>

        <Section title="Passou da volta" meta={<Link to="/volta">Registro</Link>}>
          {lateClients.length === 0 ? <EmptyState>Nenhum cliente com retorno pendente.</EmptyState> : null}
          {lateClients.slice(0, 5).map((client) => (
            <div className="queue-row" key={client.id}>
              <Link to="/clientes/$id" params={{ id: client.id }}>{client.name}</Link>
              <span className="mono">{formatPhone(client.phone)}</span>
              <span>última visita {client.lastVisit ? formatDay(client.lastVisit) : "—"}</span>
              <Link to="/agenda">Agendar</Link>
            </div>
          ))}
        </Section>
      </div>
    </Panel>
  );
}
