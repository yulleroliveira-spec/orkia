import { createFileRoute } from "@tanstack/react-router";
import { PackageDetailPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Pacote · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <PackageDetailPage id={id} />;
}
