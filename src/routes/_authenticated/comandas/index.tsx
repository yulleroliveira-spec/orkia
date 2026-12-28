import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { OrdersPage } from "../../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/comandas/")({
  validateSearch: (search: Record<string, unknown>): { lista?: "dia" | "abertas" | "historico" | undefined; dia?: string | undefined } => { const value = search["lista"]; return { lista: value === "abertas" || value === "historico" ? value : value === "dia" ? "dia" : undefined, dia: typeof search["dia"] === "string" ? search["dia"] : undefined }; },
  component: RouteComponent,
  head: () => orkiaHead("Comandas · Orkia"),
});

function RouteComponent() {
  const { lista, dia } = Route.useSearch();
  return <OrdersPage view={lista ?? "dia"} day={dia} />;
}
