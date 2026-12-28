import { createFileRoute } from "@tanstack/react-router";
import { CommissionPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/comissao")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Comissão · BeautyOS" }] }),
});

function RouteComponent() {
  return <CommissionPage />;
}
