import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReceivablesPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/receber")({
  component: RouteComponent,
  head: () => orkiaHead("A receber · Orkia"),
});

function RouteComponent() {
  return <ReceivablesPage />;
}
