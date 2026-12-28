import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { PackageReportPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/relatorio")({
  component: RouteComponent,
  head: () => orkiaHead("Relatório de pacotes · Orkia"),
});

function RouteComponent() {
  return <PackageReportPage />;
}
