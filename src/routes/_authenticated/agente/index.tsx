import { createFileRoute } from "@tanstack/react-router";
import { AgentPage } from "../../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/agente/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Agente · BeautyOS" }] }),
});

function RouteComponent() {
  return <AgentPage />;
}
