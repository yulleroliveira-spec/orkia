import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useOrkia } from "./provider";
import { Panel } from "./shell";
import { EmptyState, Modal, Section, SubmitButton, closeDialog } from "./ui";
import { channelLabel, formatDay, formatPhone, formatReais, orderPaid, orderTotal, todayIso, type Client } from "@/lib/beautyos-data";

export function ClientsPage({ query = "", removed = false }: { query?: string | undefined; removed?: boolean }) {
  const { clients, addClient } = useOrkia();
  const needle = query.trim().toLowerCase();
  const rows = clients.filter((client) => {
    if (removed ? client.active : !client.active) return false;
    if (!needle) return true;
    return `${client.name} ${client.phone}`.toLowerCase().includes(needle);
  });
  return (
    <Panel title="Clientes">
      <div className="desk">
        <div className="desk-bar">
          <Modal label="Novo cliente" title="Novo cliente" tone="blue">
            <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const client = addClient({ name: String(form.get("name") ?? "").trim(), phone: String(form.get("phone") ?? "").trim(), email: String(form.get("email") ?? "").trim(), channel: String(form.get("channel") ?? "nao_informado") as Client["channel"], fromOutside: form.get("outside") === "1" }); closeDialog(event.currentTarget); toast.success(`${client.name} cadastrado.`); }}>
              <label>Nome<input name="name" required minLength={2} /></label>
              <label>Celular<input name="phone" required minLength={10} placeholder="11999999999" /></label>
              <label>E-mail<input name="email" type="email" /></label>
              <label>Como chegou<select name="channel" defaultValue="nao_informado"><option value="instagram">Instagram</option><option value="whatsapp">WhatsApp</option><option value="indicacao">Indicação</option><option value="porta">Porta</option><option value="google">Google</option><option value="nao_informado">Não informado</option></select></label>
              <label className="check"><input type="checkbox" name="outside" value="1" />Cliente de fora</label>
              <SubmitButton label="Cadastrar" />
            </form>
          </Modal>
          <Link className="btn btn-outline" to="/clientes/origem">Origem</Link>
          <Link className="btn btn-outline" to="/clientes" search={removed ? {} : { estado: "removidos" }}>{removed ? "Ativos" : "Removidos"}</Link>
          <form className="desk-bar" method="get" style={{ margin: 0, flex: "1 1 220px" }}>
            {removed ? <input type="hidden" name="estado" value="removidos" /> : null}
            <input name="q" defaultValue={query} placeholder="Nome ou celular" aria-label="Busca" />
            <button className="btn btn-outline" type="submit">Buscar</button>
          </form>
          <span className="badge bg-secondary-lt">{rows.length}</span>
        </div>
        <div className="queue" style={{ overflowX: "auto" }}>
          {rows.length === 0 ? <EmptyState>{removed ? "Nenhuma pessoa removida." : "Nenhum cliente neste filtro."}</EmptyState> : (
            <table><thead><tr><th>Nome</th><th>Celular</th><th>Canal</th><th>Marcas</th><th>Última visita</th><th /></tr></thead><tbody>
              {rows.map((client) => <tr key={client.id}><td>{client.name}</td><td>{formatPhone(client.phone)}</td><td>{channelLabel(client.channel)}</td><td>{[client.fromOutside ? "de fora" : "", client.incomplete ? "incompleto" : ""].filter(Boolean).join(" · ") || "—"}</td><td>{client.lastVisit ? formatDay(client.lastVisit) : "—"}</td><td><Link to="/clientes/$id" params={{ id: client.id }}>Abrir</Link></td></tr>)}
            </tbody></table>
          )}
        </div>
      </div>
    </Panel>
  );
}

