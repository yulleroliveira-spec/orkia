import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/")({
  component: RouteComponent,
  head: () => orkiaHead("Serviços · Orkia"),
});

function RouteComponent() {
  return <ServicesPage />;
}
