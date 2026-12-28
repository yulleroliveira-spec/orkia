import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  createDemoData,
  fromMinutes,
  minutes,
  orderTotal,
  todayIso,
  type AccessUser,
  type Appointment,
  type AppointmentStatus,
  type Client,
  type ClientPackage,
  type Order,
  type OrderLine,
  type Package,
  type Payable,
  type Payment,
  type Product,
  type Professional,
  type Role,
  type Service,
  type SessionUser,
  type StockMovement,
} from "@/lib/beautyos-data";
import { orderCloseIssue } from "@/lib/beautyos-rules";
import { cloudInsert, cloudUpdate, DEMO_ACCOUNT_ID, loadCloudData } from "@/lib/beautyos-cloud";
import { supabase } from "@/integrations/supabase/client";

export type BookInput = {
  day: string;
  clientId?: string;
  professionalId: string;
  serviceId: string;
  start: string;
  encaixe: boolean;
};

type NewClient = Pick<Client, "name" | "phone" | "channel"> & Partial<Pick<Client, "email" | "birthDate" | "notes" | "fromOutside">>;
type NewService = Pick<Service, "name" | "group" | "durationMin" | "priceCents" | "commissionPercent"> & Partial<Pick<Service, "returnDays">>;
type NewProduct = Pick<Product, "name" | "brand" | "category" | "salePriceCents" | "costCents" | "minQty" | "supplierName"> & Partial<Pick<Product, "barcode" | "isSupply" | "sellsToClient">>;
type NewPayable = Pick<Payable, "description" | "partyName" | "dueOn" | "amountCents" | "chartName">;

type BeautyOSContextValue = {
  user: SessionUser;
  accountId: string;
  cloudReady: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  clients: Client[];
  professionals: Professional[];
  services: Service[];
  products: Product[];
  stockMovements: StockMovement[];
  appointments: Appointment[];
  orders: Order[];
  packages: Package[];
  clientPackages: ClientPackage[];
  payables: Payable[];
  accessUsers: AccessUser[];
  addClient: (input: NewClient) => Client;
  addService: (input: NewService) => Service;
  addProduct: (input: NewProduct) => Product;
  adjustStock: (productId: string, qty: number, reason?: StockMovement["reason"], note?: string) => string | null;
  bookAppointment: (input: BookInput) => Appointment;
  setAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  openOrder: (clientId: string, day: string) => Order;
  addOrderLine: (orderId: string, line: Omit<OrderLine, "id">) => void;
  addPayment: (orderId: string, method: Payment["method"], amountCents: number) => void;
  closeOrder: (orderId: string) => string | null;
  reopenOrder: (orderId: string) => void;
  addPayable: (input: NewPayable) => void;
  settlePayable: (id: string, method: Payment["method"]) => void;
  setAccessRole: (id: string, role: Role) => void;
  setAccessActive: (id: string, active: boolean) => void;
};

const BeautyOSContext = createContext<BeautyOSContextValue | null>(null);

function nextId(prefix: string) {
  void prefix;
  return globalThis.crypto.randomUUID();
}

