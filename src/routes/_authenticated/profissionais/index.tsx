import { createFileRoute } from "@tanstack/react-router";
import { ProfessionalsPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/profissionais/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Profissionais · BeautyOS" }] }),
});

function RouteComponent() {
  return <ProfessionalsPage />;
}
