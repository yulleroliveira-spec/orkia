export type Role = "administrador" | "balcao" | "profissional" | "cliente";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  accountId: string;
  accountName: string;
  clientId?: string | undefined;
  professionalId?: string | undefined;
};

export type Client = {
  id: string;
  name: string;
  phone: string;
  email: string;
  birthDate?: string | undefined;
  channel: "instagram" | "whatsapp" | "indicacao" | "porta" | "google" | "nao_informado";
  fromOutside: boolean;
  incomplete: boolean;
  active: boolean;
  lastVisit?: string | undefined;
  notes?: string | undefined;
};

export type Professional = {
  id: string;
  name: string;
  nickname: string;
  phone: string;
  color: string;
  active: boolean;
  serviceIds: string[];
};

export type Service = {
  id: string;
  name: string;
  group: string;
  durationMin: number;
  priceCents: number;
  commissionPercent: number;
  returnDays?: number | undefined;
  active: boolean;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  category: string;
  barcode: string;
  salePriceCents: number;
  costCents: number;
  minQty: number;
  balance: number;
  supplierName: string;
  active: boolean;
  sellsToClient: boolean;
  isSupply: boolean;
};

export type AppointmentStatus =
  | "agendado"
  | "confirmado"
  | "chegou"
  | "em_atendimento"
  | "realizado"
  | "ausente"
  | "cancelado"
  | "bloqueado";

export type Appointment = {
  id: string;
  day: string;
  start: string;
  end: string;
  clientId?: string | undefined;
  clientName: string;
  phone: string;
  professionalId: string;
  serviceId?: string | undefined;
  serviceName: string;
  status: AppointmentStatus;
  encaixe: boolean;
  fromOutside: boolean;
  kind: "horario" | "bloqueio";
  orderId?: string | undefined;
};

export type OrderLine = {
  id: string;
  kind: "servico" | "produto" | "pacote";
  name: string;
  qty: number;
  unitCents: number;
  professionalId?: string | undefined;
  professionalName?: string | undefined;
  appointmentId?: string | undefined;
};

export type Payment = {
  id: string;
  method: "dinheiro" | "pix" | "debito" | "credito" | "outros";
  amountCents: number;
  feeCents: number;
  at: string;
};

export type Order = {
  id: string;
  day: string;
  clientId?: string | undefined;
  clientName: string;
  professionalId?: string | undefined;
  kind: "cliente" | "consumo";
  status: "aberta" | "fechada";
  incomplete: boolean;
  lines: OrderLine[];
  payments: Payment[];
};

export type Package = {
  id: string;
  name: string;
  validityDays: number;
  priceCents: number;
  saleCommissionPercent: number;
  forSale: boolean;
  items: { name: string; qty: number; internalPriceCents: number }[];
};

export type ClientPackage = {
  id: string;
  clientId: string;
  clientName: string;
  packageId: string;
  packageName: string;
  soldOn: string;
  firstUseOn?: string | undefined;
  used: number;
  total: number;
  priceCents: number;
  paidCents: number;
  status: "ativa" | "concluida" | "cancelada" | "expirada";
  nextVisit?: string | undefined;
};

export type StockMovement = {
  id: string;
  productId: string;
  productName: string;
  qty: number;
  reason: "venda" | "uso" | "consumo" | "compra" | "ajuste" | "conferencia";
  note: string;
  createdAt: string;
};

export type Payable = {
  id: string;
  description: string;
  partyName: string;
  dueOn: string;
  amountCents: number;
  installment: string;
  chartName: string;
  paidOn?: string | undefined;
  method?: Payment["method"] | undefined;
};

export type AccessUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  clientId?: string | undefined;
  professionalId?: string | undefined;
};

