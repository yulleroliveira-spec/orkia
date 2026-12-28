import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AgendaPage } from "../../components/beautyos/agenda";

export const Route = createFileRoute("/_authenticated/agenda")({
  validateSearch: (search: Record<string, unknown>): { dia?: string | undefined } => ({ dia: typeof search["dia"] === "string" ? search["dia"] : undefined }),
  component: RouteComponent,
  head: () => orkiaHead("Agenda · Orkia"),
});

function RouteComponent() {
  const { dia } = Route.useSearch();
  return <AgendaPage day={dia} />;
}