export function ClientDetailPage({ id }: { id: string }) {
  const { clients, orders, appointments, clientPackages } = useOrkia();
  const client = clients.find((item) => item.id === id);
  if (!client) return <Panel title="Cliente"><div className="alert alert-warning">Cliente não encontrado. <Link to="/clientes">Voltar</Link></div></Panel>;
  const history = orders.filter((order) => order.clientId === client.id);
  const spent = history.reduce((sum, order) => sum + orderPaid(order), 0);
  const packages = clientPackages.filter((item) => item.clientId === client.id);
  const future = appointments.filter((item) => item.clientId === client.id && item.day >= todayIso());
  return (
    <Panel title={client.name}>
      <div className="desk">
        <div className="order-hero">
          <div className="order-hero-main"><h2>{client.name}</h2><p className="meta">{formatPhone(client.phone)} · {client.email || "sem e-mail"}</p><div className="order-chips"><span className="badge bg-secondary-lt">{channelLabel(client.channel)}</span>{client.fromOutside ? <span className="badge bg-yellow-lt text-yellow">De fora</span> : null}</div></div>
          <div className="order-hero-side"><div className="subheader">Já recebido</div><div className="h1">{formatReais(spent)}</div><div className="text-secondary">{history.length} comandas</div></div>
        </div>
        <div className="desk-bar"><Link className="btn btn-primary" to="/agenda">Novo horário</Link><Link className="btn btn-outline" to="/clientes">Voltar</Link></div>
        <div className="row row-deck row-cards">
          <div className="col-lg-6"><Section title="Pacotes" meta={`${packages.length}`}>
            {packages.length === 0 ? <EmptyState>Nenhum pacote desta pessoa.</EmptyState> : null}
            {packages.map((item) => <div className="queue-row" key={item.id}><Link to="/pacotes/vendidos/$id" params={{ id: item.id }}>{item.packageName}</Link><span>{item.used}/{item.total} usadas</span><span>{item.status}</span></div>)}
          </Section></div>
          <div className="col-lg-6"><Section title="Próximos horários" meta={`${future.length}`}>
            {future.length === 0 ? <EmptyState>Nenhum horário futuro.</EmptyState> : null}
            {future.map((item) => <div className="queue-row" key={item.id}><strong className="mono">{formatDay(item.day)} · {item.start}</strong><span>{item.serviceName}</span></div>)}
          </Section></div>
        </div>
        <Section title="Histórico de comandas" meta={formatReais(spent)}>
          {history.length === 0 ? <EmptyState>Nenhuma visita registrada.</EmptyState> : null}
          {history.map((order) => <div className="queue-row" key={order.id}><Link to="/comandas/$id" params={{ id: order.id }}>{formatDay(order.day)}</Link><span>{order.lines.map((line) => line.name).join(" · ")}</span><span className="mono">{formatReais(orderTotal(order))}</span><span>{order.status}</span></div>)}
        </Section>
      </div>
    </Panel>
  );
}

export function ClientOriginPage() {
  const { clients } = useOrkia();
  const channels = ["instagram", "whatsapp", "indicacao", "porta", "google", "nao_informado"] as const;
  return (
    <Panel title="Origem dos clientes">
      <div className="desk"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Canal</th><th>Clientes</th><th>Parte</th></tr></thead><tbody>{channels.map((channel) => { const qty = clients.filter((client) => client.channel === channel).length; return <tr key={channel}><td>{channelLabel(channel)}</td><td>{qty}</td><td>{clients.length ? Math.round((qty / clients.length) * 100) : 0}%</td></tr>; })}</tbody></table></div></div>
    </Panel>
  );
}

export function ServicesPage() {
  const { services, professionals, addService } = useOrkia();
  return (
    <Panel title="Serviços">
      <div className="desk">
        <div className="desk-bar">
          <Modal label="Novo serviço" title="Novo serviço" tone="blue">
            <form onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); const service = addService({ name: String(form.get("name") ?? ""), group: String(form.get("group") ?? ""), durationMin: Number(form.get("duration") ?? 30), priceCents: Math.round(Number(String(form.get("price") ?? "0").replace(",", ".")) * 100), commissionPercent: Number(form.get("commission") ?? 0), returnDays: Number(form.get("return") ?? 30) }); closeDialog(event.currentTarget); toast.success(`${service.name} cadastrado.`); }}>
              <label>Nome<input name="name" required /></label>
              <label>Grupo<input name="group" placeholder="Cabelo, Barba" /></label>
              <div className="split"><label>Tempo (min)<input name="duration" type="number" min="5" defaultValue="30" required /></label><label>Preço avulso<input name="price" inputMode="decimal" defaultValue="0,00" required /></label></div>
              <div className="split"><label>Comissão (%)<input name="commission" type="number" min="0" max="100" defaultValue="40" required /></label><label>Volta (dias)<input name="return" type="number" min="1" defaultValue="30" /></label></div>
              <SubmitButton label="Salvar serviço" />
            </form>
          </Modal>
          <Link className="btn btn-outline" to="/servicos/periodo">Venda, uso e avulso</Link><span className="badge bg-secondary-lt">{services.length}</span>
        </div>
        <div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Nome</th><th>Grupo</th><th>Tempo</th><th>Avulso</th><th>Comissão</th><th>Volta</th><th>Quem faz</th><th /></tr></thead><tbody>{services.map((service) => <tr key={service.id}><td>{service.name}</td><td>{service.group || "—"}</td><td>{service.durationMin} min</td><td className="mono">{formatReais(service.priceCents)}</td><td>{service.commissionPercent}%</td><td>{service.returnDays == null ? "sem volta" : `${service.returnDays} dias`}</td><td>{professionals.filter((person) => person.serviceIds.includes(service.id)).map((person) => person.nickname).join(", ")}</td><td><Link to="/servicos/$id" params={{ id: service.id }}>Abrir</Link></td></tr>)}</tbody></table></div>
      </div>
    </Panel>
  );
}

