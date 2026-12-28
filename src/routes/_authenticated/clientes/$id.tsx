import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ClientDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/clientes/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Cliente · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ClientDetailPage id={id} />;
}
