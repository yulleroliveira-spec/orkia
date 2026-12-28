import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/agenda")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · agenda · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="agenda" />;
}
