import { createFileRoute } from "@tanstack/react-router";
import { BanksPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/bancos")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Bancos · BeautyOS" }] }),
});

function RouteComponent() {
  return <BanksPage />;
}
