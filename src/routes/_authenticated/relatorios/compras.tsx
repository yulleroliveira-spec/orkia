import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/compras")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · compras · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="compras" />;
}
