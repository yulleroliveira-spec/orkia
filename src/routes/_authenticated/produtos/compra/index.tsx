import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { PurchasesPage } from "../../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/compra/")({
  component: RouteComponent,
  head: () => orkiaHead("Compras · Orkia"),
});

function RouteComponent() {
  return <PurchasesPage />;
}