export function ServiceDetailPage({ id }: { id: string }) {
  const { services, professionals } = useOrkia();
  const service = services.find((item) => item.id === id);
  if (!service) return <Panel title="Serviço"><div className="alert alert-warning">Serviço não encontrado.</div></Panel>;
  return <Panel title={service.name}><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>{service.name}</h2><p className="meta">{service.group} · {service.durationMin} minutos</p></div><div className="order-hero-side"><div className="subheader">Preço avulso</div><div className="h1">{formatReais(service.priceCents)}</div><div className="text-secondary">Comissão {service.commissionPercent}%</div></div></div><Section title="Quem executa"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Profissional</th><th>Tempo</th><th>Valor</th><th>Comissão</th></tr></thead><tbody>{professionals.filter((person) => person.serviceIds.includes(service.id)).map((person) => <tr key={person.id}><td>{person.name}</td><td>{service.durationMin} min <span className="text-secondary">padrão</span></td><td className="mono">{formatReais(service.priceCents)} <span className="text-secondary">padrão</span></td><td>{service.commissionPercent}%</td></tr>)}</tbody></table></div></Section></div></Panel>;
}

export function ServicePeriodPage() {
  const { services, packages } = useOrkia();
  return <Panel title="Venda, uso e avulso"><div className="desk"><p className="desk-hint">Cada serviço tem um preço avulso. Dentro do pacote, o preço interno de cada ida é usado na comissão, sem cobrar o cliente de novo.</p><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Serviço</th><th>Avulso</th><th>Pacote</th><th>Preço interno</th><th>Diferença</th></tr></thead><tbody>{packages.flatMap((item) => item.items.map((line) => { const service = services.find((entry) => entry.name === line.name); return <tr key={`${item.id}-${line.name}`}><td>{line.name}</td><td>{service ? formatReais(service.priceCents) : "—"}</td><td>{item.name}</td><td className="mono">{formatReais(line.internalPriceCents)}</td><td>{service ? formatReais(line.internalPriceCents - service.priceCents) : "—"}</td></tr>; }))}</tbody></table></div></div></Panel>;
}

export function ProfessionalsPage() {
  const { professionals, services } = useOrkia();
  return <Panel title="Profissionais"><div className="desk"><div className="desk-bar"><span className="badge bg-secondary-lt">{professionals.length} ativos</span></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Nome</th><th>Celular</th><th>Serviços</th><th>Agenda</th><th /></tr></thead><tbody>{professionals.map((person) => <tr key={person.id}><td><span className="avatar avatar-sm me-2" style={{ background: person.color }} />{person.name}</td><td>{formatPhone(person.phone)}</td><td>{person.serviceIds.map((id) => services.find((service) => service.id === id)?.name).filter(Boolean).join(", ")}</td><td><span className="badge bg-green-lt text-green">ativa</span></td><td><Link to="/profissionais/$id" params={{ id: person.id }}>Abrir</Link></td></tr>)}</tbody></table></div></div></Panel>;
}

