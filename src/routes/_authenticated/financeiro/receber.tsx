import { createFileRoute } from "@tanstack/react-router";
import { ReceivablesPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/receber")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "A receber · BeautyOS" }] }),
});

function RouteComponent() {
  return <ReceivablesPage />;
}
