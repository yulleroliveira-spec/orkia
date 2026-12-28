import { createFileRoute } from "@tanstack/react-router";
import { ProductDetailPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Produto · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ProductDetailPage id={id} />;
}
