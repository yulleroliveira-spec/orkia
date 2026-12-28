import { orderPaid, orderTotal, type Order } from "./beautyos-data";

export function orderCloseIssue(order: Pick<Order, "kind" | "lines" | "payments">) {
  const incompleteService = order.lines.find(
    (line) => line.kind === "servico" && (!line.professionalId || !line.appointmentId),
  );
  if (incompleteService) {
    return `O serviço ${incompleteService.name} precisa de profissional e horário na agenda.`;
  }
  if (order.kind === "consumo") return null;
  const missing = orderTotal(order) - orderPaid(order);
  if (missing > 0) return `Ainda falta receber ${(missing / 100).toFixed(2).replace(".", ",")}.`;
  return null;
}

export function commissionCents(baseCents: number, percent: number) {
  if (baseCents < 0 || percent < 0 || percent > 100) throw new Error("Valores de comissão inválidos.");
  return Math.round((baseCents * percent) / 100);
}
