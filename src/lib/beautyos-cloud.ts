import { supabase } from "@/integrations/supabase/client";
import { createDemoData, type AccessUser, type Appointment, type Client, type ClientPackage, type Order, type Package, type Payable, type Payment, type Product, type Professional, type Role, type Service, type SessionUser, type StockMovement } from "./beautyos-data";

export const DEMO_ACCOUNT_ID = "00000000-0000-0000-0000-000000000001";
type Row = any;
type Data = ReturnType<typeof createDemoData>;

const demoUser: SessionUser = { id: "demo", name: "Marina Costa", email: "marina@beautyos.app", role: "administrador", accountId: DEMO_ACCOUNT_ID, accountName: "Studio Aurora" };
const db = supabase as unknown as { from: (table: string) => any; rpc: (name: string, args: Record<string, unknown>) => Promise<any> };

async function readRows(table: string, accountId: string): Promise<Row[]> {
  const { data, error } = await db.from(table).select("*").eq("account_id", accountId);
  if (error) throw error;
  return (data ?? []) as Row[];
}

function dayOf(value: unknown) {
  return typeof value === "string" ? value.slice(0, 10) : "";
}
function timeOf(value: unknown) {
  return typeof value === "string" ? value.slice(11, 16) : "";
}
function money(value: unknown) {
  return Number(value ?? 0);
}
function methodOf(value: unknown): Payment["method"] {
  return value === "conta" ? "outros" : (value as Payment["method"]) ?? "outros";
}