export function ProfessionalDetailPage({ id }: { id: string }) {
  const { professionals, services } = useOrkia();
  const person = professionals.find((item) => item.id === id);
  if (!person) return <Panel title="Profissional"><div className="alert alert-warning">Profissional não encontrado.</div></Panel>;
  return <Panel title={person.name}><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>{person.name}</h2><p className="meta">{formatPhone(person.phone)}</p></div><div className="order-hero-side"><div className="subheader">Serviços na ficha</div><div className="h1">{person.serviceIds.length}</div></div></div><Section title="Serviços, tempo e comissão"><table><thead><tr><th>Serviço</th><th>Tempo</th><th>Valor</th><th>Comissão</th></tr></thead><tbody>{services.filter((service) => person.serviceIds.includes(service.id)).map((service) => <tr key={service.id}><td>{service.name}</td><td>{service.durationMin} min</td><td className="mono">{formatReais(service.priceCents)}</td><td>{service.commissionPercent}%</td></tr>)}</tbody></table></Section><Section title="Horário fixo"><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Dia</th><th>Período 1</th><th>Período 2</th></tr></thead><tbody>{["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"].map((day, index) => <tr key={day}><td>{day}</td><td>{index === 5 ? "09:00–13:00" : "09:00–12:00"}</td><td>{index === 5 ? "—" : "13:00–19:00"}</td></tr>)}</tbody></table></div></Section></div></Panel>;
}

export function PackagesPage() {
  const { packages } = useOrkia();
  return <Panel title="Pacotes"><div className="desk"><div className="desk-bar"><Link className="btn btn-outline" to="/pacotes/vendidos">Vendidos</Link><Link className="btn btn-outline" to="/pacotes/relatorio">Relatório</Link><span className="badge bg-secondary-lt">{packages.length}</span></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Nome</th><th>Itens</th><th>Validade</th><th>Preço</th><th>Comissão da venda</th><th>Situação</th><th /></tr></thead><tbody>{packages.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.items.map((line) => `${line.qty} ${line.name}`).join(" · ")}</td><td>{item.validityDays} dias do primeiro uso</td><td className="mono">{formatReais(item.priceCents)}</td><td>{item.saleCommissionPercent}%</td><td><span className="badge bg-green-lt text-green">à venda</span></td><td><Link to="/pacotes/$id" params={{ id: item.id }}>Abrir</Link></td></tr>)}</tbody></table></div></div></Panel>;
}

export function PackageDetailPage({ id }: { id: string }) {
  const { packages } = useOrkia();
  const item = packages.find((entry) => entry.id === id);
  if (!item) return <Panel title="Pacote"><div className="alert alert-warning">Pacote não encontrado.</div></Panel>;
  return <Panel title={item.name}><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>{item.name}</h2><p className="meta">Validade de {item.validityDays} dias a partir do primeiro uso</p></div><div className="order-hero-side"><div className="subheader">Preço do pacote</div><div className="h1">{formatReais(item.priceCents)}</div></div></div><Section title="Itens e preços internos"><table><thead><tr><th>Item</th><th>Quantidade</th><th>Preço interno</th><th>Total</th></tr></thead><tbody>{item.items.map((line) => <tr key={line.name}><td>{line.name}</td><td>{line.qty}</td><td className="mono">{formatReais(line.internalPriceCents)}</td><td className="mono">{formatReais(line.internalPriceCents * line.qty)}</td></tr>)}</tbody></table></Section></div></Panel>;
}

export function SoldPackagesPage() {
  const { clientPackages } = useOrkia();
  return <Panel title="Pacotes vendidos"><div className="desk"><div className="desk-bar"><Link className="btn btn-outline" to="/pacotes">Catálogo</Link><span className="badge bg-secondary-lt">{clientPackages.length}</span></div><div className="queue" style={{ overflowX: "auto" }}><table><thead><tr><th>Cliente</th><th>Pacote</th><th>Usadas</th><th>Próxima ida</th><th>Situação</th><th>Pago</th><th /></tr></thead><tbody>{clientPackages.map((item) => <tr key={item.id}><td>{item.clientName}</td><td>{item.packageName}</td><td>{item.used}/{item.total}</td><td>{item.nextVisit ?? (item.status === "ativa" ? "falta agendar" : "—")}</td><td>{item.status}</td><td className="mono">{formatReais(item.paidCents)}</td><td><Link to="/pacotes/vendidos/$id" params={{ id: item.id }}>Abrir</Link></td></tr>)}</tbody></table></div></div></Panel>;
}

