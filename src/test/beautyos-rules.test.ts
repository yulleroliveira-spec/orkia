import { describe, expect, it } from "vitest";
import { commissionCents, orderCloseIssue } from "@/lib/beautyos-rules";
import type { Order } from "@/lib/beautyos-data";

function order(overrides: Partial<Order> = {}): Order {
  return {
    id: "o1",
    day: "2026-12-28",
    clientName: "Cliente teste",
    kind: "cliente",
    status: "aberta",
    incomplete: false,
    lines: [{ id: "l1", kind: "servico", name: "Corte", qty: 1, unitCents: 9000, professionalId: "p1", appointmentId: "a1" }],
    payments: [{ id: "pay1", method: "pix", amountCents: 9000, feeCents: 0, at: "2026-12-28T10:00:00" }],
    ...overrides,
  };
}

describe("orderCloseIssue", () => {
  it("blocks closing when a service has no agenda appointment", () => {
    const value = order({ lines: [{ id: "l1", kind: "servico", name: "Corte", qty: 1, unitCents: 9000, professionalId: "p1" }] });
    expect(orderCloseIssue(value)).toContain("horário na agenda");
  });

  it("blocks closing when payments do not cover the total", () => {
    const value = order({ payments: [{ id: "pay1", method: "pix", amountCents: 5000, feeCents: 0, at: "2026-12-28T10:00:00" }] });
    expect(orderCloseIssue(value)).toContain("40,00");
  });

  it("allows a fully paid client order", () => {
    expect(orderCloseIssue(order())).toBeNull();
  });

  it("allows internal consumption to close without payment", () => {
    expect(orderCloseIssue(order({ kind: "consumo", payments: [] }))).toBeNull();
  });
});

describe("commissionCents", () => {
  it("calculates the professional commission from the charged line", () => {
    expect(commissionCents(13000, 45)).toBe(5850);
  });
});
