import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { CashFlowPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/fluxo")({
  component: RouteComponent,
  head: () => orkiaHead("Fluxo de caixa · Orkia"),
});

function RouteComponent() {
  return <CashFlowPage />;
}