export function BeautyOSProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => createDemoData());
  const queryClient = useQueryClient();
  const [accountId, setAccountId] = useState(DEMO_ACCOUNT_ID);
  const [cloudReady, setCloudReady] = useState(false);
  const [user, setUser] = useState<SessionUser>({
    id: "u1",
    name: "Marina Costa",
    email: "marina@beautyos.app",
    role: "administrador",
    accountId: "demo-house",
    accountName: "Studio Aurora",
  });
  const [clients, setClients] = useState<Client[]>(initial.clients);
  const [professionals, setProfessionals] = useState<Professional[]>(initial.professionals);
  const [services, setServices] = useState<Service[]>(initial.services);
  const [products, setProducts] = useState<Product[]>(initial.products);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(initial.stockMovements);
  const [appointments, setAppointments] = useState<Appointment[]>(initial.appointments);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [packages, setPackages] = useState<Package[]>(initial.packages);
  const [clientPackages, setClientPackages] = useState<ClientPackage[]>(initial.clientPackages);
  const [payables, setPayables] = useState<Payable[]>(initial.payables);
  const [accessUsers, setAccessUsers] = useState<AccessUser[]>(initial.accessUsers);

  const refresh = useCallback(async () => {
    const result = await loadCloudData();
    setAccountId(result.accountId);
    setUser(result.user);
    setClients(result.data.clients);
    setProfessionals(result.data.professionals);
    setServices(result.data.services);
    setProducts(result.data.products);
    setStockMovements(result.data.stockMovements);
    setAppointments(result.data.appointments);
    setOrders(result.data.orders);
    setPackages(result.data.packages);
    setClientPackages(result.data.clientPackages);
    setPayables(result.data.payables);
    if (result.authenticated || result.data.accessUsers.length > 0) setAccessUsers(result.data.accessUsers);
    setCloudReady(true);
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  function persist(action: () => Promise<void>) {
    if (accountId === DEMO_ACCOUNT_ID) return;
    void action().catch((error) => console.error("BeautyOS Cloud write failed", error));
  }

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await refresh();
  }

  function addClient(input: NewClient) {
    const client: Client = {
      id: nextId("client"),
      name: input.name,
      phone: input.phone,
      email: input.email ?? "",
      channel: input.channel,
      fromOutside: input.fromOutside ?? false,
      incomplete: false,
      active: true,
      ...(input.birthDate ? { birthDate: input.birthDate } : {}),
      ...(input.notes ? { notes: input.notes } : {}),
    };
    setClients((current) => [client, ...current]);
    persist(() => cloudInsert("clients", { id: client.id, account_id: accountId, name: client.name, phone: client.phone, email: client.email || null, birth_date: client.birthDate ?? null, channel: client.channel, from_outside: client.fromOutside, incomplete: client.incomplete, active: client.active, notes: client.notes ?? null }));
    return client;
  }

  function addService(input: NewService) {
    const service: Service = {
      id: nextId("service"),
      name: input.name,
      group: input.group,
      durationMin: input.durationMin,
      priceCents: input.priceCents,
      commissionPercent: input.commissionPercent,
      active: true,
      ...(input.returnDays != null ? { returnDays: input.returnDays } : {}),
    };
    setServices((current) => [service, ...current]);
    setProfessionals((current) => current.map((person) => ({ ...person, serviceIds: [...person.serviceIds, service.id] })));
    persist(async () => { await cloudInsert("services", { id: service.id, account_id: accountId, name: service.name, menu_group: service.group || null, duration_min: service.durationMin, price_cents: service.priceCents, commission_percent: service.commissionPercent, return_days: service.returnDays ?? null }); await Promise.all(professionals.map((person) => cloudInsert("professional_services", { account_id: accountId, professional_id: person.id, service_id: service.id }))); });
    return service;
  }

  function addProduct(input: NewProduct) {
    const product: Product = {
      id: nextId("product"),
      name: input.name,
      brand: input.brand,
      category: input.category,
      barcode: input.barcode ?? "",
      salePriceCents: input.salePriceCents,
      costCents: input.costCents,
      minQty: input.minQty,
      balance: 0,
      supplierName: input.supplierName,
      active: true,
      sellsToClient: input.sellsToClient ?? true,
      isSupply: input.isSupply ?? false,
    };
    setProducts((current) => [product, ...current]);
    persist(() => cloudInsert("products", { id: product.id, account_id: accountId, name: product.name, brand: product.brand || null, category: product.category || null, barcode: product.barcode || null, sale_price_cents: product.salePriceCents, cost_cents: product.costCents, min_qty: product.minQty, sells_to_client: product.sellsToClient, is_supply: product.isSupply }));
    return product;
  }

  function adjustStock(productId: string, qty: number, reason: StockMovement["reason"] = qty >= 0 ? "compra" : "ajuste", note = "Movimento manual") {
    const product = products.find((item) => item.id === productId);
    if (!product) return "Produto não encontrado.";
    if (product.balance + qty < 0) return "A saída é maior que o saldo disponível.";
    const movement: StockMovement = { id: nextId("stock"), productId, productName: product.name, qty, reason, note, createdAt: new Date().toISOString() };
    setProducts((current) => current.map((item) => (item.id === productId ? { ...item, balance: item.balance + qty } : item)));
    setStockMovements((current) => [movement, ...current]);
    persist(() => cloudInsert("stock_movements", { id: movement.id, account_id: accountId, product_id: productId, qty, reason, note }));
    return null;
  }

  function bookAppointment(input: BookInput) {
    const service = services.find((item) => item.id === input.serviceId);
    const professional = professionals.find((item) => item.id === input.professionalId);
    if (!service || !professional) throw new Error("Escolha um serviço e um profissional válidos.");
    const client = input.clientId ? clients.find((item) => item.id === input.clientId) : undefined;
    const existing = client
      ? orders.find((order) => order.kind === "cliente" && order.day === input.day && order.clientId === client.id)
      : undefined;
    const orderId = existing?.id ?? nextId("order");
    const appointmentId = nextId("appointment");
    const appointment: Appointment = {
      id: appointmentId,
      day: input.day,
      start: input.start,
      end: fromMinutes(minutes(input.start) + service.durationMin),
      ...(client ? { clientId: client.id } : {}),
      clientName: client?.name ?? "Sem nome",
      phone: client?.phone ?? "",
      professionalId: professional.id,
      serviceId: service.id,
      serviceName: service.name,
      status: "agendado",
      encaixe: input.encaixe,
      fromOutside: client?.fromOutside ?? false,
      kind: "horario",
      orderId,
    };
    const line: OrderLine = {
      id: nextId("line"),
      kind: "servico",
      name: service.name,
      qty: 1,
      unitCents: service.priceCents,
      professionalId: professional.id,
      professionalName: professional.name,
      appointmentId,
    };
    setAppointments((current) => [...current, appointment]);
    persist(async () => {
      if (!existing) await cloudInsert("orders", { id: orderId, account_id: accountId, client_id: client?.id ?? null, professional_id: professional.id, day: input.day, kind: "cliente", status: "aberta", incomplete: !client });
      await cloudInsert("appointments", { id: appointmentId, account_id: accountId, professional_id: professional.id, client_id: client?.id ?? null, service_id: service.id, order_id: orderId, starts_at: `${input.day}T${input.start}:00`, ends_at: `${input.day}T${appointment.end}:00`, status: "agendado", encaixe: input.encaixe, kind: "horario" });
      await cloudInsert("order_lines", { id: line.id, account_id: accountId, order_id: orderId, appointment_id: appointmentId, kind: "servico", service_id: service.id, professional_id: professional.id, description: service.name, qty: 1, price_cents: service.priceCents, list_price_cents: service.priceCents, commission_percent: service.commissionPercent });
    });
    setOrders((current) => {
      const found = current.find((order) => order.id === orderId);
      if (found) return current.map((order) => (order.id === orderId ? { ...order, lines: [...order.lines, line] } : order));
      const order: Order = {
        id: orderId,
        day: input.day,
        ...(client ? { clientId: client.id } : {}),
        clientName: client?.name ?? "Sem nome",
        kind: "cliente",
        status: "aberta",
        incomplete: !client,
        lines: [line],
        payments: [],
      };
      return [order, ...current];
    });
    return appointment;
  }

  function setAppointmentStatus(id: string, status: AppointmentStatus) {
    setAppointments((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    persist(() => cloudUpdate("appointments", id, { status }));
  }

  function openOrder(clientId: string, day: string) {
    const client = clients.find((item) => item.id === clientId);
    if (!client) throw new Error("Cliente não encontrado.");
    const existing = orders.find((order) => order.kind === "cliente" && order.day === day && order.clientId === clientId);
    if (existing) return existing;
    const order: Order = {
      id: nextId("order"),
      day,
      clientId,
      clientName: client.name,
      kind: "cliente",
      status: "aberta",
      incomplete: false,
      lines: [],
      payments: [],
    };
    setOrders((current) => [order, ...current]);
    persist(() => cloudInsert("orders", { id: order.id, account_id: accountId, client_id: clientId, day, kind: "cliente", status: "aberta", incomplete: false }));
    return order;
  }

  function addOrderLine(orderId: string, line: Omit<OrderLine, "id">) {
    const saved = { ...line, id: nextId("line") };
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status: "aberta", lines: [...order.lines, saved] } : order)));
    const service = services.find((item) => item.name === line.name);
    const product = products.find((item) => item.name === line.name);
    persist(() => cloudInsert("order_lines", { id: saved.id, account_id: accountId, order_id: orderId, appointment_id: line.appointmentId ?? null, kind: line.kind, service_id: service?.id ?? null, product_id: product?.id ?? null, professional_id: line.professionalId ?? null, description: line.name, qty: line.qty, price_cents: line.unitCents, list_price_cents: line.unitCents, commission_percent: service?.commissionPercent ?? 0 }));
  }

  function addPayment(orderId: string, method: Payment["method"], amountCents: number) {
    const payment: Payment = {
      id: nextId("payment"),
      method,
      amountCents,
      feeCents: method === "credito" ? Math.round(amountCents * 0.03) : method === "debito" ? Math.round(amountCents * 0.015) : 0,
      at: new Date().toISOString(),
    };
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, payments: [...order.payments, payment] } : order)));
    persist(() => cloudInsert("payments", { id: payment.id, account_id: accountId, order_id: orderId, method, amount_cents: amountCents, fee_cents: payment.feeCents, paid_on: todayIso() }));
  }

  function closeOrder(orderId: string) {
    const order = orders.find((item) => item.id === orderId);
    if (!order) return "Comanda não encontrada.";
    const issue = orderCloseIssue(order);
    if (issue) return issue;
    setOrders((current) => current.map((item) => (item.id === orderId ? { ...item, status: "fechada" } : item)));
    persist(() => cloudUpdate("orders", orderId, { status: "fechada" }));
    return null;
  }

  function reopenOrder(orderId: string) {
    setOrders((current) => current.map((order) => (order.id === orderId ? { ...order, status: "aberta" } : order)));
    persist(() => cloudUpdate("orders", orderId, { status: "aberta" }));
  }

  function addPayable(input: NewPayable) {
    const payable: Payable = { id: nextId("payable"), ...input, installment: "1/1" };
    setPayables((current) => [payable, ...current]);
    persist(() => cloudInsert("payables", { id: payable.id, account_id: accountId, description: payable.description, party_name: payable.partyName, amount_cents: payable.amountCents, due_on: payable.dueOn, installment_index: 1, installment_total: 1 }));
  }

  function settlePayable(id: string, method: Payment["method"]) {
    setPayables((current) => current.map((item) => (item.id === id ? { ...item, paidOn: todayIso(), method } : item)));
    persist(() => cloudUpdate("payables", id, { paid_on: todayIso(), method }));
  }

  function setAccessRole(id: string, role: Role) {
    setAccessUsers((current) => current.map((item) => (item.id === id ? { ...item, role } : item)));
  }

  function setAccessActive(id: string, active: boolean) {
    setAccessUsers((current) => current.map((item) => (item.id === id ? { ...item, active } : item)));
  }

  const value: BeautyOSContextValue = {
    user,
    accountId,
    cloudReady,
    refresh,
    signOut,
    clients,
    professionals,
    services,
    products,
    stockMovements,
    appointments,
    orders,
    packages,
    clientPackages,
    payables,
    accessUsers,
    addClient,
    addService,
    addProduct,
    adjustStock,
    bookAppointment,
    setAppointmentStatus,
    openOrder,
    addOrderLine,
    addPayment,
    closeOrder,
    reopenOrder,
    addPayable,
    settlePayable,
    setAccessRole,
    setAccessActive,
  };

  return <BeautyOSContext.Provider value={value}>{children}</BeautyOSContext.Provider>;
}

export function useBeautyOS() {
  const value = useContext(BeautyOSContext);
  if (!value) throw new Error("BeautyOSProvider ausente.");
  return value;
}

export function orderRevenue(orders: Order[]) {
  return orders.reduce((sum, order) => sum + orderTotal(order), 0);
}
