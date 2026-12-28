import { createFileRoute } from "@tanstack/react-router";
import { ProductMovementsPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/movimentos")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Movimentos · BeautyOS" }] }),
});

function RouteComponent() {
  return <ProductMovementsPage />;
}
