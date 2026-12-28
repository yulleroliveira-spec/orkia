import { createFileRoute } from "@tanstack/react-router";
import { PurchaseDetailPage } from "../../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/compra/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Compra · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <PurchaseDetailPage id={id} />;
}
