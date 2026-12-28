import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/clientes")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · clientes · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="clientes" />;
}
