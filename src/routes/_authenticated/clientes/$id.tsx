import { createFileRoute } from "@tanstack/react-router";
import { ClientDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/clientes/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Cliente · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ClientDetailPage id={id} />;
}
