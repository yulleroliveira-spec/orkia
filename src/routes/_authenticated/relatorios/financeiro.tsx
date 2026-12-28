import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/financeiro")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · financeiro · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="financeiro" />;
}
