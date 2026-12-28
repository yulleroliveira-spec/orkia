import { createFileRoute } from "@tanstack/react-router";
import { CardsPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/cartoes")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Cartões · BeautyOS" }] }),
});

function RouteComponent() {
  return <CardsPage />;
}
