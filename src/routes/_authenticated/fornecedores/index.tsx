import { createFileRoute } from "@tanstack/react-router";
import { SuppliersPage } from "../../../components/beautyos/inventory";

export const Route = createFileRoute("/_authenticated/fornecedores/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Fornecedores · BeautyOS" }] }),
});

function RouteComponent() {
  return <SuppliersPage />;
}
