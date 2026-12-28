import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/compras")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · compras · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="compras" />;
}
