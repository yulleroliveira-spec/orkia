import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AgentConfigPage } from "../../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/agente/config")({
  component: RouteComponent,
  head: () => orkiaHead("Configuração do agente · Orkia"),
});

function RouteComponent() {
  return <AgentConfigPage />;
}
