import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Produto · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ProductDetailPage id={id} />;
}
