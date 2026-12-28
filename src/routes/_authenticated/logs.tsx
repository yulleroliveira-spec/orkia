import { createFileRoute } from "@tanstack/react-router";
import { LogsPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/logs")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Log · BeautyOS" }] }),
});

function RouteComponent() {
  return <LogsPage />;
}
