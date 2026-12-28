import { createFileRoute } from "@tanstack/react-router";
import { ServicePeriodPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/periodo")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Preço por pacote · BeautyOS" }] }),
});

function RouteComponent() {
  return <ServicePeriodPage />;
}
