import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/alertas")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · alertas · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="alertas" />;
}
