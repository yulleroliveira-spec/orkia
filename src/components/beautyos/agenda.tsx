import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useBeautyOS } from "./provider";
import { Panel } from "./shell";
import { Modal, Section, StatusBadge, SubmitButton, closeDialog } from "./ui";
import {
  APPOINTMENT_STATUS,
  appointmentPaint,
  formatDay,
  formatPhone,
  fromMinutes,
  minutes,
  shiftDay,
  todayIso,
  type Appointment,
  type AppointmentStatus,
} from "@/lib/beautyos-data";

const HOUR = 88;
const START = 8 * 60;
const END = 20 * 60;

function weekStart(day: string) {
  const weekday = new Date(`${day}T12:00:00Z`).getUTCDay();
  return shiftDay(day, -((weekday + 6) % 7));
}

export function AgendaPage({ day = todayIso() }: { day?: string | undefined }) {
  const {
    clients,
    professionals,
    services,
    appointments,
    bookAppointment,
    setAppointmentStatus,
  } = useBeautyOS();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = appointments.find((item) => item.id === selectedId);
  const dayAppointments = appointments.filter((item) => item.day === day);
  const roster = professionals.filter((person) => person.active);
  const start = weekStart(day);
  const weekDays = Array.from({ length: 7 }, (_, index) => shiftDay(start, index));
  const marks = Array.from({ length: (END - START) / 60 + 1 }, (_, index) => START + index * 60);
  const height = ((END - START) / 60) * HOUR;
  const onFloor = dayAppointments.filter((item) => item.status === "chegou" || item.status === "em_atendimento");

  useEffect(() => {
    if (selectedId) dialog.current?.showModal();
  }, [selectedId]);

  function openAppointment(item: Appointment) {
    if (item.kind === "bloqueio") {
      toast.info("Bloqueio da agenda", { description: `${item.start}–${item.end}` });
      return;
    }
    setSelectedId(item.id);
  }

  function updateStatus(status: AppointmentStatus) {
    if (!selected) return;
    setAppointmentStatus(selected.id, status);
    toast.success(`Horário atualizado: ${APPOINTMENT_STATUS[status].word}.`);
  }

  return (
    <Panel title="Agenda" wide>
      <div className="desk">
        <div className="desk-bar">
          <Link className="btn btn-outline" to="/agenda" search={{ dia: shiftDay(day, -1) }}>←</Link>
          <span className="day-label">{formatDay(day)}</span>
          <Link className="btn btn-outline" to="/agenda" search={{ dia: shiftDay(day, 1) }}>→</Link>
          <Link className="btn btn-outline" to="/agenda" search={{ dia: todayIso() }}>Hoje</Link>
          <Link className="btn btn-outline" to="/agenda" search={{ dia: shiftDay(start, -7) }}>Sem. ant.</Link>
          <Link className="btn btn-outline" to="/agenda" search={{ dia: shiftDay(start, 7) }}>Próx. sem.</Link>
          <Modal label="Novo horário" title="Novo horário" tone="blue">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const clientId = String(form.get("client") ?? "");
                try {
                  const appointment = bookAppointment({
                    day,
                    ...(clientId ? { clientId } : {}),
                    professionalId: String(form.get("professional") ?? ""),
                    serviceId: String(form.get("service") ?? ""),
                    start: String(form.get("start") ?? "09:00"),
                    encaixe: form.get("encaixe") === "1",
                  });
                  closeDialog(event.currentTarget);
                  toast.success("Horário marcado.", { description: `${appointment.clientName} · ${appointment.start} · ${appointment.serviceName}` });
                } catch (error) {
                  toast.error(error instanceof Error ? error.message : "Não foi possível marcar.");
                }
              }}
            >
              <label>
                Profissional
                <select name="professional" required defaultValue={roster[0]?.id ?? ""}>
                  {roster.map((person) => <option key={person.id} value={person.id}>{person.nickname || person.name}</option>)}
                </select>
              </label>
              <label>
                Serviço
                <select name="service" required defaultValue="">
                  <option value="" disabled>Escolha</option>
                  {services.filter((service) => service.active).map((service) => <option key={service.id} value={service.id}>{service.name} · {service.durationMin} min</option>)}
                </select>
              </label>
              <label>
                Cliente
                <select name="client" defaultValue="">
                  <option value="">Sem nome</option>
                  {clients.filter((client) => client.active).map((client) => <option key={client.id} value={client.id}>{client.name} · {formatPhone(client.phone)}</option>)}
                </select>
              </label>
              <div className="split">
                <label>Início<input name="start" type="time" required defaultValue="09:00" /></label>
                <label className="check"><input name="encaixe" type="checkbox" value="1" />Encaixe</label>
              </div>
              <SubmitButton label="Marcar" />
            </form>
          </Modal>
          <Link className="btn btn-outline" to="/espera">Espera</Link>
          <Link className="btn btn-outline" to="/lembretes">Lembretes</Link>
        </div>

        <div className="desk-bar week-strip">
          {weekDays.map((item) => (
            <Link key={item} className={item === day ? "btn" : "btn quiet"} to="/agenda" search={{ dia: item }}>
              {formatDay(item)} · {appointments.filter((appointment) => appointment.day === item && appointment.kind === "horario").length}
            </Link>
          ))}
        </div>

        {onFloor.length > 0 ? (
          <div className="desk-floor">
            <span className="label">Na casa</span>
            {onFloor.map((item) => <span key={item.id} className="badge bg-green-lt text-green">{item.status === "chegou" ? "Chegou" : "Em atendimento"} · {item.start} · {item.clientName}</span>)}
          </div>
        ) : null}

        <div className="board">
          <div className="board-hours" style={{ height }}>
            {marks.map((mark) => <span key={mark} style={{ top: ((mark - START) / 60) * HOUR }}>{fromMinutes(mark)}</span>)}
          </div>
          {roster.map((person) => (
            <section className="board-col" key={person.id}>
              <header style={{ borderTopColor: person.color }}><strong>{person.nickname || person.name}</strong></header>
              <div className="board-grid" style={{ height }}>
                {marks.map((mark) => <i key={mark} style={{ top: ((mark - START) / 60) * HOUR }} />)}
                {dayAppointments.filter((item) => item.professionalId === person.id).map((item) => {
                  const paint = appointmentPaint(item);
                  const title = `${item.clientName}${item.encaixe ? " · Encaixe" : ""}${item.fromOutside ? " · De fora" : ""}`;
                  return (
                    <div
                      key={item.id}
                      className={item.encaixe ? "slot fit" : "slot"}
                      role="button"
                      tabIndex={0}
                      aria-label={`${item.clientName}, ${item.serviceName}, ${item.start}`}
                      onClick={() => openAppointment(item)}
                      onKeyDown={(event) => { if (event.key === "Enter") openAppointment(item); }}
                      style={{
                        top: ((minutes(item.start) - START) / 60) * HOUR,
                        height: Math.max(36, ((minutes(item.end) - minutes(item.start)) / 60) * HOUR),
                        background: paint.bg,
                        color: paint.fg,
                      }}
                    >
                      <strong>{title}</strong>
                      <span className="slot-meta">{[item.phone ? formatPhone(item.phone) : "", `${item.start}–${item.end}`].filter(Boolean).join(" · ")}</span>
                      {item.serviceName ? <span className="slot-service">{item.serviceName}</span> : null}
                      <span className="slot-service">{paint.word}</span>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <Section title="Legenda">
          <ul className="legend">
            {Object.entries(APPOINTMENT_STATUS).map(([status, paint]) => <li key={status} style={{ background: paint.bg, color: paint.fg }}>{paint.word}</li>)}
          </ul>
        </Section>

        <dialog ref={dialog} className="bos-dialog" onClose={() => setSelectedId(null)}>
          <header className="bos-dialog-head tone-blue">
            <h2>{selected?.clientName ?? "Horário"}</h2>
            <button type="button" className="btn btn-outline" onClick={() => dialog.current?.close()}>Fechar</button>
          </header>
          <div className="bos-dialog-body">
            {selected ? (
              <div className="stack">
                <p className="mb-0"><strong>{selected.serviceName}</strong><br />{formatPhone(selected.phone)}<br />{selected.start}–{selected.end} · {formatDay(selected.day)}</p>
                <StatusBadge status={selected.status} />
                <div className="bos-row">
                  {selected.orderId ? <Link className="btn btn-primary" to="/comandas/$id" params={{ id: selected.orderId }}>Abrir comanda</Link> : null}
                </div>
                <div className="bos-row">
                  {(["confirmado", "chegou", "em_atendimento", "realizado", "ausente", "cancelado"] as const).map((status) => (
                    <button key={status} type="button" className="btn btn-outline" onClick={() => updateStatus(status)}>{APPOINTMENT_STATUS[status].word}</button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </dialog>
      </div>
    </Panel>
  );
}