export const APPOINTMENT_STATUS: Record<AppointmentStatus, { word: string; bg: string; fg: string }> = {
  agendado: { word: "Agendado", bg: "var(--surface-2)", fg: "var(--ink)" },
  confirmado: { word: "Confirmado", bg: "var(--brand-soft)", fg: "var(--brand)" },
  chegou: { word: "Chegou", bg: "var(--accent)", fg: "var(--ink)" },
  em_atendimento: { word: "Em atendimento", bg: "var(--warn-bg)", fg: "var(--warn)" },
  realizado: { word: "Realizado", bg: "var(--brand)", fg: "var(--on-brand)" },
  ausente: { word: "Ausente", bg: "var(--danger-bg)", fg: "var(--danger)" },
  cancelado: { word: "Cancelado", bg: "var(--surface-2)", fg: "var(--muted)" },
  bloqueado: { word: "Bloqueado", bg: "var(--side)", fg: "var(--side-ink)" },
};

export const FIT_IN = { word: "Encaixe", bg: "var(--brand-soft)", fg: "var(--brand)" };
export const OUTSIDE = { word: "De fora", bg: "var(--accent)", fg: "var(--ink)" };

export function appointmentPaint(item: Pick<Appointment, "status" | "encaixe" | "fromOutside" | "kind">) {
  if (item.kind === "bloqueio") return APPOINTMENT_STATUS.bloqueado;
  const moved = item.status === "chegou" || item.status === "em_atendimento" || item.status === "realizado";
  if (!moved && item.fromOutside) return OUTSIDE;
  if (!moved && item.encaixe) return FIT_IN;
  return APPOINTMENT_STATUS[item.status];
}

export function todayIso() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function shiftDay(iso: string, amount: number) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function formatDay(iso: string) {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatReais(cents: number) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}

export function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 11) return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  if (digits.length === 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return raw;
}

export function minutes(time: string) {
  const [hour = "0", minute = "0"] = time.split(":");
  return Number(hour) * 60 + Number(minute);
}

export function fromMinutes(value: number) {
  const hour = Math.floor(value / 60).toString().padStart(2, "0");
  const minute = (value % 60).toString().padStart(2, "0");
  return `${hour}:${minute}`;
}

export function orderTotal(order: Pick<Order, "lines">) {
  return order.lines.reduce((sum, line) => sum + line.unitCents * line.qty, 0);
}

export function orderPaid(order: Pick<Order, "payments">) {
  return order.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
}

export function paymentMethodLabel(method: string) {
  const labels: Record<string, string> = {
    dinheiro: "Dinheiro",
    pix: "Pix",
    debito: "Débito",
    credito: "Crédito",
    outros: "Outros",
  };
  return labels[method] ?? method;
}

export function channelLabel(channel: Client["channel"]) {
  const labels: Record<Client["channel"], string> = {
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    indicacao: "Indicação",
    porta: "Porta",
    google: "Google",
    nao_informado: "Não informado",
  };
  return labels[channel];
}

