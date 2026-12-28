import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { WaitlistPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/espera")({
  component: RouteComponent,
  head: () => orkiaHead("espera · Orkia"),
});

function RouteComponent() {
  return <WaitlistPage />;
}
