import { createFileRoute } from "@tanstack/react-router";
import { ReportModulePage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/extras")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório · extras · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportModulePage kind="extras" />;
}
