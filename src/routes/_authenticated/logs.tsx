import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { LogsPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/logs")({
  component: RouteComponent,
  head: () => orkiaHead("Log · Orkia"),
});

function RouteComponent() {
  return <LogsPage />;
}
