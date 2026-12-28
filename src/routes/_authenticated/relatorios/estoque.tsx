import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/estoque")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · estoque · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="estoque" />;
}
