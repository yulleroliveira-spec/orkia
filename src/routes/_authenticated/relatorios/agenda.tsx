import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/agenda")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · agenda · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="agenda" />;
}
