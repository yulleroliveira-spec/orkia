import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/estoque")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · estoque · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="estoque" />;
}
