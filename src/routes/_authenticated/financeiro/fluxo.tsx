import { createFileRoute } from "@tanstack/react-router";
import { CashFlowPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/fluxo")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Fluxo de caixa · BeautyOS" }] }),
});

function RouteComponent() {
  return <CashFlowPage />;
}
