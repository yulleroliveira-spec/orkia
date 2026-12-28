import { createFileRoute } from "@tanstack/react-router";
import { PurchasesPage } from "../../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/compra/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Compras · BeautyOS" }] }),
});

function RouteComponent() {
  return <PurchasesPage />;
}
