import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/extras")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório · extras · Orkia"),
});

function RouteComponent() {
  return <ReportModulePage kind="extras" />;
}
