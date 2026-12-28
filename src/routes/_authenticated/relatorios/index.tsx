import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/")({
  component: RouteComponent,
  head: () => orkiaHead("Relatórios · Orkia"),
});

function RouteComponent() {
  return <ReportsPage />;
}
