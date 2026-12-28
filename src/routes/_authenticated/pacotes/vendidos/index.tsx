import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { SoldPackagesPage } from "../../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/vendidos/")({
  component: RouteComponent,
  head: () => orkiaHead("Pacotes vendidos · Orkia"),
});

function RouteComponent() {
  return <SoldPackagesPage />;
}
