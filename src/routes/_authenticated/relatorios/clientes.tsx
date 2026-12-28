import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/clientes")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · clientes · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="clientes" />;
}
