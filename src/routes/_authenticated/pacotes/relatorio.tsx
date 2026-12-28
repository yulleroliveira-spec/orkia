import { createFileRoute } from "@tanstack/react-router";
import { PackageReportPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/relatorio")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Relatório de pacotes · BeautyOS" }] }),
});

function RouteComponent() {
  return <PackageReportPage />;
}
