import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ReturnsPage } from "../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/volta")({
  component: RouteComponent,
  head: () => orkiaHead("Volta · Orkia"),
});

function RouteComponent() {
  return <ReturnsPage />;
}
