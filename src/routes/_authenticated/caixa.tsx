import { createFileRoute } from "@tanstack/react-router";
import { CashPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/caixa")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "caixa · BeautyOS" }] }),
});

function RouteComponent() {
  return <CashPage />;
}
