import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { SuppliersPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/fornecedores/")({
  component: RouteComponent,
  head: () => orkiaHead("Fornecedores · Orkia"),
});

function RouteComponent() {
  return <SuppliersPage />;
}
