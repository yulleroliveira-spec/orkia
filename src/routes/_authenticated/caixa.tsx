import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { CashPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/caixa")({
  component: RouteComponent,
  head: () => orkiaHead("caixa · Orkia"),
});

function RouteComponent() {
  return <CashPage />;
}
