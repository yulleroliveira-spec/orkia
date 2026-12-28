import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "../../components/beautyos/dashboard";

export const Route = createFileRoute("/_authenticated/inicio")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Início · BeautyOS" }] }),
});

function RouteComponent() {
  return <DashboardPage />;
}
