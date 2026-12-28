import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "../components/beautyos/dashboard";

export const Route = createFileRoute("/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Início · BeautyOS" }] }),
});

function RouteComponent() {
  return <DashboardPage />;
}
