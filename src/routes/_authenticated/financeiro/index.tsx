import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/")({
  component: RouteComponent,
  head: () => orkiaHead("Financeiro · Orkia"),
});

function RouteComponent() {
  return <FinancePage />;
}
