import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { PurchaseDetailPage } from "../../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/compra/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Compra · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <PurchaseDetailPage id={id} />;
}
