import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ClientOriginPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/clientes/origem")({
  component: RouteComponent,
  head: () => orkiaHead("Origem · Orkia"),
});

function RouteComponent() {
  return <ClientOriginPage />;
}
