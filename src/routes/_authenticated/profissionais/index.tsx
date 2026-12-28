import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ProfessionalsPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/profissionais/")({
  component: RouteComponent,
  head: () => orkiaHead("Profissionais · Orkia"),
});

function RouteComponent() {
  return <ProfessionalsPage />;
}