function mapData(rows: {
  account: Row;
  services: Row[];
  professionals: Row[];
  professionalServices: Row[];
  suppliers: Row[];
  products: Row[];
  clients: Row[];
  packages: Row[];
  packageItems: Row[];
  orders: Row[];
  appointments: Row[];
  orderLines: Row[];
  payments: Row[];
  stockMovements: Row[];
  clientPackages: Row[];
  packageCredits: Row[];
  payables: Row[];
  chartAccounts: Row[];
  roles: Row[];
  members: Row[];
  profiles: Row[];
}, accountId: string, authUser: { id: string; email?: string | undefined; user_metadata?: Record<string, unknown> | undefined } | null): { data: Data; user: SessionUser } {
  const services: Service[] = rows.services.map((row) => ({ id: row.id, name: row.name, group: row.menu_group ?? "", durationMin: Number(row.duration_min), priceCents: money(row.price_cents), commissionPercent: Number(row.commission_percent ?? 0), returnDays: row.return_days == null ? undefined : Number(row.return_days), active: row.active !== false }));
  const professionals: Professional[] = rows.professionals.map((row) => ({ id: row.id, name: row.name, nickname: row.nickname ?? row.name, phone: row.phone ?? "", color: row.column_color ?? "#206bc4", active: row.active !== false, serviceIds: rows.professionalServices.filter((link) => link.professional_id === row.id).map((link) => link.service_id) }));
  const clients: Client[] = rows.clients.map((row) => {
    const visits = rows.orders.filter((order) => order.client_id === row.id).map((order) => dayOf(order.day)).sort();
    return { id: row.id, name: row.name, phone: row.phone ?? "", email: row.email ?? "", birthDate: row.birth_date ?? undefined, channel: row.channel ?? "nao_informado", fromOutside: Boolean(row.from_outside), incomplete: Boolean(row.incomplete), active: row.active !== false, lastVisit: visits.at(-1), notes: row.notes ?? undefined };
  });
  const supplierNames = new Map(rows.suppliers.map((row) => [row.id, row.name]));
  const stockMovements: StockMovement[] = rows.stockMovements.map((row) => ({ id: row.id, productId: row.product_id, productName: rows.products.find((product) => product.id === row.product_id)?.name ?? "Produto", qty: Number(row.qty), reason: row.reason, note: row.note ?? "", createdAt: row.created_at }));
  const products: Product[] = rows.products.map((row) => ({ id: row.id, name: row.name, brand: row.brand ?? "", category: row.category ?? "", barcode: row.barcode ?? "", salePriceCents: money(row.sale_price_cents), costCents: money(row.cost_cents), minQty: Number(row.min_qty ?? 0), balance: stockMovements.filter((movement) => movement.productId === row.id).reduce((sum, movement) => sum + movement.qty, 0), supplierName: supplierNames.get(row.supplier_id) ?? "", active: row.active !== false, sellsToClient: row.sells_to_client !== false, isSupply: Boolean(row.is_supply) }));
  const clientById = new Map(clients.map((client) => [client.id, client]));
  const serviceById = new Map(services.map((service) => [service.id, service]));
  const professionalById = new Map(professionals.map((professional) => [professional.id, professional]));
  const orderLinesByOrder = new Map<string, Order["lines"]>();
  for (const row of rows.orderLines) {
    const lines = orderLinesByOrder.get(row.order_id) ?? [];
    lines.push({ id: row.id, kind: row.kind, name: row.description, qty: Number(row.qty), unitCents: money(row.price_cents), professionalId: row.professional_id ?? undefined, professionalName: professionalById.get(row.professional_id)?.name, appointmentId: row.appointment_id ?? undefined });
    orderLinesByOrder.set(row.order_id, lines);
  }
  const paymentsByOrder = new Map<string, Payment[]>();
  for (const row of rows.payments) {
    const payments = paymentsByOrder.get(row.order_id) ?? [];
    payments.push({ id: row.id, method: methodOf(row.method), amountCents: money(row.amount_cents), feeCents: money(row.fee_cents), at: row.created_at });
    paymentsByOrder.set(row.order_id, payments);
  }
  const orders: Order[] = rows.orders.map((row) => ({ id: row.id, day: dayOf(row.day), clientId: row.client_id ?? undefined, clientName: clientById.get(row.client_id)?.name ?? "Consumo interno", professionalId: row.professional_id ?? undefined, kind: row.kind, status: row.status, incomplete: Boolean(row.incomplete), lines: orderLinesByOrder.get(row.id) ?? [], payments: paymentsByOrder.get(row.id) ?? [] }));
  const appointments: Appointment[] = rows.appointments.map((row) => ({ id: row.id, day: dayOf(row.starts_at), start: timeOf(row.starts_at), end: timeOf(row.ends_at), clientId: row.client_id ?? undefined, clientName: clientById.get(row.client_id)?.name ?? (row.kind === "bloqueio" ? "Bloqueado" : "Sem nome"), phone: clientById.get(row.client_id)?.phone ?? "", professionalId: row.professional_id, serviceId: row.service_id ?? undefined, serviceName: serviceById.get(row.service_id)?.name ?? "", status: row.status, encaixe: Boolean(row.encaixe), fromOutside: Boolean(clientById.get(row.client_id)?.fromOutside), kind: row.kind, orderId: row.order_id ?? undefined }));
  const packages: Package[] = rows.packages.map((row) => ({ id: row.id, name: row.name, validityDays: Number(row.validity_days), priceCents: money(row.price_cents), saleCommissionPercent: Number(row.sale_commission_percent ?? 0), forSale: row.for_sale !== false, items: rows.packageItems.filter((item) => item.package_id === row.id).sort((a, b) => Number(a.position) - Number(b.position)).map((item) => ({ name: item.kind === "service" ? serviceById.get(item.service_id)?.name ?? "Serviço" : products.find((product) => product.id === item.product_id)?.name ?? "Produto", qty: Number(item.qty), internalPriceCents: money(item.internal_price_cents) })) }));
  const clientPackages: ClientPackage[] = rows.clientPackages.map((row) => {
    const credits = rows.packageCredits.filter((credit) => credit.client_package_id === row.id);
    const next = credits.find((credit) => credit.status === "agendado" && credit.appointment_id);
    const nextAppointment = appointments.find((appointment) => appointment.id === next?.appointment_id);
    const status = row.status === "ativo" ? "ativa" : row.status === "concluido" ? "concluida" : row.status === "cancelado" ? "cancelada" : "expirada";
    return { id: row.id, clientId: row.client_id, clientName: clientById.get(row.client_id)?.name ?? "Cliente", packageId: row.package_id ?? "", packageName: row.name, soldOn: dayOf(row.sold_on), firstUseOn: row.first_used_on ?? undefined, used: credits.filter((credit) => credit.status === "usado").length, total: credits.length, priceCents: money(row.price_cents), paidCents: money(row.price_cents), status, nextVisit: nextAppointment ? `${nextAppointment.day} · ${nextAppointment.start}` : undefined };
  });
  const chartNames = new Map(rows.chartAccounts.map((row) => [row.id, row.name]));
  const payables: Payable[] = rows.payables.map((row) => ({ id: row.id, description: row.description, partyName: row.party_name, dueOn: dayOf(row.due_on), amountCents: money(row.amount_cents), installment: `${row.installment_index}/${row.installment_total}`, chartName: chartNames.get(row.chart_account_id) ?? "Despesas operacionais", paidOn: row.paid_on ?? undefined, method: row.method ? methodOf(row.method) : undefined }));
  const accessUsers: AccessUser[] = rows.roles.map((role) => { const profile = rows.profiles.find((item) => item.id === role.user_id); const member = rows.members.find((item) => item.profile_id === role.user_id); return { id: role.user_id, name: profile?.name ?? "Membro da casa", email: profile?.email ?? "", role: role.role as Role, active: member?.active !== false }; });
  const profile = authUser ? rows.profiles.find((item) => item.id === authUser.id) : undefined;
  const role = authUser ? (rows.roles.find((item) => item.user_id === authUser.id)?.role as Role | undefined) : undefined;
  const user: SessionUser = authUser ? { id: authUser.id, name: profile?.name ?? String(authUser.user_metadata?.["name"] ?? authUser.email ?? "Usuário"), email: authUser.email ?? "", role: role ?? "cliente", accountId, accountName: rows.account.name } : demoUser;
  return { data: { clients, professionals, services, products, appointments, orders, packages, clientPackages, stockMovements, payables, accessUsers }, user };
}

