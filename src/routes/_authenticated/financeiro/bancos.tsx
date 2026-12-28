import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { BanksPage } from "../../../components/beautyos/finance";

export const Route = createFileRoute("/_authenticated/financeiro/bancos")({
  component: RouteComponent,
  head: () => orkiaHead("Bancos · Orkia"),
});

function RouteComponent() {
  return <BanksPage />;
}
