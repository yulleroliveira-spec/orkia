import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ProductMovementsPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/produtos/movimentos")({
  component: RouteComponent,
  head: () => orkiaHead("Movimentos · Orkia"),
});

function RouteComponent() {
  return <ProductMovementsPage />;
}
