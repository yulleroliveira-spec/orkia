import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { AccountPage } from "../../components/beautyos/misc";

export const Route = createFileRoute("/_authenticated/meu")({
  component: RouteComponent,
  head: () => orkiaHead("Meu salão · Orkia"),
});

function RouteComponent() {
  return <AccountPage />;
}
