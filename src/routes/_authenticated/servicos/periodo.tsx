import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ServicePeriodPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/periodo")({
  component: RouteComponent,
  head: () => orkiaHead("Preço por pacote · Orkia"),
});

function RouteComponent() {
  return <ServicePeriodPage />;
}
