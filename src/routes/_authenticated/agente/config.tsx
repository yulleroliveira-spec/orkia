import { createFileRoute } from "@tanstack/react-router";
import { AgentConfigPage } from "../../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/agente/config")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Configuração do agente · BeautyOS" }] }),
});

function RouteComponent() {
  return <AgentConfigPage />;
}
