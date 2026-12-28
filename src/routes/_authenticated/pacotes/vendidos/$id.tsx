import { createFileRoute } from "@tanstack/react-router";
import { SoldPackageDetailPage } from "../../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/vendidos/$id")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Pacote vendido · BeautyOS" }] }),
});

function RouteComponent() {
  const { id } = Route.useParams();
  return <SoldPackageDetailPage id={id} />;
}
