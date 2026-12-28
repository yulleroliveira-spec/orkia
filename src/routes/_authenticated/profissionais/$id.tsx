import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ProfessionalDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/profissionais/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Profissional · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ProfessionalDetailPage id={id} />;
}