export async function loadCloudData(): Promise<{ data: Data; user: SessionUser; accountId: string; authenticated: boolean; error?: string }> {
  try {
    const { data: authData } = await supabase.auth.getUser();
    const authUser = authData.user;
    let accountId = DEMO_ACCOUNT_ID;
    let members: Row[] = [];
    if (authUser) {
      const membership = await db.from("account_members").select("account_id").eq("profile_id", authUser.id).eq("active", true).limit(1);
      if (membership.error) throw membership.error;
      members = (membership.data ?? []) as Row[];
      if (!members[0]) {
        const businessName = String(authUser.user_metadata?.["business_name"] ?? authUser.user_metadata?.["name"] ?? "Minha casa");
        const created = await db.rpc("create_beautyos_house", { p_name: businessName });
        if (created.error) throw created.error;
        const again = await db.from("account_members").select("account_id").eq("profile_id", authUser.id).eq("active", true).limit(1);
        if (again.error) throw again.error;
        members = (again.data ?? []) as Row[];
      }
      if (members[0]?.account_id) accountId = members[0].account_id;
    }
    const [accountResult, services, professionals, professionalServices, suppliers, products, clients, packages, packageItems, orders, appointments, orderLines, payments, stockMovements, clientPackages, packageCredits, payables, chartAccounts] = await Promise.all([
      db.from("accounts").select("*").eq("id", accountId).maybeSingle(),
      readRows("services", accountId), readRows("professionals", accountId), readRows("professional_services", accountId), readRows("suppliers", accountId), readRows("products", accountId), readRows("clients", accountId), readRows("packages", accountId), readRows("package_items", accountId), readRows("orders", accountId), readRows("appointments", accountId), readRows("order_lines", accountId), readRows("payments", accountId), readRows("stock_movements", accountId), readRows("client_packages", accountId), readRows("package_credits", accountId), readRows("payables", accountId), authUser ? readRows("chart_accounts", accountId) : Promise.resolve([]),
    ]);
    if (accountResult.error) throw accountResult.error;
    let roles: Row[] = [];
    let profiles: Row[] = [];
    if (authUser) {
      const roleResult = await db.from("user_roles").select("*").eq("account_id", accountId);
      if (roleResult.error) throw roleResult.error;
      roles = (roleResult.data ?? []) as Row[];
      const profileResult = await db.from("profiles").select("*").eq("id", authUser.id).maybeSingle();
      if (!profileResult.error) profiles = profileResult.data ? [profileResult.data as Row] : [];
    }
    const mapped = mapData({ account: accountResult.data as Row, services, professionals, professionalServices, suppliers, products, clients, packages, packageItems, orders, appointments, orderLines, payments, stockMovements, clientPackages, packageCredits, payables, chartAccounts, roles, members, profiles }, accountId, authUser ? { id: authUser.id, email: authUser.email, user_metadata: authUser.user_metadata } : null);
    return { ...mapped, accountId, authenticated: Boolean(authUser) };
  } catch (error) {
    console.error("BeautyOS Cloud load failed", error);
    return { data: createDemoData(), user: demoUser, accountId: DEMO_ACCOUNT_ID, authenticated: false, error: "Não foi possível carregar os dados da casa." };
  }
}

export async function cloudInsert(table: string, values: Record<string, unknown>) {
  const { error } = await db.from(table).insert(values);
  if (error) throw error;
}
export async function cloudUpdate(table: string, id: string, values: Record<string, unknown>) {
  const { error } = await db.from(table).update(values).eq("id", id);
  if (error) throw error;
}
