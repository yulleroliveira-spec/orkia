import { createFileRoute } from "@tanstack/react-router";
import { ServiceDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Serviço · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <ServiceDetailPage id={id} />;
}
