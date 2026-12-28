import { orkiaHead } from "@/lib/orkia-head";
import { createFileRoute } from "@tanstack/react-router";
import { ServiceDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/$id")({
  component: RouteComponent,
  head: () => orkiaHead("Serviço · Orkia"),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ServiceDetailPage id={id} />;
}
