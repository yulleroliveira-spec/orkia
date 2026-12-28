import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ClientsPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/clientes/")({
  validateSearch: (search: Record<string, unknown>): { q?: string | undefined; estado?: string | undefined } => ({ q: typeof search["q"] === "string" ? search["q"] : undefined, estado: typeof search["estado"] === "string" ? search["estado"] : undefined }),
  component: RouteComponent,
  head: () => orkiaHead("Clientes · Orkia"),
});

function RouteComponent() {
  const { q, estado } = Route.useSearch();
  return <ClientsPage query={q} removed={estado === "removidos"} />;
}
