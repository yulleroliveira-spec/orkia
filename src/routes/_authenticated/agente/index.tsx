import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AgentPage } from "../../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/agente/")({
  component: RouteComponent,
  head: () => orkiaHead("Agente · Orkia"),
});

function RouteComponent() {
  return <AgentPage />;
}
