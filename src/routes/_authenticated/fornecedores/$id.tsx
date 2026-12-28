import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { SupplierDetailPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/fornecedores/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Fornecedor · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <SupplierDetailPage id={id} />;
}
