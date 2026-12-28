import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { PackagesPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/")({
  component: RouteComponent,
  head: () => orkiaHead("Pacotes · Orkia"),
});

function RouteComponent() {
  return <PackagesPage />;
}
