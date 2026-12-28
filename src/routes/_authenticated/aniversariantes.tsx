import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { BirthdaysPage } from "../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/aniversariantes")({
  component: RouteComponent,
  head: () => orkiaHead("Aniversariantes · Orkia"),
});

function RouteComponent() {
  return <BirthdaysPage />;
}
