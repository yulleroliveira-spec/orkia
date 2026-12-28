import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/alertas")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · alertas · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="alertas" />;
}
