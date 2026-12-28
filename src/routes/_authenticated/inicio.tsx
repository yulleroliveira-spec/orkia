import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "../../components/beautyos/dashboard";

export const Route = createFileRoute("/_authenticated/inicio")({
  component: RouteComponent,
  head: () => orkiaHead("Início · Orkia"),
});

function RouteComponent() {
  return <DashboardPage />;
}
