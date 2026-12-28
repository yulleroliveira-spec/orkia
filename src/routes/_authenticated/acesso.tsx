import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AccessPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/acesso")({
  component: RouteComponent,
  head: () => orkiaHead("Acesso · Orkia"),
});

function RouteComponent() {
  return <AccessPage />;
}
