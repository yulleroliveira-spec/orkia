import { createFileRoute } from "@tanstack/react-router";
import { ReportsPage } from "../../../components/beautyos/reports";

export const Route = createFileRoute("/_authenticated/relatorios/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatórios · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReportsPage />;
}