export function createDemoData() {
  const today = todayIso();
  const clients: Client[] = [
    { id: "c1", name: "Rafael Almeida", phone: "11987654321", email: "rafael@exemplo.com", channel: "instagram", fromOutside: false, incomplete: false, active: true, lastVisit: today },
    { id: "c2", name: "Marina Souza", phone: "11976543210", email: "marina@exemplo.com", birthDate: `1992-${today.slice(5)}`, channel: "indicacao", fromOutside: false, incomplete: false, active: true, lastVisit: shiftDay(today, -4) },
    { id: "c3", name: "Diego Martins", phone: "11965432109", email: "diego@exemplo.com", channel: "whatsapp", fromOutside: false, incomplete: false, active: true, lastVisit: shiftDay(today, -38) },
    { id: "c4", name: "Camila Ribeiro", phone: "11954321098", email: "camila@exemplo.com", channel: "google", fromOutside: false, incomplete: false, active: true, lastVisit: shiftDay(today, -12) },
    { id: "c5", name: "Lucas Ferreira", phone: "11943210987", email: "lucas@exemplo.com", channel: "porta", fromOutside: true, incomplete: false, active: true, lastVisit: shiftDay(today, -1) },
  ];
  const professionals: Professional[] = [
    { id: "p1", name: "Ana Beatriz", nickname: "Ana", phone: "11911111111", color: "var(--brand)", active: true, serviceIds: ["s1", "s3", "s4", "s5"] },
    { id: "p2", name: "Bruno Lima", nickname: "Bruno", phone: "11922222222", color: "var(--accent)", active: true, serviceIds: ["s1", "s2", "s3"] },
    { id: "p3", name: "Carla Nunes", nickname: "Carla", phone: "11933333333", color: "var(--warn)", active: true, serviceIds: ["s4", "s5"] },
  ];
  const services: Service[] = [
    { id: "s1", name: "Corte", group: "Cabelo", durationMin: 45, priceCents: 9000, commissionPercent: 45, returnDays: 30, active: true },
    { id: "s2", name: "Barba", group: "Barba", durationMin: 30, priceCents: 6000, commissionPercent: 40, returnDays: 21, active: true },
    { id: "s3", name: "Corte + Barba", group: "Combinado", durationMin: 75, priceCents: 13000, commissionPercent: 45, returnDays: 30, active: true },
    { id: "s4", name: "Coloração", group: "Química", durationMin: 120, priceCents: 22000, commissionPercent: 35, returnDays: 45, active: true },
    { id: "s5", name: "Manicure", group: "Unhas", durationMin: 50, priceCents: 7000, commissionPercent: 50, returnDays: 15, active: true },
  ];
  const products: Product[] = [
    { id: "pr1", name: "Pomada modeladora", brand: "Aurora", category: "Finalização", barcode: "789100000001", salePriceCents: 4500, costCents: 2100, minQty: 4, balance: 3, supplierName: "Distribuidora Central", active: true, sellsToClient: true, isSupply: false },
    { id: "pr2", name: "Shampoo neutro", brand: "Aurora", category: "Lavagem", barcode: "789100000002", salePriceCents: 3800, costCents: 1600, minQty: 3, balance: 8, supplierName: "Distribuidora Central", active: true, sellsToClient: true, isSupply: true },
    { id: "pr3", name: "Óleo de barba", brand: "Barber Line", category: "Barba", barcode: "789100000003", salePriceCents: 5200, costCents: 2400, minQty: 2, balance: 2, supplierName: "Barber Supply", active: true, sellsToClient: true, isSupply: false },
    { id: "pr4", name: "Luva descartável", brand: "ProCare", category: "Insumo", barcode: "789100000004", salePriceCents: 0, costCents: 1200, minQty: 10, balance: 24, supplierName: "ProCare", active: true, sellsToClient: false, isSupply: true },
    { id: "pr5", name: "Água mineral", brand: "Fonte", category: "Bebida", barcode: "789100000005", salePriceCents: 500, costCents: 180, minQty: 12, balance: 18, supplierName: "Empório da Casa", active: true, sellsToClient: true, isSupply: false },
  ];
  const appointments: Appointment[] = [
    { id: "a1", day: today, start: "09:00", end: "09:45", clientId: "c1", clientName: "Rafael Almeida", phone: "11987654321", professionalId: "p1", serviceId: "s1", serviceName: "Corte", status: "realizado", encaixe: false, fromOutside: false, kind: "horario", orderId: "o1" },
    { id: "a2", day: today, start: "09:30", end: "10:00", clientId: "c2", clientName: "Marina Souza", phone: "11976543210", professionalId: "p2", serviceId: "s2", serviceName: "Barba", status: "em_atendimento", encaixe: false, fromOutside: false, kind: "horario", orderId: "o2" },
    { id: "a3", day: today, start: "10:00", end: "11:15", clientId: "c3", clientName: "Diego Martins", phone: "11965432109", professionalId: "p2", serviceId: "s3", serviceName: "Corte + Barba", status: "chegou", encaixe: false, fromOutside: false, kind: "horario", orderId: "o3" },
    { id: "a4", day: today, start: "10:30", end: "12:30", clientId: "c4", clientName: "Camila Ribeiro", phone: "11954321098", professionalId: "p3", serviceId: "s4", serviceName: "Coloração", status: "confirmado", encaixe: false, fromOutside: false, kind: "horario", orderId: "o4" },
    { id: "a5", day: today, start: "11:00", end: "11:50", clientId: "c2", clientName: "Marina Souza", phone: "11976543210", professionalId: "p1", serviceId: "s5", serviceName: "Manicure", status: "confirmado", encaixe: true, fromOutside: false, kind: "horario", orderId: "o2" },
    { id: "a6", day: today, start: "13:00", end: "13:45", clientId: "c5", clientName: "Lucas Ferreira", phone: "11943210987", professionalId: "p2", serviceId: "s1", serviceName: "Corte", status: "agendado", encaixe: false, fromOutside: true, kind: "horario", orderId: "o5" },
    { id: "a7", day: today, start: "14:00", end: "14:50", clientId: "c2", clientName: "Marina Souza", phone: "11976543210", professionalId: "p3", serviceId: "s5", serviceName: "Manicure", status: "agendado", encaixe: false, fromOutside: false, kind: "horario", orderId: "o2" },
    { id: "a8", day: today, start: "12:00", end: "13:00", clientName: "Bloqueado", phone: "", professionalId: "p1", serviceName: "", status: "bloqueado", encaixe: false, fromOutside: false, kind: "bloqueio" },
  ];
  const orders: Order[] = [
    { id: "o1", day: today, clientId: "c1", clientName: "Rafael Almeida", kind: "cliente", status: "aberta", incomplete: false, lines: [{ id: "l1", kind: "servico", name: "Corte", qty: 1, unitCents: 9000, professionalId: "p1", professionalName: "Ana Beatriz", appointmentId: "a1" }, { id: "l2", kind: "produto", name: "Pomada modeladora", qty: 1, unitCents: 4500 }], payments: [{ id: "pay1", method: "pix", amountCents: 9000, feeCents: 0, at: `${today}T09:50:00` }] },
    { id: "o2", day: today, clientId: "c2", clientName: "Marina Souza", kind: "cliente", status: "aberta", incomplete: false, lines: [{ id: "l3", kind: "servico", name: "Barba", qty: 1, unitCents: 6000, professionalId: "p2", professionalName: "Bruno Lima", appointmentId: "a2" }, { id: "l4", kind: "servico", name: "Manicure", qty: 1, unitCents: 7000, professionalId: "p1", professionalName: "Ana Beatriz", appointmentId: "a5" }], payments: [{ id: "pay2", method: "dinheiro", amountCents: 6000, feeCents: 0, at: `${today}T10:05:00` }] },
    { id: "o3", day: today, clientId: "c3", clientName: "Diego Martins", kind: "cliente", status: "aberta", incomplete: false, lines: [{ id: "l5", kind: "servico", name: "Corte + Barba", qty: 1, unitCents: 13000, professionalId: "p2", professionalName: "Bruno Lima", appointmentId: "a3" }], payments: [{ id: "pay3", method: "credito", amountCents: 5000, feeCents: 150, at: `${today}T10:20:00` }] },
    { id: "o4", day: today, clientId: "c4", clientName: "Camila Ribeiro", kind: "cliente", status: "aberta", incomplete: false, lines: [{ id: "l6", kind: "servico", name: "Coloração", qty: 1, unitCents: 22000, professionalId: "p3", professionalName: "Carla Nunes", appointmentId: "a4" }], payments: [] },
    { id: "o5", day: today, clientId: "c5", clientName: "Lucas Ferreira", kind: "cliente", status: "aberta", incomplete: false, lines: [{ id: "l7", kind: "servico", name: "Corte", qty: 1, unitCents: 9000, professionalId: "p2", professionalName: "Bruno Lima", appointmentId: "a6" }], payments: [] },
  ];
  const packages: Package[] = [
    { id: "pk1", name: "5 Barbas", validityDays: 90, priceCents: 27000, saleCommissionPercent: 0, forSale: true, items: [{ name: "Barba", qty: 5, internalPriceCents: 5400 }] },
    { id: "pk2", name: "4 Cortes", validityDays: 120, priceCents: 32000, saleCommissionPercent: 5, forSale: true, items: [{ name: "Corte", qty: 4, internalPriceCents: 8000 }] },
    { id: "pk3", name: "Noiva completa", validityDays: 60, priceCents: 42000, saleCommissionPercent: 0, forSale: true, items: [{ name: "Coloração", qty: 1, internalPriceCents: 22000 }, { name: "Manicure", qty: 2, internalPriceCents: 10000 }] },
  ];
  const clientPackages: ClientPackage[] = [
    { id: "cp1", clientId: "c1", clientName: "Rafael Almeida", packageId: "pk1", packageName: "5 Barbas", soldOn: shiftDay(today, -20), firstUseOn: shiftDay(today, -12), used: 2, total: 5, priceCents: 27000, paidCents: 27000, status: "ativa", nextVisit: `${shiftDay(today, 2)} · 10:00` },
    { id: "cp2", clientId: "c3", clientName: "Diego Martins", packageId: "pk2", packageName: "4 Cortes", soldOn: shiftDay(today, -45), firstUseOn: shiftDay(today, -40), used: 4, total: 4, priceCents: 32000, paidCents: 32000, status: "concluida" },
    { id: "cp3", clientId: "c4", clientName: "Camila Ribeiro", packageId: "pk3", packageName: "Noiva completa", soldOn: today, used: 0, total: 3, priceCents: 42000, paidCents: 20000, status: "ativa" },
  ];
  const stockMovements: StockMovement[] = [
    { id: "sm1", productId: "pr1", productName: "Pomada modeladora", qty: -1, reason: "venda", note: "Comanda de Rafael Almeida", createdAt: `${today}T09:50:00` },
    { id: "sm2", productId: "pr2", productName: "Shampoo neutro", qty: 12, reason: "compra", note: "Distribuidora Central", createdAt: `${shiftDay(today, -3)}T11:00:00` },
  ];
  const payables: Payable[] = [
    { id: "f1", description: "Compra de finalizadores", partyName: "Distribuidora Central", dueOn: shiftDay(today, -2), amountCents: 68000, installment: "1/2", chartName: "Estoque" },
    { id: "f2", description: "Aluguel da casa", partyName: "Imobiliária Prisma", dueOn: shiftDay(today, 3), amountCents: 320000, installment: "1/1", chartName: "Ocupação" },
    { id: "f3", description: "Energia elétrica", partyName: "Concessionária", dueOn: shiftDay(today, 6), amountCents: 54000, installment: "1/1", chartName: "Utilidades" },
    { id: "f4", description: "Compra de finalizadores", partyName: "Distribuidora Central", dueOn: shiftDay(today, -20), amountCents: 68000, installment: "2/2", chartName: "Estoque", paidOn: shiftDay(today, -20), method: "pix" },
  ];
  const accessUsers: AccessUser[] = [
    { id: "u1", name: "Marina Costa", email: "marina@orkia.app", role: "administrador", active: true },
    { id: "u2", name: "João Recepção", email: "joao@orkia.app", role: "balcao", active: true },
    { id: "u3", name: "Ana Beatriz", email: "ana@orkia.app", role: "profissional", active: true },
    { id: "u4", name: "Rafael Almeida", email: "rafael@exemplo.com", role: "cliente", active: true },
  ];
  return { clients, professionals, services, products, appointments, orders, packages, clientPackages, stockMovements, payables, accessUsers };
}
