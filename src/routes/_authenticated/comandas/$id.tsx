import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { OrderDetailPage } from "../../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/comandas/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Comanda · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <OrderDetailPage id={id} />;
}
