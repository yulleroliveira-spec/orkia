import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/financeiro")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · financeiro · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="financeiro" />;
}
