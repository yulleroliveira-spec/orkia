import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { CardsPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/cartoes")({
  component: RouteComponent,
  head: () => orkiaHead("Cartões · Orkia"),
});

function RouteComponent() {
  return <CardsPage />;
}
