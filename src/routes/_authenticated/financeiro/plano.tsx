import { createFileRoute } from "@tanstack/react-router";
import { ChartOfAccountsPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/plano")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Plano de contas · BeautyOS" }] }),
});

function RouteComponent() {
  return <ChartOfAccountsPage />;
}
