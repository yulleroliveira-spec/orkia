import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/comandas")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · comandas · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="comandas" />;
}
