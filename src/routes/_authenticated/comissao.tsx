import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { CommissionPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/comissao")({
  component: RouteComponent,
  head: () => orkiaHead("Comissão · Orkia"),
});

function RouteComponent() {
  return <CommissionPage />;
}
