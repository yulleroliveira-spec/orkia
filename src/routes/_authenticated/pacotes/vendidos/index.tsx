import { createFileRoute } from "@tanstack/react-router";
import { SoldPackagesPage } from "../../../../components/beautyos/catalog";

export const Route = createFileRoute("/_authenticated/pacotes/vendidos/")({
  component: RouteComponent,
  head: () => ({ meta: [{ title: "Pacotes vendidos · BeautyOS" }] }),
});

function RouteComponent() {
  return <SoldPackagesPage />;
}