export function SoldPackageDetailPage({ id }: { id: string }) {
  const { clientPackages } = useOrkia();
  const item = clientPackages.find((entry) => entry.id === id);
  if (!item) return <Panel title="Pacote vendido"><div className="alert alert-warning">Venda não encontrada.</div></Panel>;
  return <Panel title={`${item.packageName} · ${item.clientName}`}><div className="desk"><div className="order-hero"><div className="order-hero-main"><h2>{item.clientName}</h2><p className="meta">{item.packageName} · vendido em {formatDay(item.soldOn)}</p></div><div className="order-hero-side"><div className="subheader">Idas utilizadas</div><div className="h1">{item.used} de {item.total}</div><div className="text-secondary">{item.nextVisit ?? "falta agendar"}</div></div></div><Section title="Idas"><div className="stack">{Array.from({ length: item.total }, (_, index) => <div className="queue-row" key={index}><strong>Ida {index + 1}</strong><span>{index < item.used ? "realizada" : index === item.used && item.nextVisit ? item.nextVisit : "falta agendar"}</span></div>)}</div></Section></div></Panel>;
}

export function PackageReportPage() {
  const { packages, clientPackages } = useOrkia();
  const sold = clientPackages.reduce((sum, item) => sum + item.priceCents, 0);
  return <Panel title="Relatório de pacotes"><div className="desk"><div className="row row-deck row-cards mb-3"><div className="col-sm-6 col-lg-4"><div className="card lift"><div className="card-body"><div className="subheader">Vendidos</div><div className="h1">{clientPackages.length}</div></div></div></div><div className="col-sm-6 col-lg-4"><div className="card lift"><div className="card-body"><div className="subheader">Valor vendido</div><div className="h1">{formatReais(sold)}</div></div></div></div><div className="col-sm-6 col-lg-4"><div className="card lift"><div className="card-body"><div className="subheader">Mais vendido</div><div className="h1">{packages[0]?.name ?? "—"}</div></div></div></div></div><Section title="Desempenho por pacote"><table><thead><tr><th>Pacote</th><th>Vendas</th><th>Idas usadas</th><th>Valor</th></tr></thead><tbody>{packages.map((item) => { const rows = clientPackages.filter((sale) => sale.packageId === item.id); return <tr key={item.id}><td>{item.name}</td><td>{rows.length}</td><td>{rows.reduce((sum, sale) => sum + sale.used, 0)}</td><td className="mono">{formatReais(rows.reduce((sum, sale) => sum + sale.priceCents, 0))}</td></tr>; })}</tbody></table></Section></div></Panel>;
}

export function BirthdaysPage() {
  const { clients } = useOrkia();
  const today = todayIso().slice(5);
  const rows = clients.filter((client) => client.birthDate).sort((a, b) => (a.birthDate?.slice(5) ?? "").localeCompare(b.birthDate?.slice(5) ?? ""));
  return <Panel title="Aniversariantes"><div className="desk"><Section title="Clientes" meta={`${rows.length} com data`} >{rows.length === 0 ? <EmptyState>Nenhuma data de nascimento cadastrada.</EmptyState> : null}{rows.map((client) => <div className="queue-row" key={client.id}><Link to="/clientes/$id" params={{ id: client.id }}>{client.name}</Link><span>{client.birthDate?.slice(5) === today ? "hoje" : client.birthDate?.slice(5).split("-").reverse().join("/")}</span><span className="mono">{formatPhone(client.phone)}</span></div>)}</Section></div></Panel>;
}

export function ReturnsPage() {
  const { clients } = useOrkia();
  const rows = clients.filter((client) => client.lastVisit && client.lastVisit < todayIso() && !client.fromOutside);
  return <Panel title="Volta"><div className="desk"><p className="desk-hint">A volta é calculada pelo serviço e pelo intervalo da ficha. Clientes de fora não entram nesta análise.</p><Section title="Clientes para chamar" meta={`${rows.length}`}>{rows.map((client) => <div className="queue-row" key={client.id}><Link to="/clientes/$id" params={{ id: client.id }}>{client.name}</Link><span className="mono">{formatPhone(client.phone)}</span><span>última visita {client.lastVisit ? formatDay(client.lastVisit) : "—"}</span><Link to="/agenda">Agendar</Link></div>)}</Section></div></Panel>;
}
