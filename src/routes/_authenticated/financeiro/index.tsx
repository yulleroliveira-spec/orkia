import { createFileRoute } from "@tanstack/react-router";
import { FinancePage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Financeiro · BeautyOS" }] }),
});

function RouteComponent() {
  return <FinancePage />;
}
