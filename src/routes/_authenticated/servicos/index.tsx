import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/servicos/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Serviços · BeautyOS" }] }),
});

function RouteComponent() {
  return <ServicesPage />;
}
