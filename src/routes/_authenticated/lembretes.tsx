import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { RemindersPage } from "../../components/beautyos/operations";

export const Route = createFileRoute("/_authenticated/lembretes")({
  component: RouteComponent,
  head: () => orkiaHead("lembretes · Orkia"),
});

function RouteComponent() {
  return <RemindersPage />;
}
