import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ChartOfAccountsPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/plano")({
  component: RouteComponent,
  head: () => orkiaHead("Plano de contas · Orkia"),
});

function RouteComponent() {
  return <ChartOfAccountsPage />;
}
