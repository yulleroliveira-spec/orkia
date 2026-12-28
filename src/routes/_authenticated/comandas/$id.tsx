import { createFileRoute } from "@tanstack/react-router";
import { OrderDetailPage } from "../../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/comandas/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Comanda · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <OrderDetailPage id={id} />;
}
